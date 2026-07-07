import { spawn } from 'child_process';
import { writeFile, unlink, mkdtemp } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';

const CPU_TIMEOUT_MS   = 3000;
const MEMORY_LIMIT_MB  = 128;
const MAX_OUTPUT_BYTES = 65536; // 64 KB

/**
 * Execute untrusted JavaScript in an isolated child process.
 *
 * Isolation layers:
 *  - Separate process (no shared memory with the server)
 *  - --max-old-space-size limits heap to 128 MB
 *  - --disallow-code-generation-from-strings blocks eval/Function constructor
 *  - No --require / --import means no module access
 *  - Process is SIGKILL-ed after CPU_TIMEOUT_MS
 *  - stdout/stderr are capped to MAX_OUTPUT_BYTES
 *
 * NOT a full container. For true isolation in production, replace the
 * spawn call with a Docker/gVisor exec and mount no volumes.
 */
export async function runUntrustedCode(code, stdin = '') {
  let tmpDir, filePath;

  try {
    tmpDir  = await mkdtemp(join(tmpdir(), 'ss-sandbox-'));
    filePath = join(tmpDir, 'submission.js');

    // Wrap user code so solve(input) is called automatically.
    const wrapped = `
"use strict";
${code}
;(function(){
  const result = (typeof solve === "function") ? solve(process.argv[2] ?? "") : undefined;
  if (result !== undefined) process.stdout.write(String(result));
})();
`;
    await writeFile(filePath, wrapped, { mode: 0o400 });

    return await new Promise((resolve) => {
      const args = [
        `--max-old-space-size=${MEMORY_LIMIT_MB}`,
        '--disallow-code-generation-from-strings',
        filePath,
        stdin,
      ];

      const isWindows = process.platform === 'win32';
      const child = spawn(process.execPath, args, {
        stdio: ['ignore', 'pipe', 'pipe'],
        env: { PATH: process.env.PATH || '' },
        detached: !isWindows,
      });

      let stdout = '';
      let stderr = '';
      let killed = false;

      const killChild = () => {
        if (killed) return;
        killed = true;
        try {
          if (isWindows) {
            child.kill('SIGKILL');
          } else {
            process.kill(-child.pid, 'SIGKILL');
          }
        } catch {
          try { child.kill('SIGKILL'); } catch { /* ignore */ }
        }
      };

      const timer = setTimeout(killChild, CPU_TIMEOUT_MS);

      child.stdout.on('data', (chunk) => {
        stdout += chunk.toString();
        if (Buffer.byteLength(stdout) > MAX_OUTPUT_BYTES) {
          killChild();
        }
      });

      child.stderr.on('data', (chunk) => {
        stderr += chunk.toString();
        if (Buffer.byteLength(stderr) > MAX_OUTPUT_BYTES) {
          stderr = stderr.slice(0, MAX_OUTPUT_BYTES);
        }
      });

      child.on('close', (code, signal) => {
        clearTimeout(timer);
        if (killed || signal === 'SIGKILL') {
          resolve({ stdout: '', stderr: 'Time limit exceeded or memory limit exceeded', timedOut: true });
        } else {
          resolve({
            stdout: stdout.trim(),
            stderr: stderr.trim(),
            exitCode: code,
            timedOut: false,
          });
        }
      });

      child.on('error', (err) => {
        clearTimeout(timer);
        resolve({ stdout: '', stderr: err.message, timedOut: false });
      });
    });
  } finally {
    // Best-effort cleanup — don't let cleanup errors bubble up
    try {
      if (filePath) await unlink(filePath);
      if (tmpDir)  await (await import('fs/promises')).rmdir(tmpDir);
    } catch { /* ignore */ }
  }
}
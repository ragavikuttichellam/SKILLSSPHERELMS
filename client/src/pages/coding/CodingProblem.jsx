// client/src/pages/coding/CodingProblem.jsx
// Matches video: split layout — problem left, Monaco editor right, Run/Submit bottom bar
import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Play, Send, Loader2, CheckCircle, XCircle, ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';

const STARTER_CODE = {
  javascript: `// node provides readline. Or use process.stdin
let s = require('fs').readFileSync(0,'utf8').trim();
// your code here
`,
  python: `import sys
data = sys.stdin.read().strip()
# your code here
`,
  java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // your code here
    }
}`,
};

// Simple syntax-highlighted editor using textarea + highlighting overlay
// In production: npm install @monaco-editor/react
function CodeEditor({ value, onChange, language }) {
  const textareaRef = useRef();

  const handleTab = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const newVal = value.substring(0, start) + '  ' + value.substring(end);
      onChange(newVal);
      setTimeout(() => {
        textareaRef.current.selectionStart = start + 2;
        textareaRef.current.selectionEnd = start + 2;
      }, 0);
    }
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0d0e1a] font-mono text-sm">
      {/* Line numbers */}
      <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 border-r border-white/8 bg-[#08090f] select-none">
        <div className="pt-4 text-right pr-2">
          {value.split('\n').map((_, i) => (
            <div key={i} className="leading-6 text-xs text-slate-600">{i + 1}</div>
          ))}
        </div>
      </div>

      <textarea
        ref={textareaRef}
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={handleTab}
        spellCheck={false}
        className="absolute inset-0 w-full h-full resize-none bg-transparent pl-12 pr-4 pt-4 text-slate-200 outline-none leading-6 caret-indigo-400"
        style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}
      />
    </div>
  );
}

function ResultPanel({ result }) {
  if (!result) return null;

  const passed = result.passed;
  const Icon = passed ? CheckCircle : XCircle;
  const color = passed ? 'text-emerald-400' : 'text-red-400';
  const bg = passed ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-red-500/10 border-red-500/30';

  return (
    <div className={`mx-4 mb-4 rounded-xl border p-4 ${bg}`}>
      <div className={`flex items-center gap-2 font-bold ${color}`}>
        <Icon size={16} />
        {passed ? 'All test cases passed!' : 'Some test cases failed'}
      </div>
      {result.output && (
        <pre className="mt-2 text-xs text-slate-300 overflow-x-auto whitespace-pre-wrap">
          {result.output}
        </pre>
      )}
      {result.error && (
        <pre className="mt-2 text-xs text-red-300 overflow-x-auto whitespace-pre-wrap">
          {result.error}
        </pre>
      )}
      {result.xpEarned && (
        <p className="mt-2 text-xs font-semibold text-yellow-400">+{result.xpEarned} XP earned!</p>
      )}
    </div>
  );
}

export default function CodingProblem() {
  const { id } = useParams();
  const [challenge, setChallenge] = useState(null);
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState(STARTER_CODE.javascript);
  const [stdin, setStdin] = useState('');
  const [result, setResult] = useState(null);
  const [runLoading, setRunLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadChallenge = () => {
    setLoading(true);
    setError('');
    api.get(`/coding/challenges/${id}`)
      .then(r => {
        const challengeData = r.data?.data ?? r.data;
        setChallenge(challengeData);
        // Set starter code for detected language
        const lang = challengeData.language || 'javascript';
        setLanguage(lang);
        setCode(challengeData.starterCode || STARTER_CODE[lang] || STARTER_CODE.javascript);
      })
      .catch((err) => {
        setChallenge(null);
        setError(err.response?.data?.message || 'Unable to load challenge.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadChallenge();
  }, [id]);

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    setCode(STARTER_CODE[lang] || '');
    setResult(null);
  };

  const handleRun = async () => {
    setRunLoading(true);
    setResult(null);
    try {
      const { data } = await api.post(`/coding/challenges/${id}/run`, { code, language, stdin });
      setResult({ output: data.stdout, error: data.stderr, passed: !data.stderr });
    } catch (err) {
      setResult({ error: err.response?.data?.message || 'Execution failed', passed: false });
    } finally {
      setRunLoading(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitLoading(true);
    setResult(null);
    try {
      const { data } = await api.post(`/coding/challenges/${id}/submit`, { code, language });
      setResult({ ...data, passed: data.passed });
    } catch (err) {
      setResult({ error: err.response?.data?.message || 'Submission failed', passed: false });
    } finally {
      setSubmitLoading(false);
    }
  };

  const DIFF_COLORS = {
    easy: 'text-emerald-400 bg-emerald-400/10',
    medium: 'text-amber-400 bg-amber-400/10',
    hard: 'text-red-400 bg-red-400/10'
  };

  if (loading) return (
    <div className="flex h-[calc(100vh-56px)] items-center justify-center">
      <Loader2 size={24} className="animate-spin text-indigo-400" />
    </div>
  );

  if (error) return (
    <div className="flex h-[calc(100vh-56px)] items-center justify-center px-4">
      <div className="max-w-md rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-center">
        <p className="text-sm font-semibold text-red-200">{error}</p>
        <button
          type="button"
          onClick={loadChallenge}
          className="mt-4 rounded-lg border border-red-300/20 px-4 py-2 text-sm font-semibold text-red-100 transition hover:bg-red-500/10"
        >
          Retry
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-[calc(100vh-56px)] flex-col md:flex-row">
      {/* ── Left: Problem Description ── */}
      <div className="flex flex-col overflow-y-auto border-b border-white/8 bg-[#08090f] p-6 md:w-[42%] md:border-b-0 md:border-r">
        <Link to="/coding" className="mb-4 flex items-center gap-1.5 text-xs text-slate-500 hover:text-white">
          <ChevronLeft size={14} /> Back to challenges
        </Link>

        {/* Title + badges */}
        <div className="mb-4">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${DIFF_COLORS[challenge?.difficulty] || DIFF_COLORS.easy}`}>
              <span className="capitalize">{challenge?.difficulty || 'easy'}</span>
            </span>
            <span className="rounded-md bg-white/5 px-2 py-0.5 text-xs font-medium text-slate-400 uppercase">
              {challenge?.language || 'javascript'}
            </span>
            {challenge?.estimatedMinutes && (
              <span className="text-xs text-slate-500">{challenge.estimatedMinutes} min</span>
            )}
          </div>
          <h1 className="text-xl font-black text-white">{challenge?.title}</h1>
          <p className="mt-2 text-sm leading-7 text-slate-400">{challenge?.description}</p>
        </div>

        {/* Sample Test Cases */}
        {challenge?.testCases?.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-slate-500">
              Sample test cases
            </p>
            <div className="space-y-2">
              {challenge.testCases.filter(tc => !tc.hidden).map((tc, i) => (
                <div key={i} className="rounded-lg border border-white/8 bg-[#0d0e1a] p-3 text-xs">
                  <p className="font-mono text-slate-300">{tc.input || tc.stdin}</p>
                  <p className="mt-1 font-mono text-slate-500">stdin: {tc.input || tc.stdin}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tags */}
        {challenge?.tags?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {challenge.tags.map(tag => (
              <span key={tag} className="rounded-md bg-white/5 px-2 py-1 text-xs text-slate-400">{tag}</span>
            ))}
          </div>
        )}
      </div>

      {/* ── Right: Code Editor ── */}
      <div className="flex flex-1 flex-col">
        {/* Language selector */}
        <div className="flex items-center gap-2 border-b border-white/8 bg-[#08090f] px-4 py-2">
          {['javascript', 'python', 'java'].map(lang => (
            <button key={lang} onClick={() => handleLanguageChange(lang)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium uppercase transition ${
                language === lang ? 'bg-indigo-500/20 text-indigo-300' : 'text-slate-500 hover:text-white'
              }`}>
              {lang}
            </button>
          ))}
        </div>

        {/* Editor */}
        <div className="flex-1 overflow-hidden">
          <CodeEditor value={code} onChange={setCode} language={language} />
        </div>

        {/* Result */}
        {result && <ResultPanel result={result} />}

        {/* Bottom Bar */}
        <div className="flex items-center gap-3 border-t border-white/8 bg-[#08090f] px-4 py-3">
          <input
            value={stdin}
            onChange={e => setStdin(e.target.value)}
            placeholder="optional stdin (for Run)"
            className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-white placeholder-slate-600 outline-none focus:border-indigo-500/50"
          />
          <button onClick={handleRun} disabled={runLoading}
            className="flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-white hover:bg-white/5 disabled:opacity-50">
            {runLoading ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
            Run
          </button>
          <button onClick={handleSubmit} disabled={submitLoading}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-50">
            {submitLoading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}

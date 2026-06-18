import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { BarChart3, CheckCircle2, Code2, Cpu, Play, Search, Send, Trophy } from 'lucide-react';
import { api } from '../services/api';

const difficultyStyles = {
  easy: 'bg-emerald-400/10 text-emerald-200 border-emerald-300/20',
  medium: 'bg-amber-400/10 text-amber-200 border-amber-300/20',
  hard: 'bg-rose-400/10 text-rose-200 border-rose-300/20'
};

function normalizeChallenge(data) {
  return data?.data || data || {};
}

export function CodingList() {
  const navigate = useNavigate();
  const [challenges, setChallenges] = useState([]);
  const [difficulty, setDifficulty] = useState('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    api.get('/coding/challenges')
      .then(({ data }) => {
        if (!cancelled) {
          setChallenges(data?.data || data || []);
          setError('');
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Unable to load coding challenges.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => {
    return challenges.filter((challenge) => {
      const matchesDifficulty = difficulty === 'all' || challenge.difficulty === difficulty;
      const text = `${challenge.title || ''} ${challenge.description || ''} ${(challenge.tags || []).join(' ')}`.toLowerCase();
      return matchesDifficulty && text.includes(query.toLowerCase());
    });
  }, [challenges, difficulty, query]);

  return (
    <div className="space-y-6">
      <section className="glass-panel overflow-hidden rounded-xl p-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-center">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.24em] text-violet-300">Coding arena</p>
            <h1 className="mt-3 text-4xl font-black text-white">Practice like LeetCode. Learn like SkillSphere.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
              Solve curated challenges, run sample input, submit hidden tests, and build proof for your hiring portfolio.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              ['Solved', 28],
              ['Streak', 7],
              ['Rank', '#142']
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-white/10 bg-white/[0.045] p-4 text-center">
                <p className="text-2xl font-black text-white">{value}</p>
                <p className="mt-1 text-xs text-slate-500">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <div className="glass-panel rounded-xl p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input
                className="w-full rounded-lg border border-white/10 bg-black/25 py-3 pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400/50"
                placeholder="Search arrays, graph, DP, frontend..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <div className="flex rounded-lg border border-white/10 bg-black/25 p-1">
              {['all', 'easy', 'medium', 'hard'].map((item) => (
                <button
                  key={item}
                  className={`rounded-md px-3 py-2 text-xs font-bold capitalize transition ${difficulty === item ? 'bg-violet-500 text-white' : 'text-slate-400 hover:text-white'}`}
                  onClick={() => setDifficulty(item)}
                  type="button"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => <div key={index} className="skeleton h-24 rounded-lg" />)
            ) : error ? (
              <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-200">{error}</div>
            ) : filtered.length ? (
              filtered.map((challenge, index) => (
                <button
                  key={challenge._id}
                  className="group w-full rounded-lg border border-white/10 bg-white/[0.04] p-5 text-left transition hover:-translate-y-0.5 hover:border-violet-300/35 hover:bg-white/[0.07]"
                  onClick={() => navigate(`/coding/${challenge._id}`)}
                  type="button"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-600">#{String(index + 1).padStart(3, '0')}</span>
                        <span className={`rounded-full border px-2 py-0.5 text-xs font-bold capitalize ${difficultyStyles[challenge.difficulty] || difficultyStyles.easy}`}>
                          {challenge.difficulty || 'easy'}
                        </span>
                        <span className="rounded-full border border-white/10 px-2 py-0.5 text-xs font-bold uppercase text-slate-400">
                          {challenge.language || 'javascript'}
                        </span>
                      </div>
                      <h2 className="mt-3 text-lg font-black text-white group-hover:text-violet-100">{challenge.title}</h2>
                      <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-400">{challenge.description}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {(challenge.tags || ['logic']).map((tag) => (
                          <span key={tag} className="rounded-full bg-white/7 px-2 py-1 text-xs text-slate-400">{tag}</span>
                        ))}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 text-sm text-slate-500">
                      <Cpu size={16} />
                      {challenge.timeMinutes || 10} min
                    </div>
                  </div>
                </button>
              ))
            ) : (
              <div className="rounded-lg border border-dashed border-white/14 p-12 text-center">
                <Code2 className="mx-auto text-violet-300" size={36} />
                <p className="mt-3 font-bold text-white">No challenges found</p>
                <p className="mt-1 text-sm text-slate-500">Try a different category or search term.</p>
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-5">
          <div className="glass-panel rounded-xl p-5">
            <div className="flex items-center gap-3">
              <Trophy className="text-fuchsia-300" size={24} />
              <div>
                <p className="font-black text-white">Leaderboard</p>
                <p className="text-xs text-slate-500">Weekly coding XP</p>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              {['Aarav', 'Maya', 'SkillSphere You', 'Ishan'].map((name, index) => (
                <div key={name} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
                  <span className="text-sm font-bold text-white">{index + 1}. {name}</span>
                  <span className="text-xs text-violet-200">{980 - index * 115} XP</span>
                </div>
              ))}
            </div>
          </div>
          <div className="glass-panel rounded-xl p-5">
            <BarChart3 className="text-violet-200" size={24} />
            <p className="mt-3 font-black text-white">Problem mix</p>
            <div className="mt-4 space-y-3">
              {[
                ['Arrays', '72%'],
                ['Frontend', '54%'],
                ['Graphs', '31%']
              ].map(([label, pct]) => (
                <div key={label}>
                  <div className="mb-1 flex justify-between text-xs text-slate-500">
                    <span>{label}</span><span>{pct}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-black/35">
                    <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" style={{ width: pct }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}

export function CodingEditor() {
  const { id } = useParams();
  const [challenge, setChallenge] = useState(null);
  const [code, setCode] = useState('');
  const [stdin, setStdin] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    api.get(`/coding/challenges/${id}`)
      .then(({ data }) => {
        const challengeData = normalizeChallenge(data);
        if (!cancelled) {
          setChallenge(challengeData);
          setLanguage(challengeData.language || 'javascript');
          setCode(challengeData.starterCode || 'function solve(input) {\n  return input.trim();\n}');
          setError('');
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Unable to load challenge.');
      });
    return () => { cancelled = true; };
  }, [id]);

  const run = async () => {
    setRunning(true);
    setOutput('');
    setResult(null);
    try {
      const { data } = await api.post(`/coding/challenges/${id}/run`, { code, stdin, language });
      setOutput(data.stdout || data.stderr || 'No output');
    } catch (err) {
      setOutput(err.response?.data?.message || 'Run failed.');
    } finally {
      setRunning(false);
    }
  };

  const submit = async () => {
    setSubmitting(true);
    setResult(null);
    try {
      const { data } = await api.post(`/coding/challenges/${id}/submit`, { code, language });
      setResult(data);
    } catch (err) {
      setResult({ passed: false, message: err.response?.data?.message || 'Submission failed.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (error) return <div className="glass-panel rounded-xl p-8 text-red-200">{error}</div>;
  if (!challenge) return <div className="skeleton h-[calc(100vh-8rem)] rounded-xl" />;

  const visibleCases = (challenge.testCases || []).filter((testCase) => !testCase.hidden);

  return (
    <div className="grid h-[calc(100vh-7.5rem)] min-h-[680px] overflow-hidden rounded-xl border border-white/10 bg-[#050505] xl:grid-cols-[420px_1fr]">
      <aside className="overflow-y-auto border-b border-white/10 bg-[#0b0b10] p-6 xl:border-b-0 xl:border-r">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full border px-2 py-0.5 text-xs font-bold capitalize ${difficultyStyles[challenge.difficulty] || difficultyStyles.easy}`}>
            {challenge.difficulty}
          </span>
          <span className="rounded-full border border-white/10 px-2 py-0.5 text-xs font-bold uppercase text-slate-400">
            {challenge.language}
          </span>
          <span className="text-xs text-slate-500">{challenge.timeMinutes || 10} min</span>
        </div>

        <h1 className="mt-4 text-3xl font-black text-white">{challenge.title}</h1>
        <p className="mt-3 text-sm leading-7 text-slate-300">{challenge.description}</p>

        <div className="mt-6">
          <p className="text-xs font-black uppercase tracking-widest text-slate-500">Categories</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(challenge.tags || ['logic']).map((tag) => (
              <span key={tag} className="rounded-full bg-violet-500/12 px-2.5 py-1 text-xs text-violet-100">{tag}</span>
            ))}
          </div>
        </div>

        <div className="mt-7">
          <p className="text-xs font-black uppercase tracking-widest text-slate-500">Sample test cases</p>
          <div className="mt-3 space-y-3">
            {visibleCases.length ? visibleCases.map((testCase, index) => (
              <div key={index} className="rounded-lg border border-white/10 bg-black/30 p-4 font-mono text-xs">
                {testCase.stdin && (
                  <p className="text-slate-400">stdin: <span className="text-slate-200">{testCase.stdin}</span></p>
                )}
                <p className="mt-2 text-slate-400">stdout: <span className="text-slate-200">{testCase.expectedOutput}</span></p>
              </div>
            )) : (
              <p className="rounded-lg border border-dashed border-white/12 p-4 text-sm text-slate-500">No visible sample cases.</p>
            )}
          </div>
        </div>
      </aside>

      <section className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0d0d12] px-4 py-3">
          <div className="flex items-center gap-2">
            <Code2 className="text-violet-200" size={18} />
            <span className="text-sm font-black text-white">Workspace</span>
          </div>
          <div className="flex items-center gap-2">
            <select
              className="rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
            >
              <option value="javascript">JavaScript</option>
            </select>
            <button onClick={run} disabled={running} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/8 disabled:opacity-50" type="button">
              <Play size={15} /> {running ? 'Running...' : 'Run'}
            </button>
            <button onClick={submit} disabled={submitting} className="gradient-button inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold text-white transition disabled:opacity-50" type="button">
              <Send size={15} /> {submitting ? 'Submitting...' : 'Submit'}
            </button>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[1fr_340px]">
          <div className="relative min-h-[360px] bg-[#07070a]">
            <Editor
              height="100%"
              language={language}
              theme="vs-dark"
              value={code}
              onChange={(value) => setCode(value || '')}
              options={{
                fontSize: 14,
                fontFamily: 'JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace',
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                smoothScrolling: true,
                padding: { top: 18, bottom: 18 },
                automaticLayout: true,
                wordWrap: 'on'
              }}
            />
          </div>

          <aside className="flex min-h-0 flex-col border-t border-white/10 bg-[#0b0b10] lg:border-l lg:border-t-0">
            <div className="border-b border-white/10 p-4">
              <p className="text-sm font-black text-white">Custom input</p>
              <textarea
                className="mt-3 h-24 w-full resize-none rounded-lg border border-white/10 bg-black/30 p-3 font-mono text-xs text-slate-200 outline-none"
                placeholder="stdin for Run"
                value={stdin}
                onChange={(event) => setStdin(event.target.value)}
              />
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              <p className="text-sm font-black text-white">Execution results</p>
              {result ? (
                <div className={`mt-3 rounded-lg border p-4 ${result.passed ? 'border-emerald-300/20 bg-emerald-400/10' : 'border-red-300/20 bg-red-400/10'}`}>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className={result.passed ? 'text-emerald-200' : 'text-red-200'} size={18} />
                    <p className="font-bold text-white">{result.passed ? 'All tests passed' : result.message || 'Tests failed'}</p>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">{result.passedCount ?? 0} / {result.total ?? 0} tests passed</p>
                  {(result.results || []).map((item) => (
                    <div key={item.index} className="mt-3 rounded-md bg-black/25 p-3 font-mono text-xs text-slate-300">
                      Case {item.index + 1}: {item.passed ? 'passed' : `expected ${item.expectedOutput}, got ${item.stdout}`}
                    </div>
                  ))}
                </div>
              ) : output ? (
                <pre className="mt-3 max-h-72 overflow-auto rounded-lg border border-white/10 bg-black/35 p-4 font-mono text-xs text-slate-200 whitespace-pre-wrap">{output}</pre>
              ) : (
                <div className="mt-3 rounded-lg border border-dashed border-white/12 p-8 text-center text-sm text-slate-500">
                  Run code or submit a solution to see results.
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

// client/src/pages/coding/CodingArena.jsx
// Matches video: challenge list with difficulty badges, filter dropdown, tags
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Code2, Clock, ChevronDown, CheckCircle, Lock } from 'lucide-react';
import { api } from '../../services/api';

const DIFFICULTY_COLORS = {
  easy: { badge: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400', dot: 'bg-emerald-400' },
  medium: { badge: 'border-amber-500/30 bg-amber-500/10 text-amber-400', dot: 'bg-amber-400' },
  hard: { badge: 'border-red-500/30 bg-red-500/10 text-red-400', dot: 'bg-red-400' },
};

const LANG_COLORS = {
  javascript: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  python: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  java: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
  cpp: 'text-pink-400 bg-pink-400/10 border-pink-400/20',
};

function DifficultySelect({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const options = ['all', 'easy', 'medium', 'hard'];

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#0d0e1a] px-4 py-2.5 text-sm font-medium text-white hover:border-white/20"
      >
        <span className="capitalize">{value}</span>
        <ChevronDown size={14} className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-20 w-36 rounded-xl border border-white/10 bg-[#0d0e1a] shadow-xl overflow-hidden">
          {options.map(opt => (
            <button key={opt} onClick={() => { onChange(opt); setOpen(false); }}
              className="flex w-full items-center justify-between px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white">
              <span className="capitalize">{opt}</span>
              {value === opt && <CheckCircle size={13} className="text-indigo-400" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CodingArena() {
  const [challenges, setChallenges] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadChallenges = () => {
    setLoading(true);
    setError('');
    api.get('/coding/challenges')
      .then(r => setChallenges(r.data?.data ?? r.data ?? []))
      .catch((err) => {
        setChallenges([]);
        setError(err.response?.data?.message || 'Unable to load coding challenges.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadChallenges();
  }, []);

  const filtered = filter === 'all' ? challenges : challenges.filter(c => c.difficulty === filter);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-6">
      {/* Header */}
      <div className="mb-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">/ CODING</p>
        <h1 className="mt-1 text-4xl font-black text-white">Coding challenges</h1>
        <p className="mt-1 text-sm text-slate-400">
          {filtered.length} sandboxed challenges · JavaScript
        </p>
      </div>

      {/* Filter */}
      <div className="mb-6 flex justify-end">
        <DifficultySelect value={filter} onChange={setFilter} />
      </div>

      {/* Challenge List */}
      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="h-24 rounded-xl bg-white/5 animate-pulse" />)}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-center">
          <p className="text-sm font-semibold text-red-200">{error}</p>
          <button
            type="button"
            onClick={loadChallenges}
            className="mt-4 rounded-lg border border-red-300/20 px-4 py-2 text-sm font-semibold text-red-100 transition hover:bg-red-500/10"
          >
            Retry
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-slate-500">No challenges found.</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((challenge) => {
            const diff = DIFFICULTY_COLORS[challenge.difficulty] || DIFFICULTY_COLORS.easy;
            const langColor = LANG_COLORS[challenge.language?.toLowerCase()] || 'text-slate-400 bg-white/5 border-white/10';

            return (
              <Link key={challenge._id} to={`/coding/${challenge._id}`}
                className="group block rounded-xl border border-white/8 bg-[#0d0e1a] p-5 transition hover:border-indigo-400/30 hover:bg-white/[0.02]">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <Code2 size={16} className="mt-0.5 shrink-0 text-slate-500" />
                    <div className="min-w-0">
                      {/* Difficulty + Language badges */}
                      <div className="mb-1.5 flex items-center gap-2 flex-wrap">
                        <span className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${diff.badge}`}>
                          <span className="capitalize">{challenge.difficulty}</span>
                        </span>
                        <span className={`rounded-md border px-2 py-0.5 text-xs font-semibold uppercase ${langColor}`}>
                          {challenge.language || 'JS'}
                        </span>
                        {challenge.premium && (
                          <span className="flex items-center gap-1 rounded-md border border-yellow-500/30 bg-yellow-500/10 px-2 py-0.5 text-xs font-semibold text-yellow-400">
                            <Lock size={10} /> Pro
                          </span>
                        )}
                      </div>

                      <h3 className="font-bold text-white group-hover:text-indigo-300 transition">{challenge.title}</h3>
                      <p className="mt-1 text-xs text-slate-400 line-clamp-2">{challenge.description}</p>

                      {/* Tags */}
                      {challenge.tags?.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {challenge.tags.map(tag => (
                            <span key={tag} className="rounded-md bg-white/5 px-2 py-0.5 text-xs text-slate-400">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock size={12} />
                    {challenge.estimatedMinutes || 15} min
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

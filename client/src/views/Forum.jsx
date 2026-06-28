import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { MessageSquare, Plus, Search, ThumbsUp, CheckCircle2, Pin } from 'lucide-react';
import { api } from '../services/api';

const CATEGORIES = ['All categories', 'Q&A', 'Showcase', 'Announcements', 'Help', 'General'];
const SORTS      = ['Recent', 'Top voted', 'Unanswered'];

const CATEGORY_STYLE = {
  'Q&A':           'bg-blue-500/15 text-blue-300',
  'Showcase':      'bg-indigo-500/15 text-indigo-300',
  'Announcements': 'bg-amber-500/15 text-amber-300',
  'Help':          'bg-red-500/15 text-red-300',
  'General':       'bg-slate-500/15 text-slate-300',
};

function timeAgo(date) {
  const s = Math.floor((Date.now() - new Date(date)) / 1000);
  if (s < 60)   return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s/60)}m ago`;
  if (s < 86400)return `${Math.floor(s/3600)}h ago`;
  return `${Math.floor(s/86400)}d ago`;
}

// ── Thread list ───────────────────────────────────────────────
export default function Forum() {
  const navigate        = useNavigate();
  const { user }        = useSelector((s) => s.auth);
  const [threads, setThreads]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [q, setQ]               = useState('');
  const [category, setCategory] = useState('All categories');
  const [sort, setSort]         = useState('Recent');
  const [showNew, setShowNew]   = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const params = {};
        if (q)                            params.search   = q;
        if (category !== 'All categories')params.category = category;
        if (sort === 'Top voted')         params.sort     = 'votes';
        if (sort === 'Unanswered')        params.answered = 'false';
        const { data } = await api.get('/forum/threads', { params });
        if (!cancelled) setThreads(data?.data || data || []);
      } catch { if (!cancelled) setThreads([]); }
      finally  { if (!cancelled) setLoading(false); }
    }
    load();
    return () => { cancelled = true; };
  }, [q, category, sort]);

  const displayed = threads.filter((t) => {
    if (sort === 'Unanswered' && t.answered) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">/ Community</p>
          <h1 className="mt-1 text-3xl font-black text-white">Discussions</h1>
          <p className="mt-1 text-sm text-slate-400">
            {displayed.length} thread{displayed.length !== 1 ? 's' : ''} · ask questions, share wins, help peers.
          </p>
        </div>
        <button
          onClick={() => setShowNew(true)}
          className="flex shrink-0 items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-400 transition"
        >
          <Plus size={16} /> New thread
        </button>
      </div>

      {/* New thread modal */}
      {showNew && (
        <NewThreadModal
          onClose={() => setShowNew(false)}
          onCreated={(t) => { setThreads((prev) => [t, ...prev]); setShowNew(false); }}
        />
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            className="w-full rounded-xl border border-white/10 bg-[#18181b] py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-500/50"
            placeholder="Search threads..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select
          className="rounded-xl border border-white/10 bg-[#18181b] px-3 py-2.5 text-sm text-white outline-none"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select
          className="rounded-xl border border-white/10 bg-[#18181b] px-3 py-2.5 text-sm text-white outline-none"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          {SORTS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* Thread list */}
      {loading ? (
        <p className="text-slate-500">Loading threads...</p>
      ) : displayed.length ? (
        <div className="space-y-3">
          {displayed.map((t) => (
            <button
              key={t._id}
              onClick={() => navigate(`/forum/${t._id}`)}
              className="w-full rounded-xl border border-white/8 bg-[#18181b] p-5 text-left hover:border-indigo-500/30 transition"
            >
              <div className="flex items-start gap-4">
                {/* Vote count */}
                <div className="flex w-10 shrink-0 flex-col items-center gap-1">
                  <ThumbsUp size={14} className="text-slate-500" />
                  <span className="text-sm font-bold text-white">{t.votes || 0}</span>
                  <span className="text-[10px] text-slate-600">VOTES</span>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    {t.pinned && <Pin size={12} className="text-amber-400" />}
                    {t.category && (
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${CATEGORY_STYLE[t.category] || CATEGORY_STYLE['General']}`}>
                        {t.category}
                      </span>
                    )}
                    {!t.answered && (
                      <span className="rounded-full border border-slate-600 px-2 py-0.5 text-xs text-slate-500">
                        Unanswered
                      </span>
                    )}
                    {t.answered && (
                      <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-400">
                        <CheckCircle2 size={10} /> Answered
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold text-white leading-snug">{t.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-400">{t.body}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span>{t.author?.name || 'Unknown'}</span>
                    {t.author?.role && (
                      <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                        t.author.role === 'trainer' ? 'bg-indigo-500/20 text-indigo-300' : 'bg-slate-700 text-slate-400'
                      }`}>
                        {t.author.role}
                      </span>
                    )}
                    <span>·</span>
                    <span>{timeAgo(t.createdAt)}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <MessageSquare size={11} />
                      {t.replies?.length || 0} repl{t.replies?.length === 1 ? 'y' : 'ies'}
                    </span>
                    {(t.tags || []).map((tag) => (
                      <span key={tag} className="rounded-full border border-white/8 px-2 py-0.5">{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-white/8 bg-[#18181b] py-20 text-center">
          <MessageSquare size={40} className="text-slate-600" />
          <p className="mt-3 font-semibold text-slate-400">No threads found. Be the first to post!</p>
        </div>
      )}
    </div>
  );
}

// ── Thread detail ─────────────────────────────────────────────
export function ForumThread() {
  const { id }        = useParams();
  const { user }      = useSelector((s) => s.auth);
  const [thread, setThread] = useState(null);
  const [reply, setReply]   = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api.get(`/forum/threads/${id}`)
      .then(({ data }) => { if (!cancelled) { setThread(data?.data || data); setLoading(false); } })
      .catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  const submitReply = async () => {
    if (!reply.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await api.post(`/forum/threads/${id}/replies`, { body: reply });
      setThread(data?.data || data);
      setReply('');
    } catch { /* silent */ }
    finally { setSubmitting(false); }
  };

  const vote = async (replyId) => {
    try {
      const { data } = await api.patch(`/forum/threads/${id}/replies/${replyId}/vote`);
      setThread(data?.data || data);
    } catch { /* silent */ }
  };

  const accept = async (replyId) => {
    try {
      const { data } = await api.patch(`/forum/threads/${id}/replies/${replyId}/accept`);
      setThread(data?.data || data);
    } catch { /* silent */ }
  };

  if (loading) return <p className="text-slate-500 p-6">Loading thread...</p>;
  if (!thread) return <p className="text-red-400 p-6">Thread not found.</p>;

  return (
    <div className="space-y-6 max-w-3xl">
      <Link to="/forum" className="text-sm text-indigo-400 hover:underline">← Back to discussions</Link>

      {/* Thread */}
      <div className="rounded-xl border border-white/8 bg-[#18181b] p-6">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {thread.category && (
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${CATEGORY_STYLE[thread.category] || CATEGORY_STYLE['General']}`}>
              {thread.category}
            </span>
          )}
          {(thread.tags || []).map((tag) => (
            <span key={tag} className="rounded-full border border-white/8 px-2 py-0.5 text-xs text-slate-500">{tag}</span>
          ))}
        </div>
        <h1 className="text-2xl font-black text-white">{thread.title}</h1>
        <p className="mt-4 whitespace-pre-wrap text-slate-300 leading-relaxed">{thread.body}</p>
        <p className="mt-4 text-xs text-slate-500">
          Posted by <span className="text-slate-400">{thread.author?.name}</span> · {timeAgo(thread.createdAt)}
        </p>
      </div>

      {/* Replies */}
      {(thread.replies || []).length > 0 && (
        <div className="space-y-3">
          <h2 className="font-bold text-white">{thread.replies.length} repl{thread.replies.length === 1 ? 'y' : 'ies'}</h2>
          {thread.replies.map((r) => (
            <div
              key={r._id}
              className={`rounded-xl border p-5 ${r.accepted ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-white/8 bg-[#18181b]'}`}
            >
              {r.accepted && (
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-emerald-400">
                  <CheckCircle2 size={14} /> Accepted answer
                </div>
              )}
              <p className="whitespace-pre-wrap text-slate-300 leading-relaxed">{r.body}</p>
              <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
                <span>{r.author?.name}</span>
                <span>·</span>
                <span>{timeAgo(r.createdAt)}</span>
                <button
                  onClick={() => vote(r._id)}
                  className="flex items-center gap-1 rounded-md px-2 py-1 hover:bg-white/6 transition"
                >
                  <ThumbsUp size={12} /> {r.votes || 0}
                </button>
                {user && (thread.author?._id === user?.id || thread.author?._id === user?._id) && !r.accepted && (
                  <button
                    onClick={() => accept(r._id)}
                    className="flex items-center gap-1 rounded-md border border-emerald-500/30 px-2 py-1 text-emerald-400 hover:bg-emerald-500/10 transition"
                  >
                    <CheckCircle2 size={12} /> Accept
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reply box */}
      {user && (
        <div className="rounded-xl border border-white/8 bg-[#18181b] p-5">
          <h3 className="mb-3 font-semibold text-white">Post a reply</h3>
          <textarea
            className="w-full resize-none rounded-lg border border-white/10 bg-white/4 p-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-500/50 min-h-28"
            placeholder="Share your answer or thoughts..."
            value={reply}
            onChange={(e) => setReply(e.target.value)}
          />
          <button
            onClick={submitReply}
            disabled={submitting || !reply.trim()}
            className="mt-3 rounded-lg bg-indigo-500 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-400 disabled:opacity-50 transition"
          >
            {submitting ? 'Posting...' : 'Post reply'}
          </button>
        </div>
      )}
    </div>
  );
}

// ── New thread modal ──────────────────────────────────────────
function NewThreadModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ title: '', body: '', category: 'Q&A', tags: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const set = (f) => (e) => setForm((v) => ({ ...v, [f]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/forum/threads', {
        title: form.title, body: form.body, category: form.category,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      });
      onCreated(data?.data || data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to post thread.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#18181b] p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-black text-white">New thread</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white text-xl leading-none">×</button>
        </div>
        {error && <p className="mb-4 text-sm text-red-400">{error}</p>}
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">Category</label>
            <select className="w-full rounded-lg border border-white/10 bg-[#0d0d0f] px-3 py-2.5 text-sm text-white outline-none" value={form.category} onChange={set('category')}>
              {['Q&A','Showcase','Announcements','Help','General'].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">Title</label>
            <input
              className="w-full rounded-lg border border-white/10 bg-[#0d0d0f] px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500/50"
              placeholder="What's your question or topic?"
              required value={form.title} onChange={set('title')}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">Body</label>
            <textarea
              className="w-full min-h-32 resize-none rounded-lg border border-white/10 bg-[#0d0d0f] px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500/50"
              placeholder="Describe your question or share your work..."
              required value={form.body} onChange={set('body')}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-slate-500">Tags (comma-separated)</label>
            <input
              className="w-full rounded-lg border border-white/10 bg-[#0d0d0f] px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500/50"
              placeholder="react, typescript, hooks"
              value={form.tags} onChange={set('tags')}
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 rounded-lg border border-white/10 py-2.5 text-sm text-slate-300 hover:bg-white/6 transition">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 rounded-lg bg-indigo-500 py-2.5 text-sm font-semibold text-white hover:bg-indigo-400 disabled:opacity-50 transition">
              {loading ? 'Posting...' : 'Post thread'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


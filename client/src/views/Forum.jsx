// client/src/pages/forum/Forum.jsx
// Matches video: thread list, vote count, category + sort filters, + New thread button
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, MessageSquare, ChevronUp, ChevronDown, CheckCircle } from 'lucide-react';
import { api } from '../../services/api';
import { useSelector } from 'react-redux';

const CATEGORIES = ['All categories', 'Q&A', 'Showcase', 'Announcements', 'General'];
const SORT_OPTIONS = ['Recent', 'Top', 'Unanswered'];

const CATEGORY_COLORS = {
  'Q&A': 'border-blue-500/30 bg-blue-500/10 text-blue-400',
  'Showcase': 'border-purple-500/30 bg-purple-500/10 text-purple-400',
  'Announcements': 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  'General': 'border-slate-500/30 bg-slate-500/10 text-slate-400',
};

const ROLE_BADGE = {
  trainer: 'bg-indigo-500/15 text-indigo-300',
  admin: 'bg-red-500/15 text-red-300',
  student: 'bg-emerald-500/10 text-emerald-400',
};

function FilterSelect({ value, onChange, options }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#0d0e1a] px-3 py-2 text-sm font-medium text-white hover:border-white/20 whitespace-nowrap">
        {value} <ChevronDown size={13} className="text-slate-400" />
      </button>
      {open && (
        <div className="absolute right-0 top-10 z-20 min-w-full rounded-xl border border-white/10 bg-[#0d0e1a] shadow-xl overflow-hidden">
          {options.map(opt => (
            <button key={opt} onClick={() => { onChange(opt); setOpen(false); }}
              className="flex w-full items-center justify-between px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white whitespace-nowrap">
              {opt} {value === opt && <CheckCircle size={12} className="text-indigo-400 ml-4" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ThreadCard({ thread }) {
  const catClass = CATEGORY_COLORS[thread.category] || 'border-white/10 bg-white/5 text-slate-400';
  const roleClass = ROLE_BADGE[thread.author?.role] || ROLE_BADGE.student;

  return (
    <Link to={`/forum/${thread._id}`}
      className="group block rounded-xl border border-white/8 bg-[#0d0e1a] transition hover:border-indigo-400/25 hover:bg-white/[0.01]">
      <div className="flex items-stretch">
        {/* Vote column */}
        <div className="flex w-16 shrink-0 flex-col items-center justify-center gap-0.5 border-r border-white/8 py-4">
          <p className="text-lg font-black text-white">{thread.votes || 0}</p>
          <p className="text-[9px] uppercase tracking-wide text-slate-600">VOTES</p>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 p-4">
          {/* Badges */}
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${catClass}`}>
              {thread.category}
            </span>
            {!thread.answeredAt && (
              <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-slate-500">
                Unanswered
              </span>
            )}
            {thread.answeredAt && (
              <span className="flex items-center gap-1 rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-400">
                <CheckCircle size={10} /> Answered
              </span>
            )}
          </div>

          <h3 className="font-bold text-white group-hover:text-indigo-300 transition line-clamp-1">
            {thread.title}
          </h3>
          <p className="mt-1 text-sm text-slate-400 line-clamp-2">{thread.content}</p>

          {/* Footer */}
          <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
            <span className="font-medium text-slate-400">{thread.author?.name}</span>
            {thread.author?.role && (
              <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold capitalize ${roleClass}`}>
                {thread.author.role}
              </span>
            )}
            <span>·</span>
            <span>{formatTimeAgo(thread.createdAt)}</span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <MessageSquare size={10} /> {thread.replyCount || 0}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function NewThreadModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ title: '', content: '', category: 'Q&A' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.post('/forum', form);
      onCreated(data);
      onClose();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create thread');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0d0e1a] p-6">
        <h2 className="mb-5 text-lg font-bold text-white">New thread</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">Category</label>
            <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none focus:border-indigo-500/50">
              {CATEGORIES.filter(c => c !== 'All categories').map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">Title</label>
            <input value={form.title} onChange={e => setForm({...form, title: e.target.value})}
              placeholder="What's your question or topic?" maxLength={200}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500/50" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">Content</label>
            <textarea value={form.content} onChange={e => setForm({...form, content: e.target.value})}
              placeholder="Describe your question or share your update..." rows={5} maxLength={5000}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500/50 resize-none" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 rounded-lg border border-white/15 py-2.5 text-sm font-medium text-slate-300 hover:border-white/30">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 rounded-lg bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-50">
              {loading ? 'Posting...' : 'Post thread'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Forum() {
  const [threads, setThreads] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All categories');
  const [sort, setSort] = useState('Recent');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams();
    if (category !== 'All categories') params.set('category', category);
    if (sort !== 'Recent') params.set('sort', sort.toLowerCase());

    api.get(`/forum?${params}`)
      .then(r => setThreads(r.data?.threads || r.data || []))
      .catch(() => setThreads(SAMPLE_THREADS))
      .finally(() => setLoading(false));
  }, [category, sort]);

  const filtered = threads.filter(t => {
    const q = search.toLowerCase();
    return !q || t.title?.toLowerCase().includes(q) || t.content?.toLowerCase().includes(q);
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-6">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">/ COMMUNITY</p>
          <h1 className="mt-1 text-4xl font-black text-white">Discussions</h1>
          <p className="mt-1 text-sm text-slate-400">
            {filtered.length} threads · ask questions, share wins, help peers.
          </p>
        </div>
        <button onClick={() => setShowModal(true)}
          className="flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-500">
          <Plus size={16} /> New thread
        </button>
      </div>

      {/* Search + Filters */}
      <div className="mb-5 flex gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search threads..."
            className="w-full rounded-xl border border-white/10 bg-[#0d0e1a] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500/50" />
        </div>
        <FilterSelect value={category} onChange={setCategory} options={CATEGORIES} />
        <FilterSelect value={sort} onChange={setSort} options={SORT_OPTIONS} />
      </div>

      {/* Thread List */}
      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-28 rounded-xl bg-white/5 animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-slate-500">No threads found. Start a discussion!</div>
      ) : (
        <div className="space-y-3">
          {filtered.map(thread => <ThreadCard key={thread._id} thread={thread} />)}
        </div>
      )}

      {showModal && (
        <NewThreadModal
          onClose={() => setShowModal(false)}
          onCreated={thread => setThreads(prev => [thread, ...prev])}
        />
      )}
    </div>
  );
}

function formatTimeAgo(date) {
  if (!date) return '';
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

const SAMPLE_THREADS = [
  { _id: '1', category: 'Announcements', title: '[seed] Welcome to SkillSphere Discussions 👋', content: 'This is the place to ask questions, share what you\'re learning, post project showcases...', votes: 0, author: { name: 'Alex Kim', role: 'student' }, createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), replyCount: 0 },
  { _id: '2', category: 'Showcase', title: '[seed] Just finished the React + Hooks course — sharing my notes app', content: 'Spent last weekend building a notes app using everything from the course...', votes: 0, author: { name: 'Sarah Chen', role: 'trainer' }, createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), replyCount: 0 },
  { _id: '3', category: 'Q&A', title: '[seed] FastAPI background tasks vs Celery — when to choose what?', content: 'Building an LMS-style app and I need to send emails on enrollment + run nightly aggregate jobs...', votes: 0, author: { name: 'Sarah Chen', role: 'trainer' }, createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), replyCount: 0 },
  { _id: '4', category: 'Q&A', title: '[seed] How do I correctly type a generic React component in TypeScript?', content: 'I\'m trying to make a Select<T> that accepts an items array of T plus a getKey/getLabel function...', votes: 0, author: { name: 'Sarah Chen', role: 'trainer' }, createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), replyCount: 0 },
];

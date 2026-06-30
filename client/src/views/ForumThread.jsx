// client/src/views/ForumThread.jsx
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowLeft, ChevronUp, CheckCircle, MessageSquare, Pin, Loader2,
} from 'lucide-react';
import { api } from '../services/api';

const CATEGORY_COLORS = {
  'Q&A': 'border-blue-500/30 bg-blue-500/10 text-blue-400',
  'Showcase': 'border-purple-500/30 bg-purple-500/10 text-purple-400',
  'Announcements': 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  'Help': 'border-pink-500/30 bg-pink-500/10 text-pink-400',
  'General': 'border-slate-500/30 bg-slate-500/10 text-slate-400',
};

const ROLE_BADGE = {
  trainer: 'bg-indigo-500/15 text-indigo-300',
  admin: 'bg-red-500/15 text-red-300',
  student: 'bg-emerald-500/10 text-emerald-400',
};

function formatTimeAgo(date) {
  if (!date) return '';
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function AuthorTag({ author }) {
  const roleClass = ROLE_BADGE[author?.role] || ROLE_BADGE.student;
  return (
    <span className="flex items-center gap-2">
      <span className="font-medium text-slate-300">{author?.name}</span>
      {author?.role && (
        <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold capitalize ${roleClass}`}>
          {author.role}
        </span>
      )}
    </span>
  );
}

function ReplyCard({ reply, threadAuthorId, currentUserId, onVote, onAccept, voting, accepting }) {
  const isOwnReply = reply.author?._id === currentUserId;
  const canAccept = threadAuthorId === currentUserId && !isOwnReply;

  return (
    <div className={`rounded-xl border p-4 ${reply.accepted ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-white/8 bg-[#0d0e1a]'}`}>
      <div className="flex gap-4">
        {/* Vote column */}
        <div className="flex shrink-0 flex-col items-center gap-1 pt-1">
          <button
            onClick={() => !isOwnReply && onVote(reply._id)}
            disabled={isOwnReply || voting === reply._id}
            title={isOwnReply ? "Can't vote on your own reply" : 'Upvote'}
            className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-slate-400 enabled:hover:border-indigo-400/40 enabled:hover:text-indigo-300 disabled:opacity-30"
          >
            {voting === reply._id ? <Loader2 size={14} className="animate-spin" /> : <ChevronUp size={16} />}
          </button>
          <span className="text-sm font-bold text-white">{reply.votes || 0}</span>
        </div>

        {/* Body */}
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <AuthorTag author={reply.author} />
              <span>·</span>
              <span>{formatTimeAgo(reply.createdAt)}</span>
            </div>
            {reply.accepted && (
              <span className="flex items-center gap-1 rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-400">
                <CheckCircle size={11} /> Accepted answer
              </span>
            )}
          </div>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">{reply.body}</p>

          {canAccept && !reply.accepted && (
            <button
              onClick={() => onAccept(reply._id)}
              disabled={accepting}
              className="mt-3 flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/20 disabled:opacity-50"
            >
              <CheckCircle size={12} /> {accepting ? 'Marking...' : 'Mark as accepted'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ForumThread() {
  const { id } = useParams();
  const { user } = useSelector((s) => s.auth);
  const [thread, setThread] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState('');
  const [voting, setVoting] = useState(null);
  const [accepting, setAccepting] = useState(false);

  const loadThread = () => {
    return api.get(`/forum/threads/${id}`)
      .then(({ data }) => setThread(data.data))
      .catch((err) => {
        setError(err.response?.data?.message || 'Thread not found');
      });
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    api.get(`/forum/threads/${id}`)
      .then(({ data }) => { if (!cancelled) setThread(data.data); })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || 'Thread not found');
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  const submitReply = async (e) => {
    e.preventDefault();
    if (replyBody.trim().length < 2) {
      setPostError('Reply must be at least 2 characters.');
      return;
    }
    setPosting(true);
    setPostError('');
    try {
      const { data } = await api.post(`/forum/threads/${id}/replies`, { body: replyBody });
      setThread(data.data);
      setReplyBody('');
    } catch (err) {
      setPostError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to post reply');
    } finally {
      setPosting(false);
    }
  };

  const handleVote = async (replyId) => {
    setVoting(replyId);
    try {
      const { data } = await api.patch(`/forum/threads/${id}/replies/${replyId}/vote`);
      setThread(data.data);
    } catch {
      // Silently ignore — vote state simply won't update
    } finally {
      setVoting(null);
    }
  };

  const handleAccept = async (replyId) => {
    setAccepting(true);
    try {
      const { data } = await api.patch(`/forum/threads/${id}/replies/${replyId}/accept`);
      setThread(data.data);
    } catch {
      // Silently ignore
    } finally {
      setAccepting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center text-slate-500">
        <Loader2 size={20} className="mx-auto mb-3 animate-spin" />
        Loading thread...
      </div>
    );
  }

  if (error || !thread) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-slate-400">{error || 'Thread not found'}</p>
        <Link to="/forum" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-400 hover:text-indigo-300">
          <ArrowLeft size={14} /> Back to discussions
        </Link>
      </div>
    );
  }

  const catClass = CATEGORY_COLORS[thread.category] || 'border-white/10 bg-white/5 text-slate-400';
  const sortedReplies = [...(thread.replies || [])].sort((a, b) => {
    if (a.accepted !== b.accepted) return a.accepted ? -1 : 1;
    return (b.votes || 0) - (a.votes || 0);
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:px-6">
      <Link to="/forum" className="mb-5 flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white">
        <ArrowLeft size={14} /> Back to discussions
      </Link>

      {/* Thread */}
      <div className="rounded-xl border border-white/8 bg-[#0d0e1a] p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${catClass}`}>{thread.category}</span>
          {thread.pinned && (
            <span className="flex items-center gap-1 rounded-md border border-indigo-500/20 bg-indigo-500/10 px-2 py-0.5 text-xs text-indigo-400">
              <Pin size={10} /> Pinned
            </span>
          )}
          {thread.answered ? (
            <span className="flex items-center gap-1 rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-400">
              <CheckCircle size={10} /> Answered
            </span>
          ) : (
            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-slate-500">Unanswered</span>
          )}
        </div>

        <h1 className="text-2xl font-black text-white">{thread.title}</h1>

        <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
          <AuthorTag author={thread.author} />
          <span>·</span>
          <span>{formatTimeAgo(thread.createdAt)}</span>
          <span>·</span>
          <span className="flex items-center gap-1"><MessageSquare size={10} /> {thread.replies?.length || 0} replies</span>
        </div>

        <p className="mt-5 whitespace-pre-wrap text-sm leading-relaxed text-slate-300">{thread.body}</p>
      </div>

      {/* Replies */}
      <div className="mt-6 space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-400">
          {sortedReplies.length} {sortedReplies.length === 1 ? 'Reply' : 'Replies'}
        </h2>
        {sortedReplies.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 py-10 text-center text-sm text-slate-500">
            No replies yet. Be the first to help out!
          </div>
        ) : (
          sortedReplies.map((reply) => (
            <ReplyCard
              key={reply._id}
              reply={reply}
              threadAuthorId={thread.author?._id}
              currentUserId={user?.id}
              onVote={handleVote}
              onAccept={handleAccept}
              voting={voting}
              accepting={accepting}
            />
          ))
        )}
      </div>

      {/* Reply form */}
      <form onSubmit={submitReply} className="mt-6 rounded-xl border border-white/8 bg-[#0d0e1a] p-4">
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-400">Your reply</label>
        {postError && (
          <div className="mb-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {postError}
          </div>
        )}
        <textarea
          value={replyBody}
          onChange={(e) => setReplyBody(e.target.value)}
          placeholder="Share your answer or thoughts..."
          rows={4}
          maxLength={3000}
          className="w-full resize-none rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500/50"
        />
        <div className="mt-3 flex justify-end">
          <button
            type="submit"
            disabled={posting}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {posting ? 'Posting...' : 'Post reply'}
          </button>
        </div>
      </form>
    </div>
  );
}
// client/src/pages/referral/Referral.jsx
// Matches video: "Give 10% off. Earn 100 XP per friend." + referral link + stats grid + leaderboard
import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Copy, Check, Share2, Gift, Users, CheckCircle, Clock, Zap, Trophy } from 'lucide-react';
import { api } from '../../services/api';

export default function Referral() {
  const { user } = useSelector(s => s.auth);
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState({ invited: 0, completed: 0, pending: 0, xpEarned: 0 });
  const [invites, setInvites] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  const referralLink = `${window.location.origin}/register?ref=${user?.referralCode || ''}`;

  useEffect(() => {
    Promise.all([
      api.get('/referrals/stats').catch(() => ({ data: { invited: 0, completed: 0, pending: 0, xpEarned: 0 } })),
      api.get('/referrals/invites').catch(() => ({ data: [] })),
      api.get('/referrals/leaderboard').catch(() => ({ data: [] })),
    ]).then(([statsRes, invitesRes, lbRes]) => {
      setStats(statsRes.data);
      setInvites(invitesRes.data);
      setLeaderboard(lbRes.data);
    }).finally(() => setLoading(false));
  }, []);

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const shareLink = () => {
    if (navigator.share) {
      navigator.share({ title: 'Join SkillSphere', text: 'Get 10% off with my referral!', url: referralLink });
    } else {
      copyLink();
    }
  };

  const STAT_CARDS = [
    { icon: Users, label: 'Friends invited', value: stats.invited, color: 'text-indigo-400' },
    { icon: CheckCircle, label: 'Completed', value: stats.completed, color: 'text-emerald-400' },
    { icon: Clock, label: 'Pending', value: stats.pending, color: 'text-amber-400' },
    { icon: Zap, label: 'XP earned', value: stats.xpEarned, color: 'text-yellow-400' },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:px-6">
      {/* Hero */}
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">/ REFER A FRIEND</p>
        <h1 className="mt-2 text-5xl font-black leading-tight text-white">
          Give <span className="text-amber-400">10% off.</span>
          <br />
          Earn <span className="text-amber-400">100 XP</span> per friend.
        </h1>
        <p className="mt-3 max-w-xl text-slate-400">
          Share your link. When a friend joins and makes their first payment, you climb the leaderboard and unlock XP toward your next level.
        </p>
      </div>

      {/* Referral Link Card */}
      <div className="mb-6 rounded-2xl border border-white/10 bg-[#0d0e1a] p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-500/15">
            <Gift size={18} className="text-indigo-400" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Your referral link</p>
          </div>
        </div>

        <div className="flex gap-3">
          <input
            readOnly
            value={referralLink}
            className="flex-1 min-w-0 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-300 outline-none font-mono"
          />
          <button onClick={copyLink}
            className="flex shrink-0 items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-semibold text-white hover:border-white/30 hover:bg-white/5 transition">
            {copied ? <><Check size={14} className="text-emerald-400" /> Copied!</> : <><Copy size={14} /> Copy link</>}
          </button>
          <button onClick={shareLink}
            className="flex shrink-0 items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-semibold text-white hover:border-white/30 hover:bg-white/5 transition">
            <Share2 size={14} /> Share
          </button>
        </div>

        <p className="mt-3 text-xs text-slate-500">
          Your code: <span className="font-mono font-bold text-indigo-400">{user?.referralCode || 'LOADING...'}</span>
        </p>
      </div>

      {/* Stats Grid */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {STAT_CARDS.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="rounded-xl border border-white/8 bg-[#0d0e1a] p-5">
            <Icon size={18} className={`mb-3 ${color}`} />
            <p className="text-3xl font-black text-white">{value}</p>
            <p className="mt-1 text-xs text-slate-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Bottom grid */}
      <div className="grid gap-5 md:grid-cols-2">
        {/* My Invites */}
        <div className="rounded-xl border border-white/8 bg-[#0d0e1a] p-5">
          <h2 className="mb-4 font-bold text-white">My invites</h2>
          {invites.length === 0 ? (
            <p className="py-4 text-sm text-slate-500">No invites yet. Share your link to get started.</p>
          ) : (
            <div className="space-y-3">
              {invites.map((inv, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="grid h-7 w-7 place-items-center rounded-full bg-indigo-500/20 text-xs font-bold text-indigo-300">
                      {inv.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{inv.name}</p>
                      <p className="text-xs text-slate-500">{inv.joinedAt ? new Date(inv.joinedAt).toLocaleDateString() : 'Pending'}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-semibold ${inv.completed ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {inv.completed ? '✓ Completed' : '⏳ Pending'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Referrers */}
        <div className="rounded-xl border border-white/8 bg-[#0d0e1a] p-5">
          <div className="mb-4 flex items-center gap-2">
            <Trophy size={16} className="text-amber-400" />
            <h2 className="font-bold text-white">Top referrers</h2>
          </div>
          {leaderboard.length === 0 ? (
            <p className="py-4 text-sm text-slate-500">Be the first to climb the leaderboard.</p>
          ) : (
            <div className="space-y-3">
              {leaderboard.slice(0, 5).map((entry, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className={`w-5 text-center text-sm font-black ${
                    i === 0 ? 'text-amber-400' : i === 1 ? 'text-slate-300' : i === 2 ? 'text-amber-600' : 'text-slate-500'
                  }`}>#{i + 1}</span>
                  <div className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-xs font-bold text-white">
                    {entry.name?.[0]?.toUpperCase()}
                  </div>
                  <p className="flex-1 text-sm font-medium text-white">{entry.name}</p>
                  <p className="text-sm font-bold text-indigo-400">{entry.referralCount} friends</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-slate-600">
        XP is credited when your friend completes their first paid checkout. Self-referrals are not eligible.
      </p>
    </div>
  );
}
import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Copy, Check, Gift, Users, TrendingUp, Share2 } from 'lucide-react';
import { api } from '../services/api';

export default function Referrals() {
  const { user: authUser } = useSelector((s) => s.auth);
  const [user, setUser]   = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api.get('/users/me').then(({ data }) => setUser(data.user)).catch(() => {});
  }, []);

  const refCode = user?.referralCode || authUser?.referralCode || '';
  const refLink = refCode ? `${window.location.origin}/register?ref=${refCode}` : '';
  const refCount = user?.referralCount ?? authUser?.referralCount ?? 0;

  const copy = (text) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const steps = [
    { icon: Share2, title: 'Share your link', desc: 'Send your unique referral link to friends or post it online.' },
    { icon: Users,  title: 'They sign up',    desc: 'When someone registers using your link, they\'re linked to your account.' },
    { icon: Gift,   title: 'Both benefit',    desc: 'You earn referral credit — they get a head start on their learning journey.' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">/ Referrals</p>
        <h1 className="mt-1 text-3xl font-black text-white">Refer &amp; earn</h1>
        <p className="mt-1 text-sm text-slate-400">
          Invite friends to SkillSphere. Every signup through your link is tracked automatically.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border border-white/8 bg-[#18181b] p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
            <Users size={12} /> Referred users
          </p>
          <p className="mt-2 text-5xl font-black text-white">{refCount}</p>
          <p className="mt-1 text-xs text-slate-500">Total signups via your link</p>
        </div>
        <div className="rounded-xl border border-white/8 bg-[#18181b] p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 flex items-center gap-1.5">
            <TrendingUp size={12} /> Your code
          </p>
          <p className="mt-2 text-2xl font-black tracking-widest text-indigo-400 font-mono">
            {refCode || '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">Share this code directly</p>
        </div>
        <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/6 p-6 sm:col-span-2 lg:col-span-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400 flex items-center gap-1.5">
            <Gift size={12} /> Bonus
          </p>
          <p className="mt-2 text-lg font-bold text-white">Every friend matters</p>
          <p className="mt-1 text-xs text-slate-400 leading-relaxed">
            Referrals are tracked and may unlock future rewards as the program grows.
          </p>
        </div>
      </div>

      {/* Referral link card */}
      <div className="rounded-xl border border-white/10 bg-[#18181b] p-6">
        <h2 className="font-bold text-white text-lg mb-1">Your referral link</h2>
        <p className="text-sm text-slate-400 mb-4">
          Anyone who clicks this link and registers will be credited to your account.
        </p>
        {refLink ? (
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={refLink}
              className="flex-1 rounded-lg border border-white/10 bg-[#0d0d0f] px-4 py-3 font-mono text-xs text-slate-300 outline-none select-all"
              onClick={(e) => e.target.select()}
            />
            <button
              onClick={() => copy(refLink)}
              className="flex shrink-0 items-center gap-2 rounded-lg bg-indigo-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400"
              type="button"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? 'Copied!' : 'Copy link'}
            </button>
          </div>
        ) : (
          <p className="text-sm text-slate-500 italic">Loading your referral link…</p>
        )}
      </div>

      {/* How it works */}
      <div>
        <h2 className="font-bold text-white text-lg mb-4">How it works</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {steps.map(({ icon: Icon, title, desc }, i) => (
            <div key={title} className="rounded-xl border border-white/8 bg-[#18181b] p-5">
              <div className="mb-4 flex items-center gap-3">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-500/15 text-indigo-400">
                  <Icon size={16} />
                </span>
                <span className="text-xs font-bold text-slate-500">Step {i + 1}</span>
              </div>
              <h3 className="font-bold text-white text-sm">{title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// client/src/views/Badges.jsx
import { useSelector } from 'react-redux';
import { Flame, Zap, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../services/api';

const ALL_BADGES = [
  { key: 'first_steps',      icon: '🌱', name: 'First Steps',      tier: 'BRONZE', desc: 'Enrolled in your first course' },
  { key: 'knowledge_seeker', icon: '📖', name: 'Knowledge Seeker', tier: 'GOLD',   desc: 'Complete 5 courses' },
  { key: 'scholar',          icon: '🎓', name: 'Scholar',          tier: 'GOLD',   desc: 'Complete 10 courses' },
  { key: 'quiz_rookie',      icon: '🎯', name: 'Quiz Rookie',      tier: 'BRONZE', desc: 'Pass your first quiz (≥70%)' },
  { key: 'quiz_ace',         icon: '💯', name: 'Quiz Ace',         tier: 'BRONZE', desc: 'Score 90%+ on any quiz' },
  { key: 'coder',            icon: '⚡', name: 'Coder',            tier: 'BRONZE', desc: 'Solve your first coding challenge' },
  { key: 'code_warrior',     icon: '⚔️', name: 'Code Warrior',    tier: 'SILVER', desc: 'Solve 10 coding challenges' },
  { key: 'community_voice',  icon: '💬', name: 'Community Voice', tier: 'SILVER', desc: 'Post your first forum thread' },
  { key: 'helper',           icon: '🤝', name: 'Helper',          tier: 'SILVER', desc: 'Get a reply accepted as the answer' },
  { key: 'on_fire',          icon: '🔥', name: 'On Fire',         tier: 'GOLD',   desc: '5-day learning streak' },
  { key: 'unstoppable',      icon: '🏆', name: 'Unstoppable',     tier: 'GOLD',   desc: '7-day learning streak' },
  { key: 'rising_star',      icon: '⭐', name: 'Rising Star',     tier: 'GOLD',   desc: 'Reach level 5' },
  { key: 'skill_master',     icon: '🥇', name: 'Skill Master',    tier: 'PLATINUM',desc: 'Reach level 10' },
];

const TIER_STYLE = {
  BRONZE:   'border-amber-700/40  bg-amber-900/15  text-amber-400',
  SILVER:   'border-slate-400/30  bg-slate-700/15  text-slate-300',
  GOLD:     'border-yellow-500/40 bg-yellow-900/15 text-yellow-400',
  PLATINUM: 'border-cyan-400/40   bg-cyan-900/15   text-cyan-300',
};

export default function Badges() {
  const { user } = useSelector((s) => s.auth);
  const [earnedKeys, setEarnedKeys] = useState([]);

  useEffect(() => {
    if (user?.badges?.length) {
      setEarnedKeys(user.badges.map((badge) => badge.id || badge.key || badge));
    }

    api.get('/users/me/badges')
      .then(({ data }) => {
        setEarnedKeys((data || []).map((badge) => badge.key || badge.id || badge));
      })
      .catch(() => {});
  }, [user?.badges]);

  const xp       = user?.xp       ?? 0;
  const level    = user?.level     ?? 1;
  const xpToNext = user?.xpToNext  ?? 200;
  const streak   = user?.streak    ?? 0;
  const xpPct    = Math.min(100, Math.round((xp % xpToNext) / xpToNext * 100));
  const earned   = earnedKeys.length;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">/ Achievements</p>
        <h1 className="mt-1 text-3xl font-black text-white">Your progress</h1>
        <p className="mt-1 text-sm text-slate-400">Earn XP, level up, and unlock badges as you learn.</p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-white/8 bg-[#18181b] p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 flex items-center gap-1">
            <Zap size={12} /> Level
          </p>
          <p className="mt-2 text-5xl font-black text-white">{level}</p>
          <div className="mt-3 h-2 rounded-full bg-white/8">
            <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-400" style={{ width: `${xpPct}%` }} />
          </div>
          <p className="mt-1 text-xs text-slate-500">{xp % xpToNext} / {xpToNext} XP to next level</p>
        </div>
        <div className="rounded-xl border border-white/8 bg-[#18181b] p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 flex items-center gap-1">
            <Star size={12} /> Total XP
          </p>
          <p className="mt-2 text-5xl font-black text-amber-400">{xp}</p>
          <p className="mt-2 text-xs text-slate-500">All-time earnings</p>
        </div>
        <div className="rounded-xl border border-white/8 bg-[#18181b] p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 flex items-center gap-1">
            <Flame size={12} /> Streak
          </p>
          <p className="mt-2 text-5xl font-black text-orange-400">{streak} <span className="text-3xl">days</span></p>
          <p className="mt-2 text-xs text-slate-500">Keep going — log in tomorrow</p>
        </div>
      </div>

      {/* Badge grid */}
      <h2 className="font-bold text-white text-lg">
        Badges ({earned} / {ALL_BADGES.length})
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
        {ALL_BADGES.map((badge) => {
          const isEarned = earnedKeys.includes(badge.key);
          return (
            <div
              key={badge.key}
              className={`relative rounded-xl border p-4 text-center transition ${
                isEarned
                  ? TIER_STYLE[badge.tier]
                  : 'border-white/6 bg-white/2 opacity-40 grayscale'
              }`}
            >
              {!isEarned && (
                <span className="absolute right-2 top-2 text-slate-500">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                </span>
              )}
              <span className="text-3xl">{badge.icon}</span>
              <p className="mt-2 text-xs font-semibold text-white">{badge.name}</p>
              <p className="mt-0.5 text-[10px] text-slate-500 leading-snug">{badge.desc}</p>
              <span className={`mt-2 inline-block text-[9px] font-bold uppercase tracking-wider ${isEarned ? '' : 'text-slate-600'}`}>
                {badge.tier}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
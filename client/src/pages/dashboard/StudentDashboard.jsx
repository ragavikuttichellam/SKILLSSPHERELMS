// client/src/pages/dashboard/StudentDashboard.jsx
// Matches video: XP bar, streak, stat cards, continue learning, AI tools sidebar, quiz scores
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  BookOpen, Trophy, Briefcase, Award, ArrowRight,
  Sparkles, ChevronRight, Flame, Star, TrendingUp,
  Brain, FileText, Mic, Map, MessageSquare, Zap
} from 'lucide-react';
import { api } from '../../services/api';

// ── Reusable stat card ────────────────────────────────────────────────────────
function StatCard({ icon: Icon, value, label, color = 'text-indigo-400' }) {
  return (
    <div className="rounded-xl border border-white/8 bg-[#0d0e1a] p-5">
      <Icon size={20} className={`mb-3 ${color}`} />
      <p className="text-3xl font-black text-white">{value}</p>
      <p className="mt-1 text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
    </div>
  );
}

// ── XP Progress bar ───────────────────────────────────────────────────────────
function XPBar({ level, xp, xpToNextLevel, streak, badges }) {
  const pct = Math.min(100, Math.round((xp / xpToNextLevel) * 100));

  return (
    <div className="rounded-xl border border-white/8 bg-[#0d0e1a] p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-sm font-black text-white">
            {level}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Level {level}</p>
            <p className="text-sm font-bold text-white">{xp} XP earned</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5">
            <Flame size={16} className="text-orange-400" />
            <span className="font-bold text-white">{streak}</span>
            <span className="text-slate-500 text-xs">streak</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Star size={16} className="text-yellow-400" />
            <span className="font-bold text-white">{badges}</span>
            <span className="text-slate-500 text-xs">badges</span>
          </div>
          <Link to="/badges" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300">
            View →
          </Link>
        </div>
      </div>
      <div className="mt-3">
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-700"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="mt-1.5 text-xs text-slate-500">{xp} / {xpToNextLevel} XP to level {level + 1}</p>
      </div>
    </div>
  );
}

// ── Continue Learning card ────────────────────────────────────────────────────
function CourseProgressCard({ enrollment }) {
  const course = enrollment.course;
  const pct = enrollment.progressPercent || 0;

  return (
    <Link to={`/courses/${course?.slug}/learn/${enrollment.lastLessonId || ''}`}
      className="flex items-center gap-4 rounded-lg border border-white/8 bg-[#0d0e1a] p-4 transition hover:border-indigo-400/30 hover:bg-white/[0.02]">
      {/* Thumbnail */}
      <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-indigo-600/40 to-purple-600/20">
        {course?.thumbnailUrl
          ? <img src={course.thumbnailUrl} className="h-full w-full object-cover" alt="" />
          : <div className="flex h-full items-center justify-center"><BookOpen size={18} className="text-indigo-400" /></div>
        }
      </div>

      <div className="flex-1 min-w-0">
        <p className="truncate font-semibold text-white text-sm">{course?.title}</p>
        <p className="text-xs text-slate-500 mt-0.5">{course?.lessonCount} lessons</p>
        <div className="mt-2 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
              style={{ width: `${pct}%` }} />
          </div>
          <span className="text-xs font-bold text-slate-400">{pct}%</span>
        </div>
      </div>
      <ChevronRight size={16} className="shrink-0 text-slate-500" />
    </Link>
  );
}

// ── AI Tools sidebar ──────────────────────────────────────────────────────────
const AI_TOOLS = [
  { icon: Brain, label: 'Doubt solver', to: '/ai?mode=doubt' },
  { icon: FileText, label: 'Resume parser', to: '/ai?mode=resume' },
  { icon: Mic, label: 'AI mock interview', to: '/ai?mode=interview' },
  { icon: Map, label: 'Learning roadmap', to: '/ai?mode=roadmap' },
  { icon: MessageSquare, label: 'Interview prep', to: '/ai?mode=prep' },
];

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function StudentDashboard() {
  const { user } = useSelector(s => s.auth);
  const [stats, setStats] = useState({ enrollmentCount: 0, completedCount: 0, certCount: 0, xp: 0, level: 1, streak: 0, badgeCount: 0 });
  const [enrollments, setEnrollments] = useState([]);
  const [quizScores, setQuizScores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [statsRes, enrollRes, quizRes] = await Promise.all([
          api.get('/users/me/stats'),
          api.get('/users/me/learning'),
          api.get('/users/me/quiz-scores'),
        ]);
        setStats(statsRes.data);
        setEnrollments(enrollRes.data?.slice(0, 5) || []);
        setQuizScores(quizRes.data?.slice(0, 5) || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const firstName = user?.name?.split(' ')[0] || 'there';

  if (loading) {
    return (
      <div className="p-6 space-y-4 animate-pulse">
        <div className="h-8 w-64 rounded-lg bg-white/5" />
        <div className="h-20 rounded-xl bg-white/5" />
        <div className="grid grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-28 rounded-xl bg-white/5" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6">
      {/* Welcome */}
      <div className="mb-6">
        <h1 className="text-2xl font-black text-white">
          Welcome back, <span className="text-indigo-400">{firstName}</span> 👋
        </h1>
        <p className="mt-1 text-sm text-slate-400">Pick up where you left off, or explore new courses.</p>
      </div>

      {/* XP Bar */}
      <div className="mb-5">
        <XPBar
          level={stats.level || user?.level || 1}
          xp={stats.xp || user?.xp || 0}
          xpToNextLevel={user?.xpToNextLevel || 200}
          streak={stats.streak || user?.streak || 0}
          badges={stats.badgeCount || user?.badges?.length || 0}
        />
      </div>

      {/* Stat Cards */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard icon={BookOpen} value={stats.enrollmentCount} label="Enrolled" color="text-indigo-400" />
        <StatCard icon={Trophy} value={quizScores.length} label="Quizzes Taken" color="text-amber-400" />
        <StatCard icon={Award} value={stats.certCount} label="Certificates" color="text-emerald-400" />
        <StatCard icon={Briefcase} value={0} label="Applications" color="text-pink-400" />
      </div>

      {/* Main Grid */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Left — Continue Learning + Recommended */}
        <div className="space-y-5 lg:col-span-2">
          {/* Continue Learning */}
          <div className="rounded-xl border border-white/8 bg-[#0d0e1a] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold text-white">Continue learning</h2>
              <Link to="/courses" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300">
                Browse all →
              </Link>
            </div>
            {enrollments.length === 0 ? (
              <div className="py-8 text-center">
                <BookOpen size={32} className="mx-auto mb-3 text-slate-600" />
                <p className="text-sm text-slate-500">No courses yet.</p>
                <Link to="/courses" className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/15 px-4 py-2 text-xs font-semibold text-indigo-400 hover:bg-indigo-500/25">
                  Browse courses <ArrowRight size={13} />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {enrollments.map((e, i) => <CourseProgressCard key={i} enrollment={e} />)}
              </div>
            )}
          </div>

          {/* Recent Quiz Scores */}
          <div className="rounded-xl border border-white/8 bg-[#0d0e1a] p-5">
            <h2 className="mb-4 font-bold text-white">Recent quiz scores</h2>
            {quizScores.length === 0 ? (
              <p className="py-4 text-center text-sm text-slate-500">No quiz attempts yet.</p>
            ) : (
              <div className="space-y-2">
                {quizScores.map((s, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-white/[0.02] px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-white">{s.quizTitle || 'Quiz'}</p>
                      <p className="text-xs text-slate-500">{s.course?.title}</p>
                    </div>
                    <div className={`text-sm font-bold ${s.score >= 70 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {s.score}%
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-5">
          {/* AI Tools */}
          <div className="rounded-xl border border-white/8 bg-[#0d0e1a] p-5">
            <div className="mb-4 flex items-center gap-2">
              <Sparkles size={16} className="text-indigo-400" />
              <h2 className="font-bold text-white">AI Tools</h2>
            </div>
            <div className="space-y-1">
              {AI_TOOLS.map(({ icon: Icon, label, to }) => (
                <Link key={label} to={to}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white">
                  <div className="flex items-center gap-2.5">
                    <Icon size={14} className="text-indigo-400" />
                    {label}
                  </div>
                  <ArrowRight size={13} className="text-slate-600" />
                </Link>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="rounded-xl border border-white/8 bg-[#0d0e1a] p-5">
            <h2 className="mb-4 font-bold text-white">Quick actions</h2>
            <div className="space-y-2">
              {[
                { label: 'Practice coding', to: '/coding', icon: '💻', color: 'text-emerald-400' },
                { label: 'Find a job', to: '/jobs', icon: '💼', color: 'text-orange-400' },
                { label: 'Build resume', to: '/resume', icon: '📄', color: 'text-blue-400' },
                { label: 'Mock interview', to: '/interview', icon: '🎤', color: 'text-pink-400' },
              ].map(({ label, to, icon, color }) => (
                <Link key={label} to={to}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white">
                  <span>{icon}</span> {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Leaderboard preview */}
          <div className="rounded-xl border border-indigo-500/20 bg-gradient-to-b from-indigo-500/5 to-transparent p-5">
            <div className="mb-3 flex items-center gap-2">
              <TrendingUp size={15} className="text-indigo-400" />
              <h2 className="font-bold text-white text-sm">Your rank</h2>
            </div>
            <p className="text-3xl font-black text-indigo-400">#{stats.rank || '—'}</p>
            <p className="text-xs text-slate-500 mt-1">on the leaderboard</p>
            <div className="mt-3 flex items-center gap-1.5">
              <Zap size={12} className="text-yellow-400" />
              <p className="text-xs text-slate-400">Earn more XP to climb!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
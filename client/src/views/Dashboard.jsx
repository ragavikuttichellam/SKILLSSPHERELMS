import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  BriefcaseBusiness,
  CalendarDays,
  Flame,
  GraduationCap,
  Map,
  Medal,
  MessageSquareText,
  Sparkles,
  Trophy
} from 'lucide-react';
import { api } from '../services/api';

const aiTools = [
  { label: 'AI Doubt Solver', desc: 'Resolve blockers from any course.', to: '/ai?mode=doubt', icon: Bot },
  { label: 'Resume Analyzer', desc: 'Score and improve your resume.', to: '/ai?mode=resume', icon: MessageSquareText },
  { label: 'Mock Interview', desc: 'Practice role-specific questions.', to: '/ai?mode=interview', icon: Sparkles },
  { label: 'Learning Roadmap', desc: 'Generate a focused skill plan.', to: '/ai?mode=roadmap', icon: Map }
];

function MetricCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="glass-panel rounded-lg p-5 transition hover:-translate-y-0.5">
      <div className="flex items-center justify-between">
        <span className={`grid h-10 w-10 place-items-center rounded-lg ${accent}`}>
          <Icon size={19} />
        </span>
        <span className="text-xs font-semibold uppercase tracking-widest text-slate-600">Live</span>
      </div>
      <p className="mt-5 text-3xl font-black text-white">{value}</p>
      <p className="mt-1 text-sm text-slate-400">{label}</p>
    </div>
  );
}

function SkeletonBlock({ className = '' }) {
  return <div className={`skeleton rounded-lg ${className}`} />;
}

function CourseCard({ course }) {
  const progress = Math.round(course.progressPercent ?? 0);
  return (
    <article className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 transition hover:-translate-y-1 hover:border-indigo-400/30">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.24em] text-indigo-400">Current path</p>
          <h3 className="mt-3 text-lg font-black text-white truncate">{course.course?.title || course.title || 'SkillSphere course'}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-400 line-clamp-2">
            {course.course?.description || course.description || 'Keep moving through the next lesson to stay on track.'}
          </p>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">
          {progress}%
        </span>
      </div>
      <div className="mt-5 h-2 rounded-full bg-black/30">
        <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500" style={{ width: `${progress}%` }} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-400">
        <span className="rounded-full bg-white/5 px-3 py-2">{course.lessons?.length ?? course.course?.lessons?.length ?? 0} lessons</span>
        <span className="rounded-full bg-white/5 px-3 py-2">{course.course?.duration || 'N/A'}</span>
      </div>
      <Link
        to={`/learn/${course.course?._id ?? course.courseId ?? course._id}/${course.lastLessonId ?? ''}`}
        className="gradient-button mt-5 inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-black text-white"
      >
        Continue course <ArrowRight size={16} />
      </Link>
    </article>
  );
}

export default function Dashboard() {
  const { user } = useSelector((state) => state.auth);
  const [learning, setLearning] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [applications, setApplications] = useState([]);
  const [quizScores, setQuizScores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      setLoading(true);
      try {
        const [learningRes, certificateRes, applicationRes, quizRes] = await Promise.all([
          api.get('/users/me/learning'),
          api.get('/users/me/certificates'),
          api.get('/users/me/applications'),
          api.get('/users/me/quiz-scores')
        ]);

        if (!cancelled) {
          setLearning(learningRes.data || []);
          setCertificates(certificateRes.data || []);
          setApplications(applicationRes.data || []);
          setQuizScores(quizRes.data || []);
        }
      } catch {
        if (!cancelled) {
          setLearning([]);
          setCertificates([]);
          setApplications([]);
          setQuizScores([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDashboard();
    return () => { cancelled = true; };
  }, []);

  const continueCourse = useMemo(
    () => learning.find((item) => item.progressPercent > 0 && item.progressPercent < 100) || learning[0],
    [learning]
  );

  const xp = user?.xp ?? 0;
  const level = user?.level ?? 1;
  const xpToNext = user?.xpToNext ?? (level * 200);
  const streak = user?.streak ?? 0;
  const badgeCount = user?.badges?.length ?? 0;
  const xpProgress = Math.min(100, Math.round(((xp % xpToNext) / xpToNext) * 100));

  const metrics = [
    { icon: BookOpen, label: 'Courses Enrolled', value: loading ? '—' : learning.length, accent: 'bg-indigo-500/15 text-indigo-200' },
    { icon: Trophy, label: 'Quizzes Taken', value: loading ? '—' : quizScores.length, accent: 'bg-indigo-500/15 text-indigo-200' },
    { icon: GraduationCap, label: 'Certificates Earned', value: loading ? '—' : certificates.length, accent: 'bg-blue-500/15 text-blue-200' },
    { icon: BriefcaseBusiness, label: 'Job Applications', value: loading ? '—' : applications.length, accent: 'bg-emerald-500/15 text-emerald-200' }
  ];

  return (
    <div className="space-y-6">
      <section className="glass-panel overflow-hidden rounded-xl">
        <div className="relative p-6 md:p-8">
          <div className="absolute right-0 top-0 h-56 w-56 rounded-full bg-indigo-500/20 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_380px] lg:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-indigo-300">Student cockpit</p>
              <h1 className="mt-3 text-4xl font-black leading-tight text-white md:text-5xl">
                Welcome back, <span className="gradient-text">{user?.name || 'Learner'}</span>
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300">
                Your learning, coding, AI preparation, certificates, and career applications are synchronized in one command center.
              </p>

              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-white/10 bg-black/20 p-4">
                  <p className="text-xs uppercase tracking-widest text-slate-500">Current Level</p>
                  <p className="mt-2 text-3xl font-black text-white">{level}</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/20 p-4">
                  <p className="text-xs uppercase tracking-widest text-slate-500">Streak</p>
                  <p className="mt-2 flex items-center gap-2 text-3xl font-black text-white">{streak}<Flame className="text-orange-300" size={22} /></p>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/20 p-4">
                  <p className="text-xs uppercase tracking-widest text-slate-500">Badges</p>
                  <p className="mt-2 flex items-center gap-2 text-3xl font-black text-white">{badgeCount}<Medal className="text-indigo-300" size={22} /></p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-indigo-400/25 bg-indigo-500/10 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-white">XP Progress</p>
                  <p className="mt-1 text-xs text-slate-400">{xp % xpToNext} / {xpToNext} XP to level {level + 1}</p>
                </div>
                <Award className="text-indigo-200" size={30} />
              </div>
              <div className="mt-5 h-3 overflow-hidden rounded-full bg-black/35">
                <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-indigo-400 to-indigo-300 transition-all duration-700" style={{ width: `${xpProgress}%` }} />
              </div>
              <div className="mt-5 grid grid-cols-7 gap-1">
                {Array.from({ length: 7 }).map((_, index) => (
                  <div key={index} className={`h-8 rounded-md ${index < Math.min(streak, 7) ? 'bg-indigo-400/80' : 'bg-white/8'}`} />
                ))}
              </div>
              <p className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                <CalendarDays size={14} /> Weekly streak tracker
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="glass-panel rounded-xl p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-300">Continue learning</p>
              <h2 className="mt-2 text-2xl font-black text-white">Resume your highest momentum course</h2>
            </div>
            <Link to="/courses" className="hidden rounded-lg border border-white/10 px-4 py-2 text-sm font-bold text-slate-200 transition hover:bg-white/8 sm:block">
              Browse all
            </Link>
          </div>

          {loading ? (
            <div className="mt-6 grid gap-4 md:grid-cols-[180px_1fr]">
              <SkeletonBlock className="h-32" />
              <div className="space-y-3">
                <SkeletonBlock className="h-8" />
                <SkeletonBlock className="h-4 w-2/3" />
                <SkeletonBlock className="h-3" />
              </div>
            </div>
          ) : continueCourse ? (
            <div className="mt-6 grid gap-5 rounded-xl border border-white/10 bg-white/[0.045] p-4 md:grid-cols-[190px_1fr]">
              <div
                className="min-h-36 rounded-lg bg-cover bg-center"
                style={{
                  backgroundImage: continueCourse.course?.thumbnailUrl
                    ? `linear-gradient(rgba(5,5,5,0.1), rgba(5,5,5,0.48)), url(${continueCourse.course.thumbnailUrl})`
                    : 'linear-gradient(135deg, rgba(124,58,237,0.75), rgba(168,85,247,0.35))'
                }}
              />
              <div className="flex min-w-0 flex-col justify-between">
                <div>
                  <h3 className="text-xl font-black text-white">{continueCourse.course?.title || 'SkillSphere course'}</h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-400">
                    {continueCourse.course?.description || 'Continue the learning path and complete the next lesson to keep your streak alive.'}
                  </p>
                </div>
                <div className="mt-5">
                  <div className="mb-2 flex justify-between text-xs text-slate-500">
                    <span>Progress</span>
                    <span>{continueCourse.progressPercent || 0}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-black/40">
                    <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-400" style={{ width: `${continueCourse.progressPercent || 0}%` }} />
                  </div>
                  <Link
                    to={`/learn/${continueCourse.course?._id}/${continueCourse.lastLessonId || continueCourse.course?.lessons?.[0]?._id || ''}`}
                    className="gradient-button mt-5 inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-black text-white transition"
                  >
                    Resume learning <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-dashed border-white/14 bg-white/[0.03] p-10 text-center">
              <BookOpen className="mx-auto text-indigo-300" size={34} />
              <p className="mt-3 font-bold text-white">No active courses yet</p>
              <p className="mt-1 text-sm text-slate-500">Enroll in a course to unlock learning progress, quizzes, notes, and certificates.</p>
              <Link to="/courses" className="mt-5 inline-flex rounded-lg bg-white px-4 py-2 text-sm font-bold text-slate-950">
                Explore catalog
              </Link>
            </div>
          )}
        </div>

        <div className="glass-panel rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-300">AI tools</p>
              <h2 className="mt-2 text-2xl font-black text-white">Career co-pilot</h2>
            </div>
            <Sparkles className="text-indigo-200" size={28} />
          </div>
          <div className="mt-5 space-y-3">
            {aiTools.map(({ label, desc, to, icon: Icon }) => (
              <Link key={label} to={to} className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.045] p-3 transition hover:border-indigo-300/35 hover:bg-white/[0.07]">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-indigo-500/14 text-indigo-200">
                  <Icon size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold text-white">{label}</span>
                  <span className="block truncate text-xs text-slate-500">{desc}</span>
                </span>
                <ArrowRight size={16} className="text-slate-600" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="glass-panel rounded-xl p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-white">In-progress courses</h2>
              <p className="mt-2 text-sm text-slate-400">Pick up where you left off in your current learning path.</p>
            </div>
            <Link to="/courses" className="text-sm font-bold text-indigo-200 hover:text-white">Browse all courses</Link>
          </div>
          <div className="mt-6 space-y-4">
            {loading ? (
              <>
                <SkeletonBlock className="h-32" />
                <SkeletonBlock className="h-32" />
              </>
            ) : learning.length ? (
              learning.slice(0, 2).map((course, index) => (
                <CourseCard key={course.course?._id ?? `${course.courseId}-${index}`} course={course} />
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-white/14 bg-white/[0.03] p-8 text-center text-sm text-slate-500">
                You haven't started any courses yet. Enroll now to begin your learning journey.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-5">
          <div className="glass-panel rounded-xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-white">Recent quiz scores</h2>
              <Link to="/quiz" className="text-sm font-bold text-indigo-200 hover:text-white">Review assessments</Link>
            </div>
            <div className="mt-5 space-y-3">
              {loading ? (
                <>
                  <SkeletonBlock className="h-12" />
                  <SkeletonBlock className="h-12" />
                  <SkeletonBlock className="h-12" />
                </>
              ) : quizScores.length ? (
                quizScores.slice(0, 4).map((score, index) => (
                  <div key={`${score.courseId}-${index}`} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.045] p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">{score.title}</p>
                      <p className="text-xs text-slate-500">{score.submittedAt ? new Date(score.submittedAt).toLocaleDateString() : 'Recently submitted'}</p>
                    </div>
                    <span className="rounded-full bg-indigo-500/15 px-3 py-1 text-sm font-black text-indigo-100">{score.score}%</span>
                  </div>
                ))
              ) : (
                <div className="rounded-lg border border-dashed border-white/14 p-8 text-center text-sm text-slate-500">
                  Quiz scores will appear after your first assessment.
                </div>
              )}
            </div>
          </div>

          <div className="glass-panel rounded-xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-white">Achievement momentum</h2>
              <Link to="/badges" className="text-sm font-bold text-indigo-200 hover:text-white">View badges</Link>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                ['Course Finisher', 'Complete one course this week', '68%'],
                ['Code Warrior', 'Solve 10 coding challenges', '42%'],
                ['Career Ready', 'Submit resume and mock interview', '76%']
              ].map(([title, desc, pct]) => (
                <div key={title} className="rounded-lg border border-white/10 bg-white/[0.045] p-4">
                  <Trophy className="text-indigo-300" size={22} />
                  <p className="mt-3 font-bold text-white">{title}</p>
                  <p className="mt-1 min-h-10 text-xs leading-5 text-slate-500">{desc}</p>
                  <div className="mt-4 h-1.5 rounded-full bg-black/35">
                    <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-400" style={{ width: pct }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
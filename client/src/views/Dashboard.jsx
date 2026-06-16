import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, CalendarClock, CheckCircle2, FileText, Flame, GraduationCap, Target } from 'lucide-react';
import { api } from '../services/api';

export default function Dashboard() {
  const [learning, setLearning]           = useState([]);
  const [recent, setRecent]               = useState([]);
  const [applications, setApplications]   = useState([]);
  const [certificates, setCertificates]   = useState([]);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const [learningRes, recentRes, appRes, certRes] = await Promise.all([
          api.get('/users/me/learning'),
          api.get('/users/me/recently-viewed'),
          api.get('/users/me/applications'),
          api.get('/users/me/certificates')
        ]);
        if (!cancelled) {
          setLearning(learningRes.data);
          setRecent(recentRes.data);
          setApplications(appRes.data);
          setCertificates(certRes.data);
        }
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.message || 'Unable to load dashboard');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDashboard();
    return () => { cancelled = true; };
  }, []);

  const continueCourse = useMemo(
    () => learning.find((e) => e.progressPercent > 0 && e.progressPercent < 100) || learning[0],
    [learning]
  );

  const completedCourses = learning.filter((e) => e.progressPercent === 100).length;
  const averageProgress  = learning.length
    ? Math.round(learning.reduce((s, e) => s + (e.progressPercent || 0), 0) / learning.length)
    : 0;

  // Resume completeness — derived from actual profile fields present on the
  // enrollment/user data we have. Extend this once the user profile fields
  // (skills, experience, education) are available in this view.
  const resumeFields = [
    certificates.length > 0,          // has at least one certificate
    applications.length > 0,          // has applied to jobs
    learning.some((e) => e.progressPercent === 100) // has completed a course
  ];
  const resumeStrength = Math.round((resumeFields.filter(Boolean).length / resumeFields.length) * 100);

  if (loading) return <div className="glass-panel rounded-lg p-6 text-slate-300">Loading your dashboard...</div>;
  if (error)   return <div className="glass-panel rounded-lg p-6 text-red-100">{error}</div>;

  const analytics = [
    {
      label: 'Learning score',
      value: `${averageProgress}%`,
      detail: `${learning.length} enrolled course${learning.length !== 1 ? 's' : ''}`
    },
    {
      label: 'Courses completed',
      value: String(completedCourses),
      detail: `${certificates.length} certificate${certificates.length !== 1 ? 's' : ''} earned`
    },
    {
      label: 'Job readiness',
      value: `${Math.min(100, 45 + applications.length * 12)}%`,
      detail: `${applications.length} tracked application${applications.length !== 1 ? 's' : ''}`
    },
    {
      label: 'Resume strength',
      value: `${resumeStrength}%`,
      detail: 'Certificates, applications, and completions'
    }
  ];

  return (
    <div className="space-y-6">
      <section className="glass-panel overflow-hidden rounded-lg p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">Career cockpit</p>
            <h1 className="mt-2 text-4xl font-black text-white">Your growth system is live</h1>
            <p className="mt-3 max-w-2xl text-slate-400">SkillSphere is reading your real learning, certificates, and application progress from the backend.</p>
          </div>
          <Link className="rounded-md bg-gradient-to-r from-violet-500 to-blue-500 px-5 py-3 text-center font-semibold text-white" to="/ai-assistant">Ask AI for next move</Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {analytics.map(({ label, value, detail }) => (
          <article key={label} className="glass-panel lift-card rounded-lg p-5">
            <p className="text-sm text-slate-400">{label}</p>
            <p className="mt-2 text-4xl font-black text-white">{value}</p>
            <p className="mt-2 text-xs text-blue-200">{detail}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="glass-panel rounded-lg p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Continue learning</h2>
            <GraduationCap className="text-blue-300" />
          </div>
          {continueCourse ? (
            <div className="mt-5 rounded-lg border border-white/10 bg-white/6 p-5">
              <p className="text-sm text-blue-200">{continueCourse.course?.title}</p>
              <h3 className="mt-2 text-2xl font-bold text-white">{continueCourse.course?.category || 'Learning path in progress'}</h3>
              <div className="mt-4 h-2 rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-400"
                  style={{ width: `${continueCourse.progressPercent || 0}%` }}
                />
              </div>
              <p className="mt-3 text-sm text-slate-400">{continueCourse.progressPercent || 0}% complete</p>
              <Link
                className="mt-4 inline-block rounded-md bg-gradient-to-r from-violet-500 to-blue-500 px-4 py-2 font-semibold text-white"
                to={`/learn/${continueCourse.course?._id}/${continueCourse.lastLessonId || continueCourse.course?.lessons?.[0]?._id || ''}`}
              >
                Resume course
              </Link>
            </div>
          ) : (
            <p className="mt-5 text-slate-400">Enroll in a course to unlock your learner workspace.</p>
          )}
        </div>

        <div className="glass-panel rounded-lg p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Recently viewed</h2>
            <Target className="text-violet-300" />
          </div>
          <div className="mt-5 space-y-3">
            {recent.length ? recent.map((item, index) => (
              <div key={`${item.course?._id}-${index}`} className="flex items-center gap-3 rounded-md border border-white/10 bg-white/6 p-3">
                {index === 0
                  ? <CheckCircle2 className="text-emerald-300" size={18} />
                  : <CalendarClock className="text-blue-300" size={18} />}
                <span className="text-sm text-slate-300">
                  {item.course?.title || 'Course'} {item.lessonId ? '— lesson saved' : '— recently opened'}
                </span>
              </div>
            )) : (
              <p className="text-slate-400">Your recent course history will appear here.</p>
            )}
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          [Bot,      'AI recommendations',   'Use the assistant to generate a roadmap, resume feedback, and interview prep from your live profile.'],
          [FileText, 'Application pipeline', applications.length ? `${applications.length} job application${applications.length !== 1 ? 's' : ''} currently tracked.` : 'Start applying to roles to build your hiring pipeline.'],
          [Flame,    'Certificates',         certificates.length ? `${certificates.length} verified certificate${certificates.length !== 1 ? 's' : ''} ready to share.` : 'Complete a course to unlock your first certificate.']
        ].map(([Icon, title, copy]) => (
          <article key={title} className="glass-panel lift-card rounded-lg p-5">
            <Icon className="text-blue-300" />
            <h3 className="mt-4 font-semibold text-white">{title}</h3>
            <p className="mt-2 text-sm text-slate-400">{copy}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
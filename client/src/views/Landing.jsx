import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart2,
  BookOpen,
  Brain,
  Briefcase,
  Code2,
  GraduationCap,
  MessageSquare,
  ShieldCheck,
  Sparkles
} from 'lucide-react';

const features = [
  { icon: Brain, title: 'AI career assistant', desc: 'Chat, resume analysis, interview prep, and skill gap guidance in one workflow.' },
  { icon: BookOpen, title: 'Video learning', desc: 'Structured courses with lessons, progress tracking, reviews, and certificates.' },
  { icon: Code2, title: 'Coding arena', desc: 'Run and submit JavaScript challenges with visible and hidden test cases.' },
  { icon: Briefcase, title: 'Job marketplace', desc: 'Browse approved roles, apply directly, and track application momentum.' },
  { icon: MessageSquare, title: 'Community forum', desc: 'Ask questions, share wins, vote replies, and accept the best answers.' },
  { icon: BarChart2, title: 'Admin command center', desc: 'Role-protected analytics, moderation, users, courses, jobs, and billing.' }
];

const plans = [
  { name: 'Basic', price: '₹0', period: 'forever', desc: 'Free courses, community access, and a basic learner profile.' },
  {
    name: 'Pro',
    price: '₹999',
    period: 'per month',
    desc: 'Premium courses, AI assistant, resume builder, badges, and certificates.',
    featured: true
  },
  { name: 'Enterprise', price: '₹2,999', period: 'per month', desc: 'Team controls, admin analytics, moderation, billing, and priority support.' }
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#06070f] text-white">

      {/* ── Navbar ── */}
      <header className="fixed left-0 right-0 top-0 z-50 border-b border-white/10 bg-[#06070f]/95 px-6 py-3.5 backdrop-blur-xl shadow-lg shadow-black/30">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-indigo-500 text-sm font-black text-white">S</span>
            <span className="font-bold tracking-wide text-white">SkillSphere</span>
          </Link>

          {/* Nav — Pricing only visible link, matching reference */}
          
          {/* Actions */}
          <div className="flex items-center gap-2 text-sm">
            <nav className="flex items-center gap-2 text-sm text-slate-400">
            <a href="#pricing" className="transition hover:text-white">Pricing</a>
          </nav>

            <Link
              to="/login"
              className="rounded-md px-3 py-2 font-medium text-slate-300 transition hover:text-white hover:bg-white/8"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="rounded-md bg-indigo-500 px-4 py-2 font-semibold text-white transition hover:bg-indigo-400"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main>

        {/* ── Hero — split layout, no video, solid dark bg ── */}
        <section className="relative min-h-screen">
          {/* Subtle ambient glow — no video, no distraction */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_20%_40%,rgba(99,102,241,0.12),transparent)]" />

          <div className="mx-auto grid min-h-screen max-w-7xl grid-cols-1 items-center gap-12 px-5 pb-16 pt-28 lg:grid-cols-2">

            {/* Left — tagline */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            >
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-indigo-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">
                <Sparkles size={13} />
                AI-powered learning + career growth
              </div>

              <h1 className="text-5xl font-black leading-[1.02] tracking-tight text-white md:text-6xl">
                Learn, build,
                <br />
                <span className="text-indigo-400">get hired.</span>
              </h1>

              <p className="mt-6 max-w-md text-base leading-7 text-slate-400">
                Join SkillSphere — the AI-powered learning &amp; job platform trusted
                by thousands of students worldwide.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-md bg-indigo-500 px-5 py-3 font-bold text-white transition hover:bg-indigo-400"
                >
                  Start learning <ArrowRight size={17} />
                </Link>
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 rounded-md border border-white/15 px-5 py-3 font-semibold text-slate-200 transition hover:border-white/30 hover:text-white"
                >
                  Explore courses
                </Link>
              </div>
            </motion.div>

            {/* Right — sign-up card, reference style */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
              className="w-full"
            >
              <div className="rounded-xl border border-white/10 bg-[#0d0e1a] p-8 shadow-2xl">
                <h2 className="text-2xl font-bold text-white">Create your account</h2>
                <p className="mt-1 text-sm text-slate-400">Join 12,000+ learners building real-world skills</p>

                <div className="mt-6 space-y-4">
                  {/* Role preview */}
                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                      I am a
                    </label>
                    <div className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-slate-400 select-none">
                      Student
                    </div>
                  </div>

                  {/* Static preview fields */}
                  {['Full name', 'Email', 'Password'].map((lbl) => (
                    <div key={lbl}>
                      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                        {lbl}
                      </label>
                      <div className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-slate-600 select-none">
                        &nbsp;
                      </div>
                    </div>
                  ))}

                  {/* Referral */}
                  <div>
                    <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                      <span className="text-indigo-400 text-xs">🎁</span>
                      Referral code
                      <span className="normal-case text-slate-600">(optional)</span>
                    </label>
                    <div className="w-full rounded-md border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-slate-600 select-none">
                      e.g. AB12CD34
                    </div>
                  </div>

                  <Link
                    to="/register"
                    className="mt-2 block w-full rounded-md bg-indigo-500 py-3 text-center text-sm font-bold text-white transition hover:bg-indigo-400"
                  >
                    Create account
                  </Link>

                  <p className="text-center text-sm text-slate-500">
                    Already have an account?{' '}
                    <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">
                      Log in
                    </Link>
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── Features ── */}
        <section id="features" className="border-t border-white/8 bg-[#070914] px-5 py-20">
          <div className="mx-auto max-w-7xl">
            <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-indigo-400">Platform</p>
                <h2 className="mt-3 text-4xl font-black text-white">One workspace for the whole journey</h2>
              </div>
              <p className="max-w-xl text-sm leading-6 text-slate-400">
                Every module is connected to real routes and APIs, so the product feels
                like a working SaaS system rather than a static dashboard.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {features.map(({ icon: Icon, title, desc }) => (
                <motion.article
                  key={title}
                  whileHover={{ y: -4 }}
                  className="rounded-lg border border-white/8 bg-white/[0.03] p-6 transition hover:border-indigo-400/30 hover:bg-white/[0.06]"
                >
                  <div className="mb-5 grid h-10 w-10 place-items-center rounded-md bg-indigo-500/15 text-indigo-300">
                    <Icon size={20} />
                  </div>
                  <h3 className="text-base font-bold text-white">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">{desc}</p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* ── Roles ── */}
        <section id="roles" className="border-t border-white/8 bg-[#06070f] px-5 py-20">
          <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-2">
            <article className="rounded-lg border border-indigo-300/15 bg-indigo-300/[0.05] p-8">
              <GraduationCap className="text-indigo-300" size={32} />
              <h2 className="mt-5 text-2xl font-black text-white">Student career cockpit</h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Students move from course discovery to video learning, coding practice,
                AI resume feedback, applications, badges, and certificates.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {['Dashboard', 'Courses', 'Coding', 'AI', 'Jobs', 'Certificates'].map((item) => (
                  <span key={item} className="rounded-full bg-indigo-400/12 px-3 py-1 text-xs text-indigo-200">
                    {item}
                  </span>
                ))}
              </div>
            </article>

            <article className="rounded-lg border border-violet-300/15 bg-violet-300/[0.05] p-8">
              <ShieldCheck className="text-violet-300" size={32} />
              <h2 className="mt-5 text-2xl font-black text-white">Admin command center</h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Admins land directly on protected analytics and can manage users,
                courses, jobs, applications, certificates, billing, and settings.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {['Analytics', 'Users', 'Courses', 'Jobs', 'Billing', 'Settings'].map((item) => (
                  <span key={item} className="rounded-full bg-violet-400/12 px-3 py-1 text-xs text-violet-200">
                    {item}
                  </span>
                ))}
              </div>
            </article>
          </div>
        </section>

        {/* ── Pricing ── */}
        <section id="pricing" className="border-t border-white/8 bg-[#070914] px-5 py-20">
          <div className="mx-auto max-w-5xl">
            <div className="mb-10 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-indigo-400">Pricing</p>
              <h2 className="mt-3 text-4xl font-black text-white">Simple plans for serious growth</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {plans.map((plan) => (
                <motion.article
                  key={plan.name}
                  whileHover={{ y: -4 }}
                  className={`rounded-lg p-6 ${
                    plan.featured
                      ? 'border-2 border-indigo-400/50 bg-indigo-500/10'
                      : 'border border-white/8 bg-white/[0.03]'
                  }`}
                >
                  {plan.featured && (
                    <span className="mb-4 inline-flex rounded-full bg-indigo-500 px-3 py-1 text-xs font-bold text-white">
                      Most popular
                    </span>
                  )}
                  <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                  <p className="mt-3 text-4xl font-black text-white">{plan.price}</p>
                  <p className="text-xs text-slate-500">{plan.period}</p>
                  <p className="mt-4 min-h-16 text-sm leading-6 text-slate-400">{plan.desc}</p>
                  <Link
                    to="/register"
                    className={`mt-6 block rounded-md py-3 text-center text-sm font-bold transition ${
                      plan.featured
                        ? 'bg-indigo-500 text-white hover:bg-indigo-400'
                        : 'border border-white/10 text-white hover:bg-white/8'
                    }`}
                  >
                    Choose plan
                  </Link>
                </motion.article>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-white/8 bg-black px-5 py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-sm text-slate-500">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-indigo-500 text-xs font-black text-white">S</span>
            <span className="font-semibold text-slate-300">SkillSphere</span>
          </div>
          <p>© 2026 SkillSphere — Learn, build, get hired.</p>
          <div className="flex gap-4">
            <Link to="/courses" className="hover:text-white">Courses</Link>
            <Link to="/jobs" className="hover:text-white">Jobs</Link>
            <a href="#pricing" className="hover:text-white">Pricing</a>
          </div>
        </div>
      </footer>
    </div>
  );
}



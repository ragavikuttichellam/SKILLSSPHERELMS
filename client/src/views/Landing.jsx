import { Link } from 'react-router-dom';
import {
  Award, BarChart2, BookOpen, Brain, Briefcase, FileText, ShieldCheck, GraduationCap
} from 'lucide-react';

const features = [
  { icon: Brain,       title: 'AI career assistant',   desc: 'Chat, resume analysis, interview prep, and skill gap detection powered by Gemini.' },
  { icon: BookOpen,    title: 'Video learning',         desc: 'Structured lessons with progress tracking, bookmarks, and completion certificates.' },
  { icon: Briefcase,   title: 'Job marketplace',        desc: 'Browse approved listings, apply directly, and track your application pipeline.' },
  { icon: FileText,    title: 'Resume builder',         desc: 'Upload, parse, and ATS-score your resume with structured AI feedback.' },
  { icon: Award,       title: 'Verified certificates',  desc: 'Generate and share tamper-proof completion certificates with unique IDs.' },
  { icon: BarChart2,   title: 'Admin analytics',        desc: 'Revenue tracking, user management, content moderation, and activity logs.' },
];

const plans = [
  { key: 'free',       name: 'Free',       price: '₹0',      period: 'forever',      desc: 'Starter dashboard, public courses, job browsing, and basic profile.',                      featured: false },
  { key: 'pro',        name: 'Pro',        price: '₹499',    period: 'per month',    desc: 'AI assistant, premium learning, resume scoring, certificates, full job pipeline.',         featured: true  },
  { key: 'enterprise', name: 'Enterprise', price: '₹1,999',  period: 'per month',    desc: 'Team management, analytics, moderation controls, and priority support.',                  featured: false },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-night text-slate-100">
      {/* Background */}
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(124,58,237,0.35),transparent_30%),radial-gradient(circle_at_top_right,rgba(37,99,235,0.3),transparent_28%),linear-gradient(135deg,#050816,#0f172a_48%,#111827)]" />

      {/* Navbar */}
      <header className="sticky top-0 z-20 border-b border-white/8 bg-slate-950/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 font-black text-white">S</span>
            <span className="text-lg font-bold">SkillSphere</span>
          </div>
          <nav className="hidden items-center gap-7 md:flex">
            {[['Features', '#features'], ['Pricing', '#pricing'], ['Courses', '/courses']].map(([label, href]) => (
              <a key={label} href={href} className="text-sm text-slate-400 transition hover:text-white">{label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login" className="rounded-md border border-white/15 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/8">
              Login
            </Link>
            <Link to="/register" className="rounded-md bg-gradient-to-r from-violet-500 to-blue-500 px-4 py-2 text-sm font-semibold text-white">
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-4xl px-6 pb-20 pt-24 text-center">
        <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-blue-300">Enterprise learning cloud</p>
        <h1 className="text-5xl font-black leading-tight text-white md:text-6xl">
          Learn. Build.<br />
          <span className="bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">Get Hired.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-slate-400">
          AI-powered learning paths, real job applications, resume scoring, and verified certificates — all in one platform.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link to="/register" className="rounded-xl bg-gradient-to-r from-violet-500 to-blue-500 px-7 py-3.5 text-base font-semibold text-white">
            Start for free
          </Link>
          <Link to="/courses" className="rounded-xl border border-white/15 px-7 py-3.5 text-base font-medium text-slate-200 transition hover:bg-white/8">
            Browse courses
          </Link>
        </div>
      </section>

      {/* Stats bar */}
      <div className="border-y border-white/7 bg-white/2">
        <div className="mx-auto grid max-w-3xl grid-cols-4 gap-px py-8 text-center">
          {[['12K+', 'Active learners'], ['380+', 'Courses available'], ['94%', 'Placement rate'], ['4.8', 'Avg. rating']].map(([val, label]) => (
            <div key={label}>
              <p className="text-3xl font-black text-white">{val}</p>
              <p className="mt-1 text-xs text-slate-500">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-24">
        <p className="mb-2 text-center text-xs font-semibold uppercase tracking-widest text-blue-300">Platform features</p>
        <h2 className="mb-3 text-center text-4xl font-black text-white">Everything you need to grow</h2>
        <p className="mx-auto mb-14 max-w-md text-center text-slate-400">From learning to landing your first job — SkillSphere covers every step.</p>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {features.map(({ icon: Icon, title, desc }) => (
            <article key={title} className="rounded-2xl border border-white/8 bg-white/3 p-6 transition hover:border-white/15 hover:bg-white/5">
              <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-violet-500/15">
                <Icon className="text-violet-300" size={20} />
              </div>
              <h3 className="mb-2 font-semibold text-white">{title}</h3>
              <p className="text-sm leading-relaxed text-slate-400">{desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Role callout */}
      <section className="bg-white/2 py-24">
        <div className="mx-auto max-w-3xl px-6">
          <p className="mb-2 text-center text-xs font-semibold uppercase tracking-widest text-blue-300">Role-based access</p>
          <h2 className="mb-3 text-center text-4xl font-black text-white">Different dashboards for different roles</h2>
          <p className="mx-auto mb-12 max-w-md text-center text-slate-400">Students and admins each get a tailored workspace after login.</p>
          <div className="grid gap-5 md:grid-cols-2">
            {/* Student */}
            <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-7">
              <GraduationCap className="mb-4 text-blue-300" size={32} />
              <h3 className="mb-2 text-lg font-semibold text-white">Students & job seekers</h3>
              <p className="mb-5 text-sm leading-relaxed text-slate-400">
                Your personal career cockpit — track learning progress, manage job applications, and use AI tools to grow faster.
              </p>
              <div className="flex flex-wrap gap-2">
                {['Learning dashboard', 'AI assistant', 'Job pipeline', 'Certificates', 'Resume builder'].map((tag) => (
                  <span key={tag} className="rounded-full bg-blue-500/15 px-3 py-1 text-xs text-blue-200">{tag}</span>
                ))}
              </div>
            </div>
            {/* Admin */}
            <div className="rounded-2xl border border-violet-500/20 bg-violet-500/5 p-7">
              <ShieldCheck className="mb-4 text-violet-300" size={32} />
              <h3 className="mb-2 text-lg font-semibold text-white">Admins & instructors</h3>
              <p className="mb-5 text-sm leading-relaxed text-slate-400">
                Full platform control — manage users, moderate content, review applications, and track revenue and activity.
              </p>
              <div className="flex flex-wrap gap-2">
                {['User management', 'Revenue analytics', 'Content moderation', 'Activity logs', 'Settings'].map((tag) => (
                  <span key={tag} className="rounded-full bg-violet-500/15 px-3 py-1 text-xs text-violet-200">{tag}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-5xl px-6 py-24">
        <p className="mb-2 text-center text-xs font-semibold uppercase tracking-widest text-blue-300">Pricing</p>
        <h2 className="mb-12 text-center text-4xl font-black text-white">Simple, transparent plans</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {plans.map(({ key, name, price, period, desc, featured }) => (
            <article key={key} className={`rounded-2xl p-7 ${featured ? 'border-2 border-violet-500/50 bg-violet-500/8' : 'border border-white/8 bg-white/3'}`}>
              {featured && (
                <span className="mb-4 inline-block rounded-full bg-violet-500/20 px-3 py-1 text-xs font-semibold text-violet-200">Most popular</span>
              )}
              <h3 className="text-xl font-bold text-white">{name}</h3>
              <p className="mt-2 text-4xl font-black text-white">{price}</p>
              <p className="text-xs text-slate-500">{period}</p>
              <p className="mb-6 mt-4 text-sm leading-relaxed text-slate-400">{desc}</p>
              <Link
                to="/register"
                className={`block rounded-xl py-2.5 text-center text-sm font-semibold ${featured ? 'bg-gradient-to-r from-violet-500 to-blue-500 text-white' : 'border border-white/15 text-slate-200 transition hover:bg-white/8'}`}
              >
                {featured ? 'Choose Pro' : 'Get started'}
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/7 bg-slate-950/60 px-6 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 text-xs font-black text-white">S</span>
            <span className="text-sm font-semibold text-slate-400">SkillSphere</span>
          </div>
          <p className="text-xs text-slate-600">© 2025 SkillSphere. Built with MERN + AI.</p>
          <div className="flex gap-5">
            {['Privacy', 'Terms', 'Contact'].map((l) => (
              <a key={l} href="#" className="text-xs text-slate-600 transition hover:text-slate-300">{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
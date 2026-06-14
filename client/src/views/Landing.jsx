import { Link } from 'react-router-dom';
import { ArrowRight, Bot, BrainCircuit, BriefcaseBusiness, CheckCircle2, FileText, Gauge, GraduationCap, Play, ShieldCheck, Sparkles, Star, Trophy } from 'lucide-react';
import { Section } from '../components/Section.jsx';

const featureCards = [
  ['AI Learning Assistant', 'Ask questions, summarize lessons, generate quizzes, and turn weak areas into a plan.', Bot],
  ['Resume Builder', 'Live preview, ATS score, AI rewrites, Cloudinary uploads, and recruiter-ready exports.', FileText],
  ['Career Roadmaps', 'Role-based growth paths that adapt to courses, projects, certificates, and job goals.', BrainCircuit],
  ['Job Matching', 'Skill-aware recommendations with applications, resume attachments, and recruiter review.', BriefcaseBusiness],
  ['Certificates', 'Verified completion credentials with shareable certificate IDs and download URLs.', Trophy],
  ['Skill Analytics', 'Learning score, readiness score, streaks, progress, and admin-level platform metrics.', Gauge]
];

const testimonials = [
  ['Aarav Menon', 'Frontend Engineer', 'SkillSphere turned my course progress into a job-ready roadmap. The AI resume review was brutally useful.'],
  ['Maya Iyer', 'Trainer', 'The trainer workflow feels built for serious cohorts: content, quizzes, student signals, and revenue in one place.'],
  ['Nisha Rao', 'Recruiter', 'Applicant context is richer than a job board. I can see learning history, resume strength, and certificates together.']
];

const previewRows = [
  ['Learning Score', '92', 'Course velocity is ahead of cohort'],
  ['Resume Strength', '84', 'Add more measurable impact bullets'],
  ['Job Readiness', '78', 'Complete system design module next']
];

export default function Landing() {
  return (
    <div className="space-y-24 pb-12">
      <section className="relative grid min-h-[calc(100vh-5rem)] items-center gap-10 overflow-hidden lg:grid-cols-[1fr_0.95fr]">
        <div className="aurora-grid absolute inset-0 -z-10" />
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/8 px-3 py-2 text-sm text-blue-100">
            <Sparkles size={16} className="text-blue-300" />
            AI powered career growth platform
          </div>
          <h1 className="mt-6 max-w-4xl text-5xl font-black leading-tight text-white md:text-7xl">
            Learn faster. Prove skills. Get hired with <span className="gradient-text">SkillSphere</span>.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            A luxury dark SaaS ecosystem for learners, trainers, recruiters, and admins, combining guided learning, AI career intelligence, certificates, and job workflows.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register" className="group rounded-md bg-gradient-to-r from-violet-500 to-blue-500 px-5 py-3 font-semibold text-white">
              Start building your career <ArrowRight className="ml-2 inline transition group-hover:translate-x-1" size={18} />
            </Link>
            <Link to="/ai-assistant" className="rounded-md border border-white/15 px-5 py-3 font-semibold text-white">Try AI Assistant</Link>
          </div>
        </div>
        <ProductPreview />
      </section>

      <Section eyebrow="Product System" title="Not another dashboard. A career operating system.">
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {featureCards.map(([title, copy, Icon]) => (
            <article key={title} className="glass-panel lift-card rounded-lg p-5">
              <Icon className="text-blue-300" />
              <h3 className="mt-5 text-lg font-semibold text-white">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">{copy}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section eyebrow="Interactive Demo" title="A workspace that reacts to learner momentum">
        <div className="mt-8 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="glass-panel rounded-lg p-6">
            <h3 className="text-xl font-bold text-white">Career Roadmap</h3>
            <div className="mt-6 space-y-5">
              {['Master React patterns', 'Ship capstone project', 'Polish resume proof points', 'Apply to matched roles'].map((step, index) => (
                <div key={step} className="relative flex gap-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-500/15 text-sm font-bold text-blue-200">{index + 1}</span>
                  <div>
                    <p className="font-semibold text-white">{step}</p>
                    <p className="text-sm text-slate-400">{index < 2 ? 'In progress' : 'AI recommended next'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="glass-panel rounded-lg p-6">
            <h3 className="text-xl font-bold text-white">Learning Progress</h3>
            <div className="mt-6 space-y-5">
              {previewRows.map(([label, value, detail]) => (
                <div key={label}>
                  <div className="flex justify-between text-sm"><span className="text-slate-300">{label}</span><span className="font-bold text-white">{value}%</span></div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-400" style={{ width: `${value}%` }} /></div>
                  <p className="mt-2 text-xs text-slate-500">{detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section eyebrow="Success Stories" title="Designed for ambitious learners and teams">
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {testimonials.map(([name, role, quote]) => (
            <article key={name} className="glass-panel lift-card rounded-lg p-5">
              <div className="flex gap-1 text-blue-300">{Array.from({ length: 5 }).map((_, index) => <Star key={index} size={16} fill="currentColor" />)}</div>
              <p className="mt-4 text-sm leading-6 text-slate-300">"{quote}"</p>
              <p className="mt-5 font-semibold text-white">{name}</p>
              <p className="text-sm text-slate-500">{role}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section eyebrow="Pricing" title="Transparent plans for every growth stage">
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ['Free', '₹0/month', 'Core learning dashboard and public jobs'],
            ['Pro', '₹499/month', 'AI assistant, premium courses, resume scoring'],
            ['Enterprise', '₹1999/month', 'Approvals, analytics, teams, and priority support']
          ].map(([name, price, detail]) => (
            <article key={name} className="glass-panel lift-card rounded-lg p-6">
              <h3 className="text-xl font-bold">{name}</h3>
              <p className="mt-3 text-3xl font-black">{price}</p>
              <p className="mt-3 text-slate-400">{detail}</p>
              <button className="mt-6 w-full rounded-md border border-white/10 px-4 py-3 font-semibold text-white">Choose {name}</button>
            </article>
          ))}
        </div>
      </Section>

      <footer className="border-t border-white/10 pt-8 text-sm text-slate-400">
        <div className="grid gap-6 md:grid-cols-4">
          {['Product', 'Company', 'Developers', 'Social'].map((group) => (
            <div key={group}>
              <p className="font-semibold text-white">{group}</p>
              <div className="mt-3 space-y-2">
                {['Courses', 'AI Assistant', 'Jobs'].map((item) => <p key={item}>{item}</p>)}
              </div>
            </div>
          ))}
        </div>
      </footer>
    </div>
  );
}

function ProductPreview() {
  return (
    <div className="relative">
      <div className="glass-panel float-soft rounded-lg p-4">
        <div className="rounded-lg border border-white/10 bg-slate-950/80 p-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-blue-300">Career cockpit</p>
              <p className="mt-1 text-lg font-bold text-white">Today&apos;s growth plan</p>
            </div>
            <button className="rounded-full bg-blue-500/15 p-3 text-blue-200"><Play size={18} /></button>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {previewRows.map(([label, value]) => (
              <div key={label} className="rounded-md border border-white/10 bg-white/6 p-3">
                <p className="text-xs text-slate-400">{label}</p>
                <p className="mt-2 text-2xl font-black text-white">{value}</p>
              </div>
            ))}
          </div>
          <div className="signal-line relative mt-6 overflow-hidden rounded-lg border border-white/10 bg-white/5 p-4">
            <p className="text-sm font-semibold text-white">AI recommendation</p>
            <p className="mt-2 text-sm text-slate-400">Finish the payments module, then apply to 8 matched product engineering roles.</p>
          </div>
        </div>
      </div>
      <div className="glass-panel absolute -bottom-8 -left-5 hidden rounded-lg p-4 text-sm text-slate-300 shadow-2xl md:block">
        <CheckCircle2 className="mb-2 text-emerald-300" />
        Certificate unlocked
      </div>
    </div>
  );
}

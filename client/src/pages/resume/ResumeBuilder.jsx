// client/src/pages/resume/ResumeBuilder.jsx
// NEW: Multi-template resume builder with AI suggestions + PDF export
import { useState } from 'react';
import { Download, Sparkles, Plus, Trash2, Loader2, Eye } from 'lucide-react';
import { api } from '../../services/api';
import { useSelector } from 'react-redux';

const TEMPLATES = [
  { id: 'modern', label: 'Modern', desc: 'Clean, ATS-friendly single column' },
  { id: 'classic', label: 'Classic', desc: 'Traditional two-column layout' },
  { id: 'minimal', label: 'Minimal', desc: 'Ultra-clean minimal design' },
];

const EMPTY_RESUME = {
  name: '', email: '', phone: '', location: '', linkedin: '', github: '', website: '',
  summary: '',
  experience: [{ company: '', title: '', startDate: '', endDate: '', current: false, bullets: [''] }],
  education: [{ school: '', degree: '', field: '', year: '' }],
  skills: [''],
  projects: [{ name: '', url: '', description: '' }],
  certifications: [''],
};

function Section({ title, children }) {
  return (
    <div className="rounded-xl border border-white/8 bg-[#0d0e1a] p-5">
      <h3 className="mb-4 font-bold text-white">{title}</h3>
      {children}
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text', half }) {
  return (
    <div className={half ? 'col-span-1' : 'col-span-2'}>
      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder-slate-600 outline-none focus:border-indigo-500/50" />
    </div>
  );
}

// Modern resume preview
function ResumePreview({ data, template }) {
  return (
    <div className="h-full overflow-y-auto bg-white p-8 text-[#1a1a1a] text-sm font-sans" style={{ minHeight: '800px' }}>
      {/* Header */}
      <div className="border-b-2 border-gray-200 pb-4 mb-4">
        <h1 className="text-2xl font-black">{data.name || 'Your Name'}</h1>
        <div className="mt-1 flex flex-wrap gap-3 text-xs text-gray-500">
          {data.email && <span>{data.email}</span>}
          {data.phone && <span>{data.phone}</span>}
          {data.location && <span>{data.location}</span>}
          {data.linkedin && <span>{data.linkedin}</span>}
          {data.github && <span>{data.github}</span>}
        </div>
      </div>

      {/* Summary */}
      {data.summary && (
        <div className="mb-4">
          <h2 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2">Summary</h2>
          <p className="text-xs leading-5 text-gray-600">{data.summary}</p>
        </div>
      )}

      {/* Experience */}
      {data.experience?.some(e => e.company) && (
        <div className="mb-4">
          <h2 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2">Experience</h2>
          {data.experience.filter(e => e.company).map((exp, i) => (
            <div key={i} className="mb-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-bold text-sm">{exp.title}</p>
                  <p className="text-xs text-gray-500">{exp.company}</p>
                </div>
                <p className="text-xs text-gray-400">{exp.startDate}{exp.current ? ' – Present' : exp.endDate ? ` – ${exp.endDate}` : ''}</p>
              </div>
              <ul className="mt-1 pl-4 space-y-0.5">
                {exp.bullets?.filter(b => b).map((b, j) => <li key={j} className="text-xs text-gray-600 list-disc">{b}</li>)}
              </ul>
            </div>
          ))}
        </div>
      )}

      {/* Education */}
      {data.education?.some(e => e.school) && (
        <div className="mb-4">
          <h2 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2">Education</h2>
          {data.education.filter(e => e.school).map((edu, i) => (
            <div key={i} className="flex justify-between">
              <div>
                <p className="font-bold text-sm">{edu.school}</p>
                <p className="text-xs text-gray-500">{edu.degree} {edu.field && `in ${edu.field}`}</p>
              </div>
              <p className="text-xs text-gray-400">{edu.year}</p>
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {data.skills?.some(s => s) && (
        <div className="mb-4">
          <h2 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2">Skills</h2>
          <div className="flex flex-wrap gap-1.5">
            {data.skills.filter(s => s).map((s, i) => (
              <span key={i} className="rounded bg-gray-100 px-2 py-0.5 text-xs">{s}</span>
            ))}
          </div>
        </div>
      )}

      {/* Projects */}
      {data.projects?.some(p => p.name) && (
        <div>
          <h2 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2">Projects</h2>
          {data.projects.filter(p => p.name).map((p, i) => (
            <div key={i} className="mb-2">
              <p className="font-bold text-sm">{p.name} {p.url && <span className="text-gray-400 font-normal text-xs">· {p.url}</span>}</p>
              <p className="text-xs text-gray-600">{p.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ResumeBuilder() {
  const { user } = useSelector(s => s.auth);
  const [template, setTemplate] = useState('modern');
  const [preview, setPreview] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

  const [data, setData] = useState({
    ...EMPTY_RESUME,
    name: user?.name || '',
    email: user?.email || '',
    skills: user?.skills?.length ? user.skills : [''],
  });

  const update = (field, value) => setData(prev => ({ ...prev, [field]: value }));

  const updateExp = (i, field, value) => {
    const next = [...data.experience];
    next[i] = { ...next[i], [field]: value };
    update('experience', next);
  };

  const updateExpBullet = (expIdx, bulletIdx, value) => {
    const next = [...data.experience];
    const bullets = [...next[expIdx].bullets];
    bullets[bulletIdx] = value;
    next[expIdx] = { ...next[expIdx], bullets };
    update('experience', next);
  };

  const updateEdu = (i, field, value) => {
    const next = [...data.education];
    next[i] = { ...next[i], [field]: value };
    update('education', next);
  };

  const handleAISuggestions = async () => {
    setAiLoading(true);
    try {
      const { data: res } = await api.post('/ai/resume-improve', { resume: data });
      if (res.summary) update('summary', res.summary);
      if (res.skills) update('skills', res.skills);
    } catch {
      alert('AI suggestions failed. Check your API key.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleExport = async () => {
    setExportLoading(true);
    try {
      const res = await api.post('/resume/export-pdf', { data, template }, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${data.name || 'resume'}-skillsphere.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('PDF export failed. Please try again.');
    } finally {
      setExportLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white">Resume Builder</h1>
          <p className="mt-1 text-sm text-slate-400">Build ATS-friendly resumes with AI suggestions</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setPreview(!preview)}
            className="flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-white hover:border-white/30">
            <Eye size={15} /> {preview ? 'Edit' : 'Preview'}
          </button>
          <button onClick={handleAISuggestions} disabled={aiLoading}
            className="flex items-center gap-2 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-4 py-2.5 text-sm font-semibold text-indigo-300 hover:bg-indigo-500/20 disabled:opacity-50">
            {aiLoading ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
            AI Improve
          </button>
          <button onClick={handleExport} disabled={exportLoading}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-50">
            {exportLoading ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
            Export PDF
          </button>
        </div>
      </div>

      {/* Template Selector */}
      <div className="mb-5 flex gap-3">
        {TEMPLATES.map(t => (
          <button key={t.id} onClick={() => setTemplate(t.id)}
            className={`rounded-xl border px-4 py-3 text-left text-sm transition ${
              template === t.id ? 'border-indigo-500/50 bg-indigo-500/10 text-white' : 'border-white/10 bg-[#0d0e1a] text-slate-400 hover:border-white/20'
            }`}>
            <p className="font-bold">{t.label}</p>
            <p className="mt-0.5 text-xs text-slate-500">{t.desc}</p>
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Editor */}
        {!preview && (
          <div className="space-y-4">
            {/* Personal Info */}
            <Section title="Personal Information">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Full Name" value={data.name} onChange={v => update('name', v)} placeholder="Rahul Sharma" />
                <Field label="Email" value={data.email} onChange={v => update('email', v)} placeholder="rahul@example.com" half />
                <Field label="Phone" value={data.phone} onChange={v => update('phone', v)} placeholder="+91 9876543210" half />
                <Field label="Location" value={data.location} onChange={v => update('location', v)} placeholder="Chennai, India" half />
                <Field label="LinkedIn" value={data.linkedin} onChange={v => update('linkedin', v)} placeholder="linkedin.com/in/rahul" half />
                <Field label="GitHub" value={data.github} onChange={v => update('github', v)} placeholder="github.com/rahul" half />
              </div>
            </Section>

            {/* Summary */}
            <Section title="Professional Summary">
              <textarea value={data.summary} onChange={e => update('summary', e.target.value)}
                placeholder="2–3 sentences about your experience and goals..." rows={3}
                className="w-full resize-none rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder-slate-600 outline-none focus:border-indigo-500/50" />
            </Section>

            {/* Experience */}
            <Section title="Experience">
              {data.experience.map((exp, i) => (
                <div key={i} className="mb-4 rounded-lg border border-white/8 p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <input value={exp.company} onChange={e => updateExp(i, 'company', e.target.value)} placeholder="Company" className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-600 outline-none" />
                    <input value={exp.title} onChange={e => updateExp(i, 'title', e.target.value)} placeholder="Job Title" className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-600 outline-none" />
                    <input value={exp.startDate} onChange={e => updateExp(i, 'startDate', e.target.value)} placeholder="Jan 2023" className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-600 outline-none" />
                    <input value={exp.endDate} onChange={e => updateExp(i, 'endDate', e.target.value)} placeholder="Present" disabled={exp.current} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-600 outline-none disabled:opacity-40" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-500">Bullet points</label>
                    {exp.bullets.map((b, j) => (
                      <div key={j} className="flex gap-2">
                        <input value={b} onChange={e => updateExpBullet(i, j, e.target.value)}
                          placeholder={`Achievement ${j + 1}...`}
                          className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-600 outline-none" />
                        <button onClick={() => { const next = [...data.experience]; next[i].bullets.splice(j, 1); update('experience', next); }}
                          className="text-slate-500 hover:text-red-400">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                    <button onClick={() => { const next = [...data.experience]; next[i].bullets.push(''); update('experience', next); }}
                      className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                      <Plus size={11} /> Add bullet
                    </button>
                  </div>
                </div>
              ))}
              <button onClick={() => update('experience', [...data.experience, { company: '', title: '', startDate: '', endDate: '', current: false, bullets: [''] }])}
                className="flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300">
                <Plus size={13} /> Add experience
              </button>
            </Section>

            {/* Skills */}
            <Section title="Skills">
              <div className="flex flex-wrap gap-2">
                {data.skills.map((s, i) => (
                  <div key={i} className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-1">
                    <input value={s} onChange={e => { const n = [...data.skills]; n[i] = e.target.value; update('skills', n); }}
                      placeholder="React..." className="w-20 bg-transparent text-sm text-white placeholder-slate-600 outline-none" />
                    <button onClick={() => update('skills', data.skills.filter((_, j) => j !== i))} className="text-slate-600 hover:text-red-400">
                      <Trash2 size={11} />
                    </button>
                  </div>
                ))}
                <button onClick={() => update('skills', [...data.skills, ''])}
                  className="flex items-center gap-1 rounded-lg border border-dashed border-white/15 px-3 py-1 text-xs text-slate-500 hover:text-white">
                  <Plus size={11} /> Add
                </button>
              </div>
            </Section>
          </div>
        )}

        {/* Preview */}
        <div className={`rounded-xl overflow-hidden border border-white/10 ${preview ? 'lg:col-span-2' : ''}`}>
          <div className="border-b border-white/8 bg-[#0d0e1a] px-4 py-2.5 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Preview — {TEMPLATES.find(t => t.id === template)?.label}</span>
            <span className="text-xs text-slate-600">A4 format</span>
          </div>
          <ResumePreview data={data} template={template} />
        </div>
      </div>
    </div>
  );
}
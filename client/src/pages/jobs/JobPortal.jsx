// client/src/pages/jobs/JobPortal.jsx
// Matches video: search bar + type dropdown, job cards with company/salary/skills
import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, DollarSign, Users, ChevronDown, CheckCircle, Bookmark, BookmarkCheck } from 'lucide-react';
import { api } from '../../services/api';
import { useSelector } from 'react-redux';

const JOB_TYPES = ['All types', 'Full-time', 'Part-time', 'Internship', 'Contract'];

function TypeSelect({ value, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative shrink-0">
      <button onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#0d0e1a] px-4 py-2.5 text-sm font-medium text-white hover:border-white/20 whitespace-nowrap">
        {value} <ChevronDown size={14} className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-20 w-44 rounded-xl border border-white/10 bg-[#0d0e1a] shadow-xl overflow-hidden">
          {JOB_TYPES.map(t => (
            <button key={t} onClick={() => { onChange(t); setOpen(false); }}
              className="flex w-full items-center justify-between px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white">
              {t} {value === t && <CheckCircle size={13} className="text-indigo-400" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const TYPE_BADGE = {
  'Full-time': 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  'Internship': 'border-blue-500/30 bg-blue-500/10 text-blue-400',
  'Part-time': 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  'Contract': 'border-purple-500/30 bg-purple-500/10 text-purple-400',
};

function JobCard({ job, saved, onSaveToggle }) {
  const badgeClass = TYPE_BADGE[job.type] || 'border-white/10 bg-white/5 text-slate-400';

  return (
    <div className="group rounded-xl border border-white/8 bg-[#0d0e1a] p-5 transition hover:border-indigo-400/25">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {/* Company Logo placeholder */}
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-xs font-bold text-white">
            {job.company?.charAt(0) || 'C'}
          </div>
          <div>
            <p className="text-xs text-slate-500">{job.company}</p>
            <span className={`mt-0.5 inline-block rounded-md border px-2 py-0.5 text-xs font-semibold ${badgeClass}`}>
              {job.type}
            </span>
          </div>
        </div>
        <button onClick={() => onSaveToggle(job._id)} className="text-slate-500 hover:text-indigo-400 transition">
          {saved ? <BookmarkCheck size={16} className="text-indigo-400" /> : <Bookmark size={16} />}
        </button>
      </div>

      {/* Title */}
      <Link to={`/jobs/${job._id}`}>
        <h3 className="mt-3 text-lg font-bold text-white group-hover:text-indigo-300 transition">{job.title}</h3>
      </Link>

      {/* Meta */}
      <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-400">
        {job.location && (
          <span className="flex items-center gap-1">
            <MapPin size={11} /> {job.location}
          </span>
        )}
        {(job.salaryMin || job.salaryMax) && (
          <span className="flex items-center gap-1">
            <DollarSign size={11} />
            {job.salaryMin ? `${(job.salaryMin/1000).toFixed(0)}k` : ''}
            {job.salaryMax ? `–${(job.salaryMax/1000).toFixed(0)}k` : ''}
          </span>
        )}
        {job.applicantCount !== undefined && (
          <span className="flex items-center gap-1">
            <Users size={11} /> {job.applicantCount} applicants
          </span>
        )}
      </div>

      {/* Skills */}
      {job.skills?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {job.skills.slice(0, 5).map(skill => (
            <span key={skill} className="rounded-md bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300">
              {skill}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default function JobPortal() {
  const { user } = useSelector(s => s.auth);
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All types');
  const [savedJobs, setSavedJobs] = useState(new Set(user?.savedJobs?.map(String) || []));
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('q', search);
      if (typeFilter !== 'All types') params.set('type', typeFilter);
      const { data } = await api.get(`/jobs?${params}`);
      setJobs(data.jobs || data || []);
      setTotal(data.total || data?.length || 0);
    } catch {
      setJobs(SAMPLE_JOBS);
      setTotal(SAMPLE_JOBS.length);
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchJobs, 300);
    return () => clearTimeout(timer);
  }, [fetchJobs]);

  const handleSaveToggle = async (jobId) => {
    const isSaved = savedJobs.has(jobId);
    const next = new Set(savedJobs);
    if (isSaved) {
      next.delete(jobId);
      await api.delete(`/users/me/saved-jobs/${jobId}`).catch(() => {});
    } else {
      next.add(jobId);
      await api.post(`/users/me/saved-jobs/${jobId}`).catch(() => {});
    }
    setSavedJobs(next);
  };

  const filtered = jobs.filter(j => {
    const q = search.toLowerCase();
    const matchQ = !q || j.title?.toLowerCase().includes(q) || j.company?.toLowerCase().includes(q) || j.skills?.some(s => s.toLowerCase().includes(q));
    const matchType = typeFilter === 'All types' || j.type === typeFilter;
    return matchQ && matchType;
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-6">
      {/* Header */}
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">/ CAREER PORTAL</p>
        <h1 className="mt-1 text-4xl font-black text-white">Jobs & internships</h1>
        <p className="mt-1 text-sm text-slate-400">{loading ? '...' : `${filtered.length} open roles`}</p>
      </div>

      {/* Search + Filter */}
      <div className="mb-6 flex gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search jobs, companies, skills..."
            className="w-full rounded-xl border border-white/10 bg-[#0d0e1a] py-3 pl-11 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-indigo-500/50"
          />
        </div>
        <TypeSelect value={typeFilter} onChange={setTypeFilter} />
      </div>

      {/* Job List */}
      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="h-36 rounded-xl bg-white/5 animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-slate-500">No jobs found. Try a different search.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(job => (
            <JobCard key={job._id} job={job} saved={savedJobs.has(job._id)} onSaveToggle={handleSaveToggle} />
          ))}
        </div>
      )}
    </div>
  );
}

const SAMPLE_JOBS = [
  { _id: '1', company: 'Northwind Labs', type: 'Full-time', title: 'Data Scientist', location: 'San Francisco, CA', salaryMin: 140000, salaryMax: 200000, applicantCount: 0, skills: ['Python', 'SQL', 'PyTorch', 'Airflow'] },
  { _id: '2', company: 'Northwind Labs', type: 'Internship', title: 'Backend Engineering Intern', location: 'Remote', salaryMin: 25000, salaryMax: 35000, applicantCount: 0, skills: ['Python', 'FastAPI', 'PostgreSQL'] },
  { _id: '3', company: 'Northwind Labs', type: 'Full-time', title: 'Senior Frontend Engineer (React)', location: 'Remote — Worldwide', salaryMin: 120000, salaryMax: 180000, applicantCount: 0, skills: ['React', 'TypeScript', 'Tailwind', 'Next.js'] },
];
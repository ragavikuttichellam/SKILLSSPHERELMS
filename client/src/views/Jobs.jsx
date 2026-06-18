// client/src/views/Jobs.jsx
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, DollarSign, Users } from 'lucide-react';
import { api } from '../services/api';

export default function Jobs() {
  const [jobs, setJobs]     = useState([]);
  const [q, setQ]           = useState('');
  const [type, setType]     = useState('All types');
  const [loading, setLoading] = useState(true);
  const navigate            = useNavigate();

  useEffect(() => {
    let cancelled = false;
    api.get('/jobs').then(({ data }) => {
      if (!cancelled) { setJobs(data?.data || data || []); setLoading(false); }
    }).catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const filtered = jobs.filter((j) => {
    const matchQ = !q || [j.title, j.companyName, ...(j.skills || [])].join(' ').toLowerCase().includes(q.toLowerCase());
    const matchT = type === 'All types' || j.jobType?.toLowerCase() === type.toLowerCase();
    return matchQ && matchT;
  });

  const types = ['All types', 'Full-time', 'Part-time', 'Contract', 'Internship'];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">/ Career portal</p>
        <h1 className="mt-1 text-3xl font-black text-white">Jobs & internships</h1>
        <p className="mt-1 text-sm text-slate-400">{filtered.length} open role{filtered.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            className="w-full rounded-xl border border-white/10 bg-[#18181b] py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-violet-500/50"
            placeholder="Search jobs, companies, skills..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select
          className="rounded-xl border border-white/10 bg-[#18181b] px-3 py-2.5 text-sm text-white outline-none"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          {types.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading jobs...</p>
      ) : filtered.length ? (
        <div className="space-y-3">
          {filtered.map((job) => (
            <button
              key={job._id}
              onClick={() => navigate(`/jobs/${job.slug || job._id}`)}
              className="w-full rounded-xl border border-white/8 bg-[#18181b] p-5 text-left hover:border-violet-500/30 hover:bg-white/3 transition"
            >
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white/8 text-lg font-bold text-white">
                  {job.companyName?.[0] || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-slate-400">{job.companyName}</span>
                    {job.jobType && (
                      <span className="rounded-full border border-white/10 px-2 py-0.5 text-xs text-slate-400">
                        {job.jobType}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-0.5 font-bold text-white">{job.title}</h3>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin size={11} />
                      {job.remote ? 'Remote' : job.location || 'Flexible'}{job.remote && job.location ? ` — ${job.location}` : ''}
                    </span>
                    {job.salaryRange && (
                      <span className="flex items-center gap-1">
                        <DollarSign size={11} />
                        {job.salaryRange}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Users size={11} />
                      {job.applicationCount ?? 0} applicants
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(job.skills || []).slice(0, 4).map((s) => (
                      <span key={s} className="rounded-full border border-white/8 px-2.5 py-0.5 text-xs text-slate-400">{s}</span>
                    ))}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <p className="text-center py-20 text-slate-500">No jobs match your search.</p>
      )}
    </div>
  );
}

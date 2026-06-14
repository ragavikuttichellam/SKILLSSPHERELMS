import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BriefcaseBusiness, Search, SlidersHorizontal } from 'lucide-react';
import { api } from '../services/api';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [savedJobIds, setSavedJobIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const remote = searchParams.get('remote') === 'true';

  useEffect(() => {
    let cancelled = false;

    async function loadJobs() {
      setLoading(true);
      setError('');
      try {
        const [jobsResponse, savedResponse] = await Promise.all([
          api.get('/jobs', {
            params: {
              ...(search ? { search } : {}),
              ...(remote ? { remote: true } : {})
            }
          }),
          api.get('/users/me/saved-jobs').catch(() => ({ data: [] }))
        ]);
        if (!cancelled) {
          setJobs(jobsResponse.data);
          setSavedJobIds(new Set(savedResponse.data.map((job) => job._id)));
        }
      } catch (loadError) {
        if (!cancelled) setError(loadError.response?.data?.message || 'Unable to load jobs');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadJobs();
    return () => {
      cancelled = true;
    };
  }, [search, remote]);

  const toggleSavedJob = async (jobId) => {
    const saved = savedJobIds.has(jobId);
    try {
      if (saved) await api.delete(`/users/me/saved-jobs/${jobId}`);
      else await api.post(`/users/me/saved-jobs/${jobId}`);
      setSavedJobIds((current) => {
        const next = new Set(current);
        if (saved) next.delete(jobId);
        else next.add(jobId);
        return next;
      });
    } catch (actionError) {
      setError(actionError.response?.data?.message || 'Sign in to save jobs');
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-lg p-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">Job portal</p>
        <h1 className="mt-2 text-4xl font-black text-white">Skill-aware hiring marketplace</h1>
        <div className="mt-5 flex flex-col gap-3 md:flex-row">
          <label className="flex flex-1 items-center gap-3 rounded-md border border-white/10 bg-white/8 px-3 py-3">
            <Search className="text-slate-500" size={18} />
            <input
              className="w-full bg-transparent text-white outline-none"
              onChange={(event) => {
                const next = new URLSearchParams(searchParams);
                if (event.target.value) next.set('search', event.target.value);
                else next.delete('search');
                setSearchParams(next);
              }}
              placeholder="Search roles, skills, companies"
              value={search}
            />
          </label>
          <button
            className={`rounded-md border px-4 py-3 font-semibold text-white ${remote ? 'border-blue-400/60 bg-blue-500/10' : 'border-white/10'}`}
            onClick={() => {
              const next = new URLSearchParams(searchParams);
              if (remote) next.delete('remote');
              else next.set('remote', 'true');
              setSearchParams(next);
            }}
            type="button"
          >
            <SlidersHorizontal className="mr-2 inline" size={18} />
            Remote only
          </button>
        </div>
      </div>

      {loading ? <InfoCard message="Loading approved jobs from MongoDB..." /> : null}
      {error ? <InfoCard error message={error} /> : null}

      {!loading && !error ? (
        <div className="grid gap-4">
          {jobs.map((job) => (
            <article key={job._id} className="glass-panel lift-card flex flex-col gap-4 rounded-lg p-5 md:flex-row md:items-center md:justify-between">
              <div className="flex gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-blue-500/15 text-blue-200"><BriefcaseBusiness /></span>
                <div>
                  <h2 className="font-semibold text-white">{job.title}</h2>
                  <p className="mt-1 text-sm text-slate-400">{job.companyName || 'Hiring Company'} - {job.remote ? 'Remote' : job.location || 'Location flexible'}</p>
                  <p className="mt-2 text-sm text-slate-300">{job.skills?.join(', ') || 'Skills not specified yet'}</p>
                  <p className="mt-2 text-xs font-semibold text-blue-200">{job.type} - {job.salaryRange || 'Compensation shared by recruiter'}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  className="rounded-md border border-white/10 px-4 py-2 text-center font-semibold text-white"
                  onClick={() => toggleSavedJob(job._id)}
                  type="button"
                >
                  {savedJobIds.has(job._id) ? 'Saved' : 'Save'}
                </button>
                <Link to={`job.slug/jobs/${job.slug || job._id}`} className="rounded-md border border-blue-400/40 px-4 py-2 text-center font-semibold text-blue-100">View Role</Link>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function InfoCard({ message, error = false }) {
  return (
    <div className={`glass-panel rounded-lg p-5 ${error ? 'border border-red-400/25' : ''}`}>
      <p className={error ? 'text-red-100' : 'text-slate-300'}>{message}</p>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3, BadgeCheck, BookCheck, BriefcaseBusiness,
  CheckCircle2, CreditCard, Loader2, Plus, Settings,
  ShieldAlert, Trash2, Users, XCircle, Eye, EyeOff,
  Edit2, Save, X
} from 'lucide-react';
import { api } from '../services/api';

/* ── module config ────────────────────────────────────────────────────────── */
const moduleConfig = {
  dashboard:    { title: 'Admin Dashboard',       endpoint: '/admin/analytics',    icon: ShieldAlert },
  analytics:    { title: 'Revenue Analytics',     endpoint: '/admin/analytics',    icon: BarChart3 },
  users:        { title: 'User Management',       endpoint: '/admin/users',        icon: Users },
  courses:      { title: 'Course Management',     endpoint: '/admin/courses',      icon: BookCheck },
  jobs:         { title: 'Job Management',        endpoint: '/admin/jobs',         icon: BriefcaseBusiness },
  applications: { title: 'Applications',          endpoint: '/admin/applications', icon: ShieldAlert },
  certificates: { title: 'Certificates',          endpoint: '/admin/certificates', icon: BadgeCheck },
  billing:      { title: 'Billing',               endpoint: '/admin/billing',      icon: CreditCard },
  settings:     { title: 'Platform Settings',     endpoint: '/admin/settings',     icon: Settings },
};

const adminLinks = [
  ['Dashboard',    '/admin'],
  ['Users',        '/admin/users'],
  ['Courses',      '/admin/courses'],
  ['Jobs',         '/admin/jobs'],
  ['Applications', '/admin/applications'],
  ['Certificates', '/admin/certificates'],
  ['Billing',      '/admin/billing'],
  ['Analytics',    '/admin/analytics'],
  ['Settings',     '/admin/settings'],
];

/* ── shared UI atoms ──────────────────────────────────────────────────────── */
const badge = (text, color = 'slate') => {
  const map = {
    green: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/20',
    red:   'bg-red-500/15 text-red-300 border-red-500/20',
    blue:  'bg-indigo-500/15 text-indigo-300 border-indigo-500/20',
    amber: 'bg-amber-500/15 text-amber-300 border-amber-500/20',
    slate: 'bg-white/8 text-slate-300 border-white/10',
  };
  const cls = map[color] || map.slate;
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${cls}`}>
      {text}
    </span>
  );
};

function statusColor(s = '') {
  const v = String(s).toLowerCase();
  if (['active','published','approved','completed','paid'].includes(v)) return 'green';
  if (['banned','rejected','failed','draft','disabled'].includes(v))   return 'red';
  if (['pending','review'].includes(v))                                  return 'amber';
  if (['admin','trainer'].includes(v))                                   return 'blue';
  return 'slate';
}

/* ── Create Course Modal ──────────────────────────────────────────────────── */
function CreateCourseModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    title: '', description: '', price: 0, category: 'Web Development',
    level: 'beginner', thumbnail: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const submit = async () => {
    if (!form.title.trim()) { setError('Title is required'); return; }
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/courses', {
        ...form,
        price: Number(form.price),
        lessons: []
      });
      onCreated(data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create course');
    } finally { setLoading(false); }
  };

  const inputCls = 'w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder-slate-600 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0f0f14] p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Create New Course</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white"><X size={18}/></button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-widest text-slate-500">Title *</label>
            <input className={inputCls} value={form.title} onChange={set('title')} placeholder="Course title"/>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-widest text-slate-500">Description</label>
            <textarea className={`${inputCls} resize-none`} rows={3} value={form.description} onChange={set('description')} placeholder="Course description"/>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-widest text-slate-500">Price (₹)</label>
              <input type="number" className={inputCls} value={form.price} onChange={set('price')} min="0"/>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-widest text-slate-500">Level</label>
              <select className={`${inputCls} cursor-pointer bg-[#0f0f14]`} value={form.level} onChange={set('level')}>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-widest text-slate-500">Category</label>
            <select className={`${inputCls} cursor-pointer bg-[#0f0f14]`} value={form.category} onChange={set('category')}>
              {['Web Development','Data Science','DevOps','Cloud','Career','Mobile'].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-widest text-slate-500">Thumbnail URL</label>
            <input className={inputCls} value={form.thumbnail} onChange={set('thumbnail')} placeholder="https://..."/>
          </div>
          {error && <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/6">Cancel</button>
          <button onClick={submit} disabled={loading} className="flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-400 disabled:opacity-60">
            {loading && <Loader2 size={14} className="animate-spin"/>}
            Create Course
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Main Admin component ─────────────────────────────────────────────────── */
export default function Admin({ module = 'dashboard' }) {
  const active  = moduleConfig[module] || moduleConfig.dashboard;
  const Icon    = active.icon;
  const navigate = useNavigate();

  const [data,    setData]    = useState(null);
  const [state,   setState]   = useState({ loading: true, error: '' });
  const [showCreate, setShowCreate] = useState(false);
  const [actionMsg, setActionMsg]   = useState('');

  const load = async () => {
    setState({ loading: true, error: '' });
    try {
      const { data: d } = await api.get(active.endpoint);
      setData(d);
      setState({ loading: false, error: '' });
    } catch (err) {
      setState({ loading: false, error: err.response?.data?.message || 'Failed to load' });
    }
  };

  useEffect(() => { load(); }, [active.endpoint]);

  const flash = (msg) => { setActionMsg(msg); setTimeout(() => setActionMsg(''), 3000); };

  /* ── actions ── */
  const togglePublish = async (courseId, current) => {
    try {
      await api.patch(`/admin/courses/${courseId}`, { published: !current });
      flash(current ? 'Course unpublished' : 'Course published');
      load();
    } catch { flash('Action failed'); }
  };

  const deleteCourse = async (courseId) => {
    if (!window.confirm('Delete this course? This cannot be undone.')) return;
    try {
      await api.delete(`/courses/${courseId}`);
      flash('Course deleted');
      load();
    } catch { flash('Delete failed — check if route exists'); }
  };

  const toggleUser = async (userId, active) => {
    try {
      await api.patch(`/admin/users/${userId}`, { isActive: !active });
      flash(active ? 'User disabled' : 'User activated');
      load();
    } catch { flash('Action failed'); }
  };

  const moderateJob = async (jobId, status) => {
    try {
      await api.patch(`/admin/jobs/${jobId}/moderate`, { status });
      flash(`Job ${status}`);
      load();
    } catch { flash('Action failed'); }
  };

  const updateApplication = async (appId, status) => {
    try {
      await api.patch(`/admin/applications/${appId}`, { status });
      flash(`Application ${status}`);
      load();
    } catch { flash('Action failed'); }
  };

  const records = useMemo(() => normalizeRecords(module, data), [module, data]);

  return (
    <div className="space-y-6">
      {/* Flash message */}
      {actionMsg && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl border border-indigo-500/30 bg-indigo-500/15 px-5 py-3 text-sm font-semibold text-indigo-200 shadow-xl backdrop-blur">
          {actionMsg}
        </div>
      )}

      {/* Create modal */}
      {showCreate && module === 'courses' && (
        <CreateCourseModal onClose={() => setShowCreate(false)} onCreated={() => { flash('Course created!'); load(); }}/>
      )}

      {/* Header */}
      <div className="rounded-xl border border-white/8 bg-[#0f0f14] p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">Admin command center</p>
        <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-black text-white">{active.title}</h1>
            <p className="mt-1 text-sm text-slate-400">
              Role-protected controls connected to live backend data.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {module === 'courses' && (
              <button
                onClick={() => setShowCreate(true)}
                className="flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-400"
              >
                <Plus size={15}/> Add Course
              </button>
            )}
            <Icon className="text-indigo-400" size={36}/>
          </div>
        </div>
        {/* Sub-nav */}
        <nav className="mt-5 flex flex-wrap gap-2">
          {adminLinks.map(([label, to]) => (
            <Link
              key={to}
              to={to}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                to === '/admin' ? module === 'dashboard'
                  ? 'border-indigo-400/40 bg-indigo-500/15 text-white'
                  : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
                : to.includes(module)
                  ? 'border-indigo-400/40 bg-indigo-500/15 text-white'
                  : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>

      {/* Loading */}
      {state.loading && (
        <div className="flex items-center gap-3 rounded-xl border border-white/8 bg-[#0f0f14] p-6 text-slate-300">
          <Loader2 size={18} className="animate-spin text-indigo-400"/> Loading {active.title.toLowerCase()}...
        </div>
      )}

      {/* Error */}
      {state.error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-sm text-red-300">{state.error}</div>
      )}

      {/* Dashboard / Analytics */}
      {!state.loading && !state.error && (module === 'dashboard' || module === 'analytics') && (
        <AdminMetrics analytics={data}/>
      )}

      {/* Users table */}
      {!state.loading && !state.error && module === 'users' && (
        <UsersTable rows={records} rawData={Array.isArray(data) ? data : []} onToggle={toggleUser}/>
      )}

      {/* Courses table */}
      {!state.loading && !state.error && module === 'courses' && (
        <CoursesTable rows={records} rawData={Array.isArray(data) ? data : []} onTogglePublish={togglePublish} onDelete={deleteCourse}/>
      )}

      {/* Jobs table */}
      {!state.loading && !state.error && module === 'jobs' && (
        <JobsTable rows={records} rawData={Array.isArray(data) ? data : []} onModerate={moderateJob}/>
      )}

      {/* Applications table */}
      {!state.loading && !state.error && module === 'applications' && (
        <ApplicationsTable rows={records} rawData={Array.isArray(data) ? data : []} onUpdate={updateApplication}/>
      )}

      {/* Generic table for others */}
      {!state.loading && !state.error && !['dashboard','analytics','users','courses','jobs','applications'].includes(module) && (
        <GenericTable title={active.title} rows={records}/>
      )}
    </div>
  );
}

/* ── Dashboard metrics ────────────────────────────────────────────────────── */
function AdminMetrics({ analytics }) {
  const metrics = [
    { label: 'Total Users',    value: analytics?.users,        color: 'indigo' },
    { label: 'Total Courses',  value: analytics?.courses,      color: 'emerald' },
    { label: 'Jobs Posted',    value: analytics?.jobs,         color: 'amber' },
    { label: 'Applications',   value: analytics?.applications, color: 'blue' },
    { label: 'Revenue (₹)',    value: `₹${((analytics?.revenue||0)/100).toLocaleString()}`, color: 'green' },
    { label: 'Alerts',         value: analytics?.unreadNotifications, color: 'red' },
  ];
  const colorMap = {
    indigo: 'text-indigo-400', emerald: 'text-emerald-400', amber: 'text-amber-400',
    blue: 'text-blue-400', green: 'text-emerald-300', red: 'text-red-400'
  };
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {metrics.map(({ label, value, color }) => (
        <div key={label} className="rounded-xl border border-white/8 bg-[#0f0f14] p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">{label}</p>
          <p className={`mt-2 text-4xl font-black ${colorMap[color]}`}>{value ?? 0}</p>
        </div>
      ))}
    </div>
  );
}

/* ── Users Table ──────────────────────────────────────────────────────────── */
function UsersTable({ rows, rawData, onToggle }) {
  return (
    <div className="rounded-xl border border-white/8 bg-[#0f0f14] overflow-hidden">
      <div className="px-6 py-4 border-b border-white/8">
        <h2 className="font-bold text-white">All Users <span className="text-slate-500 text-sm font-normal">({rows.length})</span></h2>
      </div>
      <div className="divide-y divide-white/5">
        {rows.length === 0 && <p className="px-6 py-8 text-sm text-slate-500">No users found.</p>}
        {rows.map((row, i) => {
          const raw = rawData[i] || {};
          return (
            <div key={row.id} className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-indigo-500/20 text-sm font-bold text-indigo-300">
                  {row.title?.[0]?.toUpperCase() || 'U'}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{row.title}</p>
                  <p className="text-xs text-slate-400">{row.detail}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {badge(raw.role || 'student', statusColor(raw.role))}
                {badge(raw.isActive !== false ? 'Active' : 'Disabled', raw.isActive !== false ? 'green' : 'red')}
                <button
                  onClick={() => onToggle(row.id, raw.isActive !== false)}
                  className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    raw.isActive !== false
                      ? 'border-red-500/20 text-red-300 hover:bg-red-500/10'
                      : 'border-emerald-500/20 text-emerald-300 hover:bg-emerald-500/10'
                  }`}
                >
                  {raw.isActive !== false ? <><XCircle size={12}/> Disable</> : <><CheckCircle2 size={12}/> Enable</>}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Courses Table ────────────────────────────────────────────────────────── */
function CoursesTable({ rows, rawData, onTogglePublish, onDelete }) {
  return (
    <div className="rounded-xl border border-white/8 bg-[#0f0f14] overflow-hidden">
      <div className="px-6 py-4 border-b border-white/8">
        <h2 className="font-bold text-white">All Courses <span className="text-slate-500 text-sm font-normal">({rows.length})</span></h2>
      </div>
      <div className="divide-y divide-white/5">
        {rows.length === 0 && <p className="px-6 py-8 text-sm text-slate-500">No courses found.</p>}
        {rows.map((row, i) => {
          const raw = rawData[i] || {};
          return (
            <div key={row.id} className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-white">{row.title}</p>
                <p className="mt-0.5 text-xs text-slate-400">{row.detail} · ₹{raw.price ?? 0}</p>
              </div>
              <div className="flex items-center gap-2">
                {badge(raw.published ? 'Published' : 'Draft', raw.published ? 'green' : 'slate')}
                <button
                  onClick={() => onTogglePublish(row.id, raw.published)}
                  className="flex items-center gap-1.5 rounded-lg border border-indigo-500/20 px-3 py-1.5 text-xs font-semibold text-indigo-300 transition hover:bg-indigo-500/10"
                >
                  {raw.published ? <><EyeOff size={12}/> Unpublish</> : <><Eye size={12}/> Publish</>}
                </button>
                <button
                  onClick={() => onDelete(row.id)}
                  className="flex items-center gap-1.5 rounded-lg border border-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/10"
                >
                  <Trash2 size={12}/> Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Jobs Table ───────────────────────────────────────────────────────────── */
function JobsTable({ rows, rawData, onModerate }) {
  return (
    <div className="rounded-xl border border-white/8 bg-[#0f0f14] overflow-hidden">
      <div className="px-6 py-4 border-b border-white/8">
        <h2 className="font-bold text-white">All Jobs <span className="text-slate-500 text-sm font-normal">({rows.length})</span></h2>
      </div>
      <div className="divide-y divide-white/5">
        {rows.length === 0 && <p className="px-6 py-8 text-sm text-slate-500">No jobs found.</p>}
        {rows.map((row, i) => {
          const raw = rawData[i] || {};
          return (
            <div key={row.id} className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-white">{row.title}</p>
                <p className="mt-0.5 text-xs text-slate-400">{row.detail}</p>
              </div>
              <div className="flex items-center gap-2">
                {badge(raw.status || 'pending', statusColor(raw.status))}
                {raw.status !== 'approved' && (
                  <button onClick={() => onModerate(row.id, 'approved')} className="flex items-center gap-1.5 rounded-lg border border-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/10">
                    <CheckCircle2 size={12}/> Approve
                  </button>
                )}
                {raw.status !== 'rejected' && (
                  <button onClick={() => onModerate(row.id, 'rejected')} className="flex items-center gap-1.5 rounded-lg border border-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/10">
                    <XCircle size={12}/> Reject
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Applications Table ───────────────────────────────────────────────────── */
function ApplicationsTable({ rows, rawData, onUpdate }) {
  return (
    <div className="rounded-xl border border-white/8 bg-[#0f0f14] overflow-hidden">
      <div className="px-6 py-4 border-b border-white/8">
        <h2 className="font-bold text-white">All Applications <span className="text-slate-500 text-sm font-normal">({rows.length})</span></h2>
      </div>
      <div className="divide-y divide-white/5">
        {rows.length === 0 && <p className="px-6 py-8 text-sm text-slate-500">No applications found.</p>}
        {rows.map((row, i) => {
          const raw = rawData[i] || {};
          return (
            <div key={row.id} className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-white">{row.title}</p>
                <p className="mt-0.5 text-xs text-slate-400">{row.detail}</p>
              </div>
              <div className="flex items-center gap-2">
                {badge(raw.status || 'pending', statusColor(raw.status))}
                {raw.status === 'pending' && (<>
                  <button onClick={() => onUpdate(row.id, 'reviewed')} className="flex items-center gap-1.5 rounded-lg border border-indigo-500/20 px-3 py-1.5 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/10">
                    <Eye size={12}/> Review
                  </button>
                  <button onClick={() => onUpdate(row.id, 'shortlisted')} className="flex items-center gap-1.5 rounded-lg border border-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/10">
                    <CheckCircle2 size={12}/> Shortlist
                  </button>
                </>)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Generic Table (Certificates, Billing, Settings) ─────────────────────── */
function GenericTable({ title, rows }) {
  return (
    <div className="rounded-xl border border-white/8 bg-[#0f0f14] overflow-hidden">
      <div className="px-6 py-4 border-b border-white/8">
        <h2 className="font-bold text-white">{title} <span className="text-slate-500 text-sm font-normal">({rows.length})</span></h2>
      </div>
      <div className="divide-y divide-white/5">
        {rows.length === 0 && <p className="px-6 py-8 text-sm text-slate-500">No records found.</p>}
        {rows.map((row) => (
          <div key={row.id} className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-white">{row.title}</p>
              <p className="mt-0.5 text-xs text-slate-400">{row.detail}</p>
            </div>
            {row.meta && badge(row.meta, statusColor(row.meta))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── normalizeRecords ─────────────────────────────────────────────────────── */
function normalizeRecords(module, data) {
  if (!data) return [];
  const arr = Array.isArray(data) ? data : [];

  if (module === 'users')        return arr.map(item => ({ id: item._id, title: item.name, detail: item.email, meta: item.role }));
  if (module === 'courses')      return arr.map(item => ({ id: item._id, title: item.title, detail: item.trainer?.name || '—', meta: item.published ? 'Published' : 'Draft' }));
  if (module === 'jobs')         return arr.map(item => ({ id: item._id, title: item.title, detail: item.companyName || '—', meta: item.status }));
  if (module === 'applications') return arr.map(item => ({ id: item._id, title: item.job?.title || 'Application', detail: item.student?.email || '—', meta: item.status }));
  if (module === 'certificates') return arr.map(item => ({ id: item._id, title: item.course?.title || 'Certificate', detail: item.user?.email || '—', meta: item.certificateId }));

  if (module === 'billing') {
    const payments = (data?.payments || []).map(p => ({ id: p._id, title: p.user?.name || 'Payment', detail: `₹${((p.amount||0)/100).toFixed(0)}`, meta: p.status }));
    const subs     = (data?.subscriptions || []).map(s => ({ id: s._id, title: s.user?.email || 'Subscription', detail: s.plan, meta: s.status }));
    return [...payments, ...subs];
  }
  if (module === 'settings') {
    return Object.entries(data || {}).map(([k, v]) => ({ id: k, title: k, detail: String(v), meta: 'setting' }));
  }
  return [];
}

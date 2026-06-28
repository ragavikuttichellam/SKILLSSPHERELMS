import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3, BadgeCheck, BookCheck, BriefcaseBusiness,
  CheckCircle2, CreditCard, Eye, EyeOff, Loader2,
  Plus, Settings, ShieldAlert, Trash2, Users, XCircle, X
} from 'lucide-react';
import { api } from '../services/api';

/* ── module config ───────────────────────────────────────────────────────── */
const moduleConfig = {
  dashboard:    { title: 'Admin Dashboard',    endpoint: '/admin/analytics',    icon: ShieldAlert },
  analytics:    { title: 'Revenue Analytics',  endpoint: '/admin/analytics',    icon: BarChart3 },
  users:        { title: 'User Management',    endpoint: '/admin/users',        icon: Users },
  courses:      { title: 'Course Management',  endpoint: '/admin/courses',      icon: BookCheck },
  jobs:         { title: 'Job Management',     endpoint: '/admin/jobs',         icon: BriefcaseBusiness },
  applications: { title: 'Applications',       endpoint: '/admin/applications', icon: ShieldAlert },
  certificates: { title: 'Certificates',       endpoint: '/admin/certificates', icon: BadgeCheck },
  billing:      { title: 'Billing',            endpoint: '/admin/billing',      icon: CreditCard },
  settings:     { title: 'Platform Settings',  endpoint: '/admin/settings',     icon: Settings },
};

const adminLinks = [
  ['Dashboard','/admin'],['Users','/admin/users'],['Courses','/admin/courses'],
  ['Jobs','/admin/jobs'],['Applications','/admin/applications'],
  ['Certificates','/admin/certificates'],['Billing','/admin/billing'],
  ['Analytics','/admin/analytics'],['Settings','/admin/settings'],
];

/* ── helpers ─────────────────────────────────────────────────────────────── */
const inputCls = 'w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder-slate-600 outline-none focus:border-indigo-500/60 focus:ring-1 focus:ring-indigo-500/30';
const selectCls = `${inputCls} cursor-pointer bg-[#0f0f14]`;

function statusColor(s = '') {
  const v = String(s).toLowerCase();
  if (['active','published','approved','completed','paid','true'].includes(v)) return 'green';
  if (['banned','rejected','failed','draft','disabled','false'].includes(v))   return 'red';
  if (['pending','review','shortlisted'].includes(v))                           return 'amber';
  if (['admin','trainer','recruiter'].includes(v))                              return 'blue';
  return 'slate';
}

const badgeEl = (text, color = 'slate') => {
  const map = {
    green:'bg-emerald-500/15 text-emerald-300 border-emerald-500/20',
    red:'bg-red-500/15 text-red-300 border-red-500/20',
    blue:'bg-indigo-500/15 text-indigo-300 border-indigo-500/20',
    amber:'bg-amber-500/15 text-amber-300 border-amber-500/20',
    slate:'bg-white/8 text-slate-300 border-white/10',
  };
  return <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${map[color]||map.slate}`}>{text}</span>;
};

/* ── Modal shell ─────────────────────────────────────────────────────────── */
function Modal({ title, onClose, children, onSubmit, loading, submitLabel = 'Save' }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0f0f14] p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">{title}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition"><X size={18}/></button>
        </div>
        <div className="space-y-3">{children}</div>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/6 transition">Cancel</button>
          <button onClick={onSubmit} disabled={loading} className="flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-400 disabled:opacity-60 transition">
            {loading && <Loader2 size={14} className="animate-spin"/>}{submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-widest text-slate-500">{label}</label>
      {children}
    </div>
  );
}

function ErrMsg({ msg }) {
  return msg ? <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300">{msg}</p> : null;
}

/* ── Create Course Modal ─────────────────────────────────────────────────── */
function CreateCourseModal({ onClose, onDone }) {
  const [f, setF] = useState({ title:'', description:'', price:0, category:'Web Development', level:'beginner', thumbnailUrl:'' });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const set = k => e => setF(p => ({...p, [k]: e.target.value}));

  const submit = async () => {
    if (!f.title.trim()) { setErr('Title is required'); return; }
    setLoading(true); setErr('');
    try {
      await api.post('/courses', { title:f.title.trim(), description:f.description.trim(), price:Number(f.price), category:f.category, level:f.level, thumbnailUrl:f.thumbnailUrl.trim(), lessons:[] });
      onDone('Course created!'); onClose();
    } catch(e) { setErr(e.response?.data?.message || 'Failed'); } finally { setLoading(false); }
  };

  return (
    <Modal title="Add New Course" onClose={onClose} onSubmit={submit} loading={loading} submitLabel="Create Course">
      <Field label="Title *"><input className={inputCls} value={f.title} onChange={set('title')} placeholder="Course title"/></Field>
      <Field label="Description"><textarea className={`${inputCls} resize-none`} rows={3} value={f.description} onChange={set('description')}/></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Price (₹)"><input type="number" className={inputCls} value={f.price} onChange={set('price')} min="0"/></Field>
        <Field label="Level">
          <select className={selectCls} value={f.level} onChange={set('level')}>
            {['beginner','intermediate','advanced'].map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Category">
        <select className={selectCls} value={f.category} onChange={set('category')}>
          {['Web Development','Data Science','DevOps','Cloud','Career','Mobile','System Design'].map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Thumbnail URL"><input className={inputCls} value={f.thumbnailUrl} onChange={set('thumbnailUrl')} placeholder="https://..."/></Field>
      <ErrMsg msg={err}/>
    </Modal>
  );
}

/* ── Create Job Modal ────────────────────────────────────────────────────── */
function CreateJobModal({ onClose, onDone }) {
  const [f, setF] = useState({ title:'', companyName:'', description:'', type:'full-time', location:'Remote', remote:true, skills:'', salaryRange:'' });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const set = k => e => setF(p => ({...p, [k]: e.target.value}));
  const setCheck = k => e => setF(p => ({...p, [k]: e.target.checked}));

  const submit = async () => {
    if (!f.title.trim()) { setErr('Title is required'); return; }
    if (!f.companyName.trim()) { setErr('Company name is required'); return; }
    setLoading(true); setErr('');
    try {
      await api.post('/admin/jobs', { ...f, skills: f.skills.split(',').map(s=>s.trim()).filter(Boolean), remote: f.remote });
      onDone('Job created!'); onClose();
    } catch(e) { setErr(e.response?.data?.message || 'Failed'); } finally { setLoading(false); }
  };

  return (
    <Modal title="Add New Job" onClose={onClose} onSubmit={submit} loading={loading} submitLabel="Create Job">
      <Field label="Job Title *"><input className={inputCls} value={f.title} onChange={set('title')} placeholder="Senior React Developer"/></Field>
      <Field label="Company Name *"><input className={inputCls} value={f.companyName} onChange={set('companyName')} placeholder="Northwind Labs"/></Field>
      <Field label="Description"><textarea className={`${inputCls} resize-none`} rows={3} value={f.description} onChange={set('description')} placeholder="Job responsibilities..."/></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Job Type">
          <select className={selectCls} value={f.type} onChange={set('type')}>
            {['full-time','part-time','contract','internship'].map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Location"><input className={inputCls} value={f.location} onChange={set('location')} placeholder="Remote / Chennai"/></Field>
      </div>
      <Field label="Salary Range"><input className={inputCls} value={f.salaryRange} onChange={set('salaryRange')} placeholder="₹10L - ₹18L"/></Field>
      <Field label="Skills (comma separated)"><input className={inputCls} value={f.skills} onChange={set('skills')} placeholder="React, Node.js, MongoDB"/></Field>
      <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
        <input type="checkbox" checked={f.remote} onChange={setCheck('remote')} className="rounded"/> Remote job
      </label>
      <ErrMsg msg={err}/>
    </Modal>
  );
}

/* ── Create User Modal ───────────────────────────────────────────────────── */
function CreateUserModal({ onClose, onDone }) {
  const [f, setF] = useState({ name:'', email:'', password:'', role:'student' });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const set = k => e => setF(p => ({...p, [k]: e.target.value}));

  const submit = async () => {
    if (!f.name.trim() || !f.email.trim() || !f.password) { setErr('All fields required'); return; }
    if (f.password.length < 8) { setErr('Password must be at least 8 characters'); return; }
    setLoading(true); setErr('');
    try {
      await api.post('/admin/users', f);
      onDone('User created!'); onClose();
    } catch(e) { setErr(e.response?.data?.message || 'Failed'); } finally { setLoading(false); }
  };

  return (
    <Modal title="Add New User" onClose={onClose} onSubmit={submit} loading={loading} submitLabel="Create User">
      <Field label="Full Name *"><input className={inputCls} value={f.name} onChange={set('name')} placeholder="John Doe"/></Field>
      <Field label="Email *"><input type="email" className={inputCls} value={f.email} onChange={set('email')} placeholder="john@example.com"/></Field>
      <Field label="Password *"><input type="password" className={inputCls} value={f.password} onChange={set('password')} placeholder="Min 8 characters"/></Field>
      <Field label="Role">
        <select className={selectCls} value={f.role} onChange={set('role')}>
          {['student','trainer','recruiter','admin'].map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </Field>
      <ErrMsg msg={err}/>
    </Modal>
  );
}

/* ── Main Admin ──────────────────────────────────────────────────────────── */
export default function Admin({ module = 'dashboard' }) {
  const active = moduleConfig[module] || moduleConfig.dashboard;
  const Icon = active.icon;

  const [data, setData]           = useState(null);
  const [state, setState]         = useState({ loading: true, error: '' });
  const [modal, setModal]         = useState(null); // 'course' | 'job' | 'user'
  const [flash, setFlashMsg]      = useState('');

  const load = async () => {
    setState({ loading: true, error: '' });
    try {
      const { data: d } = await api.get(active.endpoint);
      const normalized = d?.data && Array.isArray(d.data) ? d.data : d;
      setData(normalized);
      setState({ loading: false, error: '' });
    } catch(err) {
      setState({ loading: false, error: err.response?.data?.message || 'Failed to load' });
    }
  };

  useEffect(() => { load(); }, [active.endpoint]);

  const showFlash = msg => { setFlashMsg(msg); setTimeout(() => setFlashMsg(''), 3000); };

  /* ── CRUD actions ── */
  const togglePublish = async (id, cur) => {
    try { await api.patch(`/admin/courses/${id}`, { published: !cur }); showFlash(cur ? 'Unpublished' : 'Published ✓'); load(); }
    catch { showFlash('Action failed'); }
  };

  const deleteItem = async (endpoint, id, label) => {
    if (!window.confirm(`Delete this ${label}? Cannot be undone.`)) return;
    try { await api.delete(`${endpoint}/${id}`); showFlash(`${label} deleted`); load(); }
    catch { showFlash('Delete failed'); }
  };

  const toggleUser = async (id, isActive) => {
    try { await api.patch(`/admin/users/${id}`, { isActive: !isActive }); showFlash(isActive ? 'User disabled' : 'User enabled'); load(); }
    catch { showFlash('Action failed'); }
  };

  const moderateJob = async (id, status) => {
    try { await api.patch(`/admin/jobs/${id}/moderate`, { status }); showFlash(`Job ${status}`); load(); }
    catch { showFlash('Action failed'); }
  };

  const updateApp = async (id, status) => {
    try { await api.patch(`/admin/applications/${id}`, { status }); showFlash(`Application ${status}`); load(); }
    catch { showFlash('Action failed'); }
  };

  const rawArr = Array.isArray(data) ? data : [];
  const records = useMemo(() => normalizeRecords(module, data), [module, data]);

  const canCreate = ['courses','jobs','users'].includes(module);

  return (
    <div className="space-y-6">
      {/* Flash */}
      {flash && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl border border-indigo-500/30 bg-indigo-500/15 px-5 py-3 text-sm font-semibold text-indigo-200 shadow-xl backdrop-blur">
          {flash}
        </div>
      )}

      {/* Modals */}
      {modal === 'course' && <CreateCourseModal onClose={() => setModal(null)} onDone={msg => { showFlash(msg); load(); }}/>}
      {modal === 'job'    && <CreateJobModal    onClose={() => setModal(null)} onDone={msg => { showFlash(msg); load(); }}/>}
      {modal === 'user'   && <CreateUserModal   onClose={() => setModal(null)} onDone={msg => { showFlash(msg); load(); }}/>}

      {/* Header */}
      <div className="rounded-xl border border-white/8 bg-[#0f0f14] p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">Admin command center</p>
        <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-black text-white">{active.title}</h1>
            <p className="mt-1 text-sm text-slate-400">Role-protected controls connected to live backend data.</p>
          </div>
          <div className="flex items-center gap-3">
            {canCreate && (
              <button
                onClick={() => setModal(module === 'courses' ? 'course' : module === 'jobs' ? 'job' : 'user')}
                className="flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-400"
              >
                <Plus size={15}/>
                {module === 'courses' ? 'Add Course' : module === 'jobs' ? 'Add Job' : 'Add User'}
              </button>
            )}
            <Icon className="text-indigo-400 shrink-0" size={34}/>
          </div>
        </div>
        <nav className="mt-5 flex flex-wrap gap-2">
          {adminLinks.map(([label, to]) => (
            <Link key={to} to={to} className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              (to === '/admin' && module === 'dashboard') || (to !== '/admin' && to.includes(module))
                ? 'border-indigo-400/40 bg-indigo-500/15 text-white'
                : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
            }`}>{label}</Link>
          ))}
        </nav>
      </div>

      {state.loading && (
        <div className="flex items-center gap-3 rounded-xl border border-white/8 bg-[#0f0f14] p-6 text-slate-300">
          <Loader2 size={18} className="animate-spin text-indigo-400"/> Loading...
        </div>
      )}
      {state.error && <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">{state.error}</div>}

      {/* Dashboard/Analytics */}
      {!state.loading && !state.error && ['dashboard','analytics'].includes(module) && <AdminMetrics analytics={data}/>}

      {/* Users */}
      {!state.loading && !state.error && module === 'users' && (
        <Table title="Users" count={rawArr.length}>
          {rawArr.map(u => (
            <Row key={u._id}
              left={<><Avatar name={u.name}/><div><p className="text-sm font-semibold text-white">{u.name}</p><p className="text-xs text-slate-400">{u.email}</p></div></>}
              right={<>
                {badgeEl(u.role, statusColor(u.role))}
                {badgeEl(u.isActive !== false ? 'Active' : 'Disabled', u.isActive !== false ? 'green' : 'red')}
                <Btn color="amber" onClick={() => toggleUser(u._id, u.isActive !== false)}
                  icon={u.isActive !== false ? <XCircle size={12}/> : <CheckCircle2 size={12}/>}>
                  {u.isActive !== false ? 'Disable' : 'Enable'}
                </Btn>
                <Btn color="red" onClick={() => deleteItem('/admin/users', u._id, 'user')} icon={<Trash2 size={12}/>}>Delete</Btn>
              </>}
            />
          ))}
        </Table>
      )}

      {/* Courses */}
      {!state.loading && !state.error && module === 'courses' && (
        <Table title="Courses" count={rawArr.length}>
          {rawArr.map(c => (
            <Row key={c._id}
              left={<div><p className="text-sm font-semibold text-white">{c.title}</p><p className="text-xs text-slate-400">{c.trainer?.name || '—'} · ₹{c.price ?? 0}</p></div>}
              right={<>
                {badgeEl(c.published ? 'Published' : 'Draft', c.published ? 'green' : 'slate')}
                <Btn color="indigo" onClick={() => togglePublish(c._id, c.published)}
                  icon={c.published ? <EyeOff size={12}/> : <Eye size={12}/>}>
                  {c.published ? 'Unpublish' : 'Publish'}
                </Btn>
                <Btn color="red" onClick={() => deleteItem('/admin/courses', c._id, 'course')} icon={<Trash2 size={12}/>}>Delete</Btn>
              </>}
            />
          ))}
        </Table>
      )}

      {/* Jobs */}
      {!state.loading && !state.error && module === 'jobs' && (
        <Table title="Jobs" count={rawArr.length}>
          {rawArr.map(j => (
            <Row key={j._id}
              left={<div><p className="text-sm font-semibold text-white">{j.title}</p><p className="text-xs text-slate-400">{j.companyName || j.recruiter?.company?.name || '—'} · {j.location || 'Remote'}</p></div>}
              right={<>
                {badgeEl(j.status || 'pending', statusColor(j.status))}
                {j.status !== 'approved'  && <Btn color="green"  onClick={() => moderateJob(j._id,'approved')}  icon={<CheckCircle2 size={12}/>}>Approve</Btn>}
                {j.status !== 'rejected'  && <Btn color="red"    onClick={() => moderateJob(j._id,'rejected')}  icon={<XCircle size={12}/>}>Reject</Btn>}
                <Btn color="red" onClick={() => deleteItem('/admin/jobs', j._id, 'job')} icon={<Trash2 size={12}/>}>Delete</Btn>
              </>}
            />
          ))}
        </Table>
      )}

      {/* Applications */}
      {!state.loading && !state.error && module === 'applications' && (
        <Table title="Applications" count={rawArr.length}>
          {rawArr.map(a => (
            <Row key={a._id}
              left={<div><p className="text-sm font-semibold text-white">{a.job?.title || 'Application'}</p><p className="text-xs text-slate-400">{a.student?.email || '—'} · {a.student?.name || ''}</p></div>}
              right={<>
                {badgeEl(a.status || 'pending', statusColor(a.status))}
                {a.status === 'applied' && <>
                  <Btn color="indigo" onClick={() => updateApp(a._id,'reviewed')}   icon={<Eye size={12}/>}>Review</Btn>
                  <Btn color="green"  onClick={() => updateApp(a._id,'shortlisted')} icon={<CheckCircle2 size={12}/>}>Shortlist</Btn>
                </>}
                {a.status === 'shortlisted' && <Btn color="green" onClick={() => updateApp(a._id,'hired')} icon={<CheckCircle2 size={12}/>}>Hire</Btn>}
                <Btn color="red" onClick={() => deleteItem('/admin/applications', a._id, 'application')} icon={<Trash2 size={12}/>}>Delete</Btn>
              </>}
            />
          ))}
        </Table>
      )}

      {/* Certificates */}
      {!state.loading && !state.error && module === 'certificates' && (
        <Table title="Certificates" count={rawArr.length}>
          {rawArr.map(c => (
            <Row key={c._id}
              left={<div><p className="text-sm font-semibold text-white">{c.course?.title || 'Certificate'}</p><p className="text-xs text-slate-400">{c.user?.email || c.user?.name || '—'} · {c.certificateId}</p></div>}
              right={<>
                {badgeEl('Issued', 'green')}
                <Btn color="red" onClick={() => deleteItem('/admin/certificates', c._id, 'certificate')} icon={<Trash2 size={12}/>}>Revoke</Btn>
              </>}
            />
          ))}
        </Table>
      )}

      {/* Billing */}
      {!state.loading && !state.error && module === 'billing' && (
        <>
          <Table title="Payments" count={(data?.payments||[]).length}>
            {(data?.payments||[]).map(p => (
              <Row key={p._id}
                left={<div><p className="text-sm font-semibold text-white">{p.user?.name || 'Payment'}</p><p className="text-xs text-slate-400">{p.course?.title || '—'}</p></div>}
                right={<><p className="text-sm font-bold text-white">₹{((p.amount||0)/100).toFixed(0)}</p>{badgeEl(p.status, statusColor(p.status))}</>}
              />
            ))}
          </Table>
          <Table title="Subscriptions" count={(data?.subscriptions||[]).length}>
            {(data?.subscriptions||[]).map(s => (
              <Row key={s._id}
                left={<div><p className="text-sm font-semibold text-white">{s.user?.email || 'Subscription'}</p><p className="text-xs text-slate-400">Plan: {s.plan}</p></div>}
                right={badgeEl(s.status, statusColor(s.status))}
              />
            ))}
          </Table>
        </>
      )}

      {/* Settings */}
      {!state.loading && !state.error && module === 'settings' && (
        <Table title="Settings" count={Object.keys(data||{}).length}>
          {Object.entries(data||{}).map(([k,v]) => (
            <Row key={k}
              left={<div><p className="text-sm font-semibold text-white">{k}</p><p className="text-xs text-slate-400">{String(v)}</p></div>}
              right={badgeEl('setting', 'slate')}
            />
          ))}
        </Table>
      )}
    </div>
  );
}

/* ── Shared sub-components ───────────────────────────────────────────────── */
function Avatar({ name }) {
  return (
    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-indigo-500/20 text-sm font-bold text-indigo-300">
      {name?.[0]?.toUpperCase() || 'U'}
    </div>
  );
}

function Table({ title, count, children }) {
  return (
    <div className="rounded-xl border border-white/8 bg-[#0f0f14] overflow-hidden">
      <div className="px-6 py-4 border-b border-white/8 flex items-center justify-between">
        <h2 className="font-bold text-white">{title} <span className="text-slate-500 text-sm font-normal">({count})</span></h2>
      </div>
      <div className="divide-y divide-white/5">
        {count === 0
          ? <p className="px-6 py-8 text-sm text-slate-500">No records found.</p>
          : children}
      </div>
    </div>
  );
}

function Row({ left, right }) {
  return (
    <div className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3 min-w-0">{left}</div>
      <div className="flex flex-wrap items-center gap-2 shrink-0">{right}</div>
    </div>
  );
}

function Btn({ color, onClick, icon, children }) {
  const map = {
    indigo: 'border-indigo-500/20 text-indigo-300 hover:bg-indigo-500/10',
    green:  'border-emerald-500/20 text-emerald-300 hover:bg-emerald-500/10',
    amber:  'border-amber-500/20 text-amber-300 hover:bg-amber-500/10',
    red:    'border-red-500/20 text-red-300 hover:bg-red-500/10',
  };
  return (
    <button onClick={onClick} className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${map[color]||map.indigo}`}>
      {icon}{children}
    </button>
  );
}

/* ── Dashboard Metrics ───────────────────────────────────────────────────── */
function AdminMetrics({ analytics }) {
  const metrics = [
    { label:'Total Users',   value: analytics?.users,        color:'text-indigo-400' },
    { label:'Total Courses', value: analytics?.courses,      color:'text-emerald-400' },
    { label:'Jobs Posted',   value: analytics?.jobs,         color:'text-amber-400' },
    { label:'Applications',  value: analytics?.applications, color:'text-blue-400' },
    { label:'Revenue (₹)',   value:`₹${((analytics?.revenue||0)/100).toLocaleString()}`, color:'text-emerald-300' },
    { label:'Alerts',        value: analytics?.unreadNotifications, color:'text-red-400' },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {metrics.map(({ label, value, color }) => (
        <div key={label} className="rounded-xl border border-white/8 bg-[#0f0f14] p-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">{label}</p>
          <p className={`mt-2 text-4xl font-black ${color}`}>{value ?? 0}</p>
        </div>
      ))}
    </div>
  );
}

function normalizeRecords(module, data) {
  if (!data) return [];
  const arr = Array.isArray(data) ? data : [];
  return arr.map(item => ({ id: item._id, title: item.title || item.name || item._id, detail: '', meta: '' }));
}

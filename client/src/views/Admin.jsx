import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  BarChart3,
  BookCheck,
  BriefcaseBusiness,
  CreditCard,
  Settings,
  ShieldAlert,
  Users
} from 'lucide-react';
import { api } from '../services/api';

const moduleConfig = {
  dashboard: { title: 'Admin Dashboard', endpoint: '/admin/analytics', icon: ShieldAlert },
  analytics: { title: 'Revenue Analytics', endpoint: '/admin/analytics', icon: BarChart3 },
  users: { title: 'User Management', endpoint: '/admin/users', icon: Users },
  courses: { title: 'Course Management', endpoint: '/admin/courses', icon: BookCheck },
  jobs: { title: 'Job Management', endpoint: '/admin/jobs', icon: BriefcaseBusiness },
  applications: { title: 'Applications Management', endpoint: '/admin/applications', icon: ShieldAlert },
  certificates: { title: 'Certificates Management', endpoint: '/admin/certificates', icon: BadgeCheck },
  billing: { title: 'Billing Management', endpoint: '/admin/billing', icon: CreditCard },
  settings: { title: 'Platform Settings', endpoint: '/admin/settings', icon: Settings }
};

const adminLinks = [
  ['Dashboard', '/admin/dashboard'],
  ['Users', '/admin/users'],
  ['Courses', '/admin/courses'],
  ['Jobs', '/admin/jobs'],
  ['Applications', '/admin/applications'],
  ['Certificates', '/admin/certificates'],
  ['Billing', '/admin/billing'],
  ['Analytics', '/admin/analytics'],
  ['Settings', '/admin/settings']
];

export default function Admin({ module = 'dashboard' }) {
  const active = moduleConfig[module] || moduleConfig.dashboard;
  const Icon = active.icon;
  const [data, setData] = useState(null);
  const [state, setState] = useState({ loading: true, error: '' });

  useEffect(() => {
    let cancelled = false;

    async function loadAdminModule() {
      setState({ loading: true, error: '' });
      try {
        const { data: response } = await api.get(active.endpoint);
        if (!cancelled) setData(response);
      } catch (error) {
        if (!cancelled) {
          setState({
            loading: false,
            error: error.response?.data?.message || 'Unable to load admin module'
          });
        }
        return;
      }

      if (!cancelled) setState({ loading: false, error: '' });
    }

    loadAdminModule();
    return () => {
      cancelled = true;
    };
  }, [active.endpoint]);

  const records = useMemo(() => normalizeRecords(module, data), [module, data]);

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-lg p-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">
          Admin command center
        </p>
        <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-4xl font-black text-white">{active.title}</h1>
            <p className="mt-3 max-w-2xl text-slate-400">
              Operate SkillSphere with confidence using role-protected controls
              connected to live backend data.
            </p>
          </div>
          <Icon className="text-blue-300" size={42} />
        </div>
        <nav className="mt-6 flex flex-wrap gap-2">
          {adminLinks.map(([label, to]) => (
            <Link
              key={to}
              className={`rounded-md border px-3 py-2 text-sm ${
                to.endsWith(module)
                  ? 'border-blue-400/50 bg-blue-500/15 text-white'
                  : 'border-white/10 bg-white/6 text-slate-300'
              }`}
              to={to}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>

      {state.loading ? (
        <div className="glass-panel rounded-lg p-6 text-slate-300">
          Loading {active.title.toLowerCase()}...
        </div>
      ) : null}
      {state.error ? (
        <div className="glass-panel rounded-lg p-6 text-red-100">{state.error}</div>
      ) : null}

      {!state.loading && !state.error && module === 'dashboard' ? (
        <AdminMetrics analytics={data} />
      ) : null}

      {!state.loading && !state.error && module === 'analytics' ? (
        <AdminMetrics analytics={data} />
      ) : null}

      {!state.loading && !state.error && module !== 'dashboard' && module !== 'analytics' ? (
        <DataTable title={active.title} rows={records} />
      ) : null}
    </div>
  );
}

function AdminMetrics({ analytics }) {
  const metrics = [
    ['Users', analytics?.users],
    ['Courses', analytics?.courses],
    ['Jobs', analytics?.jobs],
    ['Applications', analytics?.applications],
    ['Revenue', `INR ${((analytics?.revenue || 0) / 100).toFixed(0)}`],
    ['Unread Alerts', analytics?.unreadNotifications]
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
      {metrics.map(([label, value]) => (
        <div key={label} className="glass-panel rounded-lg p-5">
          <p className="text-sm text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-black text-white">{value ?? 0}</p>
        </div>
      ))}
    </div>
  );
}

function normalizeRecords(module, data) {
  if (!data) return [];
  if (Array.isArray(data)) return data.map((item) => recordFor(module, item));
  if (module === 'billing') {
    return [
      ...(data.payments || []).map((payment) => recordFor('payments', payment)),
      ...(data.subscriptions || []).map((subscription) => recordFor('subscriptions', subscription))
    ];
  }
  if (module === 'settings') {
    return Object.entries(data).map(([key, value]) => ({
      id: key,
      title: key,
      detail: String(value),
      meta: 'Platform setting'
    }));
  }
  return [];
}

function recordFor(module, item) {
  const id = item._id || item.id || item.certificateId || item.razorpayOrderId;

  if (module === 'users') {
    return {
      id,
      title: item.name,
      detail: item.email,
      meta: `${item.role} - ${item.isActive ? 'active' : 'disabled'}`
    };
  }

  if (module === 'courses') {
    return {
      id,
      title: item.title,
      detail: item.trainer?.name || 'Trainer not assigned',
      meta: item.published ? 'Published' : 'Draft'
    };
  }

  if (module === 'jobs') {
    return {
      id,
      title: item.title,
      detail: item.companyName || item.recruiter?.company?.name || 'Company',
      meta: item.status
    };
  }

  if (module === 'applications') {
    return {
      id,
      title: item.job?.title || 'Application',
      detail: item.student?.email || 'Student',
      meta: item.status
    };
  }

  if (module === 'certificates') {
    return {
      id,
      title: item.course?.title || 'Certificate',
      detail: item.user?.email || item.user?.name || 'Learner',
      meta: item.certificateId
    };
  }

  if (module === 'payments') {
    return {
      id,
      title: item.user?.name || 'Payment',
      detail: `INR ${((item.amount || 0) / 100).toFixed(0)}`,
      meta: item.status
    };
  }

  if (module === 'subscriptions') {
    return {
      id,
      title: item.user?.email || 'Subscription',
      detail: item.plan,
      meta: item.status
    };
  }

  return {
    id,
    title: item.title || item.name || id,
    detail: item.description || item.email || 'Record',
    meta: item.status || item.role || ''
  };
}

function DataTable({ title, rows }) {
  return (
    <div className="glass-panel rounded-lg p-6">
      <h2 className="text-2xl font-bold text-white">{title}</h2>
      <div className="mt-4 space-y-3">
        {rows.length ? (
          rows.map((row) => (
            <div
              key={row.id}
              className="rounded-md border border-white/10 bg-white/6 p-4 text-sm text-slate-300"
            >
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-semibold text-white">{row.title}</p>
                  <p className="mt-1 text-slate-400">{row.detail}</p>
                </div>
                {row.meta ? <span className="text-blue-200">{row.meta}</span> : null}
              </div>
            </div>
          ))
        ) : (
          <p className="text-slate-400">No records available.</p>
        )}
      </div>
    </div>
  );
}

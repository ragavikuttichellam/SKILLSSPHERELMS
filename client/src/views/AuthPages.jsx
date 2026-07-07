import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Gift, Loader2 } from 'lucide-react';
import { login, register } from '../store/slices/authSlice';
import { api } from '../services/api';

/* ─── shared layout wrapper ─────────────────────────────────────────────── */
function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-[#06070f] text-white flex">
      {/* Left panel — tagline */}
      <div className="hidden lg:flex lg:w-[45%] flex-col justify-center px-16 relative overflow-hidden">
        {/* ambient glow */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_30%_50%,rgba(99,102,241,0.13),transparent)]" />

        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-2 mb-14">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-indigo-500 text-sm font-black text-white">S</span>
            <span className="text-lg font-bold tracking-wide">SkillSphere</span>
          </Link>

          <h1 className="text-5xl font-black leading-[1.05] tracking-tight text-white">
            Learn, build,
            <br />
            <span className="text-indigo-400">get hired.</span>
          </h1>

          <p className="mt-5 text-base leading-7 text-slate-400 max-w-sm">
            Join SkillSphere — the AI-powered learning &amp; job platform
            trusted by thousands of students worldwide.
          </p>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex flex-1 flex-col justify-center items-center px-5 py-12 lg:px-16">
        {/* Mobile logo */}
        <Link to="/" className="inline-flex items-center gap-2 mb-10 lg:hidden">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-indigo-500 text-sm font-black text-white">S</span>
          <span className="font-bold tracking-wide">SkillSphere</span>
        </Link>

        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
          <div className="mt-7">{children}</div>
        </motion.div>
      </div>
    </div>
  );
}

/* ─── shared field component ─────────────────────────────────────────────── */
function Field({ label, badge, children }) {
  return (
    <div>
      <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
        {badge && <span className="text-indigo-400">{badge}</span>}
        {label}
      </label>
      {children}
    </div>
  );
}

const inputCls =
  'w-full rounded-md border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder-slate-600 outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40';

const selectCls =
  'w-full rounded-md border border-white/10 bg-[#0d0e1a] px-3 py-2.5 text-sm text-white outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/40 cursor-pointer';

/* ─── Register ───────────────────────────────────────────────────────────── */
export function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((s) => s.auth);

  const [form, setForm] = useState({
    role: 'student',
    name: '',
    email: '',
    password: '',
    referralCode: '',
  });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.email.trim() || !form.password) {
      setError('Please fill in all required fields.');
      return;
    }
    try {
      await dispatch(
        register({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          role: form.role,
          ...(form.referralCode.trim() && { referralCode: form.referralCode.trim() }),
        })
      ).unwrap();
      navigate('/dashboard');
    } catch (err) {
      // `err` may be a string (rejectWithValue) or an Error object.
      setError(err?.message || err || 'Registration failed. Please try again.');
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join 12,000+ learners building real-world skills"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Role */}
        <Field label="I am a">
          <select className={selectCls} value={form.role} onChange={set('role')}>
            <option value="student">Student</option>
            <option value="trainer">Trainer</option>
            <option value="recruiter">Recruiter</option>
          </select>
        </Field>

        {/* Full name */}
        <Field label="Full name">
          <input
            type="text"
            className={inputCls}
            autoComplete="name"
            value={form.name}
            onChange={set('name')}
          />
        </Field>

        {/* Email */}
        <Field label="Email">
          <input
            type="email"
            className={inputCls}
            autoComplete="email"
            value={form.email}
            onChange={set('email')}
          />
        </Field>

        {/* Password */}
        <Field label="Password">
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              className={`${inputCls} pr-10`}
              autoComplete="new-password"
              value={form.password}
              onChange={set('password')}
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition"
              tabIndex={-1}
            >
              {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </Field>

        {/* Referral code */}
        <Field label="Referral code" badge={<Gift size={12} />}>
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-600 mr-0.5">
              (optional)
            </span>
          </div>
          <input
            type="text"
            className={inputCls}
            placeholder="e.g. AB12CD34"
            value={form.referralCode}
            onChange={set('referralCode')}
          />
        </Field>

        {/* Error */}
        {error && (
          <p className="rounded-md border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-md bg-indigo-500 py-3 text-sm font-bold text-white transition hover:bg-indigo-400 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading && <Loader2 size={15} className="animate-spin" />}
          Create account
        </button>

        <p className="text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">
            Log in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}

/* ─── Login ──────────────────────────────────────────────────────────────── */
export function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((s) => s.auth);

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const result = await dispatch(
        login({ email: form.email.trim().toLowerCase(), password: form.password })
      ).unwrap();
      navigate(result?.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err?.message || 'Invalid email or password.');
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue your learning journey"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Email">
          <input
            type="email"
            className={inputCls}
            autoComplete="email"
            value={form.email}
            onChange={set('email')}
          />
        </Field>

        <Field label="Password">
          <div className="relative">
            <input
              type={showPw ? 'text' : 'password'}
              className={`${inputCls} pr-10`}
              autoComplete="current-password"
              value={form.password}
              onChange={set('password')}
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition"
              tabIndex={-1}
            >
              {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </Field>

        {error && (
          <p className="rounded-md border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-indigo-500 py-3 text-sm font-bold text-white transition hover:bg-indigo-400 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading && <Loader2 size={15} className="animate-spin" />}
          Log in
        </button>

        <div className="mt-2 flex items-center justify-between text-sm">
          <Link
            to="/forgot-password"
            className="text-slate-500 transition hover:text-indigo-400"
          >
            Forgot password?
          </Link>
          <Link
            to="/register"
            className="font-bold text-indigo-400 transition hover:text-white"
          >
            Create account
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}

/* ─── Forgot password ────────────────────────────────────────────────────── */
export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState({ loading: false, message: '', token: '', error: '' });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setState({ loading: true, message: '', token: '', error: '' });
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setState({ loading: false, message: data.message, token: data.resetToken || '', error: '' });
      setEmail('');
    } catch (err) {
      setState({
        loading: false,
        message: '',
        token: '',
        error: err.response?.data?.message || 'Unable to generate reset link.',
      });
    }
  };

  return (
    <AuthLayout
      title="Reset access"
      subtitle="Generate a secure reset token and return to your learning workspace."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {state.message && (
          <div className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
            {state.message}
          </div>
        )}
        {state.token && (
          <div className="rounded-md border border-indigo-500/20 bg-indigo-500/10 p-3 font-mono text-xs text-indigo-200 break-all">
            Dev reset token: {state.token}
          </div>
        )}
        {state.error && (
          <div className="rounded-md border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300">
            {state.error}
          </div>
        )}

        <Field label="Email">
          <input
            type="email"
            className={inputCls}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>

        <button
          type="submit"
          disabled={state.loading}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-indigo-500 py-3 text-sm font-bold text-white transition hover:bg-indigo-400 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {state.loading && <Loader2 size={15} className="animate-spin" />}
          Send reset link
        </button>

        <p className="text-center text-sm text-slate-500">
          Remembered it?{' '}
          <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">
            Back to log in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}

/* ─── default export kept for router backwards-compat ───────────────────── */
export default function AuthPages({ page }) {
  if (page === 'login') return <Login />;
  if (page === 'forgot') return <ForgotPassword />;
  return <Register />;
}

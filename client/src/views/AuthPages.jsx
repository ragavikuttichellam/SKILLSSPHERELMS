import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login, register, roleHomePath } from '../store/slices/authSlice';
import { api } from '../services/api';

// ─── Auth Pages (Login + Register) ───────────────────────────────────────────

export function AuthPages({ page }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const refCode = searchParams.get('ref') || '';

  const { status, error } = useSelector((s) => s.auth);
  const loading = status === 'loading';

  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'student'
  });

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (page === 'login') {
      const result = await dispatch(login({ email: form.email, password: form.password }));
      if (login.fulfilled.match(result)) navigate(roleHomePath(result.payload), { replace: true });
    } else {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
      };
      if (refCode) payload.referralCode = refCode;
      const result = await dispatch(register(payload));
      if (register.fulfilled.match(result)) navigate(roleHomePath(result.payload), { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-night text-slate-100 flex items-center justify-center px-4">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(124,58,237,0.35),transparent_30%),radial-gradient(circle_at_top_right,rgba(37,99,235,0.3),transparent_28%),linear-gradient(135deg,#050816,#0f172a_48%,#111827)]" />

      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <Link to="/" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 text-lg font-black text-white">
              S
            </span>
            <span className="text-xl font-bold">SkillSphere</span>
          </Link>
          <p className="text-sm text-slate-400">
            {page === 'login' ? 'Welcome back' : 'Create your account'}
          </p>
        </div>

        {/* Referral badge */}
        {page === 'register' && refCode && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-3">
            <span className="text-lg">🎁</span>
            <div>
              <p className="text-sm font-semibold text-violet-200">You were referred!</p>
              <p className="text-xs text-slate-400">
                Referral code{' '}
                <span className="font-mono font-semibold text-white">{refCode}</span>{' '}
                will be applied automatically.
              </p>
            </div>
          </div>
        )}

        {/* Card */}
        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-8 backdrop-blur-xl">
          <h1 className="mb-6 text-2xl font-black text-white">
            {page === 'login' ? 'Sign in' : 'Get started'}
          </h1>

          {error && (
            <div className="mb-5 rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {page === 'register' && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-400">Full name</label>
                <input
                  className="w-full rounded-xl border border-white/10 bg-white/6 px-4 py-3 text-white outline-none placeholder:text-slate-600 focus:border-violet-500/50"
                  onChange={set('name')}
                  placeholder="Your name"
                  required
                  type="text"
                  value={form.name}
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">Email address</label>
              <input
                className="w-full rounded-xl border border-white/10 bg-white/6 px-4 py-3 text-white outline-none placeholder:text-slate-600 focus:border-violet-500/50"
                onChange={set('email')}
                placeholder="you@email.com"
                required
                type="email"
                value={form.email}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">Password</label>
              <input
                className="w-full rounded-xl border border-white/10 bg-white/6 px-4 py-3 text-white outline-none placeholder:text-slate-600 focus:border-violet-500/50"
                minLength={8}
                onChange={set('password')}
                placeholder={page === 'register' ? 'Min. 8 characters' : 'Your password'}
                required
                type="password"
                value={form.password}
              />
            </div>

            {page === 'register' && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-400">I am joining as</label>
                <select
                  className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none focus:border-violet-500/50"
                  onChange={set('role')}
                  value={form.role}
                >
                  <option value="student">Student / Job seeker</option>
                  <option value="trainer">Instructor / Trainer</option>
                  <option value="recruiter">Recruiter</option>
                </select>
              </div>
            )}

            {/* Referral code — read-only visual confirmation */}
            {page === 'register' && refCode && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-400">Referral code</label>
                <input
                  className="w-full rounded-xl border border-violet-500/30 bg-violet-500/8 px-4 py-3 font-mono text-sm text-violet-200 outline-none"
                  readOnly
                  value={refCode}
                />
              </div>
            )}

            <button
              className="mt-2 w-full rounded-xl bg-gradient-to-r from-violet-500 to-blue-500 py-3 font-semibold text-white disabled:opacity-60"
              disabled={loading}
              type="submit"
            >
              {loading
                ? page === 'login' ? 'Signing in...' : 'Creating account...'
                : page === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>

          {/* Forgot password link — login page only */}
          {page === 'login' && (
            <div className="mt-4 text-center">
              <Link
                to="/forgot-password"
                className="text-xs text-slate-500 hover:text-slate-300 transition"
              >
                Forgot your password?
              </Link>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-slate-500">
            {page === 'login' ? (
              <>
                Don't have an account?{' '}
                <Link to="/register" className="font-semibold text-violet-300 hover:text-violet-200">
                  Sign up
                </Link>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-violet-300 hover:text-violet-200">
                  Sign in
                </Link>
              </>
            )}
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-slate-600">
          By continuing you agree to our{' '}
          <a href="#" className="text-slate-500 hover:text-slate-300">Terms</a>{' '}
          and{' '}
          <a href="#" className="text-slate-500 hover:text-slate-300">Privacy Policy</a>.
        </p>
      </div>
    </div>
  );
}

// ─── Forgot Password ──────────────────────────────────────────────────────────

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState({ loading: false, message: '', error: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setState({ loading: true, message: '', error: '' });
    try {
      await api.post('/auth/forgot-password', { email });
      setState({
        loading: false,
        message: 'If that email is registered, a reset link has been sent.',
        error: '',
      });
      setEmail('');
    } catch (err) {
      setState({
        loading: false,
        message: '',
        error: err.response?.data?.message || 'Unable to send reset email. Please try again.',
      });
    }
  };

  return (
    <div className="min-h-screen bg-night text-slate-100 flex items-center justify-center px-4">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(124,58,237,0.35),transparent_30%),radial-gradient(circle_at_top_right,rgba(37,99,235,0.3),transparent_28%),linear-gradient(135deg,#050816,#0f172a_48%,#111827)]" />

      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <Link to="/" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 text-lg font-black text-white">
              S
            </span>
            <span className="text-xl font-bold">SkillSphere</span>
          </Link>
          <p className="text-sm text-slate-400">Reset your password</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-8 backdrop-blur-xl">
          <h1 className="mb-2 text-2xl font-black text-white">Forgot password</h1>
          <p className="mb-6 text-sm text-slate-400">
            Enter your registered email and we'll send you a reset link.
          </p>

          {state.message && (
            <div className="mb-5 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
              {state.message}
            </div>
          )}
          {state.error && (
            <div className="mb-5 rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {state.error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-400">Email address</label>
              <input
                className="w-full rounded-xl border border-white/10 bg-white/6 px-4 py-3 text-white outline-none placeholder:text-slate-600 focus:border-violet-500/50"
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                required
                type="email"
                value={email}
              />
            </div>
            <button
              className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-blue-500 py-3 font-semibold text-white disabled:opacity-60"
              disabled={state.loading || !!state.message}
              type="submit"
            >
              {state.loading ? 'Sending...' : 'Send reset link'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Remembered it?{' '}
            <Link to="/login" className="font-semibold text-violet-300 hover:text-violet-200">
              Sign in
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-slate-600">
          By continuing you agree to our{' '}
          <a href="#" className="text-slate-500 hover:text-slate-300">Terms</a>{' '}
          and{' '}
          <a href="#" className="text-slate-500 hover:text-slate-300">Privacy Policy</a>.
        </p>
      </div>
    </div>
  );
}
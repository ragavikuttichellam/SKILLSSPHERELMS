import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login, register } from '../store/slices/authSlice';

const initialForm = {
  name: '',
  email: '',
  password: ''
};

function AuthCard({ mode }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, status, error } = useSelector((state) => state.auth);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const isRegister = mode === 'register';
  const isSubmitting = status === 'loading';
  const redirectTo = location.state?.from || '/dashboard';

  useEffect(() => {
    setForm(initialForm);
    setMessage('');
  }, [mode]);

  if ((mode === 'login' || mode === 'register') && isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');

    const payload = isRegister
      ? { name: form.name.trim(), email: form.email.trim(), password: form.password }
      : { email: form.email.trim(), password: form.password };

    try {
      await dispatch(isRegister ? register(payload) : login(payload)).unwrap();
      navigate(redirectTo, { replace: true });
    } catch (submitError) {
      setMessage(submitError || (isRegister ? 'Registration failed' : 'Login failed'));
    }
  };

  if (mode === 'forgot' || mode === 'reset') {
    return <StaticAuthCard mode={mode} />;
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md items-center">
      <form className="glass-panel lift-card w-full rounded-lg p-6" onSubmit={handleSubmit}>
        <h1 className="text-3xl font-black text-white">{isRegister ? 'Create account' : 'Welcome back'}</h1>
        <p className="mt-2 text-sm text-slate-400">{isRegister ? 'Create your SkillSphere learner workspace.' : 'Sign in to continue to your workspace.'}</p>

        {(message || error) ? (
          <div className="mt-5 rounded-md border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-100" role="alert">
            {message || error}
          </div>
        ) : null}

        {isRegister ? (
          <input
            className="mt-6 w-full rounded-md border border-white/10 bg-white/8 px-3 py-3 text-black"
            name="name"
            onChange={updateField}
            placeholder="Full name"
            required
            value={form.name}
          />
        ) : null}
        <input
          className={`${isRegister ? 'mt-3' : 'mt-6'} w-full rounded-md border border-white/10 bg-white/8 px-3 py-3 text-black`}
          name="email"
          onChange={updateField}
          placeholder="Email"
          required
          type="email"
          value={form.email}
        />
        <input
          className="mt-3 w-full rounded-md border border-white/10 bg-white/8 px-3 py-3 text-black"
          minLength={8}
          name="password"
          onChange={updateField}
          placeholder="Password"
          required
          type="password"
          value={form.password}
        />
        <button
          className="mt-5 w-full rounded-md bg-gradient-to-r from-violet-500 to-blue-500 px-4 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? 'Please wait...' : isRegister ? 'Register' : 'Login'}
        </button>
        <div className="mt-4 flex justify-between text-sm text-slate-400">
          <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Have an account?' : 'Create account'}</Link>
          {!isRegister ? <Link to="/forgot-password">Forgot password?</Link> : null}
        </div>
      </form>
    </div>
  );
}

function StaticAuthCard({ mode }) {
  const isReset = mode === 'reset';

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md items-center">
      <form className="glass-panel lift-card w-full rounded-lg p-6">
        <h1 className="text-3xl font-black text-white">{isReset ? 'Reset password' : 'Recover account'}</h1>
        <p className="mt-2 text-sm text-slate-400">{isReset ? 'Password reset provider integration is ready on the API.' : 'Enter your email to start account recovery.'}</p>
        <input className="mt-6 w-full rounded-md border border-white/10 bg-white/8 px-3 py-3 text-black" placeholder={isReset ? 'Reset token' : 'Email'} type={isReset ? 'text' : 'email'} />
        {isReset ? <input className="mt-3 w-full rounded-md border border-white/10 bg-white/8 px-3 py-3 text-black" placeholder="New password" type="password" /> : null}
        <button className="mt-5 w-full rounded-md bg-gradient-to-r from-violet-500 to-blue-500 px-4 py-3 font-semibold text-white" type="button">{isReset ? 'Reset password' : 'Send reset link'}</button>
        <Link className="mt-4 block text-sm text-slate-400" to="/login">Back to login</Link>
      </form>
    </div>
  );
}

export function Login() { return <AuthCard mode="login" />; }
export function Register() { return <AuthCard mode="register" />; }
export function ForgotPassword() { return <AuthCard mode="forgot" />; }
export function ResetPassword() { return <AuthCard mode="reset" />; }

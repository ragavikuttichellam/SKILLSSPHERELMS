import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  Bell,
  BookOpen,
  BriefcaseBusiness,
  ChevronDown,
  Code2,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserRound,
  Users,
  X
} from 'lucide-react';
import { logoutUser } from '../store/slices/authSlice';

const nav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/courses', label: 'Courses', icon: BookOpen },
  { to: '/coding', label: 'Coding', icon: Code2 },
  { to: '/jobs', label: 'Jobs', icon: BriefcaseBusiness },
  { to: '/forum', label: 'Forum', icon: MessageSquare },
  { to: '/ai', label: 'AI Studio', icon: Sparkles },
  { to: '/badges', label: 'Badges', icon: Trophy },
  { to: '/refer', label: 'Referrals', icon: Users },
  { to: '/chat', label: 'Chat', icon: MessageCircle },
  { to: '/admin', label: 'Admin', icon: ShieldCheck, adminOnly: true }
];

function NavItems({ user, collapsed = false, onNavigate }) {
  return nav
    .filter((item) => !item.adminOnly || user?.role === 'admin')
    .map(({ to, label, icon: Icon }) => (
      <NavLink
        key={to}
        to={to}
        onClick={onNavigate}
        title={collapsed ? label : undefined}
        className={({ isActive }) =>
          `group flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition ${
            isActive
              ? 'bg-violet-500/18 text-white shadow-[inset_0_0_0_1px_rgba(168,85,247,0.28)]'
              : 'text-slate-400 hover:bg-white/7 hover:text-white'
          } ${collapsed ? 'justify-center' : ''}`
        }
      >
        <Icon size={18} className="shrink-0" />
        {!collapsed && <span>{label}</span>}
      </NavLink>
    ));
}

export default function PageShell() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    function handleClick(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) setProfileOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  const initial = user?.name?.[0]?.toUpperCase() || 'U';

  return (
    <div className="premium-page min-h-screen bg-[#050505] text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050505]/78 backdrop-blur-2xl">
        <div className="flex h-16 items-center gap-4 px-4 lg:px-6">
          <button
            className="hidden rounded-lg border border-white/10 p-2 text-slate-400 transition hover:bg-white/8 hover:text-white lg:block"
            onClick={() => setCollapsed((value) => !value)}
            type="button"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>

          <Link to="/dashboard" className="flex shrink-0 items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-black text-white shadow-lg shadow-violet-500/25">
              S
            </span>
            <span className="hidden text-sm font-black tracking-wide sm:block">SkillSphere</span>
          </Link>

          <div className="hidden min-w-0 flex-1 items-center justify-center md:flex">
            <div className="flex w-full max-w-xl items-center gap-2 rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2 text-sm text-slate-500">
              <Search size={16} />
              <span>Search courses, jobs, coding challenges, discussions...</span>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <Link
              to="/ai"
              className="hidden rounded-lg border border-violet-400/25 bg-violet-500/10 px-3 py-2 text-sm font-semibold text-violet-100 transition hover:bg-violet-500/18 sm:inline-flex"
            >
              AI Studio
            </Link>
            <button className="relative rounded-lg border border-white/10 p-2 text-slate-400 transition hover:bg-white/8 hover:text-white" type="button">
              <Bell size={18} />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-fuchsia-400" />
            </button>

            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileOpen((value) => !value)}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.045] p-1 pr-2 transition hover:bg-white/8"
                type="button"
              >
                <span className="grid h-8 w-8 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-sm font-black">
                  {user?.avatarUrl ? <img src={user.avatarUrl} className="h-full w-full object-cover" alt={user.name} /> : initial}
                </span>
                <span className="hidden max-w-28 truncate text-sm font-semibold sm:block">{user?.name || 'Learner'}</span>
                <ChevronDown size={14} className="text-slate-500" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-xl border border-white/10 bg-[#111116]/95 shadow-2xl shadow-black/50 backdrop-blur-xl animate-rise-in">
                  <div className="border-b border-white/10 p-4">
                    <p className="font-bold text-white">{user?.name || 'SkillSphere User'}</p>
                    <p className="mt-1 truncate text-xs text-slate-400">{user?.email}</p>
                    <span className="mt-3 inline-flex rounded-full bg-violet-500/14 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-violet-200">
                      {user?.role || 'student'}
                    </span>
                  </div>
                  <Link to="/profile" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-4 py-3 text-sm text-slate-300 transition hover:bg-white/7 hover:text-white">
                    <UserRound size={15} /> Profile
                  </Link>
                  <Link to="/billing" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 px-4 py-3 text-sm text-slate-300 transition hover:bg-white/7 hover:text-white">
                    <CreditCard size={15} /> Billing
                  </Link>
                  <button onClick={handleLogout} className="flex w-full items-center gap-2 px-4 py-3 text-sm text-slate-300 transition hover:bg-white/7 hover:text-white" type="button">
                    <LogOut size={15} /> Log out
                  </button>
                </div>
              )}
            </div>

            <button className="rounded-lg border border-white/10 p-2 text-slate-400 transition hover:bg-white/8 hover:text-white lg:hidden" onClick={() => setMenuOpen(true)} type="button">
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        <motion.aside
          animate={{ width: collapsed ? 80 : 256 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          className="sticky top-16 hidden h-[calc(100vh-4rem)] shrink-0 border-r border-white/10 bg-[#09090d]/86 p-3 backdrop-blur-xl lg:block"
        >
          <div className="space-y-1">
            <NavItems user={user} collapsed={collapsed} />
          </div>
          {!collapsed && (
            <div className="absolute bottom-4 left-3 right-3 rounded-xl border border-violet-400/20 bg-violet-500/10 p-4">
              <p className="text-sm font-bold text-white">Pro momentum</p>
              <p className="mt-1 text-xs leading-5 text-slate-400">Keep your streak alive and unlock the next certificate.</p>
              <Link to="/courses" className="mt-3 inline-flex text-xs font-bold text-violet-200 hover:text-white">
                Continue learning
              </Link>
            </div>
          )}
        </motion.aside>

        {menuOpen && (
          <motion.div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <motion.div className="h-full w-80 max-w-[86vw] border-r border-white/10 bg-[#09090d] p-4" initial={{ x: -320 }} animate={{ x: 0 }} transition={{ duration: 0.22 }}>
              <div className="mb-5 flex items-center justify-between">
                <span className="font-black">SkillSphere</span>
                <button className="rounded-lg border border-white/10 p-2 text-slate-400" onClick={() => setMenuOpen(false)} type="button">
                  <X size={18} />
                </button>
              </div>
              <nav className="space-y-1">
                <NavItems user={user} onNavigate={() => setMenuOpen(false)} />
              </nav>
            </motion.div>
          </motion.div>
        )}

        <main className="min-w-0 flex-1 px-4 py-6 md:px-6 lg:px-8">
          <motion.div className="mx-auto max-w-7xl" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.34 }}>
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}

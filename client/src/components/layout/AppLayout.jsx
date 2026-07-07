// client/src/components/layout/AppLayout.jsx
// Matches exact design from video: top navbar + page content
import { useState, useRef, useEffect, useCallback } from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard, BookOpen, Code2, Briefcase, MessageSquare,
  Sparkles, Trophy, Users, Bell, ChevronDown, LogOut,
  User, Settings, Gift, MessageCircle, Menu, X, Shield
} from 'lucide-react';
import { logoutUser } from '../../store/slices/authSlice';
import { fetchNotifications, markAllRead } from '../../store/slices/notificationSlice';

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/courses', icon: BookOpen, label: 'Courses' },
  { to: '/coding', icon: Code2, label: 'Coding' },
  { to: '/jobs', icon: Briefcase, label: 'Jobs' },
  { to: '/forum', icon: MessageSquare, label: 'Forum' },
  { to: '/ai', icon: Sparkles, label: 'AI' },
  { to: '/badges', icon: Trophy, label: 'Badges' },
  { to: '/referral', icon: Gift, label: 'Refer' },
  { to: '/chat', icon: MessageCircle, label: 'Chat' },
];

function NotificationPanel({ onClose }) {
  const dispatch = useDispatch();
  const notifications = useSelector((state) => state.notifications);
  const items = notifications?.items ?? [];
  const unreadCount = notifications?.unreadCount ?? 0;

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  return (
    <div className="absolute right-0 top-12 z-50 w-80 rounded-xl border border-white/10 bg-[#0d0e1a] shadow-2xl shadow-black/50">
      <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
        <span className="font-semibold text-white text-sm">Notifications</span>
        {unreadCount > 0 && (
          <button onClick={() => dispatch(markAllRead())} className="text-xs text-indigo-400 hover:text-indigo-300">
            Mark all read
          </button>
        )}
      </div>
      <div className="max-h-80 overflow-y-auto">
        {items.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">No notifications yet</div>
        ) : (
          items.map((n) => (
            <div key={n._id || n.id || n.title} className={`border-b border-white/5 px-4 py-3 text-xs ${!n.readAt ? 'bg-indigo-500/5' : ''}`}>
              <p className="font-medium text-white">{n.title}</p>
              <p className="mt-0.5 text-slate-400">{n.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function UserMenu({ user, onClose }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
    onClose();
  };

  return (
    <div className="absolute right-0 top-12 z-50 w-52 rounded-xl border border-white/10 bg-[#0d0e1a] shadow-2xl shadow-black/50 overflow-hidden">
      <div className="border-b border-white/8 px-4 py-3">
        <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
        <p className="text-xs text-slate-500 truncate">{user?.email}</p>
      </div>
      <div className="py-1">
        {[
          { icon: User, label: 'Profile', to: '/profile' },
          { icon: Settings, label: 'Settings', to: '/profile' },
          ...(user?.role === 'admin' ? [{ icon: Shield, label: 'Admin Panel', to: '/admin' }] : []),
        ].map(({ icon: Icon, label, to }) => (
          <Link key={label} to={to} onClick={onClose}
            className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-white">
            <Icon size={15} /> {label}
          </Link>
        ))}
        <button onClick={handleLogout}
          className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10">
          <LogOut size={15} /> Sign out
        </button>
      </div>
    </div>
  );
}

export default function AppLayout() {
  const { user } = useSelector((state) => state.auth);
  const notifications = useSelector((state) => state.notifications);
  const unreadCount = notifications?.unreadCount ?? 0;
  const [showNotif, setShowNotif] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const notifRef = useRef();
  const userRef = useRef();

  // Close dropdowns on outside click
  const handleClickOutside = useCallback((e) => {
    if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
    if (userRef.current && !userRef.current.contains(e.target)) setShowUserMenu(false);
  }, []);

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [handleClickOutside]);

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-indigo-500/15 text-indigo-300'
        : 'text-slate-400 hover:bg-white/5 hover:text-white'
    }`;

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'U';

  return (
    <div className="min-h-screen bg-[#06070f]">
      {/* ── Top Navbar ── */}
      <header className="fixed left-0 right-0 top-0 z-40 border-b border-white/8 bg-[#06070f]/95 backdrop-blur-xl">
        <div className="flex h-14 items-center gap-4 px-4">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2 shrink-0">
            <div className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
              <Sparkles size={13} className="text-white" />
            </div>
            <span className="text-sm font-black text-white">SkillSphere</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-0.5 md:flex ml-2">
            {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
              <NavLink key={to} to={to} className={navLinkClass}>
                <Icon size={14} />
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="ml-auto flex items-center gap-2">
            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => { setShowNotif(!showNotif); setShowUserMenu(false); }}
                className="relative grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <Bell size={17} />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-500 text-[9px] font-bold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              {showNotif && <NotificationPanel onClose={() => setShowNotif(false)} />}
            </div>

            {/* User Menu */}
            <div className="relative" ref={userRef}>
              <button
                onClick={() => { setShowUserMenu(!showUserMenu); setShowNotif(false); }}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/5"
              >
                <div className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-xs font-bold text-white">
                  {user?.avatarUrl
                    ? <img src={user.avatarUrl} className="h-7 w-7 rounded-full object-cover" alt={user?.name || 'User avatar'} onError={(e) => { e.target.style.display = 'none'; }} />
                    : initials
                  }
                </div>
                <span className="hidden text-sm font-medium text-white md:block max-w-24 truncate">{user?.name}</span>
                <ChevronDown size={13} className="text-slate-400 hidden md:block" />
              </button>
              {showUserMenu && <UserMenu user={user} onClose={() => setShowUserMenu(false)} />}
            </div>

            {/* Mobile hamburger */}
            <button className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-white/5 md:hidden"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}>
              {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Dropdown */}
        {mobileNavOpen && (
          <div className="border-t border-white/8 bg-[#06070f] px-4 pb-4 md:hidden">
            <nav className="grid grid-cols-3 gap-2 pt-3">
              {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
                <NavLink key={to} to={to} onClick={() => setMobileNavOpen(false)}
                  className={({ isActive }) =>
                    `flex flex-col items-center gap-1 rounded-lg p-2 text-xs font-medium ${
                      isActive ? 'bg-indigo-500/15 text-indigo-300' : 'text-slate-400'
                    }`
                  }>
                  <Icon size={16} />
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>
        )}
      </header>

      {/* ── Page Content ── */}
      <main className="pt-14">
        <Outlet />
      </main>
    </div>
  );
}
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Bell, BookOpen, Bot, BriefcaseBusiness, CreditCard, FileText, GraduationCap, LayoutDashboard, Menu, ShieldCheck, UserRound, X } from 'lucide-react';
import { logoutUser } from '../store/slices/authSlice';


const nav = [
  { to: '/dashboard',    label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/courses',      label: 'Courses',       icon: BookOpen },
  { to: '/ai-assistant', label: 'AI Assistant',  icon: Bot },
  { to: '/resume',       label: 'Resume',        icon: FileText },
  { to: '/jobs',         label: 'Jobs',          icon: BriefcaseBusiness },
  { to: '/applications', label: 'Applications',  icon: Bell },
  { to: '/certificates', label: 'Certificates',  icon: GraduationCap },
  { to: '/billing',      label: 'Billing',       icon: CreditCard },
  { to: '/profile',      label: 'Profile',       icon: UserRound },
  { to: '/admin',        label: 'Admin',         icon: ShieldCheck, adminOnly: true }
];

function NavItems({ items, onNavigate }) {
  return (
    <nav className="mt-8 space-y-1">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition ${
              isActive ? 'bg-white/12 text-white ring-1 ring-white/10' : 'text-slate-400 hover:bg-white/8 hover:text-white'
            }`
          }
        >
          <Icon size={18} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

export default function PageShell() {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Filter admin link server-side role — never shown to non-admins in the sidebar.
  const visibleNav = nav.filter((item) => !item.adminOnly || user?.role === 'admin');

  const sidebarContent = (
    <>
      <Link to="/" className="flex items-center gap-3" onClick={() => setDrawerOpen(false)}>
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-violet-500 to-blue-500 font-black">S</span>
        <span>
          <span className="block text-xl font-bold">SkillSphere</span>
          <span className="text-xs text-slate-400">Enterprise learning cloud</span>
        </span>
      </Link>
      <NavItems items={visibleNav} onNavigate={() => setDrawerOpen(false)} />
    </>
  );

  return (
    <main className="min-h-screen bg-night text-slate-100">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(124,58,237,0.35),transparent_30%),radial-gradient(circle_at_top_right,rgba(37,99,235,0.3),transparent_28%),linear-gradient(135deg,#050816,#0f172a_48%,#111827)]" />

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-72 border-r border-white/10 bg-slate-950/75 p-5 backdrop-blur-xl lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile drawer backdrop */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile drawer panel */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-white/10 bg-slate-950/95 p-5 backdrop-blur-xl transition-transform duration-200 lg:hidden ${
          drawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Mobile navigation"
      >
        <button
          className="absolute right-4 top-4 text-slate-400 hover:text-white"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close navigation"
          type="button"
        >
          <X size={20} />
        </button>
        {sidebarContent}
      </aside>

      <section className="lg:pl-72">
        <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between border-b border-white/10 bg-slate-950/70 px-4 backdrop-blur-xl md:px-8">
          <div className="flex items-center gap-3">
            {/* Hamburger — mobile only */}
            <button
              className="rounded-md p-2 text-slate-400 hover:text-white lg:hidden"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation"
              aria-expanded={drawerOpen}
              type="button"
            >
              <Menu size={20} />
            </button>
            <Link to="/" className="font-bold lg:hidden">SkillSphere</Link>
          </div>

          <div className="hidden lg:block">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">MERN SaaS control center</p>
            <h1 className="text-lg font-semibold">Learning, hiring, AI, and revenue operations</h1>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <span className="hidden text-sm text-slate-300 md:inline">Signed in as {user?.name}</span>
                <button
                  className="rounded-md border border-white/10 px-4 py-2 text-sm font-semibold text-slate-200"
                  onClick={() => dispatch(logoutUser())}
                  type="button"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="rounded-md border border-white/10 px-4 py-2 text-sm font-semibold text-slate-200">Login</Link>
                <Link to="/register" className="rounded-md bg-gradient-to-r from-violet-500 to-blue-500 px-4 py-2 text-sm font-semibold text-white">Get Started</Link>
              </>
            )}
          </div>
        </header>

        <div className="px-4 py-6 md:px-8">
          <Outlet />
        </div>
      </section>
    </main>
  );
}
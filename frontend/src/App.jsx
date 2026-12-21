import React, { useEffect, useMemo, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import {
  BriefcaseBusiness,
  Building2,
  History,
  LayoutGrid,
  Loader2,
  LogOut,
  Menu,
  Send,
  Shield,
  UserSearch,
  X,
} from "lucide-react";
import "./App.css";

import { useAuth } from "./contexts/AuthContext";
import Avatar from "./components/Avatar";
import ConfirmDialog from "./components/ConfirmDialog";
import ProfileModal from "./components/ProfileModal";
import StatusBadge from "./components/StatusBadge";

// Auth & Public
import Landing from "./pages/Landing";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Recruitment Pages
import Dashboard from "./pages/Dashboard";
import Candidates from "./pages/Candidates";
import Companies from "./pages/Companies";
import Requests from "./pages/Requests";
import Applications from "./pages/Applications";
import HistoryPage from "./pages/History";
import UsersPage from "./pages/Users";

const FullPageLoader = () => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-white text-gray-500">
    <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
    <p className="text-sm font-medium">Loading RecruitFlow…</p>
  </div>
);

const ProtectedRoute = ({ children, roles }) => {
  const { isAuth, loading, role } = useAuth();
  if (loading) return <FullPageLoader />;
  if (!isAuth) return <Navigate to="/login" replace />;
  if (roles?.length && !roles.includes(role)) return <Navigate to="/dashboard" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const { isAuth, loading } = useAuth();
  if (loading) return <FullPageLoader />;
  return isAuth ? <Navigate to="/dashboard" replace /> : children;
};

// Flat, short navigation. Labels speak each role's language.
const NAV_ITEMS = [
  { section: "Overview", name: "Dashboard", href: "/dashboard", icon: LayoutGrid, roles: ["admin", "recruiter", "user"], label: { user: "Home" } },
  { section: "Recruiting", name: "Candidates", href: "/candidates", icon: UserSearch, roles: ["admin", "recruiter"] },
  { section: "Recruiting", name: "Companies", href: "/companies", icon: Building2, roles: ["admin", "user"] },
  { section: "Recruiting", name: "Requests", href: "/requests", icon: BriefcaseBusiness, roles: ["admin", "recruiter", "user"], label: { user: "Job offers" } },
  { section: "Recruiting", name: "Applications", href: "/applications", icon: Send, roles: ["admin", "recruiter", "user"] },
  { section: "Records", name: "History", href: "/history", icon: History, roles: ["admin", "recruiter", "user"] },
  { section: "Admin", name: "Users", href: "/users", icon: Shield, roles: ["admin"] },
];

const Brand = () => (
  <Link to="/dashboard" className="flex items-center gap-2">
    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-sm shadow-orange-200">
      <BriefcaseBusiness className="h-4 w-4" />
    </div>
    <span className="text-base font-semibold tracking-tight text-gray-900">
      Recruit<span className="text-orange-500">Flow</span>
    </span>
  </Link>
);

const ROLE_NAME = { admin: "Admin", recruiter: "Recruiter", user: "Candidate" };

const Layout = ({ children }) => {
  const { role, user, logout } = useAuth();
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  // Any page can open the profile editor with: window.dispatchEvent(new Event("open-profile"))
  useEffect(() => {
    const open = () => setShowProfile(true);
    window.addEventListener("open-profile", open);
    return () => window.removeEventListener("open-profile", open);
  }, []);

  const items = useMemo(
    () => NAV_ITEMS.filter((i) => i.roles.includes(role)).map((i) => ({ ...i, name: i.label?.[role] || i.name })),
    [role],
  );
  const current = items.find((i) => pathname.startsWith(i.href));
  const sections = useMemo(() => {
    const map = new Map();
    items.forEach((i) => map.set(i.section, [...(map.get(i.section) || []), i]));
    return [...map.entries()];
  }, [items]);

  useEffect(() => setSidebarOpen(false), [pathname]);
  useEffect(() => {
    document.title = current ? `${current.name} · RecruitFlow` : "RecruitFlow";
  }, [current]);

  const Sidebar = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center px-4">
        <Brand />
      </div>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-3" aria-label="Main navigation">
        {sections.map(([section, links]) => (
          <div key={section}>
            <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">{section}</p>
            <div className="space-y-0.5">
              {links.map((item) => {
                const Icon = item.icon;
                const active = current?.href === item.href;
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition ${
                      active
                        ? "bg-orange-50 font-semibold text-orange-700"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    }`}
                  >
                    {active && <span className="absolute -left-3 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-orange-500" />}
                    <Icon className={`h-4 w-4 transition ${active ? "text-orange-500" : "text-gray-400 group-hover:text-gray-600"}`} />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="border-t border-gray-200 p-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowProfile(true)}
            title="My profile"
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-2 text-left transition hover:bg-gray-100"
          >
            <Avatar name={user?.name || "User"} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-gray-900">{user?.name || "User"}</p>
              <StatusBadge status={role} label={ROLE_NAME[role]} className="mt-0.5" />
            </div>
          </button>
          <button
            onClick={() => setConfirmLogout(true)}
            title="Log out"
            aria-label="Log out"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-900"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-gray-200 bg-white/95 px-4 backdrop-blur md:hidden">
        <Brand />
        <button onClick={() => setSidebarOpen(true)} className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {sidebarOpen && <div className="fixed inset-0 z-40 bg-gray-900/30 md:hidden" onClick={() => setSidebarOpen(false)} />}
      <aside
        className={`fixed left-0 top-0 z-50 h-full w-64 border-r border-gray-200 bg-gray-50 transition-transform duration-200 md:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button onClick={() => setSidebarOpen(false)} className="absolute right-3 top-3.5 flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-200" aria-label="Close menu">
          <X className="h-4 w-4" />
        </button>
        <Sidebar />
      </aside>

      <div className="md:grid md:grid-cols-[248px_minmax(0,1fr)]">
        <aside className="hidden md:block">
          <div className="sticky top-0 h-screen border-r border-gray-200 bg-gray-50">
            <Sidebar />
          </div>
        </aside>
        <main key={pathname} className="page-enter mx-auto w-full max-w-6xl px-4 py-6 md:px-10 md:py-9">{children}</main>
      </div>

      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
      {confirmLogout && (
        <ConfirmDialog
          title="Log out?"
          confirmLabel="Log out"
          onCancel={() => setConfirmLogout(false)}
          onConfirm={() => {
            setConfirmLogout(false);
            logout();
          }}
        />
      )}
    </div>
  );
};

const protectedPage = (Page, roles) => (
  <ProtectedRoute roles={roles}>
    <Layout>
      <Page />
    </Layout>
  </ProtectedRoute>
);

const ALL = ["admin", "recruiter", "user"];

const App = () => (
  <Routes>
    <Route path="/" element={<PublicRoute><Landing /></PublicRoute>} />
    <Route path="/privacy" element={<PrivacyPolicy />} />
    <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
    <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

    <Route path="/dashboard" element={protectedPage(Dashboard, ALL)} />
    <Route path="/candidates" element={protectedPage(Candidates, ["admin", "recruiter"])} />
    <Route path="/companies" element={protectedPage(Companies, ["admin", "user"])} />
    <Route path="/requests" element={protectedPage(Requests, ALL)} />
    <Route path="/applications" element={protectedPage(Applications, ALL)} />
    <Route path="/history" element={protectedPage(HistoryPage, ALL)} />
    <Route path="/hiring-history" element={<Navigate to="/history?tab=hires" replace />} />
    <Route path="/employment-history" element={<Navigate to="/history?tab=endings" replace />} />
    <Route path="/users" element={protectedPage(UsersPage, ["admin"])} />

    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
);

export default App;

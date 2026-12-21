import React, { useEffect, useMemo, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import {
  BarChart3,
  BriefcaseBusiness,
  Building2,
  FileCheck,
  Loader2,
  LogOut,
  Menu,
  Send,
  Shield,
  UserSearch,
  History,
  X,
} from "lucide-react";
import "./App.css";

import { useAuth } from "./contexts/AuthContext";
import Avatar from "./components/Avatar";
import StatusBadge from "./components/StatusBadge";
import ConfirmDialog from "./components/ConfirmDialog";
import ProfileModal from "./components/ProfileModal";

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
import HiringHistory from "./pages/HiringHistory";
import EmploymentHistory from "./pages/EmploymentHistory";
import UsersPage from "./pages/Users";

const FullPageLoader = () => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-gray-50 text-gray-500">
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

// Navigation, grouped so users understand where things live.
// `label` can differ per role so the menu speaks the user's language.
const NAV_ITEMS = [
  { section: "Overview", name: "Dashboard", href: "/dashboard", icon: BarChart3, roles: ["admin", "recruiter", "user"] },
  { section: "Recruiting", name: "Candidates", href: "/candidates", icon: UserSearch, roles: ["admin", "recruiter"], label: { recruiter: "Find Candidates" } },
  { section: "Recruiting", name: "Companies", href: "/companies", icon: Building2, roles: ["admin", "user"], label: { user: "Browse Companies" } },
  { section: "Recruiting", name: "Requests", href: "/requests", icon: BriefcaseBusiness, roles: ["admin", "recruiter", "user"], label: { recruiter: "Sent Requests", user: "Job Offers" } },
  { section: "Recruiting", name: "Applications", href: "/applications", icon: Send, roles: ["admin", "recruiter", "user"], label: { user: "My Applications" } },
  { section: "Records", name: "Hiring History", href: "/hiring-history", icon: FileCheck, roles: ["admin", "recruiter", "user"] },
  { section: "Records", name: "Employment History", href: "/employment-history", icon: History, roles: ["admin", "recruiter", "user"] },
  { section: "Admin", name: "Users", href: "/users", icon: Shield, roles: ["admin"], label: { admin: "Manage Users" } },
];

const Brand = ({ subtitle = "Hiring made simple" }) => (
  <Link to="/dashboard" className="flex items-center gap-3">
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-md">
      <BriefcaseBusiness className="h-5 w-5" />
    </div>
    <div className="leading-tight">
      <p className="text-base font-bold tracking-tight text-gray-900">
        Recruit<span className="text-orange-500">Flow</span>
      </p>
      <p className="text-xs text-gray-500">{subtitle}</p>
    </div>
  </Link>
);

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
    () =>
      NAV_ITEMS.filter((i) => i.roles.includes(role)).map((i) => ({
        ...i,
        name: i.label?.[role] || i.name,
      })),
    [role],
  );

  const sections = useMemo(() => {
    const map = new Map();
    items.forEach((i) => {
      if (!map.has(i.section)) map.set(i.section, []);
      map.get(i.section).push(i);
    });
    return [...map.entries()];
  }, [items]);

  const current = items.find((i) => i.href === pathname);

  useEffect(() => setSidebarOpen(false), [pathname]);
  useEffect(() => {
    document.title = current ? `${current.name} · RecruitFlow` : "RecruitFlow";
  }, [current]);

  const SidebarNav = () => (
    <nav className="flex flex-col gap-6" aria-label="Main navigation">
      {sections.map(([section, links]) => (
        <div key={section}>
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            {section}
          </p>
          <div className="flex flex-col gap-1">
            {links.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] transition ${
                    active
                      ? "bg-orange-50 font-semibold text-orange-700"
                      : "font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-orange-500" />
                  )}
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      active ? "text-orange-600" : "text-gray-400 group-hover:text-gray-600"
                    }`}
                  />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  const SidebarFooter = () => (
    <div className="border-t border-gray-200 pt-4">
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setShowProfile(true)}
          title="Edit my profile"
          className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-2 text-left transition hover:bg-gray-100"
        >
          <Avatar name={user?.name || "User"} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-gray-900">{user?.name || "User"}</p>
            <p className="truncate text-xs text-gray-500">View / edit profile</p>
          </div>
        </button>
        <button
          onClick={() => setConfirmLogout(true)}
          title="Log out"
          aria-label="Log out"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-rose-50 hover:text-rose-600"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-200 bg-white/95 px-4 py-3 backdrop-blur md:hidden">
        <Brand subtitle={current?.name || "Hiring made simple"} />
        <button
          onClick={() => setSidebarOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-700 transition hover:bg-gray-100"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-900/40 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-full w-[290px] flex-col bg-white px-4 py-5 shadow-2xl transition-transform duration-300 md:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-6 flex items-center justify-between">
          <Brand />
          <button
            onClick={() => setSidebarOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mb-5 px-3">
          <StatusBadge status={role} label={`Signed in as ${(role === "user" ? "Candidate" : role.charAt(0).toUpperCase() + role.slice(1))}`} />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <SidebarNav />
        </div>
        <SidebarFooter />
      </aside>

      <div className="md:grid md:grid-cols-[264px_minmax(0,1fr)]">
        {/* Desktop sidebar */}
        <aside className="hidden md:block">
          <div className="sticky top-0 flex h-screen flex-col border-r border-gray-200 bg-white px-4 py-6">
            <div className="mb-8 px-2">
              <Brand />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <SidebarNav />
            </div>
            <SidebarFooter />
          </div>
        </aside>

        <div className="min-w-0">
          {/* Desktop top bar: where am I + who am I */}
          <div className="sticky top-0 z-20 hidden h-16 items-center justify-between border-b border-gray-200 bg-white/90 px-8 backdrop-blur md:flex">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span>{current?.section || "RecruitFlow"}</span>
              <span className="text-gray-300">/</span>
              <span className="font-semibold text-gray-900">{current?.name || ""}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">
                Hi, <span className="font-semibold text-gray-900">{user?.name?.split(" ")[0] || "there"}</span>
              </span>
              <StatusBadge status={role} />
            </div>
          </div>

          <main className="mx-auto max-w-[1400px] px-4 py-6 md:px-8 md:py-8">{children}</main>
        </div>
      </div>

      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}

      {confirmLogout && (
        <ConfirmDialog
          title="Log out of RecruitFlow?"
          message="You will need to sign in again to continue."
          confirmLabel="Log out"
          tone="danger"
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
    <Route path="/hiring-history" element={protectedPage(HiringHistory, ALL)} />
    <Route path="/employment-history" element={protectedPage(EmploymentHistory, ALL)} />
    <Route path="/users" element={protectedPage(UsersPage, ["admin"])} />

    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>
);

export default App;

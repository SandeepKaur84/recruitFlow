import React, { useEffect, useMemo, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import {
  BarChart3,
  BriefcaseBusiness,
  Building2,
  FileCheck,
  LogOut,
  Menu,
  Send,
  Shield,
  UserSearch,
  UserX,
  Users,
  X,
} from "lucide-react";
import "./App.css";

import { useAuth } from "./contexts/AuthContext";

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
  <div className="flex min-h-screen items-center justify-center bg-white">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-orange-500" />
  </div>
);

const ProtectedRoute = ({ children, roles }) => {
  const { isAuth, loading, role } = useAuth();

  if (loading) {
    return <FullPageLoader />;
  }

  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }

  if (roles?.length && !roles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const PublicRoute = ({ children }) => {
  const { isAuth, loading } = useAuth();

  if (loading) {
    return <FullPageLoader />;
  }

  return isAuth ? <Navigate to="/dashboard" replace /> : children;
};

const formatRole = (role) => {
  if (!role) return "";
  return role.charAt(0).toUpperCase() + role.slice(1);
};

const Layout = ({ children }) => {
  const { role, user, logout } = useAuth();
  const location = useLocation();
  const pathname = location.pathname;
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = useMemo(
    () => [
      {
        name: "Dashboard",
        href: "/dashboard",
        icon: BarChart3,
        roles: ["admin", "recruiter", "user"],
      },
      {
        name: "Candidates",
        href: "/candidates",
        icon: UserSearch,
        roles: ["admin", "recruiter"],
      },
      {
        name: "Companies",
        href: "/companies",
        icon: Building2,
        roles: ["admin", "user"],
      },
      {
        name: "Requests",
        href: "/requests",
        icon: BriefcaseBusiness,
        roles: ["admin", "recruiter", "user"],
      },
      {
        name: "Applications",
        href: "/applications",
        icon: Send,
        roles: ["admin", "recruiter", "user"],
      },
      {
        name: "Hiring History",
        href: "/hiring-history",
        icon: FileCheck,
        roles: ["admin", "recruiter", "user"],
      },
      {
        name: "Employment History",
        href: "/employment-history",
        icon: UserX,
        roles: ["admin", "recruiter", "user"],
      },
      {
        name: "Users",
        href: "/users",
        icon: Shield,
        roles: ["admin"],
      },
    ],
    [],
  );

  const sidebar = navItems.filter((item) => item.roles.includes(role));

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  const isActive = (href) => pathname === href;

  const linkClass = (href) =>
    isActive(href)
      ? "group flex w-full items-center justify-between rounded-full bg-orange-500 px-4 py-3 text-[15px] font-semibold text-white shadow-lg transition-all duration-200"
      : "group flex w-full items-center justify-between rounded-full bg-white px-4 py-3 text-[15px] font-medium text-gray-900 transition-all duration-200 hover:bg-gray-50 hover:shadow-sm";

  const SidebarNav = () => (
    <nav className="flex flex-col gap-2" aria-label="Primary navigation">
      {sidebar.map((item) => {
        const Icon = item.icon;

        return (
          <Link key={item.name} to={item.href} className={linkClass(item.href)}>
            <span className="flex items-center gap-3">
              <Icon
                className={`h-[18px] w-[18px] transition-colors duration-200 ${
                  isActive(item.href)
                    ? "text-white"
                    : "text-gray-600 group-hover:text-gray-900"
                }`}
              />
              <span>{item.name}</span>
            </span>

            <span
              className={`h-2.5 w-2.5 rounded-full transition-all duration-200 ${
                isActive(item.href) ? "bg-white" : "bg-transparent"
              }`}
            />
          </Link>
        );
      })}
    </nav>
  );

  const SidebarFooter = () => (
    <div className="border-t border-gray-100 pt-5">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-900">
          <Users className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-medium text-gray-900">
            {user?.name || "User"}
          </p>
          <p className="truncate text-sm text-gray-500">
            {formatRole(role) || "Member"}
          </p>
        </div>

        <button
          onClick={logout}
          title="Logout"
          aria-label="Logout"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-900 transition-all duration-200 hover:bg-orange-500 hover:text-white active:scale-95"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-gray-100 bg-white px-4 py-4 shadow-sm md:hidden">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-md">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[15px] font-semibold text-gray-900">
              Recruitment App
            </p>
            <p className="text-xs text-gray-500">Hiring operations</p>
          </div>
        </div>

        <button
          onClick={() => setSidebarOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-900 transition-all duration-200 hover:bg-orange-500 hover:text-white"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-300 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-full w-[320px] flex-col bg-white px-5 py-5 shadow-2xl transition-transform duration-300 ease-in-out md:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-md">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[15px] font-semibold text-gray-900">
                  Recruitment App
                </p>
                <p className="text-xs text-gray-500">Hiring dashboard</p>
              </div>
            </div>

            <button
              onClick={() => setSidebarOpen(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-900 transition-all duration-200 hover:bg-orange-500 hover:text-white"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            <SidebarNav />
          </div>
        </div>

        <SidebarFooter />
      </aside>

      <div className="mx-auto grid max-w-[1600px] md:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="hidden md:block">
          <div className="sticky top-0 flex h-screen flex-col justify-between border-r border-gray-100 bg-white">
            <div className="flex min-h-0 flex-1 flex-col px-6 py-8">
              <div className="mb-10 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg">
                  <Building2 className="h-6 w-6" />
                </div>

                <div>
                  <p className="text-base font-semibold tracking-tight text-gray-900">
                    Recruitment App
                  </p>
                  <p className="text-sm text-gray-500">Hiring operations</p>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                  Navigation
                </p>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                <SidebarNav />
              </div>
            </div>

            <div className="px-6 pb-8">
              <SidebarFooter />
            </div>
          </div>
        </aside>

        <div className="min-w-0 bg-white">
          <main className="px-4 py-6 md:px-6 md:py-8">{children}</main>
        </div>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <PublicRoute>
            <Landing />
          </PublicRoute>
        }
      />
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute roles={["admin", "recruiter", "user"]}>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/candidates"
        element={
          <ProtectedRoute roles={["admin", "recruiter"]}>
            <Layout>
              <Candidates />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/companies"
        element={
          <ProtectedRoute roles={["admin", "user"]}>
            <Layout>
              <Companies />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/requests"
        element={
          <ProtectedRoute roles={["admin", "recruiter", "user"]}>
            <Layout>
              <Requests />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/applications"
        element={
          <ProtectedRoute roles={["admin", "recruiter", "user"]}>
            <Layout>
              <Applications />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/hiring-history"
        element={
          <ProtectedRoute roles={["admin", "recruiter", "user"]}>
            <Layout>
              <HiringHistory />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/employment-history"
        element={
          <ProtectedRoute roles={["admin", "recruiter", "user"]}>
            <Layout>
              <EmploymentHistory />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/users"
        element={
          <ProtectedRoute roles={["admin"]}>
            <Layout>
              <UsersPage />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default App;

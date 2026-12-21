// ─── Login.jsx ────────────────────────────────────────────────────────────────
import React, { useState } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import useInput from "../../hooks/useInput";
import { btn } from "../../components/ui";

const gridBgStyle = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg width='40' height='40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v40H0z' fill='none'/%3E%3Cpath d='M0 0v40M40 0v40M0 0h40M0 40h40' stroke='black' stroke-width='0.5' stroke-opacity='0.04'/%3E%3C/svg%3E\")",
};

// Seed data accounts (see backend/seed.js) so visitors can try the app.
const DEMO_ACCOUNTS = [
  { role: "Recruiter", email: "rahul.kapoor@recruit.com", password: "Seeded@123" },
  { role: "Candidate", email: "priya.sharma@gmail.com", password: "Seeded@123" },
];

const inputCls = (hasError) =>
  `h-11 w-full rounded-lg border bg-white py-2.5 pl-10 text-[15px] text-gray-900 outline-none transition placeholder:text-gray-400 focus:ring-4 ${
    hasError
      ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100"
      : "border-gray-300 focus:border-orange-500 focus:ring-orange-100"
  }`;

const Brand = () => (
  <Link to="/" className="flex items-center gap-3">
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-md">
      <BriefcaseBusiness className="h-5 w-5" />
    </div>
    <span className="text-xl font-bold tracking-tight text-gray-900">
      Recruit<span className="text-orange-500">Flow</span>
    </span>
  </Link>
);

const Login = () => {
  const navigate = useNavigate();
  const { verify } = useAuth();

  const email = useInput("");
  const password = useInput("");

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.value || !emailRegex.test(email.value))
      nextErrors.email = "Please enter a valid email.";
    if (!password.value)
      nextErrors.password = "Password is required.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      setSubmitting(true);
      const response = await api.post("/auth/login", {
        email: email.value.trim(),
        password: password.value,
      });
      if (response?.data?.success) {
        toast.success(response.data.message || "Logged in successfully.");
        await verify();
        navigate("/dashboard");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Login failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (account) => {
    email.setValue(account.email);
    password.setValue(account.password);
    setErrors({});
  };

  return (
    <section className="min-h-screen bg-white">
      <div className="mx-auto grid min-h-screen max-w-[1440px] lg:grid-cols-[1.1fr_560px]">
        {/* ── Left panel ─────────────────────────────────────────────────── */}
        <div
          className="relative hidden overflow-hidden border-r border-gray-100 bg-gradient-to-br from-gray-50 via-orange-50/30 to-gray-50 lg:flex lg:flex-col lg:justify-between lg:p-12"
          style={gridBgStyle}
        >
          <div className="pointer-events-none absolute right-0 top-0 h-[500px] w-[500px] bg-gradient-to-br from-orange-100/40 via-orange-50/20 blur-3xl" />

          <div className="relative z-10">
            <Brand />

            <div className="mt-16 max-w-xl">
              <h1 className="text-5xl font-bold leading-[1.1] tracking-tight text-gray-900">
                Manage every hire,
                <br />
                <span className="bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">
                  from first contact to offer.
                </span>
              </h1>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-gray-600">
                One workspace for admins, recruiters and candidates to manage
                companies, job offers, applications and hiring records.
              </p>
            </div>

            <ul className="mt-10 space-y-3">
              {[
                "Recruiters send job offers to matching candidates",
                "Candidates apply to companies and respond to offers",
                "Admins review applications and track every hire",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-[15px] text-gray-700">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-orange-500" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <p className="relative z-10 text-sm text-gray-500">
            © {new Date().getFullYear()} RecruitFlow ·{" "}
            <Link to="/privacy" className="underline underline-offset-4 hover:text-gray-700">
              Privacy policy
            </Link>
          </p>
        </div>

        {/* ── Right panel – form ──────────────────────────────────────────── */}
        <div className="flex items-center justify-center bg-gray-50 px-4 py-10 sm:px-6 lg:bg-white lg:px-10">
          <div className="w-full max-w-md">
            <div className="mb-8 lg:hidden">
              <Brand />
            </div>

            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
                Sign in to RecruitFlow
              </h2>
              <p className="mt-2 text-[15px] text-gray-600">
                Welcome back! Enter your email and password to continue.
              </p>
            </div>

            <form onSubmit={handleLogin} noValidate className="mt-8 space-y-5">
              {/* Email */}
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="block text-sm font-medium text-gray-700">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={!!errors.email}
                    className={`${inputCls(errors.email)} pr-3.5`}
                    {...email.bind}
                  />
                </div>
                {errors.email && (
                  <p className="text-sm font-medium text-rose-600" role="alert">
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label htmlFor="login-password" className="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    aria-invalid={!!errors.password}
                    className={`${inputCls(errors.password)} pr-11`}
                    {...password.bind}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-sm font-medium text-rose-600" role="alert">
                    {errors.password}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`${btn.primary} h-11 w-full text-[15px]`}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in…
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <p className="text-center text-sm text-gray-600">
                New here?{" "}
                <Link
                  to="/register"
                  className="font-semibold text-orange-600 underline-offset-4 hover:underline"
                >
                  Create a candidate account
                </Link>
              </p>
            </form>

            {/* Demo accounts */}
            <div className="mt-8 rounded-xl border border-sky-200 bg-sky-50 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-sky-900">
                <Info className="h-4 w-4" />
                Demo accounts
              </div>
              <p className="mt-1 text-sm text-sky-800">
                Want to look around? Click an account to fill in the form, then press Sign in.
              </p>
              <div className="mt-3 space-y-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => fillDemo(acc)}
                    className="flex w-full items-center justify-between gap-3 rounded-lg border border-sky-200 bg-white px-3 py-2 text-left text-sm transition hover:border-sky-400 hover:bg-sky-50"
                  >
                    <span className="min-w-0">
                      <span className="block font-semibold text-gray-900">{acc.role}</span>
                      <span className="block truncate text-gray-600">{acc.email}</span>
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-sky-700">Use account</span>
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-sky-800">
                Password for both: <code className="rounded bg-white px-1 py-0.5 font-mono">Seeded@123</code>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Login;

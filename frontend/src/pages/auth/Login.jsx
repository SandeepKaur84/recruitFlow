import React, { useState } from "react";
import { BriefcaseBusiness, Eye, EyeOff, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import useInput from "../../hooks/useInput";
import { baseInputClass } from "../../components/FormFields";
import { btn } from "../../components/ui";

// Seed data accounts (see backend/seed.js) so visitors can try the app.
const DEMO_ACCOUNTS = [
  { role: "Recruiter", email: "rahul.kapoor@recruit.com", password: "Seeded@123" },
  { role: "Candidate", email: "priya.sharma@gmail.com", password: "Seeded@123" },
];

const errCls = "border-rose-400 focus:border-rose-500 focus:ring-rose-100";

export const AuthShell = ({ title, children, footer }) => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 py-12">
    <div className="w-full max-w-sm">
      <Link to="/" className="mb-8 flex flex-col items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 text-white">
          <BriefcaseBusiness className="h-5 w-5" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight text-gray-900">{title}</h1>
      </Link>
      <div className="rounded-xl border border-gray-200 bg-white p-6">{children}</div>
      {footer ? <div className="mt-6 text-center text-sm text-gray-500">{footer}</div> : null}
    </div>
  </div>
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
    if (!email.value || !emailRegex.test(email.value)) nextErrors.email = "Please enter a valid email.";
    if (!password.value) nextErrors.password = "Password is required.";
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
    <AuthShell
      title="Sign in to RecruitFlow"
      footer={
        <>
          New here?{" "}
          <Link to="/register" className="font-medium text-gray-900 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleLogin} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="login-email" className="block text-sm font-medium text-gray-700">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
            {...email.bind}
            className={`${baseInputClass} ${errors.email ? errCls : ""}`}
          />
          {errors.email && <p className="text-xs text-rose-600">{errors.email}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="login-password" className="block text-sm font-medium text-gray-700">
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              aria-invalid={!!errors.password}
              {...password.bind}
              className={`${baseInputClass} pr-10 ${errors.password ? errCls : ""}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:text-gray-700"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-rose-600">{errors.password}</p>}
        </div>

        <button type="submit" disabled={submitting} className={`${btn.primary} h-10 w-full`}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {submitting ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <div className="mt-6 border-t border-gray-100 pt-5">
        <p className="mb-2 text-xs text-gray-500">Try a demo account</p>
        <div className="grid grid-cols-2 gap-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <button key={acc.email} type="button" onClick={() => fillDemo(acc)} className={`${btn.secondary} h-8 text-xs`}>
              {acc.role} demo
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-gray-400">
          Password: <span className="font-mono">Seeded@123</span>
        </p>
      </div>
    </AuthShell>
  );
};

export default Login;

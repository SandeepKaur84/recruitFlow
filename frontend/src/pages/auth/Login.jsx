// ─── Login.jsx ────────────────────────────────────────────────────────────────
import React, { useState } from "react";
import { Building2, Eye, EyeOff, Lock, Mail, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import useInput from "../../hooks/useInput";

/* ─── Reusable inline grid background ──────────────────────────────────────── */
const gridBgStyle = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg width='40' height='40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v40H0z' fill='none'/%3E%3Cpath d='M0 0v40M40 0v40M0 0h40M0 40h40' stroke='black' stroke-width='0.5' stroke-opacity='0.04'/%3E%3C/svg%3E\")",
};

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

  return (
    <>
      <section className="min-h-screen bg-white">
        <div className="mx-auto grid min-h-screen max-w-[1440px] lg:grid-cols-[1.15fr_560px]">

          {/* ── Left panel ─────────────────────────────────────────────────── */}
          <div
            className="relative hidden overflow-hidden border-r border-gray-100 bg-gradient-to-br from-gray-50 via-orange-50/20 to-gray-50 lg:flex lg:flex-col lg:justify-between lg:p-12"
            style={gridBgStyle}
          >
            {/* Blob decoration */}
            <div className="pointer-events-none absolute top-0 right-0 h-[500px] w-[500px] bg-gradient-to-br from-orange-100/40 via-orange-50/20 blur-3xl" />
            <div className="pointer-events-none absolute bottom-0 left-0 h-[400px] w-[400px] bg-gradient-to-tr from-gray-100/30 via-gray-50/20 blur-3xl" />

            <div className="relative z-10">
              {/* Logo */}
              <Link to="/" className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-600 shadow-lg">
                  <Building2 className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-semibold tracking-tight text-gray-900">
                  RecruitFlow
                </span>
              </Link>

              <div className="mt-16 max-w-xl">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 rounded-full bg-orange-100 border border-orange-200 px-4 py-2 text-xs font-semibold uppercase tracking-tight text-orange-600 shadow-sm">
                  <Sparkles className="h-3.5 w-3.5" />
                  Recruitment App
                </div>

                <h1 className="mt-5 text-5xl font-bold uppercase leading-[1.1] text-gray-900 sm:text-6xl">
                  Manage every hire<br />
                  <span className="bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">
                    with focus.
                  </span>
                </h1>
                <p className="mt-6 max-w-md text-base leading-relaxed text-gray-600">
                  Access candidates, requests, companies, and hiring history
                  from a clean operational workspace.
                </p>
              </div>

              {/* Trust badges */}
              <div className="mt-12 flex flex-wrap gap-4">
                {["No credit card required", "Free plan available", "5‑minute setup"].map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500">
                    <CheckCircle2 className="h-3.5 w-3.5 text-orange-500" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <p className="relative z-10 text-sm text-gray-500">
              Neutral chrome. Clear actions. Faster daily work.
            </p>
          </div>

          {/* ── Right panel – form ──────────────────────────────────────────── */}
          <div className="flex items-center justify-center px-4 py-10 sm:px-6 lg:px-10">
            <div className="w-full max-w-md">

              {/* Mobile logo */}
              <div className="mb-10 lg:hidden">
                <Link to="/" className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-600 shadow-lg">
                    <Building2 className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-[15px] font-semibold text-gray-900">RecruitFlow</p>
                    <p className="text-sm text-gray-500">Hiring operations</p>
                  </div>
                </Link>
              </div>

              {/* Heading */}
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                  Welcome back
                </p>
                <h2 className="mt-2 text-2xl font-semibold leading-none text-gray-900 sm:text-3xl">
                  Sign in
                </h2>
                <p className="mt-3 text-sm text-gray-500">
                  Enter your account details to continue.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleLogin} className="mt-8 space-y-5">

                {/* Email */}
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                    <input
                      type="email"
                      placeholder="you@example.com"
                      className="h-12 w-full rounded-xl border border-transparent bg-gray-100 py-3 pl-11 pr-4 text-[15px] text-gray-900 outline-none transition placeholder:text-gray-500 focus:border-orange-500 focus:bg-white focus:ring-[12px] focus:ring-orange-50"
                      {...email.bind}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-xs font-medium text-red-500">{errors.email}</p>
                  )}
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      className="h-12 w-full rounded-xl border border-transparent bg-gray-100 py-3 pl-11 pr-12 text-[15px] text-gray-900 outline-none transition placeholder:text-gray-500 focus:border-orange-500 focus:bg-white focus:ring-[12px] focus:ring-orange-50"
                      {...password.bind}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white text-gray-900 transition hover:bg-gray-900 hover:text-white"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-xs font-medium text-red-500">{errors.password}</p>
                  )}
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gray-900 px-6 text-sm font-semibold uppercase tracking-tight text-white shadow-xl transition-all hover:bg-black hover:shadow-2xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Signing in…" : "Sign In"}
                  {!submitting && (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white">
                      <ArrowRight className="h-4 w-4 text-gray-900 transition-transform group-hover:translate-x-1 group-hover:scale-110" />
                    </span>
                  )}
                </button>

                <p className="text-center text-sm text-gray-500">
                  Don't have an account?{" "}
                  <Link
                    to="/register"
                    className="font-medium text-orange-600 underline underline-offset-4"
                  >
                    Create one
                  </Link>
                </p>
              </form>
            </div>
          </div>
        </div>
      </section>

      <Toaster toastOptions={{ style: { whiteSpace: "nowrap" } }} />
    </>
  );
};

export default Login;
// ─── Register.jsx ─────────────────────────────────────────────────────────────
import React, { useState } from "react";
import {
  Building2,
  Code,
  Eye,
  EyeOff,
  Info,
  Lock,
  Mail,
  User,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import api from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import useInput from "../../hooks/useInput";

/* ─── Reusable inline grid background ──────────────────────────────────────── */
const gridBgStyle = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg width='40' height='40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v40H0z' fill='none'/%3E%3Cpath d='M0 0v40M40 0v40M0 0h40M0 40h40' stroke='black' stroke-width='0.5' stroke-opacity='0.04'/%3E%3C/svg%3E\")",
};

const Register = () => {
  const navigate = useNavigate();
  const { verify } = useAuth();

  const name = useInput("");
  const email = useInput("");
  const password = useInput("");
  const confirmPassword = useInput("");
  const skills = useInput("");

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name.value || name.value.trim().length < 2)
      nextErrors.name = "Name must be at least 2 characters.";
    if (!email.value || !emailRegex.test(email.value))
      nextErrors.email = "Please enter a valid email.";
    if (!password.value || password.value.length < 6)
      nextErrors.password = "Password must be at least 6 characters.";
    else {
      if (!/[A-Z]/.test(password.value))
        nextErrors.password = "Password must include an uppercase letter.";
      else if (!/[a-z]/.test(password.value))
        nextErrors.password = "Password must include a lowercase letter.";
      else if (!/[0-9]/.test(password.value))
        nextErrors.password = "Password must include a digit.";
      else if (!/[!@#$%^&*(),.?\":{}|<>]/.test(password.value))
        nextErrors.password = "Password must include a special character.";
    }
    if (!confirmPassword.value)
      nextErrors.confirmPassword = "Please confirm your password.";
    else if (password.value !== confirmPassword.value)
      nextErrors.confirmPassword = "Passwords do not match.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      setSubmitting(true);
      const skillsArray = skills.value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const response = await api.post("/auth/register", {
        name: name.value.trim(),
        email: email.value.trim(),
        password: password.value,
        skills: skillsArray,
      });

      if (response?.data?.success) {
        toast.success(response.data.message || "Account created successfully.");
        await verify();
        navigate("/dashboard");
      }
    } catch (err) {
      const message = err?.response?.data?.message || "Registration failed.";
      setErrors((prev) => ({ ...prev, server: message }));
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="min-h-screen bg-white">
        <div className="mx-auto grid min-h-screen max-w-[1440px] lg:grid-cols-[1.1fr_600px]">

          {/* ── Left panel ─────────────────────────────────────────────────── */}
          <div
            className="relative hidden overflow-hidden border-r border-gray-100 bg-gradient-to-br from-gray-50 via-orange-50/20 to-gray-50 lg:flex lg:flex-col lg:justify-between lg:p-12"
            style={gridBgStyle}
          >
            {/* Blob decorations */}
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
                  Free to start
                </div>

                <h1 className="mt-5 text-5xl font-bold uppercase leading-[1.1] text-gray-900 sm:text-6xl">
                  Set up your<br />
                  <span className="bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">
                    talent pipeline.
                  </span>
                </h1>
                <p className="mt-6 max-w-md text-base leading-relaxed text-gray-600">
                  Create your account to manage recruitment, send requests, and
                  track hiring from one clean interface.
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
              Built for steady, high‑frequency hiring.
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
                  New account
                </p>
                <h2 className="mt-2 text-2xl font-semibold leading-none text-gray-900 sm:text-3xl">
                  Create your account
                </h2>
                <p className="mt-3 text-sm text-gray-500">
                  Start your recruitment workspace.
                </p>
              </div>

              <form onSubmit={handleRegister} className="mt-8 space-y-5">

                {/* Name */}
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">Name</label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                    <input
                      type="text"
                      placeholder="John Doe"
                      className="h-12 w-full rounded-xl border border-transparent bg-gray-100 py-3 pl-11 pr-4 text-[15px] text-gray-900 outline-none transition placeholder:text-gray-500 focus:border-orange-500 focus:bg-white focus:ring-[12px] focus:ring-orange-50"
                      {...name.bind}
                    />
                  </div>
                  {errors.name && <p className="text-xs font-medium text-red-500">{errors.name}</p>}
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">Email</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                    <input
                      type="email"
                      placeholder="you@example.com"
                      className="h-12 w-full rounded-xl border border-transparent bg-gray-100 py-3 pl-11 pr-4 text-[15px] text-gray-900 outline-none transition placeholder:text-gray-500 focus:border-orange-500 focus:bg-white focus:ring-[12px] focus:ring-orange-50"
                      {...email.bind}
                    />
                  </div>
                  {errors.email && <p className="text-xs font-medium text-red-500">{errors.email}</p>}
                </div>

                {/* Skills */}
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                    Skills (comma‑separated)
                  </label>
                  <div className="relative">
                    <Code className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                    <input
                      type="text"
                      placeholder="e.g. React, Node.js, MongoDB"
                      className="h-12 w-full rounded-xl border border-transparent bg-gray-100 py-3 pl-11 pr-4 text-[15px] text-gray-900 outline-none transition placeholder:text-gray-500 focus:border-orange-500 focus:bg-white focus:ring-[12px] focus:ring-orange-50"
                      {...skills.bind}
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">Password</label>
                  <div className="rounded-xl border border-orange-100 bg-orange-50/60 p-4">
                    <div className="flex items-start gap-3">
                      <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                      <p className="text-xs leading-5 text-gray-600">
                        Use at least 6 characters with 1 uppercase, 1 lowercase,
                        1 number, and 1 special character.
                      </p>
                    </div>
                  </div>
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
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.password && <p className="text-xs font-medium text-red-500">{errors.password}</p>}
                </div>

                {/* Confirm password */}
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                    Confirm password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Re-enter password"
                      className="h-12 w-full rounded-xl border border-transparent bg-gray-100 py-3 pl-11 pr-12 text-[15px] text-gray-900 outline-none transition placeholder:text-gray-500 focus:border-orange-500 focus:bg-white focus:ring-[12px] focus:ring-orange-50"
                      {...confirmPassword.bind}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white text-gray-900 transition hover:bg-gray-900 hover:text-white"
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-xs font-medium text-red-500">{errors.confirmPassword}</p>
                  )}
                </div>

                {errors.server && (
                  <p className="text-xs font-medium text-red-500">{errors.server}</p>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gray-900 px-6 text-sm font-semibold uppercase tracking-tight text-white shadow-xl transition-all hover:bg-black hover:shadow-2xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Creating…" : "Create Account"}
                  {!submitting && (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white">
                      <ArrowRight className="h-4 w-4 text-gray-900 transition-transform group-hover:translate-x-1 group-hover:scale-110" />
                    </span>
                  )}
                </button>

                <p className="text-center text-sm text-gray-500">
                  Already have an account?{" "}
                  <Link
                    to="/login"
                    className="font-medium text-orange-600 underline underline-offset-4"
                  >
                    Sign in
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

export default Register;
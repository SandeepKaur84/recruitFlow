// ─── Register.jsx ─────────────────────────────────────────────────────────────
import React, { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  Circle,
  Code,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import useInput from "../../hooks/useInput";
import { btn } from "../../components/ui";

const gridBgStyle = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg width='40' height='40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v40H0z' fill='none'/%3E%3Cpath d='M0 0v40M40 0v40M0 0h40M0 40h40' stroke='black' stroke-width='0.5' stroke-opacity='0.04'/%3E%3C/svg%3E\")",
};

const inputCls = (hasError, extra = "") =>
  `h-11 w-full rounded-lg border bg-white py-2.5 pl-10 text-[15px] text-gray-900 outline-none transition placeholder:text-gray-400 focus:ring-4 ${
    hasError
      ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100"
      : "border-gray-300 focus:border-orange-500 focus:ring-orange-100"
  } ${extra}`;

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

const FieldError = ({ children }) =>
  children ? (
    <p className="text-sm font-medium text-rose-600" role="alert">
      {children}
    </p>
  ) : null;

const Label = ({ htmlFor, children, optional }) => (
  <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700">
    {children}
    {optional && <span className="ml-1 font-normal text-gray-400">(optional)</span>}
  </label>
);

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
      else if (!/[!@#$%^&*(),.?":{}|<>]/.test(password.value))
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

  // Live password checklist (same rules as validate()).
  const pw = password.value || "";
  const pwRules = [
    { ok: pw.length >= 6, text: "At least 6 characters" },
    { ok: /[A-Z]/.test(pw), text: "One uppercase letter" },
    { ok: /[a-z]/.test(pw), text: "One lowercase letter" },
    { ok: /[0-9]/.test(pw), text: "One number" },
    { ok: /[!@#$%^&*(),.?":{}|<>]/.test(pw), text: "One special character (e.g. @ # !)" },
  ];

  const skillPreview = skills.value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <section className="min-h-screen bg-white">
      <div className="mx-auto grid min-h-screen max-w-[1440px] lg:grid-cols-[1.1fr_600px]">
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
                Get discovered by
                <br />
                <span className="bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">
                  the right recruiters.
                </span>
              </h1>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-gray-600">
                Create a free candidate profile, list your skills, apply to
                companies and receive job offers from recruiters.
              </p>
            </div>

            <ol className="mt-10 space-y-4">
              {[
                ["Create your profile", "Add your name and the skills you are good at."],
                ["Get job offers", "Recruiters find you by skill and send you offers."],
                ["Apply and get hired", "Apply to companies directly and track every step."],
              ].map(([title, text], i) => (
                <li key={title} className="flex items-start gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-500 text-sm font-semibold text-white">
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-semibold text-gray-900">{title}</span>
                    <span className="block text-sm text-gray-600">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <p className="relative z-10 text-sm text-gray-500">
            Recruiter accounts are created by an admin.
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
                Create your candidate account
              </h2>
              <p className="mt-2 text-[15px] text-gray-600">
                It takes less than a minute. Fields marked <span className="text-rose-500">*</span> are required.
              </p>
            </div>

            <form onSubmit={handleRegister} noValidate className="mt-8 space-y-5">
              {errors.server && (
                <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700" role="alert">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  {errors.server}
                </div>
              )}

              {/* Name */}
              <div className="space-y-1.5">
                <Label htmlFor="reg-name">
                  Full name <span className="text-rose-500">*</span>
                </Label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    id="reg-name"
                    type="text"
                    autoComplete="name"
                    placeholder="e.g. Priya Sharma"
                    aria-invalid={!!errors.name}
                    className={inputCls(errors.name, "pr-3.5")}
                    {...name.bind}
                  />
                </div>
                <FieldError>{errors.name}</FieldError>
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <Label htmlFor="reg-email">
                  Email address <span className="text-rose-500">*</span>
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={!!errors.email}
                    className={inputCls(errors.email, "pr-3.5")}
                    {...email.bind}
                  />
                </div>
                <FieldError>{errors.email}</FieldError>
              </div>

              {/* Skills */}
              <div className="space-y-1.5">
                <Label htmlFor="reg-skills" optional>
                  Skills
                </Label>
                <div className="relative">
                  <Code className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    id="reg-skills"
                    type="text"
                    placeholder="e.g. React, Node.js, MongoDB"
                    className={inputCls(false, "pr-3.5")}
                    {...skills.bind}
                  />
                </div>
                {skillPreview.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {skillPreview.map((s, i) => (
                      <span
                        key={`${s}-${i}`}
                        className="inline-flex items-center rounded-md bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-700 ring-1 ring-inset ring-orange-200"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    Separate skills with commas. Recruiters search by these.
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <Label htmlFor="reg-password">
                  Password <span className="text-rose-500">*</span>
                </Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Create a password"
                    aria-invalid={!!errors.password}
                    className={inputCls(errors.password, "pr-11")}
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
                <FieldError>{errors.password}</FieldError>
                <ul className="grid grid-cols-1 gap-x-4 gap-y-1 pt-1 sm:grid-cols-2">
                  {pwRules.map((r) => (
                    <li
                      key={r.text}
                      className={`flex items-center gap-1.5 text-sm ${r.ok ? "text-emerald-700" : "text-gray-500"}`}
                    >
                      {r.ok ? (
                        <Check className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 shrink-0" />
                      )}
                      {r.text}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Confirm password */}
              <div className="space-y-1.5">
                <Label htmlFor="reg-confirm">
                  Confirm password <span className="text-rose-500">*</span>
                </Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                  <input
                    id="reg-confirm"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Type the password again"
                    aria-invalid={!!errors.confirmPassword}
                    className={inputCls(errors.confirmPassword, "pr-11")}
                    {...confirmPassword.bind}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                    title={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <FieldError>{errors.confirmPassword}</FieldError>
                {!errors.confirmPassword &&
                  confirmPassword.value &&
                  confirmPassword.value === password.value && (
                    <p className="flex items-center gap-1.5 text-sm text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" /> Passwords match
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
                    Creating your account…
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <p className="text-center text-sm text-gray-600">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-orange-600 underline-offset-4 hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Register;

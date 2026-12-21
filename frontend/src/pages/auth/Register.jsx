import React, { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import useInput from "../../hooks/useInput";
import { baseInputClass } from "../../components/FormFields";
import { btn } from "../../components/ui";
import { AuthShell } from "./Login";

const errCls = "border-rose-400 focus:border-rose-500 focus:ring-rose-100";

const Field = ({ id, label, optional, error, hint, children }) => (
  <div className="space-y-1.5">
    <label htmlFor={id} className="block text-sm font-medium text-gray-700">
      {label}
      {optional && <span className="ml-1 font-normal text-gray-400">(optional)</span>}
    </label>
    {children}
    {error ? <p className="text-xs text-rose-600">{error}</p> : hint}
  </div>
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
    if (!name.value || name.value.trim().length < 2) nextErrors.name = "Name must be at least 2 characters.";
    if (!email.value || !emailRegex.test(email.value)) nextErrors.email = "Please enter a valid email.";
    if (!password.value || password.value.length < 6) nextErrors.password = "Password must be at least 6 characters.";
    else {
      if (!/[A-Z]/.test(password.value)) nextErrors.password = "Password must include an uppercase letter.";
      else if (!/[a-z]/.test(password.value)) nextErrors.password = "Password must include a lowercase letter.";
      else if (!/[0-9]/.test(password.value)) nextErrors.password = "Password must include a digit.";
      else if (!/[!@#$%^&*(),.?":{}|<>]/.test(password.value))
        nextErrors.password = "Password must include a special character.";
    }
    if (!confirmPassword.value) nextErrors.confirmPassword = "Please confirm your password.";
    else if (password.value !== confirmPassword.value) nextErrors.confirmPassword = "Passwords do not match.";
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

  // Live password rules (same rules as validate()).
  const pw = password.value || "";
  const pwRules = [
    { ok: pw.length >= 6, text: "6+ chars" },
    { ok: /[A-Z]/.test(pw), text: "uppercase" },
    { ok: /[a-z]/.test(pw), text: "lowercase" },
    { ok: /[0-9]/.test(pw), text: "number" },
    { ok: /[!@#$%^&*(),.?":{}|<>]/.test(pw), text: "symbol" },
  ];

  const PwToggle = ({ shown, onClick }) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={shown ? "Hide password" : "Show password"}
      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:text-gray-700"
    >
      {shown ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  );

  return (
    <AuthShell
      title="Create your account"
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-gray-900 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleRegister} noValidate className="space-y-4">
        {errors.server && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
            {errors.server}
          </p>
        )}

        <Field id="reg-name" label="Full name" error={errors.name}>
          <input
            id="reg-name"
            type="text"
            autoComplete="name"
            aria-invalid={!!errors.name}
            {...name.bind}
            className={`${baseInputClass} ${errors.name ? errCls : ""}`}
          />
        </Field>

        <Field id="reg-email" label="Email" error={errors.email}>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
            {...email.bind}
            className={`${baseInputClass} ${errors.email ? errCls : ""}`}
          />
        </Field>

        <Field
          id="reg-skills"
          label="Skills"
          optional
          hint={<p className="text-xs text-gray-400">Comma separated, e.g. React, Node.js</p>}
        >
          <input id="reg-skills" type="text" {...skills.bind} className={baseInputClass} />
        </Field>

        <Field
          id="reg-password"
          label="Password"
          error={errors.password}
          hint={
            <p className="flex flex-wrap gap-x-2 text-xs">
              {pwRules.map((r) => (
                <span key={r.text} className={r.ok ? "text-emerald-600" : "text-gray-400"}>
                  {r.ok ? "✓ " : ""}
                  {r.text}
                </span>
              ))}
            </p>
          }
        >
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              {...password.bind}
              className={`${baseInputClass} pr-10 ${errors.password ? errCls : ""}`}
            />
            <PwToggle shown={showPassword} onClick={() => setShowPassword((p) => !p)} />
          </div>
        </Field>

        <Field id="reg-confirm" label="Confirm password" error={errors.confirmPassword}>
          <div className="relative">
            <input
              id="reg-confirm"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              aria-invalid={!!errors.confirmPassword}
              {...confirmPassword.bind}
              className={`${baseInputClass} pr-10 ${errors.confirmPassword ? errCls : ""}`}
            />
            <PwToggle shown={showConfirmPassword} onClick={() => setShowConfirmPassword((p) => !p)} />
          </div>
        </Field>

        <button type="submit" disabled={submitting} className={`${btn.primary} h-10 w-full`}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {submitting ? "Creating account…" : "Create account"}
        </button>
      </form>
    </AuthShell>
  );
};

export default Register;

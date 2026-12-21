// ─── Landing.jsx ──────────────────────────────────────────────────────────────
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  Users,
  ClipboardList,
  Activity,
  BarChart3,
  Bell,
  ChevronRight,
  CheckCircle2,
  Menu,
  X,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  MapPin,
  TrendingUp,
  CreditCard,
  Layers,
  Search,
} from "lucide-react";
import api from "../services/api";

/* ─── Reusable inline grid background (40px × 40px, opacity 0.04) ──────────── */
const gridBgStyle = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg width='40' height='40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v40H0z' fill='none'/%3E%3Cpath d='M0 0v40M40 0v40M0 0h40M0 40h40' stroke='black' stroke-width='0.5' stroke-opacity='0.04'/%3E%3C/svg%3E\")",
};

/* ─── Data arrays ──────────────────────────────────────────────────────────── */
const stats = [
  { value: "2,400+", label: "Deals Tracked" },
  { value: "18k+", label: "Contacts Managed" },
  { value: "₹340Cr+", label: "Revenue Logged" },
  { value: "99.9%", label: "Uptime Guaranteed" },
];

const features = [
  {
    icon: <Users className="h-5 w-5 text-white" />,
    title: "Candidate Database",
    desc: "Store resumes, skills, and hiring status in one searchable archive. Segment by role, experience, and availability.",
  },
  {
    icon: <Building2 className="h-5 w-5 text-white" />,
    title: "Company Profiles",
    desc: "Maintain detailed company records, active job openings, and hiring history for each partner organisation.",
  },
  {
    icon: <ClipboardList className="h-5 w-5 text-white" />,
    title: "Smart Requests",
    desc: "Send recruitment requests with job details and required skills. Candidates can accept or reject instantly.",
  },
  {
    icon: <Activity className="h-5 w-5 text-white" />,
    title: "Pipeline Tracking",
    desc: "Visualise every hiring request from pending to accepted, rejected, or confirmed placement.",
  },
  {
    icon: <BarChart3 className="h-5 w-5 text-white" />,
    title: "Analytics Dashboard",
    desc: "Real‑time stats on hires, recruiter performance, and pipeline health – all in a single view.",
  },
  {
    icon: <Bell className="h-5 w-5 text-white" />,
    title: "Instant Notifications",
    desc: "Stay updated when a candidate accepts, a request is sent, or a hiring is confirmed.",
  },
];

const steps = [
  {
    step: "01",
    title: "Create Your Account",
    desc: "Sign up as a recruiter, admin, or candidate in under a minute.",
  },
  {
    step: "02",
    title: "Add Candidates & Companies",
    desc: "Populate your talent pool and partner organisations directly from the dashboard.",
  },
  {
    step: "03",
    title: "Send Targeted Requests",
    desc: "Match the right candidate to the right job and send a formal recruitment request.",
  },
  {
    step: "04",
    title: "Track & Hire",
    desc: "Monitor responses, manage interviews, and confirm placements – all in one place.",
  },
];

const useCases = [
  {
    icon: <Users className="h-6 w-6 text-gray-600" />,
    title: "Staffing Agencies",
    desc: "Run your entire recruitment pipeline – from sourcing candidates to closing placements – without scattered spreadsheets.",
    tags: ["Pipeline", "Client Management", "Placements"],
  },
  {
    icon: <Building2 className="h-6 w-6 text-gray-600" />,
    title: "In‑house HR Teams",
    desc: "Streamline internal hiring, manage multiple departments, and maintain a centralised candidate database.",
    tags: ["Job Postings", "Collaboration", "Reporting"],
  },
  {
    icon: <TrendingUp className="h-6 w-6 text-gray-600" />,
    title: "Freelance Recruiters",
    desc: "Track your own leads, follow ups, and client communications without losing context across different mandates.",
    tags: ["Lead Tracking", "Follow‑ups", "Commissions"],
  },
  {
    icon: <ShieldCheck className="h-6 w-6 text-gray-600" />,
    title: "Compliance‑heavy Sectors",
    desc: "Keep an audit trail of every request, acceptance, and rejection for compliance and reporting.",
    tags: ["Audit Logs", "Data Privacy", "Role‑based Access"],
  },
];

const plans = [
  {
    name: "Starter",
    price: "Free",
    desc: "For solo recruiters and small teams",
    features: [
      "Up to 3 recruiters",
      "100 candidates",
      "Basic request pipeline",
      "Email support",
    ],
    cta: "Get Started",
    highlight: false,
  },
  {
    name: "Pro",
    price: "₹1,499",
    per: "/mo",
    desc: "For growing agencies",
    features: [
      "Unlimited recruiters",
      "Unlimited candidates & companies",
      "Full pipeline & analytics",
      "Priority support",
      "CSV import/export",
    ],
    cta: "Start Free Trial",
    highlight: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    desc: "For large enterprises",
    features: [
      "Everything in Pro",
      "Custom integrations",
      "Dedicated account manager",
      "SLA guarantee",
    ],
    cta: "Contact Us",
    highlight: false,
  },
];

/* ─── Reusable Navbar ────────────────────────────────────────────────────────── */
const Navbar = ({ isAuth }) => {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed inset-x-0 top-0 z-50 border-b border-gray-100 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          {/* Icon box – primary gradient + shadow */}
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-600 shadow-lg sm:h-12 sm:w-12">
            <Building2 className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-gray-900 sm:text-xl">
            Recruit<span className="text-orange-500">Flow</span>
          </span>
        </div>

        <div className="hidden items-center gap-6 text-sm font-medium text-gray-600 md:flex">
          <a href="#features" className="transition-colors hover:text-gray-900">
            Features
          </a>
          <a
            href="#how-it-works"
            className="transition-colors hover:text-gray-900"
          >
            How It Works
          </a>
          <a
            href="#built-for"
            className="transition-colors hover:text-gray-900"
          >
            Who It's For
          </a>
          <a href="#pricing" className="transition-colors hover:text-gray-900">
            Pricing
          </a>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {isAuth ? (
            <Link
              to="/dashboard"
              className="inline-flex h-11 items-center rounded-full bg-gray-900 px-6 text-sm font-semibold text-white transition-all hover:bg-black hover:shadow-2xl"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full bg-gray-100 px-5 py-2.5 text-sm font-medium text-gray-900 transition hover:bg-gray-900 hover:text-white"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="inline-flex h-11 items-center rounded-full bg-gray-900 px-6 text-sm font-semibold text-white transition-all hover:bg-black hover:shadow-2xl"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? (
            <X className="h-5 w-5 text-gray-900" />
          ) : (
            <Menu className="h-5 w-5 text-gray-900" />
          )}
        </button>
      </div>

      {open && (
        <div className="border-t border-gray-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium text-gray-500">
            <a href="#features" onClick={() => setOpen(false)}>
              Features
            </a>
            <a href="#how-it-works" onClick={() => setOpen(false)}>
              How It Works
            </a>
            <a href="#built-for" onClick={() => setOpen(false)}>
              Who It's For
            </a>
            <a href="#pricing" onClick={() => setOpen(false)}>
              Pricing
            </a>
            <hr className="border-gray-100" />
            <Link to="/login" onClick={() => setOpen(false)}>
              Sign In
            </Link>
            <Link to="/register" onClick={() => setOpen(false)}>
              Get Started
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

/* ─── Hero Section ──────────────────────────────────────────────────────────── */
const HeroSection = ({ isAuth }) => (
  <section
    className="relative flex min-h-screen items-center bg-white px-4 pt-28 sm:pt-32"
    style={gridBgStyle}
  >
    {/* Top-right blob decoration */}
    <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-gradient-to-br from-orange-100/40 via-orange-50/20 blur-3xl animate-pulse pointer-events-none" />

    <div className="relative z-10 mx-auto max-w-4xl text-center">
      {/* Badge – orange light variant */}
      <div className="inline-flex items-center gap-2 rounded-full bg-orange-100 border border-orange-200 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-orange-600 shadow-sm">
        <Sparkles className="h-3.5 w-3.5" />
        RecruitFlow · Recruitment for modern teams
      </div>

      <h1 className="mt-6 text-5xl font-bold tracking-tight leading-[1.1] text-gray-900 sm:text-6xl md:text-7xl">
        Hire better,
        <br />
        <span className="bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">
          faster.
        </span>
      </h1>

      <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-gray-600 sm:text-xl">
        Connect recruiters with the right candidates, manage requests, and track
        hiring history – all in one minimal workspace.
      </p>

      <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
        {isAuth ? (
          <Link
            to="/dashboard"
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-gray-900 px-8 py-4 text-sm font-semibold text-white shadow-xl transition-all hover:bg-black hover:shadow-2xl"
          >
            Dashboard
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white">
              <ArrowRight className="h-4 w-4 text-gray-900 transition-transform group-hover:translate-x-1 group-hover:scale-110" />
            </span>
          </Link>
        ) : (
          <Link
            to="/register"
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-gray-900 px-8 py-4 text-sm font-semibold text-white shadow-xl transition-all hover:bg-black hover:shadow-2xl"
          >
            Create Account
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white">
              <ArrowRight className="h-4 w-4 text-gray-900 transition-transform group-hover:translate-x-1 group-hover:scale-110" />
            </span>
          </Link>
        )}

        <a
          href="#how-it-works"
          className="inline-flex h-12 items-center rounded-full bg-gray-100 px-8 text-sm font-medium text-gray-900 transition hover:bg-gray-900 hover:text-white"
        >
          See How It Works
        </a>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-gray-500">
        {[
          "Free for candidates",
          "Separate admin, recruiter & candidate views",
          "Works on any device",
        ].map((item) => (
          <span key={item} className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-orange-500" />
            {item}
          </span>
        ))}
      </div>
    </div>
  </section>
);

/* ─── Stats Strip (dark section) ────────────────────────────────────────────── */
const StatsStrip = () => (
  <section className="bg-gradient-to-br from-gray-900 via-black to-gray-900 py-16 sm:py-24">
    <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 text-center sm:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="space-y-2">
          <p className="text-4xl font-bold text-white">{s.value}</p>
          <p className="text-sm font-medium text-gray-300">
            {s.label}
          </p>
        </div>
      ))}
    </div>
  </section>
);

/* ─── Features Section ──────────────────────────────────────────────────────── */
const FeaturesSection = () => (
  <section id="features" className="bg-white py-16 sm:py-24">
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Features
        </p>
        <h2 className="mt-3 text-3xl font-bold leading-[1.1] text-gray-900 sm:text-4xl">
          Everything your recruitment team needs
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-base text-gray-600 sm:text-lg">
          Built for agencies and internal HR tired of juggling spreadsheets,
          emails, and WhatsApp.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <div
            key={f.title}
            className="group rounded-2xl border-2 border-gray-100 bg-white p-6 shadow-lg transition-all hover:border-orange-200 hover:shadow-xl sm:p-8"
          >
            {/* Icon box – primary gradient, size md */}
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 shadow-lg sm:h-12 sm:w-12">
              {f.icon}
            </div>
            <h3 className="mt-5 text-lg font-semibold text-gray-900 sm:text-2xl">
              {f.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-gray-600">
              {f.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ─── How It Works Section (accent background) ──────────────────────────────── */
const HowItWorksSection = () => (
  <section
    id="how-it-works"
    className="bg-gradient-to-br from-gray-50 via-orange-50/20 to-gray-50 py-16 sm:py-24"
  >
    <div className="mx-auto max-w-5xl px-4 sm:px-6">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Process
        </p>
        <h2 className="mt-3 text-3xl font-bold leading-[1.1] text-gray-900 sm:text-4xl">
          Up and running in 4 steps
        </h2>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {steps.map((s) => (
          <div
            key={s.step}
            className="group rounded-2xl border-2 border-gray-100 bg-white p-6 shadow-lg transition-all hover:border-orange-200 hover:shadow-xl sm:p-8"
          >
            <p className="text-3xl font-bold text-gray-200">{s.step}</p>
            <h3 className="mt-4 text-lg font-semibold text-gray-900 sm:text-2xl">
              {s.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-gray-600">
              {s.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ─── Built For Section (use cases) ────────────────────────────────────────── */
const BuiltForSection = () => (
  <section id="built-for" className="bg-white py-16 sm:py-24">
    <div className="mx-auto max-w-5xl px-4 sm:px-6">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Use Cases
        </p>
        <h2 className="mt-3 text-3xl font-bold leading-[1.1] text-gray-900 sm:text-4xl">
          Built for every recruitment scenario
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-base text-gray-600 sm:text-lg">
          Whether you're an independent recruiter or a 50‑person agency –
          RecruitFlow adapts to your workflow.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {useCases.map((u) => (
          <div
            key={u.title}
            className="group rounded-2xl border-2 border-gray-100 bg-white p-6 shadow-lg transition-all hover:border-orange-200 hover:shadow-xl sm:p-8"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-100 to-orange-50 shadow-sm sm:h-12 sm:w-12">
                {u.icon}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 sm:text-2xl">
                {u.title}
              </h3>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-gray-600">
              {u.desc}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {u.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-gray-100 border border-gray-200 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-gray-700"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ─── Pricing Section (highlighted card uses dark gradient) ───────────────── */
const PricingSection = () => (
  <section
    id="pricing"
    className="bg-gradient-to-br from-gray-50 via-white to-gray-50 py-16 sm:py-24"
  >
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Pricing
        </p>
        <h2 className="mt-3 text-3xl font-bold leading-[1.1] text-gray-900 sm:text-4xl">
          Simple, transparent pricing
        </h2>
        <p className="mt-4 text-base text-gray-600 sm:text-lg">
          No hidden fees. Cancel anytime.
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`relative rounded-2xl p-8 sm:p-10 ${
              plan.highlight
                ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 shadow-2xl"
                : "border-2 border-gray-100 bg-white shadow-lg"
            }`}
          >
            {plan.highlight && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-orange-500 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-white shadow-lg">
                Most Popular
              </div>
            )}

            <p
              className={`text-xs font-semibold uppercase tracking-wider ${plan.highlight ? "text-gray-300" : "text-gray-600"}`}
            >
              {plan.name}
            </p>

            <div className="mt-4 flex items-end gap-1">
              <span
                className={`text-4xl font-bold ${plan.highlight ? "text-white" : "text-gray-900"}`}
              >
                {plan.price}
              </span>
              {plan.per && (
                <span
                  className={`text-sm mb-1 ${plan.highlight ? "text-gray-300" : "text-gray-600"}`}
                >
                  {plan.per}
                </span>
              )}
            </div>
            <p
              className={`mt-3 text-sm ${plan.highlight ? "text-gray-300" : "text-gray-600"}`}
            >
              {plan.desc}
            </p>

            <ul className="mt-8 space-y-3">
              {plan.features.map((feat) => (
                <li
                  key={feat}
                  className={`flex items-start gap-3 text-sm ${
                    plan.highlight ? "text-gray-300" : "text-gray-600"
                  }`}
                >
                  <CheckCircle2
                    className={`mt-0.5 h-4 w-4 shrink-0 ${plan.highlight ? "text-orange-400" : "text-orange-500"}`}
                  />
                  {feat}
                </li>
              ))}
            </ul>

            <Link
              to="/register"
              className={`mt-10 flex h-12 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold transition-all ${
                plan.highlight
                  ? "bg-white text-gray-900 shadow-xl hover:bg-gray-100"
                  : "bg-gray-900 text-white shadow-xl hover:bg-black hover:shadow-2xl"
              }`}
            >
              {plan.cta}
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  </section>
);

/* ─── Final CTA Section (gradient cta section with grid) ─────────────────── */
const CTASection = ({ isAuth }) => (
  <section
    className="relative bg-gradient-to-br from-orange-500 via-orange-600 to-red-600 py-16 sm:py-24"
    style={gridBgStyle}
  >
    {/* Removed the white overlay – now only the subtle dark grid from gridBgStyle exists */}

    <div className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6">
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm sm:h-14 sm:w-14">
        <Building2 className="h-5 w-5 text-white sm:h-6 sm:w-6" />
      </div>
      {/* Text changed to dark gray for maximum contrast on the bright gradient */}
      <h2 className="mt-6 text-3xl font-bold leading-[1.1] text-gray-900 sm:text-4xl">
        Ready to transform your recruitment?
      </h2>
      <p className="mx-auto mt-4 max-w-xl text-base text-gray-800 sm:text-lg">
        Join hundreds of agencies and internal teams already closing faster with
        RecruitFlow.
      </p>

      <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
        {isAuth ? (
          <Link
            to="/dashboard"
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-white px-8 py-4 text-sm font-semibold text-gray-900 shadow-xl transition-all hover:shadow-2xl"
          >
            Dashboard
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-500">
              <ArrowRight className="h-4 w-4 text-white transition-transform group-hover:translate-x-1 group-hover:scale-110" />
            </span>
          </Link>
        ) : (
          <Link
            to="/register"
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-white px-8 py-4 text-sm font-semibold text-gray-900 shadow-xl transition-all hover:shadow-2xl"
          >
            Get Started Free
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-500">
              <ArrowRight className="h-4 w-4 text-white transition-transform group-hover:translate-x-1 group-hover:scale-110" />
            </span>
          </Link>
        )}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-gray-800">
        {[
          "Free for candidates",
          "Separate admin, recruiter & candidate views",
          "Works on any device",
        ].map((item) => (
          <span key={item} className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-gray-900" />
            {item}
          </span>
        ))}
      </div>
    </div>
  </section>
);

/* ─── Footer ────────────────────────────────────────────────────────────────── */
const Footer = () => (
  <footer className="bg-gradient-to-b from-gray-50 to-white border-t border-gray-100">
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
        {/* Brand column – 5 cols */}
        <div className="md:col-span-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-600 shadow-lg sm:h-12 sm:w-12">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-semibold text-gray-900 sm:text-xl">
              RecruitFlow
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-gray-500">
            Modern recruitment App for agencies and internal teams. Hire better,
            faster.
          </p>
        </div>

        {/* Product links – 4 cols */}
        <div className="md:col-span-4">
          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
            Product
          </p>
          <ul className="space-y-3 text-sm text-gray-600">
            <li>
              <a
                href="#features"
                className="hover:text-gray-900 transition-colors"
              >
                Features
              </a>
            </li>
            <li>
              <a
                href="#how-it-works"
                className="hover:text-gray-900 transition-colors"
              >
                How It Works
              </a>
            </li>
            <li>
              <a
                href="#built-for"
                className="hover:text-gray-900 transition-colors"
              >
                Who It's For
              </a>
            </li>
            <li>
              <a
                href="#pricing"
                className="hover:text-gray-900 transition-colors"
              >
                Pricing
              </a>
            </li>
          </ul>
        </div>

        {/* Account links – 3 cols */}
        <div className="md:col-span-3">
          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
            Account
          </p>
          <ul className="space-y-3 text-sm text-gray-600">
            <li>
              <Link
                to="/login"
                className="hover:text-gray-900 transition-colors"
              >
                Sign In
              </Link>
            </li>
            <li>
              <Link
                to="/register"
                className="hover:text-gray-900 transition-colors"
              >
                Get Started
              </Link>
            </li>
            <li>
              <Link
                to="/privacy"
                className="hover:text-gray-900 transition-colors"
              >
                Privacy Policy
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-12 border-t border-gray-200 pt-8 flex flex-col items-center justify-between gap-2 sm:flex-row">
        <p className="text-xs text-gray-500">
          © {new Date().getFullYear()} RecruitFlow. All rights reserved.
        </p>
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <a href="/" className="hover:text-gray-900 transition-colors">
            Terms
          </a>
          <Link to="/privacy" className="hover:text-gray-900 transition-colors">
            Privacy
          </Link>
        </div>
      </div>
    </div>
  </footer>
);

/* ─── Main Landing Component ───────────────────────────────────────────────── */
const Landing = () => {
  const [isAuth, setIsAuth] = useState(false);
  const rootRef = useRef(null);

  // Reveal each section with a soft fade/slide as it scrolls into view.
  useEffect(() => {
    const sections = rootRef.current?.querySelectorAll("section") || [];
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    sections.forEach((el, i) => {
      if (i === 0) return; // hero is visible immediately
      el.classList.add("reveal");
      io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const verify = async () => {
      try {
        await api.get("/auth/verify");
        setIsAuth(true);
      } catch {
        setIsAuth(false);
      }
    };
    verify();
  }, []);

  return (
    <div ref={rootRef} className="min-h-screen bg-white font-sans">
      <Navbar isAuth={isAuth} />
      <HeroSection isAuth={isAuth} />
      <StatsStrip />
      <FeaturesSection />
      <HowItWorksSection />
      <BuiltForSection />
      <PricingSection />
      <CTASection isAuth={isAuth} />
      <Footer />
    </div>
  );
};

export default Landing;

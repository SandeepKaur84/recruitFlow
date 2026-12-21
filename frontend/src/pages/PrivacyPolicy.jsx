// ─── PrivacyPolicy.jsx (RecruitFlow – fully themed & extended) ────────────────
import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Building2, Mail, Shield, Users, ClipboardList } from "lucide-react";

/* ─── Reusable inline grid background (40px × 40px, opacity 0.04) ──────────── */
const gridBgStyle = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg width='40' height='40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v40H0z' fill='none'/%3E%3Cpath d='M0 0v40M40 0v40M0 0h40M0 40h40' stroke='black' stroke-width='0.5' stroke-opacity='0.04'/%3E%3C/svg%3E\")",
};

/* ─── Content data – extended for recruitment App ──────────────────────────── */
const sections = [
  {
    id: "information-we-collect",
    title: "Information We Collect",
    content: [
      {
        subtitle: "Account & Profile Data",
        text: "When you register as a candidate, recruiter, or admin, we collect your name, email address, skills (if you're a candidate), company affiliation (if you're a recruiter), and role. This information is essential to match you with relevant opportunities and manage your account.",
      },
      {
        subtitle: "Resume & Skill Data",
        text: "Candidates may provide skills, employment history, and job preferences. Recruiters may view these details when a request is sent or accepted. We never publicly expose your profile without your consent.",
      },
      {
        subtitle: "Usage & Activity Logs",
        text: "We automatically log actions such as sending a recruitment request, accepting or rejecting an offer, viewing candidate profiles, and updating statuses. This helps us improve the platform and provide audit trails for compliance.",
      },
      {
        subtitle: "Communication Data",
        text: "Messages sent through the platform (e.g., personal notes in recruitment requests) are stored securely. We do not monitor or read private messages between recruiters and candidates unless required for support or legal reasons.",
      },
    ],
  },
  {
    id: "how-we-use",
    title: "How We Use Your Information",
    content: [
      {
        subtitle: "Facilitating Recruitment",
        text: "Your data is used solely to operate RecruitFlow – connecting candidates with open positions, managing hiring pipelines, tracking hiring history, and generating reports for admins and recruiters.",
      },
      {
        subtitle: "Improving the Platform",
        text: "Aggregated and anonymized usage data helps us understand which features are most valuable. We never sell individual user data to third parties.",
      },
      {
        subtitle: "Communication & Notifications",
        text: "We may send you email notifications about request updates, hiring confirmations, or important policy changes. You can manage your notification preferences in your account settings.",
      },
    ],
  },
  {
    id: "data-sharing",
    title: "Data Sharing & Disclosure",
    content: [
      {
        subtitle: "With Recruiters & Companies",
        text: "When a recruiter sends a request, your name, email, and skills (if applicable) are shared with that recruiter. When you accept a request, additional profile details may become visible to the hiring company. You always control which requests you accept.",
      },
      {
        subtitle: "Service Providers",
        text: "We may share data with trusted third‑party services that help us run RecruitFlow (e.g., hosting, email delivery). These providers are bound by strict confidentiality agreements.",
      },
      {
        subtitle: "Legal Obligations",
        text: "We may disclose data if required by law, court order, or to protect the rights, property, or safety of RecruitFlow, our users, or the public.",
      },
    ],
  },
  {
    id: "data-security",
    title: "Data Security",
    content: [
      {
        subtitle: "Encryption & Storage",
        text: "All data is encrypted in transit (TLS) and at rest (AES‑256). Our servers are hosted in secure, SOC‑2 compliant data centres.",
      },
      {
        subtitle: "Role‑Based Access Controls",
        text: "Admins see all data; recruiters see only their own candidates and requests; candidates see only their own profile and requests. Internal staff access is strictly audited and limited.",
      },
      {
        subtitle: "Incident Response",
        text: "In the event of a data breach, we will notify affected users within 72 hours and take immediate steps to contain and remediate the issue.",
      },
    ],
  },
  {
    id: "your-rights",
    title: "Your Rights & Choices",
    content: [
      {
        subtitle: "Access & Export",
        text: "You can request a full export of your personal data at any time by contacting our support team. We'll provide it in a machine‑readable format (JSON/CSV) within 5 business days.",
      },
      {
        subtitle: "Correction & Deletion",
        text: "You may update your name, email, skills, or job title from your profile settings. To permanently delete your account and all associated data, contact us and we'll process it within 7 business days.",
      },
      {
        subtitle: "Data Portability",
        text: "Candidates can export their profile and request history. Recruiters can export candidate lists and hiring records from the dashboard.",
      },
    ],
  },
  {
    id: "cookies",
    title: "Cookies & Tracking",
    content: [
      {
        subtitle: "Essential Cookies",
        text: "We use a minimal set of cookies to keep you logged in and secure your session. These cannot be disabled as they are required for the service to function.",
      },
      {
        subtitle: "Analytics & Preferences",
        text: "We use anonymized analytics (self‑hosted, no third‑party trackers) to understand platform usage. You can opt out via your browser settings or our cookie preferences panel.",
      },
    ],
  },
  {
    id: "changes",
    title: "Changes to This Policy",
    content: [
      {
        subtitle: "Notification",
        text: "If we make material changes to this Privacy Policy, we will notify you via email and display a prominent notice in the dashboard at least 14 days before the changes take effect.",
      },
      {
        subtitle: "Acceptance",
        text: "Continued use of RecruitFlow after the effective date of any revised policy constitutes acceptance. We encourage you to review this page periodically.",
      },
    ],
  },
];

const toc = sections.map((s) => ({ id: s.id, title: s.title }));

/* ─── Navbar (consistent with landing page) ───────────────────────────────── */
const Navbar = () => (
  <nav className="fixed inset-x-0 top-0 z-50 border-b border-gray-100 bg-white/90 backdrop-blur-md">
    <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
      <Link to="/" className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-600 shadow-lg sm:h-12 sm:w-12">
          <Building2 className="h-5 w-5 text-white" />
        </div>
        <span className="text-lg font-semibold tracking-tight text-gray-900 sm:text-xl">
          RecruitFlow
        </span>
      </Link>
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition-colors hover:text-orange-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>
    </div>
  </nav>
);

/* ─── Hero Section (accent background with grid) ─────────────────────────── */
const PolicyHero = () => (
  <section className="relative bg-gradient-to-br from-gray-50 via-orange-50/20 to-gray-50 pt-28 pb-14 px-4 text-center" style={gridBgStyle}>
    <div className="relative z-10 mx-auto max-w-2xl">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-lg sm:h-14 sm:w-14">
        <Shield className="h-5 w-5 text-orange-600 sm:h-6 sm:w-6" />
      </div>
      <h1 className="mt-5 text-4xl font-bold leading-[1.1] text-gray-900 sm:text-5xl">
        Privacy Policy
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-gray-600 sm:text-lg">
        We take your privacy seriously. This policy explains what data we collect,
        how we use it, and what rights you have over it.
      </p>
      <div className="mt-5 inline-flex items-center rounded-full bg-white border border-gray-200 px-4 py-2 text-xs font-semibold uppercase tracking-tight text-gray-500 shadow-sm">
        Last updated May 19, 2026
      </div>
    </div>
  </section>
);

/* ─── Main Content ───────────────────────────────────────────────────────── */
const PolicyContent = () => (
  <section className="bg-white py-16 sm:py-24">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-10 lg:flex-row">
        {/* Sticky Table of Contents (desktop) */}
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-24 space-y-1">
            <p className="mb-3 text-xs font-semibold uppercase tracking-tight text-gray-500">
              On this page
            </p>
            {toc.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="block rounded-full px-4 py-2 text-sm font-medium text-gray-500 transition hover:bg-orange-50 hover:text-orange-600"
              >
                {item.title}
              </a>
            ))}
          </div>
        </aside>

        {/* Policy content */}
        <div className="flex-1 space-y-12">
          {/* Intro box */}
          <div className="rounded-2xl border-2 border-gray-100 bg-white p-6 shadow-lg sm:p-8">
            <p className="text-sm leading-relaxed text-gray-600 sm:text-base">
              This Privacy Policy applies to all users of{" "}
              <span className="font-semibold text-gray-900">RecruitFlow</span>{" "}
              — including admins, recruiters, and candidates. By using RecruitFlow,
              you agree to the collection and use of information as described in
              this policy. If you have questions, contact us at{" "}
              <a
                href="mailto:privacy@recruitflow.com"
                className="font-medium text-orange-600 underline underline-offset-2"
              >
                privacy@recruitflow.com
              </a>
              .
            </p>
          </div>

          {/* Sections */}
          {sections.map((section) => (
            <div key={section.id} id={section.id} className="scroll-mt-24 space-y-6">
              {/* Section heading with decorative lines */}
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-gray-100" />
                <h2 className="text-2xl font-semibold text-gray-900 sm:text-3xl">
                  {section.title}
                </h2>
                <div className="h-px flex-1 bg-gray-100" />
              </div>

              {/* Content cards grid */}
              <div className="grid gap-4 sm:grid-cols-2">
                {section.content.map((item, idx) => (
                  <div
                    key={idx}
                    className={`rounded-2xl border-2 border-gray-100 bg-white p-5 shadow-lg transition-all hover:border-orange-200 hover:shadow-xl sm:p-6 ${
                      section.content.length % 2 !== 0 &&
                      idx === section.content.length - 1
                        ? "sm:col-span-2"
                        : ""
                    }`}
                  >
                    <h3 className="text-lg font-semibold text-gray-900">
                      {item.subtitle}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-gray-600">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Contact box – dark card */}
          <div
            id="contact"
            className="scroll-mt-24 rounded-2xl bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-6 shadow-2xl sm:flex sm:items-center sm:justify-between sm:p-8"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10">
                <Mail className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">
                  Have a privacy concern?
                </h3>
                <p className="mt-1 max-w-sm text-sm text-gray-400">
                  Reach out to our privacy team. We respond to all requests
                  within 2 business days.
                </p>
              </div>
            </div>
            <a
              href="mailto:privacy@recruitflow.com"
              className="mt-4 inline-flex h-12 items-center justify-center rounded-full bg-white px-6 text-sm font-semibold uppercase tracking-tight text-gray-900 shadow-xl transition-all hover:bg-gray-100 sm:mt-0"
            >
              Contact Us
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
);

/* ─── Footer (matching landing page) ─────────────────────────────────────── */
const PolicyFooter = () => (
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
            Modern recruitment App for agencies and internal teams. Hire better, faster.
          </p>
        </div>

        {/* Product links – 4 cols */}
        <div className="md:col-span-4">
          <p className="mb-4 text-xs font-semibold uppercase tracking-tight text-gray-500">Product</p>
          <ul className="space-y-3 text-sm text-gray-600">
            <li><Link to="/#features" className="hover:text-gray-900 transition-colors">Features</Link></li>
            <li><Link to="/#how-it-works" className="hover:text-gray-900 transition-colors">How It Works</Link></li>
            <li><Link to="/#built-for" className="hover:text-gray-900 transition-colors">Who It's For</Link></li>
            <li><Link to="/#pricing" className="hover:text-gray-900 transition-colors">Pricing</Link></li>
          </ul>
        </div>

        {/* Account links – 3 cols */}
        <div className="md:col-span-3">
          <p className="mb-4 text-xs font-semibold uppercase tracking-tight text-gray-500">Account</p>
          <ul className="space-y-3 text-sm text-gray-600">
            <li><Link to="/login" className="hover:text-gray-900 transition-colors">Sign In</Link></li>
            <li><Link to="/register" className="hover:text-gray-900 transition-colors">Get Started</Link></li>
            <li><Link to="/privacy" className="font-medium text-orange-600">Privacy Policy</Link></li>
          </ul>
        </div>
      </div>

      <div className="mt-12 border-t border-gray-200 pt-8 flex flex-col items-center justify-between gap-2 sm:flex-row">
        <p className="text-xs text-gray-500">
          © {new Date().getFullYear()} RecruitFlow. All rights reserved.
        </p>
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <a href="/" className="hover:text-gray-900 transition-colors">Terms</a>
          <Link to="/privacy" className="text-orange-600 hover:text-gray-900 transition-colors">Privacy</Link>
        </div>
      </div>
    </div>
  </footer>
);

/* ─── Main Component ─────────────────────────────────────────────────────── */
const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-white font-sans">
      <Navbar />
      <PolicyHero />
      <PolicyContent />
      <PolicyFooter />
    </div>
  );
};

export default PrivacyPolicy;
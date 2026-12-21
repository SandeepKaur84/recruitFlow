import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Clock3,
  FileText,
  History,
  Inbox,
  Send,
  Sparkles,
  Trophy,
  UserCheck,
  Users,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import DataTable, { PersonCell } from "../components/DataTable";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import Avatar from "../components/Avatar";
import { btn, formatDate, sectionTitle, timeAgo } from "../components/ui";

/* ───────────────────────── helpers ───────────────────────── */

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
};

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Light button used on the orange banner. */
const bannerBtn =
  "inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-sm font-medium transition active:scale-[0.97]";
const bannerPrimary = `${bannerBtn} bg-white text-orange-700 shadow-sm hover:bg-orange-50`;
const bannerSecondary = `${bannerBtn} bg-white/15 text-white ring-1 ring-inset ring-white/30 hover:bg-white/25`;

/** Orange welcome card: greeting, one line of context, 1–2 actions. */
const Banner = ({ name, context, badge, actions }) => (
  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 via-orange-500 to-orange-600 px-6 py-6 text-white shadow-sm shadow-orange-200 sm:px-8">
    {/* soft decorative circles */}
    <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/10" aria-hidden="true" />
    <div className="pointer-events-none absolute -bottom-20 right-24 h-40 w-40 rounded-full bg-white/10" aria-hidden="true" />
    <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        {badge ? <div className="mb-2">{badge}</div> : null}
        <h1 className="text-2xl font-semibold tracking-tight">
          {greeting()}, {name}
        </h1>
        <p className="mt-1 text-sm text-orange-50">{context}</p>
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  </div>
);

const Section = ({ title, to, children, className = "" }) => (
  <div className={`space-y-3 ${className}`}>
    <div className="flex items-center justify-between">
      <h2 className={sectionTitle}>{title}</h2>
      {to ? (
        <Link to={to} className="inline-flex items-center gap-1 text-sm font-medium text-orange-600 hover:text-orange-700">
          View all <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      ) : null}
    </div>
    {children}
  </div>
);

const Stats = ({ items }) => (
  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    {items.map((s) => (
      <StatCard key={s.title} {...s} />
    ))}
  </div>
);

/** Pending items list; quiet line when empty. */
const Attention = ({ rows, to, render }) => {
  const navigate = useNavigate();
  if (!rows.length) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-4 w-4" />
        </div>
        <p className="text-sm text-gray-600">You're all caught up.</p>
      </div>
    );
  }
  return (
    <ul className="stagger divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
      {rows.map((row) => {
        const r = render(row);
        return (
          <li key={row._id}>
            <button
              type="button"
              onClick={() => navigate(to)}
              className="group flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-gray-50"
            >
              <Avatar name={r.avatar || "?"} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900">{r.title}</p>
                <p className="truncate text-xs text-gray-500">{r.sub}</p>
              </div>
              <span className="hidden shrink-0 items-center gap-1 text-xs text-amber-700 sm:inline-flex">
                <Clock3 className="h-3 w-3" />
                {timeAgo(row.createdAt)}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-gray-300 transition group-hover:translate-x-0.5 group-hover:text-gray-500" />
            </button>
          </li>
        );
      })}
    </ul>
  );
};

/** Slim progress bars. items: [{ label, value (0-100), hint, tone }] */
const BAR = { orange: "bg-orange-500", green: "bg-emerald-500", blue: "bg-sky-500", violet: "bg-violet-500", red: "bg-rose-500" };

const Insights = ({ items }) => (
  <div className="space-y-5 rounded-xl border border-gray-200 bg-white p-5">
    {items.map((it) => {
      const pct = Math.max(0, Math.min(100, Number(it.value) || 0));
      return (
        <div key={it.label}>
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-sm text-gray-700">{it.label}</p>
            <p className="text-sm font-semibold tabular-nums text-gray-900">{pct}%</p>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100">
            <div
              className={`h-full rounded-full transition-[width] duration-700 ${BAR[it.tone] || BAR.orange}`}
              style={{ width: `${pct}%` }}
            />
          </div>
          {it.hint ? <p className="mt-1.5 text-xs text-gray-500">{it.hint}</p> : null}
        </div>
      );
    })}
  </div>
);

const dateCell = (value) => (
  <span className="whitespace-nowrap text-xs text-gray-500" title={formatDate(value)}>
    {timeAgo(value)}
  </span>
);

const hireColumns = [
  {
    key: "who",
    header: "Candidate",
    render: (h) => (
      <PersonCell avatar={<Avatar name={h.candidate?.name || "?"} size="sm" />} name={h.candidate?.name} sub={h.jobTitle} />
    ),
  },
  { key: "company", header: "Company", hideOnMobile: true, render: (h) => <span className="text-gray-700">{h.company?.name || "—"}</span> },
  { key: "date", header: "Hired", render: (h) => dateCell(h.hiredAt) },
];

/* ───────────────────────── admin ───────────────────────── */

const TopCompanies = ({ rows }) => {
  if (!rows?.length) return null;
  const max = Math.max(...rows.map((r) => r.hires), 1);
  return (
    <Section title="Top hiring companies" to="/companies">
      <ul className="space-y-3 rounded-xl border border-gray-200 bg-white p-5">
        {rows.map((c, i) => (
          <li key={c.companyId || c.companyName} className="flex items-center gap-3">
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                i === 0 ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-600"
              }`}
            >
              {i === 0 ? <Trophy className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className="truncate text-sm font-medium text-gray-900">{c.companyName}</p>
                <p className="shrink-0 text-xs text-gray-500">{plural(c.hires, "hire")}</p>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full rounded-full bg-orange-400" style={{ width: `${(c.hires / max) * 100}%` }} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
};

const AdminDashboard = ({ data, name }) => {
  const navigate = useNavigate();
  const { stats, insights = {}, recentHirings = [], recentApplications = [], topCompaniesByHiring = [] } = data;
  const pending = recentApplications.filter((a) => a.status === "pending");

  return (
    <div className="space-y-8">
      <Banner
        name={name}
        context={
          stats.pendingApplications
            ? `${plural(stats.pendingApplications, "application")} ${stats.pendingApplications === 1 ? "is" : "are"} waiting for your review.`
            : "Everything is reviewed. Nice work."
        }
        actions={
          <>
            <Link to="/applications" className={bannerPrimary}>
              <FileText className="h-4 w-4" /> Review applications
            </Link>
            <Link to="/users" className={bannerSecondary}>
              <Users className="h-4 w-4" /> Manage users
            </Link>
          </>
        }
      />

      <Stats
        items={[
          { title: "Candidates", value: stats.totalCandidates, subtitle: `${stats.currentlyHiredCandidates} employed`, icon: Users, tone: "blue", onClick: () => navigate("/candidates") },
          { title: "Companies", value: stats.totalCompanies, subtitle: `${stats.activeCompanies} active`, icon: Building2, tone: "violet", onClick: () => navigate("/companies") },
          { title: "Applications", value: stats.totalApplications, subtitle: `${stats.pendingApplications} to review`, icon: FileText, tone: "amber", onClick: () => navigate("/applications") },
          { title: "Hires", value: stats.totalHirings, subtitle: "Confirmed placements", icon: CheckCircle2, tone: "green", onClick: () => navigate("/history") },
        ]}
      />

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Section title="Needs attention" to="/applications">
          <Attention
            rows={pending}
            to="/applications"
            render={(a) => ({
              avatar: a.applicant?.name,
              title: `${a.applicant?.name || "Someone"} applied`,
              sub: `${a.jobTitle} · ${a.company?.name || "—"}`,
            })}
          />
        </Section>
        <Section title="Insights">
          <Insights
            items={[
              { label: "Requests accepted", value: insights.requestAcceptanceRate, hint: `${stats.acceptedRequests} of ${stats.totalRequests} requests`, tone: "green" },
              { label: "Applications approved", value: insights.applicationAcceptanceRate, hint: `${stats.acceptedApplications} of ${stats.totalApplications} applications`, tone: "blue" },
              { label: "Requests that became hires", value: insights.hiringRateFromRequests, hint: `${stats.totalHirings} hires from ${stats.totalRequests} requests`, tone: "orange" },
            ]}
          />
        </Section>
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Section title="Recent hires" to="/history?tab=hires">
          <DataTable columns={hireColumns} rows={recentHirings.slice(0, 5)} empty={<EmptyState title="No hires yet" />} />
        </Section>
        <TopCompanies rows={topCompaniesByHiring} />
      </div>
    </div>
  );
};

/* ───────────────────────── recruiter ───────────────────────── */

const RecruiterDashboard = ({ data, name }) => {
  const navigate = useNavigate();
  const { stats, insights = {}, recentRequests = [], recentHirings = [] } = data;
  const pending = recentRequests.filter((r) => r.status === "pending");

  return (
    <div className="space-y-8">
      <Banner
        name={name}
        badge={
          stats.companyName ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium text-white ring-1 ring-inset ring-white/30">
              <Building2 className="h-3 w-3" /> {stats.companyName}
            </span>
          ) : null
        }
        context={
          stats.pendingRequests
            ? `${plural(stats.pendingRequests, "request")} ${stats.pendingRequests === 1 ? "is" : "are"} waiting for a reply.`
            : "No requests waiting. Time to find new talent."
        }
        actions={
          <>
            <Link to="/candidates" className={bannerPrimary}>
              <Users className="h-4 w-4" /> Find candidates
            </Link>
            <Link to="/requests" className={bannerSecondary}>
              <Send className="h-4 w-4" /> My requests
            </Link>
          </>
        }
      />

      {stats.companyActive === false && (
        <p className="rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-700">Your company is inactive.</p>
      )}

      <Stats
        items={[
          { title: "Requests sent", value: stats.totalSentRequests, subtitle: "All time", icon: Send, tone: "orange", onClick: () => navigate("/requests") },
          { title: "Pending", value: stats.pendingRequests, subtitle: "Awaiting reply", icon: Clock3, tone: "amber", onClick: () => navigate("/requests") },
          { title: "Accepted", value: stats.acceptedRequests, subtitle: `${stats.rejectedRequests} declined`, icon: CheckCircle2, tone: "green", onClick: () => navigate("/requests") },
          { title: "Hires", value: stats.totalHirings, subtitle: "People you placed", icon: UserCheck, tone: "blue", onClick: () => navigate("/history") },
        ]}
      />

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Section title="Waiting for reply" to="/requests">
          <Attention
            rows={pending}
            to="/requests"
            render={(r) => ({
              avatar: r.candidate?.name,
              title: r.candidate?.name || "Candidate",
              sub: `${r.jobTitle} · ${r.company?.name || "—"}`,
            })}
          />
        </Section>
        <Section title="Your performance">
          <Insights
            items={[
              { label: "Acceptance rate", value: insights.acceptanceRate, hint: `${stats.acceptedRequests} of ${stats.totalSentRequests} accepted`, tone: "green" },
              { label: "Became hires", value: insights.conversionToHiringRate, hint: `${stats.totalHirings} of ${stats.totalSentRequests} requests`, tone: "orange" },
              { label: "Declined", value: insights.rejectionRate, hint: `${stats.rejectedRequests} of ${stats.totalSentRequests} declined`, tone: "red" },
            ]}
          />
        </Section>
      </div>

      <Section title="Recent hires" to="/history?tab=hires">
        <DataTable columns={hireColumns} rows={recentHirings.slice(0, 5)} empty={<EmptyState title="No hires yet" />} />
      </Section>
    </div>
  );
};

/* ───────────────────────── candidate ───────────────────────── */

const appColumns = [
  { key: "job", header: "Role", render: (a) => <PersonCell name={a.jobTitle} sub={a.company?.name} /> },
  { key: "status", header: "Status", render: (a) => <StatusBadge status={a.status} /> },
  { key: "date", header: "Applied", render: (a) => dateCell(a.createdAt) },
];

const LatestHire = ({ hire }) => {
  if (!hire) return null;
  return (
    <Section title="Latest hire">
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
            <BriefcaseBusiness className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-900">{hire.jobTitle || "—"}</p>
            <p className="truncate text-xs text-gray-500">{hire.company?.name || "—"}</p>
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-xs text-gray-500">Hired on</dt>
            <dd className="font-medium text-gray-900">{formatDate(hire.hiredAt)}</dd>
          </div>
          <div>
            <dt className="text-xs text-gray-500">Hired by</dt>
            <dd className="truncate font-medium text-gray-900">{hire.recruiter?.name || "Direct"}</dd>
          </div>
        </dl>
      </div>
    </Section>
  );
};

const UserDashboard = ({ data, name }) => {
  const navigate = useNavigate();
  const { stats, insights = {}, latestHiring, recentRequests = [], recentApplications = [] } = data;
  const pending = recentRequests.filter((r) => r.status === "pending");
  const companyName = stats.currentCompany?.name;
  const accepted = (stats.acceptedRequests || 0) + (stats.acceptedApplications || 0);

  const context = stats.pendingRequests
    ? `You have ${plural(stats.pendingRequests, "job offer")} to answer.`
    : stats.isCurrentlyHired
      ? `You're working as ${stats.currentJobTitle || "an employee"}${companyName ? ` at ${companyName}` : ""}.`
      : "You're open to work. Apply to companies to get started.";

  return (
    <div className="space-y-8">
      <Banner
        name={name}
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium text-white ring-1 ring-inset ring-white/30">
            {stats.isCurrentlyHired ? <BriefcaseBusiness className="h-3 w-3" /> : <UserCheck className="h-3 w-3" />}
            {stats.isCurrentlyHired ? "Employed" : "Open to work"}
          </span>
        }
        context={context}
        actions={
          <>
            {stats.pendingRequests ? (
              <Link to="/requests" className={bannerPrimary}>
                <Inbox className="h-4 w-4" /> View offers
              </Link>
            ) : !stats.isCurrentlyHired ? (
              <Link to="/companies" className={bannerPrimary}>
                <Building2 className="h-4 w-4" /> Browse companies
              </Link>
            ) : null}
            <button type="button" onClick={() => window.dispatchEvent(new Event("open-profile"))} className={bannerSecondary}>
              <Sparkles className="h-4 w-4" /> Edit profile
            </button>
          </>
        }
      />

      {stats.skillsCount === 0 && (
        <p className="flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-sm text-amber-800">
          <Sparkles className="h-4 w-4 shrink-0" /> Add skills to your profile so recruiters can find you.
        </p>
      )}

      <Stats
        items={[
          { title: "Job offers", value: stats.totalReceivedRequests, subtitle: `${stats.pendingRequests} to answer`, icon: Inbox, tone: "amber", onClick: () => navigate("/requests") },
          { title: "Applications", value: stats.totalApplications, subtitle: `${stats.pendingApplications} in review`, icon: Send, tone: "blue", onClick: () => navigate("/applications") },
          { title: "Accepted", value: accepted, subtitle: "Offers & applications", icon: CheckCircle2, tone: "green" },
          { title: "Past jobs", value: stats.totalEmploymentHistory, subtitle: "Jobs that ended", icon: History, tone: "violet", onClick: () => navigate("/history?tab=endings") },
        ]}
      />

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Section title="Job offers to answer" to="/requests">
          <Attention
            rows={pending}
            to="/requests"
            render={(r) => ({
              avatar: r.company?.name || r.jobTitle,
              title: r.jobTitle,
              sub: `${r.company?.name || "—"} · from ${r.recruiter?.name || "recruiter"}`,
            })}
          />
        </Section>
        <Section title="Your success rate">
          <Insights
            items={[
              { label: "Offers accepted", value: insights.requestAcceptanceRate, hint: `${stats.acceptedRequests} of ${stats.totalReceivedRequests} offers`, tone: "green" },
              { label: "Applications approved", value: insights.applicationAcceptanceRate, hint: `${stats.acceptedApplications} of ${stats.totalApplications} applications`, tone: "blue" },
            ]}
          />
        </Section>
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Section title="Recent applications" to="/applications">
          <DataTable
            columns={appColumns}
            rows={recentApplications.slice(0, 5)}
            empty={
              <EmptyState
                icon={Inbox}
                title="No applications yet"
                action={
                  <Link to="/companies" className={btn.secondary}>
                    Browse companies
                  </Link>
                }
              />
            }
          />
        </Section>
        <LatestHire hire={latestHiring} />
      </div>
    </div>
  );
};

/* ───────────────────────── page ───────────────────────── */

const Dashboard = () => {
  const { role, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);
      const endpoint =
        role === "admin" ? "/dashboard/admin" : role === "recruiter" ? "/dashboard/recruiter" : "/dashboard/user";
      const res = await api.get(endpoint);
      setDashboardData(res?.data || null);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    if (role) fetchDashboard();
  }, [role, fetchDashboard]);

  const firstName = user?.name?.split(" ")[0] || "there";

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="h-32 animate-pulse rounded-2xl bg-orange-50" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-gray-100" />
          ))}
        </div>
        <LoadingState rows={4} />
      </div>
    );
  }

  if (error || !dashboardData?.stats) {
    return (
      <EmptyState
        title="Couldn't load your dashboard"
        action={
          <button type="button" onClick={fetchDashboard} className={btn.secondary}>
            Try again
          </button>
        }
      />
    );
  }

  return (
    <section className="pb-10">
      {role === "admin" && <AdminDashboard data={dashboardData} name={firstName} />}
      {role === "recruiter" && <RecruiterDashboard data={dashboardData} name={firstName} />}
      {role === "user" && <UserDashboard data={dashboardData} name={firstName} />}
    </section>
  );
};

export default Dashboard;

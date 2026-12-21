import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Inbox } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import PageHeader from "../components/PageHeader";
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

const Section = ({ title, to, children }) => (
  <div className="space-y-3">
    <div className="flex items-center justify-between">
      <h2 className={sectionTitle}>{title}</h2>
      {to ? (
        <Link to={to} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900">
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
      <p className="rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm text-gray-500">
        You're all caught up.
      </p>
    );
  }
  return (
    <ul className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
      {rows.map((row) => {
        const r = render(row);
        return (
          <li key={row._id}>
            <button
              type="button"
              onClick={() => navigate(to)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-gray-50"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-900">{r.title}</p>
                <p className="truncate text-xs text-gray-500">{r.sub}</p>
              </div>
              <span className="shrink-0 text-xs text-gray-500">{timeAgo(row.createdAt)}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
};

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

const AdminDashboard = ({ data, name }) => {
  const navigate = useNavigate();
  const { stats, recentHirings = [], recentApplications = [] } = data;
  const pending = recentApplications.filter((a) => a.status === "pending");

  return (
    <div className="space-y-8">
      <PageHeader title={`${greeting()}, ${name}`} />
      <Stats
        items={[
          { title: "Candidates", value: stats.totalCandidates, subtitle: `${stats.currentlyHiredCandidates} employed`, tone: "blue", onClick: () => navigate("/candidates") },
          { title: "Companies", value: stats.totalCompanies, subtitle: `${stats.activeCompanies} active`, tone: "green", onClick: () => navigate("/companies") },
          { title: "Applications", value: stats.totalApplications, subtitle: `${stats.pendingApplications} to review`, tone: "amber", onClick: () => navigate("/applications") },
          { title: "Hires", value: stats.totalHirings, onClick: () => navigate("/history") },
        ]}
      />
      <Section title="Needs attention" to="/applications">
        <Attention
          rows={pending}
          to="/applications"
          render={(a) => ({ title: `${a.applicant?.name || "Someone"} applied`, sub: `${a.jobTitle} · ${a.company?.name || "—"}` })}
        />
      </Section>
      <Section title="Recent hires" to="/history?tab=hires">
        <DataTable columns={hireColumns} rows={recentHirings.slice(0, 5)} empty={<EmptyState title="No hires yet" />} />
      </Section>
    </div>
  );
};

/* ───────────────────────── recruiter ───────────────────────── */

const RecruiterDashboard = ({ data, name }) => {
  const navigate = useNavigate();
  const { stats, recentRequests = [], recentHirings = [] } = data;
  const pending = recentRequests.filter((r) => r.status === "pending");

  return (
    <div className="space-y-8">
      <PageHeader
        title={`${greeting()}, ${name}`}
        description={stats.companyName || undefined}
        actions={
          <Link to="/candidates" className={btn.primary}>
            Find candidates
          </Link>
        }
      />
      {stats.companyActive === false && (
        <p className="rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-700">Your company is inactive.</p>
      )}
      <Stats
        items={[
          { title: "Requests sent", value: stats.totalSentRequests, onClick: () => navigate("/requests") },
          { title: "Pending", value: stats.pendingRequests, subtitle: "Awaiting reply", tone: "amber", onClick: () => navigate("/requests") },
          { title: "Accepted", value: stats.acceptedRequests, tone: "green", subtitle: `${stats.rejectedRequests} declined` },
          { title: "Hires", value: stats.totalHirings, onClick: () => navigate("/history") },
        ]}
      />
      <Section title="Waiting for reply" to="/requests">
        <Attention
          rows={pending}
          to="/requests"
          render={(r) => ({ title: r.candidate?.name || "Candidate", sub: `${r.jobTitle} · ${r.company?.name || "—"}` })}
        />
      </Section>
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

const UserDashboard = ({ data, name }) => {
  const navigate = useNavigate();
  const { stats, recentRequests = [], recentApplications = [] } = data;
  const pending = recentRequests.filter((r) => r.status === "pending");
  const companyName = stats.currentCompany?.name;

  return (
    <div className="space-y-8">
      <PageHeader
        title={`${greeting()}, ${name}`}
        actions={
          !stats.isCurrentlyHired ? (
            <Link to="/companies" className={btn.primary}>
              Browse companies
            </Link>
          ) : null
        }
      />

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
          <StatusBadge status={stats.isCurrentlyHired ? "hired" : "available"} />
          <p className="min-w-0 flex-1 truncate text-sm text-gray-700">
            {stats.isCurrentlyHired
              ? `${stats.currentJobTitle || "Employed"}${companyName ? ` at ${companyName}` : ""}`
              : "Open to new offers"}
          </p>
          <button type="button" onClick={() => window.dispatchEvent(new Event("open-profile"))} className={btn.ghost}>
            Edit profile
          </button>
        </div>
        {stats.skillsCount === 0 && (
          <p className="px-1 text-sm text-amber-700">Add skills so recruiters can find you.</p>
        )}
      </div>

      <Stats
        items={[
          { title: "Job offers", value: stats.totalReceivedRequests, subtitle: stats.pendingRequests ? `${stats.pendingRequests} pending` : undefined, tone: "amber", onClick: () => navigate("/requests") },
          { title: "Applications", value: stats.totalApplications, subtitle: stats.pendingApplications ? `${stats.pendingApplications} in review` : undefined, tone: "blue", onClick: () => navigate("/applications") },
          { title: "Accepted", value: stats.acceptedRequests + stats.acceptedApplications, tone: "green" },
          { title: "Past jobs", value: stats.totalEmploymentHistory, onClick: () => navigate("/history?tab=endings") },
        ]}
      />

      <Section title="Job offers to answer" to="/requests">
        <Attention
          rows={pending}
          to="/requests"
          render={(r) => ({ title: r.jobTitle, sub: `${r.company?.name || "—"} · from ${r.recruiter?.name || "recruiter"}` })}
        />
      </Section>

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
        <div className="h-7 w-56 animate-pulse rounded bg-gray-100" />
        <LoadingState rows={5} />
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

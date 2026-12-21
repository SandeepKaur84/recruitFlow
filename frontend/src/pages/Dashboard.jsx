import React, { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock3,
  FileCheck,
  FileText,
  History,
  Loader2,
  ShieldCheck,
  UserCheck,
  Users,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import EmptyState from "../components/EmptyState";

const formatDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const StatCard = ({ icon: Icon, label, value, subtext, accent = false }) => (
  <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-orange-200 hover:shadow-md">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
          {label}
        </p>
        <h3
          className={`mt-3 text-3xl font-semibold leading-none tabular-nums ${accent ? "text-green-600" : "text-gray-900"}`}
        >
          {value ?? "—"}
        </h3>
        {subtext ? (
          <p className="mt-2 text-sm text-gray-500">{subtext}</p>
        ) : null}
      </div>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100">
        <Icon
          className={`h-4 w-4 ${accent ? "text-green-600" : "text-gray-500"}`}
        />
      </div>
    </div>
  </div>
);

const StatusPill = ({ status, label }) => {
  const map = {
    pending: "bg-amber-50 text-amber-700 border border-amber-200",
    accepted: "bg-green-50 text-green-700 border border-green-200",
    rejected: "bg-red-50 text-red-700 border border-red-200",
    active: "bg-green-50 text-green-700 border border-green-200",
    inactive: "bg-gray-100 text-gray-700 border border-gray-200",
    resigned: "bg-blue-50 text-blue-700 border border-blue-200",
    fired: "bg-rose-50 text-rose-700 border border-rose-200",
  };

  const value = label || status;

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${map[status] || "bg-gray-100 text-gray-700 border border-gray-200"}`}
    >
      {value}
    </span>
  );
};

const SectionCard = ({ title, subtitle, children }) => (
  <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
    <div className="border-b border-gray-100 px-5 py-4">
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      {subtitle ? (
        <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
      ) : null}
    </div>
    <div className="p-5">{children}</div>
  </div>
);

const KeyValueGrid = ({ items = [] }) => (
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    {items.map((item) => (
      <div
        key={item.label}
        className="rounded-lg border border-gray-100 bg-gray-50 p-4"
      >
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-gray-500">
          {item.label}
        </p>
        <p className="mt-2 text-sm font-semibold text-gray-900">
          {item.value ?? "—"}
        </p>
      </div>
    ))}
  </div>
);

const DataTable = ({
  columns = [],
  rows = [],
  emptyText = "No records found.",
}) => {
  if (!rows.length) return <EmptyState text={emptyText} />;

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.14em] text-gray-500"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {rows.map((row, index) => (
            <tr key={row._id || row.id || index} className="align-top">
              {columns.map((column) => (
                <td key={column.key} className="px-4 py-3 text-gray-700">
                  {column.render
                    ? column.render(row)
                    : (row[column.key] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const AdminDashboard = ({ data }) => {
  const {
    stats,
    insights,
    recentHirings,
    recentApplications,
    topCompaniesByHiring,
  } = data;

  const cards = [
    { icon: Users, label: "Total Candidates", value: stats.totalCandidates },
    {
      icon: UserCheck,
      label: "Total Recruiters",
      value: stats.totalRecruiters,
    },
    { icon: ShieldCheck, label: "Total Admins", value: stats.totalAdmins },
    { icon: Building2, label: "Total Companies", value: stats.totalCompanies },
    {
      icon: BadgeCheck,
      label: "Active Companies",
      value: stats.activeCompanies,
      accent: true,
    },
    { icon: BarChart3, label: "Total Requests", value: stats.totalRequests },
    {
      icon: Clock3,
      label: "Pending Requests",
      value: stats.pendingRequests,
      subtext: "Awaiting response",
    },
    {
      icon: CheckCircle2,
      label: "Accepted Requests",
      value: stats.acceptedRequests,
      accent: true,
    },
    {
      icon: XCircle,
      label: "Rejected Requests",
      value: stats.rejectedRequests,
    },
    {
      icon: FileCheck,
      label: "Total Hirings",
      value: stats.totalHirings,
      accent: true,
      subtext: "Confirmed placements",
    },
    {
      icon: FileText,
      label: "Total Applications",
      value: stats.totalApplications,
    },
    {
      icon: Briefcase,
      label: "Currently Hired",
      value: stats.currentlyHiredCandidates,
      subtext: "Active candidates",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
          Overview
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-gray-900 sm:text-3xl">
          Admin Dashboard
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Platform-wide stats, trends, and recent activity.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <SectionCard
        title="Conversion Insights"
        subtitle="High-level performance ratios across the platform."
      >
        <KeyValueGrid
          items={[
            {
              label: "Request Acceptance Rate",
              value: `${insights.requestAcceptanceRate}%`,
            },
            {
              label: "Application Acceptance Rate",
              value: `${insights.applicationAcceptanceRate}%`,
            },
            {
              label: "Hiring Rate From Requests",
              value: `${insights.hiringRateFromRequests}%`,
            },
            { label: "Inactive Companies", value: stats.inactiveCompanies },
            { label: "Active Users", value: stats.activeUsers },
            { label: "Inactive Users", value: stats.inactiveUsers },
            { label: "Pending Applications", value: stats.pendingApplications },
            {
              label: "Rejected Applications",
              value: stats.rejectedApplications,
            },
          ]}
        />
      </SectionCard>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard
          title="Recent Hirings"
          subtitle="Latest confirmed placements across companies."
        >
          <DataTable
            rows={recentHirings || []}
            emptyText="No hiring records found yet."
            columns={[
              {
                key: "candidate",
                header: "Candidate",
                render: (row) => (
                  <div>
                    <p className="font-medium text-gray-900">
                      {row.candidate?.name || "—"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {row.candidate?.email || "—"}
                    </p>
                  </div>
                ),
              },
              { key: "jobTitle", header: "Job Title" },
              {
                key: "company",
                header: "Company",
                render: (row) => row.company?.name || "—",
              },
              {
                key: "hiredAt",
                header: "Hired On",
                render: (row) => formatDate(row.hiredAt),
              },
            ]}
          />
        </SectionCard>

        <SectionCard
          title="Recent Applications"
          subtitle="Latest submitted job applications."
        >
          <DataTable
            rows={recentApplications || []}
            emptyText="No job applications found yet."
            columns={[
              {
                key: "applicant",
                header: "Applicant",
                render: (row) => (
                  <div>
                    <p className="font-medium text-gray-900">
                      {row.applicant?.name || "—"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {row.applicant?.email || "—"}
                    </p>
                  </div>
                ),
              },
              {
                key: "company",
                header: "Company",
                render: (row) => row.company?.name || "—",
              },
              { key: "jobTitle", header: "Job Title" },
              {
                key: "status",
                header: "Status",
                render: (row) => <StatusPill status={row.status} />,
              },
            ]}
          />
        </SectionCard>
      </div>

      <SectionCard
        title="Top Companies By Hiring"
        subtitle="Companies with the highest completed hirings."
      >
        <DataTable
          rows={topCompaniesByHiring || []}
          emptyText="No company hiring data available yet."
          columns={[
            { key: "companyName", header: "Company" },
            { key: "hires", header: "Total Hires" },
          ]}
        />
      </SectionCard>
    </div>
  );
};

const RecruiterDashboard = ({ data }) => {
  const { stats, insights, recentRequests, recentHirings, hiredCandidates } =
    data;

  const cards = [
    { icon: BarChart3, label: "Total Sent", value: stats.totalSentRequests },
    {
      icon: Clock3,
      label: "Pending",
      value: stats.pendingRequests,
      subtext: "Awaiting reply",
    },
    {
      icon: CheckCircle2,
      label: "Accepted",
      value: stats.acceptedRequests,
      accent: true,
    },
    { icon: XCircle, label: "Rejected", value: stats.rejectedRequests },
    {
      icon: FileCheck,
      label: "Total Hirings",
      value: stats.totalHirings,
      accent: true,
      subtext: "Confirmed placements",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
          Overview
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-gray-900 sm:text-3xl">
          Recruiter Dashboard
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Your request activity, hiring output, and recent candidate actions.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <SectionCard
        title="Recruiter Insights"
        subtitle="Quick performance indicators for your outreach."
      >
        <KeyValueGrid
          items={[
            { label: "Acceptance Rate", value: `${insights.acceptanceRate}%` },
            { label: "Rejection Rate", value: `${insights.rejectionRate}%` },
            {
              label: "Hiring Conversion",
              value: `${insights.conversionToHiringRate}%`,
            },
            { label: "Company", value: stats.companyName || "—" },
            {
              label: "Company Status",
              value:
                stats.companyActive === null
                  ? "—"
                  : stats.companyActive
                    ? "Active"
                    : "Inactive",
            },
          ]}
        />
      </SectionCard>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard
          title="Recent Requests"
          subtitle="Latest recruitment requests sent by you."
        >
          <DataTable
            rows={recentRequests || []}
            emptyText="You have not sent any requests yet."
            columns={[
              {
                key: "candidate",
                header: "Candidate",
                render: (row) => (
                  <div>
                    <p className="font-medium text-gray-900">
                      {row.candidate?.name || "—"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {row.candidate?.email || "—"}
                    </p>
                  </div>
                ),
              },
              {
                key: "company",
                header: "Company",
                render: (row) => row.company?.name || "—",
              },
              {
                key: "status",
                header: "Status",
                render: (row) => <StatusPill status={row.status} />,
              },
              {
                key: "createdAt",
                header: "Sent On",
                render: (row) => formatDate(row.createdAt),
              },
            ]}
          />
        </SectionCard>

        <SectionCard
          title="Recent Hirings"
          subtitle="Latest candidates hired through your pipeline."
        >
          <DataTable
            rows={recentHirings || []}
            emptyText="No hiring records for you yet."
            columns={[
              {
                key: "candidate",
                header: "Candidate",
                render: (row) => (
                  <div>
                    <p className="font-medium text-gray-900">
                      {row.candidate?.name || "—"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {row.candidate?.email || "—"}
                    </p>
                  </div>
                ),
              },
              { key: "jobTitle", header: "Job Title" },
              {
                key: "company",
                header: "Company",
                render: (row) => row.company?.name || "—",
              },
              {
                key: "hiredAt",
                header: "Hired On",
                render: (row) => formatDate(row.hiredAt),
              },
            ]}
          />
        </SectionCard>
      </div>

      <SectionCard
        title="Recently Hired Candidates"
        subtitle="Candidates you helped place recently."
      >
        <DataTable
          rows={hiredCandidates || []}
          emptyText="No hired candidates yet."
          columns={[
            { key: "name", header: "Candidate" },
            { key: "email", header: "Email" },
            { key: "totalHires", header: "Total Hires" },
            {
              key: "latestHiredAt",
              header: "Latest Hired On",
              render: (row) => formatDate(row.latestHiredAt),
            },
          ]}
        />
      </SectionCard>
    </div>
  );
};

const UserDashboard = ({ data }) => {
  const {
    stats,
    insights,
    latestHiring,
    recentRequests,
    recentApplications,
    recentEmploymentHistory,
  } = data;

  const cards = [
    {
      icon: Briefcase,
      label: "Received Requests",
      value: stats.totalReceivedRequests,
    },
    {
      icon: Clock3,
      label: "Pending Requests",
      value: stats.pendingRequests,
      subtext: "Not yet responded",
    },
    {
      icon: CheckCircle2,
      label: "Accepted Requests",
      value: stats.acceptedRequests,
      accent: true,
    },
    {
      icon: XCircle,
      label: "Rejected Requests",
      value: stats.rejectedRequests,
    },
    { icon: FileText, label: "Applications", value: stats.totalApplications },
    {
      icon: History,
      label: "Employment Records",
      value: stats.totalEmploymentHistory,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
          Overview
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-gray-900 sm:text-3xl">
          My Dashboard
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Track your recruitment requests, applications, and employment
          timeline.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard
          title="Current Employment"
          subtitle="Your present hiring status."
        >
          {stats.isCurrentlyHired ? (
            <KeyValueGrid
              items={[
                { label: "Status", value: "Currently Employed" },
                { label: "Job Title", value: stats.currentJobTitle || "—" },
                { label: "Company", value: stats.currentCompany?.name || "—" },
                { label: "Hired On", value: formatDate(stats.hiredAt) },
              ]}
            />
          ) : (
            <EmptyState text="You are not currently employed." />
          )}
        </SectionCard>

        <SectionCard
          title="Profile Insights"
          subtitle="Useful totals from your account and activity."
        >
          <KeyValueGrid
            items={[
              { label: "Skills Added", value: stats.skillsCount },
              {
                label: "Request Acceptance Rate",
                value: `${insights.requestAcceptanceRate}%`,
              },
              {
                label: "Application Acceptance Rate",
                value: `${insights.applicationAcceptanceRate}%`,
              },
              { label: "Hiring History", value: stats.totalHiringHistory },
              {
                label: "Accepted Applications",
                value: stats.acceptedApplications,
              },
              {
                label: "Pending Applications",
                value: stats.pendingApplications,
              },
            ]}
          />
        </SectionCard>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard
          title="Latest Hiring"
          subtitle="Your most recent successful hiring record."
        >
          {latestHiring ? (
            <KeyValueGrid
              items={[
                { label: "Company", value: latestHiring.company?.name || "—" },
                { label: "Job Title", value: latestHiring.jobTitle || "—" },
                {
                  label: "Recruiter",
                  value: latestHiring.recruiter?.name || "—",
                },
                { label: "Hired On", value: formatDate(latestHiring.hiredAt) },
              ]}
            />
          ) : (
            <EmptyState text="No hiring history available yet." />
          )}
        </SectionCard>

        <SectionCard
          title="Recent Recruitment Requests"
          subtitle="Latest requests received by you."
        >
          <DataTable
            rows={recentRequests || []}
            emptyText="You have not received any recruitment requests yet."
            columns={[
              {
                key: "recruiter",
                header: "Recruiter",
                render: (row) => (
                  <div>
                    <p className="font-medium text-gray-900">
                      {row.recruiter?.name || "—"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {row.recruiter?.email || "—"}
                    </p>
                  </div>
                ),
              },
              {
                key: "company",
                header: "Company",
                render: (row) => row.company?.name || "—",
              },
              {
                key: "status",
                header: "Status",
                render: (row) => <StatusPill status={row.status} />,
              },
              {
                key: "createdAt",
                header: "Received On",
                render: (row) => formatDate(row.createdAt),
              },
            ]}
          />
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard
          title="Recent Job Applications"
          subtitle="Track your own submitted applications."
        >
          <DataTable
            rows={recentApplications || []}
            emptyText="You have not submitted any applications yet."
            columns={[
              {
                key: "company",
                header: "Company",
                render: (row) => row.company?.name || "—",
              },
              { key: "jobTitle", header: "Job Title" },
              {
                key: "status",
                header: "Status",
                render: (row) => <StatusPill status={row.status} />,
              },
              {
                key: "createdAt",
                header: "Applied On",
                render: (row) => formatDate(row.createdAt),
              },
            ]}
          />
        </SectionCard>

        <SectionCard
          title="Employment History"
          subtitle="Recent resignation or termination records."
        >
          <DataTable
            rows={recentEmploymentHistory || []}
            emptyText="No employment history records available."
            columns={[
              {
                key: "company",
                header: "Company",
                render: (row) => row.company?.name || "—",
              },
              { key: "jobTitle", header: "Job Title" },
              {
                key: "type",
                header: "Type",
                render: (row) => (
                  <StatusPill status={row.type} label={row.type} />
                ),
              },
              {
                key: "date",
                header: "Date",
                render: (row) => formatDate(row.date),
              },
            ]}
          />
        </SectionCard>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { role } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const endpoint =
          role === "admin"
            ? "/dashboard/admin"
            : role === "recruiter"
              ? "/dashboard/recruiter"
              : "/dashboard/user";

        const res = await api.get(endpoint);
        setDashboardData(res?.data || null);
      } catch (err) {
        toast.error(
          err?.response?.data?.message || "Failed to load dashboard.",
        );
      } finally {
        setLoading(false);
      }
    };

    if (role) fetchDashboard();
  }, [role]);

  const hasData = useMemo(() => !!dashboardData?.stats, [dashboardData]);

  if (loading) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
      </section>
    );
  }

  if (!hasData) {
    return (
      <section className="py-10">
        <EmptyState text="No dashboard data available." />
      </section>
    );
  }

  return (
    <section className="space-y-6 pb-10">
      {role === "admin" && <AdminDashboard data={dashboardData} />}
      {role === "recruiter" && <RecruiterDashboard data={dashboardData} />}
      {role === "user" && <UserDashboard data={dashboardData} />}
    </section>
  );
};

export default Dashboard;

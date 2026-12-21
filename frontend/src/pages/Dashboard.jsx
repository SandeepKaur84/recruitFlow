import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock3,
  FileCheck,
  FileText,
  History,
  LayoutDashboard,
  Send,
  Sparkles,
  Trophy,
  UserCheck,
  UserSearch,
  Users,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import Avatar from "../components/Avatar";
import { btn, card, formatDate, metaLabel, metaValue, sectionTitle, timeAgo } from "../components/ui";

/* ───────────────────────── building blocks ───────────────────────── */

const Section = ({ title, description, action, children }) => (
  <div className={card}>
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 px-5 py-4">
      <div>
        <h2 className={sectionTitle}>{title}</h2>
        {description ? <p className="mt-0.5 text-sm text-gray-500">{description}</p> : null}
      </div>
      {action}
    </div>
    <div className="p-5">{children}</div>
  </div>
);

const ViewAll = ({ to, label = "View all" }) => (
  <Link
    to={to}
    className="inline-flex items-center gap-1 text-sm font-semibold text-orange-600 hover:text-orange-700"
  >
    {label}
    <ArrowRight className="h-4 w-4" />
  </Link>
);

/** Percentage with a progress bar so the number is easy to read at a glance. */
const RateBar = ({ label, value, hint, tone = "orange" }) => {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  const bar = { orange: "bg-orange-500", green: "bg-emerald-500", red: "bg-rose-500", blue: "bg-sky-500" }[tone];
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-medium text-gray-700">{label}</p>
        <p className="text-lg font-semibold tabular-nums text-gray-900">{pct}%</p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
        <div className={`h-full rounded-full ${bar}`} style={{ width: `${pct}%` }} />
      </div>
      {hint ? <p className="mt-1.5 text-xs text-gray-500">{hint}</p> : null}
    </div>
  );
};

/** Small label/value facts. */
const Facts = ({ items }) => (
  <dl className="grid gap-4 sm:grid-cols-2">
    {items.map((item) => (
      <div key={item.label} className="rounded-xl bg-gray-50 px-4 py-3">
        <dt className={metaLabel}>{item.label}</dt>
        <dd className={`mt-1 ${metaValue}`}>{item.value ?? "—"}</dd>
      </div>
    ))}
  </dl>
);

/**
 * Readable activity list (works on mobile, unlike wide tables).
 * Each row: avatar/icon, title, subtitle, right side (badge + date).
 */
const ActivityList = ({ rows, empty, render }) => {
  if (!rows?.length) return empty;
  return (
    <ul className="-my-3 divide-y divide-gray-100">
      {rows.map((row, i) => {
        const r = render(row);
        return (
          <li key={row._id || row.candidateId || row.companyId || i} className="flex items-center gap-3 py-3">
            {r.avatar !== undefined ? r.avatar : <Avatar name={r.title || "?"} size="sm" />}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-gray-900">{r.title || "—"}</p>
              {r.subtitle ? <p className="truncate text-sm text-gray-500">{r.subtitle}</p> : null}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              {r.badge}
              {r.date ? (
                <span className="text-xs text-gray-500" title={formatDate(r.date)}>
                  {r.datePrefix ? `${r.datePrefix} ` : ""}
                  {timeAgo(r.date)}
                </span>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
};

const join = (...parts) => parts.filter(Boolean).join(" · ");

/* ───────────────────────── admin ───────────────────────── */

const AdminDashboard = ({ data, name }) => {
  const { stats, insights, recentHirings, recentApplications, topCompaniesByHiring } = data;
  const maxHires = Math.max(1, ...(topCompaniesByHiring || []).map((c) => c.hires || 0));

  return (
    <div className="space-y-6">
      <PageHeader
        icon={LayoutDashboard}
        eyebrow="Admin overview"
        title={`Welcome back, ${name}`}
        description="A snapshot of everything happening on RecruitFlow — people, companies, requests and hires."
        actions={
          <>
            <Link to="/applications" className={btn.secondary}>
              <FileText className="h-4 w-4" />
              Review applications
            </Link>
            <Link to="/users" className={btn.primary}>
              <Users className="h-4 w-4" />
              Manage users
            </Link>
          </>
        }
      />

      {stats.pendingApplications > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <p className="text-sm text-amber-900">
              <span className="font-semibold">
                {stats.pendingApplications} job application{stats.pendingApplications !== 1 ? "s" : ""}
              </span>{" "}
              {stats.pendingApplications !== 1 ? "are" : "is"} waiting for your review.
            </p>
          </div>
          <Link to="/applications" className={btn.secondary}>
            Review now
          </Link>
        </div>
      )}

      <div>
        <h2 className="mb-3 text-sm font-semibold text-gray-700">People & companies</h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatCard icon={Users} tone="orange" title="Candidates" value={stats.totalCandidates}
            subtitle={`${stats.currentlyHiredCandidates} currently employed`} />
          <StatCard icon={UserCheck} tone="blue" title="Recruiters" value={stats.totalRecruiters}
            subtitle={`${stats.totalAdmins} admin account${stats.totalAdmins !== 1 ? "s" : ""}`} />
          <StatCard icon={Building2} tone="violet" title="Companies" value={stats.totalCompanies}
            subtitle={`${stats.activeCompanies} active · ${stats.inactiveCompanies} inactive`} />
          <StatCard icon={CheckCircle2} tone="green" title="Active accounts" value={stats.activeUsers}
            subtitle={`${stats.inactiveUsers} deactivated`} />
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-gray-700">Hiring pipeline</h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatCard icon={Send} tone="blue" title="Recruitment requests" value={stats.totalRequests}
            subtitle={`${stats.pendingRequests} waiting for the candidate`} />
          <StatCard icon={FileText} tone="amber" title="Job applications" value={stats.totalApplications}
            subtitle={`${stats.pendingApplications} waiting for admin review`} />
          <StatCard icon={XCircle} tone="red" title="Declined" value={stats.rejectedRequests + stats.rejectedApplications}
            subtitle={`${stats.rejectedRequests} requests · ${stats.rejectedApplications} applications`} />
          <StatCard icon={FileCheck} tone="green" title="Total hires" value={stats.totalHirings}
            subtitle="Confirmed placements so far" />
        </div>
      </div>

      <Section title="How well is hiring converting?" description="Share of requests and applications that ended in a yes.">
        <div className="grid gap-6 md:grid-cols-3">
          <RateBar label="Requests accepted" value={insights.requestAcceptanceRate} tone="green"
            hint={`${stats.acceptedRequests} of ${stats.totalRequests} requests accepted by candidates`} />
          <RateBar label="Applications accepted" value={insights.applicationAcceptanceRate} tone="blue"
            hint={`${stats.acceptedApplications} of ${stats.totalApplications} applications approved`} />
          <RateBar label="Requests that became hires" value={insights.hiringRateFromRequests} tone="orange"
            hint="Hires compared to all requests sent" />
        </div>
      </Section>

      <div className="grid gap-6 xl:grid-cols-2">
        <Section title="Recent hires" description="Latest confirmed placements." action={<ViewAll to="/hiring-history" />}>
          <ActivityList
            rows={recentHirings}
            empty={<EmptyState icon={FileCheck} title="No hires yet" description="Hires appear here when a candidate accepts a request or an application is approved." />}
            render={(row) => ({
              title: row.candidate?.name,
              subtitle: join(row.jobTitle, row.company?.name),
              date: row.hiredAt,
              datePrefix: "Hired",
            })}
          />
        </Section>

        <Section title="Latest applications" description="Newest job applications from candidates." action={<ViewAll to="/applications" />}>
          <ActivityList
            rows={recentApplications}
            empty={<EmptyState icon={FileText} title="No applications yet" description="Candidates can apply to companies from the Browse Companies page." />}
            render={(row) => ({
              title: row.applicant?.name,
              subtitle: join(row.jobTitle, row.company?.name),
              badge: <StatusBadge status={row.status} />,
              date: row.createdAt,
            })}
          />
        </Section>
      </div>

      <Section title="Top hiring companies" description="Companies with the most completed hires." action={<ViewAll to="/companies" label="All companies" />}>
        {topCompaniesByHiring?.length ? (
          <ol className="space-y-3">
            {topCompaniesByHiring.map((c, i) => (
              <li key={c.companyId || i} className="flex items-center gap-3">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${i === 0 ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-600"}`}>
                  {i === 0 ? <Trophy className="h-3.5 w-3.5" /> : i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate text-sm font-semibold text-gray-900">{c.companyName}</p>
                    <p className="shrink-0 text-sm text-gray-600">
                      <span className="font-semibold text-gray-900">{c.hires}</span> hire{c.hires !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-100">
                    <div className="h-full rounded-full bg-orange-500" style={{ width: `${(c.hires / maxHires) * 100}%` }} />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <EmptyState icon={Building2} title="No hiring data yet" description="Rankings appear after the first hire." />
        )}
      </Section>
    </div>
  );
};

/* ───────────────────────── recruiter ───────────────────────── */

const RecruiterDashboard = ({ data, name }) => {
  const { stats, insights, recentRequests, recentHirings, hiredCandidates } = data;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={LayoutDashboard}
        eyebrow={stats.companyName ? `Recruiter · ${stats.companyName}` : "Recruiter overview"}
        title={`Welcome back, ${name}`}
        description="Find candidates, send them job offers, and track who accepted."
        actions={
          <>
            <Link to="/requests" className={btn.secondary}>
              <Send className="h-4 w-4" />
              Sent requests
            </Link>
            <Link to="/candidates" className={btn.primary}>
              <UserSearch className="h-4 w-4" />
              Find candidates
            </Link>
          </>
        }
      />

      {stats.companyActive === false && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <p className="text-sm text-rose-900">
            <span className="font-semibold">{stats.companyName}</span> is currently inactive. Contact an admin before sending new requests.
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={Send} tone="blue" title="Requests sent" value={stats.totalSentRequests}
          subtitle="All job offers you have sent" />
        <StatCard icon={Clock3} tone="amber" title="Awaiting reply" value={stats.pendingRequests}
          subtitle="Candidate hasn't answered yet" />
        <StatCard icon={CheckCircle2} tone="green" title="Accepted" value={stats.acceptedRequests}
          subtitle={`${stats.rejectedRequests} declined`} />
        <StatCard icon={FileCheck} tone="orange" title="Hires" value={stats.totalHirings}
          subtitle="Candidates placed by you" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Section title="Your performance" description="How candidates respond to your requests.">
            <div className="grid gap-6 sm:grid-cols-3">
              <RateBar label="Accepted" value={insights.acceptanceRate} tone="green" hint="Requests candidates said yes to" />
              <RateBar label="Declined" value={insights.rejectionRate} tone="red" hint="Requests candidates said no to" />
              <RateBar label="Became hires" value={insights.conversionToHiringRate} tone="orange" hint="Requests that ended in a hire" />
            </div>
          </Section>
        </div>
        <Section title="Your company">
          <Facts
            items={[
              { label: "Company", value: stats.companyName || "Not assigned" },
              {
                label: "Status",
                value:
                  stats.companyActive === null ? "—" : <StatusBadge status={stats.companyActive ? "active" : "inactive"} />,
              },
            ]}
          />
        </Section>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Section title="Recent requests" description="Latest job offers you sent." action={<ViewAll to="/requests" />}>
          <ActivityList
            rows={recentRequests}
            empty={
              <EmptyState icon={Send} title="You haven't sent any requests yet"
                description="Browse candidates and send your first job offer."
                action={<Link to="/candidates" className={btn.primary}>Find candidates</Link>} />
            }
            render={(row) => ({
              title: row.candidate?.name,
              subtitle: join(row.jobTitle, row.company?.name),
              badge: <StatusBadge status={row.status} />,
              date: row.createdAt,
              datePrefix: "Sent",
            })}
          />
        </Section>

        <Section title="Recent hires" description="Candidates who joined through you." action={<ViewAll to="/hiring-history" />}>
          <ActivityList
            rows={recentHirings}
            empty={<EmptyState icon={FileCheck} title="No hires yet" description="When a candidate accepts your request, they show up here." />}
            render={(row) => ({
              title: row.candidate?.name,
              subtitle: join(row.jobTitle, row.company?.name),
              date: row.hiredAt,
              datePrefix: "Hired",
            })}
          />
        </Section>
      </div>

      {hiredCandidates?.length > 0 && (
        <Section title="People you've placed" description="Candidates you've hired, most recent first.">
          <ActivityList
            rows={hiredCandidates}
            empty={null}
            render={(row) => ({
              title: row.name,
              subtitle: row.email,
              badge: (
                <span className="text-xs font-medium text-gray-600">
                  {row.totalHires} hire{row.totalHires !== 1 ? "s" : ""}
                </span>
              ),
              date: row.latestHiredAt,
              datePrefix: "Last hired",
            })}
          />
        </Section>
      )}
    </div>
  );
};

/* ───────────────────────── candidate ───────────────────────── */

const NextStep = ({ icon, title, text, to, cta, highlight, onClick }) => {
  const Icon = icon;
  return (
  <div className={`flex flex-col rounded-xl border p-4 ${highlight ? "border-orange-200 bg-orange-50" : "border-gray-200 bg-white"}`}>
    <div className="flex items-center gap-2">
      <Icon className={`h-5 w-5 ${highlight ? "text-orange-600" : "text-gray-500"}`} />
      <p className="text-sm font-semibold text-gray-900">{title}</p>
    </div>
    <p className="mt-1 flex-1 text-sm text-gray-600">{text}</p>
    {to && cta ? (
      <Link to={to} className={`mt-3 self-start ${highlight ? btn.primary : btn.secondary}`}>
        {cta}
      </Link>
    ) : onClick && cta ? (
      <button type="button" onClick={onClick} className={`mt-3 self-start ${highlight ? btn.primary : btn.secondary}`}>
        {cta}
      </button>
    ) : null}
  </div>
  );
};

const UserDashboard = ({ data, name }) => {
  const { stats, insights, latestHiring, recentRequests, recentApplications, recentEmploymentHistory } = data;

  const steps = [];
  if (stats.pendingRequests > 0) {
    steps.push({
      icon: Briefcase,
      title: `${stats.pendingRequests} job offer${stats.pendingRequests !== 1 ? "s" : ""} waiting`,
      text: stats.isCurrentlyHired
        ? "You're employed right now — you'll need to resign before you can accept a new offer."
        : "Recruiters want to hire you. Review the offers and accept or decline.",
      to: "/requests",
      cta: "Review offers",
      highlight: true,
    });
  }
  if (stats.skillsCount === 0) {
    steps.push({
      icon: Sparkles,
      title: "Add your skills",
      text: "Recruiters search candidates by skill — your profile has none yet, so you're harder to find.",
      cta: "Add skills",
      onClick: () => window.dispatchEvent(new Event("open-profile")),
      highlight: steps.length === 0,
    });
  }
  if (!stats.isCurrentlyHired) {
    steps.push({
      icon: Building2,
      title: "Apply to companies",
      text: "Browse active companies and send an application with a short cover letter.",
      to: "/companies",
      cta: "Browse companies",
      highlight: steps.length === 0,
    });
  }
  steps.push({
    icon: FileText,
    title: "Track your applications",
    text:
      stats.pendingApplications > 0
        ? `${stats.pendingApplications} application${stats.pendingApplications !== 1 ? "s are" : " is"} still being reviewed.`
        : "See the status of every application you've sent.",
    to: "/applications",
    cta: "My applications",
  });

  return (
    <div className="space-y-6">
      <PageHeader
        icon={LayoutDashboard}
        eyebrow="Your overview"
        title={`Welcome back, ${name}`}
        description={
          stats.pendingRequests > 0
            ? `You have ${stats.pendingRequests} job offer${stats.pendingRequests !== 1 ? "s" : ""} waiting for your answer.`
            : "Here's where your job search stands today."
        }
        actions={
          !stats.isCurrentlyHired ? (
            <Link to="/companies" className={btn.primary}>
              <Building2 className="h-4 w-4" />
              Browse companies
            </Link>
          ) : null
        }
      />

      {/* Employment status banner */}
      <div className={`${card} overflow-hidden`}>
        <div className={`flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between ${stats.isCurrentlyHired ? "bg-gradient-to-r from-sky-50 to-white" : "bg-gradient-to-r from-emerald-50 to-white"}`}>
          <div className="flex items-start gap-4">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${stats.isCurrentlyHired ? "bg-sky-100 text-sky-700" : "bg-emerald-100 text-emerald-700"}`}>
              <Briefcase className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-medium text-gray-600">Current status</p>
                <StatusBadge status={stats.isCurrentlyHired ? "hired" : "available"} />
              </div>
              {stats.isCurrentlyHired ? (
                <p className="mt-1 text-lg font-semibold text-gray-900">
                  {stats.currentJobTitle || "Employee"}
                  {stats.currentCompany?.name ? <span className="font-normal text-gray-600"> at {stats.currentCompany.name}</span> : null}
                </p>
              ) : (
                <p className="mt-1 text-lg font-semibold text-gray-900">You're open to new opportunities</p>
              )}
              {stats.isCurrentlyHired && stats.hiredAt ? (
                <p className="text-sm text-gray-500">Since {formatDate(stats.hiredAt)} ({timeAgo(stats.hiredAt)})</p>
              ) : null}
            </div>
          </div>
          <Link to="/employment-history" className={btn.secondary}>
            <History className="h-4 w-4" />
            Employment history
          </Link>
        </div>
      </div>

      {/* Next steps */}
      <div>
        <h2 className="mb-3 text-sm font-semibold text-gray-700">What to do next</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {steps.slice(0, 3).map((s) => (
            <NextStep key={s.title} {...s} />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard icon={Briefcase} tone="orange" title="Job offers received" value={stats.totalReceivedRequests}
          subtitle={`${stats.pendingRequests} waiting for your answer`} />
        <StatCard icon={FileText} tone="blue" title="Applications sent" value={stats.totalApplications}
          subtitle={`${stats.pendingApplications} under review · ${stats.acceptedApplications} accepted`} />
        <StatCard icon={Sparkles} tone="violet" title="Skills on profile" value={stats.skillsCount}
          subtitle={stats.skillsCount ? "Helps recruiters find you" : "Add skills to get found"} />
        <StatCard icon={History} tone="gray" title="Past jobs" value={stats.totalHiringHistory}
          subtitle={`${stats.totalEmploymentHistory} job${stats.totalEmploymentHistory !== 1 ? "s" : ""} ended`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Section title="Latest job offers" description="Requests recruiters sent you." action={<ViewAll to="/requests" />}>
          <ActivityList
            rows={recentRequests}
            empty={<EmptyState icon={Briefcase} title="No offers yet" description="Add skills to your profile so recruiters can find you." />}
            render={(row) => ({
              avatar: <Avatar name={row.company?.name || "?"} size="sm" />,
              title: row.jobTitle || row.company?.name,
              subtitle: join(row.company?.name, row.recruiter?.name && `from ${row.recruiter.name}`),
              badge: <StatusBadge status={row.status} />,
              date: row.createdAt,
            })}
          />
        </Section>

        <Section title="Your applications" description="Jobs you applied for." action={<ViewAll to="/applications" />}>
          <ActivityList
            rows={recentApplications}
            empty={
              <EmptyState icon={FileText} title="You haven't applied anywhere yet"
                description="Pick a company and send an application."
                action={<Link to="/companies" className={btn.primary}>Browse companies</Link>} />
            }
            render={(row) => ({
              avatar: <Avatar name={row.company?.name || "?"} size="sm" />,
              title: row.jobTitle,
              subtitle: row.company?.name,
              badge: <StatusBadge status={row.status} />,
              date: row.createdAt,
              datePrefix: "Applied",
            })}
          />
        </Section>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Section title="Most recent hire" description="Your latest successful placement.">
          {latestHiring ? (
            <Facts
              items={[
                { label: "Job title", value: latestHiring.jobTitle || "—" },
                { label: "Company", value: latestHiring.company?.name || "—" },
                { label: "Hired by", value: latestHiring.recruiter?.name || "Admin (via application)" },
                { label: "Hired on", value: formatDate(latestHiring.hiredAt) },
              ]}
            />
          ) : (
            <EmptyState icon={FileCheck} title="No hires yet" description="Accept a job offer or get an application approved to see it here." />
          )}
        </Section>

        <Section title="Jobs that ended" description="Resignations and terminations." action={<ViewAll to="/employment-history" />}>
          <ActivityList
            rows={recentEmploymentHistory}
            empty={<EmptyState icon={History} title="Nothing here" description="You haven't left any job on RecruitFlow." />}
            render={(row) => ({
              avatar: <Avatar name={row.company?.name || "?"} size="sm" />,
              title: row.jobTitle,
              subtitle: row.company?.name,
              badge: <StatusBadge status={row.type} />,
              date: row.date,
            })}
          />
        </Section>
      </div>

      <Section title="Your success rate">
        <div className="grid gap-6 sm:grid-cols-2">
          <RateBar label="Offers you accepted" value={insights.requestAcceptanceRate} tone="green"
            hint={`${stats.acceptedRequests} accepted · ${stats.rejectedRequests} declined`} />
          <RateBar label="Applications approved" value={insights.applicationAcceptanceRate} tone="blue"
            hint={`${stats.acceptedApplications} approved · ${stats.rejectedApplications} rejected`} />
        </div>
      </Section>
    </div>
  );
};

/* ───────────────────────── page ───────────────────────── */

const Dashboard = () => {
  const { role, user } = useAuth();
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
        toast.error(err?.response?.data?.message || "Failed to load dashboard.");
      } finally {
        setLoading(false);
      }
    };

    if (role) fetchDashboard();
  }, [role]);

  const hasData = useMemo(() => !!dashboardData?.stats, [dashboardData]);
  const firstName = user?.name?.split(" ")[0] || "there";

  if (loading) return <LoadingState text="Loading your dashboard…" />;

  if (!hasData) {
    return (
      <EmptyState
        icon={BarChart3}
        title="Dashboard couldn't load"
        description="Check your connection and try again."
        action={
          <button type="button" onClick={() => window.location.reload()} className={btn.primary}>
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

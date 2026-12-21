import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock3, Send, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import useInput from "../hooks/useInput";
import useSearchFilter from "../hooks/useSearchFilter";
import Drawer, { DetailRow } from "../components/Drawer";
import DataTable, { PersonCell } from "../components/DataTable";
import Tabs from "../components/Tabs";
import Toolbar from "../components/Toolbar";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import Avatar from "../components/Avatar";
import ConfirmDialog from "../components/ConfirmDialog";
import { TextAreaField } from "../components/FormFields";
import { btn, chip, formatDate, timeAgo } from "../components/ui";

const Applications = () => {
  const { role } = useAuth();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  const [selected, setSelected] = useState(null);
  const [reviewStatus, setReviewStatus] = useState(null); // "accepted" | "rejected" | null
  const [saving, setSaving] = useState(false);

  const adminRemark = useInput("");

  const { searchQuery, setSearchQuery, filteredData } = useSearchFilter(applications, {
    searchKeys:
      role === "user"
        ? ["company.name", "jobTitle", "status"]
        : ["applicant.name", "company.name", "jobTitle", "status"],
    filters: [],
  });

  const counts = useMemo(() => {
    const c = { all: applications.length, pending: 0, accepted: 0, rejected: 0 };
    applications.forEach((a) => c[a.status] !== undefined && (c[a.status] += 1));
    return c;
  }, [applications]);

  const visible = useMemo(
    () => (tab === "all" ? filteredData : filteredData.filter((a) => a.status === tab)),
    [filteredData, tab],
  );

  const fetchApplications = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const endpoint = role === "user" ? "/job-applications/my" : "/job-applications";
      const res = await api.get(endpoint);
      setApplications(res?.data?.applications || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to fetch applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  const openReview = (status) => {
    adminRemark.setValue("");
    setReviewStatus(status);
  };

  const handleReview = async () => {
    if (!selected || !reviewStatus) return;
    try {
      setSaving(true);
      const res = await api.patch(`/job-applications/${selected._id}/review`, {
        status: reviewStatus,
        adminRemark: adminRemark.value.trim(),
      });
      toast.success(res?.data?.message || "Application updated.");
      setReviewStatus(null);
      setSelected(null);
      fetchApplications(true);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to review application.");
    } finally {
      setSaving(false);
    }
  };

  const columns =
    role === "user"
      ? [
          { key: "job", header: "Role", render: (a) => <PersonCell name={a.jobTitle} sub={a.company?.name} /> },
          { key: "status", header: "Status", render: (a) => <StatusBadge status={a.status} /> },
          {
            key: "date",
            header: "Applied",
            className: "whitespace-nowrap",
            render: (a) => <span className="text-xs text-gray-500" title={formatDate(a.createdAt)}>{timeAgo(a.createdAt)}</span>,
          },
        ]
      : [
          {
            key: "who",
            header: "Applicant",
            render: (a) => (
              <PersonCell avatar={<Avatar name={a.applicant?.name || "?"} size="sm" />} name={a.applicant?.name} sub={a.jobTitle} />
            ),
          },
          { key: "company", header: "Company", hideOnMobile: true, render: (a) => <span className="text-gray-700">{a.company?.name || "—"}</span> },
          { key: "status", header: "Status", render: (a) => <StatusBadge status={a.status} /> },
          {
            key: "date",
            header: "Applied",
            className: "whitespace-nowrap",
            render: (a) => <span className="text-xs text-gray-500" title={formatDate(a.createdAt)}>{timeAgo(a.createdAt)}</span>,
          },
        ];

  const sel = selected;
  const canReview = sel && (role === "admin" || role === "recruiter") && sel.status === "pending";
  const applicantEmployed = sel && role !== "user" && sel.applicant?.isCurrentlyHired;

  return (
    <section className="space-y-5">
      <PageHeader
        icon={Send}
        title={role === "user" ? "My applications" : "Applications"}
        description={
          role === "user"
            ? "Track every job you've applied for."
            : "Review candidates applying to companies."
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard title="Total" value={counts.all} icon={Send} tone="orange" subtitle="All applications" onClick={() => setTab("all")} />
        <StatCard title="Pending" value={counts.pending} icon={Clock3} tone="amber" subtitle={role === "user" ? "Awaiting review" : "Need a decision"} onClick={() => setTab("pending")} />
        <StatCard title="Accepted" value={counts.accepted} icon={CheckCircle2} tone="green" subtitle="Led to a hire" onClick={() => setTab("accepted")} />
        <StatCard title="Rejected" value={counts.rejected} icon={XCircle} tone="red" subtitle="Not selected" onClick={() => setTab("rejected")} />
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { key: "all", label: "All", count: counts.all },
          { key: "pending", label: "Pending", count: counts.pending },
          { key: "accepted", label: "Accepted", count: counts.accepted },
          { key: "rejected", label: "Rejected", count: counts.rejected },
        ]}
      />

      <Toolbar search={searchQuery} onSearch={setSearchQuery} placeholder="Search applications" />

      {loading ? (
        <LoadingState />
      ) : (
        <DataTable
          columns={columns}
          rows={visible}
          onRowClick={setSelected}
          empty={
            <EmptyState
              icon={Send}
              title={applications.length ? "No matches" : "No applications yet"}
            />
          }
        />
      )}

      {sel && (
        <Drawer
          title={sel.jobTitle}
          subtitle={sel.company?.name}
          onClose={() => setSelected(null)}
          footer={
            canReview ? (
              <div className="flex gap-2">
                <button onClick={() => openReview("rejected")} className={`${btn.secondary} flex-1`}>
                  Reject
                </button>
                <button onClick={() => openReview("accepted")} className={`${btn.success} flex-1`}>
                  Accept
                </button>
              </div>
            ) : null
          }
        >
          <div className="mb-5 flex items-center gap-3 rounded-xl bg-gray-50 p-3.5">
            {role === "user" ? (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 text-white">
                <Send className="h-5 w-5" />
              </div>
            ) : (
              <Avatar name={sel.applicant?.name || "?"} size="lg" />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-gray-900">
                {role === "user" ? sel.company?.name || "—" : sel.applicant?.name || "—"}
              </p>
              <p className="truncate text-sm text-gray-500">
                {role === "user" ? sel.jobTitle : sel.applicant?.email || sel.jobTitle}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <StatusBadge status={sel.status} />
                {role !== "user" && sel.applicant ? (
                  <StatusBadge status={sel.applicant.isCurrentlyHired ? "hired" : "available"} />
                ) : null}
              </div>
            </div>
          </div>

          {applicantEmployed && sel.status === "pending" && (
            <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2.5 text-sm text-amber-800">
              This applicant is currently employed.
            </p>
          )}

          <dl className="divide-y divide-gray-100">
            {role !== "user" && <DetailRow label="Applicant">{sel.applicant?.name}</DetailRow>}
            {role !== "user" && sel.applicant?.email && <DetailRow label="Email">{sel.applicant.email}</DetailRow>}
            <DetailRow label="Company">{sel.company?.name}</DetailRow>
            <DetailRow label="Applied">{formatDate(sel.createdAt)}</DetailRow>
            {sel.reviewedAt && (
              <DetailRow label="Reviewed">
                {formatDate(sel.reviewedAt)}
                {sel.reviewedBy?.name ? <span className="font-normal text-gray-500"> · {sel.reviewedBy.name}</span> : null}
              </DetailRow>
            )}
          </dl>

          {sel.skills?.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-xs text-gray-500">Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {sel.skills.map((s) => (
                  <span key={s} className={chip}>{s}</span>
                ))}
              </div>
            </div>
          )}

          {sel.coverLetter && (
            <div className="mt-5">
              <p className="mb-2 text-xs text-gray-500">Cover letter</p>
              <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700">{sel.coverLetter}</p>
            </div>
          )}

          {sel.adminRemark && (
            <div className="mt-5">
              <p className="mb-2 text-xs text-gray-500">Reviewer note</p>
              <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700">{sel.adminRemark}</p>
            </div>
          )}
        </Drawer>
      )}

      {reviewStatus && sel && (
        <ConfirmDialog
          title={reviewStatus === "accepted" ? "Accept application?" : "Reject application?"}
          message={
            reviewStatus === "accepted"
              ? `${sel.applicant?.name || "The applicant"} will be hired at ${sel.company?.name || "this company"}.`
              : `${sel.applicant?.name || "The applicant"} will see it was rejected.`
          }
          confirmLabel={reviewStatus === "accepted" ? "Accept" : "Reject"}
          tone={reviewStatus === "accepted" ? "default" : "danger"}
          loading={saving}
          onCancel={() => setReviewStatus(null)}
          onConfirm={handleReview}
        >
          <TextAreaField label="Note" hook={adminRemark} rows={3} placeholder="Optional" />
        </ConfirmDialog>
      )}
    </section>
  );
};

export default Applications;

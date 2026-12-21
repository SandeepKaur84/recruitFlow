import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Building2,
  CalendarDays,
  CheckCircle2,
  MessageSquareQuote,
  RefreshCw,
  Send,
  StickyNote,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import useInput from "../hooks/useInput";
import useSearchFilter from "../hooks/useSearchFilter";
import Modal from "../components/Modal";
import SearchFilterBar from "../components/SearchFilterBar";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import Avatar from "../components/Avatar";
import { TextAreaField } from "../components/FormFields";
import { btn, cardHover, chip, formatDate, metaLabel, timeAgo } from "../components/ui";

const ApplicationCard = ({ application, role, onReview }) => {
  const canReview =
    (role === "admin" || role === "recruiter") && application.status === "pending";

  return (
    <article className={`${cardHover} flex flex-col p-5`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-gray-900">{application.jobTitle}</h3>
          {application.company?.name && (
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-gray-600">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              {application.company.name}
            </p>
          )}
        </div>
        <StatusBadge status={application.status} />
      </div>

      <div className="mt-4 grid gap-3 border-t border-gray-100 pt-4 sm:grid-cols-2">
        {role !== "user" && (
          <div className="flex items-center gap-3 sm:col-span-2">
            <Avatar name={application.applicant?.name || "?"} size="sm" />
            <div className="min-w-0">
              <p className={metaLabel}>Applicant</p>
              <p className="truncate text-sm font-medium text-gray-900">
                {application.applicant?.name || "—"}
              </p>
              {application.applicant?.email && (
                <p className="truncate text-xs text-gray-500">{application.applicant.email}</p>
              )}
            </div>
            {application.applicant && (
              <StatusBadge
                className="ml-auto"
                status={application.applicant.isCurrentlyHired ? "hired" : "available"}
              />
            )}
          </div>
        )}
        <div className="flex items-start gap-2.5">
          <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
          <div>
            <p className={metaLabel}>Applied</p>
            <p className="text-sm font-medium text-gray-900">
              {formatDate(application.createdAt)}
              {application.createdAt ? (
                <span className="ml-1 font-normal text-gray-500">· {timeAgo(application.createdAt)}</span>
              ) : null}
            </p>
          </div>
        </div>
        {application.reviewedAt && (
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
            <div>
              <p className={metaLabel}>Reviewed</p>
              <p className="text-sm font-medium text-gray-900">
                {formatDate(application.reviewedAt)}
                {application.reviewedBy?.name ? (
                  <span className="font-normal text-gray-500"> by {application.reviewedBy.name}</span>
                ) : null}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4">
        <p className={metaLabel}>Skills</p>
        {application.skills?.length ? (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {application.skills.map((s) => (
              <span key={s} className={chip}>
                {s}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-sm text-gray-500">No skills added</p>
        )}
      </div>

      {application.coverLetter && (
        <div className="mt-4 rounded-lg bg-gray-50 p-3">
          <p className={`${metaLabel} flex items-center gap-1.5`}>
            <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
            Cover letter
          </p>
          <p className="mt-1 text-sm leading-relaxed text-gray-700">{application.coverLetter}</p>
        </div>
      )}

      {application.adminRemark && (
        <div className="mt-4 rounded-lg border border-orange-100 bg-orange-50 p-3">
          <p className="flex items-center gap-1.5 text-xs font-medium text-orange-700">
            <StickyNote className="h-3.5 w-3.5" aria-hidden="true" />
            Reviewer's note
          </p>
          <p className="mt-1 text-sm leading-relaxed text-gray-700">{application.adminRemark}</p>
        </div>
      )}

      {role === "user" && application.status === "pending" && (
        <p className="mt-4 text-sm text-gray-500">
          Waiting for review. You will see the decision here.
        </p>
      )}

      <div className="flex-1" />

      {canReview && (
        <div className="mt-5 flex gap-2 border-t border-gray-100 pt-4">
          <button onClick={() => onReview(application, "accepted")} className={`${btn.success} flex-1`}>
            <CheckCircle2 className="h-4 w-4" />
            Accept
          </button>
          <button onClick={() => onReview(application, "rejected")} className={`${btn.dangerOutline} flex-1`}>
            <XCircle className="h-4 w-4" />
            Reject
          </button>
        </div>
      )}
    </article>
  );
};

const STATUS_TABS = [
  { key: "", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "accepted", label: "Accepted" },
  { key: "rejected", label: "Rejected" },
];

const Applications = () => {
  const { role } = useAuth();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewStatus, setReviewStatus] = useState("accepted");
  const [saving, setSaving] = useState(false);

  const adminRemark = useInput("");

  const filterConfig = useMemo(
    () => [
      {
        key: "status",
        label: "Status",
        type: "select",
        options: ["pending", "accepted", "rejected"],
      },
    ],
    [],
  );

  const {
    searchQuery,
    setSearchQuery,
    activeFilters,
    setFilter,
    clearFilters,
    filteredData,
    resultCount,
    hasActiveFilters,
  } = useSearchFilter(applications, {
    searchKeys:
      role === "user"
        ? ["company.name", "jobTitle", "status"]
        : ["applicant.name", "company.name", "jobTitle", "status"],
    filters: filterConfig,
  });

  const counts = useMemo(() => {
    const c = { "": applications.length, pending: 0, accepted: 0, rejected: 0 };
    applications.forEach((a) => {
      if (c[a.status] !== undefined) c[a.status] += 1;
    });
    return c;
  }, [applications]);

  const fetchApplications = async (silent = false) => {
    try {
      if (silent) setRefreshing(true);
      else setLoading(true);

      const endpoint =
        role === "user" ? "/job-applications/my" : "/job-applications";
      const res = await api.get(endpoint);
      setApplications(res?.data?.applications || []);
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to fetch applications.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [role]);

  const openReview = (application, status) => {
    setSelectedApplication(application);
    setReviewStatus(status);
    adminRemark.setValue("");
    setShowReviewModal(true);
  };

  const applicantIsHired =
    selectedApplication?.applicant?.isCurrentlyHired &&
    reviewStatus === "accepted";

  const handleReview = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const res = await api.patch(
        `/job-applications/${selectedApplication._id}/review`,
        {
          status: reviewStatus,
          adminRemark: adminRemark.value.trim(),
        },
      );

      toast.success(res?.data?.message || "Application updated.");
      setShowReviewModal(false);
      fetchApplications(true);
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to review application.",
      );
    } finally {
      setSaving(false);
    }
  };

  const isAccept = reviewStatus === "accepted";
  const currentTab = activeFilters.status ?? "";

  return (
    <section className="space-y-6 pb-10">
      <PageHeader
        icon={Send}
        title={role === "user" ? "My Applications" : "Job Applications"}
        description={
          role === "user"
            ? "Jobs you have applied for and where each one stands. Apply to new jobs from Browse Companies."
            : "Applications sent by candidates. Accept to hire the candidate, or reject with a note."
        }
        actions={
          <button
            onClick={() => fetchApplications(true)}
            disabled={refreshing}
            className={btn.secondary}
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        }
      />

      {!loading && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by status">
          {STATUS_TABS.map((t) => {
            const active = currentTab === t.key;
            return (
              <button
                key={t.key || "all"}
                role="tab"
                aria-selected={active}
                onClick={() => setFilter("status", t.key)}
                className={`inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium transition ${
                  active
                    ? "bg-gray-900 text-white"
                    : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                {t.label}
                <span
                  className={`rounded-full px-1.5 text-xs font-semibold ${
                    active ? "bg-white/20 text-white" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {counts[t.key]}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <SearchFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeFilters={activeFilters}
        onFilterChange={setFilter}
        onClearFilters={clearFilters}
        resultCount={resultCount}
        hasActiveFilters={hasActiveFilters}
        searchPlaceholder={
          role === "user"
            ? "Search by job title or company…"
            : "Search by applicant, job title or company…"
        }
      />

      {loading ? (
        <LoadingState text="Loading applications…" />
      ) : filteredData.length === 0 ? (
        <EmptyState
          icon={Send}
          title={
            applications.length === 0
              ? role === "user"
                ? "You haven't applied anywhere yet"
                : "No applications yet"
              : "No matching applications"
          }
          description={
            applications.length === 0
              ? role === "user"
                ? "Go to Browse Companies and apply to a company that fits your skills."
                : "Applications from candidates will show up here."
              : "Try a different search or status."
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filteredData.map((application) => (
            <ApplicationCard
              key={application._id}
              application={application}
              role={role}
              onReview={openReview}
            />
          ))}
        </div>
      )}

      {showReviewModal && selectedApplication && (
        <Modal
          onClose={() => setShowReviewModal(false)}
          title={isAccept ? "Accept this application?" : "Reject this application?"}
          description={
            isAccept
              ? `${selectedApplication.applicant?.name || "The candidate"} will be marked as hired as "${selectedApplication.jobTitle}" at ${selectedApplication.company?.name || "this company"}.`
              : `${selectedApplication.applicant?.name || "The candidate"} will see that their application for "${selectedApplication.jobTitle}" was rejected.`
          }
        >
          <form onSubmit={handleReview} className="space-y-5">
            <TextAreaField
              label="Note to the candidate"
              hook={adminRemark}
              rows={4}
              hint="Optional. The candidate will see this note on their application."
              placeholder={
                isAccept
                  ? "e.g. Great skill match — welcome aboard!"
                  : "e.g. We are looking for more backend experience."
              }
            />

            {applicantIsHired && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>
                  This applicant is currently employed at{" "}
                  <strong>
                    {selectedApplication.applicant.currentCompany?.name ||
                      "another company"}
                  </strong>
                  . The server will block this acceptance until they resign.
                </p>
              </div>
            )}

            <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className={btn.secondary}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className={isAccept ? btn.success : btn.danger}
              >
                {isAccept ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                {saving
                  ? "Saving…"
                  : isAccept
                    ? "Accept application"
                    : "Reject application"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
};

export default Applications;

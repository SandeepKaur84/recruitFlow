import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Loader2, RefreshCw, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import useInput from "../hooks/useInput";
import useSearchFilter from "../hooks/useSearchFilter";
import Modal from "../components/Modal";
import SearchFilterBar from "../components/SearchFilterBar";
import EmptyState from "../components/EmptyState";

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

  const getStatusClass = (status) => {
    if (status === "accepted") {
      return "bg-green-100 text-green-700";
    }
    if (status === "rejected") {
      return "bg-red-100 text-red-700";
    }
    return "bg-yellow-100 text-yellow-700";
  };

  return (
    <section className="space-y-6 pb-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
            Recruitment
          </p>
          <h1 className="mt-2 text-2xl font-semibold leading-none text-gray-900 sm:text-3xl">
            Applications
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            {role === "user"
              ? "Track the jobs you have applied for."
              : "Review incoming job applications from users."}
          </p>
        </div>

        <button
          onClick={() => fetchApplications(true)}
          disabled={refreshing}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-gray-100 px-4 text-sm font-medium text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      <SearchFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filters={filterConfig}
        activeFilters={activeFilters}
        onFilterChange={setFilter}
        onClearFilters={clearFilters}
        resultCount={resultCount}
        hasActiveFilters={hasActiveFilters}
        searchPlaceholder="Search applications…"
      />

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
        </div>
      ) : filteredData.length === 0 ? (
        <EmptyState text="No applications found." />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {filteredData.map((application) => (
            <div
              key={application._id}
              className="rounded-xl border-2 border-gray-100 bg-white p-6 shadow-lg"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-gray-900">
                    {application.jobTitle}
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    {application.company?.name}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusClass(
                    application.status,
                  )}`}
                >
                  {application.status}
                </span>
              </div>

              {role !== "user" && (
                <div className="mt-4 text-sm text-gray-600">
                  <p>
                    <span className="font-medium text-gray-900">
                      Applicant:
                    </span>{" "}
                    {application.applicant?.name}
                  </p>
                  <p>
                    <span className="font-medium text-gray-900">Email:</span>{" "}
                    {application.applicant?.email}
                  </p>
                  <p>
                    <span className="font-medium text-gray-900">Skills:</span>{" "}
                    {application.skills?.length
                      ? application.skills.join(", ")
                      : "No skills added"}
                  </p>
                </div>
              )}

              {role === "user" && (
                <div className="mt-4 text-sm text-gray-600">
                  <p>
                    <span className="font-medium text-gray-900">Skills:</span>{" "}
                    {application.skills?.length
                      ? application.skills.join(", ")
                      : "No skills added"}
                  </p>
                </div>
              )}

              {application.coverLetter && (
                <div className="mt-4 rounded-2xl bg-gray-50 p-4">
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                    Message
                  </p>
                  <p className="mt-2 text-sm text-gray-700">
                    {application.coverLetter}
                  </p>
                </div>
              )}

              {application.adminRemark && (
                <div className="mt-4 rounded-2xl bg-orange-50 p-4">
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-orange-500">
                    Review note
                  </p>
                  <p className="mt-2 text-sm text-gray-700">
                    {application.adminRemark}
                  </p>
                </div>
              )}

              {(role === "admin" || role === "recruiter") &&
                application.status === "pending" && (
                  <div className="mt-5 flex gap-2 border-t border-gray-100 pt-4">
                    <button
                      onClick={() => openReview(application, "accepted")}
                      className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-green-600 text-sm font-semibold text-white transition-all duration-200 hover:bg-green-700"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Accept
                    </button>

                    <button
                      onClick={() => openReview(application, "rejected")}
                      className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-red-600 text-sm font-semibold text-white transition-all duration-200 hover:bg-red-700"
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </button>
                  </div>
                )}
            </div>
          ))}
        </div>
      )}

      {showReviewModal && (
        <Modal onClose={() => setShowReviewModal(false)}>
          <div className="border-b border-gray-100 pb-5">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
              Review application
            </p>
            <h2 className="mt-2 text-2xl font-semibold leading-none text-gray-900 sm:text-3xl">
              {reviewStatus === "accepted" ? "Accept" : "Reject"} Application
            </h2>
          </div>

          <form onSubmit={handleReview} className="mt-6 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Remark
              </label>
              <textarea
                value={adminRemark.value}
                onChange={adminRemark.onChange}
                rows={5}
                placeholder="Optional note based on candidate skills and profile..."
                className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-gray-900"
              />
            </div>

            {applicantIsHired && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                ⚠ This applicant is currently employed at{" "}
                <strong>
                  {selectedApplication.applicant.currentCompany?.name ||
                    "another company"}
                </strong>
                . Acceptance will be blocked by the server.
              </div>
            )}

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="h-12 rounded-full bg-gray-100 px-6 text-sm font-medium text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className={`h-12 rounded-full px-6 text-sm font-semibold text-white transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
                  reviewStatus === "accepted"
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {saving
                  ? "Saving…"
                  : reviewStatus === "accepted"
                    ? "Accept Application"
                    : "Reject Application"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
};

export default Applications;

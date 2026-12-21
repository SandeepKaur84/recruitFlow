import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Loader2,
  RefreshCw,
  Send,
  X,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import useInput from "../hooks/useInput";
import useSearchFilter from "../hooks/useSearchFilter";
import Modal from "../components/Modal";
import SearchFilterBar from "../components/SearchFilterBar";
import { InputField } from "../components/FormFields";
import EmptyState from "../components/EmptyState";

const statusIcons = {
  pending: Clock3,
  accepted: CheckCircle2,
  rejected: XCircle,
};

const statusClass = {
  pending: "bg-gray-100 text-gray-700",
  accepted: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-600",
};

const Requests = () => {
  const { role, user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [sending, setSending] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const candidateId = useInput("");
  const jobTitle = useInput("");
  const skillsInput = useInput("");
  const message = useInput("");

  const filterConfig = useMemo(() => {
    if (role === "admin") {
      return [
        {
          key: "status",
          label: "Status",
          type: "select",
          options: ["pending", "accepted", "rejected"],
        },
      ];
    }
    return [];
  }, [role]);

  const {
    searchQuery,
    setSearchQuery,
    activeFilters,
    setFilter,
    clearFilters,
    filteredData,
    resultCount,
    hasActiveFilters,
  } = useSearchFilter(requests, {
    searchKeys: [
      "candidate.name",
      "candidate.email",
      "recruiter.name",
      "jobTitle",
    ],
    filters: filterConfig,
  });

  const fetchRequests = async (silent = false) => {
    try {
      if (silent) setRefreshing(true);
      else setLoading(true);
      let endpoint;
      if (role === "admin") endpoint = "/requests";
      else if (role === "recruiter") endpoint = "/requests/sent/me";
      else if (role === "user") endpoint = "/requests/received/me";
      const res = await api.get(endpoint);
      setRequests(res?.data?.requests || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to fetch requests.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchCandidates = async () => {
    try {
      const res = await api.get("/users/candidates");
      setCandidates(res?.data?.users || []);
    } catch {
      /* non-critical */
    }
  };

  useEffect(() => {
    fetchRequests();
    if (role === "recruiter") fetchCandidates();
  }, [role]);

  const resetForm = () => {
    candidateId.setValue("");
    jobTitle.setValue("");
    skillsInput.setValue("");
    message.setValue("");
    setFormErrors({});
  };

  const validateSend = () => {
    const next = {};
    if (!candidateId.value.trim())
      next.candidateId = "Candidate ID is required.";
    if (!jobTitle.value.trim()) next.jobTitle = "Job title is required.";
    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!validateSend()) return;
    try {
      setSending(true);
      const skills = skillsInput.value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      await api.post("/requests", {
        candidateId: candidateId.value.trim(),
        jobTitle: jobTitle.value.trim(),
        requiredSkills: skills,
        message: message.value.trim(),
      });
      toast.success("Request sent.");
      setShowSendModal(false);
      resetForm();
      fetchRequests(true);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to send request.");
    } finally {
      setSending(false);
    }
  };

  const handleRespond = async (requestId, status) => {
    try {
      await api.patch(`/requests/${requestId}/respond`, { status });
      toast.success(`Request ${status}.`);
      fetchRequests(true);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to respond.");
    }
  };

  const RequestCard = ({ req }) => {
    const StatusIcon = statusIcons[req.status] || Clock3;
    const canRespond =
      role === "user" && req.status === "pending" && !user?.isCurrentlyHired;
    const isHiredBlock =
      role === "user" && req.status === "pending" && user?.isCurrentlyHired;

    return (
      <div className="group rounded-xl border-2 border-gray-100 bg-white p-6 shadow-lg transition-all duration-200 hover:border-orange-200 hover:shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-[15px] font-semibold text-gray-900">
              {req.jobTitle}
            </h3>
            {role !== "user" && req.candidate?.name && (
              <p className="text-sm text-gray-500">
                Candidate: {req.candidate.name}
              </p>
            )}
            {role !== "recruiter" && req.recruiter?.name && (
              <p className="text-sm text-gray-500">
                Recruiter: {req.recruiter.name}
              </p>
            )}
            {req.company?.name && (
              <p className="text-sm text-gray-500">
                Company: {req.company.name}
              </p>
            )}
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusClass[req.status] || "bg-gray-100 text-gray-700"}`}
          >
            <StatusIcon className="h-3 w-3" />
            {req.status}
          </span>
        </div>

        {req.requiredSkills?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {req.requiredSkills.map((s) => (
              <span
                key={s}
                className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700"
              >
                {s}
              </span>
            ))}
          </div>
        )}

        {req.message && (
          <p className="mt-3 text-sm text-gray-500">“{req.message}”</p>
        )}

        {canRespond && (
          <div className="mt-5 flex gap-2 border-t border-gray-100 pt-4">
            <button
              onClick={() => handleRespond(req._id, "accepted")}
              className="flex h-10 flex-1 items-center justify-center rounded-full bg-gray-900 text-sm font-semibold text-white transition-all duration-200 hover:bg-black"
            >
              Accept
            </button>
            <button
              onClick={() => handleRespond(req._id, "rejected")}
              className="flex h-10 flex-1 items-center justify-center rounded-full bg-gray-100 text-sm font-medium text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white"
            >
              Reject
            </button>
          </div>
        )}
        {isHiredBlock && (
          <div className="mt-5 border-t border-gray-100 pt-4">
            <p className="text-center text-xs text-amber-600 font-medium">
              You are currently employed. Resign first to respond to this
              request.
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="space-y-6 pb-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
            {role === "user" ? "Inbox" : "Outreach"}
          </p>
          <h1 className="mt-2 text-2xl font-semibold leading-none text-gray-900 sm:text-3xl">
            {role === "user"
              ? "My Requests"
              : role === "recruiter"
                ? "Sent Requests"
                : "All Requests"}
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            {role === "user"
              ? "Review and respond to recruitment requests."
              : role === "recruiter"
                ? "Requests you have sent to candidates."
                : "Platform-wide recruitment requests."}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => fetchRequests(true)}
            disabled={refreshing}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-gray-100 px-4 text-sm font-medium text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </button>

          {role === "recruiter" && (
            <button
              onClick={() => {
                resetForm();
                setShowSendModal(true);
              }}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-gray-900 px-4 text-sm font-semibold text-white transition-all duration-200 hover:bg-black"
            >
              <Send className="h-4 w-4" />
              New Request
            </button>
          )}
        </div>
      </div>

      {filterConfig.length > 0 && (
        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          filters={filterConfig}
          activeFilters={activeFilters}
          onFilterChange={setFilter}
          onClearFilters={clearFilters}
          resultCount={resultCount}
          hasActiveFilters={hasActiveFilters}
          searchPlaceholder="Search requests…"
        />
      )}

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
        </div>
      ) : filteredData.length === 0 ? (
        <EmptyState text="No requests found." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredData.map((req) => (
            <RequestCard key={req._id} req={req} />
          ))}
        </div>
      )}

      {showSendModal && (
        <Modal onClose={() => setShowSendModal(false)}>
          <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                New request
              </p>
              <h2 className="mt-2 text-2xl font-semibold leading-none text-gray-900 sm:text-3xl">
                Send Recruitment Request
              </h2>
            </div>
            <button
              onClick={() => setShowSendModal(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSend} className="mt-6 space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                Candidate
              </label>
              <select
                value={candidateId.value}
                onChange={candidateId.onChange}
                className="w-full rounded-xl border border-transparent bg-gray-100 px-4 py-3 text-[15px] text-gray-900 outline-none transition-all duration-200 focus:border-orange-500 focus:bg-white focus:ring-[12px] focus:ring-orange-50"
              >
                <option value="">Select a candidate</option>
                {candidates
                  .filter((c) => !c.isCurrentlyHired)
                  .map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} — {c.email}
                    </option>
                  ))}
              </select>
              {formErrors.candidateId && (
                <p className="text-xs text-red-500">{formErrors.candidateId}</p>
              )}
            </div>
            <InputField
              label="Job Title"
              hook={jobTitle}
              error={formErrors.jobTitle}
              placeholder="e.g. Senior React Developer"
            />
            <InputField
              label="Required Skills (comma-separated)"
              hook={skillsInput}
              placeholder="e.g. React, Node.js"
            />
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                Message (optional)
              </label>
              <textarea
                rows={3}
                placeholder="Add a personal message…"
                className="w-full resize-none rounded-xl border border-transparent bg-gray-100 px-4 py-3 text-[15px] text-gray-900 outline-none transition-all duration-200 placeholder:text-gray-500 focus:border-orange-500 focus:bg-white focus:ring-[12px] focus:ring-orange-50"
                {...message.bind}
              />
            </div>

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowSendModal(false)}
                className="h-12 rounded-full bg-gray-100 px-6 text-sm font-medium text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sending}
                className="h-12 rounded-full bg-gray-900 px-6 text-sm font-semibold text-white transition-all duration-200 hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
              >
                {sending ? "Sending…" : "Send Request"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
};

export default Requests;

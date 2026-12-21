import React, { useEffect, useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Info,
  MessageSquareQuote,
  RefreshCw,
  Send,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import useInput from "../hooks/useInput";
import useSearchFilter from "../hooks/useSearchFilter";
import Modal from "../components/Modal";
import SearchFilterBar from "../components/SearchFilterBar";
import { Field, InputField, TextAreaField, baseInputClass } from "../components/FormFields";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import Avatar from "../components/Avatar";
import ConfirmDialog from "../components/ConfirmDialog";
import { btn, cardHover, chip, formatDate, metaLabel, timeAgo } from "../components/ui";

const STATUS_TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "accepted", label: "Accepted" },
  { key: "rejected", label: "Rejected" },
];

const HEADER = {
  user: {
    title: "Job Offers",
    description: "Recruiters who want to hire you. Accept an offer to join the company, or decline it.",
  },
  recruiter: {
    title: "Sent Requests",
    description: "Recruitment requests you have sent to candidates, and whether they have answered.",
  },
  admin: {
    title: "All Requests",
    description: "Every recruitment request sent by recruiters across the platform.",
  },
};

const MetaRow = ({ icon, label, children }) => {
  const Icon = icon;
  return (
  <div className="flex items-start gap-2.5">
    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" aria-hidden="true" />
    <div className="min-w-0">
      <p className={metaLabel}>{label}</p>
      <div className="truncate text-sm font-medium text-gray-900">{children}</div>
    </div>
  </div>
  );
};

const PersonRow = ({ label, person }) => (
  <div className="flex items-center gap-3">
    <Avatar name={person?.name || "?"} size="sm" />
    <div className="min-w-0">
      <p className={metaLabel}>{label}</p>
      <p className="truncate text-sm font-medium text-gray-900">{person?.name || "—"}</p>
      {person?.email ? <p className="truncate text-xs text-gray-500">{person.email}</p> : null}
    </div>
  </div>
);

const RequestCard = ({ req, role, isHired, onRespond }) => {
  const canRespond = role === "user" && req.status === "pending" && !isHired;
  const isHiredBlock = role === "user" && req.status === "pending" && isHired;

  return (
    <article className={`${cardHover} flex flex-col p-5`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-gray-900">{req.jobTitle}</h3>
          {req.company?.name && (
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-gray-600">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              {req.company.name}
            </p>
          )}
        </div>
        <StatusBadge status={req.status} />
      </div>

      <div className="mt-4 grid gap-3 border-t border-gray-100 pt-4">
        {role !== "user" && req.candidate && <PersonRow label="Candidate" person={req.candidate} />}
        {role !== "recruiter" && req.recruiter && <PersonRow label="Recruiter" person={req.recruiter} />}
        <MetaRow icon={CalendarDays} label="Sent">
          {formatDate(req.createdAt)}
          {req.createdAt ? <span className="ml-1 font-normal text-gray-500">· {timeAgo(req.createdAt)}</span> : null}
        </MetaRow>
        {req.respondedAt && (
          <MetaRow icon={CheckCircle2} label="Answered">
            {formatDate(req.respondedAt)}
          </MetaRow>
        )}
      </div>

      {req.requiredSkills?.length > 0 && (
        <div className="mt-4">
          <p className={metaLabel}>Required skills</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {req.requiredSkills.map((s) => (
              <span key={s} className={chip}>
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {req.message && (
        <div className="mt-4 rounded-lg bg-gray-50 p-3">
          <p className={`${metaLabel} flex items-center gap-1.5`}>
            <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
            Message from recruiter
          </p>
          <p className="mt-1 text-sm leading-relaxed text-gray-700">{req.message}</p>
        </div>
      )}

      <div className="flex-1" />

      {canRespond && (
        <div className="mt-5 flex gap-2 border-t border-gray-100 pt-4">
          <button onClick={() => onRespond(req, "accepted")} className={`${btn.success} flex-1`}>
            <CheckCircle2 className="h-4 w-4" />
            Accept offer
          </button>
          <button onClick={() => onRespond(req, "rejected")} className={`${btn.dangerOutline} flex-1`}>
            <XCircle className="h-4 w-4" />
            Decline
          </button>
        </div>
      )}
      {isHiredBlock && (
        <div className="mt-5 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            You are currently employed. To answer this offer, first resign from your current job in{" "}
            <span className="font-semibold">Employment History</span>.
          </p>
        </div>
      )}
    </article>
  );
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
  const [statusTab, setStatusTab] = useState("all");
  const [confirm, setConfirm] = useState(null); // { req, status }
  const [responding, setResponding] = useState(false);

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
      "company.name",
      "jobTitle",
    ],
    filters: filterConfig,
  });

  // Non-admins get simple status tabs instead of a dropdown filter.
  const showTabs = role !== "admin";
  const counts = useMemo(() => {
    const c = { all: requests.length, pending: 0, accepted: 0, rejected: 0 };
    requests.forEach((r) => {
      if (c[r.status] !== undefined) c[r.status] += 1;
    });
    return c;
  }, [requests]);

  const visible = useMemo(
    () =>
      showTabs && statusTab !== "all"
        ? filteredData.filter((r) => r.status === statusTab)
        : filteredData,
    [filteredData, showTabs, statusTab],
  );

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

  const confirmRespond = async () => {
    if (!confirm) return;
    setResponding(true);
    await handleRespond(confirm.req._id, confirm.status);
    setResponding(false);
    setConfirm(null);
  };

  const header = HEADER[role] || HEADER.admin;
  const availableCandidates = candidates.filter((c) => !c.isCurrentlyHired);

  const emptyCopy =
    requests.length === 0
      ? role === "user"
        ? { title: "No job offers yet", description: "When a recruiter sends you a request, it will appear here. Keep your skills up to date so recruiters can find you." }
        : role === "recruiter"
          ? { title: "You haven't sent any requests", description: "Find a candidate and send them a recruitment request to get started." }
          : { title: "No requests yet", description: "Requests sent by recruiters will appear here." }
      : { title: "No matching requests", description: "Try a different search or status." };

  return (
    <section className="space-y-6 pb-10">
      <PageHeader
        icon={BriefcaseBusiness}
        title={header.title}
        description={header.description}
        actions={
          <>
            <button
              onClick={() => fetchRequests(true)}
              disabled={refreshing}
              className={btn.secondary}
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
            {role === "recruiter" && (
              <button
                onClick={() => {
                  resetForm();
                  setShowSendModal(true);
                }}
                className={btn.primary}
              >
                <Send className="h-4 w-4" />
                New request
              </button>
            )}
          </>
        }
      />

      {showTabs && !loading && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by status">
          {STATUS_TABS.map((t) => {
            const active = statusTab === t.key;
            return (
              <button
                key={t.key}
                role="tab"
                aria-selected={active}
                onClick={() => setStatusTab(t.key)}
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
        filters={filterConfig}
        activeFilters={activeFilters}
        onFilterChange={setFilter}
        onClearFilters={clearFilters}
        resultCount={showTabs ? visible.length : resultCount}
        hasActiveFilters={hasActiveFilters}
        searchPlaceholder={
          role === "user"
            ? "Search by job title, company or recruiter…"
            : "Search by candidate, job title or company…"
        }
      />

      {loading ? (
        <LoadingState text="Loading requests…" />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={BriefcaseBusiness}
          title={emptyCopy.title}
          description={emptyCopy.description}
          action={
            role === "recruiter" && requests.length === 0 ? (
              <button
                onClick={() => {
                  resetForm();
                  setShowSendModal(true);
                }}
                className={btn.primary}
              >
                <Send className="h-4 w-4" />
                Send your first request
              </button>
            ) : null
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((req) => (
            <RequestCard
              key={req._id}
              req={req}
              role={role}
              isHired={!!user?.isCurrentlyHired}
              onRespond={(r, status) => setConfirm({ req: r, status })}
            />
          ))}
        </div>
      )}

      {confirm && (
        <ConfirmDialog
          title={confirm.status === "accepted" ? "Accept this job offer?" : "Decline this job offer?"}
          message={
            confirm.status === "accepted"
              ? `You will be marked as hired as "${confirm.req.jobTitle}" at ${confirm.req.company?.name || "this company"}. Your other pending offers can no longer be accepted until you resign.`
              : `The recruiter will see that you declined the "${confirm.req.jobTitle}" offer${confirm.req.company?.name ? ` at ${confirm.req.company.name}` : ""}. This cannot be undone.`
          }
          confirmLabel={confirm.status === "accepted" ? "Yes, accept offer" : "Yes, decline"}
          tone={confirm.status === "accepted" ? "default" : "danger"}
          loading={responding}
          onCancel={() => setConfirm(null)}
          onConfirm={confirmRespond}
        />
      )}

      {showSendModal && (
        <Modal
          onClose={() => setShowSendModal(false)}
          title="Send recruitment request"
          description="Invite a candidate to a role at your company. They can accept or decline."
        >
          <form onSubmit={handleSend} className="space-y-4">
            <Field
              label="Candidate"
              required
              error={formErrors.candidateId}
              hint={
                availableCandidates.length === 0
                  ? "No candidates are open to work right now."
                  : "Only candidates who are open to work are listed."
              }
              htmlFor="send-req-candidate"
            >
              <select
                id="send-req-candidate"
                value={candidateId.value}
                onChange={candidateId.onChange}
                className={baseInputClass}
              >
                <option value="">Select a candidate</option>
                {availableCandidates.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} — {c.email}
                  </option>
                ))}
              </select>
            </Field>
            <InputField
              label="Job title"
              required
              hook={jobTitle}
              error={formErrors.jobTitle}
              placeholder="e.g. Senior React Developer"
            />
            <InputField
              label="Required skills"
              hook={skillsInput}
              hint="Separate skills with commas."
              placeholder="e.g. React, Node.js"
            />
            <TextAreaField
              label="Message"
              hook={message}
              rows={3}
              hint="Optional. A short personal note to the candidate."
              placeholder="Add a personal message…"
            />

            <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowSendModal(false)}
                className={btn.secondary}
              >
                Cancel
              </button>
              <button type="submit" disabled={sending} className={btn.primary}>
                <Send className="h-4 w-4" />
                {sending ? "Sending…" : "Send request"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
};

export default Requests;

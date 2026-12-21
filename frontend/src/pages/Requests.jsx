import React, { useEffect, useMemo, useState } from "react";
import { BriefcaseBusiness, CheckCircle2, Clock3, Plus, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import useInput from "../hooks/useInput";
import useSearchFilter from "../hooks/useSearchFilter";
import Modal from "../components/Modal";
import Drawer, { DetailRow } from "../components/Drawer";
import DataTable, { PersonCell } from "../components/DataTable";
import Tabs from "../components/Tabs";
import Toolbar from "../components/Toolbar";
import { Field, InputField, TextAreaField, baseInputClass } from "../components/FormFields";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import Avatar from "../components/Avatar";
import ConfirmDialog from "../components/ConfirmDialog";
import { btn, chip, formatDate, timeAgo } from "../components/ui";

const TITLE = { user: "Job offers", recruiter: "Sent requests", admin: "Requests" };
const DESCRIPTION = {
  user: "Recruiters who want to hire you.",
  recruiter: "Job requests you've sent to candidates.",
  admin: "Every recruitment request across the platform.",
};

const Requests = () => {
  const { role, user, refreshUser } = useAuth();
  const [requests, setRequests] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  const [selected, setSelected] = useState(null);
  const [confirm, setConfirm] = useState(null); // { req, status }
  const [responding, setResponding] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [sending, setSending] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const candidateId = useInput("");
  const jobTitle = useInput("");
  const skillsInput = useInput("");
  const message = useInput("");

  const { searchQuery, setSearchQuery, filteredData } = useSearchFilter(requests, {
    searchKeys: ["candidate.name", "candidate.email", "recruiter.name", "company.name", "jobTitle"],
    filters: [],
  });

  const counts = useMemo(() => {
    const c = { all: requests.length, pending: 0, accepted: 0, rejected: 0 };
    requests.forEach((r) => c[r.status] !== undefined && (c[r.status] += 1));
    return c;
  }, [requests]);

  const visible = useMemo(
    () => (tab === "all" ? filteredData : filteredData.filter((r) => r.status === tab)),
    [filteredData, tab],
  );

  const fetchRequests = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const endpoint =
        role === "admin" ? "/requests" : role === "recruiter" ? "/requests/sent/me" : "/requests/received/me";
      const res = await api.get(endpoint);
      setRequests(res?.data?.requests || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to fetch requests.");
    } finally {
      setLoading(false);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  const resetForm = () => {
    candidateId.setValue("");
    jobTitle.setValue("");
    skillsInput.setValue("");
    message.setValue("");
    setFormErrors({});
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const next = {};
    if (!candidateId.value.trim()) next.candidateId = "Choose a candidate.";
    if (!jobTitle.value.trim()) next.jobTitle = "Job title is required.";
    setFormErrors(next);
    if (Object.keys(next).length) return;
    try {
      setSending(true);
      await api.post("/requests", {
        candidateId: candidateId.value.trim(),
        jobTitle: jobTitle.value.trim(),
        requiredSkills: skillsInput.value.split(",").map((s) => s.trim()).filter(Boolean),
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

  const confirmRespond = async () => {
    if (!confirm) return;
    setResponding(true);
    try {
      await api.patch(`/requests/${confirm.req._id}/respond`, { status: confirm.status });
      toast.success(confirm.status === "accepted" ? "Offer accepted." : "Offer declined.");
      setSelected(null);
      fetchRequests(true);
      if (confirm.status === "accepted") refreshUser?.();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to respond.");
    } finally {
      setResponding(false);
      setConfirm(null);
    }
  };

  const otherParty = (r) => (role === "user" ? r.recruiter : r.candidate);

  const columns = [
    {
      key: "who",
      header: role === "user" ? "Role" : "Candidate",
      render: (r) =>
        role === "user" ? (
          <PersonCell name={r.jobTitle} sub={r.company?.name} />
        ) : (
          <PersonCell avatar={<Avatar name={r.candidate?.name || "?"} size="sm" />} name={r.candidate?.name} sub={r.jobTitle} />
        ),
    },
    role === "user"
      ? { key: "from", header: "From", hideOnMobile: true, render: (r) => <span className="text-gray-700">{r.recruiter?.name || "—"}</span> }
      : { key: "company", header: "Company", hideOnMobile: true, render: (r) => <span className="text-gray-700">{r.company?.name || "—"}</span> },
    ...(role === "admin"
      ? [{ key: "recruiter", header: "Recruiter", hideOnMobile: true, render: (r) => <span className="text-gray-700">{r.recruiter?.name || "—"}</span> }]
      : []),
    { key: "status", header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    {
      key: "date",
      header: "Sent",
      className: "whitespace-nowrap",
      render: (r) => <span className="text-xs text-gray-500" title={formatDate(r.createdAt)}>{timeAgo(r.createdAt)}</span>,
    },
  ];

  const sel = selected;
  const canRespond = sel && role === "user" && sel.status === "pending" && !user?.isCurrentlyHired;
  const blockedByJob = sel && role === "user" && sel.status === "pending" && user?.isCurrentlyHired;
  const availableCandidates = candidates.filter((c) => !c.isCurrentlyHired);

  return (
    <section className="space-y-5">
      <PageHeader
        icon={BriefcaseBusiness}
        title={TITLE[role] || "Requests"}
        description={DESCRIPTION[role]}
        actions={
          role === "recruiter" ? (
            <button onClick={() => { resetForm(); setShowSendModal(true); }} className={btn.primary}>
              <Plus className="h-4 w-4" />
              New request
            </button>
          ) : null
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard title="Total" value={counts.all} icon={BriefcaseBusiness} tone="orange" subtitle={role === "user" ? "Offers received" : "Requests sent"} onClick={() => setTab("all")} />
        <StatCard title="Pending" value={counts.pending} icon={Clock3} tone="amber" subtitle={role === "user" ? "Waiting for you" : "Awaiting reply"} onClick={() => setTab("pending")} />
        <StatCard title="Accepted" value={counts.accepted} icon={CheckCircle2} tone="green" subtitle="Became hires" onClick={() => setTab("accepted")} />
        <StatCard title="Rejected" value={counts.rejected} icon={XCircle} tone="red" subtitle="Declined" onClick={() => setTab("rejected")} />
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

      <Toolbar search={searchQuery} onSearch={setSearchQuery} placeholder="Search requests" />

      {loading ? (
        <LoadingState />
      ) : (
        <DataTable
          columns={columns}
          rows={visible}
          onRowClick={setSelected}
          empty={
            <EmptyState
              icon={BriefcaseBusiness}
              title={requests.length ? "No matches" : role === "user" ? "No job offers yet" : "No requests yet"}
              action={
                role === "recruiter" && !requests.length ? (
                  <button onClick={() => setShowSendModal(true)} className={btn.secondary}>
                    <Plus className="h-4 w-4" /> New request
                  </button>
                ) : null
              }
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
            canRespond ? (
              <div className="flex gap-2">
                <button onClick={() => setConfirm({ req: sel, status: "rejected" })} className={`${btn.secondary} flex-1`}>
                  Decline
                </button>
                <button onClick={() => setConfirm({ req: sel, status: "accepted" })} className={`${btn.success} flex-1`}>
                  Accept offer
                </button>
              </div>
            ) : null
          }
        >
          <div className="mb-5 flex items-center gap-3 rounded-xl bg-gray-50 p-3.5">
            <Avatar name={otherParty(sel)?.name || "?"} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-gray-900">{otherParty(sel)?.name || "—"}</p>
              <p className="truncate text-sm text-gray-500">
                {role === "user" ? "Recruiter" : "Candidate"}
                {otherParty(sel)?.email ? ` · ${otherParty(sel).email}` : ""}
              </p>
              <div className="mt-1.5">
                <StatusBadge status={sel.status} />
              </div>
            </div>
          </div>

          {blockedByJob && (
            <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2.5 text-sm text-amber-800">
              You're currently employed. Resign from your job before accepting a new offer.
            </p>
          )}

          <dl className="divide-y divide-gray-100">
            {role !== "user" && <DetailRow label="Candidate">{sel.candidate?.name}</DetailRow>}
            {role !== "recruiter" && <DetailRow label="Recruiter">{sel.recruiter?.name}</DetailRow>}
            <DetailRow label="Company">{sel.company?.name}</DetailRow>
            <DetailRow label="Sent">{formatDate(sel.createdAt)}</DetailRow>
            {sel.respondedAt && <DetailRow label="Answered">{formatDate(sel.respondedAt)}</DetailRow>}
            {otherParty(sel)?.email && <DetailRow label="Email">{otherParty(sel).email}</DetailRow>}
          </dl>

          {sel.requiredSkills?.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-xs text-gray-500">Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {sel.requiredSkills.map((s) => (
                  <span key={s} className={chip}>{s}</span>
                ))}
              </div>
            </div>
          )}

          {sel.message && (
            <div className="mt-5">
              <p className="mb-2 text-xs text-gray-500">Message</p>
              <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700">{sel.message}</p>
            </div>
          )}
        </Drawer>
      )}

      {confirm && (
        <ConfirmDialog
          title={confirm.status === "accepted" ? "Accept this offer?" : "Decline this offer?"}
          message={
            confirm.status === "accepted"
              ? `You'll be marked as employed at ${confirm.req.company?.name || "this company"}.`
              : "The recruiter will see that you declined."
          }
          confirmLabel={confirm.status === "accepted" ? "Accept" : "Decline"}
          tone={confirm.status === "accepted" ? "default" : "danger"}
          loading={responding}
          onCancel={() => setConfirm(null)}
          onConfirm={confirmRespond}
        />
      )}

      {showSendModal && (
        <Modal onClose={() => setShowSendModal(false)} title="New request">
          <form onSubmit={handleSend} className="space-y-4">
            <Field label="Candidate" required error={formErrors.candidateId}>
              <select value={candidateId.value} onChange={candidateId.onChange} className={baseInputClass}>
                <option value="">{availableCandidates.length ? "Choose a candidate" : "No one is open to work"}</option>
                {availableCandidates.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} — {c.email}
                  </option>
                ))}
              </select>
            </Field>
            <InputField label="Job title" required hook={jobTitle} error={formErrors.jobTitle} placeholder="Senior React Developer" />
            <InputField label="Skills" hook={skillsInput} placeholder="React, Node.js" hint="Comma separated" />
            <TextAreaField label="Message" hook={message} rows={3} placeholder="Optional" />
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setShowSendModal(false)} className={btn.secondary}>
                Cancel
              </button>
              <button type="submit" disabled={sending} className={btn.primary}>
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

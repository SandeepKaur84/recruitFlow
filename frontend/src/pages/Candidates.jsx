import React, { useEffect, useMemo, useState } from "react";
import { Briefcase, Send, Sparkles, UserCheck, UserSearch } from "lucide-react";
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
import { InputField, TextAreaField } from "../components/FormFields";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import Avatar from "../components/Avatar";
import { btn, chip, formatDate } from "../components/ui";

const SkillChips = ({ skills = [], max = 3 }) => {
  if (!skills.length) return <span className="text-xs text-gray-400">—</span>;
  const shown = skills.slice(0, max);
  const extra = skills.length - shown.length;
  return (
    <div className="flex flex-wrap items-center gap-1">
      {shown.map((s) => (
        <span key={s} className={chip}>{s}</span>
      ))}
      {extra > 0 ? (
        <span className="text-xs text-gray-500" title={skills.slice(max).join(", ")}>+{extra}</span>
      ) : null}
    </div>
  );
};

const Candidates = () => {
  const { role } = useAuth();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  const [selected, setSelected] = useState(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestFor, setRequestFor] = useState(null);
  const [sending, setSending] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const jobTitle = useInput("");
  const skillsInput = useInput("");
  const message = useInput("");

  const { searchQuery, setSearchQuery, filteredData } = useSearchFilter(candidates, {
    searchKeys: ["name", "email", "skills", "currentJobTitle"],
    filters: [],
  });

  const counts = useMemo(() => {
    const hired = candidates.filter((c) => c.isCurrentlyHired).length;
    const freq = {};
    candidates.forEach((c) => (c.skills || []).forEach((sk) => (freq[sk] = (freq[sk] || 0) + 1)));
    const top = Object.entries(freq).sort((a, b) => b[1] - a[1])[0];
    return {
      all: candidates.length,
      available: candidates.length - hired,
      hired,
      topSkill: top ? top[0] : "—",
      topSkillCount: top ? top[1] : 0,
    };
  }, [candidates]);

  const visible = useMemo(() => {
    if (tab === "available") return filteredData.filter((c) => !c.isCurrentlyHired);
    if (tab === "hired") return filteredData.filter((c) => !!c.isCurrentlyHired);
    return filteredData;
  }, [filteredData, tab]);

  const fetchCandidates = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await api.get("/users/candidates");
      setCandidates(res?.data?.users || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to fetch candidates.");
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      await api.get("/companies");
    } catch {
      /* non-critical */
    }
  };

  useEffect(() => {
    fetchCandidates();
    if (role === "recruiter") fetchCompanies();
     
  }, [role]);

  const resetForm = () => {
    jobTitle.setValue("");
    skillsInput.setValue("");
    message.setValue("");
    setFormErrors({});
  };

  const openRequest = (candidate) => {
    resetForm();
    setRequestFor(candidate);
    setShowRequestModal(true);
  };

  const closeRequest = () => {
    setShowRequestModal(false);
    setRequestFor(null);
    resetForm();
  };

  const handleSendRequest = async (e) => {
    e.preventDefault();
    const next = {};
    if (!jobTitle.value.trim()) next.jobTitle = "Job title is required.";
    setFormErrors(next);
    if (Object.keys(next).length) return;

    try {
      setSending(true);
      const payload = {
        candidateId: requestFor._id,
        jobTitle: jobTitle.value.trim(),
        requiredSkills: skillsInput.value.split(",").map((s) => s.trim()).filter(Boolean),
        message: message.value.trim(),
      };
      const res = await api.post("/requests", payload);
      toast.success(res?.data?.message || "Request sent successfully.");
      closeRequest();
      setSelected(null);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to send request.");
    } finally {
      setSending(false);
    }
  };

  const isRecruiter = role === "recruiter";

  const columns = [
    {
      key: "who",
      header: "Candidate",
      render: (c) => <PersonCell avatar={<Avatar name={c.name || "?"} size="sm" />} name={c.name} sub={c.email} />,
    },
    { key: "skills", header: "Skills", hideOnMobile: true, render: (c) => <SkillChips skills={c.skills} /> },
    {
      key: "status",
      header: "Status",
      render: (c) => <StatusBadge status={c.isCurrentlyHired ? "hired" : "available"} />,
    },
    ...(isRecruiter
      ? [
          {
            key: "action",
            header: "",
            className: "text-right",
            render: (c) => (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  openRequest(c);
                }}
                disabled={!!c.isCurrentlyHired}
                title={c.isCurrentlyHired ? "Already employed" : "Send a job request"}
                className={`${btn.secondary} h-8 px-2.5 text-xs`}
              >
                Send request
              </button>
            ),
          },
        ]
      : []),
  ];

  const sel = selected;

  return (
    <section className="space-y-5">
      <PageHeader
        icon={UserSearch}
        title="Candidates"
        description={isRecruiter ? "Find people to hire and send them requests." : "Everyone looking for or holding a job."}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard title="Candidates" value={counts.all} icon={UserSearch} tone="orange" subtitle="On the platform" onClick={() => setTab("all")} />
        <StatCard title="Open to work" value={counts.available} icon={UserCheck} tone="green" subtitle="Available now" onClick={() => setTab("available")} />
        <StatCard title="Employed" value={counts.hired} icon={Briefcase} tone="blue" subtitle="Currently hired" onClick={() => setTab("hired")} />
        <StatCard title="Top skill" value={counts.topSkill} icon={Sparkles} tone="violet" subtitle={counts.topSkillCount ? `${counts.topSkillCount} candidates` : "No skills yet"} />
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { key: "all", label: "All", count: counts.all },
          { key: "available", label: "Open to work", count: counts.available },
          { key: "hired", label: "Employed", count: counts.hired },
        ]}
      />

      <Toolbar search={searchQuery} onSearch={setSearchQuery} placeholder="Search name, email or skill" />

      {loading ? (
        <LoadingState />
      ) : (
        <DataTable
          columns={columns}
          rows={visible}
          onRowClick={setSelected}
          empty={<EmptyState icon={UserSearch} title={candidates.length ? "No matches" : "No candidates yet"} />}
        />
      )}

      {sel && (
        <Drawer
          title="Candidate details"
          onClose={() => setSelected(null)}
          footer={
            isRecruiter ? (
              <button
                onClick={() => openRequest(sel)}
                disabled={!!sel.isCurrentlyHired}
                className={`${btn.primary} w-full`}
              >
                <Send className="h-4 w-4" />
                {sel.isCurrentlyHired ? "Already employed" : "Send request"}
              </button>
            ) : null
          }
        >
          <div className="mb-5 flex items-center gap-3 rounded-xl bg-gray-50 p-3.5">
            <Avatar name={sel.name || "?"} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-gray-900">{sel.name}</p>
              <p className="truncate text-sm text-gray-500">{sel.email}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <StatusBadge status={sel.isCurrentlyHired ? "hired" : "available"} />
                <span className={chip}>{sel.skills?.length || 0} skills</span>
              </div>
            </div>
          </div>

          <dl className="divide-y divide-gray-100">
            {sel.isCurrentlyHired ? (
              <>
                <DetailRow label="Job">{sel.currentJobTitle || "—"}</DetailRow>
                <DetailRow label="Company">{sel.currentCompany?.name || "—"}</DetailRow>
                {sel.hiredAt && <DetailRow label="Since">{formatDate(sel.hiredAt)}</DetailRow>}
              </>
            ) : null}
            <DetailRow label="Joined">{formatDate(sel.createdAt)}</DetailRow>
          </dl>

          <div className="mt-5">
            <p className="mb-2 text-xs text-gray-500">Skills</p>
            {sel.skills?.length ? (
              <div className="flex flex-wrap gap-1.5">
                {sel.skills.map((s) => (
                  <span key={s} className={chip}>{s}</span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">No skills added</p>
            )}
          </div>
        </Drawer>
      )}

      {showRequestModal && requestFor && (
        <Modal onClose={closeRequest} title={`Request ${requestFor.name}`}>
          <form onSubmit={handleSendRequest} className="space-y-4">
            <InputField label="Job title" required hook={jobTitle} error={formErrors.jobTitle} placeholder="Senior React Developer" />
            <InputField label="Skills" hook={skillsInput} placeholder="React, Node.js" hint="Comma separated" />
            <TextAreaField label="Message" hook={message} rows={3} placeholder="Optional" />
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={closeRequest} className={btn.secondary}>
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

export default Candidates;

import React, { useEffect, useMemo, useState } from "react";
import { Briefcase, Mail, RefreshCw, Send, UserSearch } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import useInput from "../hooks/useInput";
import useSearchFilter from "../hooks/useSearchFilter";
import Modal from "../components/Modal";
import SearchFilterBar from "../components/SearchFilterBar";
import { InputField, TextAreaField } from "../components/FormFields";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import Avatar from "../components/Avatar";
import { btn, cardHover, chip, metaLabel } from "../components/ui";

const AVAILABILITY_OPTIONS = ["available", "hired"];
const MAX_SKILLS = 6;

const CandidateCard = ({ candidate, role, onRequest }) => (
  <article className={`${cardHover} flex flex-col p-5`}>
    <div className="flex items-start gap-3">
      <Avatar name={candidate.name} size="lg" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="truncate text-base font-semibold text-gray-900">{candidate.name}</h3>
          <StatusBadge status={candidate.isCurrentlyHired ? "hired" : "available"} />
        </div>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-gray-500">
          <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{candidate.email}</span>
        </p>
      </div>
    </div>

    {candidate.isCurrentlyHired && (candidate.currentJobTitle || candidate.currentCompany?.name) ? (
      <div className="mt-4 flex items-start gap-2.5 rounded-lg bg-sky-50 p-3">
        <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-xs font-medium text-sky-700">Currently working as</p>
          <p className="truncate text-sm font-medium text-gray-900">
            {candidate.currentJobTitle || "Employee"}
            {candidate.currentCompany?.name ? ` at ${candidate.currentCompany.name}` : ""}
          </p>
        </div>
      </div>
    ) : null}

    <div className="mt-4">
      <p className={metaLabel}>Skills</p>
      {candidate.skills?.length ? (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {candidate.skills.slice(0, MAX_SKILLS).map((s) => (
            <span key={s} className={chip}>
              {s}
            </span>
          ))}
          {candidate.skills.length > MAX_SKILLS && (
            <span
              className={`${chip} bg-gray-50 text-gray-500`}
              title={candidate.skills.slice(MAX_SKILLS).join(", ")}
            >
              +{candidate.skills.length - MAX_SKILLS} more
            </span>
          )}
        </div>
      ) : (
        <p className="mt-1 text-sm text-gray-500">No skills listed yet</p>
      )}
    </div>

    <div className="flex-1" />

    {role === "recruiter" && (
      <div className="mt-5 border-t border-gray-100 pt-4">
        {candidate.isCurrentlyHired ? (
          <p className="text-center text-sm text-gray-500">
            Already employed. You can send a request once they are open to work.
          </p>
        ) : (
          <button onClick={() => onRequest(candidate)} className={`${btn.primary} w-full`}>
            <Send className="h-4 w-4" />
            Send job request
          </button>
        )}
      </div>
    )}
  </article>
);

const Candidates = () => {
  const { role } = useAuth();

  const [candidates, setCandidates] = useState([]);
  const [, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [sending, setSending] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const jobTitle = useInput("");
  const skillsInput = useInput("");
  const message = useInput("");
  const companyId = useInput("");

  const filterConfig = useMemo(
    () => [
      {
        key: "isCurrentlyHired",
        label: "Availability",
        type: "select",
        options: AVAILABILITY_OPTIONS,
        optionLabels: ["Open to work", "Employed"],
        // useSearchFilter supports `matchFn` for custom matching.
        matchFn: (item, val) => {
          if (val === "available") return !item.isCurrentlyHired;
          if (val === "hired") return !!item.isCurrentlyHired;
          return true;
        },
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
  } = useSearchFilter(candidates, {
    searchKeys: ["name", "email", "skills", "currentJobTitle"],
    filters: filterConfig,
  });

  const availableCount = useMemo(
    () => candidates.filter((c) => !c.isCurrentlyHired).length,
    [candidates],
  );

  const fetchCandidates = async (silent = false) => {
    try {
      if (silent) setRefreshing(true);
      else setLoading(true);
      const res = await api.get("/users/candidates");
      setCandidates(res?.data?.users || []);
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to fetch candidates.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const res = await api.get("/companies");
      setCompanies(res?.data?.companies || []);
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
    companyId.setValue("");
    setFormErrors({});
    setSelectedCandidate(null);
  };

  const openRequest = (candidate) => {
    setSelectedCandidate(candidate);
    setShowRequestModal(true);
  };

  const closeRequest = () => {
    setShowRequestModal(false);
    resetForm();
  };

  const validateRequest = () => {
    const next = {};
    if (!jobTitle.value.trim()) next.jobTitle = "Job title is required.";
    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSendRequest = async (e) => {
    e.preventDefault();
    if (!validateRequest()) return;

    try {
      setSending(true);
      const skills = skillsInput.value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const payload = {
        candidateId: selectedCandidate._id,
        jobTitle: jobTitle.value.trim(),
        requiredSkills: skills,
        message: message.value.trim(),
      };
      const res = await api.post("/requests", payload);
      toast.success(res?.data?.message || "Request sent successfully.");
      setShowRequestModal(false);
      resetForm();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to send request.");
    } finally {
      setSending(false);
    }
  };


  return (
    <section className="space-y-6 pb-10">
      <PageHeader
        icon={UserSearch}
        title={role === "recruiter" ? "Find Candidates" : "Candidates"}
        description={
          role === "recruiter"
            ? "Search the talent pool by name or skill, and send a job request to anyone who is open to work."
            : "Everyone registered as a candidate, with their skills and current employment."
        }
        actions={
          <button
            onClick={() => fetchCandidates(true)}
            disabled={refreshing}
            className={btn.secondary}
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        }
      />

      {!loading && candidates.length > 0 && (
        <div className="flex flex-wrap gap-3 text-sm">
          <span className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-gray-700">
            <span className="font-semibold text-gray-900">{candidates.length}</span> candidates
          </span>
          <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-emerald-800">
            <span className="font-semibold">{availableCount}</span> open to work
          </span>
          <span className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-sky-800">
            <span className="font-semibold">{candidates.length - availableCount}</span> employed
          </span>
        </div>
      )}

      <SearchFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filters={filterConfig}
        activeFilters={activeFilters}
        onFilterChange={setFilter}
        onClearFilters={clearFilters}
        resultCount={resultCount}
        hasActiveFilters={hasActiveFilters}
        searchPlaceholder="Search by name, email, skill or job title…"
      />

      {loading ? (
        <LoadingState text="Loading candidates…" />
      ) : !filteredData.length ? (
        <EmptyState
          icon={UserSearch}
          title={candidates.length === 0 ? "No candidates yet" : "No matching candidates"}
          description={
            candidates.length === 0
              ? "Candidates appear here once they register on RecruitFlow."
              : "Try a different name or skill, or clear the filters."
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredData.map((candidate) => (
            <CandidateCard
              key={candidate._id}
              candidate={candidate}
              role={role}
              onRequest={openRequest}
            />
          ))}
        </div>
      )}

      {showRequestModal && selectedCandidate && (
        <Modal
          onClose={closeRequest}
          title={`Send job request to ${selectedCandidate.name}`}
          description="The candidate will see this in their Job Offers and can accept or decline. The request is sent on behalf of your company."
        >
          <div className="mb-5 flex items-center gap-3 rounded-lg bg-gray-50 p-3">
            <Avatar name={selectedCandidate.name} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-gray-900">{selectedCandidate.name}</p>
              <p className="truncate text-xs text-gray-500">{selectedCandidate.email}</p>
            </div>
          </div>

          <form onSubmit={handleSendRequest} className="space-y-4">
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
              placeholder="e.g. React, Node.js, MongoDB"
            />
            <TextAreaField
              label="Message"
              hook={message}
              rows={4}
              hint="Optional. Tell the candidate why they are a good fit."
              placeholder="Add a personal message to the candidate…"
            />

            <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
              <button type="button" onClick={closeRequest} className={btn.secondary}>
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

export default Candidates;

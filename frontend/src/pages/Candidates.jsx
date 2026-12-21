import React, { useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  Loader2,
  RefreshCw,
  Send,
  UserSearch,
  X,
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

const AVAILABILITY_OPTIONS = ["available", "hired"];

const SkillPill = ({ skill }) => (
  <span className="inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
    {skill}
  </span>
);

const HiringBadge = ({ isHired }) =>
  isHired ? (
    <span className="inline-flex rounded-full bg-orange-100 border border-orange-200 px-3 py-1.5 text-xs font-semibold text-orange-600">
      Currently Hired
    </span>
  ) : (
    <span className="inline-flex rounded-full bg-green-50 border border-green-200 px-3 py-1.5 text-xs font-semibold text-green-700">
      Available
    </span>
  );

const Candidates = () => {
  const { role } = useAuth();

  const [candidates, setCandidates] = useState([]);
  const [companies, setCompanies] = useState([]);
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
        transform: (val, item) => {
          if (val === "available") return !item.isCurrentlyHired;
          if (val === "hired") return item.isCurrentlyHired;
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
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
            Talent Pool
          </p>
          <h1 className="mt-2 text-2xl font-semibold leading-none text-gray-900 sm:text-3xl">
            Candidates
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Browse and search available candidates.
          </p>
        </div>

        <button
          onClick={() => fetchCandidates(true)}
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
        searchPlaceholder="Search by name, email or skill…"
      />

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
        </div>
      ) : !filteredData.length ? (
        <EmptyState text="No candidates found." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredData.map((candidate) => (
            <div
              key={candidate._id}
              className="group flex flex-col justify-between rounded-xl border-2 border-gray-100 bg-white p-6 shadow-lg transition-all duration-200 hover:border-orange-200 hover:shadow-xl"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-semibold text-gray-900">
                      {candidate.name}
                    </p>
                    <p className="mt-0.5 truncate text-sm text-gray-500">
                      {candidate.email}
                    </p>
                  </div>
                  <HiringBadge isHired={candidate.isCurrentlyHired} />
                </div>

                {candidate.isCurrentlyHired && candidate.currentJobTitle ? (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Briefcase className="h-3.5 w-3.5 shrink-0 text-gray-500" />
                    <span className="truncate">
                      {candidate.currentJobTitle}
                    </span>
                  </div>
                ) : null}

                {candidate.skills?.length ? (
                  <div className="flex flex-wrap gap-1.5">
                    {candidate.skills.slice(0, 6).map((s) => (
                      <SkillPill key={s} skill={s} />
                    ))}
                    {candidate.skills.length > 6 && (
                      <span className="inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-500">
                        +{candidate.skills.length - 6} more
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No skills listed</p>
                )}
              </div>

              {role === "recruiter" && (
                <div className="mt-5 border-t border-gray-100 pt-4">
                  {candidate.isCurrentlyHired ? (
                    <div
                      title="Candidate is currently employed"
                      className="inline-flex h-10 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-gray-100 px-4 text-sm font-medium text-gray-400"
                    >
                      Currently Employed
                    </div>
                  ) : (
                    <button
                      onClick={() => openRequest(candidate)}
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-gray-900 px-4 text-sm font-semibold text-white transition-all duration-200 hover:bg-black"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Send Request
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showRequestModal && selectedCandidate && (
        <Modal onClose={() => setShowRequestModal(false)}>
          <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                New request
              </p>
              <h2 className="mt-2 text-2xl font-semibold leading-none text-gray-900 sm:text-3xl">
                Send to {selectedCandidate.name}
              </h2>
              <p className="mt-1.5 text-sm text-gray-500">
                {selectedCandidate.email}
              </p>
            </div>
            <button
              onClick={() => {
                setShowRequestModal(false);
                resetForm();
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSendRequest} className="mt-6 space-y-4">
            <InputField
              label="Job Title"
              hook={jobTitle}
              error={formErrors.jobTitle}
              placeholder="e.g. Senior React Developer"
            />
            <InputField
              label="Required Skills (comma-separated)"
              hook={skillsInput}
              placeholder="e.g. React, Node.js, MongoDB"
            />
            <div className="space-y-2">
              <label className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                Message (optional)
              </label>
              <textarea
                rows={4}
                placeholder="Add a personal message to the candidate…"
                className="w-full resize-none rounded-xl border border-transparent bg-gray-100 px-4 py-3 text-[15px] text-gray-900 outline-none transition-all duration-200 placeholder:text-gray-500 focus:border-orange-500 focus:bg-white focus:ring-[12px] focus:ring-orange-50"
                {...message.bind}
              />
            </div>

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setShowRequestModal(false);
                  resetForm();
                }}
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

export default Candidates;

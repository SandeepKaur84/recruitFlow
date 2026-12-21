import React, { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Send,
  UserX,
  Users,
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

const Companies = () => {
  const { role, user, refreshUser } = useAuth();

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [applying, setApplying] = useState(false);
  const [applyErrors, setApplyErrors] = useState({});

  const name = useInput("");
  const jobTitle = useInput("");
  const skills = useInput("");
  const coverLetter = useInput("");

  const [isHired, setIsHired] = useState(false);
  const [hiredCompanyId, setHiredCompanyId] = useState(null);

  const [showResignModal, setShowResignModal] = useState(false);
  const [resigningCompany, setResigningCompany] = useState(null);
  const [resignReason, setResignReason] = useState("");
  const [resigning, setResigning] = useState(false);

  const [showFireModal, setShowFireModal] = useState(false);
  const [firingEmployee, setFiringEmployee] = useState(null);
  const [firingCompany, setFiringCompany] = useState(null);
  const [fireReason, setFireReason] = useState("");
  const [firing, setFiring] = useState(false);

  useEffect(() => {
    if (role === "user") {
      setIsHired(user?.isCurrentlyHired === true);
      setHiredCompanyId(
        user?.currentCompany?._id
          ? String(user.currentCompany._id)
          : user?.currentCompany
            ? String(user.currentCompany)
            : null,
      );
    } else {
      setIsHired(false);
      setHiredCompanyId(null);
    }
  }, [role, user]);

  const hiredCompany = companies.find((c) => String(c._id) === hiredCompanyId);

  const filterConfig = useMemo(
    () =>
      role === "user"
        ? []
        : [
            {
              key: "isActive",
              label: "Status",
              type: "select",
              options: ["active", "inactive"],
              transform: (val, item) => {
                if (val === "active") return item.isActive;
                if (val === "inactive") return !item.isActive;
                return true;
              },
            },
          ],
    [role],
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
  } = useSearchFilter(companies, {
    searchKeys: ["name"],
    filters: filterConfig,
  });

  const fetchCompanies = async (silent = false) => {
    try {
      if (silent) setRefreshing(true);
      else setLoading(true);

      const res = await api.get("/companies");
      setCompanies(res?.data?.companies || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to fetch companies.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const openCreate = () => {
    setEditingCompany(null);
    name.setValue("");
    setFormErrors({});
    setShowFormModal(true);
  };

  const openEdit = (company) => {
    setEditingCompany(company);
    name.setValue(company.name);
    setFormErrors({});
    setShowFormModal(true);
  };

  const openApply = (company) => {
    setSelectedCompany(company);
    jobTitle.setValue("");
    skills.setValue("");
    coverLetter.setValue("");
    setApplyErrors({});
    setShowApplyModal(true);
  };

  const validateCompanyForm = () => {
    const next = {};
    if (!name.value.trim()) next.name = "Company name is required.";
    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateApplyForm = () => {
    const next = {};
    if (!jobTitle.value.trim()) next.jobTitle = "Job title is required.";
    setApplyErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateCompanyForm()) return;

    try {
      setSaving(true);
      const payload = { name: name.value.trim() };

      if (editingCompany) {
        const res = await api.patch(
          `/companies/${editingCompany._id}`,
          payload,
        );
        toast.success(res?.data?.message || "Company updated.");
      } else {
        const res = await api.post("/companies", payload);
        toast.success(res?.data?.message || "Company created.");
      }

      setShowFormModal(false);
      fetchCompanies(true);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to save company.");
    } finally {
      setSaving(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!validateApplyForm()) return;

    try {
      setApplying(true);

      const payload = {
        companyId: selectedCompany?._id,
        jobTitle: jobTitle.value.trim(),
        skills: skills.value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        coverLetter: coverLetter.value.trim(),
      };

      const res = await api.post("/job-applications", payload);
      toast.success(res?.data?.message || "Application submitted.");
      setShowApplyModal(false);
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to submit application.",
      );
    } finally {
      setApplying(false);
    }
  };

  const handleStatusToggle = async (companyId, currentStatus) => {
    try {
      const res = await api.patch(`/companies/${companyId}/status`, {
        isActive: !currentStatus,
      });
      toast.success(res?.data?.message || "Status updated.");
      fetchCompanies(true);
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to update company status.",
      );
    }
  };

  const openResignModal = (company) => {
    setResigningCompany(company);
    setResignReason("");
    setShowResignModal(true);
  };

  const handleResignSubmit = async () => {
    try {
      setResigning(true);
      const res = await api.post("/employment/resign", {
        reason: resignReason.trim(),
      });
      toast.success(res?.data?.message || "Resigned successfully.");
      setIsHired(false);
      setHiredCompanyId(null);
      setShowResignModal(false);
      await fetchCompanies(true);
      if (typeof refreshUser === "function") {
        await refreshUser();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to resign.");
    } finally {
      setResigning(false);
    }
  };

  const openFireModal = (employee, company) => {
    setFiringEmployee(employee);
    setFiringCompany(company);
    setFireReason("");
    setShowFireModal(true);
  };

  const handleFireSubmit = async () => {
    try {
      setFiring(true);
      const res = await api.post("/employment/fire", {
        candidateId: firingEmployee?._id,
        reason: fireReason.trim(),
      });
      toast.success(res?.data?.message || "Employee removed.");
      setShowFireModal(false);
      fetchCompanies(true);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to fire employee.");
    } finally {
      setFiring(false);
    }
  };

  return (
    <section className="space-y-6 pb-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
            Directory
          </p>
          <h1 className="mt-2 text-2xl font-semibold leading-none text-gray-900 sm:text-3xl">
            Companies
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            {role === "admin"
              ? "Manage partner organisations for recruitment."
              : "Browse companies and apply for available opportunities."}
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <button
            onClick={() => fetchCompanies(true)}
            disabled={refreshing}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-gray-100 px-4 text-sm font-medium text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </button>

          {role === "admin" && (
            <button
              onClick={openCreate}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-gray-900 px-4 text-sm font-semibold text-white transition-all duration-200 hover:bg-black"
            >
              <Plus className="h-4 w-4" />
              Add Company
            </button>
          )}
        </div>
      </div>

      {role === "user" && isHired && (
        <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-200 text-green-700">
            <Building2 className="h-4 w-4" />
          </div>
          <div>
            <p className="font-semibold">Currently Employed</p>
            <p className="text-xs text-green-700">
              {user?.currentJobTitle && (
                <span className="font-medium">{user.currentJobTitle}</span>
              )}
              {user?.currentJobTitle && hiredCompany && " · "}
              {hiredCompany && hiredCompany.name}
              {!hiredCompany && hiredCompanyId && " · Your employer"}
            </p>
          </div>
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
        searchPlaceholder="Search companies…"
      />

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
        </div>
      ) : filteredData.length === 0 ? (
        <EmptyState text="No companies found." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredData.map((company) => (
            <div
              key={company._id}
              className="group flex flex-col rounded-xl border-2 border-gray-100 bg-white p-6 shadow-lg transition-all duration-200 hover:border-orange-200 hover:shadow-xl"
            >
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                  <Building2 className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-gray-900">
                    {company.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {company.isActive ? "Active" : "Inactive"}
                  </p>
                </div>
              </div>

              {company.recruiters?.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-1">
                  {company.recruiters.map((r) => (
                    <span
                      key={r._id}
                      title={r.email}
                      className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700"
                    >
                      <Users className="h-3 w-3" />
                      {r.name}
                    </span>
                  ))}
                </div>
              )}

              {(role === "admin" || role === "recruiter") &&
                company.employees?.length > 0 && (
                  <div className="mb-3 rounded-xl border border-gray-100 bg-gray-50 p-3">
                    <p className="mb-2 text-xs font-medium uppercase tracking-[0.12em] text-gray-400">
                      Employees ({company.employees.length})
                    </p>
                    <div className="space-y-2">
                      {company.employees.map((emp) => (
                        <div
                          key={emp._id}
                          className="flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-gray-900">
                              {emp.name}
                            </p>
                            <p className="truncate text-xs text-gray-500">
                              {emp.currentJobTitle || "—"}
                            </p>
                          </div>

                          {(role === "admin" ||
                            (role === "recruiter" &&
                              String(user?.company) ===
                                String(company._id))) && (
                            <button
                              onClick={() => openFireModal(emp, company)}
                              className="flex shrink-0 items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-100"
                            >
                              <UserX className="h-3 w-3" />
                              Fire
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {role === "admin" && (
                <div className="mt-auto flex gap-2 border-t border-gray-100 pt-4">
                  <button
                    onClick={() => openEdit(company)}
                    className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-gray-100 text-sm font-medium text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>

                  <button
                    onClick={() =>
                      handleStatusToggle(company._id, company.isActive)
                    }
                    className="flex h-10 flex-1 items-center justify-center rounded-full bg-gray-900 text-sm font-semibold text-white transition-all duration-200 hover:bg-black"
                  >
                    {company.isActive ? "Deactivate" : "Activate"}
                  </button>
                </div>
              )}

              {role === "user" && company.isActive && (
                <div className="mt-auto border-t border-gray-100 pt-4">
                  {isHired ? (
                    String(company._id) === hiredCompanyId ? (
                      <div className="space-y-2">
                        <div className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-green-100 text-sm font-semibold text-green-800">
                          <Building2 className="h-4 w-4" />
                          Your Current Employer
                        </div>
                        <button
                          onClick={() => openResignModal(company)}
                          className="flex h-10 w-full items-center justify-center gap-2 rounded-full border border-red-200 bg-red-50 text-sm font-medium text-red-700 transition hover:bg-red-100"
                        >
                          <LogOut className="h-4 w-4" />
                          Resign
                        </button>
                      </div>
                    ) : (
                      <div
                        title="Leave your current position before applying here"
                        className="flex h-10 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-gray-100 text-sm font-medium text-gray-400"
                      >
                        <Send className="h-4 w-4" />
                        Already Employed
                      </div>
                    )
                  ) : (
                    <button
                      onClick={() => openApply(company)}
                      className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-gray-900 text-sm font-semibold text-white transition-all duration-200 hover:bg-black"
                    >
                      <Send className="h-4 w-4" />
                      Apply for Job
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showFormModal && (
        <Modal onClose={() => setShowFormModal(false)}>
          <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                Company details
              </p>
              <h2 className="mt-2 text-2xl font-semibold leading-none text-gray-900 sm:text-3xl">
                {editingCompany ? "Edit Company" : "New Company"}
              </h2>
            </div>

            <button
              onClick={() => setShowFormModal(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSave} className="mt-6 space-y-5">
            <InputField
              label="Company Name"
              hook={name}
              error={formErrors.name}
              placeholder="e.g. Acme Corp"
            />

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className="h-12 rounded-full bg-gray-100 px-6 text-sm font-medium text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="h-12 rounded-full bg-gray-900 px-6 text-sm font-semibold text-white transition-all duration-200 hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving…" : editingCompany ? "Update" : "Create"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showApplyModal && (
        <Modal onClose={() => setShowApplyModal(false)}>
          <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                Job application
              </p>
              <h2 className="mt-2 text-2xl font-semibold leading-none text-gray-900 sm:text-3xl">
                Apply to {selectedCompany?.name}
              </h2>
            </div>

            <button
              onClick={() => setShowApplyModal(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleApply} className="mt-6 space-y-5">
            <InputField
              label="Job Title"
              hook={jobTitle}
              error={applyErrors.jobTitle}
              placeholder="e.g. Frontend Developer"
            />

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Skills
              </label>
              <textarea
                value={skills.value}
                onChange={skills.onChange}
                rows={3}
                placeholder="e.g. React, Node.js, MongoDB"
                className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-gray-900"
              />
              <p className="mt-1 text-xs text-gray-500">
                Separate skills with commas.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Cover Letter / Message
              </label>
              <textarea
                value={coverLetter.value}
                onChange={coverLetter.onChange}
                rows={5}
                placeholder="Tell us why you're a good fit..."
                className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-gray-900"
              />
            </div>

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowApplyModal(false)}
                className="h-12 rounded-full bg-gray-100 px-6 text-sm font-medium text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={applying}
                className="h-12 rounded-full bg-gray-900 px-6 text-sm font-semibold text-white transition-all duration-200 hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
              >
                {applying ? "Submitting…" : "Submit Application"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showResignModal && (
        <Modal onClose={() => setShowResignModal(false)}>
          <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                Confirm action
              </p>
              <h2 className="mt-2 text-2xl font-semibold leading-none text-gray-900 sm:text-3xl">
                Resign from {resigningCompany?.name}?
              </h2>
            </div>
            <button
              onClick={() => setShowResignModal(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 space-y-5">
            <p className="text-sm text-gray-600">
              This will end your employment at{" "}
              <strong>{resigningCompany?.name}</strong>. You can apply to other
              companies afterward.
            </p>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Reason{" "}
                <span className="font-normal text-gray-400">(optional)</span>
              </label>
              <textarea
                value={resignReason}
                onChange={(e) => setResignReason(e.target.value)}
                rows={3}
                placeholder="e.g. Personal reasons, better opportunity…"
                className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-gray-900"
              />
            </div>

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowResignModal(false)}
                className="h-12 rounded-full bg-gray-100 px-6 text-sm font-medium text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleResignSubmit}
                disabled={resigning}
                className="h-12 rounded-full bg-red-600 px-6 text-sm font-semibold text-white transition-all duration-200 hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {resigning ? "Resigning…" : "Confirm Resign"}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {showFireModal && (
        <Modal onClose={() => setShowFireModal(false)}>
          <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                Confirm action
              </p>
              <h2 className="mt-2 text-2xl font-semibold leading-none text-gray-900 sm:text-3xl">
                Fire {firingEmployee?.name}?
              </h2>
            </div>
            <button
              onClick={() => setShowFireModal(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 space-y-5">
            <p className="text-sm text-gray-600">
              This will remove <strong>{firingEmployee?.name}</strong> from{" "}
              <strong>{firingCompany?.name}</strong>. This action is permanently
              recorded.
            </p>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Reason{" "}
                <span className="font-normal text-gray-400">(optional)</span>
              </label>
              <textarea
                value={fireReason}
                onChange={(e) => setFireReason(e.target.value)}
                rows={3}
                placeholder="e.g. Performance issues, contract ended…"
                className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-gray-900"
              />
            </div>

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowFireModal(false)}
                className="h-12 rounded-full bg-gray-100 px-6 text-sm font-medium text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleFireSubmit}
                disabled={firing}
                className="h-12 rounded-full bg-red-600 px-6 text-sm font-semibold text-white transition-all duration-200 hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {firing ? "Processing…" : "Confirm Fire"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
};

export default Companies;

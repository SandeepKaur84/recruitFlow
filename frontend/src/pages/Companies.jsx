import React, { useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  Building2,
  LogOut,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Send,
  UserX,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import useInput from "../hooks/useInput";
import useSearchFilter from "../hooks/useSearchFilter";
import Modal from "../components/Modal";
import SearchFilterBar from "../components/SearchFilterBar";
import { InputField, TextAreaField, Field, textAreaClass } from "../components/FormFields";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import StatCard from "../components/StatCard";
import Avatar from "../components/Avatar";
import ConfirmDialog from "../components/ConfirmDialog";
import { btn, cardHover, metaLabel } from "../components/ui";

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

  // Company whose active/inactive status the admin is about to change
  const [toggleTarget, setToggleTarget] = useState(null);
  const [toggling, setToggling] = useState(false);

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

  const confirmStatusToggle = async () => {
    if (!toggleTarget) return;
    setToggling(true);
    await handleStatusToggle(toggleTarget._id, toggleTarget.isActive);
    setToggling(false);
    setToggleTarget(null);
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

  const isAdmin = role === "admin";
  const activeCount = companies.filter((c) => c.isActive).length;
  const employeeCount = companies.reduce(
    (sum, c) => sum + (c.employees?.length || 0),
    0,
  );

  const canFireAt = (company) =>
    role === "admin" ||
    (role === "recruiter" && String(user?.company) === String(company._id));

  return (
    <section className="space-y-6 pb-10">
      <PageHeader
        icon={Building2}
        title={isAdmin ? "Companies" : "Browse Companies"}
        description={
          isAdmin
            ? "Add and manage the partner companies that recruiters hire for. Inactive companies are hidden from candidates."
            : "Find a company you'd like to work for and send them a job application."
        }
        actions={
          <>
            <button
              onClick={() => fetchCompanies(true)}
              disabled={refreshing}
              className={btn.secondary}
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            {isAdmin && (
              <button onClick={openCreate} className={btn.primary}>
                <Plus className="h-4 w-4" />
                Add Company
              </button>
            )}
          </>
        }
      />

      {isAdmin && !loading && (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Total companies"
            value={companies.length}
            subtitle="All partner companies"
            icon={Building2}
            tone="orange"
          />
          <StatCard
            title="Active"
            value={activeCount}
            subtitle="Visible to candidates"
            icon={Power}
            tone="green"
          />
          <StatCard
            title="Employees placed"
            value={employeeCount}
            subtitle="Currently working at these companies"
            icon={Users}
            tone="blue"
          />
        </div>
      )}

      {role === "user" && isHired && (
        <div className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Briefcase className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-emerald-900">
                You are currently employed
              </p>
              <p className="text-sm text-emerald-800">
                {user?.currentJobTitle && (
                  <span className="font-medium">{user.currentJobTitle}</span>
                )}
                {user?.currentJobTitle && hiredCompany && " at "}
                {hiredCompany && (
                  <span className="font-medium">{hiredCompany.name}</span>
                )}
                {!hiredCompany && hiredCompanyId && " · Your employer"}
                . To apply elsewhere, resign from your current job first.
              </p>
            </div>
          </div>
          {hiredCompany && (
            <button
              onClick={() => openResignModal(hiredCompany)}
              className={btn.dangerOutline}
            >
              <LogOut className="h-4 w-4" />
              Resign
            </button>
          )}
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
        searchPlaceholder="Search companies by name…"
      />

      {loading ? (
        <LoadingState text="Loading companies…" />
      ) : filteredData.length === 0 ? (
        <EmptyState
          icon={Building2}
          title={
            companies.length === 0 ? "No companies yet" : "No companies match"
          }
          description={
            companies.length === 0
              ? isAdmin
                ? "Add your first partner company so recruiters can start hiring for it."
                : "There are no companies to apply to right now. Please check back later."
              : "Try a different name or clear the filters."
          }
          action={
            companies.length === 0 && isAdmin ? (
              <button onClick={openCreate} className={btn.primary}>
                <Plus className="h-4 w-4" />
                Add Company
              </button>
            ) : hasActiveFilters ? (
              <button onClick={clearFilters} className={btn.secondary}>
                Clear filters
              </button>
            ) : null
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredData.map((company) => {
            const isMyEmployer =
              role === "user" && String(company._id) === hiredCompanyId;

            return (
              <article
                key={company._id}
                className={`${cardHover} flex flex-col p-5 ${
                  isMyEmployer ? "ring-2 ring-emerald-300" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                      <Building2 className="h-5 w-5" />
                    </div>
                    <h3 className="truncate text-base font-semibold text-gray-900">
                      {company.name}
                    </h3>
                  </div>
                  {isMyEmployer ? (
                    <StatusBadge status="hired" label="Your employer" />
                  ) : role !== "user" ? (
                    <StatusBadge
                      status={company.isActive ? "active" : "inactive"}
                    />
                  ) : null}
                </div>

                <div className="mt-4 space-y-4">
                  <div>
                    <p className={metaLabel}>
                      Recruiters ({company.recruiters?.length || 0})
                    </p>
                    {company.recruiters?.length > 0 ? (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {company.recruiters.map((r) => (
                          <span
                            key={r._id}
                            title={r.email}
                            className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 py-0.5 pl-0.5 pr-2.5 text-xs font-medium text-gray-700"
                          >
                            <Avatar name={r.name} size="sm" />
                            {r.name}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-1 text-sm text-gray-500">
                        No recruiters assigned yet
                      </p>
                    )}
                  </div>

                  {(role === "admin" || role === "recruiter") && (
                    <div>
                      <p className={metaLabel}>
                        Current employees ({company.employees?.length || 0})
                      </p>
                      {company.employees?.length > 0 ? (
                        <ul className="mt-1.5 divide-y divide-gray-100 rounded-xl border border-gray-200">
                          {company.employees.map((emp) => (
                            <li
                              key={emp._id}
                              className="flex items-center justify-between gap-2 px-3 py-2"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <Avatar name={emp.name} size="sm" />
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-medium text-gray-900">
                                    {emp.name}
                                  </p>
                                  <p className="truncate text-xs text-gray-500">
                                    {emp.currentJobTitle || "No job title"}
                                  </p>
                                </div>
                              </div>
                              {canFireAt(company) && (
                                <button
                                  onClick={() => openFireModal(emp, company)}
                                  title={`Remove ${emp.name} from ${company.name}`}
                                  className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                                >
                                  <UserX className="h-3.5 w-3.5" />
                                  Remove
                                </button>
                              )}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-1 text-sm text-gray-500">
                          Nobody is employed here right now
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {isAdmin && (
                  <div className="mt-auto flex gap-2 border-t border-gray-100 pt-4 [&>button]:flex-1">
                    <button
                      onClick={() => openEdit(company)}
                      className={btn.secondary}
                    >
                      <Pencil className="h-4 w-4" />
                      Edit
                    </button>
                    <button
                      onClick={() =>
                        company.isActive
                          ? setToggleTarget(company)
                          : handleStatusToggle(company._id, company.isActive)
                      }
                      className={
                        company.isActive ? btn.dangerOutline : btn.success
                      }
                    >
                      <Power className="h-4 w-4" />
                      {company.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                )}

                {role === "user" && company.isActive && (
                  <div className="mt-auto border-t border-gray-100 pt-4">
                    {isHired ? (
                      isMyEmployer ? (
                        <button
                          onClick={() => openResignModal(company)}
                          className={`${btn.dangerOutline} w-full`}
                        >
                          <LogOut className="h-4 w-4" />
                          Resign from this job
                        </button>
                      ) : (
                        <p className="rounded-lg bg-gray-50 px-3 py-2 text-center text-sm text-gray-500">
                          Resign from your current job to apply here
                        </p>
                      )
                    ) : (
                      <button
                        onClick={() => openApply(company)}
                        className={`${btn.primary} w-full`}
                      >
                        <Send className="h-4 w-4" />
                        Apply for a job
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {showFormModal && (
        <Modal
          onClose={() => setShowFormModal(false)}
          title={editingCompany ? "Edit company" : "Add a new company"}
          description={
            editingCompany
              ? "Change the company's name. Recruiters and employees stay linked."
              : "New companies are active right away and visible to candidates."
          }
        >
          <form onSubmit={handleSave} className="space-y-5">
            <InputField
              label="Company name"
              required
              hook={name}
              error={formErrors.name}
              placeholder="e.g. Acme Corp"
              autoFocus
            />

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className={btn.secondary}
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className={btn.primary}>
                {saving
                  ? "Saving…"
                  : editingCompany
                    ? "Save changes"
                    : "Add company"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showApplyModal && (
        <Modal
          onClose={() => setShowApplyModal(false)}
          title={`Apply to ${selectedCompany?.name || "company"}`}
          description="The admin team reviews every application. You can track its status on the My Applications page."
        >
          <form onSubmit={handleApply} className="space-y-5">
            <InputField
              label="Job title you're applying for"
              required
              hook={jobTitle}
              error={applyErrors.jobTitle}
              placeholder="e.g. Frontend Developer"
              autoFocus
            />
            <TextAreaField
              label="Your skills"
              hook={skills}
              rows={2}
              hint="Separate skills with commas, e.g. React, Node.js, MongoDB"
              placeholder="React, Node.js, MongoDB"
            />
            <TextAreaField
              label="Cover letter"
              hook={coverLetter}
              rows={5}
              hint="Optional — a few lines about why you're a good fit."
              placeholder="Tell them why you're a good fit…"
            />

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowApplyModal(false)}
                className={btn.secondary}
              >
                Cancel
              </button>
              <button type="submit" disabled={applying} className={btn.primary}>
                <Send className="h-4 w-4" />
                {applying ? "Submitting…" : "Submit application"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {toggleTarget && (
        <ConfirmDialog
          title={`Deactivate ${toggleTarget.name}?`}
          message="Candidates will no longer see this company or be able to apply to it. You can activate it again at any time."
          confirmLabel="Deactivate"
          tone="danger"
          loading={toggling}
          onCancel={() => setToggleTarget(null)}
          onConfirm={confirmStatusToggle}
        />
      )}

      {showResignModal && (
        <ConfirmDialog
          title={`Resign from ${resigningCompany?.name || "this company"}?`}
          message="This ends your current employment and is saved in your employment history. Afterwards you can apply to other companies."
          confirmLabel={resigning ? "Resigning…" : "Yes, resign"}
          tone="danger"
          loading={resigning}
          onCancel={() => setShowResignModal(false)}
          onConfirm={handleResignSubmit}
        >
          <Field label="Reason (optional)">
            <textarea
              value={resignReason}
              onChange={(e) => setResignReason(e.target.value)}
              rows={3}
              placeholder="e.g. Personal reasons, better opportunity…"
              className={textAreaClass}
            />
          </Field>
        </ConfirmDialog>
      )}

      {showFireModal && (
        <ConfirmDialog
          title={`Remove ${firingEmployee?.name || "employee"} from ${firingCompany?.name || "company"}?`}
          message="Their employment ends immediately and this termination is permanently recorded in the employment history."
          confirmLabel={firing ? "Processing…" : "Yes, remove employee"}
          tone="danger"
          loading={firing}
          onCancel={() => setShowFireModal(false)}
          onConfirm={handleFireSubmit}
        >
          <Field label="Reason (optional)">
            <textarea
              value={fireReason}
              onChange={(e) => setFireReason(e.target.value)}
              rows={3}
              placeholder="e.g. Performance issues, contract ended…"
              className={textAreaClass}
            />
          </Field>
        </ConfirmDialog>
      )}
    </section>
  );
};

export default Companies;

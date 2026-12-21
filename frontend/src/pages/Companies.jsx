import React, { useEffect, useMemo, useState } from "react";
import { Ban, Briefcase, Building2, CheckCircle2, Pencil, Plus, Sparkles, UserCheck, Users as UsersIcon } from "lucide-react";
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
import { InputField, TextAreaField, Field, textAreaClass } from "../components/FormFields";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import Avatar from "../components/Avatar";
import ConfirmDialog from "../components/ConfirmDialog";
import { btn, formatDate } from "../components/ui";

const CompanyIcon = () => (
  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
    <Building2 className="h-4 w-4" />
  </div>
);

const Companies = () => {
  const { role, user, refreshUser } = useAuth();

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  const [selectedId, setSelectedId] = useState(null);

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
  const [resignReason, setResignReason] = useState("");
  const [resigning, setResigning] = useState(false);

  const [showFireModal, setShowFireModal] = useState(false);
  const [firingEmployee, setFiringEmployee] = useState(null);
  const [firingCompany, setFiringCompany] = useState(null);
  const [fireReason, setFireReason] = useState("");
  const [firing, setFiring] = useState(false);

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

  const isAdmin = role === "admin";
  const hiredCompany = companies.find((c) => String(c._id) === hiredCompanyId);
  const selected = companies.find((c) => c._id === selectedId) || null;

  const { searchQuery, setSearchQuery, filteredData } = useSearchFilter(companies, {
    searchKeys: ["name"],
    filters: [],
  });

  const counts = useMemo(
    () => ({
      all: companies.length,
      active: companies.filter((c) => c.isActive).length,
      inactive: companies.filter((c) => !c.isActive).length,
      employees: companies.reduce((n, c) => n + (c.employees?.length || 0), 0),
      recruiters: companies.reduce((n, c) => n + (c.recruiters?.length || 0), 0),
      hiring: companies.filter((c) => c.isActive && (c.recruiters?.length || 0) > 0).length,
    }),
    [companies],
  );

  const visible = useMemo(() => {
    if (!isAdmin || tab === "all") return filteredData;
    return filteredData.filter((c) => (tab === "active" ? c.isActive : !c.isActive));
  }, [filteredData, isAdmin, tab]);

  const fetchCompanies = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await api.get("/companies");
      setCompanies(res?.data?.companies || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to fetch companies.");
    } finally {
      setLoading(false);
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

  const handleSave = async (e) => {
    e.preventDefault();
    const next = {};
    if (!name.value.trim()) next.name = "Company name is required.";
    setFormErrors(next);
    if (Object.keys(next).length) return;

    try {
      setSaving(true);
      const payload = { name: name.value.trim() };
      if (editingCompany) {
        const res = await api.patch(`/companies/${editingCompany._id}`, payload);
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
    const next = {};
    if (!jobTitle.value.trim()) next.jobTitle = "Job title is required.";
    setApplyErrors(next);
    if (Object.keys(next).length) return;

    try {
      setApplying(true);
      const payload = {
        companyId: selectedCompany?._id,
        jobTitle: jobTitle.value.trim(),
        skills: skills.value.split(",").map((item) => item.trim()).filter(Boolean),
        coverLetter: coverLetter.value.trim(),
      };
      const res = await api.post("/job-applications", payload);
      toast.success(res?.data?.message || "Application submitted.");
      setShowApplyModal(false);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to submit application.");
    } finally {
      setApplying(false);
    }
  };

  const handleStatusToggle = async (companyId, currentStatus) => {
    try {
      const res = await api.patch(`/companies/${companyId}/status`, { isActive: !currentStatus });
      toast.success(res?.data?.message || "Status updated.");
      fetchCompanies(true);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update company status.");
    }
  };

  const confirmStatusToggle = async () => {
    if (!toggleTarget) return;
    setToggling(true);
    await handleStatusToggle(toggleTarget._id, toggleTarget.isActive);
    setToggling(false);
    setToggleTarget(null);
  };

  const handleResignSubmit = async () => {
    try {
      setResigning(true);
      const res = await api.post("/employment/resign", { reason: resignReason.trim() });
      toast.success(res?.data?.message || "Resigned successfully.");
      setIsHired(false);
      setHiredCompanyId(null);
      setShowResignModal(false);
      await fetchCompanies(true);
      if (typeof refreshUser === "function") await refreshUser();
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

  const canFireAt = (company) =>
    role === "admin" || (role === "recruiter" && String(user?.company) === String(company._id));

  const applyCell = (c) => {
    if (!c.isActive) return null;
    if (String(c._id) === hiredCompanyId) return <StatusBadge status="hired" label="Your employer" />;
    if (isHired) return <span className="text-xs text-gray-400">Resign to apply</span>;
    return (
      <button
        onClick={(e) => {
          e.stopPropagation();
          openApply(c);
        }}
        className={btn.secondary}
      >
        Apply
      </button>
    );
  };

  const columns = isAdmin
    ? [
        {
          key: "name",
          header: "Company",
          render: (c) => <PersonCell avatar={<CompanyIcon />} name={c.name} sub={`Added ${formatDate(c.createdAt)}`} />,
        },
        {
          key: "recruiters",
          header: "Recruiters",
          hideOnMobile: true,
          render: (c) => <span className="tabular-nums text-gray-700">{c.recruiters?.length || 0}</span>,
        },
        {
          key: "employees",
          header: "Employees",
          hideOnMobile: true,
          render: (c) => <span className="tabular-nums text-gray-700">{c.employees?.length || 0}</span>,
        },
        { key: "status", header: "Status", render: (c) => <StatusBadge status={c.isActive ? "active" : "inactive"} /> },
      ]
    : [
        {
          key: "name",
          header: "Company",
          render: (c) => (
            <PersonCell
              avatar={<CompanyIcon />}
              name={c.name}
              sub={`${c.recruiters?.length || 0} recruiter${c.recruiters?.length === 1 ? "" : "s"}`}
            />
          ),
        },
        { key: "apply", header: "", className: "text-right", render: applyCell },
      ];

  return (
    <section className="space-y-5">
      <PageHeader
        icon={Building2}
        title="Companies"
        description={isAdmin ? "Companies on the platform and their teams." : "Browse companies and apply for a role."}
        actions={
          isAdmin ? (
            <button onClick={openCreate} className={btn.primary}>
              <Plus className="h-4 w-4" />
              Add company
            </button>
          ) : null
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {isAdmin ? (
          <>
            <StatCard title="Companies" value={counts.all} icon={Building2} tone="orange" subtitle="Registered" onClick={() => setTab("all")} />
            <StatCard title="Active" value={counts.active} icon={CheckCircle2} tone="green" subtitle="Visible to candidates" onClick={() => setTab("active")} />
            <StatCard title="Inactive" value={counts.inactive} icon={Ban} tone="red" subtitle="Hidden" onClick={() => setTab("inactive")} />
            <StatCard title="Employees" value={counts.employees} icon={UsersIcon} tone="blue" subtitle="Placed so far" />
          </>
        ) : (
          <>
            <StatCard title="Companies" value={counts.all} icon={Building2} tone="orange" subtitle="You can apply to" />
            <StatCard title="Hiring now" value={counts.hiring} icon={Sparkles} tone="violet" subtitle="Have recruiters" />
            <StatCard title="Recruiters" value={counts.recruiters} icon={UsersIcon} tone="blue" subtitle="Across companies" />
            <StatCard
              title="Your status"
              value={isHired ? "Employed" : "Open"}
              icon={isHired ? Briefcase : UserCheck}
              tone={isHired ? "blue" : "green"}
              subtitle={isHired ? hiredCompany?.name || "Currently hired" : "Ready to apply"}
            />
          </>
        )}
      </div>

      {role === "user" && isHired && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 px-4 py-3">
          <p className="text-sm text-gray-700">
            Employed{user?.currentJobTitle ? ` as ${user.currentJobTitle}` : ""}
            {hiredCompany ? (
              <>
                {" "}at <span className="font-medium text-gray-900">{hiredCompany.name}</span>
              </>
            ) : null}
          </p>
          <button
            onClick={() => {
              setResignReason("");
              setShowResignModal(true);
            }}
            className={btn.secondary}
          >
            Resign
          </button>
        </div>
      )}

      {isAdmin && (
        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { key: "all", label: "All", count: counts.all },
            { key: "active", label: "Active", count: counts.active },
            { key: "inactive", label: "Inactive", count: counts.inactive },
          ]}
        />
      )}

      <Toolbar search={searchQuery} onSearch={setSearchQuery} placeholder="Search companies" />

      {loading ? (
        <LoadingState />
      ) : (
        <DataTable
          columns={columns}
          rows={visible}
          onRowClick={(c) => setSelectedId(c._id)}
          empty={
            <EmptyState
              icon={Building2}
              title={companies.length ? "No matches" : "No companies yet"}
              action={
                isAdmin && !companies.length ? (
                  <button onClick={openCreate} className={btn.secondary}>
                    <Plus className="h-4 w-4" /> Add company
                  </button>
                ) : null
              }
            />
          }
        />
      )}

      {selected && (
        <Drawer
          title={selected.name}
          subtitle={isAdmin ? `Added ${formatDate(selected.createdAt)}` : null}
          onClose={() => setSelectedId(null)}
          footer={
            isAdmin ? (
              <div className="flex gap-2">
                <button onClick={() => openEdit(selected)} className={`${btn.secondary} flex-1`}>
                  <Pencil className="h-4 w-4" />
                  Edit
                </button>
                {selected.isActive ? (
                  <button onClick={() => setToggleTarget(selected)} className={`${btn.dangerOutline} flex-1`}>
                    Deactivate
                  </button>
                ) : (
                  <button onClick={() => handleStatusToggle(selected._id, selected.isActive)} className={`${btn.success} flex-1`}>
                    Activate
                  </button>
                )}
              </div>
            ) : role === "user" && selected.isActive && !isHired ? (
              <button onClick={() => openApply(selected)} className={`${btn.primary} w-full`}>
                Apply
              </button>
            ) : null
          }
        >
          <div className="mb-5 flex items-center gap-3 rounded-xl bg-gray-50 p-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 text-white">
              <Building2 className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-gray-900">{selected.name}</p>
              <p className="truncate text-sm text-gray-500">
                {selected.recruiters?.length || 0} recruiter{(selected.recruiters?.length || 0) !== 1 ? "s" : ""}
                {role !== "user" ? ` · ${selected.employees?.length || 0} employee${(selected.employees?.length || 0) !== 1 ? "s" : ""}` : ""}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <StatusBadge status={selected.isActive ? "active" : "inactive"} />
                {role === "user" && hiredCompanyId === String(selected._id) ? <StatusBadge status="hired" label="Your employer" /> : null}
              </div>
            </div>
          </div>

          <dl className="divide-y divide-gray-100">
            <DetailRow label="Recruiters">{selected.recruiters?.length || 0}</DetailRow>
            {role !== "user" && <DetailRow label="Employees">{selected.employees?.length || 0}</DetailRow>}
          </dl>

          <div className="mt-5">
            <p className="mb-2 text-xs text-gray-500">Recruiters</p>
            {selected.recruiters?.length ? (
              <ul className="space-y-2">
                {selected.recruiters.map((r) => (
                  <li key={r._id} className="flex items-center gap-2.5">
                    <Avatar name={r.name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-900">{r.name}</p>
                      {r.email ? <p className="truncate text-xs text-gray-500">{r.email}</p> : null}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-400">None</p>
            )}
          </div>

          {role !== "user" && (
            <div className="mt-5">
              <p className="mb-2 text-xs text-gray-500">Employees</p>
              {selected.employees?.length ? (
                <ul className="space-y-2">
                  {selected.employees.map((emp) => (
                    <li key={emp._id} className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Avatar name={emp.name} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-gray-900">{emp.name}</p>
                          <p className="truncate text-xs text-gray-500">{emp.currentJobTitle || "—"}</p>
                        </div>
                      </div>
                      {canFireAt(selected) && (
                        <button
                          onClick={() => openFireModal(emp, selected)}
                          className="shrink-0 rounded-md px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                        >
                          Remove
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-400">None</p>
              )}
            </div>
          )}
        </Drawer>
      )}

      {showFormModal && (
        <Modal onClose={() => setShowFormModal(false)} title={editingCompany ? "Edit company" : "Add company"}>
          <form onSubmit={handleSave} className="space-y-4">
            <InputField
              label="Name"
              required
              hook={name}
              error={formErrors.name}
              placeholder="Acme Corp"
              autoFocus
            />
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setShowFormModal(false)} className={btn.secondary}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className={btn.primary}>
                {saving ? "Saving…" : editingCompany ? "Save" : "Add company"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showApplyModal && (
        <Modal onClose={() => setShowApplyModal(false)} title={`Apply to ${selectedCompany?.name || "company"}`}>
          <form onSubmit={handleApply} className="space-y-4">
            <InputField
              label="Job title"
              required
              hook={jobTitle}
              error={applyErrors.jobTitle}
              placeholder="Frontend Developer"
              autoFocus
            />
            <InputField label="Skills" hook={skills} placeholder="React, Node.js" hint="Comma separated" />
            <TextAreaField label="Cover letter" hook={coverLetter} rows={4} placeholder="Optional" />
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setShowApplyModal(false)} className={btn.secondary}>
                Cancel
              </button>
              <button type="submit" disabled={applying} className={btn.primary}>
                {applying ? "Submitting…" : "Submit"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {toggleTarget && (
        <ConfirmDialog
          title={`Deactivate ${toggleTarget.name}?`}
          message="Candidates won't see it or be able to apply."
          confirmLabel="Deactivate"
          tone="danger"
          loading={toggling}
          onCancel={() => setToggleTarget(null)}
          onConfirm={confirmStatusToggle}
        />
      )}

      {showResignModal && (
        <ConfirmDialog
          title={`Resign from ${hiredCompany?.name || "your job"}?`}
          message="This ends your current employment."
          confirmLabel={resigning ? "Resigning…" : "Resign"}
          tone="danger"
          loading={resigning}
          onCancel={() => setShowResignModal(false)}
          onConfirm={handleResignSubmit}
        >
          <Field label="Reason">
            <textarea
              value={resignReason}
              onChange={(e) => setResignReason(e.target.value)}
              rows={3}
              placeholder="Optional"
              className={textAreaClass}
            />
          </Field>
        </ConfirmDialog>
      )}

      {showFireModal && (
        <ConfirmDialog
          title={`Remove ${firingEmployee?.name || "employee"}?`}
          message={`Their employment at ${firingCompany?.name || "this company"} ends immediately.`}
          confirmLabel={firing ? "Removing…" : "Remove"}
          tone="danger"
          loading={firing}
          onCancel={() => setShowFireModal(false)}
          onConfirm={handleFireSubmit}
        >
          <Field label="Reason">
            <textarea
              value={fireReason}
              onChange={(e) => setFireReason(e.target.value)}
              rows={3}
              placeholder="Optional"
              className={textAreaClass}
            />
          </Field>
        </ConfirmDialog>
      )}
    </section>
  );
};

export default Companies;

import React, { useEffect, useMemo, useState } from "react";
import { Ban, Plus, Shield, Sparkles, UserRound, Users as UsersIcon } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import useInput from "../hooks/useInput";
import useSearchFilter from "../hooks/useSearchFilter";
import Modal from "../components/Modal";
import Drawer, { DetailRow } from "../components/Drawer";
import DataTable, { PersonCell } from "../components/DataTable";
import Tabs from "../components/Tabs";
import Toolbar, { ToolbarSelect } from "../components/Toolbar";
import { InputField, SelectField } from "../components/FormFields";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import Avatar from "../components/Avatar";
import ConfirmDialog from "../components/ConfirmDialog";
import { btn, chip, formatDate, timeAgo } from "../components/ui";

const Users = () => {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  const [status, setStatus] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  const [showFormModal, setShowFormModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [busyId, setBusyId] = useState("");
  const [deactivateTarget, setDeactivateTarget] = useState(null);

  const name = useInput("");
  const email = useInput("");
  const password = useInput("");
  const role = useInput("user");
  const companyId = useInput("");

  const { searchQuery, setSearchQuery, filteredData } = useSearchFilter(users, {
    searchKeys: ["name", "email"],
    filters: [],
  });

  const counts = useMemo(
    () => ({
      all: users.length,
      admin: users.filter((u) => u.role === "admin").length,
      recruiter: users.filter((u) => u.role === "recruiter").length,
      user: users.filter((u) => u.role === "user").length,
      inactive: users.filter((u) => !u.isActive).length,
    }),
    [users],
  );

  const visible = useMemo(
    () =>
      filteredData.filter(
        (u) =>
          (tab === "all" || u.role === tab) &&
          (status === "" || (status === "active" ? u.isActive : !u.isActive)),
      ),
    [filteredData, tab, status],
  );

  const selected = users.find((u) => u._id === selectedId) || null;

  const fetchUsers = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const res = await api.get("/users");
      setUsers(res?.data?.users || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to fetch users.");
    } finally {
      setLoading(false);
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
    fetchUsers();
    fetchCompanies();
  }, []);

  const openCreateRecruiter = () => {
    name.setValue("");
    email.setValue("");
    password.setValue("");
    role.setValue("recruiter");
    companyId.setValue("");
    setFormErrors({});
    setShowFormModal(true);
  };

  const validate = () => {
    const next = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!name.value.trim() || name.value.trim().length < 2) next.name = "Name must be at least 2 characters.";
    if (!email.value.trim() || !emailRegex.test(email.value.trim())) next.email = "Enter a valid email.";
    if (!password.value || password.value.length < 6) next.password = "Password must be at least 6 characters.";
    if (role.value === "recruiter" && !companyId.value.trim()) next.companyId = "Company is required for recruiter.";
    setFormErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      setSaving(true);
      const payload = {
        name: name.value.trim(),
        email: email.value.trim(),
        password: password.value,
        companyId: companyId.value.trim(),
      };
      const res = await api.post("/users/recruiters", payload);
      toast.success(res?.data?.message || "Recruiter created.");
      setShowFormModal(false);
      fetchUsers(true);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to create user.");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusToggle = async (userId, currentStatus) => {
    try {
      setBusyId(userId);
      const res = await api.patch(`/users/${userId}/status`, { isActive: !currentStatus });
      toast.success(res?.data?.message || "Status updated.");
      fetchUsers(true);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update status.");
    } finally {
      setBusyId("");
    }
  };

  const confirmDeactivate = async () => {
    if (!deactivateTarget) return;
    await handleStatusToggle(deactivateTarget._id, deactivateTarget.isActive);
    setDeactivateTarget(null);
  };

  const isSelf = (item) => currentUser?._id === item._id;

  const companyName = (u) =>
    u.role === "recruiter" ? u.company?.name : u.role === "user" && u.isCurrentlyHired ? u.currentCompany?.name : null;

  const columns = [
    {
      key: "user",
      header: "User",
      render: (u) => (
        <PersonCell
          avatar={<Avatar name={u.name} size="sm" />}
          name={
            <>
              {u.name}
              {isSelf(u) && <span className="ml-1.5 text-xs font-normal text-gray-400">you</span>}
            </>
          }
          sub={u.email}
        />
      ),
    },
    { key: "role", header: "Role", render: (u) => <StatusBadge status={u.role} /> },
    {
      key: "company",
      header: "Company",
      hideOnMobile: true,
      render: (u) => <span className="text-gray-700">{companyName(u) || <span className="text-gray-400">—</span>}</span>,
    },
    { key: "status", header: "Status", render: (u) => <StatusBadge status={u.isActive ? "active" : "inactive"} /> },
  ];

  const sel = selected;
  const selBusy = sel && busyId === sel._id;

  return (
    <section className="space-y-5">
      <PageHeader
        icon={Shield}
        title="Users"
        description="Manage accounts, roles and access."
        actions={
          <button onClick={openCreateRecruiter} className={btn.primary}>
            <Plus className="h-4 w-4" />
            Add recruiter
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          title="Total users"
          value={counts.all}
          icon={UsersIcon}
          tone="orange"
          subtitle={`${counts.admin} admin${counts.admin !== 1 ? "s" : ""}`}
          onClick={() => { setTab("all"); setStatus(""); }}
        />
        <StatCard title="Recruiters" value={counts.recruiter} icon={Sparkles} tone="blue" subtitle="Hiring for companies" onClick={() => setTab("recruiter")} />
        <StatCard title="Candidates" value={counts.user} icon={UserRound} tone="green" subtitle="Job seekers" onClick={() => setTab("user")} />
        <StatCard title="Inactive" value={counts.inactive} icon={Ban} tone="red" subtitle="Can't sign in" onClick={() => { setTab("all"); setStatus("inactive"); }} />
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { key: "all", label: "All", count: counts.all },
          { key: "admin", label: "Admins", count: counts.admin },
          { key: "recruiter", label: "Recruiters", count: counts.recruiter },
          { key: "user", label: "Candidates", count: counts.user },
        ]}
      />

      <Toolbar search={searchQuery} onSearch={setSearchQuery} placeholder="Search by name or email">
        <ToolbarSelect
          label="Status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "", label: "Any status" },
            { value: "active", label: "Active" },
            { value: "inactive", label: "Inactive" },
          ]}
        />
      </Toolbar>

      {loading ? (
        <LoadingState />
      ) : (
        <DataTable
          columns={columns}
          rows={visible}
          onRowClick={(u) => setSelectedId(u._id)}
          empty={<EmptyState icon={UsersIcon} title={users.length ? "No matches" : "No users yet"} />}
        />
      )}

      {sel && (
        <Drawer
          title="User details"
          onClose={() => setSelectedId(null)}
          footer={
            isSelf(sel) ? (
              <p className="text-center text-sm text-gray-400">You can't deactivate your own account.</p>
            ) : sel.isActive ? (
              <button onClick={() => setDeactivateTarget(sel)} disabled={selBusy} className={`${btn.dangerOutline} w-full`}>
                Deactivate
              </button>
            ) : (
              <button onClick={() => handleStatusToggle(sel._id, sel.isActive)} disabled={selBusy} className={`${btn.success} w-full`}>
                {selBusy ? "Activating…" : "Activate"}
              </button>
            )
          }
        >
          <div className="mb-5 flex items-center gap-3 rounded-xl bg-gray-50 p-3.5">
            <Avatar name={sel.name || "?"} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-gray-900">{sel.name}</p>
              <p className="truncate text-sm text-gray-500">{sel.email}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <StatusBadge status={sel.role} />
                <StatusBadge status={sel.isActive ? "active" : "inactive"} />
                {sel.role === "user" && <StatusBadge status={sel.isCurrentlyHired ? "hired" : "available"} />}
              </div>
            </div>
          </div>

          <dl className="divide-y divide-gray-100">
            {sel.role === "recruiter" && <DetailRow label="Recruits for">{sel.company?.name}</DetailRow>}
            {sel.role === "user" && sel.isCurrentlyHired && (
              <>
                <DetailRow label="Works at">{sel.currentCompany?.name}</DetailRow>
                <DetailRow label="Job title">{sel.currentJobTitle || "—"}</DetailRow>
              </>
            )}
            <DetailRow label="Joined">{formatDate(sel.createdAt)}</DetailRow>
            <DetailRow label="Last login">{sel.lastLoginAt ? timeAgo(sel.lastLoginAt) : "Never"}</DetailRow>
          </dl>

          {sel.skills?.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-xs text-gray-500">Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {sel.skills.map((s) => (
                  <span key={s} className={chip}>{s}</span>
                ))}
              </div>
            </div>
          )}
        </Drawer>
      )}

      {showFormModal && (
        <Modal onClose={() => setShowFormModal(false)} title="Add recruiter">
          <form onSubmit={handleSave} className="space-y-4">
            <InputField label="Name" required hook={name} error={formErrors.name} placeholder="Rahul Kapoor" autoFocus />
            <InputField label="Email" required hook={email} error={formErrors.email} type="email" placeholder="rahul@company.com" />
            <InputField
              label="Temporary password"
              required
              hook={password}
              error={formErrors.password}
              type="password"
              hint="At least 6 characters"
            />
            <SelectField
              label="Company"
              required
              hook={companyId}
              options={companies.map((c) => ({ label: c.name, value: c._id }))}
              error={formErrors.companyId}
              placeholder="Choose a company"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setShowFormModal(false)} className={btn.secondary}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className={btn.primary}>
                {saving ? "Creating…" : "Create"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deactivateTarget && (
        <ConfirmDialog
          title={`Deactivate ${deactivateTarget.name}?`}
          message="They won't be able to sign in until reactivated."
          confirmLabel="Deactivate"
          tone="danger"
          loading={busyId === deactivateTarget._id}
          onCancel={() => setDeactivateTarget(null)}
          onConfirm={confirmDeactivate}
        />
      )}
    </section>
  );
};

export default Users;

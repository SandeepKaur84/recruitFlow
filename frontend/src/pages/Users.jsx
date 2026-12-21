import React, { useEffect, useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Plus,
  Power,
  RefreshCw,
  Shield,
  UserRound,
  Users as UsersIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import useInput from "../hooks/useInput";
import useSearchFilter from "../hooks/useSearchFilter";
import Modal from "../components/Modal";
import SearchFilterBar from "../components/SearchFilterBar";
import { InputField, SelectField } from "../components/FormFields";
import StatCard from "../components/StatCard";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import Avatar from "../components/Avatar";
import ConfirmDialog from "../components/ConfirmDialog";
import { btn, card, metaLabel } from "../components/ui";

const ROLE_OPTIONS = ["admin", "recruiter", "user"];
const ROLE_LABELS = ["Admin", "Recruiter", "Candidate"];

const Users = () => {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [busyId, setBusyId] = useState("");

  const name = useInput("");
  const email = useInput("");
  const password = useInput("");
  const role = useInput("user");
  const companyId = useInput("");

  const filterConfig = useMemo(
    () => [
      {
        key: "role",
        label: "Roles",
        type: "select",
        options: ROLE_OPTIONS,
        optionLabels: ROLE_LABELS,
      },
      {
        key: "isActive",
        label: "Statuses",
        type: "bool",
        boolLabels: { true: "Active", false: "Inactive" },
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
  } = useSearchFilter(users, {
    searchKeys: ["name", "email"],
    filters: filterConfig,
  });

  const fetchUsers = async (silent = false) => {
    try {
      if (silent) setRefreshing(true);
      else setLoading(true);
      const res = await api.get("/users");
      setUsers(res?.data?.users || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to fetch users.");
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
    fetchUsers();
    fetchCompanies();
  }, []);

  const openCreateRecruiter = () => {
    setEditingUser(null);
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

    if (!name.value.trim() || name.value.trim().length < 2)
      next.name = "Name must be at least 2 characters.";
    if (!email.value.trim() || !emailRegex.test(email.value.trim()))
      next.email = "Enter a valid email.";
    if (!editingUser) {
      if (!password.value || password.value.length < 6)
        next.password = "Password must be at least 6 characters.";
    }
    if (role.value === "recruiter" && !companyId.value.trim())
      next.companyId = "Company is required for recruiter.";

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
      const res = await api.patch(`/users/${userId}/status`, {
        isActive: !currentStatus,
      });
      toast.success(res?.data?.message || "Status updated.");
      fetchUsers(true);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update status.");
    } finally {
      setBusyId("");
    }
  };

  // User whose account the admin is about to deactivate
  const [deactivateTarget, setDeactivateTarget] = useState(null);

  const requestToggle = (item) => {
    if (item.isActive) setDeactivateTarget(item);
    else handleStatusToggle(item._id, item.isActive);
  };

  const confirmDeactivate = async () => {
    if (!deactivateTarget) return;
    await handleStatusToggle(deactivateTarget._id, deactivateTarget.isActive);
    setDeactivateTarget(null);
  };

  const stats = useMemo(
    () => ({
      total: users.length,
      active: users.filter((u) => u.isActive).length,
      admins: users.filter((u) => u.role === "admin").length,
      recruiters: users.filter((u) => u.role === "recruiter").length,
      candidates: users.filter((u) => u.role === "user").length,
    }),
    [users],
  );

  const isSelf = (item) => currentUser?._id === item._id;

  // What the "Company" column means differs by role.
  const companyInfo = (item) => {
    if (item.role === "recruiter")
      return { label: "Recruits for", value: item.company?.name };
    if (item.role === "user" && item.isCurrentlyHired)
      return { label: "Works at", value: item.currentCompany?.name };
    return null;
  };

  const ToggleButton = ({ item, full = false }) => {
    const busy = busyId === item._id;
    if (isSelf(item)) {
      return (
        <span className="text-xs text-gray-400" title="You can't deactivate your own account">
          This is you
        </span>
      );
    }
    return (
      <button
        onClick={() => requestToggle(item)}
        disabled={busy}
        className={`${item.isActive ? btn.dangerOutline : btn.success} h-9 ${
          full ? "w-full" : ""
        }`}
      >
        <Power className="h-4 w-4" />
        {busy ? "Updating…" : item.isActive ? "Deactivate" : "Activate"}
      </button>
    );
  };

  const NameCell = ({ item }) => (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={item.name} />
      <div className="min-w-0">
        <p className="truncate font-semibold text-gray-900">
          {item.name}
          {isSelf(item) && (
            <span className="ml-1.5 text-xs font-normal text-gray-500">
              (you)
            </span>
          )}
        </p>
        <p className="truncate text-sm text-gray-500">{item.email}</p>
      </div>
    </div>
  );

  return (
    <section className="space-y-6 pb-10">
      <PageHeader
        icon={Shield}
        title="Manage Users"
        description="See everyone on the platform, add recruiter accounts, and turn access on or off. Deactivated users can't log in."
        actions={
          <>
            <button
              onClick={() => fetchUsers(true)}
              disabled={refreshing}
              className={btn.secondary}
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
            <button onClick={openCreateRecruiter} className={btn.primary}>
              <Plus className="h-4 w-4" />
              Add Recruiter
            </button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total users"
          value={stats.total}
          subtitle={`${stats.admins} admin${stats.admins === 1 ? "" : "s"} included`}
          icon={UsersIcon}
          tone="orange"
        />
        <StatCard
          title="Active accounts"
          value={stats.active}
          subtitle={`${stats.total - stats.active} deactivated`}
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          title="Recruiters"
          value={stats.recruiters}
          subtitle="Hire on behalf of companies"
          icon={Building2}
          tone="blue"
        />
        <StatCard
          title="Candidates"
          value={stats.candidates}
          subtitle="Looking for or holding jobs"
          icon={UserRound}
          tone="violet"
        />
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
        searchPlaceholder="Search by name or email…"
      />

      {loading ? (
        <LoadingState text="Loading users…" />
      ) : filteredData.length === 0 ? (
        <EmptyState
          icon={UsersIcon}
          title={users.length === 0 ? "No users yet" : "No users match"}
          description={
            users.length === 0
              ? "Add a recruiter to get started. Candidates appear here once they sign up."
              : "Try a different name or email, or clear the filters."
          }
          action={
            users.length === 0 ? (
              <button onClick={openCreateRecruiter} className={btn.primary}>
                <Plus className="h-4 w-4" />
                Add Recruiter
              </button>
            ) : (
              <button onClick={clearFilters} className={btn.secondary}>
                Clear filters
              </button>
            )
          }
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className={`${card} hidden overflow-hidden md:block`}>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left">
                <thead className="border-b border-gray-200 bg-gray-50">
                  <tr className="text-sm font-semibold text-gray-600">
                    <th scope="col" className="px-5 py-3">User</th>
                    <th scope="col" className="px-5 py-3">Role</th>
                    <th scope="col" className="px-5 py-3">Company</th>
                    <th scope="col" className="px-5 py-3">Account</th>
                    <th scope="col" className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredData.map((item) => {
                    const info = companyInfo(item);
                    return (
                      <tr
                        key={item._id}
                        className={`transition hover:bg-orange-50/40 ${
                          item.isActive ? "" : "bg-gray-50/60"
                        }`}
                      >
                        <td className="max-w-[320px] px-5 py-4">
                          <NameCell item={item} />
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={item.role} />
                        </td>
                        <td className="px-5 py-4">
                          {info?.value ? (
                            <div>
                              <p className="text-xs text-gray-500">{info.label}</p>
                              <p className="text-sm font-medium text-gray-900">
                                {info.value}
                              </p>
                            </div>
                          ) : item.role === "user" ? (
                            <StatusBadge status="available" />
                          ) : (
                            <span className="text-sm text-gray-400">—</span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge
                            status={item.isActive ? "active" : "inactive"}
                          />
                        </td>
                        <td className="px-5 py-4 text-right">
                          <ToggleButton item={item} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {filteredData.map((item) => {
              const info = companyInfo(item);
              return (
                <div key={item._id} className={`${card} p-4`}>
                  <div className="flex items-start justify-between gap-3">
                    <NameCell item={item} />
                    <StatusBadge status={item.role} />
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div>
                      <p className={metaLabel}>Account</p>
                      <div className="mt-1">
                        <StatusBadge
                          status={item.isActive ? "active" : "inactive"}
                        />
                      </div>
                    </div>
                    <div>
                      <p className={metaLabel}>{info?.label || "Company"}</p>
                      <p className="mt-1 truncate text-sm font-medium text-gray-900">
                        {info?.value ||
                          (item.role === "user" ? "Open to work" : "—")}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 border-t border-gray-100 pt-3">
                    <ToggleButton item={item} full />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {showFormModal && (
        <Modal
          onClose={() => setShowFormModal(false)}
          wide
          title="Add a recruiter"
          description="Recruiters log in with these details and send job requests to candidates on behalf of one company."
        >
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <InputField
                label="Full name"
                required
                hook={name}
                error={formErrors.name}
                placeholder="e.g. Rahul Kapoor"
                autoFocus
              />
              <InputField
                label="Email"
                required
                hook={email}
                error={formErrors.email}
                type="email"
                placeholder="rahul@company.com"
                hint="They will use this to log in."
              />
              <InputField
                label="Temporary password"
                required
                hook={password}
                error={formErrors.password}
                type="password"
                placeholder="At least 6 characters"
                hint="Share it with the recruiter securely."
              />
              <SelectField
                label="Company"
                required
                hook={companyId}
                options={companies.map((c) => ({
                  label: c.name,
                  value: c._id,
                }))}
                error={formErrors.companyId}
                placeholder="Select a company"
                hint="The company this recruiter hires for."
              />
            </div>

            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className={btn.secondary}
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className={btn.primary}>
                {saving ? "Creating…" : "Create recruiter"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deactivateTarget && (
        <ConfirmDialog
          title={`Deactivate ${deactivateTarget.name}?`}
          message={`${deactivateTarget.name} won't be able to sign in until you activate the account again. Their history is kept.`}
          confirmLabel="Deactivate account"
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

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Plus,
  RefreshCw,
  Shield,
  UserRound,
  Users as UsersIcon,
  X,
  XCircle,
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

const ROLE_OPTIONS = ["admin", "recruiter", "user"];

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
      { key: "role", label: "Role", type: "select", options: ROLE_OPTIONS },
      { key: "isActive", label: "Active", type: "bool" },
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

  const stats = useMemo(
    () => ({
      total: users.length,
      active: users.filter((u) => u.isActive).length,
      admins: users.filter((u) => u.role === "admin").length,
      recruiters: users.filter((u) => u.role === "recruiter").length,
    }),
    [users],
  );

  const roleBadge = (r) => {
    const base =
      "inline-flex rounded-full px-3 py-1.5 text-xs font-semibold capitalize";
    switch (r) {
      case "admin":
        return `${base} bg-orange-100 text-orange-600`;
      case "recruiter":
        return `${base} bg-green-100 text-green-700`;
      default:
        return `${base} bg-gray-100 text-gray-700`;
    }
  };

  return (
    <section className="space-y-6 pb-10">
      <div className="group rounded-xl border-2 border-gray-100 bg-white p-5 shadow-lg transition-all duration-200 hover:border-orange-200 hover:shadow-xl md:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
              Team
            </p>
            <h1 className="mt-2 text-2xl font-semibold leading-none text-gray-900 sm:text-3xl">
              Users
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-gray-500">
              Manage admins, recruiters, and candidates.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <button
              onClick={() => fetchUsers(true)}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gray-100 px-5 text-sm font-medium text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white sm:w-auto"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </button>

            <button
              onClick={openCreateRecruiter}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gray-900 px-5 text-sm font-semibold text-white transition-all duration-200 hover:bg-black sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              Add Recruiter
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total"
            value={stats.total}
            subtitle="All users"
            icon={UsersIcon}
          />
          <StatCard
            title="Active"
            value={stats.active}
            subtitle="Currently active"
            icon={CheckCircle2}
          />
          <StatCard
            title="Admins"
            value={stats.admins}
            subtitle="Admin accounts"
            icon={Shield}
          />
          <StatCard
            title="Recruiters"
            value={stats.recruiters}
            subtitle="Recruiter accounts"
            icon={UserRound}
          />
        </div>
      </div>

      <div className="rounded-xl border-2 border-gray-100 bg-white p-5 shadow-lg transition-all duration-200 hover:border-orange-200 hover:shadow-xl md:p-6">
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
          <div className="flex min-h-[40vh] items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
          </div>
        ) : filteredData.length === 0 ? (
          <EmptyState text="No users found." />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="mt-5 hidden overflow-x-auto rounded-xl border-2 border-gray-100 md:block">
              <table className="min-w-full">
                <thead className="border-b border-gray-100 bg-gray-50">
                  <tr>
                    <th className="px-5 py-4 text-left text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                      User
                    </th>
                    <th className="px-5 py-4 text-left text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                      Role
                    </th>
                    <th className="px-5 py-4 text-left text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                      Company
                    </th>
                    <th className="px-5 py-4 text-left text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                      Status
                    </th>
                    <th className="px-5 py-4 text-right text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white">
                  {filteredData.map((item) => (
                    <tr
                      key={item._id}
                      className="border-b border-gray-100 align-top last:border-b-0"
                    >
                      <td className="px-5 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                            <UserRound className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">
                              {item.name}
                              {currentUser?._id === item._id && (
                                <span className="ml-1.5 text-xs font-normal text-gray-500">
                                  (you)
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-gray-500">
                              {item.email}
                            </p>
                            {item.role === "user" && item.isCurrentlyHired && (
                              <span className="mt-1.5 inline-flex rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-700">
                                Hired · {item.currentCompany?.name || "—"}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-5">
                        <span className={roleBadge(item.role)}>
                          {item.role}
                        </span>
                      </td>
                      <td className="px-5 py-5">
                        <p className="text-sm text-gray-600">
                          {item.company?.name || "—"}
                        </p>
                      </td>
                      <td className="px-5 py-5">
                        <div className="space-y-2">
                          <span
                            className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                              item.isActive
                                ? "bg-green-100 text-green-700"
                                : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {item.isActive ? "Active" : "Inactive"}
                          </span>
                          <button
                            onClick={() =>
                              handleStatusToggle(item._id, item.isActive)
                            }
                            disabled={
                              busyId === item._id ||
                              currentUser?._id === item._id
                            }
                            className="inline-flex h-10 items-center rounded-full bg-gray-100 px-4 text-sm font-medium text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {busyId === item._id
                              ? "Updating..."
                              : item.isActive
                                ? "Deactivate"
                                : "Activate"}
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-5 text-right">
                        {/* No edit endpoint for admin to change user details, only status */}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="mt-5 space-y-3 md:hidden">
              {filteredData.map((item) => (
                <div
                  key={item._id}
                  className="rounded-xl border-2 border-gray-100 bg-white p-4 shadow-lg transition-all duration-200 hover:border-orange-200 hover:shadow-xl"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                        <UserRound className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-base font-semibold text-gray-900">
                          {item.name}
                          {currentUser?._id === item._id && (
                            <span className="ml-1.5 text-xs font-normal text-gray-500">
                              (you)
                            </span>
                          )}
                        </p>
                        <p className="text-sm text-gray-500">{item.email}</p>
                        {item.role === "user" && item.isCurrentlyHired && (
                          <span className="mt-1.5 inline-flex rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-700">
                            Hired · {item.currentCompany?.name || "—"}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className={roleBadge(item.role)}>{item.role}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span
                      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                        item.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {item.isActive ? "Active" : "Inactive"}
                    </span>
                    <button
                      onClick={() =>
                        handleStatusToggle(item._id, item.isActive)
                      }
                      disabled={
                        busyId === item._id || currentUser?._id === item._id
                      }
                      className="rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {item.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {showFormModal && (
        <Modal onClose={() => setShowFormModal(false)} wide>
          <div className="flex items-start justify-between gap-4 border-b border-gray-100 pb-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
                Recruiter account
              </p>
              <h2 className="mt-2 text-2xl font-semibold leading-none text-gray-900 sm:text-3xl">
                Create Recruiter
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
            <div className="grid gap-4 md:grid-cols-2">
              <InputField
                label="Name"
                hook={name}
                error={formErrors.name}
                placeholder="Rahul"
              />
              <InputField
                label="Email"
                hook={email}
                error={formErrors.email}
                type="email"
                placeholder="rahul@test.com"
              />
              <InputField
                label="Password"
                hook={password}
                error={formErrors.password}
                type="password"
                placeholder="Min. 6 characters"
              />
              <SelectField
                label="Company"
                hook={companyId}
                options={companies.map((c) => ({
                  label: c.name,
                  value: c._id,
                }))}
                error={formErrors.companyId}
                placeholder="Select company"
              />
            </div>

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
                {saving ? "Creating…" : "Create Recruiter"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
};

export default Users;

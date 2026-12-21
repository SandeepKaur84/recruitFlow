import React, { useEffect, useMemo, useState } from "react";
import { FileX, Loader2, LogOut, RefreshCw, UserX } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import useSearchFilter from "../hooks/useSearchFilter";
import SearchFilterBar from "../components/SearchFilterBar";
import EmptyState from "../components/EmptyState";

const EmploymentHistory = () => {
  const { role } = useAuth();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const filterConfig = useMemo(
    () => [
      {
        key: "type",
        label: "Type",
        type: "select",
        options: ["resigned", "fired"],
        transform: (val, item) => item.type === val,
      },
    ],
    []
  );

  const searchKeys =
    role === "user"
      ? ["company.name", "jobTitle"]
      : ["candidate.name", "company.name", "jobTitle"];

  const {
    searchQuery,
    setSearchQuery,
    activeFilters,
    setFilter,
    clearFilters,
    filteredData,
    resultCount,
    hasActiveFilters,
  } = useSearchFilter(history, { searchKeys, filters: filterConfig });

  const fetchHistory = async (silent = false) => {
    try {
      if (silent) setRefreshing(true);
      else setLoading(true);
      const res = await api.get("/employment/history");
      setHistory(res?.data?.history || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to fetch history.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const formatDate = (d) =>
    d
      ? new Date(d).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "—";

  return (
    <section className="space-y-6 pb-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
            Records
          </p>
          <h1 className="mt-2 text-2xl font-semibold leading-none text-gray-900 sm:text-3xl">
            Employment History
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            {role === "user"
              ? "Your resignation and termination records."
              : "All resignation and termination events."}
          </p>
        </div>

        <button
          onClick={() => fetchHistory(true)}
          disabled={refreshing}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-gray-100 px-4 text-sm font-medium text-gray-900 transition-all duration-200 hover:bg-gray-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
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
        searchPlaceholder="Search history…"
      />

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
        </div>
      ) : filteredData.length === 0 ? (
        <EmptyState text="No employment history found." />
      ) : (
        <div className="space-y-3">
          {filteredData.map((record) => (
            <div
              key={record._id}
              className="flex items-center justify-between gap-4 rounded-xl border border-gray-100 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    record.type === "fired"
                      ? "bg-red-100 text-red-600"
                      : "bg-orange-100 text-orange-600"
                  }`}
                >
                  {record.type === "fired" ? (
                    <UserX className="h-4 w-4" />
                  ) : (
                    <LogOut className="h-4 w-4" />
                  )}
                </div>

                <div>
                  {role !== "user" && (
                    <p className="text-sm font-semibold text-gray-900">
                      {record.candidate?.name || "—"}
                      <span className="ml-1.5 text-xs font-normal text-gray-400">
                        {record.candidate?.email}
                      </span>
                    </p>
                  )}
                  <p
                    className={`text-sm ${
                      role === "user"
                        ? "font-semibold text-gray-900"
                        : "text-gray-600"
                    }`}
                  >
                    {record.jobTitle}
                    <span className="mx-1.5 text-gray-300">·</span>
                    {record.company?.name || "—"}
                  </p>
                  {record.reason && (
                    <p className="mt-0.5 text-xs italic text-gray-500">
                      "{record.reason}"
                    </p>
                  )}
                  {record.type === "fired" && record.performedBy && (
                    <p className="mt-0.5 text-xs text-gray-400">
                      By {record.performedBy.name} (
                      {record.performedBy.role})
                    </p>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    record.type === "fired"
                      ? "bg-red-100 text-red-700"
                      : "bg-orange-100 text-orange-700"
                  }`}
                >
                  {record.type === "fired" ? (
                    <UserX className="h-3 w-3" />
                  ) : (
                    <LogOut className="h-3 w-3" />
                  )}
                  {record.type === "fired" ? "Fired" : "Resigned"}
                </span>
                <span className="text-xs text-gray-400">
                  {formatDate(record.date)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default EmploymentHistory;
import React, { useEffect, useState } from "react";
import { FileCheck, Loader2, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import useSearchFilter from "../hooks/useSearchFilter";
import SearchFilterBar from "../components/SearchFilterBar";
import EmptyState from "../components/EmptyState";

const formatDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const HiringHistory = () => {
  const { role } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { searchQuery, setSearchQuery, filteredData, resultCount } =
    useSearchFilter(history, {
      searchKeys: [
        "candidate.name",
        "candidate.email",
        "recruiter.name",
        "jobTitle",
        "company.name",
      ],
    });

  const fetchHistory = async (silent = false) => {
    try {
      if (silent) setRefreshing(true);
      else setLoading(true);
      const endpoint =
        role === "admin" ? "/hiring-history" : "/hiring-history/me";
      const res = await api.get(endpoint);
      setHistory(res?.data?.history || []);
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to fetch hiring history.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [role]);

  return (
    <section className="space-y-6 pb-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
            Records
          </p>
          <h1 className="mt-2 text-2xl font-semibold leading-none text-gray-900 sm:text-3xl">
            Hiring History
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            {role === "admin"
              ? "All confirmed placements across the platform."
              : "Your confirmed hiring records."}
          </p>
        </div>

        <button
          onClick={() => fetchHistory(true)}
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
        resultCount={resultCount}
        searchPlaceholder="Search by candidate, recruiter, job title…"
        filters={[]}
        activeFilters={{}}
        onFilterChange={() => {}}
        onClearFilters={() => {}}
        hasActiveFilters={false}
      />

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
        </div>
      ) : filteredData.length === 0 ? (
        <EmptyState text="No hiring records yet." />
      ) : (
        <div className="space-y-3">
          {filteredData.map((entry) => (
            <div
              key={entry._id}
              className="group flex flex-col gap-3 rounded-xl border-2 border-gray-100 bg-white p-5 shadow-lg transition-all duration-200 hover:border-orange-200 hover:shadow-xl sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                  <FileCheck className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[15px] font-semibold text-gray-900">
                    {entry.jobTitle}
                  </p>
                  <p className="text-sm text-gray-500">
                    {entry.candidate?.name || "Unknown"} →{" "}
                    {entry.company?.name || "Unknown"}
                  </p>
                  {role === "admin" && entry.recruiter?.name && (
                    <p className="text-xs text-gray-500">
                      Recruiter: {entry.recruiter.name}
                    </p>
                  )}
                </div>
              </div>
              <div className="text-sm text-gray-500 sm:text-right">
                <span className="inline-block rounded-full bg-green-100 px-3 py-1.5 text-xs font-semibold text-green-700">
                  {formatDate(entry.hiredAt || entry.createdAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default HiringHistory;
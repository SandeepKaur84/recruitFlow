import React, { useEffect, useState } from "react";
import { Building2, FileCheck, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import useSearchFilter from "../hooks/useSearchFilter";
import SearchFilterBar from "../components/SearchFilterBar";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import Avatar from "../components/Avatar";
import { btn, card, formatDate, timeAgo } from "../components/ui";

const HiringHistory = () => {
  const { role } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const {
    searchQuery,
    setSearchQuery,
    clearFilters,
    filteredData,
    resultCount,
    hasActiveFilters,
  } = useSearchFilter(history, {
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  const description =
    role === "admin"
      ? "Every confirmed placement on the platform: who was hired, at which company, through which recruiter, and when."
      : role === "recruiter"
        ? "Candidates you placed: who was hired, at which company, and when."
        : "Your confirmed job placements: the company, the role and the date you were hired.";

  const showRecruiter = role !== "recruiter";
  const showCandidate = role !== "user";

  return (
    <section className="space-y-6 pb-10">
      <PageHeader
        icon={FileCheck}
        title="Hiring History"
        description={description}
        actions={
          <button
            onClick={() => fetchHistory(true)}
            disabled={refreshing}
            className={btn.secondary}
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        }
      />

      <SearchFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        resultCount={resultCount}
        searchPlaceholder="Search by candidate, recruiter, company or job title…"
        onClearFilters={clearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {loading ? (
        <LoadingState text="Loading hiring records…" />
      ) : filteredData.length === 0 ? (
        history.length === 0 ? (
          <EmptyState
            icon={FileCheck}
            title="No hires recorded yet"
            description={
              role === "user"
                ? "When you accept a job offer or an application is approved, it will appear here."
                : "Placements appear here once a candidate accepts a request or an application is approved."
            }
          />
        ) : (
          <EmptyState
            title="No matching records"
            description="Try a different search term."
            action={
              <button onClick={clearFilters} className={btn.secondary}>
                Clear search
              </button>
            }
          />
        )
      ) : (
        <>
          {/* Desktop table */}
          <div className={`${card} hidden overflow-hidden md:block`}>
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-gray-600">
                <tr>
                  {showCandidate && <th className="px-5 py-3 font-semibold">Candidate</th>}
                  <th className="px-5 py-3 font-semibold">Job title</th>
                  <th className="px-5 py-3 font-semibold">Company</th>
                  {showRecruiter && <th className="px-5 py-3 font-semibold">Recruiter</th>}
                  <th className="px-5 py-3 font-semibold">Hired on</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredData.map((entry) => {
                  const date = entry.hiredAt || entry.createdAt;
                  return (
                    <tr key={entry._id} className="transition hover:bg-orange-50/40">
                      {showCandidate && (
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <Avatar name={entry.candidate?.name || "?"} size="sm" />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-gray-900">
                                {entry.candidate?.name || "Unknown"}
                              </p>
                              <p className="truncate text-xs text-gray-500">
                                {entry.candidate?.email}
                              </p>
                            </div>
                          </div>
                        </td>
                      )}
                      <td className="px-5 py-4 font-medium text-gray-900">{entry.jobTitle}</td>
                      <td className="px-5 py-4 text-gray-700">
                        <span className="inline-flex items-center gap-1.5">
                          <Building2 className="h-4 w-4 text-gray-400" />
                          {entry.company?.name || "Unknown"}
                        </span>
                      </td>
                      {showRecruiter && (
                        <td className="px-5 py-4 text-gray-700">
                          {entry.recruiter?.name || (
                            <span className="text-gray-400">Direct application</span>
                          )}
                        </td>
                      )}
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">{formatDate(date)}</p>
                        <p className="text-xs text-gray-500">{timeAgo(date)}</p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {filteredData.map((entry) => {
              const date = entry.hiredAt || entry.createdAt;
              return (
                <div key={entry._id} className={`${card} p-4`}>
                  <div className="flex items-start gap-3">
                    <Avatar
                      name={(showCandidate ? entry.candidate?.name : entry.company?.name) || "?"}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-gray-900">{entry.jobTitle}</p>
                      {showCandidate && (
                        <p className="text-sm text-gray-700">
                          {entry.candidate?.name || "Unknown"}
                        </p>
                      )}
                      <p className="mt-0.5 text-sm text-gray-600">
                        at {entry.company?.name || "Unknown"}
                      </p>
                      {showRecruiter && entry.recruiter?.name && (
                        <p className="text-sm text-gray-500">
                          Recruiter: {entry.recruiter.name}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-sm">
                    <span className="text-gray-500">Hired on</span>
                    <span className="font-medium text-gray-900">
                      {formatDate(date)}{" "}
                      <span className="font-normal text-gray-500">({timeAgo(date)})</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
};

export default HiringHistory;

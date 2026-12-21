import React, { useEffect, useMemo, useState } from "react";
import { Building2, History, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import useSearchFilter from "../hooks/useSearchFilter";
import SearchFilterBar from "../components/SearchFilterBar";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import Avatar from "../components/Avatar";
import { btn, card, formatDate, timeAgo } from "../components/ui";

const EmploymentHistory = () => {
  const { role } = useAuth();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const filterConfig = useMemo(
    () => [
      {
        key: "type",
        label: "Event type",
        type: "select",
        options: ["resigned", "fired"],
        optionLabels: ["Resigned", "Terminated"],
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

  const counts = useMemo(
    () => ({
      resigned: history.filter((h) => h.type === "resigned").length,
      fired: history.filter((h) => h.type === "fired").length,
    }),
    [history]
  );

  return (
    <section className="space-y-6 pb-10">
      <PageHeader
        icon={History}
        title="Employment History"
        description={
          role === "user"
            ? "Jobs you have left. Resigned means you chose to leave; Terminated means the company ended your employment."
            : "A record of every time someone left a job. Resigned means the candidate chose to leave; Terminated means the company let them go."
        }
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

      {!loading && history.length > 0 && (
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-gray-700">
            <StatusBadge status="resigned" /> {counts.resigned} total
          </span>
          <span className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-gray-700">
            <StatusBadge status="fired" /> {counts.fired} total
          </span>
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
        searchPlaceholder={
          role === "user"
            ? "Search by company or job title…"
            : "Search by candidate, company or job title…"
        }
      />

      {loading ? (
        <LoadingState text="Loading employment history…" />
      ) : filteredData.length === 0 ? (
        history.length === 0 ? (
          <EmptyState
            icon={History}
            title="No employment changes yet"
            description={
              role === "user"
                ? "If you ever resign or are let go from a job, the record will appear here."
                : "Resignations and terminations will appear here as they happen."
            }
          />
        ) : (
          <EmptyState
            title="No matching records"
            description="Try a different search term or clear the filters."
            action={
              <button onClick={clearFilters} className={btn.secondary}>
                Clear filters
              </button>
            }
          />
        )
      ) : (
        <ol className="relative space-y-4 border-l-2 border-gray-200 pl-6 sm:ml-2">
          {filteredData.map((record) => {
            const fired = record.type === "fired";
            return (
              <li key={record._id} className="relative">
                <span
                  className={`absolute -left-[33px] top-5 h-4 w-4 rounded-full border-4 border-gray-50 ${
                    fired ? "bg-rose-500" : "bg-amber-500"
                  }`}
                  aria-hidden="true"
                />
                <div className={`${card} p-4 sm:p-5`}>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      {role !== "user" && (
                        <Avatar name={record.candidate?.name || "?"} />
                      )}
                      <div className="min-w-0">
                        {role !== "user" && (
                          <p className="font-semibold text-gray-900">
                            {record.candidate?.name || "—"}
                            {record.candidate?.email && (
                              <span className="ml-2 text-xs font-normal text-gray-500">
                                {record.candidate.email}
                              </span>
                            )}
                          </p>
                        )}
                        <p
                          className={
                            role === "user"
                              ? "font-semibold text-gray-900"
                              : "text-sm text-gray-700"
                          }
                        >
                          {record.jobTitle}
                        </p>
                        <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-gray-600">
                          <Building2 className="h-4 w-4 text-gray-400" />
                          {record.company?.name || "—"}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
                      <StatusBadge status={record.type} />
                      <span className="text-sm text-gray-600">
                        {formatDate(record.date)}
                        <span className="ml-1 text-xs text-gray-400">
                          ({timeAgo(record.date)})
                        </span>
                      </span>
                    </div>
                  </div>

                  {(record.reason || (fired && record.performedBy)) && (
                    <div className="mt-3 space-y-1 rounded-lg bg-gray-50 px-3 py-2 text-sm">
                      {record.reason && (
                        <p className="text-gray-700">
                          <span className="font-medium text-gray-900">Reason: </span>
                          {record.reason}
                        </p>
                      )}
                      {fired && record.performedBy && (
                        <p className="text-gray-600">
                          <span className="font-medium text-gray-900">Ended by: </span>
                          {record.performedBy.name}
                          {record.performedBy.role && (
                            <span className="text-gray-500">
                              {" "}
                              ({record.performedBy.role === "user" ? "candidate" : record.performedBy.role})
                            </span>
                          )}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
};

export default EmploymentHistory;

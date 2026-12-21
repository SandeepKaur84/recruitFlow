import React, { useEffect, useState } from "react";
import { FileCheck } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import useSearchFilter from "../hooks/useSearchFilter";
import DataTable, { PersonCell } from "../components/DataTable";
import Toolbar from "../components/Toolbar";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import Avatar from "../components/Avatar";
import { formatDate } from "../components/ui";

const HiringHistory = ({ embedded = false }) => {
  const { role } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const { searchQuery, setSearchQuery, filteredData } = useSearchFilter(history, {
    searchKeys: ["candidate.name", "candidate.email", "recruiter.name", "jobTitle", "company.name"],
  });

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const endpoint = role === "admin" ? "/hiring-history" : "/hiring-history/me";
      const res = await api.get(endpoint);
      setHistory(res?.data?.history || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to fetch hiring history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  const columns = [
    {
      key: "candidate",
      header: role === "user" ? "Role" : "Candidate",
      render: (h) =>
        role === "user" ? (
          <PersonCell name={h.jobTitle} sub={h.company?.name} />
        ) : (
          <PersonCell avatar={<Avatar name={h.candidate?.name || "?"} size="sm" />} name={h.candidate?.name} sub={h.jobTitle} />
        ),
    },
    ...(role !== "user"
      ? [{ key: "company", header: "Company", hideOnMobile: true, render: (h) => <span className="text-gray-700">{h.company?.name || "—"}</span> }]
      : []),
    {
      key: "recruiter",
      header: "Recruiter",
      render: (h) => <span className="text-gray-700">{h.recruiter?.name || <span className="text-gray-400">Direct</span>}</span>,
    },
    {
      key: "hired",
      header: "Hired",
      className: "whitespace-nowrap",
      render: (h) => <span className="text-xs text-gray-500">{formatDate(h.hiredAt || h.createdAt)}</span>,
    },
  ];

  const body = (
    <div className="space-y-4">
      <Toolbar search={searchQuery} onSearch={setSearchQuery} placeholder="Search hires" />
      {loading ? (
        <LoadingState />
      ) : (
        <DataTable
          columns={columns}
          rows={filteredData}
          empty={<EmptyState icon={FileCheck} title={history.length ? "No matches" : "No hires yet"} />}
        />
      )}
    </div>
  );

  if (embedded) return body;

  return (
    <section className="space-y-5">
      <PageHeader title="Hires" />
      {body}
    </section>
  );
};

export default HiringHistory;

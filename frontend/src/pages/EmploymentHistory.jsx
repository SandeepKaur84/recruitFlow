import React, { useEffect, useMemo, useState } from "react";
import { History } from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import useSearchFilter from "../hooks/useSearchFilter";
import DataTable, { PersonCell } from "../components/DataTable";
import Drawer, { DetailRow } from "../components/Drawer";
import Toolbar, { ToolbarSelect } from "../components/Toolbar";
import EmptyState from "../components/EmptyState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import Avatar from "../components/Avatar";
import { formatDate } from "../components/ui";

const EmploymentHistory = ({ embedded = false }) => {
  const { role } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [type, setType] = useState("");
  const [selected, setSelected] = useState(null);

  const searchKeys = role === "user" ? ["company.name", "jobTitle"] : ["candidate.name", "company.name", "jobTitle"];

  const { searchQuery, setSearchQuery, filteredData } = useSearchFilter(history, { searchKeys });

  const visible = useMemo(() => (type ? filteredData.filter((h) => h.type === type) : filteredData), [filteredData, type]);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await api.get("/employment/history");
      setHistory(res?.data?.history || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to fetch history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const columns = [
    {
      key: "person",
      header: role === "user" ? "Role" : "Person",
      render: (h) =>
        role === "user" ? (
          <PersonCell name={h.jobTitle || "—"} sub={h.company?.name} />
        ) : (
          <PersonCell avatar={<Avatar name={h.candidate?.name || "?"} size="sm" />} name={h.candidate?.name} sub={h.jobTitle} />
        ),
    },
    ...(role !== "user"
      ? [{ key: "company", header: "Company", hideOnMobile: true, render: (h) => <span className="text-gray-700">{h.company?.name || "—"}</span> }]
      : []),
    { key: "type", header: "Type", render: (h) => <StatusBadge status={h.type} /> },
    {
      key: "date",
      header: "Date",
      className: "whitespace-nowrap",
      render: (h) => <span className="text-xs text-gray-500">{formatDate(h.date || h.createdAt)}</span>,
    },
  ];

  const body = (
    <div className="space-y-4">
      <Toolbar search={searchQuery} onSearch={setSearchQuery} placeholder="Search job endings">
        <ToolbarSelect
          label="Type"
          value={type}
          onChange={setType}
          options={[
            { value: "", label: "All types" },
            { value: "resigned", label: "Resigned" },
            { value: "fired", label: "Terminated" },
          ]}
        />
      </Toolbar>
      {loading ? (
        <LoadingState />
      ) : (
        <DataTable
          columns={columns}
          rows={visible}
          onRowClick={setSelected}
          empty={<EmptyState icon={History} title={history.length ? "No matches" : "No job endings yet"} />}
        />
      )}

      {selected && (
        <Drawer
          title={selected.jobTitle || "Job ended"}
          subtitle={selected.company?.name}
          onClose={() => setSelected(null)}
        >
          <div className="mb-4">
            <StatusBadge status={selected.type} />
          </div>
          <dl className="divide-y divide-gray-100">
            {role !== "user" && <DetailRow label="Person">{selected.candidate?.name}</DetailRow>}
            <DetailRow label="Company">{selected.company?.name}</DetailRow>
            <DetailRow label="Date">{formatDate(selected.date || selected.createdAt)}</DetailRow>
            <DetailRow label="Ended by">{selected.performedBy?.name}</DetailRow>
          </dl>
          <div className="mt-5">
            <p className="mb-2 text-xs text-gray-500">Reason</p>
            <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700">
              {selected.reason || <span className="text-gray-400">No reason given</span>}
            </p>
          </div>
        </Drawer>
      )}
    </div>
  );

  if (embedded) return body;

  return (
    <section className="space-y-5">
      <PageHeader title="Job endings" />
      {body}
    </section>
  );
};

export default EmploymentHistory;

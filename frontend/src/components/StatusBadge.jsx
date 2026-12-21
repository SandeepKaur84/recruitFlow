import React from "react";

// Minimal status pill: colored dot + label. One place for every status in the app.
const STATUS = {
  pending: ["Pending", "bg-amber-50 text-amber-700", "bg-amber-500"],
  accepted: ["Accepted", "bg-emerald-50 text-emerald-700", "bg-emerald-500"],
  rejected: ["Rejected", "bg-rose-50 text-rose-700", "bg-rose-500"],
  active: ["Active", "bg-emerald-50 text-emerald-700", "bg-emerald-500"],
  inactive: ["Inactive", "bg-gray-100 text-gray-600", "bg-gray-400"],
  hired: ["Employed", "bg-sky-50 text-sky-700", "bg-sky-500"],
  available: ["Open to work", "bg-emerald-50 text-emerald-700", "bg-emerald-500"],
  resigned: ["Resigned", "bg-amber-50 text-amber-700", "bg-amber-500"],
  fired: ["Terminated", "bg-rose-50 text-rose-700", "bg-rose-500"],
  admin: ["Admin", "bg-violet-50 text-violet-700", "bg-violet-500"],
  recruiter: ["Recruiter", "bg-sky-50 text-sky-700", "bg-sky-500"],
  user: ["Candidate", "bg-orange-50 text-orange-700", "bg-orange-500"],
};

const StatusBadge = ({ status, label, className = "" }) => {
  const [text, cls, dot] = STATUS[String(status ?? "").toLowerCase()] || [
    status || "Unknown",
    "bg-gray-100 text-gray-600",
    "bg-gray-400",
  ];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${cls} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {label || text}
    </span>
  );
};

export default StatusBadge;

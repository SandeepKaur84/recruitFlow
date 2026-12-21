import React from "react";
import {
  Ban,
  Briefcase,
  CheckCircle2,
  Circle,
  Clock3,
  LogOut,
  UserCheck,
  XCircle,
} from "lucide-react";

// One place that decides how every status in the app looks and reads.
const STATUS_STYLES = {
  pending: { label: "Pending", icon: Clock3, cls: "bg-amber-50 text-amber-700 ring-amber-200" },
  accepted: { label: "Accepted", icon: CheckCircle2, cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  rejected: { label: "Rejected", icon: XCircle, cls: "bg-rose-50 text-rose-700 ring-rose-200" },
  active: { label: "Active", icon: CheckCircle2, cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  inactive: { label: "Inactive", icon: Ban, cls: "bg-gray-100 text-gray-600 ring-gray-200" },
  hired: { label: "Employed", icon: Briefcase, cls: "bg-sky-50 text-sky-700 ring-sky-200" },
  available: { label: "Open to work", icon: UserCheck, cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  resigned: { label: "Resigned", icon: LogOut, cls: "bg-amber-50 text-amber-700 ring-amber-200" },
  fired: { label: "Terminated", icon: XCircle, cls: "bg-rose-50 text-rose-700 ring-rose-200" },
  admin: { label: "Admin", icon: Circle, cls: "bg-violet-50 text-violet-700 ring-violet-200" },
  recruiter: { label: "Recruiter", icon: Circle, cls: "bg-sky-50 text-sky-700 ring-sky-200" },
  user: { label: "Candidate", icon: Circle, cls: "bg-orange-50 text-orange-700 ring-orange-200" },
};

const StatusBadge = ({ status, label, className = "" }) => {
  const key = String(status ?? "").toLowerCase();
  const style = STATUS_STYLES[key] || {
    label: status || "Unknown",
    icon: Circle,
    cls: "bg-gray-100 text-gray-700 ring-gray-200",
  };
  const Icon = style.icon;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style.cls} ${className}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label || style.label}
    </span>
  );
};


export default StatusBadge;

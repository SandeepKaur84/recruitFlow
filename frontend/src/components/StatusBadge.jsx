import React from "react";
import { Ban, Briefcase, CheckCircle2, Clock3, LogOut, ShieldCheck, Sparkles, UserCheck, UserRound, XCircle } from "lucide-react";

// One place for every status in the app: label, colors, icon.
const STATUS = {
  pending: ["Pending", "bg-amber-50 text-amber-700 ring-amber-200", Clock3],
  accepted: ["Accepted", "bg-emerald-50 text-emerald-700 ring-emerald-200", CheckCircle2],
  rejected: ["Rejected", "bg-rose-50 text-rose-700 ring-rose-200", XCircle],
  active: ["Active", "bg-emerald-50 text-emerald-700 ring-emerald-200", CheckCircle2],
  inactive: ["Inactive", "bg-gray-100 text-gray-600 ring-gray-200", Ban],
  hired: ["Employed", "bg-sky-50 text-sky-700 ring-sky-200", Briefcase],
  available: ["Open to work", "bg-emerald-50 text-emerald-700 ring-emerald-200", UserCheck],
  resigned: ["Resigned", "bg-amber-50 text-amber-700 ring-amber-200", LogOut],
  fired: ["Terminated", "bg-rose-50 text-rose-700 ring-rose-200", XCircle],
  admin: ["Admin", "bg-violet-50 text-violet-700 ring-violet-200", ShieldCheck],
  recruiter: ["Recruiter", "bg-sky-50 text-sky-700 ring-sky-200", Sparkles],
  user: ["Candidate", "bg-orange-50 text-orange-700 ring-orange-200", UserRound],
};

const StatusBadge = ({ status, label, className = "" }) => {
  const [text, cls, Icon] = STATUS[String(status ?? "").toLowerCase()] || [
    status || "Unknown",
    "bg-gray-100 text-gray-600 ring-gray-200",
    null,
  ];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${cls} ${className}`}
    >
      {Icon ? <Icon className="h-3 w-3" aria-hidden="true" /> : null}
      {label || text}
    </span>
  );
};

export default StatusBadge;

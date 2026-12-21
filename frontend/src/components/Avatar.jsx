import React from "react";
import { initials } from "./ui";

const COLORS = [
  "bg-orange-100 text-orange-700",
  "bg-sky-100 text-sky-700",
  "bg-emerald-100 text-emerald-700",
  "bg-violet-100 text-violet-700",
  "bg-rose-100 text-rose-700",
  "bg-amber-100 text-amber-800",
];

const Avatar = ({ name = "", size = "md" }) => {
  const sum = [...name].reduce((a, c) => a + c.charCodeAt(0), 0);
  const dims = size === "sm" ? "h-7 w-7 text-[11px]" : size === "lg" ? "h-11 w-11 text-sm" : "h-8 w-8 text-xs";
  return (
    <div className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${dims} ${COLORS[sum % COLORS.length]}`} aria-hidden="true">
      {initials(name)}
    </div>
  );
};

export default Avatar;

import React from "react";

/**
 * Compact number tile: label, big number, optional short note.
 * `icon`, `tone`, `iconClass` are accepted for compatibility; tone only tints the note dot.
 */
const DOT = {
  orange: "bg-orange-500", green: "bg-emerald-500", red: "bg-rose-500",
  amber: "bg-amber-500", blue: "bg-sky-500", violet: "bg-violet-500", gray: "bg-gray-400",
};

// eslint-disable-next-line no-unused-vars
const StatCard = ({ title, value, subtitle, tone, icon, iconClass, onClick }) => {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      onClick={onClick}
      className={`rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-left ${
        onClick ? "transition duration-200 hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-sm" : ""
      }`}
    >
      <p className="text-[13px] text-gray-500">{title}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-gray-900">{value ?? "—"}</p>
      {subtitle ? (
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-gray-500">
          {tone ? <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT[tone] || DOT.gray}`} /> : null}
          {subtitle}
        </p>
      ) : null}
    </Tag>
  );
};

export default StatCard;

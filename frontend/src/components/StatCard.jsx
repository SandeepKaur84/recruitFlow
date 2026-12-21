import React from "react";

const TONES = {
  orange: "bg-orange-50 text-orange-600",
  green: "bg-emerald-50 text-emerald-600",
  red: "bg-rose-50 text-rose-600",
  amber: "bg-amber-50 text-amber-600",
  blue: "bg-sky-50 text-sky-600",
  violet: "bg-violet-50 text-violet-600",
  gray: "bg-gray-100 text-gray-600",
};

/**
 * Number tile: label, colored icon, big number, short note.
 * Pass onClick to make it a shortcut to the related page.
 */
const StatCard = ({ title, value, subtitle, tone = "orange", icon, iconClass, onClick }) => {
  const Icon = icon;
  const Tag = onClick ? "button" : "div";
  const toneCls = TONES[tone] || (iconClass ? `bg-gray-50 ${iconClass}` : TONES.orange);
  return (
    <Tag
      onClick={onClick}
      className={`group rounded-xl border border-gray-200 bg-white p-4 text-left transition duration-200 ${
        onClick ? "hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-md" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-gray-500">{title}</p>
        {Icon ? (
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${toneCls}`}>
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
          </div>
        ) : null}
      </div>
      <p className="-mt-1 text-[26px] font-semibold tabular-nums tracking-tight text-gray-900">{value ?? "—"}</p>
      {subtitle ? <p className="mt-0.5 truncate text-xs text-gray-500">{subtitle}</p> : null}
    </Tag>
  );
};

export default StatCard;

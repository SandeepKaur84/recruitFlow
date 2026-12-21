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
 * Number tile. `subtitle` should explain what the number means in plain words.
 * `tone` colors the icon (orange|green|red|amber|blue|violet|gray).
 * `iconClass` is still accepted for older callers.
 */
const StatCard = ({ title, value, subtitle, icon: Icon, tone, iconClass }) => {
  const toneCls = TONES[tone] || (iconClass ? `bg-gray-50 ${iconClass}` : TONES.orange);
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-gray-600">{title}</p>
        {Icon ? (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${toneCls}`}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        ) : null}
      </div>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-gray-900">{value ?? "—"}</p>
      {subtitle ? <p className="mt-1 text-sm text-gray-500">{subtitle}</p> : null}
    </div>
  );
};

export default StatCard;

import React from "react";

const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  iconClass = "text-orange-600",
}) => (
  <div className="rounded-xl border-2 border-gray-100 bg-white p-6 shadow-lg sm:p-8">
    <div className="flex items-center justify-between gap-3">
      <p className="text-xs font-medium uppercase tracking-[0.16em] text-gray-500">
        {title}
      </p>
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
        <Icon className={`h-4 w-4 shrink-0 ${iconClass}`} />
      </div>
    </div>

    <p className="mt-4 text-[28px] font-medium leading-none text-gray-900 sm:text-[32px]">
      {value}
    </p>

    <p className="mt-2 text-sm text-gray-600">{subtitle}</p>
  </div>
);

export default StatCard;
import React from "react";
import { Inbox } from "lucide-react";

/**
 * Friendly "nothing here" block.
 * Backward compatible: <EmptyState text="..." /> still works.
 */
const EmptyState = ({ text, title, description, icon = Inbox, action }) => {
  const Icon = icon;
  return (
  <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-500">
      <Icon className="h-6 w-6" aria-hidden="true" />
    </div>
    <p className="mt-4 text-base font-semibold text-gray-900">
      {title || text || "Nothing here yet"}
    </p>
    {description ? (
      <p className="mt-1 max-w-md text-sm text-gray-600">{description}</p>
    ) : null}
    {action ? <div className="mt-5">{action}</div> : null}
  </div>
);
};

export default EmptyState;

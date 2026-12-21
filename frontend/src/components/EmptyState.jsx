import React from "react";
import { Inbox } from "lucide-react";

/** Quiet empty state. Keep `title` short; `description` optional, one line. */
const EmptyState = ({ text, title, description, icon = Inbox, action }) => {
  const Icon = icon;
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <Icon className="h-8 w-8 text-gray-300" aria-hidden="true" />
      <p className="mt-3 text-sm font-medium text-gray-900">{title || text || "Nothing here yet"}</p>
      {description ? <p className="mt-1 max-w-sm text-sm text-gray-500">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
};

export default EmptyState;

import React from "react";

/**
 * Minimal page title. Keep `description` very short (a few words) or omit it.
 * `icon` and `eyebrow` are accepted for backwards compatibility but not shown.
 */
// eslint-disable-next-line no-unused-vars
const PageHeader = ({ title, description, actions, icon, eyebrow }) => (
  <div className="flex flex-wrap items-center justify-between gap-3">
    <div className="min-w-0">
      <h1 className="text-xl font-semibold tracking-tight text-gray-900">{title}</h1>
      {description ? <p className="mt-0.5 text-sm text-gray-500">{description}</p> : null}
    </div>
    {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
  </div>
);

export default PageHeader;

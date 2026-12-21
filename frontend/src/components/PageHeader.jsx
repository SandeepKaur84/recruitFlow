import React from "react";

/**
 * Page title with a colored icon tile, one short sentence, and actions on the right.
 */
const PageHeader = ({ title, description, actions, icon, eyebrow }) => {
  const Icon = icon;
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex min-w-0 items-start gap-3.5">
        {Icon ? (
          <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-sm shadow-orange-200 sm:flex">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        ) : null}
        <div className="min-w-0">
          {eyebrow ? <p className="text-xs font-medium text-orange-600">{eyebrow}</p> : null}
          <h1 className="text-[22px] font-semibold tracking-tight text-gray-900">{title}</h1>
          {description ? <p className="mt-0.5 text-sm text-gray-500">{description}</p> : null}
        </div>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
};

export default PageHeader;

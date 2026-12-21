import React from "react";

/**
 * Consistent page title block.
 * @param {string} title        Main heading
 * @param {string} description  One sentence telling the user what this page is for
 * @param {Component} icon      Optional lucide icon
 * @param {ReactNode} actions   Buttons shown on the right
 */
const PageHeader = ({ title, description, icon: Icon, actions, eyebrow }) => (
  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
    <div className="flex min-w-0 items-start gap-4">
      {Icon ? (
        <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600 ring-1 ring-inset ring-orange-100 sm:flex">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
      ) : null}
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-sm font-medium text-orange-600">{eyebrow}</p>
        ) : null}
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-[28px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 max-w-2xl text-[15px] leading-relaxed text-gray-600">
            {description}
          </p>
        ) : null}
      </div>
    </div>
    {actions ? (
      <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
    ) : null}
  </div>
);

export default PageHeader;

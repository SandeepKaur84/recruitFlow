import React from "react";

/**
 * Underline tabs. items: [{ key, label, count? }]
 */
const Tabs = ({ items, value, onChange, className = "" }) => (
  <div className={`flex gap-5 overflow-x-auto overflow-y-hidden border-b border-gray-200 [scrollbar-width:none] ${className}`} role="tablist">
    {items.map((t) => {
      const active = t.key === value;
      return (
        <button
          key={t.key}
          role="tab"
          aria-selected={active}
          onClick={() => onChange(t.key)}
          className={`-mb-px flex shrink-0 items-center gap-1.5 border-b-2 pb-2.5 text-sm font-medium transition ${
            active ? "border-gray-900 text-gray-900" : "border-transparent text-gray-500 hover:text-gray-800"
          }`}
        >
          {t.label}
          {t.count !== undefined ? (
            <span className={`rounded-full px-1.5 text-xs tabular-nums ${active ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-500"}`}>
              {t.count}
            </span>
          ) : null}
        </button>
      );
    })}
  </div>
);

export default Tabs;

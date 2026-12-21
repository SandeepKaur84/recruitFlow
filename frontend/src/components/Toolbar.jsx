import React from "react";
import { Search, X } from "lucide-react";

/** Search input + optional right-side controls. Minimal replacement for SearchFilterBar. */
const Toolbar = ({ search, onSearch, placeholder = "Search…", children }) => (
  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
    <div className="relative w-full sm:max-w-xs">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      <input
        type="text"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-9 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-8 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-gray-400 focus:ring-2 focus:ring-gray-100"
      />
      {search ? (
        <button onClick={() => onSearch("")} aria-label="Clear search" className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-gray-400 hover:text-gray-700">
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </div>
    {children ? <div className="flex flex-wrap items-center gap-2 sm:ml-auto">{children}</div> : null}
  </div>
);

/** Small select styled to match the Toolbar. */
export const ToolbarSelect = ({ value, onChange, options, label }) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    aria-label={label}
    className="h-9 rounded-lg border border-gray-200 bg-white px-2.5 text-sm text-gray-700 outline-none focus:border-gray-400"
  >
    {options.map((o) => (
      <option key={o.value} value={o.value}>{o.label}</option>
    ))}
  </select>
);

export default Toolbar;

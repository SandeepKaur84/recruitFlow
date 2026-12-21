import React from "react";
import { Search, X } from "lucide-react";

const prettify = (v) =>
  String(v)
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

/**
 * Search box + dropdown filters + result count.
 * Accepts both `placeholder`/`searchPlaceholder` and `onClear`/`onClearFilters`.
 */
const SearchFilterBar = ({
  searchQuery = "",
  onSearchChange,
  placeholder,
  searchPlaceholder,
  filters = [],
  activeFilters = {},
  onFilterChange,
  onClear,
  onClearFilters,
  hasActiveFilters = false,
  resultCount,
  className = "",
}) => {
  const clear = onClear || onClearFilters;
  const ph = searchPlaceholder || placeholder || "Search…";
  const showClear = hasActiveFilters || !!searchQuery;

  const selectCls = (active) =>
    `h-10 rounded-lg border px-3 pr-8 text-sm font-medium outline-none transition focus:ring-4 focus:ring-orange-100 ${
      active
        ? "border-orange-300 bg-orange-50 text-orange-800"
        : "border-gray-300 bg-white text-gray-800 hover:border-gray-400"
    }`;

  return (
    <div
      className={`flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm sm:flex-row sm:flex-wrap sm:items-center ${className}`}
    >
      <div className="relative min-w-0 flex-1 sm:min-w-[260px]">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange?.(e.target.value)}
          placeholder={ph}
          aria-label={ph}
          className="h-10 w-full rounded-lg border border-gray-300 bg-white pl-9 pr-9 text-[15px] text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100 [&::-webkit-search-cancel-button]:hidden"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange?.("")}
            className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {filters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((filter) => {
            const currentVal = activeFilters[filter.key] ?? "";
            const isActive = currentVal !== "";

            if (filter.type === "bool") {
              return (
                <select
                  key={filter.key}
                  aria-label={filter.label}
                  value={String(currentVal)}
                  onChange={(e) => onFilterChange?.(filter.key, e.target.value)}
                  className={selectCls(isActive)}
                >
                  <option value="">All · {filter.label}</option>
                  <option value="true">{filter.boolLabels?.true ?? "Yes"}</option>
                  <option value="false">{filter.boolLabels?.false ?? "No"}</option>
                </select>
              );
            }

            return (
              <select
                key={filter.key}
                aria-label={filter.label}
                value={currentVal}
                onChange={(e) => onFilterChange?.(filter.key, e.target.value)}
                className={selectCls(isActive)}
              >
                <option value="">All · {filter.label}</option>
                {(filter.options ?? []).map((opt, i) => (
                  <option key={opt} value={opt}>
                    {filter.optionLabels?.[i] ?? prettify(opt)}
                  </option>
                ))}
              </select>
            );
          })}
        </div>
      )}

      <div className="flex items-center gap-3 sm:ml-auto">
        {resultCount !== undefined && (
          <span className="whitespace-nowrap text-sm text-gray-600" aria-live="polite">
            <span className="font-semibold text-gray-900">{resultCount}</span> result
            {resultCount !== 1 ? "s" : ""}
          </span>
        )}
        {showClear && clear && (
          <button
            type="button"
            onClick={() => {
              clear();
              onSearchChange?.("");
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            <X className="h-3.5 w-3.5" />
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchFilterBar;

import React from "react";
import { Search, X, SlidersHorizontal } from "lucide-react";

const SearchFilterBar = ({
  searchQuery = "",
  onSearchChange,
  placeholder = "Search",
  filters = [],
  activeFilters = {},
  onFilterChange,
  onClear,
  hasActiveFilters = false,
  resultCount,
  className = "",
}) => {
  const hasFilters = filters.length > 0;

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-0 flex-1 sm:min-w-[220px]">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={placeholder}
            className="h-10 w-full rounded-xl border border-transparent bg-gray-100 pl-11 pr-10 text-[15px] text-gray-900 outline-none transition placeholder:text-gray-500 focus:border-orange-500 focus:bg-white focus:ring-8 focus:ring-orange-50"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white text-gray-900 transition hover:bg-gray-900 hover:text-white"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {hasFilters && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-900">
              <SlidersHorizontal className="h-4 w-4" />
            </div>

            {filters.map((filter) => {
              const currentVal = activeFilters[filter.key] ?? "";
              const isActive = currentVal !== "";

              if (filter.type === "bool") {
                const trueLabel = filter.boolLabels?.true ?? "Yes";
                const falseLabel = filter.boolLabels?.false ?? "No";

                return (
                  <select
                    key={filter.key}
                    value={String(currentVal)}
                    onChange={(e) =>
                      onFilterChange(
                        filter.key,
                        e.target.value === "" ? "" : e.target.value
                      )
                    }
                    className={`h-10 rounded-full px-4 text-sm font-medium outline-none transition ${
                      isActive
                        ? "border border-orange-500 bg-orange-500 text-white"
                        : "border border-gray-200 bg-white text-gray-900"
                    }`}
                  >
                    <option value="">{filter.label}</option>
                    <option value="true">{trueLabel}</option>
                    <option value="false">{falseLabel}</option>
                  </select>
                );
              }

              return (
                <select
                  key={filter.key}
                  value={currentVal}
                  onChange={(e) => onFilterChange(filter.key, e.target.value)}
                  className={`h-10 rounded-full px-4 text-sm font-medium outline-none transition ${
                    isActive
                      ? "border border-orange-500 bg-orange-500 text-white"
                      : "border border-gray-200 bg-white text-gray-900"
                  }`}
                >
                  <option value="">{filter.label}</option>
                  {(filter.options ?? []).map((opt, i) => (
                    <option key={opt} value={opt}>
                      {filter.optionLabels?.[i] ?? opt}
                    </option>
                  ))}
                </select>
              );
            })}
          </div>
        )}

        {resultCount !== undefined && (
          <span className="ml-auto whitespace-nowrap text-sm text-gray-600">
            {resultCount} result{resultCount !== 1 ? "s" : ""}
          </span>
        )}

        {hasActiveFilters && (
          <button
            onClick={onClear}
            className="flex h-10 items-center gap-2 rounded-full bg-gray-100 px-4 text-sm font-medium text-gray-900 transition hover:bg-gray-900 hover:text-white"
            aria-label="Clear all filters"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchFilterBar;
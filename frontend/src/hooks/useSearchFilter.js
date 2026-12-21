import { useState, useMemo, useCallback } from "react";

/**
 * useSearchFilter — one hook for all pages
 *
 * @param {Array}  data          - The full list (classrooms, departments, etc.)
 * @param {Object} config        - { searchKeys, filters }
 *   searchKeys: string[]        - dot-path fields to search in, e.g. ["name","email","hod.name"]
 *   filters: FilterConfig[]     - [{ key, type, options?, matchFn? }]
 *     key:      string          - field path in item, e.g. "type" or "isAvailable"
 *     type:     "select"|"bool" - "select" = string match, "bool" = boolean match
 *     options:  string[]        - (select only) list of option values
 *     matchFn:  (item, val)=>bool - optional custom matcher
 *
 * @returns {Object} { searchQuery, setSearchQuery, activeFilters, setFilter,
 *                    clearFilters, filteredData, resultCount, hasActiveFilters }
 */
const getNestedValue = (obj, path) => {
  return path.split(".").reduce((acc, key) => acc?.[key], obj);
};

const useSearchFilter = (data = [], config = {}) => {
  const { searchKeys = [], filters: filterConfigs = [] } = config;

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilters, setActiveFilters] = useState({});

  const setFilter = useCallback((key, value) => {
    setActiveFilters((prev) => {
      if (value === "" || value === null || value === undefined) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: value };
    });
  }, []);

  const clearFilters = useCallback(() => {
    setSearchQuery("");
    setActiveFilters({});
  }, []);

  const hasActiveFilters = useMemo(() => {
    return searchQuery.trim() !== "" || Object.keys(activeFilters).length > 0;
  }, [searchQuery, activeFilters]);

  const filteredData = useMemo(() => {
    let result = data;

    // ── Search ─────────────────────────────────────────
    if (searchQuery.trim() && searchKeys.length > 0) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((item) =>
        searchKeys.some((keyPath) => {
          const val = getNestedValue(item, keyPath);
          return String(val ?? "").toLowerCase().includes(q);
        })
      );
    }

    // ── Filters ────────────────────────────────────────
    Object.entries(activeFilters).forEach(([key, value]) => {
      const filterConfig = filterConfigs.find((f) => f.key === key);
      if (!filterConfig) return;

      result = result.filter((item) => {
        // Custom matcher takes priority
        if (filterConfig.matchFn) return filterConfig.matchFn(item, value);

        const itemVal = getNestedValue(item, key);

        if (filterConfig.type === "bool") {
          const boolVal = value === "true" ? true : value === "false" ? false : value;
          return itemVal === boolVal;
        }

        // Default: string match
        return String(itemVal ?? "").toLowerCase() === String(value).toLowerCase();
      });
    });

    return result;
  }, [data, searchQuery, searchKeys, activeFilters, filterConfigs]);

  return {
    searchQuery,
    setSearchQuery,
    activeFilters,
    setFilter,
    clearFilters,
    filteredData,
    resultCount: filteredData.length,
    hasActiveFilters,
  };
};

export default useSearchFilter;
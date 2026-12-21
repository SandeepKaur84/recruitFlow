import React from "react";
import { ChevronRight } from "lucide-react";

/**
 * Clean list/table.
 * columns: [{ key, header, render(row), className?, hideOnMobile? }]
 *   - First column is the "primary" cell and always shows.
 *   - On mobile, columns with hideOnMobile are dropped; the rest stack.
 * onRowClick(row): makes rows clickable (shows a chevron).
 */
const DataTable = ({ columns, rows, rowKey = (r) => r._id, onRowClick, empty }) => {
  if (!rows?.length) return <div className="rounded-xl border border-gray-200 bg-white">{empty}</div>;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      {/* Desktop */}
      <table className="hidden w-full text-sm md:table">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50/60 text-left">
            {columns.map((c) => (
              <th key={c.key} className={`px-4 py-2.5 text-xs font-medium text-gray-500 ${c.className || ""}`}>
                {c.header}
              </th>
            ))}
            {onRowClick ? <th className="w-8" /> : null}
          </tr>
        </thead>
        <tbody className="stagger divide-y divide-gray-100">
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={onRowClick ? "group cursor-pointer transition hover:bg-gray-50" : ""}
            >
              {columns.map((c) => (
                <td key={c.key} className={`px-4 py-3 align-middle ${c.className || ""}`}>
                  {c.render(row)}
                </td>
              ))}
              {onRowClick ? (
                <td className="pr-3 text-gray-300 group-hover:text-gray-500">
                  <ChevronRight className="h-4 w-4" />
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Mobile */}
      <ul className="stagger divide-y divide-gray-100 md:hidden">
        {rows.map((row) => {
          const [first, ...rest] = columns.filter((c) => !c.hideOnMobile);
          // A div (not <button>) so rows may contain their own buttons.
          const clickable = onRowClick
            ? {
                role: "button",
                tabIndex: 0,
                onClick: () => onRowClick(row),
                onKeyDown: (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onRowClick(row)),
              }
            : {};
          return (
            <li key={rowKey(row)}>
              <div
                {...clickable}
                className={`flex w-full items-start gap-3 px-4 py-3 text-left ${onRowClick ? "cursor-pointer active:bg-gray-50" : ""}`}
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div>{first.render(row)}</div>
                  {rest.length ? (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
                      {rest.map((c) => (
                        <span key={c.key} className="min-w-0">{c.render(row)}</span>
                      ))}
                    </div>
                  ) : null}
                </div>
                {onRowClick ? <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-gray-300" /> : null}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

/** Name + secondary line with avatar — the usual first column. */
export const PersonCell = ({ name, sub, avatar }) => (
  <div className="flex min-w-0 items-center gap-3">
    {avatar}
    <div className="min-w-0">
      <p className="truncate font-medium text-gray-900">{name || "—"}</p>
      {sub ? <p className="truncate text-xs text-gray-500">{sub}</p> : null}
    </div>
  </div>
);

export default DataTable;

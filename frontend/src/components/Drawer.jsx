import React, { useEffect } from "react";
import { X } from "lucide-react";

/**
 * Right-side details panel. Use for "click a row → see everything + act".
 * `footer` holds the action buttons and stays pinned at the bottom.
 */
const Drawer = ({ title, subtitle, onClose, children, footer }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="modal-overlay absolute inset-0 bg-gray-900/20" onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === "string" ? title : undefined}
        className="relative flex h-full w-full max-w-md flex-col bg-white shadow-xl animate-[slideIn_.18s_ease-out]"
      >
        <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-5 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-gray-900">{title}</h2>
            {subtitle ? <div className="mt-0.5 text-sm text-gray-500">{subtitle}</div> : null}
          </div>
          <button onClick={onClose} aria-label="Close" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-900">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer ? <div className="border-t border-gray-100 px-5 py-4">{footer}</div> : null}
      </aside>
    </div>
  );
};

/** Label / value row for use inside a Drawer. */
export const DetailRow = ({ label, children }) => (
  <div className="grid grid-cols-[110px_1fr] gap-3 py-2 text-sm">
    <dt className="text-gray-500">{label}</dt>
    <dd className="min-w-0 font-medium text-gray-900">{children ?? "—"}</dd>
  </div>
);

export default Drawer;

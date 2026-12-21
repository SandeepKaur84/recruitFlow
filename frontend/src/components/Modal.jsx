import React, { useEffect } from "react";
import { X } from "lucide-react";

/**
 * Accessible modal. Closes on Escape and backdrop click.
 * Pass `title` (and optional `description`) to get a standard header with a close button;
 * omit them to render your own header as before.
 */
const Modal = ({ onClose, children, wide = false, title, description }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-gray-900/30 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`modal-panel w-full ${
          wide ? "max-w-3xl" : "max-w-md"
        } max-h-[90vh] overflow-y-auto rounded-xl bg-white p-5 shadow-xl md:p-6`}
        onClick={(e) => e.stopPropagation()}
      >
        {title ? (
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-gray-900">{title}</h2>
              {description ? (
                <p className="mt-1 text-sm text-gray-600">{description}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        ) : null}
        {children}
      </div>
    </div>
  );
};

export default Modal;

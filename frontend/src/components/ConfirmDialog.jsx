import React from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import Modal from "./Modal";
import { btn } from "./ui";

/**
 * Ask before doing something important (reject, deactivate, resign, fire…).
 * tone: "danger" | "default"
 */
const ConfirmDialog = ({
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "default",
  loading = false,
  onConfirm,
  onCancel,
  children,
}) => (
  <Modal onClose={loading ? undefined : onCancel}>
    <div className="flex items-start gap-4">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
          tone === "danger" ? "bg-rose-50 text-rose-600" : "bg-orange-50 text-orange-600"
        }`}
      >
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        {message ? <p className="mt-1 text-sm leading-relaxed text-gray-600">{message}</p> : null}
        {children ? <div className="mt-4">{children}</div> : null}
      </div>
    </div>
    <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <button type="button" onClick={onCancel} disabled={loading} className={btn.secondary}>
        {cancelLabel}
      </button>
      <button
        type="button"
        onClick={onConfirm}
        disabled={loading}
        className={tone === "danger" ? btn.danger : btn.primary}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {confirmLabel}
      </button>
    </div>
  </Modal>
);

export default ConfirmDialog;

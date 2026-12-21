import React from "react";
import { Loader2 } from "lucide-react";
import Modal from "./Modal";
import { btn } from "./ui";

/** Small "are you sure?" dialog. tone: "danger" | "default" */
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
    <h2 className="text-base font-semibold text-gray-900">{title}</h2>
    {message ? <p className="mt-1.5 text-sm text-gray-600">{message}</p> : null}
    {children ? <div className="mt-4">{children}</div> : null}
    <div className="mt-6 flex justify-end gap-2">
      <button type="button" onClick={onCancel} disabled={loading} className={btn.secondary}>
        {cancelLabel}
      </button>
      <button type="button" onClick={onConfirm} disabled={loading} className={tone === "danger" ? btn.danger : btn.primary}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {confirmLabel}
      </button>
    </div>
  </Modal>
);

export default ConfirmDialog;

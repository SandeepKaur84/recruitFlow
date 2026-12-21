import React from "react";

const Modal = ({ onClose, children, wide = false }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
    onClick={onClose}
  >
    <div
      className={`w-full ${
        wide ? "max-w-3xl" : "max-w-lg"
      } max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl md:p-8`}
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </div>
  </div>
);

export default Modal;
import React from "react";

const EmptyState = ({ text }) => (
  <div className="rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 px-6 py-14 text-center">
    <p className="text-sm font-medium text-gray-600 sm:text-base">{text}</p>
  </div>
);

export default EmptyState;
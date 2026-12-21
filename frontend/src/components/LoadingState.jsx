import React from "react";

/** Skeleton rows — feels faster and calmer than a spinner. */
const LoadingState = ({ rows = 6 }) => (
  <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white" role="status" aria-label="Loading">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex items-center gap-3 px-4 py-3.5">
        <div className="h-8 w-8 animate-pulse rounded-full bg-gray-100" />
        <div className="flex-1 space-y-1.5">
          <div className="h-3 w-1/3 animate-pulse rounded bg-gray-100" />
          <div className="h-3 w-1/5 animate-pulse rounded bg-gray-100" />
        </div>
        <div className="h-5 w-16 animate-pulse rounded-full bg-gray-100" />
      </div>
    ))}
  </div>
);

export default LoadingState;

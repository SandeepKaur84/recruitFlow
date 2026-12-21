import React from "react";
import { Loader2 } from "lucide-react";

const LoadingState = ({ text = "Loading…" }) => (
  <div
    className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-gray-500"
    role="status"
    aria-live="polite"
  >
    <Loader2 className="h-7 w-7 animate-spin text-orange-500" aria-hidden="true" />
    <p className="text-sm font-medium">{text}</p>
  </div>
);

export default LoadingState;

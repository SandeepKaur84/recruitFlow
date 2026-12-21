// Shared Tailwind class strings so every page looks the same.

const base =
  "inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60";

export const btn = {
  /** Main action on a page (one per area) */
  primary: `${base} bg-orange-500 text-white shadow-sm hover:bg-orange-600 focus-visible:ring-orange-200`,
  /** Neutral action: Cancel, Refresh, View */
  secondary: `${base} border border-gray-200 bg-white text-gray-800 hover:bg-gray-50 hover:border-gray-300 focus-visible:ring-gray-200`,
  /** Positive decision: Accept, Approve, Activate */
  success: `${base} bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 focus-visible:ring-emerald-200`,
  /** Destructive / negative decision: Reject, Deactivate, Fire */
  danger: `${base} bg-rose-600 text-white shadow-sm hover:bg-rose-700 focus-visible:ring-rose-200`,
  /** Negative but low-emphasis (outline) */
  dangerOutline: `${base} border border-rose-200 bg-white text-rose-700 hover:bg-rose-50 focus-visible:ring-rose-100`,
  /** Text-only button */
  ghost: `${base} text-gray-700 hover:bg-gray-100 focus-visible:ring-gray-200`,
  /** Square icon-only button — always give it aria-label + title */
  icon: "inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gray-200",
};

/** White card surface */
export const card = "rounded-2xl border border-gray-200 bg-white shadow-sm";

/** Card that reacts on hover (for clickable / list cards) */
export const cardHover = `${card} transition hover:border-orange-200 hover:shadow-md`;

/** Small grey tag, e.g. a skill */
export const chip =
  "inline-flex items-center rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700";

/** Label + value pairs inside cards */
export const metaLabel = "text-xs font-medium text-gray-500";
export const metaValue = "text-sm font-medium text-gray-900";

/** Section heading inside a page */
export const sectionTitle = "text-lg font-semibold text-gray-900";

export const formatDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
};

export const timeAgo = (value) => {
  if (!value) return "";
  const diff = Date.now() - new Date(value).getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months > 1 ? "s" : ""} ago`;
  const years = Math.floor(months / 12);
  return `${years} year${years > 1 ? "s" : ""} ago`;
};

export const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "?";

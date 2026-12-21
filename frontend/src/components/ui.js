// Shared Tailwind class strings — minimal, clean style.
// Rule of thumb: one orange (primary) button per screen; everything else is quiet.

const base =
  "inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-sm font-medium transition active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50";

export const btn = {
  primary: `${base} bg-orange-500 text-white hover:bg-orange-600 focus-visible:ring-orange-400`,
  secondary: `${base} border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 hover:text-gray-900 focus-visible:ring-gray-300`,
  success: `${base} bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:ring-emerald-400`,
  danger: `${base} bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-400`,
  dangerOutline: `${base} border border-gray-200 bg-white text-rose-600 hover:bg-rose-50 hover:border-rose-200 focus-visible:ring-rose-300`,
  ghost: `${base} text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-gray-300`,
  icon: "inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-300",
};

/** Bordered surface, no heavy shadow. */
export const card = "rounded-xl border border-gray-200 bg-white";
export const cardHover = `${card} transition hover:border-gray-300 hover:shadow-sm`;

export const chip =
  "inline-flex items-center rounded-md bg-gray-100 px-1.5 py-0.5 text-xs font-medium text-gray-600";

export const metaLabel = "text-xs text-gray-500";
export const metaValue = "text-sm font-medium text-gray-900";
export const sectionTitle = "text-sm font-semibold text-gray-900";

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
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
};

export const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "?";

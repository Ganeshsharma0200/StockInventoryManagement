export const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
});

export function dateInput(date) {
  if (!date) return "";
  return new Date(date).toISOString().slice(0, 10);
}

export function humanDate(date) {
  if (!date) return "-";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(date));
}

export function limitLabel(limit) {
  if (limit === null || limit === undefined) return "-";
  if (limit === "Infinity" || limit === Infinity || limit === "unlimited") return "Unlimited";
  return limit;
}

export function planName(plan) {
  return `${plan?.slice(0, 1).toUpperCase()}${plan?.slice(1) || ""}`;
}

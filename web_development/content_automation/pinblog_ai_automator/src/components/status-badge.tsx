import { Badge } from "@/components/ui/badge";

export function StatusBadge({ status }: { status?: string | null }) {
  const value = status ?? "unknown";
  const normalized = value.toLowerCase();
  const variant =
    normalized.includes("complete") || normalized.includes("active") || normalized.includes("published") || normalized.includes("created")
      ? "success"
      : normalized.includes("fail") || normalized.includes("invalid")
        ? "danger"
        : normalized.includes("retry") || normalized.includes("draft") || normalized.includes("review")
          ? "warning"
          : "default";
  return <Badge variant={variant}>{value.replaceAll("_", " ")}</Badge>;
}


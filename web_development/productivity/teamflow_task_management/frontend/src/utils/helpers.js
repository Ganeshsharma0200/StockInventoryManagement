export const isPrivileged = (role) => ["admin", "manager"].includes(role);

export const canDeleteProject = (role) => role === "admin";

export const formatDate = (value) => {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
};

export const toDateInput = (value) => {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
};

export const greetingForNow = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
};

export const normalizeError = (error) =>
  error?.response?.data?.message || error?.message || "Something went wrong";

export const initials = (name = "User") =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export const cx = (...classes) => classes.filter(Boolean).join(" ");

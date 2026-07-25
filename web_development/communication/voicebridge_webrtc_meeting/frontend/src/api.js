export const API_BASE =
  import.meta.env.VITE_API_URL || window.location.origin;

export const AI_BASE =
  import.meta.env.VITE_AI_URL || `${window.location.origin}/ai`;

export function getToken() {
  return localStorage.getItem("vb-token") || "";
}

export function setSession(token, user) {
  localStorage.setItem("vb-token", token);
  localStorage.setItem("vb-user", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("vb-token");
  localStorage.removeItem("vb-user");
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = {
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Request failed.");
  }
  return data;
}

export function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("vb-user") || "null");
  } catch {
    return null;
  }
}

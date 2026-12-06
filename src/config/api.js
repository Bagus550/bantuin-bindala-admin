const STORAGE_API_KEY = "bantuin_admin_api_url";
const DEFAULT_API_BASE_URL =
  window.BANTUIN_ADMIN_API_BASE || "https://api.bindala.my.id/api";

export function getApiBaseUrl() {
  const saved = localStorage.getItem(STORAGE_API_KEY);
  return (saved || DEFAULT_API_BASE_URL).replace(/\/+$/, "");
}

export function setApiBaseUrl(url) {
  if (!url) return;
  localStorage.setItem(STORAGE_API_KEY, url.trim().replace(/\/+$/, ""));
}

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("bantuin_admin_token");
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.message || `Request gagal (${response.status})`,
    );
    error.status = response.status;
    throw error;
  }

  return data;
}

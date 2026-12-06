import { apiRequest, setApiBaseUrl } from "../config/api.js";

const TOKEN_KEY = "bantuin_admin_token";
const ADMIN_INFO_KEY = "bantuin_admin_profile";

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getAdminProfile() {
  try {
    const raw = localStorage.getItem(ADMIN_INFO_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function isAdminAuthenticated() {
  return Boolean(getAdminToken());
}

export async function loginAdmin({ username, password, apiBaseUrl }) {
  if (apiBaseUrl) {
    setApiBaseUrl(apiBaseUrl);
  }

  const result = await apiRequest("/admin/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });

  localStorage.setItem(TOKEN_KEY, result.token);
  localStorage.setItem(
    ADMIN_INFO_KEY,
    JSON.stringify(result.admin || { username }),
  );
  return result;
}

export function logoutAdmin() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ADMIN_INFO_KEY);
}

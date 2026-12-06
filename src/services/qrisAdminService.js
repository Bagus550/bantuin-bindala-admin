import { apiRequest } from "../config/api.js";

export async function fetchQrisPayments({
  status = "WAITING_VERIFICATION",
  search = "",
} = {}) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (search.trim()) params.set("search", search.trim());
  const query = params.toString() ? `?${params.toString()}` : "";
  return apiRequest(`/admin/qris-payments${query}`);
}

export async function confirmQrisPayment(orderCode, adminNote = "") {
  return apiRequest(
    `/admin/qris-payments/${encodeURIComponent(orderCode)}/confirm`,
    {
      method: "PATCH",
      body: JSON.stringify({ adminNote }),
    },
  );
}

export async function rejectQrisPayment(orderCode, reason) {
  return apiRequest(
    `/admin/qris-payments/${encodeURIComponent(orderCode)}/reject`,
    {
      method: "PATCH",
      body: JSON.stringify({ reason }),
    },
  );
}

export async function completeQrisOrder(orderCode) {
  return apiRequest(
    `/admin/qris-payments/${encodeURIComponent(orderCode)}/complete`,
    {
      method: "PATCH",
    },
  );
}

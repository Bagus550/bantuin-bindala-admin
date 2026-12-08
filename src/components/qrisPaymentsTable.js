import { getPaymentProof } from "../utils/paymentProof.js";

const STATUS_META = {
  WAITING_VERIFICATION: { label: "Perlu Verifikasi", bg: "bg-sun" },
  PENDING_PAYMENT: { label: "Menunggu Bayar", bg: "bg-paper" },
  QRIS_EXPIRED: { label: "QRIS Overtime", bg: "bg-tangerine" },
  REJECTED: { label: "Ditolak", bg: "bg-pink" },
  IN_PROGRESS: { label: "Terkonfirmasi", bg: "bg-mint" },
  COMPLETED: { label: "Selesai", bg: "bg-sky" },
  CANCELLED: { label: "Dibatalkan", bg: "bg-paper" },
};

function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function formatDateTime(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function renderQrisPaymentsTable(
  container,
  { orders = [], loading = false, onInspect },
) {
  if (!container) return;

  if (loading) {
    container.innerHTML = `
      <div class="py-12 text-center font-mono text-sm text-neutral-600">
        Memuat data pembayaran QRIS...
      </div>
    `;
    return;
  }

  if (!orders.length) {
    container.innerHTML = `
      <div class="py-12 text-center bg-cream nb-border p-6">
        <p class="font-display font-bold text-base">Tidak ada transaksi QRIS pada filter ini.</p>
        <p class="text-xs text-neutral-600 mt-1">Coba ganti tab status atau kata kunci pencarian.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="overflow-x-auto nb-border">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-ink text-cream font-mono text-xs uppercase">
            <th class="py-3 px-3.5">Kode Order</th>
            <th class="py-3 px-3.5">Klien</th>
            <th class="py-3 px-3.5">Layanan / Paket</th>
            <th class="py-3 px-3.5">Nominal QRIS</th>
            <th class="py-3 px-3.5">Status</th>
            <th class="py-3 px-3.5">Alasan Pembatalan</th>
            <th class="py-3 px-3.5">Konfirmasi User</th>
            <th class="py-3 px-3.5 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y-[2px] divide-ink text-xs sm:text-sm bg-white">
          ${orders
            .map((order) => {
              const meta = STATUS_META[order.status] || {
                label: order.status,
                bg: "bg-white",
              };
              const isActionable = [
                "WAITING_VERIFICATION",
                "PENDING_PAYMENT",
                "QRIS_EXPIRED",
              ].includes(order.status);

              return `
                <tr class="hover:bg-cream/80 transition-colors">
                  <td class="py-3 px-3.5 font-mono font-bold whitespace-nowrap">
                    ${escapeHtml(order.order_code)}
                    <div class="text-[11px] font-normal text-neutral-500">
                      ${formatDateTime(order.created_at)}
                    </div>
                  </td>
                  <td class="py-3 px-3.5">
                    <div class="font-bold">${escapeHtml(order.user_name || "-")}</div>
                    <div class="text-xs text-neutral-600">${escapeHtml(order.user_email || "-")}</div>
                  </td>
                  <td class="py-3 px-3.5">
                    <div class="font-semibold">${escapeHtml(order.service_name)}</div>
                    <div class="text-xs text-neutral-600">${escapeHtml(order.package_name || "Custom / Suka-Suka")}</div>
                  </td>
                  <td class="py-3 px-3.5 font-mono font-bold whitespace-nowrap">
                    ${formatRupiah(order.amount)}
                  </td>
                  <td class="py-3 px-3.5 whitespace-nowrap">
                    <span class="${meta.bg} nb-border px-2.5 py-1 text-[11px] font-mono font-bold inline-block">
                      ${meta.label}
                    </span>
                  </td>
                  <td class="py-3 px-3.5 text-xs text-neutral-700">
                    ${
                      order.status === "CANCELLED"
                        ? `<span class="block max-w-xs whitespace-normal break-words">${escapeHtml(order.cancellation_reason || "Alasan tidak tersedia.")}</span>`
                        : "-"
                    }
                  </td>
                  <td class="py-3 px-3.5 text-xs text-neutral-700 whitespace-nowrap">
                    <div>${formatDateTime(order.payment_confirmed_at)}</div>
                    ${
                      getPaymentProof(order)
                        ? `<span class="mt-1 inline-block bg-mint nb-border px-1.5 py-0.5 font-mono text-[10px] font-bold">✓ Ada Bukti Bayar</span>`
                        : `<span class="mt-1 inline-block bg-paper nb-border px-1.5 py-0.5 font-mono text-[10px] text-neutral-600">Belum Upload</span>`
                    }
                  </td>
                  <td class="py-3 px-3.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      data-order-code="${escapeHtml(order.order_code)}"
                      class="inspect-order-btn ${isActionable ? "bg-mint hover:bg-sun" : "bg-white hover:bg-cream"} nb-btn px-3 py-1.5 font-mono text-xs font-bold"
                    >
                      ${isActionable ? "Verifikasi" : "Detail"}
                    </button>
                  </td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;

  container.querySelectorAll(".inspect-order-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const code = btn.getAttribute("data-order-code");
      const selected = orders.find((o) => o.order_code === code);
      if (selected && onInspect) onInspect(selected);
    });
  });
}

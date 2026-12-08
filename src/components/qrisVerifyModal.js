import { getPaymentProof } from "../utils/paymentProof.js";

function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function formatDateTime(value) {
  if (!value) return "Belum ada";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
    timeStyle: "medium",
  }).format(new Date(value));
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function openQrisVerifyModal(
  root,
  { order, onConfirm, onReject, onComplete },
) {
  if (!root || !order) return;

  const canVerify = [
    "WAITING_VERIFICATION",
    "PENDING_PAYMENT",
    "QRIS_EXPIRED",
  ].includes(order.status);
  const canComplete = order.status === "IN_PROGRESS";
  const paymentProof = getPaymentProof(order);

  root.innerHTML = `
    <div id="qris-modal-backdrop" class="fixed inset-0 z-40 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
      <div class="bg-white nb-card-thick nb-border-thick nb-shadow-lg w-full max-w-xl p-5 sm:p-7 nb-pop-in my-auto">
        <div class="flex items-start justify-between gap-4 border-b-[3px] border-ink pb-4">
          <div>
            <span class="inline-block bg-sun nb-border px-2.5 py-0.5 font-mono text-xs font-bold mb-1">
              ${escapeHtml(order.order_code)}
            </span>
            <h3 class="text-xl font-bold">Detail Verifikasi Pembayaran QRIS</h3>
          </div>
          <button id="close-verify-modal-btn" type="button" class="bg-cream hover:bg-pink nb-btn px-3 py-1 font-mono font-bold text-sm">
            ✕
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 my-5 text-xs sm:text-sm">
          <div class="bg-cream nb-border p-3">
            <p class="font-mono text-[11px] uppercase text-neutral-500 font-bold">Nominal Tagihan QRIS</p>
            <p class="font-display text-xl font-bold text-ink mt-0.5">${formatRupiah(order.amount)}</p>
          </div>

          <div class="bg-cream nb-border p-3">
            <p class="font-mono text-[11px] uppercase text-neutral-500 font-bold">Status Saat Ini</p>
            <p class="font-mono text-sm font-bold mt-1">${escapeHtml(order.status)}</p>
          </div>

          <div class="bg-white nb-border p-3">
            <p class="font-mono text-[11px] uppercase text-neutral-500 font-bold">Pemesan</p>
            <p class="font-bold mt-0.5">${escapeHtml(order.user_name || "-")}</p>
            <p class="text-xs text-neutral-600">${escapeHtml(order.user_email || "-")}</p>
          </div>

          <div class="bg-white nb-border p-3">
            <p class="font-mono text-[11px] uppercase text-neutral-500 font-bold">Layanan & Paket</p>
            <p class="font-bold mt-0.5">${escapeHtml(order.service_name)}</p>
            <p class="text-xs text-neutral-600">${escapeHtml(order.package_name || "Custom / Suka-Suka")}</p>
          </div>

          <div class="bg-white nb-border p-3 sm:col-span-2">
            <p class="font-mono text-[11px] uppercase text-neutral-500 font-bold">Waktu Konfirmasi Bayar User</p>
            <p class="font-medium mt-0.5">${formatDateTime(order.payment_confirmed_at)}</p>
          </div>

          <div class="bg-white nb-border p-3 sm:col-span-2">
            <p class="font-mono text-[11px] uppercase text-neutral-500 font-bold">Catatan Order / Brief</p>
            <p class="text-xs sm:text-sm text-neutral-800 mt-1 whitespace-pre-line">${escapeHtml(order.notes || "Tidak ada catatan tambahan.")}</p>
          </div>

          <div class="bg-cream nb-border p-3 sm:col-span-2">
            <div class="flex items-center justify-between gap-2 mb-2">
              <p class="font-mono text-[11px] uppercase text-neutral-500 font-bold">Bukti Pembayaran User</p>
              ${
                paymentProof
                  ? `<button id="open-proof-full-btn" type="button" class="nb-btn bg-white px-2.5 py-1 font-mono text-[11px] font-bold">Buka Penuh ↗</button>`
                  : ""
              }
            </div>
            ${
              paymentProof
                ? `<div class="bg-white nb-border p-2">
                     <img src="${escapeHtml(paymentProof)}" alt="Bukti bayar ${escapeHtml(order.order_code)}" class="max-h-64 w-full object-contain mx-auto" />
                   </div>
                   <p class="text-[11px] font-mono text-neutral-600 mt-1.5">Diunggah: ${formatDateTime(order.payment_proof_uploaded_at)}</p>`
                : `<p class="text-xs font-semibold text-neutral-600">User belum mengunggah gambar bukti pembayaran.</p>`
            }
          </div>

          ${
            order.rejection_reason
              ? `<div class="bg-pink/40 nb-border p-3 sm:col-span-2">
                   <p class="font-mono text-[11px] uppercase text-ink font-bold">Alasan Penolakan Terakhir</p>
                   <p class="text-xs sm:text-sm font-semibold text-ink mt-1">${escapeHtml(order.rejection_reason)}</p>
                 </div>`
              : ""
          }
          ${
            order.cancellation_reason || order.status === "CANCELLED"
              ? `<div class="bg-paper nb-border p-3 sm:col-span-2">
                   <p class="font-mono text-[11px] uppercase text-ink font-bold">Alasan Pembatalan User</p>
                   <p class="text-xs sm:text-sm font-semibold text-ink mt-1">${escapeHtml(order.cancellation_reason || "Alasan tidak tersedia.")}</p>
                   ${
                     order.cancelled_at
                       ? `<p class="text-[11px] font-mono text-neutral-600 mt-1">Dibatalkan: ${formatDateTime(order.cancelled_at)}</p>`
                       : ""
                   }
                 </div>`
              : ""
          }
        </div>

        ${
          canVerify
            ? `
          <div class="space-y-3 border-t-[3px] border-ink pt-4">
            <div>
              <label for="admin-verify-note" class="block font-mono text-xs font-bold uppercase mb-1">
                Catatan Verifikasi / Alasan Penolakan (Wajib jika menolak)
              </label>
              <input
                id="admin-verify-note"
                type="text"
                placeholder="Contoh: Mutasi QRIS masuk Rp150.000 pukul 09:15 / Dana belum masuk"
                class="w-full px-3 py-2 text-xs sm:text-sm nb-input"
              />
            </div>

            <div class="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                id="approve-qris-btn"
                type="button"
                class="flex-1 bg-mint hover:bg-sun text-ink font-display font-bold py-2.5 px-4 nb-btn text-sm"
              >
                ✓ Konfirmasi Pembayaran QRIS
              </button>
              <button
                id="reject-qris-btn"
                type="button"
                class="bg-pink hover:bg-tangerine text-ink font-display font-bold py-2.5 px-4 nb-btn text-sm"
              >
                ✕ Tolak Pembayaran
              </button>
            </div>
          </div>
        `
            : canComplete
              ? `
          <div class="border-t-[3px] border-ink pt-4 flex justify-end">
            <button
              id="complete-order-btn"
              type="button"
              class="bg-sky hover:bg-mint text-ink font-display font-bold py-2.5 px-4 nb-btn text-sm"
            >
              ★ Tandai Proyek Selesai (COMPLETED)
            </button>
          </div>
        `
              : ""
        }
      </div>
    </div>
  `;

  const close = () => {
    root.innerHTML = "";
  };

  root
    .querySelector("#close-verify-modal-btn")
    ?.addEventListener("click", close);
  root.querySelector("#open-proof-full-btn")?.addEventListener("click", () => {
    if (!paymentProof) return;
    const win = window.open("", "_blank", "noopener,noreferrer");
    if (win) {
      win.document.write(
        `<title>Bukti Bayar ${escapeHtml(order.order_code)}</title><body style="margin:0;background:#121212;display:flex;align-items:center;justify-content:center;min-height:100vh;"><img src="${escapeHtml(paymentProof)}" style="max-width:100%;max-height:100vh;object-fit:contain;" /></body>`,
      );
      win.document.close();
    }
  });
  root.querySelector("#qris-modal-backdrop")?.addEventListener("click", (e) => {
    if (e.target.id === "qris-modal-backdrop") close();
  });

  root
    .querySelector("#approve-qris-btn")
    ?.addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      const note = root.querySelector("#admin-verify-note")?.value || "";
      btn.disabled = true;
      btn.textContent = "Memproses...";
      try {
        await onConfirm(order.order_code, note);
        close();
      } finally {
        btn.disabled = false;
      }
    });

  root
    .querySelector("#reject-qris-btn")
    ?.addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      const reason = (
        root.querySelector("#admin-verify-note")?.value || ""
      ).trim();
      if (!reason) {
        root.querySelector("#admin-verify-note")?.focus();
        alert("Isi alasan penolakan terlebih dahulu pada kolom catatan.");
        return;
      }
      btn.disabled = true;
      btn.textContent = "Menolak...";
      try {
        await onReject(order.order_code, reason);
        close();
      } finally {
        btn.disabled = false;
      }
    });

  root
    .querySelector("#complete-order-btn")
    ?.addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.textContent = "Menyelesaikan...";
      try {
        await onComplete(order.order_code);
        close();
      } finally {
        btn.disabled = false;
      }
    });
}

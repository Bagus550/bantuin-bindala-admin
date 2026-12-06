function formatRupiah(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

export function renderQrisSummaryCards(container, summary = {}) {
  if (!container) return;

  const cards = [
    {
      label: "Perlu Verifikasi QRIS",
      value: summary.waitingVerification ?? 0,
      hint: "User klik sudah bayar",
      bg: "bg-sun",
    },
    {
      label: "Menunggu Pembayaran",
      value: summary.pendingPayment ?? 0,
      hint: "Belum konfirmasi / expired",
      bg: "bg-white",
    },
    {
      label: "Terkonfirmasi / Aktif",
      value: summary.confirmed ?? 0,
      hint: "In progress & selesai",
      bg: "bg-mint",
    },
    {
      label: "Total Nominal QRIS Masuk",
      value: formatRupiah(summary.confirmedAmount ?? 0),
      hint: `${summary.cancelled ?? 0} order ditolak/batal`,
      bg: "bg-sky",
    },
  ];

  container.innerHTML = `
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      ${cards
        .map(
          (c) => `
        <article class="${c.bg} nb-card p-4 sm:p-5">
          <p class="font-mono text-[11px] font-bold uppercase text-neutral-700">${c.label}</p>
          <p class="font-display text-2xl sm:text-3xl font-bold mt-1.5 tracking-tight">${c.value}</p>
          <p class="text-xs text-neutral-700 mt-1">${c.hint}</p>
        </article>
      `,
        )
        .join("")}
    </div>
  `;
}

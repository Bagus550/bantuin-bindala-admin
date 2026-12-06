export function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const bgMap = {
    success: "bg-mint",
    error: "bg-pink",
    warning: "bg-sun",
    info: "bg-white",
  };

  const el = document.createElement("div");
  el.className = `${bgMap[type] || "bg-white"} nb-card p-3.5 text-xs sm:text-sm font-medium pointer-events-auto nb-pop-in flex items-start justify-between gap-3`;
  el.innerHTML = `
    <span class="leading-snug">${escapeHtml(message)}</span>
    <button type="button" class="font-mono font-bold text-xs px-1.5 py-0.5 hover:bg-black/10">✕</button>
  `;

  el.querySelector("button").addEventListener("click", () => el.remove());
  container.appendChild(el);

  setTimeout(() => {
    if (el.isConnected) el.remove();
  }, 4200);
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

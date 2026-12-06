import { getApiBaseUrl } from "../config/api.js";
import { getAdminProfile } from "../services/adminAuthService.js";

export function renderAdminNavbar(container, { onLogout }) {
  if (!container) return;
  const admin = getAdminProfile();

  container.innerHTML = `
    <div class="bg-white border-b-[3px] border-ink sticky top-0 z-30">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <span class="bg-sun nb-border px-2.5 py-1 font-display font-bold text-sm sm:text-base">
            BantuIn.
          </span>
          <span class="font-mono text-xs font-bold uppercase bg-lavender nb-border px-2 py-0.5">
            ADMIN QRIS
          </span>
        </div>

        <div class="flex items-center gap-3">
          <span class="hidden md:inline-block font-mono text-[11px] text-neutral-600 bg-cream nb-border px-2.5 py-1">
            API: ${getApiBaseUrl()}
          </span>
          <span class="hidden sm:inline-block font-mono text-xs font-bold">
            ${admin?.username || "Admin"}
          </span>
          <button
            id="admin-logout-btn"
            type="button"
            class="bg-pink hover:bg-tangerine text-ink font-mono text-xs font-bold px-3.5 py-2 nb-btn"
          >
            Keluar
          </button>
        </div>
      </div>
    </div>
  `;

  container
    .querySelector("#admin-logout-btn")
    ?.addEventListener("click", onLogout);
}

import { getApiBaseUrl } from "./config/api.js";
import {
  isAdminAuthenticated,
  loginAdmin,
  logoutAdmin,
} from "./services/adminAuthService.js";
import {
  fetchQrisPayments,
  confirmQrisPayment,
  rejectQrisPayment,
  completeQrisOrder,
} from "./services/qrisAdminService.js";
import { renderAdminNavbar } from "./components/navbar.js";
import { renderQrisSummaryCards } from "./components/qrisSummaryCards.js";
import { renderQrisPaymentsTable } from "./components/qrisPaymentsTable.js";
import { openQrisVerifyModal } from "./components/qrisVerifyModal.js";
import { showToast } from "./components/toast.js";

const state = {
  statusFilter: "WAITING_VERIFICATION",
  searchQuery: "",
  orders: [],
  summary: {},
};

const loginView = document.getElementById("login-view");
const dashboardView = document.getElementById("dashboard-view");
const navbarEl = document.getElementById("admin-navbar");
const summaryEl = document.getElementById("qris-summary-cards");
const tableEl = document.getElementById("qris-payments-table");
const modalRoot = document.getElementById("qris-verify-modal-root");

function syncView() {
  if (isAdminAuthenticated()) {
    loginView?.classList.add("hidden");
    dashboardView?.classList.remove("hidden");
    renderAdminNavbar(navbarEl, {
      onLogout: () => {
        logoutAdmin();
        showToast("Berhasil keluar dari sesi admin.", "info");
        syncView();
      },
    });
    loadPayments();
  } else {
    dashboardView?.classList.add("hidden");
    loginView?.classList.remove("hidden");
    const apiInput = document.getElementById("api-base-url-input");
    if (apiInput) apiInput.value = getApiBaseUrl();
  }
}

function updateActiveFilterTab() {
  document.querySelectorAll(".filter-tab").forEach((btn) => {
    const isActive = btn.getAttribute("data-status") === state.statusFilter;
    btn.classList.toggle("bg-sun", isActive);
    btn.classList.toggle("bg-white", !isActive);
  });
}

async function loadPayments() {
  updateActiveFilterTab();
  renderQrisPaymentsTable(tableEl, { loading: true });

  try {
    const data = await fetchQrisPayments({
      status: state.statusFilter,
      search: state.searchQuery,
    });
    state.orders = data.orders || [];
    state.summary = data.summary || {};

    renderQrisSummaryCards(summaryEl, state.summary);
    renderQrisPaymentsTable(tableEl, {
      orders: state.orders,
      loading: false,
      onInspect: (order) => {
        openQrisVerifyModal(modalRoot, {
          order,
          onConfirm: async (orderCode, adminNote) => {
            await confirmQrisPayment(orderCode, adminNote);
            showToast(`Pembayaran QRIS ${orderCode} berhasil dikonfirmasi!`, "success");
            await loadPayments();
          },
          onReject: async (orderCode, reason) => {
            await rejectQrisPayment(orderCode, reason);
            showToast(`Pembayaran ${orderCode} ditolak.`, "warning");
            await loadPayments();
          },
          onComplete: async (orderCode) => {
            await completeQrisOrder(orderCode);
            showToast(`Order ${orderCode} ditandai selesai.`, "success");
            await loadPayments();
          },
        });
      },
    });
  } catch (error) {
    if (error.status === 401 || error.status === 403) {
      logoutAdmin();
      showToast("Sesi admin habis. Silakan login kembali.", "error");
      syncView();
      return;
    }
    renderQrisPaymentsTable(tableEl, { orders: [], loading: false });
    showToast(error.message || "Gagal memuat transaksi QRIS.", "error");
  }
}

// Login Handler
document.getElementById("admin-login-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const submitBtn = document.getElementById("login-submit-btn");
  const username = document.getElementById("admin-username")?.value || "";
  const password = document.getElementById("admin-password")?.value || "";
  const apiBaseUrl = document.getElementById("api-base-url-input")?.value || "";

  submitBtn.disabled = true;
  submitBtn.textContent = "Memverifikasi...";

  try {
    await loginAdmin({ username, password, apiBaseUrl });
    showToast("Login admin berhasil!", "success");
    syncView();
  } catch (error) {
    showToast(error.message || "Login admin gagal.", "error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Masuk ke Panel QRIS →";
  }
});

// Filter Tabs
document.querySelectorAll(".filter-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.statusFilter = btn.getAttribute("data-status") || "WAITING_VERIFICATION";
    loadPayments();
  });
});

// Search Debounce
let searchTimer = null;
document.getElementById("search-order-input")?.addEventListener("input", (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.searchQuery = e.target.value || "";
    loadPayments();
  }, 280);
});

// Refresh Button
document.getElementById("refresh-payments-btn")?.addEventListener("click", () => {
  loadPayments();
});

// Boot
syncView();

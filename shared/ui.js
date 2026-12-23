/**
 * ============================================================================
 *  DIVINE PUBLIC SCHOOL, BALRAMPUR — SHARED UI HELPERS
 * ============================================================================
 */

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatCurrency(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(num);
}

export function formatDate(dateStr) {
  if (!dateStr) return "—";
  try {
    const d = dateStr?.toDate ? dateStr.toDate() : new Date(dateStr);
    if (Number.isNaN(d.getTime())) return String(dateStr);
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  } catch {
    return String(dateStr);
  }
}

export function getInitials(name) {
  return String(name || "DP")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");
}

let toastContainer = null;

export function showToast(message, type = "info", duration = 3800) {
  if (!toastContainer) {
    toastContainer = document.createElement("div");
    toastContainer.className = "dps-toast-stack";
    toastContainer.setAttribute("aria-live", "polite");
    document.body.appendChild(toastContainer);
  }
  const toast = document.createElement("div");
  toast.className = `dps-toast dps-toast-${type}`;
  const icon =
    type === "success" ? "✓" :
    type === "error" ? "!" :
    type === "warning" ? "▲" : "i";
  toast.innerHTML = `<span class="dps-toast-icon">${icon}</span><span>${escapeHtml(message)}</span>`;
  toastContainer.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("is-visible"));
  window.setTimeout(() => {
    toast.classList.remove("is-visible");
    window.setTimeout(() => toast.remove(), 300);
  }, duration);
}

export function openModal(title, bodyHtml, { wide = false } = {}) {
  closeModal();
  const backdrop = document.createElement("div");
  backdrop.className = "dps-modal-backdrop";
  backdrop.id = "dpsActiveModal";
  backdrop.innerHTML = `
    <div class="dps-modal ${wide ? "dps-modal-wide" : ""}" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
      <div class="dps-modal-head">
        <h3>${escapeHtml(title)}</h3>
        <button type="button" class="dps-icon-btn" data-close-modal aria-label="Close modal">✕</button>
      </div>
      <div class="dps-modal-body">${bodyHtml}</div>
    </div>
  `;
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop || e.target.closest("[data-close-modal]")) closeModal();
  });
  document.addEventListener("keydown", escCloseHandler);
  document.body.appendChild(backdrop);
  document.body.style.overflow = "hidden";
  requestAnimationFrame(() => backdrop.classList.add("is-visible"));
  return backdrop;
}

function escCloseHandler(e) {
  if (e.key === "Escape") closeModal();
}

export function closeModal() {
  const existing = document.getElementById("dpsActiveModal");
  if (existing) {
    existing.remove();
    document.body.style.overflow = "";
    document.removeEventListener("keydown", escCloseHandler);
  }
}

export function initScrollReveals() {
  const nodes = document.querySelectorAll(".reveal");
  if (!nodes.length) return;
  if (!("IntersectionObserver" in window)) {
    nodes.forEach((n) => n.classList.add("is-visible"));
    return;
  }
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  nodes.forEach((n) => obs.observe(n));
}

export function initMobileNav() {
  const toggle = document.querySelector("[data-nav-toggle]");
  const menu = document.querySelector("[data-nav-menu]");
  if (!toggle || !menu) return;
  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  menu.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

export function initStickyHeader() {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 36);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

export function computeGrade(percentage) {
  const p = Number(percentage || 0);
  if (p >= 91) return { grade: "A1", label: "Outstanding", color: "#34B87E" };
  if (p >= 81) return { grade: "A2", label: "Excellent", color: "#2BB3A3" };
  if (p >= 71) return { grade: "B1", label: "Very Good", color: "#4D8DF5" };
  if (p >= 61) return { grade: "B2", label: "Good", color: "#D9A84E" };
  if (p >= 51) return { grade: "C1", label: "Fair", color: "#E5984E" };
  if (p >= 33) return { grade: "C2", label: "Pass", color: "#B88A5A" };
  return { grade: "E", label: "Needs Support", color: "#E05A5A" };
}

export function buildBadge(text, variant = "gold") {
  return `<span class="badge badge-${escapeHtml(variant)}">${escapeHtml(text)}</span>`;
}

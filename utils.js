/* ============================================================
   IRONFLOW — UI Utilities
   Icons, toasts, modal engine, form helpers
   ============================================================ */

const ICON = {
  home: `<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/>`,
  users: `<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16.5 5.5A3.5 3.5 0 0 1 18 12.2"/><path d="M15.5 20a5 5 0 0 1 6-4.9"/>`,
  calPlus: `<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18"/><path d="M8 3v4M16 3v4"/><path d="M12 14v5M9.5 16.5h5"/>`,
  calRep: `<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18"/><path d="M8 3v4M16 3v4"/><path d="M8 15h2M14 15h2M8 18h2M14 18h2"/>`,
  bag: `<path d="M6 8h12l1.2 12.2A2 2 0 0 1 17.2 22H6.8a2 2 0 0 1-2-1.8L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>`,
  dumbbell: `<path d="M6.5 6.5 4 4M17.5 17.5 20 20"/><rect x="2" y="9" width="4" height="6" rx="1"/><rect x="18" y="9" width="4" height="6" rx="1"/><path d="M6 11h2M16 11h2"/><rect x="8" y="7" width="8" height="10" rx="2"/>`,
  chat: `<path d="M21 12a8 8 0 1 1-3.4-6.5"/><path d="M21 4v6h-6"/>`,
  chat2: `<path d="M4 4h16v12H8l-4 4V4Z"/>`,
  bell: `<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>`,
  settings: `<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.6V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.6 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.5 1Z"/>`,
  logout: `<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>`,
  plus: `<path d="M12 5v14M5 12h14"/>`,
  edit: `<path d="M12 20h9"/><path d="m16.5 3.5 4 4L8 20l-4.5 1L4.5 16.5 16.5 3.5Z"/>`,
  trash: `<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M10 11v6M14 11v6"/>`,
  check: `<path d="M20 6 9 17l-5-5"/>`,
  x: `<path d="M18 6 6 18M6 6l12 12"/>`,
  search: `<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>`,
  cash: `<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 10v0M18 14v0"/>`,
  extend: `<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/>`,
  msgSend: `<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7Z"/>`,
  cart: `<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>`,
  upload: `<path d="M12 16V4M6 10l6-6 6 6"/><path d="M4 20h16"/>`,
  download: `<path d="M12 4v12M6 12l6 6 6-6"/><path d="M4 20h16"/>`,
  refresh: `<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>`,
  store: `<path d="M3 9 4 4h16l1 5"/><path d="M4 9v11h16V9"/><path d="M9 20v-6h6v6"/><path d="M3 9h18"/>`,
  flag: `<path d="M5 3v18"/><path d="M5 4h11l-2 4 2 4H5"/>`,
  hourglass: `<path d="M6 3h12M6 21h12"/><path d="M7 3c0 5 5 5 5 9s-5 4-5 9M17 3c0 5-5 5-5 9s5 4 5 9"/>`,
  bolt: `<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/>`,
  image: `<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>`,
  star: `<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8 5.8 21l1.2-6.9-5-4.9 6.9-1L12 2Z"/>`,
  target: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>`,
  clock: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>`,
  info: `<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/>`,
  moon: `<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>`,
};
function icon(name, cls = '') {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[name] || ''}</svg>`;
}

/* ---------- toast ---------- */
function toast(message, type = 'info') {
  const stack = document.getElementById('toast-stack');
  const el = document.createElement('div');
  el.className = `glass toast ${type}`;
  const ic = type === 'success' ? 'check' : type === 'error' ? 'x' : 'info';
  el.innerHTML = `${icon(ic)}<span>${message}</span>`;
  stack.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity .3s ease, transform .3s ease';
    el.style.opacity = '0'; el.style.transform = 'translateX(24px)';
    setTimeout(() => el.remove(), 300);
  }, 3200);
}

/* ---------- background music ---------- */
const AudioManager = {
  audio: null,
  active: false,

  init() {
    if (this.audio) return;
    this.audio = new Audio('1.mp3');
    this.audio.loop = true;
    this.audio.volume = 0.25;
    this.audio.preload = 'auto';
  },

  async ensureStarted() {
    this.init();
    if (!this.audio) return;
    try {
      if (this.audio.paused) await this.audio.play();
      this.active = true;
    } catch (e) {
      console.warn('Audio play blocked', e);
      this.active = false;
    }
  },

  start() {
    if (this.active || !DB?.settings?.musicEnabled || !DB.session?.role) return;
    this.ensureStarted();
  },

  stop() {
    if (!this.audio) return;
    this.audio.pause();
    this.audio.currentTime = 0;
    this.active = false;
  },

  setEnabled(enabled) {
    DB.settings.musicEnabled = enabled;
    saveDB();
    if (enabled) this.start(); else this.stop();
  },

  apply() {
    if (DB?.settings?.musicEnabled && DB.session?.role) this.start(); else this.stop();
  },
};

/* ---------- modal engine ---------- */
const UI = {
  openModal(html, opts = {}) {
    const backdrop = document.getElementById('modalBackdrop');
    const box = document.getElementById('modalBox');
    box.className = `glass glass-strong modal ${opts.large ? 'modal-lg' : ''}`;
    box.innerHTML = html;
    backdrop.classList.add('show');
    document.body.style.overflow = 'hidden';
  },
  closeModal() {
    const backdrop = document.getElementById('modalBackdrop');
    backdrop.classList.remove('show');
    document.body.style.overflow = '';
    setTimeout(() => { document.getElementById('modalBox').innerHTML = ''; }, 200);
  },
  confirm(title, message, onConfirm, confirmLabel = 'Delete', danger = true) {
    this.openModal(`
      <div class="modal-head"><div class="modal-title">${title}</div></div>
      <p class="confirm-text">${message}</p>
      <div class="modal-foot">
        <button class="btn" onclick="UI.closeModal()">Cancel</button>
        <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" id="confirmBtn">${confirmLabel}</button>
      </div>`);
    document.getElementById('confirmBtn').onclick = () => { onConfirm(); UI.closeModal(); };
  },
};

/* ---------- form validation ---------- */
function validateForm(formEl) {
  let ok = true;
  formEl.querySelectorAll('[data-required]').forEach(input => {
    const field = input.closest('.field');
    const val = input.value.trim();
    if (!val) { field.classList.add('has-error'); ok = false; }
    else field.classList.remove('has-error');
  });
  return ok;
}

/* ---------- animated counter ---------- */
function animateCount(el, target, duration = 700) {
  const start = 0;
  const t0 = performance.now();
  function frame(t) {
    const p = Math.min(1, (t - t0) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(start + (target - start) * eased);
    if (p < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ---------- misc UI helpers ---------- */
function statusBadge(status) {
  const m = STATUS_META[status];
  return `<span class="badge ${status}">${m.label}</span>`;
}
function avatarHTML(name, photo, size = 34) {
  if (photo) return `<div class="avatar" style="width:${size}px;height:${size}px;"><img src="${photo}" alt=""></div>`;
  return `<div class="avatar" style="width:${size}px;height:${size}px;">${initials(name)}</div>`;
}
function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function fileToDataURL(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}

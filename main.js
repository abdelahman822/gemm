/* ============================================================
   IRONFLOW — App Shell & Router
   ============================================================ */

const Gate = {
  role: 'admin',
  setRole(role) {
    this.role = role;
    document.getElementById('roleAdminBtn').classList.toggle('active', role === 'admin');
    document.getElementById('roleMemberBtn').classList.toggle('active', role === 'member');
    document.getElementById('gateAdminForm').style.display = role === 'admin' ? 'block' : 'none';
    document.getElementById('gateMemberForm').style.display = role === 'member' ? 'block' : 'none';
    if (role === 'member') this.populateMembers();
  },
  populateMembers() {
    const sel = document.getElementById('memberSelect');
    sel.innerHTML = DB.members.map(m => `<option value="${m.id}">${escapeHtml(m.name)}</option>`).join('');
  },
  loginAdmin() {
    const val = document.getElementById('adminCode').value.trim();
    const err = document.getElementById('adminCodeErr');
    if (val === DB.settings.accessCode) {
      err.style.display = 'none';
      DB.session = { role: 'admin', memberId: null }; saveDB();
      App.start();
    } else { err.style.display = 'block'; }
  },
  loginMember() {
    if (!DB.settings.allowEntry) { toast('Member portal access is currently disabled', 'error'); return; }
    const val = document.getElementById('memberCode').value.trim();
    const err = document.getElementById('memberCodeErr');
    const memberId = document.getElementById('memberSelect').value;
    const member = DB.members.find(m => m.id === memberId);
    if (!member) { err.style.display = 'block'; err.textContent = 'Select a valid member profile'; return; }
    if (val === member.code) {
      err.style.display = 'none';
      DB.session = { role: 'member', memberId }; saveDB();
      App.start();
    } else { err.style.display = 'block'; err.textContent = 'Incorrect code. Try again.'; }
  },
};

const Router = {
  current: 'home',
  go(page, filter) {
    this.current = page;
    const isAdmin = DB.session.role === 'admin';
    const meta = (isAdmin ? Admin.pages : Portal.pages)[page];
    document.getElementById('pageTitle').textContent = meta ? meta.title : '';
    document.getElementById('pageSub').textContent = meta ? meta.sub : '';
    App.setActiveNav(page);
    document.getElementById('content').scrollTop = 0;
    window.scrollTo(0, 0);
    if (isAdmin) Admin.render(page, filter); else Portal.render(page);
    // post-render wiring for pages with forms
    if (isAdmin && page === 'members' && filter) Admin.memberFilter = filter;
    if (isAdmin && page === 'daily') Admin.wireDaily();
    if (isAdmin && page === 'monthly') Admin.wireMonthly();
  },
};
// allow Admin.render(page, filter) signature for members preset
const _origAdminRender = Admin.render.bind(Admin);
Admin.render = function (page, filter) {
  if (page === 'members' && filter) this.memberFilter = filter;
  _origAdminRender(page);
};

const App = {
  ADMIN_NAV: ['home', 'members', 'daily', 'monthly', 'store', 'training', 'chat', 'notifications', 'settings'],
  MEMBER_NAV: ['home', 'subscription', 'workouts', 'store', 'chat', 'notifications', 'profile'],
  ADMIN_BOTTOM: ['home', 'members', 'store', 'chat', 'settings'],
  MEMBER_BOTTOM: ['home', 'workouts', 'store', 'chat', 'profile'],

  start() {
    document.getElementById('gate').style.display = 'none';
    document.getElementById('app').classList.add('ready');
    this.applyTheme();
    this.buildNav();
    this.renderShellIdentity();
    this.refreshBadges();
    AudioManager.apply();
    Router.go('home');
  },

  applyTheme() {
    document.body.dataset.bg = DB.settings.theme.bg;
    document.body.dataset.mode = DB.settings.theme.mode;
    const mode = DB.settings.theme.backgroundMode || 'color';
    const bgVal = DB.settings.theme.backgroundImage || DB.settings.theme.bg || 'nebula';
    const preset = BACKGROUND_PRESETS.find(p => p.id === bgVal);
    // clear any inline bg
    document.body.style.backgroundImage = '';
    document.body.style.backgroundSize = '';
    document.body.style.backgroundPosition = '';
    document.body.style.backgroundAttachment = '';

    if (mode === 'image') {
      // if user uploaded a data URL or saved an external URL, use it directly
      if (typeof bgVal === 'string' && (bgVal.startsWith('data:') || bgVal.startsWith('http') || bgVal.startsWith('/'))) {
        const src = bgVal;
        document.body.style.backgroundImage = `linear-gradient(120deg, rgba(5,7,13,0.72), rgba(5,7,13,0.4)), url('${src}')`;
        document.body.style.backgroundSize = 'cover';
        document.body.style.backgroundPosition = 'center';
        document.body.style.backgroundAttachment = 'fixed';
        return;
      }
      // otherwise fall back to preset image
      if (preset && preset.type === 'image' && preset.src) {
        const src = preset.src;
        document.body.style.backgroundImage = `linear-gradient(120deg, rgba(5,7,13,0.72), rgba(5,7,13,0.4)), url('${src}')`;
        document.body.style.backgroundSize = 'cover';
        document.body.style.backgroundPosition = 'center';
        document.body.style.backgroundAttachment = 'fixed';
        return;
      }
      // no image available, clear and rely on color/bg tokens
      return;
    }
    // color mode: no inline image — CSS body[data-bg] rules handle visuals
  },
  toggleMode() {
    const mode = document.body.dataset.mode === 'light' ? 'dark' : 'light';
    document.body.dataset.mode = mode;
    DB.settings.theme.mode = mode; saveDB();
  },

  buildNav() {
    const isAdmin = DB.session.role === 'admin';
    const pages = isAdmin ? Admin.pages : Portal.pages;
    const navKeys = isAdmin ? this.ADMIN_NAV : this.MEMBER_NAV;
    const bottomKeys = isAdmin ? this.ADMIN_BOTTOM : this.MEMBER_BOTTOM;

    document.getElementById('navList').innerHTML = navKeys.map(key => `
      <li>
        <button class="nav-item" data-page="${key}" onclick="Router.go('${key}')">
          ${icon(pages[key].icon)}<span>${pages[key].title}</span>
          ${key === 'notifications' ? `<span class="nav-badge" id="navNotifBadge" style="display:none;"></span>` : ''}
        </button>
      </li>`).join('');

    document.getElementById('bnList').innerHTML = bottomKeys.map(key => `
      <li>
        <button class="bn-item" data-page="${key}" onclick="Router.go('${key}')">
          ${icon(pages[key].icon)}<span>${pages[key].title.split(' ')[0]}</span>
          ${key === 'notifications' ? `<span class="nav-badge" id="bnNotifBadge" style="display:none;"></span>` : ''}
        </button>
      </li>`).join('');

    document.getElementById('brandSub').textContent = isAdmin ? 'COACH' : 'MEMBER';
    document.getElementById('topSearchWrap').style.display = 'none';
  },

  setActiveNav(page) {
    document.querySelectorAll('.nav-item, .bn-item').forEach(el => el.classList.toggle('active', el.dataset.page === page));
  },

  renderShellIdentity() {
    const isAdmin = DB.session.role === 'admin';
    if (isAdmin) {
      document.getElementById('sideAvatar').textContent = 'IF';
      document.getElementById('sideName').textContent = 'Coach Ahmad Hamza';
      document.getElementById('sideRole').textContent = 'Administrator';
    } else {
      const m = Portal.me();
      if (!m) return;
      document.getElementById('sideAvatar').innerHTML = m.photo ? `<img src="${m.photo}" style="width:100%;height:100%;object-fit:cover;">` : initials(m.name);
      document.getElementById('sideName').textContent = m.name;
      document.getElementById('sideRole').textContent = 'Member';
    }
  },

  refreshBadges() {
    const isAdmin = DB.session.role === 'admin';
    const unread = isAdmin ? DB.notifications.filter(n => !n.read).length
      : DB.notifications.filter(n => !n.read && n.memberId === DB.session.memberId).length;
    const dot = document.getElementById('notifDot');
    dot.style.display = unread ? 'block' : 'none';
    ['navNotifBadge', 'bnNotifBadge'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      if (unread) { el.style.display = 'inline-block'; el.textContent = unread; } else el.style.display = 'none';
    });
  },

  logout() {
    DB.session = { role: null, memberId: null }; saveDB();
    AudioManager.stop();
    document.getElementById('app').classList.remove('ready');
    document.getElementById('gate').style.display = 'flex';
    document.getElementById('adminCode').value = '';
    document.getElementById('memberCode').value = '';
  },
};

/* refresh badges whenever DB changes via notifications */
const _origPush = pushNotification;
pushNotification = function (...args) { _origPush(...args); App.refreshBadges && App.refreshBadges(); };

document.addEventListener('DOMContentLoaded', () => {
  Gate.setRole('admin');
  Gate.populateMembers();
  document.body.dataset.bg = DB.settings.theme.bg;
  document.body.dataset.mode = DB.settings.theme.mode;

  document.getElementById('adminCode').addEventListener('keydown', e => { if (e.key === 'Enter') Gate.loginAdmin(); });
  document.getElementById('memberCode').addEventListener('keydown', e => { if (e.key === 'Enter') Gate.loginMember(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') UI.closeModal(); });
  AudioManager.apply();
});

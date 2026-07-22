/* ============================================================
   IRONFLOW — Admin Dashboard
   ============================================================ */

const Admin = {
  memberFilter: 'all',
  memberSort: { key: 'name', dir: 1 },
  memberSearch: '',
  notifFilter: 'all',

  pages: {
    home: { title: 'Home', sub: 'Studio overview', icon: 'home' },
    members: { title: 'Members', sub: 'Manage your roster', icon: 'users' },
    daily: { title: 'Daily Registration', sub: 'One-time visitor pass', icon: 'calPlus' },
    monthly: { title: 'Monthly Registration', sub: 'Add or renew a subscription', icon: 'calRep' },
    store: { title: 'Store', sub: 'Products & purchase orders', icon: 'bag' },
    training: { title: 'Training Plans', sub: 'Exercises & assignments', icon: 'dumbbell' },
    chat: { title: 'Group Chat', sub: 'Studio-wide conversation', icon: 'chat' },
    notifications: { title: 'Notifications', sub: 'Everything that needs your eyes', icon: 'bell' },
    settings: { title: 'Settings', sub: 'Configure IronFlow', icon: 'settings' },
  },

  render(page) {
    updateAllStatuses();
    const fn = {
      home: this.renderHome, members: this.renderMembers, daily: this.renderDaily,
      monthly: this.renderMonthly, store: this.renderStore, training: this.renderTraining,
      chat: this.renderChat, notifications: this.renderNotifications, settings: this.renderSettings,
    }[page];
    document.getElementById('content').innerHTML = fn ? fn.call(this) : '';
    if (page === 'members') this.wireMembersPage();
    if (page === 'chat') this.wireChat();
    if (page === 'home') this.animateKpis();
  },

  /* ================= HOME ================= */
  renderHome() {
    const members = DB.members;
    const counts = {
      total: members.length,
      active: members.filter(m => m.status === 'active').length,
      near: members.filter(m => m.status === 'near').length,
      expired: members.filter(m => m.status === 'expired').length,
    };
    const pct = counts.total ? Math.round((counts.active / counts.total) * 100) : 0;
    const cards = [
      { key: 'all', label: 'Total Members', val: counts.total, cls: 'c-total', icon: 'users', foot: 'All registered members' },
      { key: 'active', label: 'Active', val: counts.active, cls: 'c-active', icon: 'bolt', foot: `${pct}% of roster` },
      { key: 'near', label: 'Near-Expiry', val: counts.near, cls: 'c-near', icon: 'hourglass', foot: '≤ 7 days remaining' },
      { key: 'expired', label: 'Expired', val: counts.expired, cls: 'c-expired', icon: 'flag', foot: 'Needs renewal' },
    ];
    const unread = DB.notifications.filter(n => !n.read).length;
    const pendingOrders = DB.orders.filter(o => o.status === 'pending');
    const recentMembers = [...members].sort((a, b) => (b.startDate > a.startDate ? 1 : -1)).slice(0, 5);

    return `
      <div class="kpi-grid">
        ${cards.map(c => `
          <div class="glass kpi-card ${c.cls}" onclick="Router.go('members','${c.key}')">
            <div class="kpi-top">
              <div><div class="kpi-label">${c.label}</div></div>
              ${icon(c.icon, 'kpi-ring')}
            </div>
            <div class="kpi-num count-anim" data-target="${c.val}">0</div>
            <div class="kpi-foot">${c.foot}</div>
          </div>`).join('')}
      </div>

      <div class="grid-2">
        <div class="glass" style="padding:18px;">
          <div class="section-row" style="margin-top:0;">
            <div class="section-title">Recently Registered</div>
            <div class="spacer"></div>
            <button class="btn btn-sm" onclick="Router.go('members')">View all</button>
          </div>
          ${recentMembers.length ? `
          <div class="table-wrap"><table class="data-table"><tbody>
            ${recentMembers.map(m => `
              <tr onclick="Admin.openMemberModal('${m.id}')">
                <td><div class="member-cell"><div class="status-rail ${m.status}"></div>${avatarHTML(m.name, m.photo, 30)}<div><div style="font-weight:600;">${escapeHtml(m.name)}</div><div class="text-faint mono" style="font-size:11px;">${m.phone}</div></div></div></td>
                <td>${statusBadge(m.status)}</td>
                <td class="text-dim mono" style="font-size:12px;">${fmtDate(m.startDate)}</td>
              </tr>`).join('')}
          </tbody></table></div>` : `<div class="empty-state">${icon('users')}<h4>No members yet</h4></div>`}
        </div>

        <div class="stack">
          <div class="glass" style="padding:18px;">
            <div class="hstack" style="margin-bottom:12px;">
              <div class="section-title" style="margin:0;">Needs Attention</div>
              <div class="spacer"></div>
              ${unread ? `<span class="badge expired">${unread} unread</span>` : ''}
            </div>
            ${pendingOrders.length ? pendingOrders.slice(0, 3).map(o => {
              const mem = DB.members.find(m => m.id === o.memberId);
              return `<div class="list-card unread" style="padding:12px; margin-bottom:8px;">
                <div class="icon-chip">${icon('bag')}</div>
                <div class="body">
                  <div class="row1"><span class="title">Purchase order</span><span class="time">${timeAgo(o.time)}</span></div>
                  <div class="desc">${escapeHtml(mem ? mem.name : 'Member')} · ${o.items.length} item(s) · ${fmtMoney(o.total)}</div>
                </div>
              </div>`;
            }).join('') : ''}
            ${!pendingOrders.length && !unread ? `<div class="small-note">You're all caught up. 🎉</div>` : ''}
            <button class="btn btn-sm btn-block" style="margin-top:6px;" onclick="Router.go('notifications')">Open notifications</button>
          </div>

          <div class="glass" style="padding:18px;">
            <div class="section-title" style="margin-bottom:12px;">Roster Health</div>
            <div class="progress-bar"><div class="progress-bar-fill" style="width:${pct}%;"></div></div>
            <div class="small-note" style="margin-top:8px;">${pct}% of members are currently active.</div>
          </div>
        </div>
      </div>
    `;
  },
  animateKpis() {
    document.querySelectorAll('.count-anim').forEach(el => animateCount(el, Number(el.dataset.target)));
  },

  /* ================= MEMBERS ================= */
  renderMembers(presetFilter) {
    if (presetFilter) this.memberFilter = presetFilter;
    const filters = [
      { key: 'all', label: 'All' }, { key: 'active', label: 'Active' },
      { key: 'near', label: 'Near-Expiry' }, { key: 'expired', label: 'Expired' },
      { key: 'daily', label: 'Daily-Pass' },
    ];
    return `
      <div class="glass" style="padding:16px 18px; margin-bottom:16px;">
        <div class="hstack" style="flex-wrap:wrap; gap:12px;">
          <div class="pill-filters" id="memberPillFilters">
            ${filters.map(f => `<button class="pill ${this.memberFilter === f.key ? 'active' : ''}" data-filter="${f.key}">${f.label}</button>`).join('')}
          </div>
          <div class="spacer"></div>
          <div class="search-wrap" style="max-width:220px;">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
            <input class="search-input" id="memberSearchInput" placeholder="Search name or phone…" value="${escapeHtml(this.memberSearch)}">
          </div>
          <button class="btn btn-primary" onclick="Router.go('monthly')">${icon('plus')} New Member</button>
        </div>
      </div>
      <div class="glass" style="padding:6px 6px 10px;">
        <div id="memberTableWrap"></div>
      </div>
    `;
  },
  getFilteredMembers() {
    let list;
    if (this.memberFilter === 'daily') {
      let dl = DB.dailyRegs.map(d => ({ ...d, isDaily: true }));
      if (this.memberSearch) {
        const q = this.memberSearch.toLowerCase();
        dl = dl.filter(m => m.name.toLowerCase().includes(q) || m.phone.includes(q));
      }
      return dl;
    }
    list = DB.members.filter(m => this.memberFilter === 'all' || m.status === this.memberFilter);
    if (this.memberSearch) {
      const q = this.memberSearch.toLowerCase();
      list = list.filter(m => m.name.toLowerCase().includes(q) || m.phone.includes(q));
    }
    const { key, dir } = this.memberSort;
    list.sort((a, b) => {
      let av, bv;
      if (key === 'name') { av = a.name; bv = b.name; }
      else if (key === 'expiry') { av = a.endDate || ''; bv = b.endDate || ''; }
      else if (key === 'balance') { av = a.balance; bv = b.balance; }
      if (av < bv) return -1 * dir; if (av > bv) return 1 * dir; return 0;
    });
    return list;
  },
  renderMemberTable() {
    const wrap = document.getElementById('memberTableWrap');
    if (!wrap) return;
    const isDaily = this.memberFilter === 'daily';
    const list = this.getFilteredMembers();
    if (!list.length) {
      wrap.innerHTML = `<div class="empty-state">${icon('users')}<h4>No members found</h4><p>Try a different filter or search term.</p></div>`;
      return;
    }
    wrap.innerHTML = `
      <div class="table-wrap"><table class="data-table">
        <thead><tr>
          <th data-sort="name">Member</th><th>Phone</th>
          ${isDaily ? '<th>Visit Date</th>' : '<th data-sort="expiry">Status</th><th data-sort="expiry">Days Left</th>'}
          <th data-sort="balance">Balance</th><th></th>
        </tr></thead>
        <tbody>
          ${list.map(m => {
            const days = isDaily ? null : calcDaysRemaining(m.endDate);
            return `<tr onclick="Admin.${isDaily ? `openDailyModal('${m.id}')` : `openMemberModal('${m.id}')`}">
              <td><div class="member-cell">${!isDaily ? `<div class="status-rail ${m.status}"></div>` : ''}${avatarHTML(m.name, m.photo, 32)}
                <div><div style="font-weight:600;">${escapeHtml(m.name)}</div>${!isDaily ? `<div class="text-faint" style="font-size:11px;">${m.months} mo plan</div>` : `<div class="text-faint" style="font-size:11px;">Daily pass</div>`}</div></div></td>
              <td class="mono text-dim">${m.phone}</td>
              ${isDaily ? `<td class="text-dim mono" style="font-size:12px;">${fmtDate(m.date)}</td>` :
                `<td>${statusBadge(m.status)}</td><td class="mono ${days < 0 ? 'text-faint' : ''}">${days < 0 ? `${Math.abs(days)}d ago` : `${days}d`}</td>`}
              <td class="mono" style="color:${m.balance > 0 ? 'var(--near)' : 'var(--active)'};">${fmtMoney(m.balance)}</td>
              <td><button class="btn btn-sm" onclick="event.stopPropagation();Admin.${isDaily ? `openDailyModal('${m.id}')` : `openMemberModal('${m.id}')`}">Open</button></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table></div>
    `;
  },
  wireMembersPage() {
    this.renderMemberTable();
    document.getElementById('memberPillFilters').addEventListener('click', e => {
      const btn = e.target.closest('[data-filter]'); if (!btn) return;
      this.memberFilter = btn.dataset.filter;
      this.render('members');
    });
    document.getElementById('memberSearchInput').addEventListener('input', e => {
      this.memberSearch = e.target.value; this.renderMemberTable();
    });
    document.querySelectorAll('[data-sort]').forEach(th => th.addEventListener('click', () => {
      const key = th.dataset.sort;
      this.memberSort.dir = this.memberSort.key === key ? -this.memberSort.dir : 1;
      this.memberSort.key = key;
      this.renderMemberTable();
    }));
  },

  openMemberModal(id) {
    const m = DB.members.find(x => x.id === id); if (!m) return;
    const days = calcDaysRemaining(m.endDate);
    const plans = DB.trainingPlans.filter(p => p.memberId === id);
    const orders = DB.orders.filter(o => o.memberId === id);
    UI.openModal(`
      <div class="modal-head">
        ${avatarHTML(m.name, m.photo, 52)}
        <div>
          <div class="modal-title" style="font-size:22px;">${escapeHtml(m.name)}</div>
          <div class="hstack" style="gap:8px;">${statusBadge(m.status)}<span class="text-faint mono" style="font-size:12px;">${m.phone}</span></div>
        </div>
        <div class="spacer"></div>
        <button class="modal-close" onclick="UI.closeModal()">${icon('x')}</button>
      </div>
      <div class="tabs">
        <button class="tab-btn active" data-tab="overview">Overview</button>
        <button class="tab-btn" data-tab="plans">Workouts ${plans.length ? `(${plans.length})` : ''}</button>
        <button class="tab-btn" data-tab="orders">Orders ${orders.length ? `(${orders.length})` : ''}</button>
        <button class="tab-btn" data-tab="notes">Notes</button>
      </div>
      <div id="memberTabBody">
        ${this.memberOverviewTab(m, days)}
      </div>
    `, { large: true });

    document.querySelectorAll('.tab-btn').forEach(btn => btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const body = document.getElementById('memberTabBody');
      if (btn.dataset.tab === 'overview') body.innerHTML = this.memberOverviewTab(m, days);
      if (btn.dataset.tab === 'plans') body.innerHTML = this.memberPlansTab(m);
      if (btn.dataset.tab === 'orders') body.innerHTML = this.memberOrdersTab(m);
      if (btn.dataset.tab === 'notes') body.innerHTML = this.memberNotesTab(m);
    }));
  },
  memberOverviewTab(m, days) {
    return `
      <div class="form-row">
        <div class="glass" style="padding:14px;"><div class="text-faint" style="font-size:11px;">START DATE</div><div class="mono" style="margin-top:4px;">${fmtDate(m.startDate)}</div></div>
        <div class="glass" style="padding:14px;"><div class="text-faint" style="font-size:11px;">END DATE</div><div class="mono" style="margin-top:4px;">${fmtDate(m.endDate)}</div></div>
        <div class="glass" style="padding:14px;"><div class="text-faint" style="font-size:11px;">DAYS REMAINING</div><div class="mono" style="margin-top:4px;">${days}d</div></div>
        <div class="glass" style="padding:14px;"><div class="text-faint" style="font-size:11px;">BALANCE DUE</div><div class="mono" style="margin-top:4px; color:${m.balance > 0 ? 'var(--near)' : 'var(--active)'};">${fmtMoney(m.balance)}</div></div>
      </div>
      <div class="divider"></div>
      <div class="small-note">Total price ${fmtMoney(m.basePrice)} · Paid ${fmtMoney(m.paid)} · Plan ${m.months} month(s)</div>
      <div class="divider"></div>
      <div style="display:flex;align-items:center;gap:10px;margin-top:8px;">
        <div class="text-faint" style="font-size:11px;min-width:80px;">Member ID</div>
        <div style="font-family:monospace;background:rgba(255,255,255,0.04);padding:6px 10px;border-radius:6px;">${m.code}</div>
        <button class="btn btn-sm" onclick="(function(){ navigator.clipboard && navigator.clipboard.writeText('${m.code}'); toast('Member ID copied', 'success'); })()">Copy ID</button>
      </div>
      <div class="modal-foot" style="flex-wrap:wrap;">
        <button class="btn" onclick="Admin.editMemberForm('${m.id}')">${icon('edit')} Edit</button>
        <button class="btn" onclick="Admin.markPaymentForm('${m.id}')">${icon('cash')} Mark Payment</button>
        <button class="btn" onclick="Admin.extendForm('${m.id}')">${icon('extend')} Extend</button>
        <button class="btn" onclick="Admin.markAbsent('${m.id}')">Mark Absent</button>
        <button class="btn" onclick="Admin.messageForm('${m.id}')">${icon('chat')} Message</button>
        <button class="btn" onclick="Admin.assignWorkoutForm('${m.id}')">${icon('dumbbell')} Assign Workout</button>
        <div class="spacer"></div>
        <button class="btn btn-danger" onclick="Admin.deleteMember('${m.id}')">${icon('trash')} Delete</button>
      </div>
    `;
  },
  memberPlansTab(m) {
    const plans = DB.trainingPlans.filter(p => p.memberId === m.id);
    if (!plans.length) return `<div class="empty-state">${icon('dumbbell')}<h4>No workouts assigned</h4><p>Assign one from the Overview tab.</p></div>`;
    return plans.map(p => `
      <div class="glass plan-card">
        <div class="plan-head"><strong>${escapeHtml(p.title)}</strong><span class="plan-tier ${p.tier}">${p.tier}</span><span class="spacer"></span><span class="text-faint" style="font-size:11px;">${timeAgo(p.dateSent)}</span></div>
        ${p.exercises.map(e => `<div class="exercise-row"><div class="ex-thumb"></div><div><div class="ex-name">${escapeHtml(e.name)}</div><div class="ex-meta">${e.sets}×${e.reps} · rest ${e.rest}s · ${e.group}</div></div></div>`).join('')}
      </div>`).join('');
  },
  memberOrdersTab(m) {
    const orders = DB.orders.filter(o => o.memberId === m.id);
    if (!orders.length) return `<div class="empty-state">${icon('bag')}<h4>No orders yet</h4></div>`;
    return orders.map(o => `
      <div class="glass list-card">
        <div class="icon-chip">${icon('bag')}</div>
        <div class="body">
          <div class="row1"><span class="title">${o.items.length} item(s) · ${fmtMoney(o.total)}</span><span class="time">${timeAgo(o.time)}</span></div>
          <div class="desc">${o.items.map(i => `${i.quantity}× ${escapeHtml(i.name)}`).join(', ')}</div>
          <div class="badge ${o.status === 'pending' ? 'near' : o.status === 'approved' ? 'active' : 'expired'}" style="margin-top:8px;">${o.status}</div>
        </div>
      </div>`).join('');
  },
  memberNotesTab(m) {
    return `
      <div class="field"><label>Notes</label><textarea id="notesInput" rows="6">${escapeHtml(m.notes)}</textarea></div>
      <button class="btn btn-primary" onclick="Admin.saveNotes('${m.id}')">Save Notes</button>
    `;
  },
  saveNotes(id) {
    const m = DB.members.find(x => x.id === id);
    m.notes = document.getElementById('notesInput').value;
    saveDB(); toast('Notes saved', 'success');
  },

  openDailyModal(id) {
    const d = DB.dailyRegs.find(x => x.id === id); if (!d) return;
    UI.openModal(`
      <div class="modal-head">${avatarHTML(d.name, null, 46)}<div><div class="modal-title" style="font-size:20px;">${escapeHtml(d.name)}</div><div class="text-faint mono" style="font-size:12px;">${d.phone}</div></div><div class="spacer"></div><button class="modal-close" onclick="UI.closeModal()">${icon('x')}</button></div>
      <div class="form-row">
        <div class="glass" style="padding:14px;"><div class="text-faint" style="font-size:11px;">VISIT DATE</div><div class="mono" style="margin-top:4px;">${fmtDate(d.date)}</div></div>
        <div class="glass" style="padding:14px;"><div class="text-faint" style="font-size:11px;">BALANCE</div><div class="mono" style="margin-top:4px;">${fmtMoney(d.balance)}</div></div>
      </div>
      <div class="small-note">Base price ${fmtMoney(d.basePrice)} · Paid ${fmtMoney(d.paid)}</div>
      ${d.notes ? `<div class="divider"></div><div class="text-dim" style="font-size:13px;">${escapeHtml(d.notes)}</div>` : ''}
      <div class="modal-foot"><button class="btn btn-danger" onclick="Admin.deleteDaily('${d.id}')">${icon('trash')} Delete</button></div>
    `);
  },
  deleteDaily(id) {
    UI.confirm('Delete visitor record?', 'This will permanently remove this daily-pass entry.', () => {
      DB.dailyRegs = DB.dailyRegs.filter(x => x.id !== id); saveDB();
      toast('Daily-pass entry deleted', 'success');
      Admin.render('members');
    });
  },

  editMemberForm(id) {
    const m = DB.members.find(x => x.id === id);
    UI.openModal(`
      <div class="modal-head"><div class="modal-title">Edit Member</div><div class="spacer"></div><button class="modal-close" onclick="UI.closeModal()">${icon('x')}</button></div>
      <form id="editMemberForm">
        <div class="field"><label>Full name</label><input type="text" data-required value="${escapeHtml(m.name)}" id="emName"></div>
        <div class="field"><label>Phone</label><input type="tel" data-required value="${m.phone}" id="emPhone"></div>
        <div class="field"><label>Profile photo</label><input type="file" accept="image/*" id="emPhoto"></div>
        <div class="modal-foot"><button type="button" class="btn" onclick="UI.closeModal()">Cancel</button><button type="submit" class="btn btn-primary">Save Changes</button></div>
      </form>
    `);
    document.getElementById('editMemberForm').addEventListener('submit', async e => {
      e.preventDefault();
      if (!validateForm(e.target)) return;
      m.name = document.getElementById('emName').value.trim();
      m.phone = document.getElementById('emPhone').value.trim();
      const file = document.getElementById('emPhoto').files[0];
      if (file) m.photo = await fileToDataURL(file);
      saveDB(); toast('Member updated', 'success'); UI.closeModal(); Admin.render('members');
    });
  },
  markPaymentForm(id) {
    const m = DB.members.find(x => x.id === id);
    UI.openModal(`
      <div class="modal-head"><div class="modal-title">Mark Payment</div><div class="spacer"></div><button class="modal-close" onclick="UI.closeModal()">${icon('x')}</button></div>
      <p class="confirm-text">Current balance due: <strong style="color:var(--near);">${fmtMoney(m.balance)}</strong></p>
      <div class="field"><label>Amount received</label><input type="number" min="0" max="${m.balance}" id="payAmt" value="${m.balance}"></div>
      <div class="modal-foot"><button class="btn" onclick="UI.closeModal()">Cancel</button><button class="btn btn-primary" onclick="Admin.applyPayment('${id}')">Confirm Payment</button></div>
    `);
  },
  applyPayment(id) {
    const m = DB.members.find(x => x.id === id);
    const amt = Math.max(0, Math.min(m.balance, Number(document.getElementById('payAmt').value) || 0));
    m.paid += amt; m.balance -= amt; saveDB();
    toast(`Payment of ${fmtMoney(amt)} recorded`, 'success'); UI.closeModal(); Admin.render('members');
  },
  extendForm(id) {
    UI.openModal(`
      <div class="modal-head"><div class="modal-title">Extend Subscription</div><div class="spacer"></div><button class="modal-close" onclick="UI.closeModal()">${icon('x')}</button></div>
      <div class="field"><label>Extend by (months)</label><input type="number" min="0" id="extMonths" value="1"></div>
      <div class="field"><label>Extend by (extra days)</label><input type="number" min="0" id="extDays" value="0"></div>
      <div class="modal-foot"><button class="btn" onclick="UI.closeModal()">Cancel</button><button class="btn btn-primary" onclick="Admin.applyExtend('${id}')">Extend</button></div>
    `);
  },
  applyExtend(id) {
    const m = DB.members.find(x => x.id === id);
    const months = Number(document.getElementById('extMonths').value) || 0;
    const days = Number(document.getElementById('extDays').value) || 0;
    let newEnd = m.endDate;
    if (months) newEnd = addMonths(newEnd, months);
    if (days) newEnd = addDays(newEnd, days);
    m.endDate = newEnd; m.months += months;
    m.status = statusFromDays(calcDaysRemaining(m.endDate));
    saveDB(); toast('Subscription extended', 'success'); UI.closeModal(); Admin.render('members');
  },
  markAbsent(id) {
    const m = DB.members.find(x => x.id === id);
    toast(`${m.name} marked absent for today`, 'info');
    UI.closeModal();
  },
  messageForm(id) {
    const m = DB.members.find(x => x.id === id);
    UI.openModal(`
      <div class="modal-head"><div class="modal-title">Message ${escapeHtml(m.name)}</div><div class="spacer"></div><button class="modal-close" onclick="UI.closeModal()">${icon('x')}</button></div>
      <div class="field"><label>Message</label><textarea id="dmText" rows="4" placeholder="Write a note…"></textarea></div>
      <div class="modal-foot"><button class="btn" onclick="UI.closeModal()">Cancel</button><button class="btn btn-primary" onclick="Admin.sendDM('${id}')">${icon('msgSend')} Send</button></div>
    `);
  },
  sendDM(id) {
    const m = DB.members.find(x => x.id === id);
    const text = document.getElementById('dmText').value.trim();
    if (!text) return toast('Write a message first', 'error');
    pushNotification('system_message', `Message from Coach`, text, id);
    toast('Message sent', 'success'); UI.closeModal();
  },
  assignWorkoutForm(memberId) {
    if (!DB.members.length) return toast('Add a member first', 'error');
    const preselect = memberId || DB.members[0].id;
    UI.openModal(`
      <div class="modal-head"><div class="modal-title">Assign Workout</div><div class="spacer"></div><button class="modal-close" onclick="UI.closeModal()">${icon('x')}</button></div>
      <div class="field"><label>Member</label><select id="wkMember">${DB.members.map(m => `<option value="${m.id}" ${m.id === preselect ? 'selected' : ''}>${escapeHtml(m.name)}</option>`).join('')}</select></div>
      <div class="field"><label>Plan title</label><input type="text" id="wkTitle" data-required placeholder="e.g. Wednesday Session"></div>
      <div class="form-row">
        <div class="field"><label>Tier</label><select id="wkTier"><option value="free">Free</option><option value="paid">Paid</option></select></div>
        <div class="field"><label>Day of week</label><select id="wkDay">${WEEKDAYS.map(d => `<option>${d}</option>`).join('')}</select></div>
      </div>
      <div class="small-note" style="margin-bottom:8px;">Exercises</div>
      <div id="exerciseRows"></div>
      <button type="button" class="btn btn-sm" onclick="Admin.addExerciseRow()">${icon('plus')} Add exercise</button>
      <div class="modal-foot"><button class="btn" onclick="UI.closeModal()">Cancel</button><button class="btn btn-primary" onclick="Admin.saveWorkout()">Send Plan</button></div>
    `, { large: true });
    this.addExerciseRow(); this.addExerciseRow();
  },
  addExerciseRow() {
    const wrap = document.getElementById('exerciseRows');
    const rowId = uid('row');
    const div = document.createElement('div');
    div.className = 'form-row'; div.dataset.rowId = rowId;
    div.style.marginBottom = '8px';
    div.innerHTML = `
      <input type="text" placeholder="Exercise name" class="ex-name-input">
      <select class="ex-group-input">${MUSCLE_GROUPS.map(g => `<option>${g}</option>`).join('')}</select>
      <input type="number" placeholder="Sets" class="ex-sets-input" value="4" style="max-width:80px;">
      <input type="number" placeholder="Reps" class="ex-reps-input" value="10" style="max-width:80px;">
    `;
    wrap.appendChild(div);
  },
  saveWorkout() {
    const memberId = document.getElementById('wkMember').value;
    const title = document.getElementById('wkTitle').value.trim();
    if (!title) return toast('Give the plan a title', 'error');
    const rows = [...document.querySelectorAll('#exerciseRows > div')];
    const exercises = rows.map(r => ({
      id: uid('ex'), name: r.querySelector('.ex-name-input').value.trim() || 'Exercise',
      group: r.querySelector('.ex-group-input').value,
      sets: Number(r.querySelector('.ex-sets-input').value) || 3,
      reps: Number(r.querySelector('.ex-reps-input').value) || 10,
      rest: 60, image: null, desc: '',
    }));
    DB.trainingPlans.unshift({
      id: uid('plan'), memberId, tier: document.getElementById('wkTier').value,
      title, day: document.getElementById('wkDay').value, exercises, dateSent: Date.now(),
    });
    if (DB.settings.notifyTraining) {
      const mem = DB.members.find(m => m.id === memberId);
      pushNotification('system_message', 'New training plan', `${mem.name} received "${title}".`, memberId);
    }
    saveDB(); toast('Workout plan sent', 'success'); UI.closeModal();
  },
  deleteMember(id) {
    UI.confirm('Delete this member?', 'This will permanently remove the member and their history from IronFlow.', () => {
      DB.members = DB.members.filter(x => x.id !== id); saveDB();
      toast('Member deleted', 'success'); Admin.render('members');
    });
  },

  /* ================= DAILY REGISTRATION ================= */
  renderDaily() {
    return `
      <div class="glass" style="padding:24px; max-width:560px;">
        <form id="dailyForm">
          <div class="field"><label>Name</label><input type="text" data-required id="dName" placeholder="Visitor full name"></div>
          <div class="field"><label>Phone</label><input type="tel" data-required id="dPhone" placeholder="01xxxxxxxxx"></div>
          <div class="form-row">
            <div class="field"><label>Date</label><input type="date" id="dDate" value="${isoDate(new Date())}"></div>
            <div class="field"><label>Base price</label><input type="number" min="0" id="dBase" value="100"></div>
          </div>
          <div class="field"><label>Paid amount</label><input type="number" min="0" id="dPaid" value="100"></div>
          <div class="field"><label>Balance</label><div class="readonly-box" id="dBalance">EGP 0</div></div>
          <div class="field"><label>Notes</label><textarea id="dNotes" placeholder="Optional"></textarea></div>
          <button type="submit" class="btn btn-primary btn-block">${icon('calPlus')} Register Visitor</button>
        </form>
      </div>
    `;
  },
  wireDaily() {
    const base = document.getElementById('dBase'), paid = document.getElementById('dPaid'), bal = document.getElementById('dBalance');
    const recalc = () => { bal.textContent = fmtMoney(Math.max(0, (Number(base.value) || 0) - (Number(paid.value) || 0))); };
    if (base) { base.addEventListener('input', recalc); paid.addEventListener('input', recalc); recalc(); }
    const form = document.getElementById('dailyForm');
    if (form) form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validateForm(form)) return;
      const b = Number(base.value) || 0, p = Number(paid.value) || 0;
      DB.dailyRegs.unshift({
        id: uid('day'), name: document.getElementById('dName').value.trim(),
        phone: document.getElementById('dPhone').value.trim(), date: document.getElementById('dDate').value,
        basePrice: b, paid: p, balance: Math.max(0, b - p), notes: document.getElementById('dNotes').value.trim(),
      });
      saveDB(); toast('Visitor registered', 'success'); Router.go('members', 'daily');
    });
  },

  /* ================= MONTHLY REGISTRATION ================= */
  renderMonthly() {
    return `
      <div class="glass" style="padding:24px; max-width:640px;">
        <form id="monthlyForm">
          <div class="form-row">
            <div class="field"><label>Full name</label><input type="text" data-required id="mName"></div>
            <div class="field"><label>Phone</label><input type="tel" data-required id="mPhone"></div>
          </div>
          <div class="field"><label>Profile photo</label><input type="file" accept="image/*" id="mPhoto"></div>
          <div class="form-row">
            <div class="field"><label>Start date</label><input type="date" id="mStart" value="${isoDate(new Date())}"></div>
            <div class="field"><label>Duration (months)</label><input type="number" min="1" id="mMonths" value="1"></div>
          </div>
          <div class="form-row">
            <div class="field"><label>Price per month</label><input type="number" min="0" id="mPrice" value="700"></div>
            <div class="field"><label>Paid amount</label><input type="number" min="0" id="mPaid" value="700"></div>
          </div>
          <div class="form-row">
            <div class="field"><label>Calculated end date</label><div class="readonly-box" id="mEndDate">—</div></div>
            <div class="field"><label>Balance due</label><div class="readonly-box" id="mBalance">EGP 0</div></div>
          </div>
          <div class="field"><label>Notes</label><textarea id="mNotes" placeholder="Optional"></textarea></div>
          <button type="submit" class="btn btn-primary btn-block">${icon('calRep')} Save Subscription</button>
        </form>
      </div>
    `;
  },
  wireMonthly() {
    const start = document.getElementById('mStart'), months = document.getElementById('mMonths'),
      price = document.getElementById('mPrice'), paid = document.getElementById('mPaid'),
      endBox = document.getElementById('mEndDate'), balBox = document.getElementById('mBalance');
    if (!start) return;
    const recalc = () => {
      const end = addMonths(start.value || isoDate(new Date()), Number(months.value) || 1);
      endBox.textContent = fmtDate(end);
      const total = (Number(price.value) || 0) * (Number(months.value) || 1);
      balBox.textContent = fmtMoney(Math.max(0, total - (Number(paid.value) || 0)));
    };
    [start, months, price, paid].forEach(el => el.addEventListener('input', recalc));
    recalc();
    document.getElementById('monthlyForm').addEventListener('submit', async e => {
      e.preventDefault();
      if (!validateForm(e.target)) return;
      const mo = Number(months.value) || 1;
      const total = (Number(price.value) || 0) * mo;
      const p = Number(paid.value) || 0;
      const end = addMonths(start.value, mo);
      let photo = null;
      const file = document.getElementById('mPhoto').files[0];
      if (file) photo = await fileToDataURL(file);
      const member = {
        id: uid('mem'), name: document.getElementById('mName').value.trim(),
        phone: document.getElementById('mPhone').value.trim(), photo,
        regType: 'monthly', startDate: start.value, months: mo, endDate: end,
        basePrice: total, paid: p, balance: Math.max(0, total - p),
        status: statusFromDays(calcDaysRemaining(end)), notes: document.getElementById('mNotes').value.trim(),
        code: randomCode(8),
      };
      DB.members.unshift(member); saveDB();
      toast('Member registered', 'success'); Router.go('members', 'all');
    });
  },

  /* ================= STORE ================= */
  storeTab: 'products',
  renderStore() {
    const orders = DB.orders;
    return `
      <div class="tabs">
        <button class="tab-btn ${this.storeTab === 'products' ? 'active' : ''}" onclick="Admin.setStoreTab('products')">Products</button>
        <button class="tab-btn ${this.storeTab === 'orders' ? 'active' : ''}" onclick="Admin.setStoreTab('orders')">Orders ${orders.filter(o => o.status === 'pending').length ? `(${orders.filter(o => o.status === 'pending').length})` : ''}</button>
        <button class="tab-btn ${this.storeTab === 'stores' ? 'active' : ''}" onclick="Admin.setStoreTab('stores')">Stores</button>
      </div>
      <div id="storeTabBody">${this.storeTabHTML()}</div>
    `;
  },
  setStoreTab(t) { this.storeTab = t; this.render('store'); },
  storeTabHTML() {
    if (this.storeTab === 'orders') return this.ordersHTML();
    if (this.storeTab === 'stores') return this.storesHTML();
    return this.productsHTML();
  },
  productsHTML() {
    return `
      <div class="hstack" style="margin-bottom:14px;">
        <div class="spacer"></div>
        <button class="btn btn-primary" onclick="Admin.productForm()">${icon('plus')} Add Product</button>
      </div>
      ${DB.products.length ? `<div class="product-grid">${DB.products.map(p => {
        const store = DB.stores.find(s => s.id === p.storeId);
        return `<div class="glass product-card">
          <div class="product-thumb">${p.discount ? `<span class="disc-tag">-${p.discount}%</span>` : ''}${p.image ? `<img src="${p.image}">` : icon('image')}</div>
          <div class="product-name">${escapeHtml(p.name)}</div>
          <div class="text-faint" style="font-size:11px;">${store ? escapeHtml(store.name) : ''} · Stock ${p.stock}</div>
          <div class="product-price">${fmtMoney(p.price)}</div>
          <div class="hstack" style="gap:6px;"><button class="btn btn-sm" style="flex:1;" onclick="Admin.productForm('${p.id}')">${icon('edit')} Edit</button><button class="btn btn-sm btn-danger" onclick="Admin.deleteProduct('${p.id}')">${icon('trash')}</button></div>
        </div>`;
      }).join('')}</div>` : `<div class="empty-state">${icon('bag')}<h4>No products yet</h4></div>`}
    `;
  },
  productForm(id) {
    const p = id ? DB.products.find(x => x.id === id) : null;
    UI.openModal(`
      <div class="modal-head"><div class="modal-title">${p ? 'Edit' : 'Add'} Product</div><div class="spacer"></div><button class="modal-close" onclick="UI.closeModal()">${icon('x')}</button></div>
      <div class="field"><label>Store</label><select id="pStore">${DB.stores.map(s => `<option value="${s.id}" ${p && p.storeId === s.id ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}</select></div>
      <div class="field"><label>Product name</label><input type="text" data-required id="pName" value="${p ? escapeHtml(p.name) : ''}"></div>
      <div class="form-row">
        <div class="field"><label>Price</label><input type="number" min="0" id="pPrice" value="${p ? p.price : 0}"></div>
        <div class="field"><label>Stock qty</label><input type="number" min="0" id="pStock" value="${p ? p.stock : 10}"></div>
      </div>
      <div class="form-row">
        <div class="field"><label>Category</label><select id="pCategory">${PRODUCT_CATEGORIES.map(c => `<option ${p && p.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
        <div class="field"><label>Discount %</label><input type="number" min="0" max="90" id="pDiscount" value="${p ? p.discount : 0}"></div>
      </div>
      <div class="field"><label>Image</label><input type="file" accept="image/*" id="pImage"></div>
      <div class="field"><label>Description</label><textarea id="pDesc">${p ? escapeHtml(p.desc) : ''}</textarea></div>
      <div class="modal-foot"><button class="btn" onclick="UI.closeModal()">Cancel</button><button class="btn btn-primary" onclick="Admin.saveProduct('${id || ''}')">Save Product</button></div>
    `);
  },
  async saveProduct(id) {
    const name = document.getElementById('pName').value.trim();
    if (!name) return toast('Product name is required', 'error');
    const file = document.getElementById('pImage').files[0];
    const data = {
      storeId: document.getElementById('pStore').value, name,
      price: Number(document.getElementById('pPrice').value) || 0,
      stock: Number(document.getElementById('pStock').value) || 0,
      category: document.getElementById('pCategory').value,
      discount: Number(document.getElementById('pDiscount').value) || 0,
      desc: document.getElementById('pDesc').value.trim(),
    };
    if (file) data.image = await fileToDataURL(file);
    if (id) { Object.assign(DB.products.find(p => p.id === id), data); }
    else DB.products.unshift({ id: uid('prod'), image: null, ...data });
    saveDB(); toast('Product saved', 'success'); UI.closeModal(); Admin.render('store');
  },
  deleteProduct(id) {
    UI.confirm('Delete product?', 'This removes it from the store permanently.', () => {
      DB.products = DB.products.filter(p => p.id !== id); saveDB(); toast('Product deleted', 'success'); Admin.render('store');
    });
  },
  storesHTML() {
    return `
      <div class="hstack" style="margin-bottom:14px;"><div class="spacer"></div><button class="btn btn-primary" onclick="Admin.storeForm()">${icon('plus')} Add Store</button></div>
      <div class="stack">${DB.stores.map(s => `
        <div class="glass list-card">
          <div class="icon-chip">${icon('store')}</div>
          <div class="body"><div class="title">${escapeHtml(s.name)}</div><div class="desc">${escapeHtml(s.description)}</div></div>
          <button class="btn btn-sm" onclick="Admin.storeForm('${s.id}')">${icon('edit')}</button>
        </div>`).join('')}</div>
    `;
  },
  storeForm(id) {
    const s = id ? DB.stores.find(x => x.id === id) : null;
    UI.openModal(`
      <div class="modal-head"><div class="modal-title">${s ? 'Edit' : 'Add'} Store</div><div class="spacer"></div><button class="modal-close" onclick="UI.closeModal()">${icon('x')}</button></div>
      <div class="field"><label>Store name</label><input type="text" data-required id="sName" value="${s ? escapeHtml(s.name) : ''}"></div>
      <div class="field"><label>Description</label><textarea id="sDesc">${s ? escapeHtml(s.description) : ''}</textarea></div>
      <div class="modal-foot"><button class="btn" onclick="UI.closeModal()">Cancel</button><button class="btn btn-primary" onclick="Admin.saveStore('${id || ''}')">Save Store</button></div>
    `);
  },
  saveStore(id) {
    const name = document.getElementById('sName').value.trim();
    if (!name) return toast('Store name is required', 'error');
    const desc = document.getElementById('sDesc').value.trim();
    if (id) { const s = DB.stores.find(x => x.id === id); s.name = name; s.description = desc; }
    else DB.stores.unshift({ id: uid('store'), name, description: desc, image: null });
    saveDB(); toast('Store saved', 'success'); UI.closeModal(); Admin.render('store');
  },
  ordersHTML() {
    if (!DB.orders.length) return `<div class="empty-state">${icon('bag')}<h4>No purchase orders</h4></div>`;
    return DB.orders.slice().reverse().map(o => {
      const mem = DB.members.find(m => m.id === o.memberId);
      return `<div class="glass list-card">
        <div class="icon-chip">${icon('bag')}</div>
        <div class="body">
          <div class="row1"><span class="title">${mem ? escapeHtml(mem.name) : 'Member'}</span><span class="time">${timeAgo(o.time)}</span></div>
          <div class="desc">${o.items.map(i => `${i.quantity}× ${escapeHtml(i.name)}`).join(', ')} · <strong>${fmtMoney(o.total)}</strong></div>
          <div class="hstack" style="margin-top:10px;">
            <span class="badge ${o.status === 'pending' ? 'near' : o.status === 'approved' ? 'active' : 'expired'}">${o.status}</span>
            <div class="spacer"></div>
            ${o.status === 'pending' ? `
              <button class="btn btn-sm" onclick="Admin.setOrderStatus('${o.id}','approved')">${icon('check')} Approve</button>
              <button class="btn btn-sm btn-danger" onclick="Admin.setOrderStatus('${o.id}','rejected')">Reject</button>
            ` : o.status === 'approved' ? `<button class="btn btn-sm" onclick="Admin.setOrderStatus('${o.id}','completed')">Mark Completed</button>` : ''}
          </div>
        </div>
      </div>`;
    }).join('');
  },
  setOrderStatus(id, status) {
    const o = DB.orders.find(x => x.id === id); o.status = status; saveDB();
    toast(`Order marked ${status}`, 'success'); Admin.render('store');
  },

  /* ================= TRAINING ================= */
  trainingTier: 'free',
  renderTraining() {
    const plans = DB.trainingPlans.filter(p => p.tier === this.trainingTier);
    return `
      <div class="tabs">
        <button class="tab-btn ${this.trainingTier === 'free' ? 'active' : ''}" onclick="Admin.setTrainingTier('free')">Free Plan</button>
        <button class="tab-btn ${this.trainingTier === 'paid' ? 'active' : ''}" onclick="Admin.setTrainingTier('paid')">Paid Plan</button>
      </div>
      <div class="hstack" style="margin-bottom:14px;"><div class="spacer"></div>
        <button class="btn btn-primary" onclick="Admin.assignWorkoutForm()">${icon('plus')} Assign Workout</button>
      </div>
      ${plans.length ? plans.map(p => {
        const mem = DB.members.find(m => m.id === p.memberId);
        return `<div class="glass plan-card">
          <div class="plan-head">${avatarHTML(mem ? mem.name : '?', mem ? mem.photo : null, 30)}<strong>${escapeHtml(mem ? mem.name : 'Member')}</strong> <span class="text-faint">— ${escapeHtml(p.title)}</span><span class="plan-tier ${p.tier}">${p.tier}</span><span class="spacer"></span><button class="btn btn-sm btn-danger" onclick="Admin.deletePlan('${p.id}')">${icon('trash')}</button></div>
          ${p.exercises.map(e => `<div class="exercise-row"><div class="ex-thumb"></div><div><div class="ex-name">${escapeHtml(e.name)}</div><div class="ex-meta">${e.sets}×${e.reps} · ${e.group}</div></div></div>`).join('')}
        </div>`;
      }).join('') : `<div class="empty-state">${icon('dumbbell')}<h4>No ${this.trainingTier} plans yet</h4></div>`}
    `;
  },
  setTrainingTier(t) { this.trainingTier = t; this.render('training'); },
  deletePlan(id) {
    UI.confirm('Remove workout plan?', 'The member will no longer see this plan.', () => {
      DB.trainingPlans = DB.trainingPlans.filter(p => p.id !== id); saveDB(); toast('Plan removed', 'success'); Admin.render('training');
    });
  },

  /* ================= CHAT ================= */
  renderChat() {
    const open = DB.settings.allowChat;
    return `
      <div class="glass" style="padding:16px 18px;">
        ${!open ? `<div class="chat-closed-banner">Chat is closed — only you can post.</div>` : ''}
        <div class="chat-wrap">
          <div class="chat-scroll" id="chatScroll">
            ${DB.messages.map(m => this.msgHTML(m)).join('')}
          </div>
          <div class="chat-input-row">
            <input type="text" id="chatInput" placeholder="Message the group…">
            <button class="btn btn-primary" onclick="Admin.sendChat()">${icon('msgSend')}</button>
          </div>
        </div>
      </div>
    `;
  },
  msgHTML(m) {
    const mine = m.sender === 'admin';
    return `<div class="msg ${mine ? 'mine' : 'theirs'}">
      ${!mine ? `<div class="sender">${escapeHtml(m.senderName)}</div>` : ''}
      <div>${escapeHtml(m.text)}</div>
      <div class="time">${timeAgo(m.time)}</div>
    </div>`;
  },
  wireChat() {
    const scroll = document.getElementById('chatScroll');
    if (scroll) scroll.scrollTop = scroll.scrollHeight;
    const input = document.getElementById('chatInput');
    if (input) input.addEventListener('keydown', e => { if (e.key === 'Enter') Admin.sendChat(); });
  },
  sendChat() {
    const input = document.getElementById('chatInput');
    const text = input.value.trim(); if (!text) return;
    DB.messages.push({ id: uid('msg'), sender: 'admin', senderName: 'Hamza', text, mediaURL: null, time: Date.now() });
    saveDB(); input.value = ''; this.render('chat');
  },

  /* ================= NOTIFICATIONS ================= */
  renderNotifications() {
    const cats = [
      { key: 'all', label: 'All' }, { key: 'purchase_order', label: 'Orders' },
      { key: 'training_request', label: 'Requests' }, { key: 'chat_message', label: 'Messages' },
      { key: 'expiry_reminder', label: 'Reminders' },
    ];
    let list = DB.notifications;
    if (this.notifFilter !== 'all') list = list.filter(n => n.type === this.notifFilter);
    return `
      <div class="hstack" style="margin-bottom:14px; flex-wrap:wrap; gap:10px;">
        <div class="pill-filters">${cats.map(c => `<button class="pill ${this.notifFilter === c.key ? 'active' : ''}" onclick="Admin.setNotifFilter('${c.key}')">${c.label}</button>`).join('')}</div>
        <div class="spacer"></div>
        <button class="btn btn-sm" onclick="Admin.markAllRead()">Mark all read</button>
      </div>
      ${list.length ? list.map(n => this.notifCard(n)).join('') : `<div class="empty-state">${icon('bell')}<h4>Nothing here</h4></div>`}
    `;
  },
  notifCard(n) {
    const iconMap = { purchase_order: 'bag', training_request: 'dumbbell', chat_message: 'chat', expiry_reminder: 'hourglass', expired_alert: 'flag', system_message: 'bell' };
    return `<div class="glass list-card ${n.read ? '' : 'unread'}" onclick="Admin.openNotif('${n.id}')">
      <div class="icon-chip">${icon(iconMap[n.type] || 'bell')}</div>
      <div class="body">
        <div class="row1"><span class="title">${escapeHtml(n.title)}</span><span class="time">${timeAgo(n.time)}</span></div>
        <div class="desc">${escapeHtml(n.body)}</div>
      </div>
    </div>`;
  },
  setNotifFilter(k) { this.notifFilter = k; this.render('notifications'); },
  markAllRead() { DB.notifications.forEach(n => n.read = true); saveDB(); toast('All notifications marked read', 'success'); this.render('notifications'); App.refreshBadges(); },
  openNotif(id) {
    const n = DB.notifications.find(x => x.id === id); n.read = true; saveDB();
    App.refreshBadges();
    if (n.orderId) { this.storeTab = 'orders'; Router.go('store'); return; }
    if (n.memberId) { this.openMemberModal(n.memberId); }
    this.render('notifications');
  },

  /* ================= SETTINGS ================= */
  renderSettings() {
    const s = DB.settings;
    return `
      <div class="grid-2">
        <div class="stack">
          <div class="glass" style="padding:20px;">
            <div class="section-title" style="margin-bottom:14px;">Access Code</div>
            <div class="field"><label>Member portal code</label><input type="text" id="setCode" value="${s.accessCode}" maxlength="8"></div>
            <button class="btn btn-primary" onclick="Admin.saveAccessCode()">Update Code</button>
          </div>

          <div class="glass" style="padding:20px;">
            <div class="section-title" style="margin-bottom:14px;">Gym Name</div>
            <div class="field"><input type="text" id="setGymName" value="${escapeHtml(s.gymName)}"></div>
            <button class="btn btn-primary" onclick="Admin.saveGymName()">Save</button>
          </div>

          <div class="glass" style="padding:20px;">
            <div class="section-title" style="margin-bottom:6px;">Member Controls</div>
            ${this.toggleRow('allowEntry', 'Portal access', 'Allow members to enter the portal at all')}
            ${this.toggleRow('allowChat', 'Group chat', 'Members can post in the group chat')}
            ${this.toggleRow('allowStore', 'Store', 'Members can browse and purchase')}
            ${this.toggleRow('allowTraining', 'Training plans', 'Members can view assigned workouts')}
          </div>

          <div class="glass" style="padding:20px;">
            <div class="section-title" style="margin-bottom:6px;">Notification Preferences</div>
            ${this.toggleRow('notifyExpiry', 'Subscription reminders', 'Expiry & expired alerts')}
            ${this.toggleRow('notifyPurchase', 'Purchase notifications', 'New store orders')}
            ${this.toggleRow('notifyTraining', 'Training alerts', 'New plan assigned')}
            ${this.toggleRow('notifyChat', 'Chat pings', 'New chat activity')}
            ${this.toggleRow('musicEnabled', 'Background music', 'Play soothing background music for admin and members while browsing')}
          </div>
        </div>

        <div class="stack">
          <div class="glass" style="padding:20px;">
            <div class="section-title" style="margin-bottom:14px;">Theme</div>
            <div class="field"><label>Background style</label>
              <div class="pill-filters">
                <button class="pill ${s.theme.backgroundMode === 'color' ? 'active' : ''}" onclick="Admin.setBackgroundMode('color')">Colored</button>
                <button class="pill ${s.theme.backgroundMode === 'image' ? 'active' : ''}" onclick="Admin.setBackgroundMode('image')">Images</button>
              </div>
            </div>
            <div class="field"><label>${s.theme.backgroundMode === 'image' ? 'Choose background image' : 'Choose background color'}</label>
              <div class="${s.theme.backgroundMode === 'image' ? 'background-grid' : 'color-swatch-row'}">
                ${s.theme.backgroundMode === 'image' ? BACKGROUND_PRESETS.filter(p => p.type === 'image' && p.src).map(p => this.bgImageCard(p)).join('') : this.colorSwatches(s)}
              </div>
              ${s.theme.backgroundMode === 'image' ? `<label class="btn btn-block" style="text-align:center; margin-top:8px;">Upload from device<input type="file" accept="image/*" id="bgUpload" style="display:none;"></label>` : ''}
            </div>
            <div class="checkbox-row">
              <label class="switch"><input type="checkbox" id="modeSwitch" ${s.theme.mode === 'light' ? 'checked' : ''}><span class="slider"></span></label>
              <div><div class="checkbox-label">Light mode</div><div class="checkbox-desc">Switch between dark and light glass</div></div>
            </div>
          </div>

          <div class="glass" style="padding:20px;">
            <div class="section-title" style="margin-bottom:14px;">Data Management</div>
            <div class="stack">
              <button class="btn btn-block" onclick="Admin.exportData()">${icon('download')} Export All Data (JSON)</button>
              <label class="btn btn-block" style="text-align:center;">${icon('upload')} Import Data
                <input type="file" accept="application/json" id="importFile" style="display:none;">
              </label>
              <button class="btn btn-block" onclick="Admin.confirmReset()">${icon('refresh')} Reset to Demo Data</button>
              <button class="btn btn-block btn-danger" onclick="Admin.confirmClear()">${icon('trash')} Clear Storage</button>
            </div>
          </div>
        </div>
      </div>
    `;
  },
  toggleRow(key, label, desc) {
    const checked = DB.settings[key] ? 'checked' : '';
    return `<div class="checkbox-row">
      <label class="switch"><input type="checkbox" onchange="Admin.toggleSetting('${key}', this.checked)" ${checked}><span class="slider"></span></label>
      <div><div class="checkbox-label">${label}</div><div class="checkbox-desc">${desc}</div></div>
    </div>`;
  },
  toggleSetting(key, val) {
    DB.settings[key] = val; saveDB();
    if (key === 'musicEnabled') {
      AudioManager.setEnabled(val);
    }
    toast('Settings updated', 'success');
  },
  colorSwatches(s) {
    return ['nebula', 'ember', 'void'].map(key => this.bgSwatch(key, key === 'nebula' ? 'linear-gradient(135deg,#7c9eff,#b98cff)' : key === 'ember' ? 'linear-gradient(135deg,#fb7185,#fbbf24)' : '#05070d')).join('');
  },
  bgSwatch(key, css) {
    return `<div class="swatch ${DB.settings.theme.bg === key ? 'selected' : ''}" style="background:${css};" onclick="Admin.setBg('${key}')"></div>`;
  },
  bgImageCard(preset) {
    const isActive = (DB.settings.theme.backgroundImage || DB.settings.theme.bg || 'nebula') === preset.id;
    return `<button type="button" class="bg-image-card ${isActive ? 'selected' : ''}" onclick="Admin.setBg('${preset.id}', true)">
      <img src="${preset.src}" alt="${preset.label}">
      <span>${preset.label}</span>
    </button>`;
  },
  setBg(key, isImage = false) {
    DB.settings.theme.bg = key;
    DB.settings.theme.backgroundImage = key;
    if (isImage) DB.settings.theme.backgroundMode = 'image';
    saveDB();
    document.body.dataset.bg = key;
    App.applyTheme();
    this.render('settings');
  },
  setBackgroundMode(mode) {
    DB.settings.theme.backgroundMode = mode;
    if (mode === 'color') {
      DB.settings.theme.backgroundImage = DB.settings.theme.bg || 'nebula';
    }
    saveDB();
    App.applyTheme();
    this.render('settings');
  },
  saveAccessCode() {
    const val = document.getElementById('setCode').value.trim();
    if (!val) return toast('Code cannot be empty', 'error');
    DB.settings.accessCode = val; saveDB(); toast('Access code updated', 'success');
  },
  saveGymName() {
    DB.settings.gymName = document.getElementById('setGymName').value.trim() || 'IronFlow';
    saveDB(); toast('Gym name updated', 'success');
  },
  exportData() {
    const blob = new Blob([JSON.stringify(DB, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'ironflow-data.json'; a.click();
    toast('Data exported', 'success');
  },
  confirmReset() {
    UI.confirm('Reset to demo data?', 'This replaces all current data with fresh demo data. This cannot be undone.', () => {
      resetDemoData(); toast('Demo data restored', 'success'); location.reload();
    }, 'Reset', true);
  },
  confirmClear() {
    UI.confirm('Clear all storage?', 'This permanently deletes all app data from this browser.', () => {
      localStorage.removeItem(DB_KEY); toast('Storage cleared', 'success'); location.reload();
    }, 'Clear', true);
  },
};

document.addEventListener('change', e => {
  if (e.target && e.target.id === 'importFile') {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        DB = parsed; saveDB(); toast('Data imported', 'success'); setTimeout(() => location.reload(), 600);
      } catch { toast('Invalid JSON file', 'error'); }
    };
    reader.readAsText(file);
  }
  if (e.target && e.target.id === 'bgUpload') {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      DB.settings.theme.backgroundMode = 'image';
      DB.settings.theme.backgroundImage = reader.result; // data URL
      saveDB();
      App.applyTheme();
      Admin.render('settings');
      toast('Background updated from device', 'success');
    };
    reader.readAsDataURL(file);
  }
  if (e.target && e.target.id === 'modeSwitch') {
    const mode = e.target.checked ? 'light' : 'dark';
    DB.settings.theme.mode = mode; saveDB(); document.body.dataset.mode = mode;
  }
});

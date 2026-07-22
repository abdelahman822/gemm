/* ============================================================
   IRONFLOW — Member Portal
   ============================================================ */

const Portal = {
  pages: {
    home: { title: 'Home', sub: 'Welcome back', icon: 'home' },
    subscription: { title: 'Subscription', sub: 'Your plan details', icon: 'calRep' },
    workouts: { title: 'Workouts', sub: 'Your training plans', icon: 'dumbbell' },
    store: { title: 'Store', sub: 'Browse products', icon: 'bag' },
    chat: { title: 'Group Chat', sub: 'Talk with the studio', icon: 'chat' },
    notifications: { title: 'Notifications', sub: 'Your updates', icon: 'bell' },
    profile: { title: 'Profile', sub: 'Your details', icon: 'settings' },
  },

  me() { return DB.members.find(m => m.id === DB.session.memberId); },

  render(page) {
    updateAllStatuses();
    const fn = {
      home: this.renderHome, subscription: this.renderSubscription, workouts: this.renderWorkouts,
      store: this.renderStore, chat: this.renderChat, notifications: this.renderNotifications, profile: this.renderProfile,
    }[page];
    document.getElementById('content').innerHTML = fn ? fn.call(this) : '';
    document.getElementById('cartFab').style.display = (page === 'store' && DB.settings.allowStore) ? 'flex' : 'none';
    this.refreshCartCount();
    if (page === 'chat') this.wireChat();
  },

  renderHome() {
    const m = this.me();
    if (!m) return `<div class="empty-state">${icon('users')}<h4>Member not found</h4></div>`;
    const days = calcDaysRemaining(m.endDate);
    const plans = DB.trainingPlans.filter(p => p.memberId === m.id).slice(0, 2);
    const myNotifs = DB.notifications.filter(n => n.memberId === m.id).slice(0, 3);
    return `
      <div class="glass" style="padding:22px; margin-bottom:18px; display:flex; align-items:center; gap:16px; flex-wrap:wrap;">
        ${avatarHTML(m.name, m.photo, 58)}
        <div style="flex:1; min-width:200px;">
          <div style="font-family:var(--font-display); font-size:24px;">Welcome back, ${escapeHtml(m.name.split(' ')[0])}</div>
          <div class="hstack" style="margin-top:4px;">${statusBadge(m.status)}<span class="text-faint" style="font-size:12px;">${days >= 0 ? `${days} day(s) remaining` : `expired ${Math.abs(days)} day(s) ago`}</span></div>
        </div>
        <div class="glass" style="padding:12px 16px; text-align:center;">
          <div class="text-faint" style="font-size:10px;">BALANCE DUE</div>
          <div class="mono" style="font-size:18px; color:${m.balance > 0 ? 'var(--near)' : 'var(--active)'};">${fmtMoney(m.balance)}</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="glass" style="padding:18px;">
          <div class="hstack" style="margin-bottom:10px;"><div class="section-title" style="margin:0;">Your Workouts</div><div class="spacer"></div><button class="btn btn-sm" onclick="Router.go('workouts')">View all</button></div>
          ${plans.length ? plans.map(p => `
            <div class="glass plan-card">
              <div class="plan-head"><strong>${escapeHtml(p.title)}</strong><span class="plan-tier ${p.tier}">${p.tier}</span></div>
              <div class="small-note">${p.exercises.length} exercises · ${p.day}</div>
            </div>`).join('') : `<div class="empty-state">${icon('dumbbell')}<h4>No workouts yet</h4><p>Your coach hasn't assigned one yet.</p></div>`}
        </div>
        <div class="glass" style="padding:18px;">
          <div class="hstack" style="margin-bottom:10px;"><div class="section-title" style="margin:0;">Latest Updates</div><div class="spacer"></div><button class="btn btn-sm" onclick="Router.go('notifications')">View all</button></div>
          ${myNotifs.length ? myNotifs.map(n => this.notifCard(n)).join('') : `<div class="small-note">Nothing new right now.</div>`}
        </div>
      </div>

      <div class="section-row"><div class="spacer"></div></div>
      <div class="hstack" style="gap:10px; flex-wrap:wrap;">
        <button class="btn" onclick="Router.go('subscription')">${icon('calRep')} Subscription Details</button>
        ${DB.settings.allowTraining ? `<button class="btn" onclick="Router.go('workouts')">${icon('dumbbell')} My Workouts</button>` : ''}
        ${DB.settings.allowChat ? `<button class="btn" onclick="Router.go('chat')">${icon('chat')} Open Chat</button>` : ''}
        ${DB.settings.allowStore ? `<button class="btn" onclick="Router.go('store')">${icon('bag')} Open Store</button>` : ''}
      </div>
    `;
  },

  renderSubscription() {
    const m = this.me(); const days = calcDaysRemaining(m.endDate);
    return `
      <div class="glass" style="padding:22px; max-width:560px;">
        <div class="hstack" style="margin-bottom:16px;">${avatarHTML(m.name, m.photo, 50)}<div><div style="font-weight:700; font-size:16px;">${escapeHtml(m.name)}</div>${statusBadge(m.status)}</div></div>
        <div class="form-row">
          <div class="glass" style="padding:14px;"><div class="text-faint" style="font-size:11px;">START DATE</div><div class="mono" style="margin-top:4px;">${fmtDate(m.startDate)}</div></div>
          <div class="glass" style="padding:14px;"><div class="text-faint" style="font-size:11px;">END DATE</div><div class="mono" style="margin-top:4px;">${fmtDate(m.endDate)}</div></div>
          <div class="glass" style="padding:14px;"><div class="text-faint" style="font-size:11px;">DAYS REMAINING</div><div class="mono" style="margin-top:4px;">${days}d</div></div>
          <div class="glass" style="padding:14px;"><div class="text-faint" style="font-size:11px;">BALANCE DUE</div><div class="mono" style="margin-top:4px; color:${m.balance > 0 ? 'var(--near)' : 'var(--active)'};">${fmtMoney(m.balance)}</div></div>
        </div>
        <div class="divider"></div>
        <div class="small-note">Plan: ${m.months} month(s) · Total ${fmtMoney(m.basePrice)} · Paid ${fmtMoney(m.paid)}</div>
      </div>
    `;
  },

  renderWorkouts() {
    if (!DB.settings.allowTraining) return this.disabledState('Training plans are currently disabled by your coach.');
    const m = this.me();
    const plans = DB.trainingPlans.filter(p => p.memberId === m.id);
    return `
      <div class="hstack" style="margin-bottom:14px;"><div class="spacer"></div><button class="btn" onclick="Portal.requestWorkout()">${icon('plus')} Request Custom Workout</button></div>
      ${plans.length ? plans.map(p => `
        <div class="glass plan-card">
          <div class="plan-head"><strong>${escapeHtml(p.title)}</strong><span class="plan-tier ${p.tier}">${p.tier}</span><span class="spacer"></span><span class="text-faint" style="font-size:11px;">${p.day}</span></div>
          ${p.exercises.map(e => `<div class="exercise-row"><div class="ex-thumb"></div><div><div class="ex-name">${escapeHtml(e.name)}</div><div class="ex-meta">${e.sets} sets × ${e.reps} reps · rest ${e.rest}s · ${e.group}</div></div></div>`).join('')}
        </div>`).join('') : `<div class="empty-state">${icon('dumbbell')}<h4>No workouts assigned</h4><p>Ask your coach or request a custom plan.</p></div>`}
    `;
  },
  requestWorkout() {
    UI.openModal(`
      <div class="modal-head"><div class="modal-title">Request Workout</div><div class="spacer"></div><button class="modal-close" onclick="UI.closeModal()">${icon('x')}</button></div>
      <div class="field"><label>What are you looking for?</label><textarea id="reqText" rows="4" placeholder="e.g. mobility-focused plan, upper body strength…"></textarea></div>
      <div class="modal-foot"><button class="btn" onclick="UI.closeModal()">Cancel</button><button class="btn btn-primary" onclick="Portal.sendWorkoutRequest()">Send Request</button></div>
    `);
  },
  sendWorkoutRequest() {
    const text = document.getElementById('reqText').value.trim();
    if (!text) return toast('Describe what you need first', 'error');
    const m = this.me();
    if (DB.settings.notifyTraining) pushNotification('training_request', 'Custom workout request', `${m.name} requested: "${text}"`, m.id);
    toast('Request sent to your coach', 'success'); UI.closeModal();
  },

  /* ---------- store ---------- */
  storeCategory: 'all',
  renderStore() {
    if (!DB.settings.allowStore) return this.disabledState('The store is currently closed by your coach.');
    let products = DB.products;
    if (this.storeCategory !== 'all') products = products.filter(p => p.category === this.storeCategory);
    return `
      <div class="pill-filters" style="margin-bottom:16px;">
        <button class="pill ${this.storeCategory === 'all' ? 'active' : ''}" onclick="Portal.setCategory('all')">All</button>
        ${PRODUCT_CATEGORIES.map(c => `<button class="pill ${this.storeCategory === c ? 'active' : ''}" onclick="Portal.setCategory('${c}')">${c}</button>`).join('')}
      </div>
      <div class="product-grid">
        ${products.map(p => {
          const qty = (DB.cart.find(c => c.productId === p.id) || {}).quantity || 0;
          const finalPrice = p.discount ? Math.round(p.price * (1 - p.discount / 100)) : p.price;
          return `<div class="glass product-card">
            <div class="product-thumb">${p.discount ? `<span class="disc-tag">-${p.discount}%</span>` : ''}${p.image ? `<img src="${p.image}">` : icon('image')}</div>
            <div class="product-name">${escapeHtml(p.name)}</div>
            <div class="text-faint" style="font-size:11px;">${p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</div>
            <div class="product-price">${p.discount ? `<span class="strike">${fmtMoney(p.price)}</span>` : ''}${fmtMoney(finalPrice)}</div>
            ${qty === 0 ? `<button class="btn btn-sm btn-primary" ${p.stock === 0 ? 'disabled' : ''} onclick="Portal.addToCart('${p.id}')">${icon('cart')} Add to Cart</button>` :
              `<div class="qty-row"><button class="qty-btn" onclick="Portal.changeQty('${p.id}',-1)">−</button><span class="qty-val">${qty}</span><button class="qty-btn" onclick="Portal.changeQty('${p.id}',1)">+</button></div>`}
          </div>`;
        }).join('')}
      </div>
    `;
  },
  setCategory(c) { this.storeCategory = c; this.render('store'); },
  addToCart(id) {
    DB.cart.push({ productId: id, quantity: 1 }); saveDB(); this.render('store'); toast('Added to cart', 'success');
  },
  changeQty(id, delta) {
    const item = DB.cart.find(c => c.productId === id);
    item.quantity += delta;
    if (item.quantity <= 0) DB.cart = DB.cart.filter(c => c.productId !== id);
    saveDB(); this.render('store');
  },
  refreshCartCount() {
    const count = DB.cart.reduce((s, c) => s + c.quantity, 0);
    const el = document.getElementById('cartCount');
    if (count > 0) { el.style.display = 'block'; el.textContent = count; } else el.style.display = 'none';
  },
  openCart() {
    if (!DB.cart.length) { UI.openModal(`<div class="modal-head"><div class="modal-title">Your Cart</div><div class="spacer"></div><button class="modal-close" onclick="UI.closeModal()">${icon('x')}</button></div><div class="empty-state">${icon('cart')}<h4>Cart is empty</h4></div>`); return; }
    const items = DB.cart.map(c => {
      const p = DB.products.find(x => x.id === c.productId);
      const price = p.discount ? Math.round(p.price * (1 - p.discount / 100)) : p.price;
      return { ...c, product: p, price, subtotal: price * c.quantity };
    });
    const total = items.reduce((s, i) => s + i.subtotal, 0);
    UI.openModal(`
      <div class="modal-head"><div class="modal-title">Your Cart</div><div class="spacer"></div><button class="modal-close" onclick="UI.closeModal()">${icon('x')}</button></div>
      <div class="stack">
        ${items.map(i => `<div class="hstack">
          <div style="flex:1;"><div style="font-weight:600; font-size:13.5px;">${escapeHtml(i.product.name)}</div><div class="text-faint" style="font-size:11px;">${i.quantity} × ${fmtMoney(i.price)}</div></div>
          <div class="mono">${fmtMoney(i.subtotal)}</div>
        </div>`).join('')}
      </div>
      <div class="divider"></div>
      <div class="hstack"><strong>Total</strong><div class="spacer"></div><span class="mono" style="font-size:16px; color:var(--accent);">${fmtMoney(total)}</span></div>
      <div class="modal-foot"><button class="btn" onclick="UI.closeModal()">Keep Browsing</button><button class="btn btn-primary" onclick="Portal.checkout(${total})">${icon('bag')} Submit Purchase Request</button></div>
    `);
  },
  checkout(total) {
    const m = this.me();
    const items = DB.cart.map(c => {
      const p = DB.products.find(x => x.id === c.productId);
      const price = p.discount ? Math.round(p.price * (1 - p.discount / 100)) : p.price;
      return { productId: p.id, name: p.name, price, quantity: c.quantity };
    });
    const order = { id: uid('order'), memberId: m.id, items, total, status: 'pending', time: Date.now() };
    DB.orders.unshift(order);
    if (DB.settings.notifyPurchase) pushNotification('purchase_order', 'New purchase order', `${m.name} ordered ${items.length} item(s) — ${fmtMoney(total)}.`, m.id, { orderId: order.id });
    DB.cart = []; saveDB();
    toast('Purchase request sent to your coach', 'success'); UI.closeModal(); this.render('store');
  },

  /* ---------- chat ---------- */
  renderChat() {
    if (!DB.settings.allowChat) return this.disabledState('Group chat is currently closed. Only your coach can post.');
    return `
      <div class="glass" style="padding:16px 18px;">
        <div class="chat-wrap">
          <div class="chat-scroll" id="chatScroll">${DB.messages.map(m => this.msgHTML(m)).join('')}</div>
          <div class="chat-input-row">
            <input type="text" id="chatInput" placeholder="Message the group…">
            <button class="btn btn-primary" onclick="Portal.sendChat()">${icon('msgSend')}</button>
          </div>
        </div>
      </div>
    `;
  },
  msgHTML(m) {
    const mine = m.sender === DB.session.memberId;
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
    if (input) input.addEventListener('keydown', e => { if (e.key === 'Enter') Portal.sendChat(); });
  },
  sendChat() {
    const input = document.getElementById('chatInput'); const text = input.value.trim(); if (!text) return;
    const m = this.me();
    DB.messages.push({ id: uid('msg'), sender: m.id, senderName: m.name, text, mediaURL: null, time: Date.now() });
    if (DB.settings.notifyChat) pushNotification('chat_message', 'New chat message', `${m.name}: "${text}"`, m.id);
    saveDB(); input.value = ''; this.render('chat');
  },

  /* ---------- notifications ---------- */
  renderNotifications() {
    const m = this.me();
    const list = DB.notifications.filter(n => n.memberId === m.id);
    return list.length ? list.map(n => this.notifCard(n, true)).join('') : `<div class="empty-state">${icon('bell')}<h4>Nothing new</h4></div>`;
  },
  notifCard(n, clickable) {
    const iconMap = { purchase_order: 'bag', training_request: 'dumbbell', chat_message: 'chat', expiry_reminder: 'hourglass', expired_alert: 'flag', system_message: 'bell' };
    return `<div class="glass list-card ${n.read ? '' : 'unread'}" ${clickable ? `onclick="Portal.readNotif('${n.id}')"` : ''}>
      <div class="icon-chip">${icon(iconMap[n.type] || 'bell')}</div>
      <div class="body"><div class="row1"><span class="title">${escapeHtml(n.title)}</span><span class="time">${timeAgo(n.time)}</span></div><div class="desc">${escapeHtml(n.body)}</div></div>
    </div>`;
  },
  readNotif(id) { const n = DB.notifications.find(x => x.id === id); n.read = true; saveDB(); App.refreshBadges(); this.render('notifications'); },

  /* ---------- profile ---------- */
  renderProfile() {
    const m = this.me();
    return `
      <div class="glass" style="padding:22px; max-width:520px;">
        <div class="hstack" style="margin-bottom:18px;">${avatarHTML(m.name, m.photo, 56)}<div><div style="font-weight:700; font-size:16px;">${escapeHtml(m.name)}</div><div class="text-faint mono" style="font-size:12px;">${m.phone}</div></div></div>
        <div class="field"><label>Full name</label><input type="text" id="prName" value="${escapeHtml(m.name)}"></div>
        <div class="field"><label>Phone</label><input type="tel" id="prPhone" value="${m.phone}"></div>
        <div class="field"><label>Profile photo</label><input type="file" accept="image/*" id="prPhoto"></div>
        <button class="btn btn-primary" onclick="Portal.saveProfile()">Save Changes</button>
      </div>
    `;
  },
  async saveProfile() {
    const m = this.me();
    m.name = document.getElementById('prName').value.trim() || m.name;
    m.phone = document.getElementById('prPhone').value.trim() || m.phone;
    const file = document.getElementById('prPhoto').files[0];
    if (file) m.photo = await fileToDataURL(file);
    saveDB(); toast('Profile updated', 'success'); App.renderShellIdentity();
  },

  disabledState(msg) {
    return `<div class="empty-state">${icon('info')}<h4>Not available</h4><p>${msg}</p></div>`;
  },
};

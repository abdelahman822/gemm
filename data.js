/* ============================================================
   IRONFLOW — Data Layer
   Storage schema, constants, demo data, persistence helpers
   ============================================================ */

const DB_KEY = 'ironflow_db_v1';

const STATUS = { ACTIVE: 'active', NEAR: 'near', EXPIRED: 'expired' };

const BACKGROUND_PRESETS = [
  { id: 'nebula', label: 'Nebula Glow', type: 'color', css: 'linear-gradient(135deg,#7c9eff,#b98cff)' },
  { id: 'ember', label: 'Ember Heat', type: 'color', css: 'linear-gradient(135deg,#fb7185,#fbbf24)' },
  { id: 'void', label: 'Void Night', type: 'color', css: '#05070d' },
  { id: 'mountain-1', label: 'Mountain Dawn', type: 'image', src: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80' },
  { id: 'mountain-2', label: 'Alpine Peaks', type: 'image', src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=80' },
  { id: 'mountain-3', label: 'Snow Ridge', type: 'image', src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=80' },
  { id: 'forest-1', label: 'Forest Mist', type: 'image', src: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=80' },
  { id: 'forest-2', label: 'Pine Valley', type: 'image', src: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?auto=format&fit=crop&w=1600&q=80' },
  { id: 'lake-1', label: 'Lake Calm', type: 'image', src: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1600&q=80' },
  { id: 'lake-2', label: 'Mountain Lake', type: 'image', src: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80' },
  
  { id: 'desert-2', label: 'Golden Dunes', type: 'image', src: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1600&q=80' },
  { id: 'coast-1', label: 'Coastal Breeze', type: 'image', src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80' },
  { id: 'coast-2', label: 'Ocean View', type: 'image', src: 'https://images.unsplash.com/photo-1471922694854-ff1b63b20054?auto=format&fit=crop&w=1600&q=80' },
  { id: 'sunset-1', label: 'Sunset Ridge', type: 'image', src: 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=1600&q=80' },
  { id: 'sunset-2', label: 'Golden Hour', type: 'image', src: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1600&q=80' },
  { id: 'gym-1', label: 'Gym Energy', type: 'image', src: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1600&q=80' },
  { id: 'gym-2', label: 'Strength Studio', type: 'image', src: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1600&q=80' },
  { id: 'gym-3', label: 'Training Floor', type: 'image', src: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1600&q=80' },
  { id: 'gym-4', label: 'Athlete Focus', type: 'image', src: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1600&q=80' },
  { id: 'mountain-4', label: 'Foggy Ridge', type: 'image', src: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?ixid=MnwxMjA3fDB8MHxzZWFyY2h8MXx8bW91bnRhaW5zfGVufDB8fHx8MTYw&auto=format&fit=crop&w=1600&q=80' },
  { id: 'coast-3', label: 'Cliff View', type: 'image', src: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1600&q=80' },
];

const STATUS_META = {
  active:  { label: 'Active',      color: 'var(--active)',  icon: 'bolt' },
  near:    { label: 'Near-Expiry', color: 'var(--near)',    icon: 'hourglass' },
  expired: { label: 'Expired',     color: 'var(--expired)', icon: 'flag' },
};

const MUSCLE_GROUPS = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Full Body', 'Cardio'];
const PRODUCT_CATEGORIES = ['Supplements', 'Apparel', 'Equipment', 'Accessories', 'Recovery'];
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/* ---------- id / date helpers ---------- */
function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
function randomCode(len = 8) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let out = '';
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}
function isoDate(d) { return d.toISOString().slice(0, 10); }
function addDays(dateStr, days) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return isoDate(d);
}
function addMonths(dateStr, months) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setMonth(d.getMonth() + Number(months));
  return isoDate(d);
}
function calcDaysRemaining(endDate) {
  const today = new Date(isoDate(new Date()) + 'T00:00:00');
  const end = new Date(endDate + 'T00:00:00');
  return Math.round((end - today) / 86400000);
}
function statusFromDays(days) {
  if (days > 7) return STATUS.ACTIVE;
  if (days >= 1) return STATUS.NEAR;
  return STATUS.EXPIRED;
}
function fmtMoney(n) {
  return `EGP ${Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}
function fmtDate(d) {
  if (!d) return '—';
  return new Date(d + 'T00:00:00').toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
}
function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`;
  const dd = Math.floor(h / 24); return `${dd}d ago`;
}
function initials(name) {
  return name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
}

/* ---------- persistence ---------- */
function saveDB() { localStorage.setItem(DB_KEY, JSON.stringify(DB)); }
function loadDB() {
  const raw = localStorage.getItem(DB_KEY);
  return raw ? JSON.parse(raw) : null;
}

/* ---------- demo data generation ---------- */
const FIRST_NAMES = ['Omar', 'Yasmin', 'Karim', 'Nour', 'Ahmed', 'Layla', 'Hassan', 'Mariam', 'Youssef', 'Salma',
  'Tarek', 'Dina', 'Ziad', 'Rana', 'Amr', 'Heba', 'Sherif', 'Farida', 'Mostafa', 'Aya', 'Khaled', 'Nadine', 'Mahmoud', 'Reem'];
const LAST_NAMES = ['El-Sayed', 'Hassan', 'Fathy', 'Abdallah', 'Nasser', 'Kamal', 'Ibrahim', 'Adel', 'Sami', 'Farouk',
  'Mansour', 'Rashid', 'Zaki', 'Aziz', 'Gaber'];

function randomName() {
  return `${FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)]} ${LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)]}`;
}
function randomPhone() { return '01' + Math.floor(100000000 + Math.random() * 899999999).toString().slice(0, 9); }

function buildDemoData() {
  const today = isoDate(new Date());
  const members = [];

  // status distribution: 9 active, 6 near-expiry, 6 expired, across various durations
  const plan = [
    ...Array(9).fill('active'), ...Array(6).fill('near'), ...Array(6).fill('expired'),
  ];

  plan.forEach((want, i) => {
    const months = [1, 1, 3, 6][Math.floor(Math.random() * 4)];
    const priceMonthly = [600, 750, 900, 1200][Math.floor(Math.random() * 4)];
    let startOffset, endDaysFromToday;
    if (want === 'active') endDaysFromToday = 8 + Math.floor(Math.random() * 50);
    else if (want === 'near') endDaysFromToday = 1 + Math.floor(Math.random() * 7);
    else endDaysFromToday = -Math.floor(Math.random() * 40);

    const endDate = addDays(today, endDaysFromToday);
    startOffset = -(months * 30) + endDaysFromToday;
    const startDate = addDays(today, startOffset);
    const base = priceMonthly * months;
    const paid = want === 'expired' ? Math.round(base * (Math.random() * 0.6 + 0.2))
      : Math.round(base * (Math.random() < 0.6 ? 1 : 0.7));
    const name = randomName();

    members.push({
      id: uid('mem'),
      name, phone: randomPhone(),
      photo: null,
      regType: 'monthly',
      startDate, months, endDate,
      basePrice: base, paid, balance: Math.max(0, base - paid),
      status: statusFromDays(calcDaysRemaining(endDate)),
      notes: i % 5 === 0 ? 'Prefers evening sessions.' : '',
      code: randomCode(8),
    });
  });

  const dailyRegs = [];
  for (let i = 0; i < 5; i++) {
    const base = 100;
    const paid = base;
    dailyRegs.push({
      id: uid('day'), name: randomName(), phone: randomPhone(),
      date: addDays(today, -Math.floor(Math.random() * 5)),
      basePrice: base, paid, balance: base - paid, notes: '',
    });
  }

  const stores = [
    { id: uid('store'), name: 'IronFlow Nutrition', image: null, description: 'Supplements & recovery essentials.' },
    { id: uid('store'), name: 'IronFlow Gear', image: null, description: 'Apparel and training accessories.' },
  ];

  const productSeed = [
    { name: 'Whey Protein 2kg', price: 1450, category: 'Supplements', stock: 24, storeIdx: 0, discount: 0 },
    { name: 'Creatine Monohydrate 300g', price: 480, category: 'Supplements', stock: 40, storeIdx: 0, discount: 10 },
    { name: 'BCAA Recovery Blend', price: 620, category: 'Recovery', stock: 15, storeIdx: 0, discount: 0 },
    { name: 'Pre-Workout Ignite', price: 550, category: 'Supplements', stock: 30, storeIdx: 0, discount: 0 },
    { name: 'IronFlow Training Tee', price: 380, category: 'Apparel', stock: 50, storeIdx: 1, discount: 0 },
    { name: 'Lifting Straps', price: 220, category: 'Accessories', stock: 35, storeIdx: 1, discount: 0 },
    { name: 'Resistance Bands Set', price: 340, category: 'Equipment', stock: 20, storeIdx: 1, discount: 15 },
    { name: 'Shaker Bottle 700ml', price: 150, category: 'Accessories', stock: 60, storeIdx: 1, discount: 0 },
    { name: 'Foam Roller', price: 410, category: 'Recovery', stock: 12, storeIdx: 1, discount: 0 },
    { name: 'Gym Duffel Bag', price: 890, category: 'Apparel', stock: 10, storeIdx: 1, discount: 0 },
  ];
  const products = productSeed.map(p => ({
    id: uid('prod'), storeId: stores[p.storeIdx].id, name: p.name, price: p.price,
    image: null, desc: `Premium ${p.name.toLowerCase()} for serious training.`,
    stock: p.stock, category: p.category, discount: p.discount,
  }));

  const exerciseBank = [
    { name: 'Barbell Back Squat', group: 'Legs' }, { name: 'Bench Press', group: 'Chest' },
    { name: 'Deadlift', group: 'Back' }, { name: 'Pull-Up', group: 'Back' },
    { name: 'Overhead Press', group: 'Shoulders' }, { name: 'Barbell Row', group: 'Back' },
    { name: 'Dumbbell Lunge', group: 'Legs' }, { name: 'Plank', group: 'Core' },
    { name: 'Bicep Curl', group: 'Arms' }, { name: 'Treadmill Intervals', group: 'Cardio' },
  ];

  const trainingPlans = [];
  members.slice(0, 6).forEach((m, i) => {
    const picks = [exerciseBank[i % exerciseBank.length], exerciseBank[(i + 3) % exerciseBank.length], exerciseBank[(i + 5) % exerciseBank.length]];
    trainingPlans.push({
      id: uid('plan'), memberId: m.id, tier: i % 2 === 0 ? 'free' : 'paid',
      title: `${WEEKDAYS[i % 7]} Session`,
      day: WEEKDAYS[i % 7],
      exercises: picks.map(p => ({
        id: uid('ex'), name: p.name, group: p.group, image: null,
        desc: `Focus on controlled tempo and full range of motion.`,
        sets: 4, reps: 10, rest: 90,
      })),
      dateSent: Date.now() - i * 86400000,
    });
  });

  const messages = [
    { id: uid('msg'), sender: 'admin', senderName: 'Hamza', text: 'Welcome to IronFlow! Group chat is open — feel free to share progress pics 💪', mediaURL: null, time: Date.now() - 3 * 86400000 },
    { id: uid('msg'), sender: members[0].id, senderName: members[0].name, text: 'Just hit a new deadlift PR!', mediaURL: null, time: Date.now() - 2 * 86400000 },
    { id: uid('msg'), sender: 'admin', senderName: 'Hamza', text: 'Let’s go! 🔥 Keep that form tight.', mediaURL: null, time: Date.now() - 2 * 86400000 + 60000 },
    { id: uid('msg'), sender: members[2] ? members[2].id : members[0].id, senderName: members[2] ? members[2].name : members[0].name, text: 'Anyone free for a 6am session tomorrow?', mediaURL: null, time: Date.now() - 5 * 3600000 },
  ];

  const notifications = [];
  members.forEach(m => {
    const days = calcDaysRemaining(m.endDate);
    if (m.status === STATUS.NEAR) {
      notifications.push({
        id: uid('ntf'), type: 'expiry_reminder', title: 'Subscription ending soon',
        body: `${m.name}'s subscription ends in ${days} day${days === 1 ? '' : 's'}.`,
        time: Date.now() - Math.floor(Math.random() * 2) * 86400000, memberId: m.id, read: Math.random() < 0.4,
      });
    } else if (m.status === STATUS.EXPIRED) {
      notifications.push({
        id: uid('ntf'), type: 'expired_alert', title: 'Subscription expired',
        body: `${m.name}'s subscription expired ${Math.abs(days)} day${Math.abs(days) === 1 ? '' : 's'} ago.`,
        time: Date.now() - Math.floor(Math.random() * 3) * 86400000, memberId: m.id, read: Math.random() < 0.3,
      });
    }
  });
  notifications.push({
    id: uid('ntf'), type: 'chat_message', title: 'New chat message',
    body: `${members[0].name}: "Just hit a new deadlift PR!"`, time: Date.now() - 2 * 86400000,
    memberId: members[0].id, read: false,
  });
  notifications.push({
    id: uid('ntf'), type: 'training_request', title: 'Custom workout request',
    body: `${members[3] ? members[3].name : members[0].name} requested a mobility-focused plan.`,
    time: Date.now() - 6 * 3600000, memberId: members[3] ? members[3].id : members[0].id, read: false,
  });

  const cartOrders = [
    {
      id: uid('order'), memberId: members[1].id, items: [
        { productId: products[0].id, name: products[0].name, price: products[0].price, quantity: 2 },
        { productId: products[3].id, name: products[3].name, price: products[3].price, quantity: 1 },
      ], total: products[0].price * 2 + products[3].price, status: 'pending', time: Date.now() - 4 * 3600000,
    },
  ];
  cartOrders.forEach(o => {
    notifications.push({
      id: uid('ntf'), type: 'purchase_order', title: 'New purchase order',
      body: `${members.find(m => m.id === o.memberId).name} ordered ${o.items.length} item(s) — ${fmtMoney(o.total)}.`,
      time: o.time, memberId: o.memberId, read: false, orderId: o.id,
    });
  });

  notifications.sort((a, b) => b.time - a.time);

  return {
    members, dailyRegs, notifications, messages, trainingPlans, products, stores,
    orders: cartOrders,
    cart: [],
    session: { role: null, memberId: null },
    settings: {
      accessCode: '2026',
      theme: { bg: 'nebula', accent: 'periwinkle', mode: 'dark', glass: 0.06, backgroundMode: 'color', backgroundImage: 'nebula' },
      allowChat: true, allowStore: true, allowTraining: true, allowEntry: true,
      notifyExpiry: true, notifyPurchase: true, notifyTraining: true, notifyChat: true,
      musicEnabled: true,
      gymName: 'IronFlow',
    },
  };
}

let DB = loadDB() || buildDemoData();
if (!loadDB()) saveDB();

// User-requested purge: remove all members and products and related records.
// This forces the live DB to have zero members/products regardless of demo seed.
// WARNING: This will overwrite any existing data in localStorage for this app.
DB.members = [];
DB.products = [];
DB.notifications = [];
DB.messages = [];
DB.trainingPlans = [];
DB.orders = [];
DB.cart = [];
saveDB();

function resetDemoData() {
  DB = buildDemoData();
  saveDB();
}

function updateAllStatuses() {
  DB.members.forEach(m => {
    const days = calcDaysRemaining(m.endDate);
    const newStatus = statusFromDays(days);
    if (newStatus !== m.status) {
      m.status = newStatus;
      if (newStatus === STATUS.NEAR && DB.settings.notifyExpiry) {
        pushNotification('expiry_reminder', 'Subscription ending soon', `${m.name}'s subscription ends in ${days} day${days === 1 ? '' : 's'}.`, m.id);
      } else if (newStatus === STATUS.EXPIRED && DB.settings.notifyExpiry) {
        pushNotification('expired_alert', 'Subscription expired', `${m.name}'s subscription has expired.`, m.id);
      }
    }
  });
  saveDB();
}

function pushNotification(type, title, body, memberId, extra = {}) {
  DB.notifications.unshift({ id: uid('ntf'), type, title, body, time: Date.now(), memberId, read: false, ...extra });
  saveDB();
}

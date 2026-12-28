/* MGFC Fast Food — Unified Web Page + PWA + Android APK Frontend
 * Works seamlessly with the zero-config Node.js cloud server (NO Firebase needed!)
 * and falls back gracefully to offline localStorage inside the APK when offline.
 */
'use strict';

const DEFAULT_SETTINGS = {
  restaurantNameUr: 'ایم جی ایف سی فاسٹ فوڈ',
  restaurantNameEn: 'MGFC Fast Food',
  taglineUr: 'زنگر، شوارما، پراٹھا رول اور نان پیزا — تازہ تیار شدہ، سیدھا واٹس ایپ پر آرڈر کریں!',
  whatsappNumber: '03051685287',
  easypaisaNumber: '03051685287',
  easypaisaName: 'نبیل احمد',
  easypaisaNameEn: 'Nabeel Ahmed',
  deliveryFee: 0,
  deliveryTime: '25 - 35 منٹ',
  isOpen: true,
  address: 'پاکستان'
};

const DEFAULT_MENU = [
  { id: 'shami-burger', nameUr: 'شامی برگر', nameEn: 'Shami Burger', category: 'burgers', price: 150, image: 'assets/shami.jpg', desc: 'سپیشل شامی کباب، سلاد اور مزیدار چٹنی', available: true, popular: false },
  { id: 'double-anda-burger', nameUr: 'ڈبل انڈا برگر', nameEn: 'Double Anda Burger', category: 'burgers', price: 200, image: 'assets/shami.jpg', desc: 'ڈبل فرائی انڈا، شامی پیٹی اور گرین چٹنی', available: true, popular: false },
  { id: 'patty-burger', nameUr: 'پیٹی برگر', nameEn: 'Patty Burger', category: 'burgers', price: 250, image: 'assets/zinger.jpg', desc: 'جوسی چکن پیٹی، چیز اور خاص سوس کے ساتھ', available: true, popular: false },
  { id: 'chicken-lapeta-burger', nameUr: 'چکن لپیٹا برگر', nameEn: 'Chicken Lapeta Burger', category: 'burgers', price: 280, image: 'assets/shami.jpg', desc: 'انڈے میں لپٹا ہوا سپیشل چکن برگر', available: true, popular: true },
  { id: 'zinger-burger', nameUr: 'زنگر برگر', nameEn: 'Zinger Burger', category: 'burgers', price: 280, image: 'assets/zinger.jpg', desc: 'کرسپی فرائیڈ زنگر، سلاد اور مایو سوس', available: true, popular: true },

  { id: 'chicken-shawarma', nameUr: 'چکن شوارما', nameEn: 'Chicken Shawarma', category: 'shawarma', price: 200, image: 'assets/shawarma.jpg', desc: 'گرلڈ چکن، گارلک مایو اور پکلڈ سلاد', available: true, popular: false },
  { id: 'zinger-shawarma', nameUr: 'زنگر شوارما', nameEn: 'Zinger Shawarma', category: 'shawarma', price: 280, image: 'assets/shawarma.jpg', desc: 'کرسپی زنگر سٹرپس اور سپائسی سوس ریپ', available: true, popular: true },
  { id: 'platter-shawarma', nameUr: 'پلیٹر شوارما', nameEn: 'Platter Shawarma', category: 'shawarma', price: 350, image: 'assets/platter.jpg', desc: 'فل لوڈڈ چکن شوارما پلیٹر ڈپ اور پیٹا کے ساتھ', available: true, popular: true },
  { id: 'chicken-paratha-roll', nameUr: 'چکن پراٹھا رول', nameEn: 'Chicken Paratha Roll', category: 'shawarma', price: 250, image: 'assets/paratha.jpg', desc: 'خستہ پراٹھے میں چٹخارے دار چکن رول', available: true, popular: false },
  { id: 'zinger-paratha-roll', nameUr: 'زنگر پراٹھا رول', nameEn: 'Zinger Paratha Roll', category: 'shawarma', price: 300, image: 'assets/paratha.jpg', desc: 'خستہ پراٹھا اور کرسپی زنگر چکن سوس رول', available: true, popular: true },

  { id: 'shami-naan-pizza', nameUr: 'شامی نان پیزا', nameEn: 'Shami Naan Pizza', category: 'pizza', price: 180, image: 'assets/pizza.jpg', desc: 'تازہ نان پر شامی، پیاز، چیز اور تکہ مصالحہ', available: true, popular: false },
  { id: 'chicken-naan-pizza', nameUr: 'چکن نان پیزا', nameEn: 'Chicken Naan Pizza', category: 'pizza', price: 250, image: 'assets/pizza.jpg', desc: 'چکن تکہ چنکس، ڈبل چیز اور سپیشل پیزا سوس', available: true, popular: true },

  { id: 'nuggets-5', nameUr: 'نگٹس (5 پیس)', nameEn: 'Nuggets (5 Pcs)', category: 'sides', price: 150, image: 'assets/nuggets.jpg', desc: '5 گرما گرم گولڈن کرسپی چکن نگٹس', available: true, popular: false },
  { id: 'extra-sauce', nameUr: 'ایکسٹرا سوس', nameEn: 'Extra Sauce', category: 'sides', price: 50, image: 'assets/sauce.jpg', desc: 'سپیشل گارلک مایو / سپائسی چٹنی ڈپ', available: true, popular: false }
];

const STATUS_LABELS = {
  pending: 'پینڈنگ',
  confirmed: 'کنفرم',
  preparing: 'تیار ہو رہا ہے',
  delivered: 'ڈیلیور ہو گیا',
  cancelled: 'کینسل'
};

const TYPE_LABELS = {
  delivery: 'ڈیلیوری',
  takeaway: 'ٹیک اوے',
  'dine-in': 'ڈائن ان'
};

const LS_KEYS = {
  cart: 'mgfc_cart_v1',
  orders: 'mgfc_local_orders_v1',
  menu: 'mgfc_local_menu_v1',
  settings: 'mgfc_local_settings_v1',
  adminToken: 'mgfc_admin_token_v1',
  adminCreds: 'mgfc_local_admin_v1',
  cloudUrl: 'mgfc_cloud_url_v1',
  seq: 'mgfc_local_seq_v1'
};

// Set your live cloud backend URL here once deployed (e.g. 'https://mgfc-fast-food.onrender.com')
const DEFAULT_CLOUD_URL = '';

const state = {
  view: 'menu',
  adminTab: 'orders',
  activeCat: 'all',
  search: '',
  orderType: 'delivery',
  paymentMethod: 'cod',
  settings: loadJson(LS_KEYS.settings, DEFAULT_SETTINGS),
  menu: loadJson(LS_KEYS.menu, DEFAULT_MENU),
  cart: loadJson(LS_KEYS.cart, {}),
  localOrders: loadJson(LS_KEYS.orders, []),
  adminOrders: [],
  adminStats: null,
  adminToken: localStorage.getItem(LS_KEYS.adminToken) || '',
  adminUser: '',
  serverMode: false, // true when connected to Node.js cloud backend
  cloudUrl: (localStorage.getItem(LS_KEYS.cloudUrl) || DEFAULT_CLOUD_URL).replace(/\/+$/, ''),
  lastOrderCount: null
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : JSON.parse(JSON.stringify(fallback));
  } catch {
    return JSON.parse(JSON.stringify(fallback));
  }
}

function saveJson(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function pkPhoneToIntl(num) {
  const digits = String(num || '03051685287').replace(/\D/g, '');
  if (digits.startsWith('92')) return digits;
  if (digits.startsWith('0')) return '92' + digits.slice(1);
  return '92' + digits;
}

function apiBase() {
  if (state.cloudUrl) return state.cloudUrl;
  if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
    return '';
  }
  return '';
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 2600);
}

function openExternal(url) {
  if (window.MGFCNative && typeof window.MGFCNative.openExternal === 'function') {
    window.MGFCNative.openExternal(url);
    return;
  }
  window.open(url, '_blank', 'noopener');
}

function copyText(text, label) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(label || 'کاپی ہو گیا!'));
    return;
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); } catch {}
  document.body.removeChild(ta);
  showToast(label || 'کاپی ہو گیا!');
}

function formatDateTime(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString('en-PK', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: true
    });
  } catch {
    return iso || '';
  }
}

function buildOrderWhatsAppUrl(order) {
  const lines = [
    `*🍔 نیا آرڈر — ${state.settings.restaurantNameEn}*`,
    `*آرڈر نمبر:* ${order.id}`,
    `*تاریخ:* ${formatDateTime(order.createdAt)}`,
    ``,
    `*کسٹمر:* ${order.customerName}`,
    `*فون:* ${order.phone}`,
    `*قسم:* ${TYPE_LABELS[order.orderType] || order.orderType}`,
    `*پتہ:* ${order.address}`,
    `*ادائیگی:* ${order.paymentMethod === 'easypaisa' ? `EasyPaisa (${state.settings.easypaisaNumber} - ${state.settings.easypaisaName})` : 'Cash on Delivery'}`
  ];
  if (order.paymentMethod === 'easypaisa' && order.transactionId) {
    lines.push(`*EasyPaisa TID:* ${order.transactionId}`);
  }
  if (order.note) lines.push(`*ہدایات:* ${order.note}`);
  lines.push('', '*آرڈر آئٹمز:*');
  for (const item of order.items) {
    lines.push(`• ${item.nameUr} (${item.nameEn}) x${item.qty} = Rs. ${item.lineTotal}`);
  }
  if (order.deliveryFee > 0) lines.push(`*ڈیلیوری چارجز:* Rs. ${order.deliveryFee}`);
  lines.push(`*کل بل: Rs. ${order.total}*`);
  lines.push('', 'براہِ کرم میرا آرڈر کنفرم کر دیں۔ شکریہ!');
  const intl = pkPhoneToIntl(state.settings.whatsappNumber);
  return `https://wa.me/${intl}?text=${encodeURIComponent(lines.join('\n'))}`;
}

async function detectServer() {
  const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  const base = apiBase();
  if (!isHttp && !base) {
    state.serverMode = false;
    updateSyncBadge();
    return false;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`${base}/api/health`, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error('bad status');
    state.serverMode = true;
    const menuRes = await fetch(`${base}/api/menu`);
    if (menuRes.ok) {
      const data = await menuRes.json();
      if (data.settings) {
        state.settings = data.settings;
        saveJson(LS_KEYS.settings, data.settings);
      }
      if (Array.isArray(data.menu)) {
        state.menu = data.menu;
        saveJson(LS_KEYS.menu, data.menu);
      }
    }
  } catch {
    state.serverMode = false;
  }
  updateSyncBadge();
  renderSettings();
  renderMenu();
  renderCart();
  return state.serverMode;
}

function updateSyncBadge() {
  const badge = document.getElementById('syncStatusBadge');
  const hint = document.getElementById('syncHint');
  if (!badge) return;
  if (state.serverMode) {
    badge.className = 'sync-badge';
    badge.textContent = '● آن لائن سرور سے منسلک (آٹو ہسٹری سیو)';
    if (hint) hint.textContent = 'کہیں سے بھی ایڈمن لاگ ان کر کے آرڈر ہسٹری دیکھیں';
  } else {
    badge.className = 'sync-badge local';
    badge.textContent = '● آف لائن / لوکل موڈ (ڈیٹا اس موبائل میں محفوظ)';
    if (hint) hint.textContent = 'آن لائن ہسٹری سنک کے لیے "ایزی پیسہ و رابطہ" ٹیب میں سرور URL لگائیں';
  }
}

function renderSettings() {
  const s = state.settings;
  const intl = pkPhoneToIntl(s.whatsappNumber);
  const generalWa = `https://wa.me/${intl}?text=${encodeURIComponent(`السلام علیکم! مجھے ${s.restaurantNameEn} کے مینو سے آرڈر کرنا ہے۔`)}`;

  document.getElementById('headerName').textContent = s.restaurantNameUr;
  document.getElementById('headerPhone').textContent = s.whatsappNumber;
  document.getElementById('heroTitle').textContent = s.restaurantNameUr;
  document.getElementById('heroSub').textContent = s.taglineUr || DEFAULT_SETTINGS.taglineUr;
  document.getElementById('heroEpNum').textContent = s.easypaisaNumber;
  document.getElementById('heroEpName').textContent = `نام: ${s.easypaisaName}`;
  document.getElementById('infoDeliveryTime').textContent = s.deliveryTime || '25 - 35 منٹ';
  document.getElementById('infoWaNum').textContent = s.whatsappNumber;
  document.getElementById('infoEpName').textContent = s.easypaisaName;
  document.getElementById('payEpNum').textContent = s.easypaisaNumber;
  document.getElementById('payEpName').textContent = `اکاؤنٹ کا نام: ${s.easypaisaName} (${s.easypaisaNameEn || 'Nabeel Ahmed'})`;
  document.getElementById('drawerEpNum').textContent = s.easypaisaNumber;
  document.getElementById('drawerEpName').textContent = `نام: ${s.easypaisaName}`;

  document.getElementById('openDot').classList.toggle('closed', !s.isOpen);
  document.getElementById('openLabel').textContent = s.isOpen ? 'ابھی کھلا ہے' : 'ابھی بند ہے';

  ['headerWaBtn', 'heroWaBtn', 'contactWaBtn', 'waFloatBtn'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.href = generalWa;
  });
  const callBtn = document.getElementById('contactCallBtn');
  if (callBtn) {
    callBtn.href = `tel:${s.whatsappNumber.replace(/\D/g, '')}`;
    callBtn.innerHTML = `📞 کال کریں (<span class="ltr">${esc(s.whatsappNumber)}</span>)`;
  }

  // Hide APK download link when running inside the APK itself
  const isLocalFile = window.location.protocol === 'file:';
  const apkBtn = document.getElementById('downloadApkBtn');
  if (apkBtn) apkBtn.classList.toggle('hidden', isLocalFile);

  const cloudInput = document.getElementById('cloudServerInput');
  if (cloudInput && !cloudInput.value) cloudInput.value = state.cloudUrl;
}

function renderMenu() {
  const grid = document.getElementById('menuGrid');
  if (!grid) return;
  const q = state.search.trim().toLowerCase();
  const filtered = state.menu.filter(item => {
    const catOk = state.activeCat === 'all' || item.category === state.activeCat;
    const searchOk = !q ||
      (item.nameUr || '').toLowerCase().includes(q) ||
      (item.nameEn || '').toLowerCase().includes(q) ||
      (item.desc || '').toLowerCase().includes(q);
    return catOk && searchOk;
  });

  const allChip = document.querySelector('#categoryChips .chip[data-cat="all"]');
  if (allChip) allChip.textContent = `سب آئٹمز (${state.menu.length})`;

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="panel" style="grid-column:1/-1;text-align:center;">کوئی آئٹم نہیں ملا۔</div>`;
    return;
  }

  grid.innerHTML = filtered.map(item => {
    const qty = state.cart[item.id] || 0;
    const badge = !item.available
      ? `<span class="tag-badge sold-out">ختم ہے</span>`
      : (item.popular ? `<span class="tag-badge">🔥 مشہور</span>` : '');
    const actionHtml = !item.available
      ? `<button class="add-btn" disabled type="button">دستیاب نہیں</button>`
      : qty > 0
        ? `<div class="qty-control">
            <button type="button" data-dec="${esc(item.id)}">−</button>
            <span>${qty}</span>
            <button type="button" data-inc="${esc(item.id)}">+</button>
          </div>`
        : `<button class="add-btn" type="button" data-inc="${esc(item.id)}">+ شامل کریں</button>`;

    return `
      <article class="food-card ${item.available ? '' : 'unavailable'}">
        <div class="food-img-wrap">
          <img src="${esc(item.image || 'assets/zinger.jpg')}" alt="${esc(item.nameEn)}" loading="lazy" />
          ${badge}
          <span class="price-tag ltr">Rs. ${Number(item.price)}</span>
        </div>
        <div class="food-body">
          <h3 class="food-title-ur">${esc(item.nameUr)}</h3>
          <div class="food-title-en ltr">${esc(item.nameEn)}</div>
          <p class="food-desc">${esc(item.desc || '')}</p>
          <div class="food-footer">
            <span class="food-price ltr">Rs. ${Number(item.price)}</span>
            ${actionHtml}
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function getCartEntries() {
  const entries = [];
  for (const [id, qty] of Object.entries(state.cart)) {
    if (qty <= 0) continue;
    const item = state.menu.find(m => m.id === id);
    if (!item) continue;
    entries.push({ ...item, qty, lineTotal: item.price * qty });
  }
  return entries;
}

function renderCart() {
  const entries = getCartEntries();
  const count = entries.reduce((s, e) => s + e.qty, 0);
  const subtotal = entries.reduce((s, e) => s + e.lineTotal, 0);
  const deliveryFee = state.orderType === 'delivery' && count > 0 ? Number(state.settings.deliveryFee || 0) : 0;
  const total = subtotal + deliveryFee;

  document.getElementById('headerCartCount').textContent = count;

  const bar = document.getElementById('floatingCartBar');
  if (bar) {
    bar.classList.toggle('hidden', count === 0 || state.view !== 'menu');
    document.getElementById('floatCartText').textContent = `${count} آئٹم منتخب`;
    document.getElementById('floatCartTotal').textContent = `کل بل: Rs. ${total}`;
  }

  const container = document.getElementById('cartItemsContainer');
  const formSec = document.getElementById('checkoutFormSection');
  const placeBtn = document.getElementById('placeOrderBtn');

  if (entries.length === 0) {
    container.innerHTML = `<div style="text-align:center;padding:30px 10px;color:var(--muted);">
      <div style="font-size:40px;margin-bottom:8px;">🛒</div>
      آپ کا کارٹ خالی ہے۔ مینو سے آئٹمز شامل کریں۔
    </div>`;
    formSec.classList.add('hidden');
    placeBtn.disabled = true;
    placeBtn.style.opacity = '0.5';
  } else {
    container.innerHTML = entries.map(e => `
      <div class="cart-item">
        <div>
          <div class="cart-item-title">${esc(e.nameUr)}</div>
          <div class="cart-item-sub ltr">Rs. ${e.price} × ${e.qty} = Rs. ${e.lineTotal}</div>
        </div>
        <div class="qty-control">
          <button type="button" data-dec="${esc(e.id)}">−</button>
          <span>${e.qty}</span>
          <button type="button" data-inc="${esc(e.id)}">+</button>
        </div>
      </div>
    `).join('');
    formSec.classList.remove('hidden');
    placeBtn.disabled = false;
    placeBtn.style.opacity = '1';
  }

  document.getElementById('drawerSubtotal').textContent = `Rs. ${subtotal}`;
  document.getElementById('drawerDelivery').textContent = deliveryFee === 0 ? 'فری' : `Rs. ${deliveryFee}`;
  document.getElementById('drawerTotal').textContent = `Rs. ${total}`;
  document.getElementById('addressFieldWrap').classList.toggle('hidden', state.orderType !== 'delivery');
  document.getElementById('epCheckoutBox').classList.toggle('hidden', state.paymentMethod !== 'easypaisa');
}

function updateQty(id, delta) {
  const next = Math.max(0, (state.cart[id] || 0) + delta);
  if (next === 0) delete state.cart[id];
  else state.cart[id] = next;
  saveJson(LS_KEYS.cart, state.cart);
  renderMenu();
  renderCart();
}

function switchView(view) {
  state.view = view;
  ['menu', 'track', 'payment', 'admin'].forEach(v => {
    document.getElementById(`view-${v}`).classList.toggle('hidden', v !== view);
  });
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === view);
  });
  renderCart();
  if (view === 'track') renderLocalOrders();
  if (view === 'admin') openAdminView();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function placeOrder() {
  const entries = getCartEntries();
  if (entries.length === 0) return showToast('کارٹ خالی ہے!');

  const customerName = document.getElementById('custName').value.trim();
  const phone = document.getElementById('custPhone').value.trim();
  const address = document.getElementById('custAddress').value.trim();
  const note = document.getElementById('custNote').value.trim();
  const transactionId = document.getElementById('custTid').value.trim();

  if (!customerName || !phone) {
    return showToast('براہِ کرم نام اور فون نمبر درج کریں۔');
  }
  if (state.orderType === 'delivery' && !address) {
    return showToast('براہِ کرم ڈیلیوری ایڈریس لکھیں۔');
  }

  const btn = document.getElementById('placeOrderBtn');
  btn.disabled = true;
  btn.textContent = 'آرڈر محفوظ ہو رہا ہے...';

  const payload = {
    customerName, phone, address, note,
    orderType: state.orderType,
    paymentMethod: state.paymentMethod,
    transactionId,
    items: entries.map(e => ({ id: e.id, qty: e.qty }))
  };

  let createdOrder = null;

  if (state.serverMode) {
    try {
      const res = await fetch(`${apiBase()}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      createdOrder = data.order;
    } catch (err) {
      btn.disabled = false;
      btn.textContent = '💬 آرڈر سیو کریں اور واٹس ایپ پر بھیجیں';
      return showToast(err.message || 'سرور سے رابطہ نہیں ہو سکا۔');
    }
  } else {
    // Offline / local fallback inside APK or static preview
    let seq = Number(localStorage.getItem(LS_KEYS.seq) || 1001);
    localStorage.setItem(LS_KEYS.seq, String(seq + 1));
    const subtotal = entries.reduce((s, e) => s + e.lineTotal, 0);
    const deliveryFee = state.orderType === 'delivery' ? Number(state.settings.deliveryFee || 0) : 0;
    createdOrder = {
      id: `MGFC-${seq}`,
      createdAt: new Date().toISOString(),
      customerName,
      phone,
      address: state.orderType === 'delivery' ? address : (state.orderType === 'takeaway' ? 'ٹیک اوے' : 'ڈائن ان'),
      note,
      orderType: state.orderType,
      paymentMethod: state.paymentMethod,
      transactionId: state.paymentMethod === 'easypaisa' ? transactionId : '',
      status: 'pending',
      items: entries.map(e => ({
        id: e.id, nameUr: e.nameUr, nameEn: e.nameEn, price: e.price, qty: e.qty, lineTotal: e.lineTotal
      })),
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee
    };
  }

  state.localOrders.unshift(createdOrder);
  if (state.localOrders.length > 100) state.localOrders = state.localOrders.slice(0, 100);
  saveJson(LS_KEYS.orders, state.localOrders);

  state.cart = {};
  saveJson(LS_KEYS.cart, state.cart);
  renderMenu();
  renderCart();

  document.getElementById('cartDrawerOverlay').classList.add('hidden');
  btn.disabled = false;
  btn.textContent = '💬 آرڈر سیو کریں اور واٹس ایپ پر بھیجیں';

  const waUrl = buildOrderWhatsAppUrl(createdOrder);
  document.getElementById('successOrderId').textContent = createdOrder.id;
  document.getElementById('successOrderTotal').textContent = `Rs. ${createdOrder.total}`;
  const waBtn = document.getElementById('successWaLink');
  waBtn.href = waUrl;
  waBtn.textContent = state.serverMode
    ? '💬 واٹس ایپ پر آرڈر میسج کھولیں'
    : '💬 ابھی واٹس ایپ پر آرڈر بھیجیں (ضروری!)';
  const modalNote = document.querySelector('#successModal p');
  if (modalNote) {
    modalNote.textContent = state.serverMode
      ? 'آپ کا آرڈر آن لائن کلاؤڈ ہسٹری میں محفوظ ہو چکا ہے۔'
      : 'اپنا آرڈر کنفرم کرنے کے لیے نیچے سبز بٹن دبا کر واٹس ایپ پر بھیجیں۔';
  }
  document.getElementById('successModal').classList.remove('hidden');

  // Inside native Android/iOS WebView, open WhatsApp directly without browser popup blocking
  if (window.MGFCNative && typeof window.MGFCNative.openExternal === 'function') {
    setTimeout(() => {
      try { window.MGFCNative.openExternal(waUrl); } catch {}
    }, 350);
  }
}

function renderLocalOrders() {
  const wrap = document.getElementById('myLocalOrders');
  if (!wrap) return;
  if (state.localOrders.length === 0) {
    wrap.innerHTML = `<p style="color:var(--muted);font-size:13px;">ابھی تک اس موبائل سے کوئی آرڈر نہیں کیا گیا۔</p>`;
    return;
  }
  wrap.innerHTML = state.localOrders.slice(0, 15).map(o => `
    <div class="order-card">
      <div class="order-head">
        <span class="order-id ltr">${esc(o.id)}</span>
        <span class="status-pill status-${esc(o.status)}">${esc(STATUS_LABELS[o.status] || o.status)}</span>
      </div>
      <div style="font-size:13px;margin-top:8px;">
        <div><strong>تاریخ:</strong> <span class="ltr">${formatDateTime(o.createdAt)}</span></div>
        <div><strong>کل بل:</strong> <span class="ltr">Rs. ${o.total}</span> (${o.paymentMethod === 'easypaisa' ? 'EasyPaisa' : 'COD'})</div>
        <div style="margin-top:4px;color:var(--muted);">${o.items.map(i => `${esc(i.nameUr)} ×${i.qty}`).join('، ')}</div>
      </div>
    </div>
  `).join('');
}

async function trackOrder(e) {
  e.preventDefault();
  const id = document.getElementById('trackId').value.trim().toUpperCase();
  const phone = document.getElementById('trackPhone').value.trim();
  const resEl = document.getElementById('trackResult');
  resEl.innerHTML = `<p style="color:var(--muted);">تلاش جاری ہے...</p>`;

  let order = null;
  if (state.serverMode) {
    try {
      const r = await fetch(`${apiBase()}/api/orders/track?id=${encodeURIComponent(id)}&phone=${encodeURIComponent(phone)}`);
      const d = await r.json();
      if (r.ok) order = d.order;
    } catch {}
  }
  if (!order) {
    order = state.localOrders.find(o => o.id.toUpperCase() === id);
  }
  if (!order) {
    resEl.innerHTML = `<div class="ep-box" style="background:#fef2f2;border-color:#fecaca;color:#991b1b;">آرڈر نہیں ملا۔ آرڈر نمبر چیک کریں۔</div>`;
    return;
  }
  resEl.innerHTML = `
    <div class="order-card" style="margin-top:12px;background:var(--bg);">
      <div class="order-head">
        <span class="order-id ltr">${esc(order.id)}</span>
        <span class="status-pill status-${esc(order.status)}">${esc(STATUS_LABELS[order.status] || order.status)}</span>
      </div>
      <div class="order-body">
        <div>
          <strong>کسٹمر:</strong> ${esc(order.customerName)}<br />
          <strong>پتہ:</strong> ${esc(order.address)}<br />
          <strong>وقت:</strong> <span class="ltr">${formatDateTime(order.createdAt)}</span>
        </div>
        <div>
          <strong>آئٹمز:</strong>
          <ul class="order-items-list">
            ${order.items.map(i => `<li>${esc(i.nameUr)} ×${i.qty} — <span class="ltr">Rs. ${i.lineTotal}</span></li>`).join('')}
          </ul>
          <strong style="color:var(--brand);display:block;margin-top:6px;">کل بل: <span class="ltr">Rs. ${order.total}</span></strong>
        </div>
      </div>
    </div>
  `;
}

// ============ ADMIN PANEL ============
function getLocalAdminCreds() {
  return loadJson(LS_KEYS.adminCreds, { username: 'admin', pass: 'mgfc1234' });
}

async function openAdminView() {
  if (state.serverMode && state.adminToken) {
    const ok = await loadAdminDashboard();
    if (ok) return;
  } else if (!state.serverMode && state.adminToken === 'local-session') {
    loadLocalAdminDashboard();
    return;
  }
  document.getElementById('adminLoginPanel').classList.remove('hidden');
  document.getElementById('adminDashboardPanel').classList.add('hidden');
}

async function handleAdminLogin(e) {
  e.preventDefault();
  const username = document.getElementById('adminUserInput').value.trim();
  const password = document.getElementById('adminPassInput').value;
  const errEl = document.getElementById('adminLoginError');
  errEl.textContent = '';

  if (state.serverMode) {
    try {
      const res = await fetch(`${apiBase()}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) {
        errEl.textContent = data.error || 'غلط لاگ ان تفصیلات';
        return;
      }
      state.adminToken = data.token;
      state.adminUser = data.username;
      localStorage.setItem(LS_KEYS.adminToken, data.token);
      await loadAdminDashboard();
      showToast('خوش آمدید! آن لائن ہسٹری کھل گئی۔');
    } catch {
      errEl.textContent = 'سرور سے رابطہ نہیں ہو سکا۔';
    }
    return;
  }

  // Local fallback login
  const creds = getLocalAdminCreds();
  if (username === creds.username && password === creds.pass) {
    state.adminToken = 'local-session';
    state.adminUser = creds.username;
    localStorage.setItem(LS_KEYS.adminToken, 'local-session');
    loadLocalAdminDashboard();
    showToast('لوکل ایڈمن موڈ میں لاگ ان ہو گئے!');
  } else {
    errEl.textContent = 'یوزرنیم یا پاس ورڈ غلط ہے۔ (ڈیفالٹ: admin / mgfc1234)';
  }
}

async function loadAdminDashboard() {
  try {
    const res = await fetch(`${apiBase()}/api/admin/dashboard`, {
      headers: { Authorization: `Bearer ${state.adminToken}` }
    });
    if (!res.ok) {
      state.adminToken = '';
      localStorage.removeItem(LS_KEYS.adminToken);
      return false;
    }
    const data = await res.json();
    state.adminUser = data.username;
    state.adminOrders = data.orders || [];
    state.adminStats = data.stats;
    state.menu = data.menu || state.menu;
    state.settings = data.settings || state.settings;
    saveJson(LS_KEYS.menu, state.menu);
    saveJson(LS_KEYS.settings, state.settings);
    showAdminDashboardUI(`لاگ ان: ${data.username} (آن لائن کلاؤڈ سرور)`);
    return true;
  } catch {
    return false;
  }
}

function loadLocalAdminDashboard() {
  const orders = state.localOrders;
  const todayStr = new Date().toISOString().slice(0, 10);
  const active = orders.filter(o => o.status !== 'cancelled');
  const todayOrders = active.filter(o => o.createdAt.slice(0, 10) === todayStr);
  state.adminOrders = orders;
  state.adminStats = {
    totalOrders: orders.length,
    todayOrders: todayOrders.length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    todayRevenue: todayOrders.reduce((s, o) => s + Number(o.total || 0), 0),
    totalRevenue: active.reduce((s, o) => s + Number(o.total || 0), 0)
  };
  showAdminDashboardUI(`لاگ ان: ${state.adminUser || 'admin'} (لوکل ڈیوائس ہسٹری)`);
}

function showAdminDashboardUI(infoText) {
  document.getElementById('adminLoginPanel').classList.add('hidden');
  document.getElementById('adminDashboardPanel').classList.remove('hidden');
  document.getElementById('adminModeInfo').textContent = infoText;
  const warn = document.getElementById('adminCloudWarning');
  if (warn) warn.classList.toggle('hidden', state.serverMode);

  const st = state.adminStats || {};
  document.getElementById('kpiTodayOrders').textContent = st.todayOrders || 0;
  document.getElementById('kpiPendingOrders').textContent = st.pendingOrders || 0;
  document.getElementById('kpiTodayRevenue').textContent = `Rs. ${st.todayRevenue || 0}`;
  document.getElementById('kpiTotalRevenue').textContent = `Rs. ${st.totalRevenue || 0}`;

  renderAdminOrders();
  renderAdminMenu();
  fillAdminSettingsForm();
  document.getElementById('secNewUser').value = state.adminUser || 'admin';
}

function renderAdminOrders() {
  const wrap = document.getElementById('adminOrdersList');
  if (!wrap) return;
  const q = document.getElementById('adminOrderSearch').value.trim().toLowerCase();
  const statusF = document.getElementById('adminStatusFilter').value;
  const dateF = document.getElementById('adminDateFilter').value;
  const now = Date.now();
  const todayStr = new Date().toISOString().slice(0, 10);

  const filtered = state.adminOrders.filter(o => {
    if (statusF !== 'all' && o.status !== statusF) return false;
    if (dateF === 'today' && o.createdAt.slice(0, 10) !== todayStr) return false;
    if (dateF === 'week' && now - new Date(o.createdAt).getTime() > 7 * 86400000) return false;
    if (dateF === 'month' && now - new Date(o.createdAt).getTime() > 30 * 86400000) return false;
    if (q) {
      const hay = `${o.id} ${o.customerName} ${o.phone} ${o.transactionId || ''} ${o.address}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    wrap.innerHTML = `<div style="text-align:center;padding:24px;color:var(--muted);">کوئی آرڈر موجود نہیں۔</div>`;
    return;
  }

  wrap.innerHTML = filtered.map(o => {
    const custWa = `https://wa.me/${pkPhoneToIntl(o.phone)}?text=${encodeURIComponent(
      `السلام علیکم ${o.customerName}! آپ کا ${state.settings.restaurantNameEn} آرڈر ${o.id} (${STATUS_LABELS[o.status] || o.status}) — کل بل Rs. ${o.total}`
    )}`;
    return `
      <div class="order-card">
        <div class="order-head">
          <div>
            <span class="order-id ltr">${esc(o.id)}</span>
            <span style="font-size:12px;color:var(--muted);margin-right:8px;" class="ltr">${formatDateTime(o.createdAt)}</span>
          </div>
          <span class="status-pill status-${esc(o.status)}">${esc(STATUS_LABELS[o.status] || o.status)}</span>
        </div>
        <div class="order-body">
          <div>
            <strong>کسٹمر:</strong> ${esc(o.customerName)}<br />
            <strong>فون:</strong> <span class="ltr">${esc(o.phone)}</span><br />
            <strong>قسم:</strong> ${esc(TYPE_LABELS[o.orderType] || o.orderType)}<br />
            <strong>پتہ:</strong> ${esc(o.address)}<br />
            <strong>ادائیگی:</strong> ${o.paymentMethod === 'easypaisa' ? `💚 EasyPaisa ${o.transactionId ? `(TID: ${esc(o.transactionId)})` : ''}` : '💵 COD'}
            ${o.note ? `<br /><strong>ہدایات:</strong> ${esc(o.note)}` : ''}
          </div>
          <div>
            <strong>آئٹمز:</strong>
            <ul class="order-items-list">
              ${o.items.map(i => `<li>${esc(i.nameUr)} ×${i.qty} = <span class="ltr">Rs. ${i.lineTotal}</span></li>`).join('')}
            </ul>
            <strong style="color:var(--brand);display:block;margin-top:6px;">کل بل: <span class="ltr">Rs. ${o.total}</span></strong>
          </div>
        </div>
        <div class="order-actions">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <select data-order-status="${esc(o.id)}" style="padding:6px 10px;border-radius:9px;border:1px solid var(--border);font-size:13px;">
              ${Object.entries(STATUS_LABELS).map(([k, v]) => `<option value="${k}" ${o.status === k ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
            <a class="btn btn-wa btn-sm" href="${custWa}" target="_blank" rel="noopener">💬 واٹس ایپ</a>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-del-order="${esc(o.id)}">🗑️ ڈیلیٹ</button>
        </div>
      </div>
    `;
  }).join('');
}

async function updateOrderStatus(id, status) {
  if (state.serverMode) {
    const res = await fetch(`${apiBase()}/api/admin/orders/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${state.adminToken}` },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      await loadAdminDashboard();
      showToast('آرڈر سٹیٹس اپڈیٹ ہو گیا!');
    }
    return;
  }
  const target = state.localOrders.find(o => o.id === id);
  if (target) {
    target.status = status;
    saveJson(LS_KEYS.orders, state.localOrders);
    loadLocalAdminDashboard();
    showToast('آرڈر سٹیٹس اپڈیٹ ہو گیا!');
  }
}

async function deleteOrder(id) {
  if (!confirm(`آرڈر ${id} حذف کریں؟`)) return;
  if (state.serverMode) {
    const res = await fetch(`${apiBase()}/api/admin/orders/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${state.adminToken}` }
    });
    if (res.ok) {
      await loadAdminDashboard();
      showToast('آرڈر حذف کر دیا گیا۔');
    }
    return;
  }
  state.localOrders = state.localOrders.filter(o => o.id !== id);
  saveJson(LS_KEYS.orders, state.localOrders);
  loadLocalAdminDashboard();
  showToast('آرڈر حذف کر دیا گیا۔');
}

function renderAdminMenu() {
  const wrap = document.getElementById('adminMenuList');
  if (!wrap) return;
  wrap.innerHTML = state.menu.map(item => `
    <div class="menu-admin-row">
      <div class="menu-admin-info">
        <img src="${esc(item.image || 'assets/zinger.jpg')}" alt="" />
        <div>
          <strong>${esc(item.nameUr)}</strong>
          <div style="font-size:12px;color:var(--muted);" class="ltr">${esc(item.nameEn)} • Rs. ${item.price} ${item.available ? '• دستیاب' : '• ختم'}</div>
        </div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button class="btn btn-outline btn-sm" type="button" data-toggle-avail="${esc(item.id)}">${item.available ? 'بند کریں' : 'آن کریں'}</button>
        <button class="btn btn-outline btn-sm" type="button" data-edit-item="${esc(item.id)}">ایڈٹ</button>
        <button class="btn btn-outline btn-sm" type="button" data-del-item="${esc(item.id)}">🗑️</button>
      </div>
    </div>
  `).join('');
}

function fillAdminSettingsForm() {
  const s = state.settings;
  document.getElementById('setNameUr').value = s.restaurantNameUr || '';
  document.getElementById('setWaNum').value = s.whatsappNumber || '';
  document.getElementById('setEpNum').value = s.easypaisaNumber || '';
  document.getElementById('setEpName').value = s.easypaisaName || '';
  document.getElementById('setDeliveryFee').value = s.deliveryFee || 0;
  document.getElementById('setDeliveryTime').value = s.deliveryTime || '';
  document.getElementById('setAddress').value = s.address || '';
  document.getElementById('setIsOpen').checked = s.isOpen !== false;
}

async function saveAdminMenuItem(e) {
  e.preventDefault();
  const payload = {
    id: document.getElementById('editItemId').value || undefined,
    nameUr: document.getElementById('editNameUr').value.trim(),
    nameEn: document.getElementById('editNameEn').value.trim(),
    price: Number(document.getElementById('editPrice').value),
    category: document.getElementById('editCategory').value,
    image: document.getElementById('editImage').value,
    desc: document.getElementById('editDesc').value.trim(),
    available: true
  };
  if (state.serverMode) {
    const res = await fetch(`${apiBase()}/api/admin/menu`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${state.adminToken}` },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      state.menu = data.menu;
      saveJson(LS_KEYS.menu, state.menu);
    }
  } else {
    const id = payload.id || `item-${Date.now()}`;
    const idx = state.menu.findIndex(m => m.id === id);
    const full = { ...payload, id };
    if (idx >= 0) state.menu[idx] = { ...state.menu[idx], ...full };
    else state.menu.push(full);
    saveJson(LS_KEYS.menu, state.menu);
  }
  resetMenuForm();
  renderMenu();
  renderAdminMenu();
  showToast('مینو آئٹم محفوظ ہو گیا!');
}

function resetMenuForm() {
  document.getElementById('editItemId').value = '';
  document.getElementById('editNameUr').value = '';
  document.getElementById('editNameEn').value = '';
  document.getElementById('editPrice').value = '';
  document.getElementById('editDesc').value = '';
  document.getElementById('menuFormHeading').textContent = 'نیا آئٹم شامل کریں';
}

async function exportCsv() {
  if (state.serverMode) {
    const res = await fetch(`${apiBase()}/api/admin/orders.csv`, {
      headers: { Authorization: `Bearer ${state.adminToken}` }
    });
    if (!res.ok) return showToast('CSV ڈاؤنلوڈ ناکام ہوا');
    const blob = await res.blob();
    downloadBlob(blob, 'mgfc-orders-history.csv');
    return;
  }
  const headers = ['Order ID', 'Date', 'Customer', 'Phone', 'Type', 'Address', 'Payment', 'TID', 'Items', 'Total', 'Status'];
  const rows = [headers.join(',')];
  for (const o of state.adminOrders) {
    const vals = [
      o.id, o.createdAt, o.customerName, o.phone, o.orderType, o.address,
      o.paymentMethod, o.transactionId || '',
      o.items.map(i => `${i.nameEn} x${i.qty}`).join(' | '),
      o.total, o.status
    ].map(v => `"${String(v ?? '').replace(/"/g, '""')}"`);
    rows.push(vals.join(','));
  }
  downloadBlob(new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' }), 'mgfc-orders-history.csv');
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ============ EVENT WIRING ============
function bindEvents() {
  document.getElementById('brandHomeBtn').addEventListener('click', () => switchView('menu'));
  document.getElementById('openAdminBtn').addEventListener('click', () => switchView('admin'));
  document.getElementById('openCartBtn').addEventListener('click', () => {
    renderCart();
    document.getElementById('cartDrawerOverlay').classList.remove('hidden');
  });
  document.getElementById('floatingCartBar').addEventListener('click', () => {
    renderCart();
    document.getElementById('cartDrawerOverlay').classList.remove('hidden');
  });
  document.getElementById('closeCartBtn').addEventListener('click', () => {
    document.getElementById('cartDrawerOverlay').classList.add('hidden');
  });
  document.getElementById('cartDrawerOverlay').addEventListener('click', e => {
    if (e.target.id === 'cartDrawerOverlay') e.target.classList.add('hidden');
  });
  document.getElementById('scrollToMenuBtn').addEventListener('click', () => {
    document.getElementById('menuStart').scrollIntoView({ behavior: 'smooth' });
  });

  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.querySelectorAll('#categoryChips .chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('#categoryChips .chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      state.activeCat = chip.dataset.cat;
      renderMenu();
    });
  });

  document.getElementById('menuSearch').addEventListener('input', e => {
    state.search = e.target.value;
    renderMenu();
  });

  document.body.addEventListener('click', e => {
    const inc = e.target.closest('[data-inc]');
    if (inc) return updateQty(inc.dataset.inc, 1);
    const dec = e.target.closest('[data-dec]');
    if (dec) return updateQty(dec.dataset.dec, -1);

    const delOrder = e.target.closest('[data-del-order]');
    if (delOrder) return deleteOrder(delOrder.dataset.delOrder);

    const editItem = e.target.closest('[data-edit-item]');
    if (editItem) {
      const item = state.menu.find(m => m.id === editItem.dataset.editItem);
      if (item) {
        document.getElementById('editItemId').value = item.id;
        document.getElementById('editNameUr').value = item.nameUr;
        document.getElementById('editNameEn').value = item.nameEn;
        document.getElementById('editPrice').value = item.price;
        document.getElementById('editCategory').value = item.category;
        document.getElementById('editImage').value = item.image || 'assets/zinger.jpg';
        document.getElementById('editDesc').value = item.desc || '';
        document.getElementById('menuFormHeading').textContent = `ایڈٹ کریں: ${item.nameUr}`;
      }
      return;
    }

    const toggleAvail = e.target.closest('[data-toggle-avail]');
    if (toggleAvail) {
      const item = state.menu.find(m => m.id === toggleAvail.dataset.toggleAvail);
      if (!item) return;
      item.available = !item.available;
      if (state.serverMode) {
        fetch(`${apiBase()}/api/admin/menu`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${state.adminToken}` },
          body: JSON.stringify(item)
        });
      }
      saveJson(LS_KEYS.menu, state.menu);
      renderMenu();
      renderAdminMenu();
      showToast(item.available ? 'آئٹم دستیاب ہو گیا' : 'آئٹم بند کر دیا گیا');
      return;
    }

    const delItem = e.target.closest('[data-del-item]');
    if (delItem) {
      const id = delItem.dataset.delItem;
      if (!confirm('یہ آئٹم مینو سے حذف کریں؟')) return;
      if (state.serverMode) {
        fetch(`${apiBase()}/api/admin/menu/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${state.adminToken}` }
        });
      }
      state.menu = state.menu.filter(m => m.id !== id);
      saveJson(LS_KEYS.menu, state.menu);
      renderMenu();
      renderAdminMenu();
      showToast('آئٹم حذف ہو گیا');
    }
  });

  document.body.addEventListener('change', e => {
    const sel = e.target.closest('[data-order-status]');
    if (sel) updateOrderStatus(sel.dataset.orderStatus, sel.value);
  });

  document.querySelectorAll('#orderTypeGroup .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#orderTypeGroup .seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.orderType = btn.dataset.type;
      renderCart();
    });
  });

  document.querySelectorAll('#paymentMethodGroup .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#paymentMethodGroup .seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.paymentMethod = btn.dataset.pay;
      renderCart();
    });
  });

  document.getElementById('copyEpMainBtn').addEventListener('click', () => {
    copyText(state.settings.easypaisaNumber, 'ایزی پیسہ نمبر کاپی ہو گیا!');
  });
  document.getElementById('copyEpDrawerBtn').addEventListener('click', () => {
    copyText(state.settings.easypaisaNumber, 'ایزی پیسہ نمبر کاپی ہو گیا!');
  });

  document.getElementById('placeOrderBtn').addEventListener('click', placeOrder);
  document.getElementById('closeSuccessModalBtn').addEventListener('click', () => {
    document.getElementById('successModal').classList.add('hidden');
  });

  document.getElementById('trackForm').addEventListener('submit', trackOrder);

  document.getElementById('saveCloudUrlBtn').addEventListener('click', async () => {
    const val = document.getElementById('cloudServerInput').value.trim().replace(/\/+$/, '');
    state.cloudUrl = val;
    localStorage.setItem(LS_KEYS.cloudUrl, val);
    const ok = await detectServer();
    document.getElementById('cloudCheckMsg').textContent = ok
      ? '✅ آن لائن سرور کامیابی سے کنیکٹ ہو گیا!'
      : '⚠️ سرور سے رابطہ نہیں ہو سکا۔ URL درست لکھیں۔';
  });

  // Admin
  document.getElementById('adminLoginForm').addEventListener('submit', handleAdminLogin);
  document.getElementById('adminLogoutBtn').addEventListener('click', async () => {
    if (state.serverMode) {
      fetch(`${apiBase()}/api/admin/logout`, { method: 'POST' }).catch(() => {});
    }
    state.adminToken = '';
    localStorage.removeItem(LS_KEYS.adminToken);
    openAdminView();
  });
  document.getElementById('adminRefreshBtn').addEventListener('click', async () => {
    if (state.serverMode) await loadAdminDashboard();
    else loadLocalAdminDashboard();
    showToast('ریفریش ہو گیا!');
  });
  document.getElementById('adminCsvBtn').addEventListener('click', exportCsv);

  document.querySelectorAll('[data-admin-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-admin-tab]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.adminTab;
      ['orders', 'menu', 'settings', 'security'].forEach(t => {
        document.getElementById(`admin-tab-${t}`).classList.toggle('hidden', t !== tab);
      });
    });
  });

  ['adminOrderSearch', 'adminStatusFilter', 'adminDateFilter'].forEach(id => {
    document.getElementById(id).addEventListener('input', renderAdminOrders);
    document.getElementById(id).addEventListener('change', renderAdminOrders);
  });

  document.getElementById('adminMenuForm').addEventListener('submit', saveAdminMenuItem);
  document.getElementById('resetMenuFormBtn').addEventListener('click', resetMenuForm);

  document.getElementById('adminSettingsForm').addEventListener('submit', async e => {
    e.preventDefault();
    const next = {
      ...state.settings,
      restaurantNameUr: document.getElementById('setNameUr').value.trim() || state.settings.restaurantNameUr,
      whatsappNumber: document.getElementById('setWaNum').value.trim() || state.settings.whatsappNumber,
      easypaisaNumber: document.getElementById('setEpNum').value.trim() || state.settings.easypaisaNumber,
      easypaisaName: document.getElementById('setEpName').value.trim() || state.settings.easypaisaName,
      deliveryFee: Number(document.getElementById('setDeliveryFee').value) || 0,
      deliveryTime: document.getElementById('setDeliveryTime').value.trim() || '25 - 35 منٹ',
      address: document.getElementById('setAddress').value.trim(),
      isOpen: document.getElementById('setIsOpen').checked
    };
    if (state.serverMode) {
      const res = await fetch(`${apiBase()}/api/admin/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${state.adminToken}` },
        body: JSON.stringify(next)
      });
      if (res.ok) {
        const d = await res.json();
        state.settings = d.settings;
      }
    } else {
      state.settings = next;
    }
    saveJson(LS_KEYS.settings, state.settings);
    renderSettings();
    renderCart();
    showToast('سیٹنگز محفوظ ہو گئیں!');
  });

  document.getElementById('adminPasswordForm').addEventListener('submit', async e => {
    e.preventDefault();
    const newUsername = document.getElementById('secNewUser').value.trim();
    const currentPassword = document.getElementById('secOldPass').value;
    const newPassword = document.getElementById('secNewPass').value;

    if (state.serverMode) {
      const res = await fetch(`${apiBase()}/api/admin/password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${state.adminToken}` },
        body: JSON.stringify({ newUsername, currentPassword, newPassword })
      });
      const d = await res.json();
      if (!res.ok) return showToast(d.error || 'پاس ورڈ تبدیل نہ ہو سکا');
      state.adminToken = d.token;
      state.adminUser = d.username;
      localStorage.setItem(LS_KEYS.adminToken, d.token);
      showToast('پاس ورڈ کامیابی سے تبدیل ہو گیا!');
      e.target.reset();
      document.getElementById('secNewUser').value = d.username;
      return;
    }

    const creds = getLocalAdminCreds();
    if (currentPassword !== creds.pass) return showToast('پرانا پاس ورڈ غلط ہے');
    saveJson(LS_KEYS.adminCreds, { username: newUsername || creds.username, pass: newPassword });
    state.adminUser = newUsername || creds.username;
    showToast('پاس ورڈ محفوظ ہو گیا!');
    e.target.reset();
  });
}

// Init
bindEvents();
renderSettings();
renderMenu();
renderCart();
detectServer();

if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
if (window.location.pathname.startsWith('/admin')) {
  switchView('admin');
}

// Auto-refresh Admin Order History every 15s when connected to cloud server
setInterval(async () => {
  if (state.view === 'admin' && state.serverMode && state.adminToken && state.adminToken !== 'local-session') {
    const prevCount = state.lastOrderCount;
    const ok = await loadAdminDashboard();
    if (ok) {
      const nextCount = state.adminOrders.length;
      if (prevCount !== null && nextCount > prevCount) {
        showToast('🔔 نیا آرڈر آ گیا ہے!');
      }
      state.lastOrderCount = nextCount;
    }
  }
}, 15000);


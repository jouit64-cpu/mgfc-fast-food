/**
 * MGFC Fast Food — Zero-Config Full-Stack Server
 * Uses ONLY Node.js built-in modules (NO npm install, NO Firebase needed!)
 * Auto-creates data/db.json with the exact MGFC Fast Food menu, EasyPaisa,
 * WhatsApp number, and secure Admin Login for viewing order history anywhere.
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const PUBLIC_DIR = path.join(__dirname, 'public');
const SECRET_FILE = path.join(DATA_DIR, '.secret');

fs.mkdirSync(DATA_DIR, { recursive: true });

function loadOrCreateSecret() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  if (fs.existsSync(SECRET_FILE)) {
    const s = fs.readFileSync(SECRET_FILE, 'utf8').trim();
    if (s.length >= 32) return s;
  }
  const generated = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(SECRET_FILE, generated, { mode: 0o600 });
  return generated;
}

const SESSION_SECRET = loadOrCreateSecret();

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, keyHex] = stored.split(':');
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(String(password), salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

function createToken(username) {
  const payload = Buffer.from(
    JSON.stringify({ u: username, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data.exp || Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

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

const DEFAULT_SETTINGS = {
  restaurantNameUr: 'ایم جی ایف سی فاسٹ فوڈ',
  restaurantNameEn: 'MGFC Fast Food',
  taglineUr: 'تازہ، گرم اور لذیذ — ہر آرڈر واٹس ایپ پر فوری!',
  whatsappNumber: '03051685287',
  easypaisaNumber: '03051685287',
  easypaisaName: 'نبیل احمد',
  easypaisaNameEn: 'Nabeel Ahmed',
  deliveryFee: 0,
  deliveryTime: '25 - 35 منٹ',
  isOpen: true,
  address: 'پاکستان (ایڈمن پینل سے ایڈریس تبدیل کریں)'
};

function createInitialDb() {
  return {
    settings: DEFAULT_SETTINGS,
    menu: DEFAULT_MENU,
    orders: [],
    nextOrderSeq: 1001,
    admin: {
      username: process.env.ADMIN_USER || 'admin',
      passwordHash: hashPassword(process.env.ADMIN_PASS || 'mgfc1234')
    }
  };
}

let db = null;
function loadDb() {
  if (!fs.existsSync(DB_FILE)) {
    db = createInitialDb();
    saveDb();
    return;
  }
  try {
    db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    if (!db.settings) db.settings = DEFAULT_SETTINGS;
    if (!Array.isArray(db.menu)) db.menu = DEFAULT_MENU;
    if (!Array.isArray(db.orders)) db.orders = [];
    if (!db.nextOrderSeq) db.nextOrderSeq = 1001;
    if (!db.admin || !db.admin.passwordHash) {
      db.admin = {
        username: process.env.ADMIN_USER || 'admin',
        passwordHash: hashPassword(process.env.ADMIN_PASS || 'mgfc1234')
      };
      saveDb();
    }
  } catch (err) {
    console.error('Failed to read db.json, recreating:', err);
    db = createInitialDb();
    saveDb();
  }
}

function saveDb() {
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmp, DB_FILE);
}

loadDb();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.apk': 'application/vnd.android.package-archive'
};

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function sendJson(res, status, data) {
  setCors(res);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 2 * 1024 * 1024) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function getAuthAdmin(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    const token = header.slice(7).trim();
    return verifyToken(token);
  }
  const cookies = req.headers.cookie || '';
  const match = cookies.match(/mgfc_token=([^;]+)/);
  if (match) return verifyToken(decodeURIComponent(match[1]));
  return null;
}

function sanitizeText(value, maxLen = 200) {
  return String(value || '').trim().slice(0, maxLen);
}

function csvEscape(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function serveStatic(req, res, pathname) {
  let filePath = pathname === '/' ? '/index.html' : pathname;
  if (filePath === '/admin' || filePath === '/admin/') filePath = '/index.html';
  filePath = path.normalize(filePath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(PUBLIC_DIR, filePath);

  if (!fullPath.startsWith(PUBLIC_DIR)) {
    return sendJson(res, 403, { error: 'Forbidden' });
  }
  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    const fallback = path.join(PUBLIC_DIR, 'index.html');
    if (fs.existsSync(fallback)) {
      setCors(res);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return fs.createReadStream(fallback).pipe(res);
    }
    return sendJson(res, 404, { error: 'Not found' });
  }

  const ext = path.extname(fullPath).toLowerCase();
  setCors(res);
  const headers = { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' };
  if (ext === '.apk') {
    headers['Content-Disposition'] = 'attachment; filename="MGFC-Fast-Food.apk"';
  }
  res.writeHead(200, headers);
  fs.createReadStream(fullPath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    setCors(res);
    res.writeHead(204);
    return res.end();
  }

  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  try {
    // Public health check
    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, app: 'MGFC Fast Food', ordersCount: db.orders.length });
    }

    // Public bootstrap (menu + settings)
    if (req.method === 'GET' && pathname === '/api/menu') {
      return sendJson(res, 200, {
        settings: db.settings,
        menu: db.menu
      });
    }

    // Public order lookup by ID + phone (for customers)
    if (req.method === 'GET' && pathname === '/api/orders/track') {
      const id = sanitizeText(parsedUrl.searchParams.get('id'), 30).toUpperCase();
      const phone = sanitizeText(parsedUrl.searchParams.get('phone'), 20).replace(/\D/g, '');
      const order = db.orders.find(
        o => o.id.toUpperCase() === id && (!phone || o.phone.replace(/\D/g, '').endsWith(phone.slice(-7)))
      );
      if (!order) return sendJson(res, 404, { error: 'آرڈر نہیں ملا۔ آرڈر نمبر اور فون چیک کریں۔' });
      return sendJson(res, 200, { order });
    }

    // Create new order (saves automatically to server DB — zero Firebase!)
    if (req.method === 'POST' && pathname === '/api/orders') {
      const body = await parseBody(req);
      const customerName = sanitizeText(body.customerName, 80);
      const phone = sanitizeText(body.phone, 24);
      const address = sanitizeText(body.address, 260);
      const note = sanitizeText(body.note, 260);
      const orderType = ['delivery', 'takeaway', 'dine-in'].includes(body.orderType) ? body.orderType : 'delivery';
      const paymentMethod = body.paymentMethod === 'easypaisa' ? 'easypaisa' : 'cod';
      const transactionId = sanitizeText(body.transactionId, 60);
      const rawItems = Array.isArray(body.items) ? body.items : [];

      if (!customerName || !phone) {
        return sendJson(res, 400, { error: 'براہِ کرم اپنا نام اور فون نمبر درج کریں۔' });
      }
      if (orderType === 'delivery' && !address) {
        return sendJson(res, 400, { error: 'براہِ کرم ڈیلیوری ایڈریس درج کریں۔' });
      }
      if (rawItems.length === 0) {
        return sendJson(res, 400, { error: 'کارٹ خالی ہے۔ کم از کم ایک آئٹم منتخب کریں۔' });
      }

      // Compute prices authoritatively from server menu
      const validatedItems = [];
      let subtotal = 0;
      for (const reqItem of rawItems) {
        const menuItem = db.menu.find(m => m.id === reqItem.id);
        if (!menuItem || !menuItem.available) continue;
        const qty = Math.max(1, Math.min(99, parseInt(reqItem.qty, 10) || 1));
        const lineTotal = menuItem.price * qty;
        subtotal += lineTotal;
        validatedItems.push({
          id: menuItem.id,
          nameUr: menuItem.nameUr,
          nameEn: menuItem.nameEn,
          price: menuItem.price,
          qty,
          lineTotal
        });
      }
      if (validatedItems.length === 0) {
        return sendJson(res, 400, { error: 'منتخب آئٹمز فی الحال دستیاب نہیں ہیں۔' });
      }

      const deliveryFee = orderType === 'delivery' ? Number(db.settings.deliveryFee || 0) : 0;
      const total = subtotal + deliveryFee;
      const orderId = `MGFC-${db.nextOrderSeq++}`;
      const order = {
        id: orderId,
        createdAt: new Date().toISOString(),
        customerName,
        phone,
        address: orderType === 'delivery' ? address : (orderType === 'takeaway' ? 'ٹیک اوے (پک اپ)' : 'ڈائن ان (ریسٹورنٹ)'),
        note,
        orderType,
        paymentMethod,
        transactionId: paymentMethod === 'easypaisa' ? transactionId : '',
        status: 'pending',
        items: validatedItems,
        subtotal,
        deliveryFee,
        total
      };

      db.orders.unshift(order);
      saveDb();

      return sendJson(res, 201, { order });
    }

    // Admin login
    if (req.method === 'POST' && pathname === '/api/admin/login') {
      const body = await parseBody(req);
      const username = sanitizeText(body.username, 60);
      const password = String(body.password || '');
      if (
        username !== db.admin.username ||
        !verifyPassword(password, db.admin.passwordHash)
      ) {
        return sendJson(res, 401, { error: 'یوزرنیم یا پاس ورڈ غلط ہے۔' });
      }
      const token = createToken(username);
      setCors(res);
      res.setHeader('Set-Cookie', `mgfc_token=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`);
      return sendJson(res, 200, { token, username });
    }

    if (req.method === 'POST' && pathname === '/api/admin/logout') {
      setCors(res);
      res.setHeader('Set-Cookie', 'mgfc_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
      return sendJson(res, 200, { ok: true });
    }

    // Protected Admin Routes
    if (pathname.startsWith('/api/admin/')) {
      const admin = getAuthAdmin(req);
      if (!admin) {
        return sendJson(res, 401, { error: 'لاگ ان ضروری ہے۔' });
      }

      if (req.method === 'GET' && pathname === '/api/admin/dashboard') {
        const now = new Date();
        const todayStr = now.toISOString().slice(0, 10);
        const todayOrders = db.orders.filter(o => o.createdAt.slice(0, 10) === todayStr && o.status !== 'cancelled');
        const activeOrders = db.orders.filter(o => o.status !== 'cancelled');
        const totalRevenue = activeOrders.reduce((s, o) => s + Number(o.total || 0), 0);
        const todayRevenue = todayOrders.reduce((s, o) => s + Number(o.total || 0), 0);

        return sendJson(res, 200, {
          username: admin.u,
          stats: {
            totalOrders: db.orders.length,
            todayOrders: todayOrders.length,
            pendingOrders: db.orders.filter(o => o.status === 'pending').length,
            deliveredOrders: db.orders.filter(o => o.status === 'delivered').length,
            todayRevenue,
            totalRevenue
          },
          orders: db.orders,
          menu: db.menu,
          settings: db.settings
        });
      }

      if (req.method === 'GET' && pathname === '/api/admin/orders.csv') {
        const headers = ['Order ID', 'Date', 'Customer', 'Phone', 'Type', 'Address', 'Payment', 'EasyPaisa TID', 'Items', 'Total (PKR)', 'Status', 'Note'];
        const lines = [headers.join(',')];
        for (const o of db.orders) {
          const itemsSummary = o.items.map(i => `${i.nameEn} x${i.qty}`).join(' | ');
          lines.push([
            o.id, o.createdAt, o.customerName, o.phone, o.orderType, o.address,
            o.paymentMethod, o.transactionId || '', itemsSummary, o.total, o.status, o.note || ''
          ].map(csvEscape).join(','));
        }
        setCors(res);
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="mgfc-orders-history.csv"'
        });
        return res.end('\uFEFF' + lines.join('\n'));
      }

      const orderStatusMatch = pathname.match(/^\/api\/admin\/orders\/([^/]+)$/);
      if (orderStatusMatch && req.method === 'PATCH') {
        const id = decodeURIComponent(orderStatusMatch[1]);
        const body = await parseBody(req);
        const order = db.orders.find(o => o.id === id);
        if (!order) return sendJson(res, 404, { error: 'آرڈر نہیں ملا' });
        const allowed = ['pending', 'confirmed', 'preparing', 'delivered', 'cancelled'];
        if (body.status && allowed.includes(body.status)) {
          order.status = body.status;
          order.updatedAt = new Date().toISOString();
          saveDb();
        }
        return sendJson(res, 200, { order });
      }

      if (orderStatusMatch && req.method === 'DELETE') {
        const id = decodeURIComponent(orderStatusMatch[1]);
        const before = db.orders.length;
        db.orders = db.orders.filter(o => o.id !== id);
        if (db.orders.length === before) return sendJson(res, 404, { error: 'آرڈر نہیں ملا' });
        saveDb();
        return sendJson(res, 200, { ok: true });
      }

      if (req.method === 'PUT' && pathname === '/api/admin/settings') {
        const body = await parseBody(req);
        db.settings = {
          ...db.settings,
          restaurantNameUr: sanitizeText(body.restaurantNameUr || db.settings.restaurantNameUr, 80),
          restaurantNameEn: sanitizeText(body.restaurantNameEn || db.settings.restaurantNameEn, 80),
          whatsappNumber: sanitizeText(body.whatsappNumber || db.settings.whatsappNumber, 24),
          easypaisaNumber: sanitizeText(body.easypaisaNumber || db.settings.easypaisaNumber, 24),
          easypaisaName: sanitizeText(body.easypaisaName || db.settings.easypaisaName, 80),
          easypaisaNameEn: sanitizeText(body.easypaisaNameEn || db.settings.easypaisaNameEn, 80),
          deliveryFee: Math.max(0, Number(body.deliveryFee) || 0),
          deliveryTime: sanitizeText(body.deliveryTime || db.settings.deliveryTime, 40),
          address: sanitizeText(body.address ?? db.settings.address, 200),
          isOpen: typeof body.isOpen === 'boolean' ? body.isOpen : db.settings.isOpen
        };
        saveDb();
        return sendJson(res, 200, { settings: db.settings });
      }

      if (req.method === 'POST' && pathname === '/api/admin/menu') {
        const body = await parseBody(req);
        const nameUr = sanitizeText(body.nameUr, 80);
        const nameEn = sanitizeText(body.nameEn || nameUr, 80);
        const price = Math.max(1, parseInt(body.price, 10) || 100);
        const category = ['burgers', 'shawarma', 'pizza', 'sides'].includes(body.category) ? body.category : 'sides';
        const image = sanitizeText(body.image || 'assets/zinger.jpg', 120);
        const desc = sanitizeText(body.desc, 160);
        if (!nameUr) return sendJson(res, 400, { error: 'آئٹم کا نام ضروری ہے' });

        const id = sanitizeText(body.id, 60) || `item-${Date.now()}`;
        const item = {
          id, nameUr, nameEn, category, price, image, desc,
          available: body.available !== false,
          popular: Boolean(body.popular)
        };
        const idx = db.menu.findIndex(m => m.id === id);
        if (idx >= 0) db.menu[idx] = item;
        else db.menu.push(item);
        saveDb();
        return sendJson(res, 200, { item, menu: db.menu });
      }

      const menuDeleteMatch = pathname.match(/^\/api\/admin\/menu\/([^/]+)$/);
      if (menuDeleteMatch && req.method === 'DELETE') {
        const id = decodeURIComponent(menuDeleteMatch[1]);
        db.menu = db.menu.filter(m => m.id !== id);
        saveDb();
        return sendJson(res, 200, { menu: db.menu });
      }

      if (req.method === 'POST' && pathname === '/api/admin/password') {
        const body = await parseBody(req);
        const currentPassword = String(body.currentPassword || '');
        const newPassword = String(body.newPassword || '');
        const newUsername = sanitizeText(body.newUsername || db.admin.username, 50);
        if (!verifyPassword(currentPassword, db.admin.passwordHash)) {
          return sendJson(res, 400, { error: 'پرانا پاس ورڈ غلط ہے۔' });
        }
        if (newPassword.length < 6) {
          return sendJson(res, 400, { error: 'نیا پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے۔' });
        }
        db.admin.username = newUsername || db.admin.username;
        db.admin.passwordHash = hashPassword(newPassword);
        saveDb();
        const token = createToken(db.admin.username);
        return sendJson(res, 200, { ok: true, token, username: db.admin.username });
      }

      return sendJson(res, 404, { error: 'API route not found' });
    }

    // Static files
    return serveStatic(req, res, pathname);
  } catch (err) {
    console.error('Server error:', err);
    return sendJson(res, 500, { error: 'سرور میں مسئلہ پیش آیا۔ دوبارہ کوشش کریں۔' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`MGFC Fast Food server running on http://0.0.0.0:${PORT}`);
});

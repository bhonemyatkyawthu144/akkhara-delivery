/* ==========================================================
   Sample data & app state (all content is sample data)
   ========================================================== */
const DATA = {
  divisions: ['Yangon', 'Mandalay', 'Naypyitaw', 'Bago', 'Ayeyarwady', 'Sagaing', 'Mon', 'Shan', 'Magway', 'Tanintharyi'],
  townships: ['Ahlone', 'Bahan', 'Botahtaung', 'Dagon', 'Hlaing', 'Hlaing Tharyar', 'Insein', 'Kamayut', 'Kyauktada', 'Kyimyindaing', 'Lanmadaw', 'Latha', 'Mayangone', 'Mingala Taungnyunt', 'North Okkalapa', 'Pabedan', 'Pazundaung', 'Sanchaung', 'South Okkalapa', 'Tamwe', 'Thaketa', 'Thingangyun', 'Yankin'],
  nationalities: ['Myanmar', 'Thailand', 'India', 'China', 'Other'],
  occupations: ['Teacher', 'Engineer', 'Doctor', 'Shop owner', 'Office staff', 'Student', 'Freelancer', 'Other'],

  places: [
    { id: 'jc', name: 'Junction City', addr: 'Bogyoke Rd, Pabedan', km: 2.1, kind: 'shop', cat: 'Mall', icon: 'shopping-bag', rating: 4.5, reviews: '3.2k', hours: '9:00 AM – 9:30 PM', open: true, phone: '01 925 3000', x: 292, y: 232 },
    { id: 'jcf', name: 'Junction City Food Court', addr: 'Level 3 · Bogyoke Rd', km: 2.1, kind: 'food', cat: 'Food court', icon: 'utensils', rating: 4.2, reviews: '860', hours: '10:00 AM – 9:00 PM', open: true, phone: '01 925 3010', x: 312, y: 262 },
    { id: 'rth', name: 'Rangoon Tea House', addr: 'Pansodan St, Kyauktada', km: 1.2, kind: 'food', cat: 'Restaurant', icon: 'utensils', rating: 4.7, reviews: '5.4k', hours: '7:00 AM – 10:00 PM', open: true, phone: '09 450 000 888', x: 250, y: 262 },
    { id: 'ssl', name: 'Sule Shangri-La', addr: 'Sule Pagoda Rd', km: 1.8, kind: 'hotel', cat: 'Hotel', icon: 'building-2', rating: 4.6, reviews: '2.1k', hours: 'Open 24 hours', open: true, phone: '01 242 828', x: 90, y: 292 },
    { id: 'phh', name: 'Pun Hlaing Hospital', addr: 'Hlaing Tharyar', km: 9.4, kind: 'hospital', cat: 'Hospital', icon: 'hospital', rating: 4.4, reviews: '1.3k', hours: 'Open 24 hours', open: true, phone: '01 368 4323', x: 312, y: 503 },
    { id: 'mp', name: 'Myanmar Plaza', addr: 'Kabar Aye Pagoda Rd, Bahan', km: 4.6, kind: 'shop', cat: 'Mall', icon: 'shopping-bag', rating: 4.6, reviews: '4.0k', hours: '9:30 AM – 9:30 PM', open: true, phone: '01 860 3388', x: 190, y: 443 },
    { id: 'hc', name: 'Hledan Centre', addr: 'Insein Rd, Kamayut', km: 3.3, kind: 'shop', cat: 'Mall', icon: 'shopping-bag', rating: 4.3, reviews: '1.9k', hours: '9:00 AM – 9:00 PM', open: true, phone: '01 230 5555', x: 66, y: 400 },
    { id: 'lp', name: 'Lucky Seven Tea Shop', addr: 'Thingangyun', km: 6.1, kind: 'food', cat: 'Tea shop', icon: 'coffee', rating: 4.5, reviews: '2.6k', hours: '5:00 AM – 8:00 PM', open: true, phone: '09 420 111 777', x: 118, y: 543 },
    { id: 'ilh', name: 'Inya Lake Hotel', addr: 'Kaba Aye Pagoda Rd, Mayangone', km: 5.8, kind: 'hotel', cat: 'Hotel', icon: 'building-2', rating: 4.5, reviews: '1.7k', hours: 'Open 24 hours', open: true, phone: '01 966 2866', x: 215, y: 150 },
    { id: 'ycs', name: 'Yangon Central Station', addr: 'Kun Chan Rd, Mingala Taungnyunt', km: 2.6, kind: 'shop', cat: 'Station', icon: 'store', rating: 4.1, reviews: '940', hours: '4:00 AM – 11:00 PM', open: true, phone: '01 202 178', x: 160, y: 345 },
    { id: 'phc', name: 'Parami Hospital', addr: 'Parami Rd, Mayangone', km: 6.9, kind: 'hospital', cat: 'Hospital', icon: 'hospital', rating: 4.3, reviews: '780', hours: 'Open 24 hours', open: true, phone: '01 657 777', x: 345, y: 352 },
    { id: 'ssk', name: 'Seasons Bakery', addr: 'Dhammazedi Rd, Bahan', km: 3.9, kind: 'food', cat: 'Bakery', icon: 'cake', rating: 4.6, reviews: '1.1k', hours: '7:00 AM – 8:00 PM', open: false, phone: '09 795 000 123', x: 40, y: 188 },
  ],
  savedPlaces: {
    home: { label: 'Home', addr: 'No. 12, Pyay Rd, Kamayut' },
    work: { label: 'Work', addr: 'Basic Education High School No. 2, Kamayut' },
  },
  recentSearches: [
    { name: 'Yangon Central Station', addr: 'Kun Chan Rd' },
    { name: 'Hledan Centre', addr: 'Insein Rd, Kamayut' },
  ],

  driver: { name: 'Ko Aung', initials: 'KA', vehicle: 'Honda Click · Black', plate: 'YGN 7B-4521', rating: 4.9, trips: '1,240', phone: '09 •••• 4521' },

  vehicles: [
    { id: 'bike', name: '2 wheels', icon: 'bike', cap: 'Up to 10 kg', eta: 3, base: 3000, max: 10 },
    { id: 'box', name: 'Box', icon: 'truck', cap: 'Up to 50 kg', eta: 8, base: 5500, max: 50 },
    { id: 'car', name: 'Normal 4 wheels', icon: 'car', cap: 'Up to 200 kg', eta: 12, base: 9000, max: 200 },
  ],
  categories: [
    { id: 'Documents', icon: 'file-text' }, { id: 'Food', icon: 'utensils' }, { id: 'Electronics', icon: 'smartphone' },
    { id: 'Clothes', icon: 'shopping-bag' }, { id: 'Other', icon: 'package' },
  ],
  sizes: [
    { id: 'Small', sub: 'Fits in a backpack · up to 30 × 30 cm' },
    { id: 'Medium', sub: 'Shoe box to small carton · up to 50 × 50 cm' },
    { id: 'Large', sub: 'Large carton · up to 80 × 80 cm' },
  ],
  weights: ['~0.5 kg', '~1 kg', '~2 kg', '~5 kg', '~10 kg', '~20 kg', '~50 kg'],
  slots: ['9–11 AM', '11–1 PM', '2–4 PM', '4–6 PM'],
  payments: [
    { id: 'cash', name: 'Cash on pick-up', sub: 'Pay the driver when they collect', icon: 'banknote' },
    { id: 'kbzpay', name: 'KBZPay', sub: 'Linked · 09 •••• 214', icon: 'smartphone', color: '#0058a8' },
    { id: 'ayapay', name: 'AYA Pay', sub: 'Tap to link', icon: 'smartphone', color: '#c8102e' },
    { id: 'cbpay', name: 'CB Pay', sub: 'Tap to link', icon: 'smartphone', color: '#1d4f9c' },
  ],

  orders: [
    { id: 'DL-4827-3918', status: 'active', when: 'Today · 11:02 AM', from: 'Pyay Rd', to: 'Junction City', fromFull: 'No. 12, Pyay Rd, Kamayut', toFull: 'Junction City, Bogyoke Rd', price: 2800, item: 'Phone (boxed)', meta: 'Electronics · Small · ~2 kg', pay: 'Cash', vehicle: '2 wheels · Fast' },
    { id: 'DL-2998-5002', status: 'completed', when: 'Yesterday · 4:10 PM', from: 'Kamayut', to: 'Hledan Centre', via: 'Junction City', fromFull: 'No. 12, Pyay Rd, Kamayut', toFull: 'Hledan Centre, Insein Rd', price: 3500, item: 'Documents', meta: 'Documents · Small · 0.5 kg', pay: 'Cash', vehicle: '2 wheels · Normal', timeline: [['Order requested', 'Yesterday · 3:22 PM'], ['Picked up by Ko Aung', '3:41 PM'], ['Delivered to Ma Thida', '4:10 PM']] },
    { id: 'DL-6360-0605', status: 'completed', when: '8 Dec · 2:35 PM', from: 'Bahan', to: 'Myanmar Plaza', fromFull: 'No. 45, Thanlwin Rd, Bahan', toFull: 'Myanmar Plaza, Kabar Aye Pagoda Rd', price: 4200, item: 'Birthday cake', meta: 'Food · Medium · ~2 kg', pay: 'KBZPay', vehicle: 'Box · Fast', timeline: [['Order requested', '8 Dec · 1:58 PM'], ['Picked up by Ko Zaw', '2:12 PM'], ['Delivered to Ko Htet', '2:35 PM']] },
    { id: 'DL-9430-8150', status: 'cancelled', when: '2 Dec · 9:30 AM', from: 'Sule', to: 'Thingangyun', fromFull: 'Sule Pagoda Rd, Kyauktada', toFull: 'No. 8, Laydaunkan Rd, Thingangyun', price: 0, item: 'Clothes', meta: 'Clothes · Medium · ~1 kg', pay: 'Cash', vehicle: '2 wheels · Normal', timeline: [['Order requested', '2 Dec · 9:12 AM'], ['Cancelled by you', '9:30 AM']] },
  ],

  nearby: [
    { id: 'DL-4827-3918', from: 'Pyay Rd', to: 'Junction City', km: 6.4, plan: 'Fast', w: '2 kg', price: 2800, ago: '2 min ago', x: 132, y: 228, fromFull: 'No. 12, Pyay Rd, Kamayut', toFull: 'Junction City, Bogyoke Rd', item: 'Phone (boxed)', meta: 'Electronics · Small · Fragile', min: 22 },
    { id: 'DL-9586-9608', from: 'Sule', to: 'Hledan Centre', km: 4.1, plan: 'Normal', w: 'Box', price: 2400, ago: '5 min ago', x: 268, y: 262, fromFull: 'Sule Square, Kyauktada', toFull: 'Hledan Centre, Insein Rd', item: 'Shoe box', meta: 'Clothes · Medium · ~1 kg', min: 17 },
    { id: 'DL-2721-9604', from: 'Botahtaung', to: 'Thingangyun', km: 5.0, plan: 'Normal', w: '3 kg', price: 3000, ago: '8 min ago', x: 222, y: 374, fromFull: 'Strand Rd, Botahtaung', toFull: 'Laydaunkan Rd, Thingangyun', item: 'Rice cooker', meta: 'Electronics · Medium · ~3 kg', min: 20 },
  ],

  notifications: [
    { id: 1, type: 'Orders', icon: 'scooter', title: 'Driver is on the way', text: 'Ko Aung will arrive in 3 min.', time: '2m', day: 'Today', unread: true, go: 'd7' },
    { id: 2, type: 'Orders', icon: 'check', title: 'Package delivered', text: 'Order #DL-2998-5002 was delivered.', time: '1h', day: 'Today', unread: true, go: 'g4' },
    { id: 3, type: 'Promos', icon: 'gift', title: 'You earned 50 tokens', text: 'Thanks for your 10th delivery!', time: '3h', day: 'Today', go: 'h1' },
    { id: 4, type: 'Promos', icon: 'percent', title: '20% off your next 3 deliveries', text: 'Use code NEW20 before 31 Dec.', time: '6h', day: 'Today', go: 'b1' },
    { id: 5, type: 'Account', icon: 'shield', title: 'New login detected', text: 'Galaxy A54 · Mandalay. Was this you?', time: 'Mon', day: 'Earlier', go: 'j4' },
    { id: 6, type: 'Account', icon: 'badge-check', title: 'Account verified', text: 'Your NRC has been approved.', time: '2 Dec', day: 'Earlier', go: 'c1' },
  ],

  driverWeek: [{ d: 'M', v: 14200 }, { d: 'T', v: 26800 }, { d: 'W', v: 9600 }, { d: 'T', v: 31400 }, { d: 'F', v: 22100 }, { d: 'S', v: 34600 }, { d: 'S', v: 9900 }],
  driverTrips: [
    { route: 'Pyay Rd → Junction City', meta: 'Today · 33 min · 7.6 km', amt: 2380 },
    { route: 'Sule → Hledan Centre', meta: 'Today · 25 min · 4.1 km', amt: 2040 },
    { route: 'Bahan → Myanmar Plaza', meta: 'Yesterday · 19 min · 3.2 km', amt: 1870 },
    { route: 'Latha → Yankin', meta: 'Yesterday · 41 min · 8.8 km', amt: 3150 },
  ],
  transactions: [
    { month: 'December', items: [
      { icon: 'package', title: 'Delivery #DL-4827-3918', sub: 'Cash · Today', amt: -2800, unit: 'Ks' },
      { icon: 'landmark', title: 'Payout to KBZ ••8901', sub: 'Weekly payout · Mon', amt: 126000, unit: 'Ks' },
      { icon: 'gift', title: 'Token exchange', sub: 'Free delivery voucher', amt: -500, unit: 'T' },
      { icon: 'steering', title: 'Trip #DL-4746-0935', sub: '2 wheels · Sun', amt: 2550, unit: 'Ks' },
    ] },
    { month: 'November', items: [
      { icon: 'package', title: 'Delivery #DL-8056-7471', sub: 'KBZPay · 28 Nov', amt: -3500, unit: 'Ks' },
      { icon: 'rotate-ccw', title: 'Refund · #DL-9236-0094', sub: 'Cancelled order · 22 Nov', amt: 2400, unit: 'Ks' },
      { icon: 'package', title: 'Delivery #DL-8400-3463', sub: 'Cash · 19 Nov', amt: -4200, unit: 'Ks' },
    ] },
  ],

  tokensEarned: [
    { title: '10th delivery bonus', sub: 'Expires 31 Mar 2027', amt: 50 },
    { title: 'Referral · Ma Su', sub: 'Expires 15 Apr 2027', amt: 200 },
    { title: 'Weekend promo', sub: 'Expires 28 Feb 2027', amt: 100 },
    { title: 'Rated your driver', sub: 'Expires 28 Feb 2027', amt: 20 },
  ],
  rewards: [
    { id: 'fd', type: 'Delivery', icon: 'package', title: 'Free delivery', sub: 'Any 2-wheel order', cost: 500, code: 'FD-28D1' },
    { id: 'p20', type: 'Vouchers', icon: 'tag', title: '20% off', sub: 'Next 3 orders', cost: 300, code: 'PC-20X3' },
    { id: 'top', type: 'Top-up', icon: 'phone', title: 'Phone top-up', sub: '1,000 Ks credit', cost: 800, code: 'TU-1K7Q' },
    { id: 'cof', type: 'Vouchers', icon: 'coffee', title: 'Coffee voucher', sub: 'Partner cafés', cost: 400, code: 'CF-4M2P' },
    { id: 'box', type: 'Delivery', icon: 'truck', title: 'Box upgrade', sub: '2 wheels → Box free', cost: 650, code: 'BX-UP9K' },
    { id: 'top3', type: 'Top-up', icon: 'smartphone', title: 'Data pack 3 GB', sub: 'MPT · Ooredoo · ATOM', cost: 1200, code: 'DP-3GBZ' },
  ],
  exRecords: [
    { title: 'Free delivery', sub: 'Exchanged 10 Dec · FD-28D1', amt: 500, st: 'Unused' },
    { title: 'Phone top-up 1,000 Ks', sub: 'Exchanged 02 Dec', amt: 800, st: 'Used' },
    { title: '20% off · 3 orders', sub: 'Exchanged 20 Nov', amt: 300, st: 'Used' },
    { title: 'Coffee voucher', sub: 'Exchanged 01 Sep', amt: 400, st: 'Expired' },
  ],

  favorites: [
    { id: 'rth', note: 'Best mohinga — try the tea leaf salad.' },
    { id: 'ssl', note: 'Use the side gate for drop-offs.' },
    { id: 'phh', note: 'Emergency entrance on the left.' },
    { id: 'jc', note: '' },
  ],

  requests: [
    { id: 'REQ-1042', title: "Driver didn't call before arriving", when: 'Today', st: 'Open' },
    { id: 'REQ-1031', title: 'Refund for cancelled order', when: '10 Nov', st: 'Answered', reply: "We've refunded 2,400 Ks to your KBZPay." },
    { id: 'REQ-1007', title: 'How do I change my NRC?', when: '02 Nov', st: 'Answered', reply: 'Please visit our office with your new NRC.' },
  ],
  faqs: {
    Sending: [
      ['How do I send a package?', 'Tap Delivery on Home, set pick-up & drop-off, add 4 photos, choose a vehicle and plan, then confirm. You can track the driver live once they accept.'],
      ['What items are not allowed?', 'Cash, jewellery over 500,000 Ks, weapons, drugs, live animals, flammable liquids and anything illegal under Myanmar law. Drivers may refuse items that don’t match your photos.'],
      ['How is the delivery fee calculated?', 'Fees are based on distance, vehicle and plan. Fast adds 500 Ks for pick-up within 30 minutes. Promo codes and token vouchers are applied before you confirm.'],
      ['How do gift tokens work?', 'You earn tokens for deliveries, referrals and ratings. Exchange them for free deliveries, discounts, top-ups and partner vouchers in Gift Token.'],
    ],
    Driving: [
      ['How do I become a driver?', 'Open the Driver tab, tap Start Application and upload your driving license, car license, NRC, vehicle photos and bank book. Approval takes 1–2 working days.'],
      ['When do I get paid?', 'You keep 85% of each delivery fee. Cash trips are yours immediately; app payments are paid out weekly every Monday to your bank account.'],
      ['Can I decline an order?', 'Yes. Declining too many orders in a row lowers your priority for Fast orders for one hour.'],
    ],
    Payment: [
      ['Which payment methods can I use?', 'Cash on pick-up, KBZPay, AYA Pay and CB Pay. You can change the method on the Review screen before confirming.'],
      ['How do refunds work?', 'Refunds for cancelled orders go back to the original method within 1–3 working days. Cash orders are refunded to KBZPay or as tokens.'],
    ],
  },
  devices: [
    { id: 'd1', name: 'iPhone 15 · This device', sub: 'Yangon · Active now', icon: 'smartphone', me: true },
    { id: 'd2', name: 'Galaxy A54', sub: 'Mandalay · 2 days ago', icon: 'smartphone' },
  ],
};

/* ----- Mutable app state ----- */
function freshState() {
  return {
    authed: false,
    user: { first: 'Min', last: 'Thu', username: 'kominthu', email: 'kominthu@gmail.com', phone: '09 7812 34214', father: 'U Aung Myint', dob: '1995-05-12', nationality: 'Myanmar', nrc: '12/KaMaYa(N)123456', occupation: 'Teacher', division: 'Yangon', township: 'Kamayut', address: 'No. 12, Pyay Rd, Ward 3', verified: true, photo: null },
    reg: { first: 'Min', last: 'Thu', username: 'kominthu', father: 'U Aung Myint', dob: '1995-05-12', phone: '09 7812 34214', nationality: 'Myanmar', occupation: 'Teacher', nrc: '12/KaMaYa(N)123456', email: 'kominthu@gmail.com', division: 'Yangon', township: '', address: 'No. 12, Pyay Rd, Ward 3', nrcFront: true, nrcBack: false, pw: '', pw2: '', terms: false },
    theme: 'light', cb: 'off', cbOn: false, lang: 'en',
    notif: true, mfa: true, bio: true,
    perms: { loc: false, cam: false, notif: false },
    online: true, loginAttempts: 3,
    tokens: 1250,
    driver: 'none', // none | pending | approved
    drvApp: { type: 'bike', nationality: 'Myanmar', plate: 'YGN 7B-4521', nrc: '12/KaMaYa(N)123456', license: 'B/123456/20', carLicense: '', docs: { dl: 'done', cl: 'done', jl: 'idle', vp: 'idle', bb: 'idle' }, bank: 'KBZ', acct: '0123 4567 8901', failedOnce: false },
    draft: newDraft(),
    order: null, // active customer order
    job: null,   // active driver job
    orders: JSON.parse(JSON.stringify(DATA.orders)).filter(o => o.status !== 'active'),
    notifications: JSON.parse(JSON.stringify(DATA.notifications)),
    favorites: JSON.parse(JSON.stringify(DATA.favorites)),
    requests: JSON.parse(JSON.stringify(DATA.requests)),
    exRecords: JSON.parse(JSON.stringify(DATA.exRecords)),
    vouchers: [],
    devices: JSON.parse(JSON.stringify(DATA.devices)),
    deletion: null,
    mapFilter: { cats: ['hotel', 'food', 'shop', 'hospital'], km: 3, open: true, favs: false },
    todayTrips: 7, todayEarn: 24500,
  };
}
function newDraft() {
  return {
    pickup: 'No. 12, Pyay Rd, Kamayut', dropoff: '', item: 'Phone (boxed)', category: 'Electronics', size: 'Small', weight: '~2 kg',
    photos: { Front: 1, Back: 1, Left: 1, Right: 0 }, fragile: true,
    plan: 'fast', vehicle: 'bike', when: 'schedule', date: null, slot: '11–1 PM', note: 'Please call before arriving.',
    payment: 'cash', promo: 'NEW20', voucher: null,
  };
}
let st = freshState();
try { const p = JSON.parse(localStorage.getItem('akkhara.prefs') || '{}'); Object.assign(st, p); } catch (e) {}
function savePrefs() { try { localStorage.setItem('akkhara.prefs', JSON.stringify({ theme: st.theme, cb: st.cb, cbOn: st.cbOn, lang: st.lang })); } catch (e) {} }

/* ----- Package numbers -----
   DL-4827-3918: seven random digits plus a check digit (Damm). The check digit catches
   any single wrong digit and any two neighbouring digits typed the wrong way round. */
const DAMM = ['0317598642', '7092154863', '4206871359', '1750983426', '6123045978', '3674209581', '5869720134', '8945362017', '9438617205', '2581436790'];
function dammDigit(digits) { return [...digits].reduce((c, d) => +DAMM[c][+d], 0); }
// Digits of a typed package number, or '' when the text isn't one. Dashes, spaces and "DL" are optional.
function packageDigits(text) { return /^\s*#?(dl)?[\s\-\d]+$/i.test(text) ? text.replace(/\D/g, '') : ''; }
function validPackageNo(text) { const n = packageDigits(text); return n.length === 8 && dammDigit(n) === 0; }
function newPackageNo() {
  const used = new Set([...DATA.orders, ...DATA.nearby, ...st.orders].map(o => o.id));
  for (;;) {
    const body = String(1e6 + Math.floor(Math.random() * 9e6)), n = body + dammDigit(body), id = `DL-${n.slice(0, 4)}-${n.slice(4)}`;
    if (!used.has(id)) return id;
  }
}
// The shared tracking link uses its own long random key, so nobody can open it by trying package numbers.
function trackKey(order) {
  if (!order.track) order.track = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
  return order.track;
}

/* ----- Pricing ----- */
// The assigned driver's vehicle follows the vehicle type the customer booked.
const DRIVER_RIDES = { bike: 'Honda Click · Black', box: 'Suzuki Carry box · White', car: 'Toyota Probox · Silver' };
function drvRide() { const v = (st.order && st.order.vid) || (st.draft && st.draft.vehicle) || 'bike'; return DRIVER_RIDES[v] || DATA.driver.vehicle; }
function priceFor(vehicleId, plan) { const v = DATA.vehicles.find(x => x.id === vehicleId); return v.base + (plan === 'fast' ? 500 : 0); }
function quote(d = st.draft) {
  const v = DATA.vehicles.find(x => x.id === d.vehicle);
  const fee = v.base, fast = d.plan === 'fast' ? 500 : 0;
  let promo = 0, promoLabel = '';
  if (d.voucher === 'fd') { promo = fee + fast; promoLabel = 'Free delivery voucher'; }
  else if (d.promo === 'NEW20') { promo = Math.round((fee + fast) * 0.2 / 100) * 100; promoLabel = 'Promo (NEW20)'; }
  return { fee, fast, promo, promoLabel, total: Math.max(0, fee + fast - promo), vehicle: v };
}

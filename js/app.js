/* ==========================================================
   Boot · screen navigator · device fit
   ========================================================== */
{
  // Runs an overlay/action once the jump's screen has settled; skipped if the user has jumped elsewhere meanwhile.
  const after = fn => { const el = R.el; setTimeout(() => { if (R.el === el && el && el.isConnected) fn(); }, 440); };
  const authed = () => { st.authed = true; st.loaded = true; };
  const ensureOrder = phase => { if (!st.draft.dropoff) st.draft.dropoff = 'Junction City, Bogyoke Rd'; st.order = { id: 'DL-4827-3918', phase, from: st.draft.pickup, to: st.draft.dropoff, price: quote().total, item: st.draft.item, meta: `${st.draft.category} · ${st.draft.size} · ${st.draft.weight}`, vehicle: '2 wheels · Fast', pay: 'Cash on pick-up', plan: 'fast', vid: 'bike', rating: 0, tags: [] }; };
  const fullDraft = () => { if (!st.draft.dropoff) st.draft.dropoff = 'Junction City, Bogyoke Rd'; st.perms.loc = true; };
  const J = (id, under = [], p = {}) => () => { authed(); reset(id, p, { under, anim: 'fade' }); };
  const drv = (id, under = ['f1']) => () => { authed(); st.driver = 'approved'; st.online = true; if (!st.job || id === 'f2') st.job = null; job(); if (id === 'f6') st.job.proof = false; reset(id, {}, { under, anim: 'fade' }); };

  const NAV = [
    ['Authentication', [
      ['a1', 'Splash', () => { st.authed = false; reset('a1'); }],
      ['a2', 'Login', () => { st.authed = false; reset('a2', {}, { under: ['a1'] }); }],
      ['a3', 'Email Verification', () => reset('a3', { mode: 'login' }, { under: ['a1', 'a2'] })],
      ['a4', 'Forgot Passcode', () => reset('a4', {}, { under: ['a1', 'a2'] })],
      ['a5', 'Register · Personal Info', () => reset('a5', {}, { under: ['a1'] })],
      ['a6', 'Register · ID & Address', () => reset('a6', {}, { under: ['a1', 'a5'] })],
      ['a7', 'Register · Verify Identity', () => reset('a7', {}, { under: ['a1', 'a5', 'a6'] })],
      ['a8', 'Waiting for Approval', () => reset('a8')],
    ]],
    ['Home & Profile', [
      ['b1', 'Home', () => { st.order = null; J('b1')(); }], ['b2', 'Search', J('b2', ['b1'], { q: 'Junction City' })], ['b3', 'Notifications', J('b3', ['b1'])],
      ['c1', 'Profile', J('c1', ['b1'])], ['c2', 'Edit Info', J('c2', ['b1', 'c1'])],
    ]],
    ['Customer Delivery', [
      ['d1', 'Set Locations', () => { authed(); fullDraft(); reset('d1', {}, { under: ['b1'], anim: 'fade' }); }],
      ['d2', 'Item Details', () => { authed(); fullDraft(); reset('d2', {}, { under: ['b1', 'd1'], anim: 'fade' }); }],
      ['d3', 'Vehicle & Plan', () => { authed(); fullDraft(); reset('d3', {}, { under: ['b1', 'd1', 'd2'], anim: 'fade' }); }],
      ['d4', 'Date, Time & Note', () => { authed(); fullDraft(); reset('d4', {}, { under: ['b1', 'd1', 'd2', 'd3'], anim: 'fade' }); }],
      ['d5', 'Review & Price', () => { authed(); fullDraft(); st.draft.photos.Right = 1; reset('d5', {}, { under: ['b1', 'd1', 'd2', 'd3', 'd4'], anim: 'fade' }); }],
      ['d6', 'Finding a Driver', () => { authed(); fullDraft(); ensureOrder('searching'); reset('d6', {}, { under: ['b1'], anim: 'fade' }); }],
      ['d7', 'Driver on the Way', () => { authed(); fullDraft(); ensureOrder('coming'); reset('d7', {}, { under: ['b1'], anim: 'fade' }); }],
      ['d8', 'Delivered & Rate', () => { authed(); fullDraft(); ensureOrder('delivered'); reset('d8', {}, { under: ['b1'], anim: 'fade' }); }],
    ]],
    ['Driver', [
      ['e1', 'Become a Driver', () => { authed(); st.driver = 'none'; reset('e1'); }],
      ['e2', 'Driver Form · Vehicle & ID', () => { authed(); reset('e2', {}, { under: ['e1'] }); }],
      ['e3', 'Driver Form · Documents', () => { authed(); reset('e3', {}, { under: ['e1', 'e2'] }); }],
      ['e4', 'Application Submitted', () => { authed(); st.driver = 'pending'; reset('e4'); }],
      ['f1', 'Nearby Orders', () => { authed(); st.driver = 'approved'; st.online = true; reset('f1'); }],
      ['f2', 'Order Details', drv('f2')], ['f3', 'Go to Pick-up', drv('f3')], ['f4', 'Item Pick-up Check', drv('f4')],
      ['f5', 'Delivering', drv('f5')], ['f6', 'Proof Photo', drv('f6')], ['f7', 'Payment Complete', drv('f7')], ['f8', 'Delivery Finished', drv('f8', [])],
    ]],
    ['History', [
      ['g1', 'Delivery Requests', J('g1')], ['g2', 'Driver Activity', J('g2')], ['g3', 'Transactions', J('g3')], ['g4', 'Record Detail', J('g4', ['g1'], { id: 'DL-2998-5002' })],
    ]],
    ['Gift Tokens', [
      ['h1', 'My Tokens', J('h1', ['b1'])], ['h2', 'Exchange', J('h2', ['b1', 'h1'])], ['h3', 'Exchange Records', J('h3', ['b1', 'h1'])],
    ]],
    ['Maps', [
      ['i1', 'Explore', () => { authed(); st.perms.loc = true; reset('i1', {}, { under: ['b1'], anim: 'fade' }); }], ['i2', 'Place Detail', J('i2', ['b1', 'i1'], { id: 'rth' })], ['i3', 'Favorite Places', J('i3', ['b1', 'i1'])],
    ]],
    ['Settings', [
      ['j1', 'Settings', J('j1')], ['j2', 'Account Information', J('j2', ['j1'])], ['j3', 'Language', J('j3', ['j1'])], ['j4', 'Account Security', J('j4', ['j1'])],
      ['j5', 'Change Passcode', J('j5', ['j1', 'j4'])], ['j6', 'Theme', J('j6', ['j1'])], ['j7', 'Contact Us', J('j7', ['j1'])], ['j8', 'My Requests', J('j8', ['j1', 'j7'])],
      ['j9', 'Guide', J('j9', ['j1', 'j7'])], ['j10', 'Delete Account', J('j10', ['j1', 'j2'])], ['j11', 'Deletion Scheduled', J('j11', ['j1', 'j2'])],
      ['j12', 'Home · Dark Theme', () => { st.theme = 'dark'; st.order = null; applyPrefs(); J('b1')(); }],
    ]],
    ['Dialogs & States', [
      ['p1', 'Log Out Confirm', () => { J('j2', ['j1'])(); after(logoutConfirm); }],
      ['p2', 'Delete Account Confirm', () => { J('j10', ['j1', 'j2'])(); after(() => { $('#del-pw', R.el).value = 'password1'; SCREENS.j10.on.del(); }); }],
      ['p3', 'Cancel Order Confirm', () => { NAVMAP.d7(); after(cancelOrder); }],
      ['p4', 'Decline Order · Reason', () => { drv('f2')(); after(() => SCREENS.f2.on.decline()); }],
      ['p5', 'Payment Confirm', () => { NAVMAP.d5(); after(confirmPayment); }],
      ['p6', 'Exchange Token Confirm', () => { J('h2', ['b1', 'h1'])(); after(() => exchangeConfirm(DATA.rewards[0])); }],
      ['p7', 'Exchange Success', () => { J('h2', ['b1', 'h1'])(); after(() => exchangeSuccess(DATA.rewards[0])); }],
      ['p8', 'Login Error', () => { st.authed = false; st.loginAttempts = 2; reset('a2', { err: true }, { under: ['a1'] }); }],
      ['p9', 'Code Sent Toast', () => { reset('a3', { mode: 'login' }, { under: ['a1', 'a2'] }); after(() => SCREENS.a3.on.resend()); }],
      ['p10', 'Request Sent', () => { J('j7', ['j1'])(); after(() => SCREENS.j7.on.send($('.foot .btn', R.el))); }],
      ['p11', 'No Internet', () => go('p11', {}, { anim: 'fade' })],
      ['p12', 'Upload Failed', () => { authed(); st.drvApp.docs.jl = 'idle'; st.drvApp.failedOnce = false; reset('e3', { failDemo: true }, { under: ['e1', 'e2'] }); }],
      ['p13', 'Location Permission', () => { NAVMAP.i1(); after(() => askPerm('loc')); }],
      ['p14', 'Camera Permission', () => { st.perms.cam = false; NAVMAP.d2(); after(() => askPerm('cam', () => SCREENS.d2.on.addPhoto({ dataset: { v: 'Right' } }))); }],
      ['p15', 'Notification Permission', () => { J('b1')(); after(() => askPerm('notif')); }],
      ['p16', 'Select Township Sheet', () => { reset('a6', {}, { under: ['a1', 'a5'] }); after(() => SCREENS.a6.on.town()); }],
      ['p17', 'Map Filter Sheet', () => { NAVMAP.i1(); after(() => SCREENS.i1.on.filter()); }],
      ['p18', 'Empty · No Orders', J('g1', [], { empty: true })],
      ['p19', 'Empty · No Drivers Found', () => { authed(); fullDraft(); ensureOrder('searching'); reset('d6', { none: true }, { under: ['b1'], anim: 'fade' }); }],
      ['p20', 'Loading Skeleton', () => { authed(); st.loaded = false; reset('b1', { skeleton: true, stay: true }); }],
      ['p21', 'Session Expired', () => { J('b1')(); after(sessionExpired); }],
    ]],
  ];
  const NAVMAP = {}; NAV.forEach(([, items]) => items.forEach(([c, , fn]) => NAVMAP[c] = fn));
  window.NAVMAP = NAVMAP;
  const LABEL = {}; NAV.forEach(([, items]) => items.forEach(([c, l]) => LABEL[c] = l));
  LABEL.e3b = 'Driver Form · Review';

  /* Panel */
  const list = $('#navList');
  const draw = (q = '') => {
    list.innerHTML = NAV.map(([g, items]) => { const it = items.filter(([c, l]) => (c + ' ' + l).toLowerCase().includes(q.toLowerCase())); return it.length ? `<div class="nav-group"><h4>${g}</h4>${it.map(([c, l]) => `<button class="nav-item" data-code="${c}"><code>${c.toUpperCase()}</code>${l}</button>`).join('')}</div>` : ''; }).join('') || '<p style="padding:20px;color:#8a8da6;font-size:13px">No screens match.</p>';
    mark(cur().id);
  };
  let forced = null;
  const mark = id => {
    const code = forced || id;
    $$('.nav-item', list).forEach(b => b.classList.toggle('on', b.dataset.code === code));
    const on = $('.nav-item.on', list); on && on.scrollIntoView({ block: 'nearest' });
    $('#cap').innerHTML = `${(code || '').toUpperCase().replace('E3B', 'E3+')} · ${LABEL[code] || (SCREENS[id] && SCREENS[id].title) || ''} <span>· ${NAV.reduce((a, [, i]) => a + i.length, 0)} screens</span>`;
  };
  R.listeners.push(id => { forced = null; mark(id); });
  list.addEventListener('click', e => { const b = e.target.closest('.nav-item'); if (!b) return; const c = b.dataset.code; closeAll(); NAVMAP[c](); if (c.startsWith('p')) { forced = c; setTimeout(() => mark(cur().id), 50); } $('.stage').classList.remove('nav-open'); });
  $('#navQ').addEventListener('input', e => draw(e.target.value));
  $('#restart').onclick = () => { closeAll(); const prefs = { theme: st.theme, cb: st.cb, cbOn: st.cbOn, lang: st.lang }; st = freshState(); Object.assign(st, prefs); calView = null; reset('a1'); toast('Prototype reset', { tone: 'info', icon: 'rotate-ccw', ms: 1400 }); };
  $('#themeBtn').onclick = () => { st.theme = st.theme === 'dark' ? 'light' : 'dark'; applyPrefs(); if (cur().id) refresh(); $('#themeBtn span').textContent = st.theme === 'dark' ? 'Light' : 'Dark'; };
  $('#menuFab').onclick = () => $('.stage').classList.toggle('nav-open');

  /* Fit device */
  const fit = () => {
    const dev = $('.device'), mob = innerWidth <= 760;
    if (mob) { const s = Math.min(innerWidth / 390, innerHeight / 844); dev.style.transform = `scale(${s})`; }
    else { const m = $('.stage-main'), s = Math.min(1, (m.clientHeight - 84) / 868, (m.clientWidth - 40) / 414); dev.style.transform = `scale(${Math.max(.5, s)})`; }
  };
  addEventListener('resize', fit); fit();

  /* Keyboard: Esc / Alt+← goes back */
  addEventListener('keydown', e => { if (e.target.matches('input, textarea')) return; if (e.key === 'Escape' || (e.key === 'ArrowLeft' && e.altKey)) back(); });

  /* Boot */
  R.root = $('.screens');
  bindEvents($('.app'));
  applyPrefs();
  $('#themeBtn span').textContent = st.theme === 'dark' ? 'Light' : 'Dark';
  draw();
  const h = location.hash.slice(1);
  if (h && NAVMAP[h]) NAVMAP[h](); else if (h && SCREENS[h]) { authed(); reset(h); } else reset('a1');
}

/* ==========================================================
   E-series · Become a driver   F-series · Driver job flow
   ========================================================== */
const BANKS = [['KBZ', '#0058a8'], ['CB', '#1d4f9c'], ['UAB', '#00843d'], ['AYA', '#c8102e']];
const FRT = {
  f2: { route: [[100, 372], [100, 282], [196, 272], [226, 214], [292, 190]], pick: [100, 372], drop: [292, 190] },
  f3: { route: [[150, 446], [104, 446], [104, 382], [214, 370], [246, 300], [322, 276]], drop: [322, 276] },
  f5: { route: [[110, 444], [110, 392], [206, 384], [240, 306], [322, 284]], drop: [322, 284] },
};
const job = () => st.job || (st.job = Object.assign({}, DATA.nearby[0], { checks: [true, true, false], pickPhoto: false, proof: false, pay: 'cash' }));

/* ---------------- E1 · Become a Driver ---------------- */
screen('e1', {
  title: 'Become a driver', group: 'E', tab: 'tab-driver',
  render() {
    return `<header class="bar" style="min-height:100px"><span class="spacer"></span><h1>Drive with us</h1><span class="spacer"></span></header>
      <main class="body">
        <div class="hero fade-up" style="padding:24px 22px 26px">
          <span class="tile lg round" style="background:var(--amber);color:var(--navy-900);width:58px;height:58px">${ic('steering').replace('class="ic ', 'style="width:28px;height:28px" class="ic ')}</span>
          <h1 class="h1" style="margin-top:18px;color:#fff">Earn on your<br>own schedule</h1>
          <p style="color:rgba(255,255,255,.75);margin:10px 0 18px;font-size:14.5px">Deliver packages around Yangon and get paid weekly to your bank account.</p>
          <div class="grid3">${[['85%', 'of every fee'], ['Weekly', 'bank payout'], ['24/7', 'choose hours']].map(([a, b]) => `<div style="background:rgba(255,255,255,.1);border-radius:14px;padding:10px"><b style="display:block;font:800 17px var(--font-display);color:var(--amber)">${a}</b><small style="font-size:11.5px">${b}</small></div>`).join('')}</div>
        </div>
        <div class="sec">What you’ll need</div>
        <div class="card list fade-up d2" style="padding:2px 16px">${[['id-card', 'Driving license'], ['file-text', 'Car license & job license'], ['id-card', 'NRC (front & back)'], ['landmark', 'Bank book (KBZ / CB / UAB / AYA)'], ['car', 'Vehicle photos & car number']].map(([i, t]) => UI.row({ icon: i, tile: 'round', title: t, end: ic('check').replace('class="ic ', 'style="color:var(--success);stroke-width:2.6" class="ic ') })).join('')}</div>
        <p class="hint" style="justify-content:center;margin-top:14px">${ic('clock')}Takes about 5 minutes · Approval in 1–2 working days</p>
        <div style="height:150px"></div>
      </main>
      <div style="position:absolute;left:20px;right:20px;bottom:112px;z-index:6">${UI.btn('Start Application', { go: 'e2', iconR: 'arrow-right' })}</div>
      ${UI.navFoot('tab-driver')}`;
  },
});

/* ---------------- E2 · Vehicle & ID ---------------- */
screen('e2', {
  title: 'Driver form · vehicle & ID', group: 'E', parent: 'e1',
  render() {
    const a = st.drvApp;
    return `${UI.bar({ title: 'Driver Application' })}
      <main class="body">
        ${UI.stepper(3, 1, 'Vehicle & ID')}
        <span class="label">Car type</span>
        <div class="grid3" style="margin-bottom:18px">${[['bike', 'bike', '2 wheels'], ['box', 'truck', 'Box'], ['car', 'car', '4 wheels']].map(([v, i, l]) => `<button class="qcard ${a.type === v ? 'on' : ''}" data-act="type" data-v="${v}" aria-pressed="${a.type === v}">${ic(i)}${l}</button>`).join('')}</div>
        <div class="field half"><div>${UI.select({ label: 'Nationality', icon: 'globe', value: a.nationality, act: 'nat' })}</div><div>${UI.field({ label: 'Car number', id: 'd-plate', icon: 'car', value: a.plate, bind: 'drvApp.plate' })}</div></div>
        ${UI.field({ label: 'NRC number', id: 'd-nrc', icon: 'id-card', value: a.nrc, bind: 'drvApp.nrc' })}
        ${UI.field({ label: 'Driving license number', id: 'd-lic', icon: 'id-card', value: a.license, bind: 'drvApp.license' })}
        ${UI.field({ label: 'Car license number', id: 'd-cl', icon: 'file-text', value: a.carLicense, bind: 'drvApp.carLicense', ph: 'Enter number' })}
      </main>
      <footer class="foot">${UI.btn('Continue', { act: 'next' })}</footer>`;
  },
  on: {
    type(el) { st.drvApp.type = el.dataset.v; $$('.qcard', R.el).forEach(c => c.classList.toggle('on', c === el)); },
    nat() { pickSheet({ title: 'Nationality', items: DATA.nationalities, cur: st.drvApp.nationality, onPick: v => { st.drvApp.nationality = v; refresh(); } }); },
    next() { if (regReq([['d-plate', 'Enter your car number'], ['d-nrc', 'Enter your NRC'], ['d-lic', 'Enter your license number'], ['d-cl', 'Enter your car license number']])) go('e3'); },
  },
});

/* ---------------- E3 · Documents (+ P12 Upload Failed) ---------------- */
const DOCS = [['dl', 'id-card', 'Driving License', 'front & back'], ['cl', 'file-text', 'Car License', ''], ['jl', 'upload', 'Job License', ''], ['vp', 'camera', 'Vehicle Photos', 'Front, back & number plate']];
function docRow([k, i, t, sub]) {
  const s = st.drvApp.docs[k];
  const end = s === 'done' ? `<span class="ok-ic">${ic('check')}</span>` : s === 'up' ? '' : s === 'fail' ? `<button class="btn btn-danger-outline sm" data-act="up" data-v="${k}">${ic('refresh-cw')}Retry</button>` : `<button class="btn btn-soft sm" data-act="up" data-v="${k}">Upload</button>`;
  return `<div class="card upl ${s === 'fail' ? 'failed' : ''}" id="doc-${k}" style="margin-top:10px"><span class="tile round ${s === 'done' ? 'ok' : s === 'fail' ? 'err' : ''}">${ic(i)}</span><div class="ti"><b>${t}</b>${s === 'up' ? `<div class="hstack gap-s"><div class="progress grow"><i style="width:8%" data-pg></i></div><small class="num muted" data-pc>8%</small></div>` : `<span>${s === 'done' ? `Uploaded${sub ? ' · ' + sub : ''}` : s === 'fail' ? 'Upload failed · check your connection' : sub || 'PDF or photo, max 10 MB'}</span>`}</div>${end}</div>`;
}
screen('e3', {
  title: 'Driver form · documents', group: 'E', parent: 'e2',
  render(p) {
    const a = st.drvApp;
    return `${UI.bar({ title: 'Driver Application' })}
      <main class="body">
        ${UI.stepper(3, 2, 'Documents')}
        <div id="docs" style="margin-top:-10px">${DOCS.map(docRow).join('')}</div>
        <div class="sec">Bank book</div>
        <div class="grid4">${BANKS.map(([b, c]) => `<button class="bank ${a.bank === b ? 'on' : ''}" data-act="bank" data-v="${b}"><span class="lg" style="background:${c}">${ic('landmark').replace('class="ic ', 'style="width:16px;height:16px" class="ic ')}</span>${b}</button>`).join('')}</div>
        <div class="mt">${UI.field({ label: 'Account number', id: 'd-acct', icon: 'credit-card', value: a.acct, bind: 'drvApp.acct', inputmode: 'numeric' })}</div>
        ${docRow(['bb', 'camera', 'Bank Book Photo', 'First page with your name'])}
      </main>
      <footer class="foot">${UI.btn('Continue', { act: 'next' })}</footer>`;
  },
  mount(el, p) { if (p.failDemo) later(() => { st.drvApp.docs.jl = 'fail'; refresh(); failToast(); }, 300); },
  on: {
    bank(el) { st.drvApp.bank = el.dataset.v; $$('.bank', R.el).forEach(b => b.classList.toggle('on', b === el)); },
    up(el) { const k = el.dataset.v; const start = () => uploadDoc(k); (k === 'vp' || k === 'bb') ? capturePhoto(start) : start(); },
    next() {
      const d = st.drvApp.docs, miss = Object.entries(d).filter(([, v]) => v !== 'done');
      if (miss.length) { toast(`Upload ${miss.length} more document${miss.length > 1 ? 's' : ''} to continue`, { tone: 'err' }); miss.forEach(([k]) => { const r = $('#doc-' + k, R.el); r && r.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 260); }); return; }
      if (!$('#d-acct', R.el).value.trim()) return fieldError($('#d-acct', R.el), 'Enter your account number');
      go('e3b');
    },
  },
});
function failToast() { toast('Job License upload failed. Tap to retry.', { tone: 'err', pos: 'bottom', ms: 5000, tap: () => uploadDoc('jl') }); }
function uploadDoc(k) {
  st.drvApp.docs[k] = 'up'; refresh();
  let pct = 8; const shouldFail = k === 'jl' && !st.drvApp.failedOnce;
  const tick = () => {
    const row = $('#doc-' + k, R.el); if (!row) return;
    pct = Math.min(100, pct + 9 + Math.random() * 12);
    if (shouldFail && pct >= 62) { st.drvApp.failedOnce = true; st.drvApp.docs[k] = 'fail'; refresh(); failToast(); return; }
    $('[data-pg]', row).style.width = pct + '%'; $('[data-pc]', row).textContent = Math.round(pct) + '%';
    if (pct >= 100) { st.drvApp.docs[k] = 'done'; refresh(); toast(`${DOCS.concat([['bb', '', 'Bank book photo']]).find(d => d[0] === k)[2]} uploaded`, { icon: 'cloud-upload', ms: 1500 }); return; }
    later(tick, 260);
  };
  later(tick, 260);
}
/* Review step (step 3 of 3) */
screen('e3b', {
  title: 'Driver form · review', group: 'E', parent: 'e3',
  render() {
    const a = st.drvApp, v = { bike: '2 wheels', box: 'Box', car: '4 wheels' }[a.type];
    return `${UI.bar({ title: 'Driver Application' })}
      <main class="body">
        ${UI.stepper(3, 3, 'Review & submit')}
        <div class="card">${UI.kv('Vehicle', `${v} · ${esc(a.plate)}`)}${UI.kv('NRC', esc(a.nrc))}${UI.kv('Driving license', esc(a.license))}${UI.kv('Car license', esc(a.carLicense || '—'))}${UI.kv('Bank', `${a.bank} •••• ${esc(a.acct.slice(-4))}`)}</div>
        <div class="card"><div class="sec" style="margin:0 0 6px">Documents</div>${['Driving License', 'Car License', 'Job License', 'Vehicle Photos', 'Bank Book Photo'].map(d => `<div class="kv"><span>${d}</span><b style="color:var(--success)">${ic('circle-check').replace('class="ic ', 'style="width:16px;height:16px;display:inline;vertical-align:-3px" class="ic ')} Uploaded</b></div>`).join('')}</div>
        <div class="mt">${UI.check('I confirm my documents are genuine and I agree to the Driver Terms.', { checked: true, id: 'd-ok' })}</div>
      </main>
      <footer class="foot">${UI.btn('Submit Application', { act: 'submit', icon: 'send' })}</footer>`;
  },
  on: {
    async submit(el) { if (!$('#d-ok', R.el).checked) return toast('Please confirm the declaration', { tone: 'err' }); await busy(el, 1200); st.driver = 'pending'; reset('e4'); },
  },
});

/* ---------------- E4 · Application Submitted ---------------- */
screen('e4', {
  title: 'Application submitted', group: 'E', tab: 'tab-driver',
  render() {
    const a = st.drvApp, approved = st.driver === 'approved';
    return `<main class="body" style="padding-top:80px;text-align:center">
        <div style="width:150px;height:150px;border-radius:50%;background:var(--primary-soft);margin:0 auto;display:grid;place-items:center;position:relative" class="fade-up">
          <span class="tile" style="width:84px;height:84px;border-radius:24px;background:var(--primary);color:#fff;box-shadow:var(--sh-primary)">${ic('file-check').replace('class="ic ', 'style="width:40px;height:40px" class="ic ')}</span>
          <span class="tile round" style="position:absolute;right:22px;bottom:22px;width:40px;height:40px;background:${approved ? 'var(--success)' : 'var(--amber)'};color:${approved ? '#fff' : 'var(--navy-900)'};box-shadow:0 0 0 4px var(--bg)">${ic(approved ? 'check' : 'clock')}</span></div>
        <h1 class="h1 mt-l">${approved ? 'You’re ready to drive!' : 'Application submitted'}</h1>
        <p class="lead">${approved ? 'Your documents were approved. Go online to start receiving nearby orders.' : 'We’re reviewing your documents. You can accept orders once an admin approves your account.'}</p>
        <div class="card mt-l" style="text-align:left">${UI.kv('Application ID', 'DRV-00381')}${UI.kv('Vehicle', `${{ bike: '2 wheels', box: 'Box', car: '4 wheels' }[a.type]} · ${esc(a.plate)}`)}${UI.kv('Bank', `${a.bank} •••• ${esc(a.acct.slice(-4))}`)}<div class="kv"><span>Status</span>${approved ? UI.pill('Approved', 'ok', 'check') : UI.pill('Pending review', 'warn', 'dot')}</div></div>
        <div class="notice mt" style="text-align:left">${ic('bell')}<span>${approved ? 'Tip: Fast orders pay more and appear first.' : 'We’ll notify you within 1–2 working days.'}</span></div>
        <div style="height:150px"></div>
      </main>
      <div style="position:absolute;left:20px;right:20px;bottom:112px;z-index:6">${approved ? UI.btn('Go Online', { act: 'online', icon: 'power' }) : UI.btn('Back to Home', { tab: 1, act: 'home' })}</div>
      ${UI.navFoot('tab-driver')}`;
  },
  mount() { if (st.driver === 'pending') later(() => { st.driver = 'approved'; st.notifications.unshift({ id: Date.now(), type: 'Account', icon: 'badge-check', title: 'Driver account approved', text: 'You can now go online and accept orders.', time: 'now', day: 'Today', unread: true, go: 'f1' }); if (cur().id === 'e4') refresh(); toast('Driver account approved · DRV-00381', { icon: 'badge-check', tap: () => tab('tab-driver') }); }, 7000); },
  on: { home() { reset('b1'); }, online() { st.online = true; reset('f1'); } },
});

/* ---------------- F1 · Nearby Orders (+ P18 offline empty) ---------------- */
screen('f1', {
  title: 'Nearby orders', group: 'F', tab: 'tab-driver',
  render(p) {
    const on = st.online, sel = p.sel;
    return `${MAP.view({ radar: [195, 280], me: [195, 280], radarPaused: !on, orders: on ? DATA.nearby.map(o => ({ ...o, on: o.id === sel })) : [] })}
      <div class="map-top"><button class="glass hstack" data-act="toggle" style="border-radius:24px;padding:6px 14px 6px 6px;gap:10px;height:48px" aria-pressed="${on}"><span class="toggle ${on ? 'on ok' : ''}" style="pointer-events:none"></span><b style="font-size:15px">${on ? 'Online' : 'Offline'}</b></button><span class="grow"></span><button class="glass pill" data-tab="g1" style="height:44px;padding:0 14px;font-size:14px;color:var(--ink)">${ic('wallet')}<b class="num">${ks(st.todayEarn)}</b></button></div>
      <div class="dock" style="height:${on ? 49 : 40}%;padding-bottom:96px">
        <div class="grab"></div>
        <div class="body" style="padding-top:12px">
          ${on ? `<div class="hstack" style="justify-content:space-between;margin-bottom:12px"><h2 class="h2">Nearby orders</h2><span class="muted" style="font-size:13px">${DATA.nearby.length} within 5 km</span></div>
            <div class="stack">${DATA.nearby.map((o, i) => `<button class="card tap ${o.id === sel || (!sel && i === 0) ? 'sel' : ''}" data-act="order" data-v="${o.id}" style="display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:12px 14px"><span class="tile round ${o.plan === 'Fast' ? 'navy' : ''}">${ic('package')}</span><span class="grow"><b style="display:block;font-size:15px">${o.from} → ${o.to}</b><span class="muted" style="font-size:12.5px">${o.km} km · ${o.plan === 'Fast' ? `<span style="color:var(--amber-700);font-weight:600">${ic('zap').replace('class="ic ', 'style="width:12px;height:12px;display:inline;vertical-align:-2px" class="ic ')}Fast</span>` : 'Normal'} · ${o.w}</span></span><span style="text-align:right"><b class="num" style="display:block">${ks(o.price)}</b><small class="muted">${o.ago}</small></span></button>`).join('')}</div>`
          : UI.empty({ art: `<div class="tile lg round" style="width:80px;height:80px;margin-bottom:14px;background:var(--surface-2)">${ic('power').replace('class="ic ', 'style="width:34px;height:34px" class="ic ')}</div>`, title: 'You’re offline', text: 'Go online to see delivery requests near you.', action: UI.btn('Go Online', { act: 'toggle', cls: 'auto', icon: 'power' }) })}
        </div>
      </div>
      ${UI.navFoot('tab-driver', true).replace('class="foot nav overmap"', 'class="foot nav overmap" style="position:absolute;left:0;right:0;bottom:0;z-index:20"')}`;
  },
  on: {
    toggle() { st.online = !st.online; refresh(); toast(st.online ? 'You’re online · finding orders nearby' : 'You’re offline', { icon: 'power', tone: st.online ? 'ok' : 'info' }); },
    order(el) { st.job = Object.assign({}, DATA.nearby.find(o => o.id === el.dataset.v), { checks: [true, true, false], pickPhoto: false, proof: false, pay: 'cash' }); go('f2'); },
    pickOrder(el) { cur().params.sel = el.dataset.v; refresh(); },
  },
});

/* ---------------- F2 · Order Details (+ P4 Decline) ---------------- */
screen('f2', {
  title: 'Order details', group: 'F', parent: 'f1',
  render() {
    const j = job();
    return `${MAP.view({ route: FRT.f2.route, pick: FRT.f2.pick, drop: FRT.f2.drop })}
      <div class="map-top">${UI.ib('chevron-left', { back: true, cls: 'float' })}<span class="grow"></span>${UI.pkgPill(j.id)}${j.plan === 'Fast' ? UI.pill('Fast', 'navy', 'zap').replace('class="pill navy"', 'class="pill navy" style="height:40px;padding:0 16px;font-size:14px"') : UI.pill('Normal', '', 'clock').replace('class="pill "', 'class="pill glass" style="height:40px;padding:0 16px"')}</div>
      <div class="dock" style="height:auto">
        <div class="grab"></div>
        <div class="body" style="padding-top:14px">
          <div class="hstack" style="justify-content:space-between;align-items:flex-end"><div><span class="muted" style="font-size:13px">You earn</span><div style="font:800 34px/1.1 var(--font-display);letter-spacing:-.02em" class="num">${ks(Math.round(j.price * .85 / 10) * 10)}</div></div><div style="text-align:right"><b style="font-size:17px">${j.km} km</b><div class="muted" style="font-size:13px">≈ ${j.min} min</div></div></div>
          <div class="card flat mt">${UI.route(j.fromFull, j.toFull)}</div>
          <div class="hstack mt"><div class="grow"><b style="display:block;font-size:15.5px">${esc(j.item)}</b><span class="muted" style="font-size:13px">${esc(j.meta)}</span></div><div class="hstack" style="gap:6px">${['Front', 'Back', 'Left', 'Right'].map(s => `<div class="ph" data-act="viewPhoto" data-v="${s}" style="width:38px;border-radius:10px">${ART.box(s)}</div>`).join('')}</div></div>
          <div class="hint">${ic('banknote')}Customer pays ${ks(j.price)} · cash on pick-up</div>
        </div>
        <footer class="foot row">${UI.btn('Decline', { act: 'decline', kind: 'outline' })}${UI.btn('Accept Order', { act: 'accept' })}</footer>
      </div>`;
  },
  on: {
    viewPhoto(el) { viewPhoto(el.dataset.v); },
    decline() {
      let reason = 'Item too big for my vehicle';
      const opts = ['Too far from my location', 'Item too big for my vehicle', 'Other reason'];
      sheet({
        title: 'Why are you declining?', sub: 'This helps us send you better orders.',
        body: opts.map(o => `<div class="opt ${o === reason ? 'on' : ''}" data-ov-act="r" data-keep="1" data-v="${o}">${UI.radio(o === reason)}<span class="ti">${o}</span></div>`).join('') + `<div data-other style="display:none">${UI.area({ id: 'dr-other', ph: 'Tell us more (optional)', rows: 2, max: 140 })}</div>`,
        row: true,
        actions: [{ label: 'Back', kind: 'outline' }, { label: 'Decline Order', run: () => { st.job = null; reset('f1'); toast('Order declined · we’ll find you a better match', { icon: 'x', tone: 'info' }); } }],
        acts: { r(el, ov) { reason = el.dataset.v; $$('.opt', ov.el).forEach(o => { o.classList.toggle('on', o === el); o.querySelector('.radio').classList.toggle('on', o === el); }); $('[data-other]', ov.el).style.display = reason === 'Other reason' ? 'block' : 'none'; return false; } },
      });
    },
    async accept(el) { await busy(el, 700); job().stage = 'pickup'; go('f3', {}, { replace: true }); toast('Order accepted · head to pick-up', { icon: 'navigation' }); },
  },
});

/* ---------------- F3 · Go to Pick-up ---------------- */
screen('f3', {
  title: 'Go to pick-up', group: 'F', parent: 'f1',
  render() {
    const j = job();
    return `${MAP.view({ route: FRT.f3.route, drop: FRT.f3.drop, driver: FRT.f3.route[0], driverIcon: 'bike' })}
      <div class="map-top"><div class="navbanner"><span class="tile">${ic('corner-up-right')}</span><span class="grow"><b id="nb-t">Turn right</b><span id="nb-s">onto Pyay Rd · 200 m</span></span>${UI.ib('volume-2', { act: 'voice', cls: 'sm', label: 'Voice guidance' }).replace('class="icon-btn sm"', 'class="icon-btn sm" style="background:rgba(255,255,255,.14);color:#fff;box-shadow:none"')}</div></div>
      <div class="dock" style="height:auto">
        <div class="grab"></div>
        <div class="body" style="padding-top:14px">
          ${UI.stepper(5, 2, 'Go to pick-up', j.id)}
          <div class="hstack" style="justify-content:space-between;margin-top:-6px"><div><div style="font:800 34px/1.1 var(--font-display)" class="num" id="f3eta">6 min</div><span class="muted" style="font-size:13px" id="f3d">1.2 km · arrive ${clockIn(6)}</span></div>${j.meta.includes('Fragile') ? UI.pill('Fragile', 'warn', 'triangle-alert') : ''}</div>
          <div class="card flat mt hstack" style="padding:10px 12px">${UI.av('MT')}<span class="grow"><b style="display:block;font-size:15px">Min Thu · Sender</b><span class="muted" style="font-size:13px">${esc(shortAddr(j.fromFull))}</span></span>${UI.ib('message-circle', { act: 'chat', cls: 'sm', label: 'Message sender' })}${UI.ib('phone', { act: 'call', cls: 'sm solid', label: 'Call sender' })}</div>
        </div>
        <footer class="foot">${UI.btn('I’ve Arrived', { act: 'arrived', icon: 'map-pin' })}</footer>
      </div>`;
  },
  mount(el) {
    const steps = [['Turn right', 'onto Pyay Rd · 200 m', 'corner-up-right'], ['Continue straight', 'on Pyay Rd · 600 m', 'arrow-up'], ['Turn left', 'onto Kabar Aye Pagoda Rd · 150 m', 'corner-up-left'], ['Arriving', 'No. 12, Pyay Rd on your right', 'map-pin']];
    let last = -1;
    const stop = MAP.follow(el, 'route', 'drv', { dur: 12000, onTick: f => { const e = $('#f3eta', el); e && (e.textContent = `${Math.max(1, Math.ceil(6 * (1 - f)))} min`); const k = Math.min(3, Math.floor(f * 4)); if (k !== last) { last = k; $('#nb-t', el).textContent = steps[k][0]; $('#nb-s', el).textContent = steps[k][1]; $('.navbanner .tile', el).innerHTML = ic(steps[k][2]); } }, onDone: () => toast('You’ve arrived at pick-up', { icon: 'map-pin' }) });
    return stop;
  },
  on: {
    voice(el) { el.classList.toggle('on'); el.innerHTML = ic(el.classList.contains('on') ? 'volume-2' : 'mic'); toast(el.classList.contains('on') ? 'Voice guidance muted' : 'Voice guidance on', { tone: 'info', icon: 'volume-2', ms: 1300 }); },
    chat() { chatSheet('Min Thu', 'MT', ['Hi! The package is at the front gate. Please call when you arrive.'], ['On my way', 'Arriving in 5 min', 'I’m outside']); },
    call() { callModal('Min Thu', 'MT', '09 •••• 214'); },
    arrived() { go('f4', {}, { replace: true }); },
  },
});

/* ---------------- F4 · Item Pick-up Check ---------------- */
screen('f4', {
  title: 'Item pick-up check', group: 'F', parent: 'f1',
  render() {
    const j = job(), ok = j.checks.every(Boolean) && j.pickPhoto;
    const checks = ['Item matches the photos', 'Package sealed & not damaged', 'Size & weight within limit'];
    return `${UI.bar({ title: 'Pick-up Check', right: UI.ib('circle-help', { act: 'help', label: 'Help' }) })}
      <main class="body">
        ${UI.stepper(5, 3, 'Verify item', j.id)}
        <div class="card hstack" style="padding:12px 14px">${UI.av('MT')}<span class="grow"><b style="display:block;font-size:15.5px">Min Thu</b><span class="muted" style="font-size:13px">${esc(j.item)} · ~2 kg · Fragile</span></span>${UI.ib('phone', { act: 'call', label: 'Call customer' })}</div>
        <div class="sec">Customer’s 4 side photos</div>
        <div class="photos">${['Front', 'Back', 'Left', 'Right'].map(s => UI.photoTile(s, true)).join('')}</div>
        <div class="card mt"><div class="sec" style="margin:0 0 12px">Check before pick-up</div><div class="stack">${checks.map((c, i) => UI.check(c, { checked: j.checks[i], act: 'chk', v: String(i) })).join('')}</div></div>
        ${j.pickPhoto ? `<div class="card mt hstack" style="padding:10px 14px"><div class="ph" style="width:56px;flex:none;border-radius:12px" data-act="viewPhoto" data-v="Front">${ART.box('Front')}</div><span class="grow"><b style="display:block">Pick-up photo</b><span class="muted" style="font-size:13px">Taken ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} · GPS verified</span></span><button class="link" data-act="photo">Retake</button></div>`
        : `<button class="card dashed tap mt hstack" data-act="photo" style="width:100%;text-align:left;padding:14px"><span class="tile round soft">${ic('camera')}</span><span class="grow"><b style="display:block">Take pick-up photo</b><span class="muted" style="font-size:13px">Required as proof</span></span>${ic('plus')}</button>`}
      </main>
      <footer class="foot">${UI.btn('Confirm Pick-up', { act: 'confirm', disabled: !ok, id: 'f4c' })}<button class="btn btn-ghost" data-act="problem" style="height:40px">Report a problem</button></footer>`;
  },
  on: {
    chk(el) { job().checks[+el.dataset.v] = el.checked; $('#f4c', R.el).disabled = !(job().checks.every(Boolean) && job().pickPhoto); },
    photo() { capturePhoto(() => { job().pickPhoto = true; refresh(); toast('Pick-up photo saved', { icon: 'camera' }); }); },
    viewPhoto(el) { viewPhoto(el.dataset.v); },
    call() { callModal('Min Thu', 'MT', '09 •••• 214'); },
    help() { sheet({ title: 'Pick-up check', body: `<div class="stack" style="font-size:14.5px;color:var(--ink-2)">${[['scan-line', 'Compare the package with all 4 photos.'], ['package-check', 'Make sure it’s sealed. Don’t open the package.'], ['weight', '2 wheels can carry up to 10 kg.'], ['camera', 'Take a clear photo showing the package.']].map(([i, t]) => `<div class="hstack">${`<span class="tile round soft">${ic(i)}</span>`}<span>${t}</span></div>`).join('')}</div>`, actions: [{ label: 'Got it' }] }); },
    problem() { sheet({ title: 'Report a problem', body: ['Item doesn’t match photos', 'Package is damaged', 'Too heavy for my vehicle', 'Customer not available', 'Something else'].map(o => `<div class="opt" data-ov-act="rep">${ic('flag-triangle-right')}<span class="ti">${o}</span>${ic('chevron-right')}</div>`).join(''), acts: { rep() { toast('Report sent · support will call you shortly', { icon: 'headphones' }); } } }); },
    async confirm(el) { await busy(el, 700); job().stage = 'delivering'; go('f5', {}, { replace: true }); toast('Pick-up confirmed · customer notified', { icon: 'package-check' }); },
  },
});

/* ---------------- F5 · Delivering ---------------- */
screen('f5', {
  title: 'Delivering', group: 'F', parent: 'f1',
  render() {
    const j = job();
    return `${MAP.view({ route: FRT.f5.route, drop: FRT.f5.drop, driver: FRT.f5.route[0], driverIcon: 'bike' })}
      <div class="map-top"><div class="navbanner"><span class="tile">${ic('arrow-up')}</span><span class="grow"><b id="nb-t">Continue straight</b><span id="nb-s">on Bogyoke Rd · 1.4 km</span></span></div></div>
      <div class="dock" style="height:auto">
        <div class="grab"></div>
        <div class="body" style="padding-top:14px">
          ${UI.stepper(5, 4, 'Deliver', j.id)}
          <div class="hstack" style="justify-content:space-between;margin-top:-6px"><div><span class="muted" style="font-size:13px">Delivering to</span><h2 class="h2">${esc(shortAddr(j.toFull))}</h2></div><span class="pill num" style="height:38px;padding:0 14px;font-size:14px;box-shadow:inset 0 0 0 1.5px var(--line-strong);background:none" id="f5eta">18 min · 5.1 km</span></div>
          <div class="progress mt"><i style="width:4%" id="f5p"></i></div>
          <div class="card flat mt hstack" style="padding:10px 12px">${UI.av('TA', 'amber')}<span class="grow"><b style="display:block;font-size:15px">Ma Thida Aye · Receiver</b><span class="muted" style="font-size:13px">Bogyoke Rd, Pabedan</span></span>${UI.ib('message-circle', { act: 'chat', cls: 'sm', label: 'Message receiver' })}${UI.ib('phone', { act: 'call', cls: 'sm solid', label: 'Call receiver' })}</div>
        </div>
        <footer class="foot">${UI.btn('Arrived at Destination', { act: 'arrived', icon: 'map-pin' })}</footer>
      </div>`;
  },
  mount(el) {
    const steps = [['Continue straight', 'on Bogyoke Rd · 1.4 km', 'arrow-up'], ['Turn right', 'onto Sule Pagoda Rd · 300 m', 'corner-up-right'], ['Continue straight', 'past People’s Park · 900 m', 'arrow-up'], ['Arriving', 'Junction City main entrance', 'map-pin']];
    let last = -1;
    return MAP.follow(el, 'route', 'drv', { dur: 14000, onTick: f => { const e = $('#f5eta', el); if (!e) return; e.textContent = `${Math.max(1, Math.ceil(18 * (1 - f)))} min · ${(5.1 * (1 - f)).toFixed(1)} km`; $('#f5p', el).style.width = Math.max(4, f * 100) + '%'; const k = Math.min(3, Math.floor(f * 4)); if (k !== last) { last = k; $('#nb-t', el).textContent = steps[k][0]; $('#nb-s', el).textContent = steps[k][1]; $('.navbanner .tile', el).innerHTML = ic(steps[k][2]); } } });
  },
  on: {
    chat() { chatSheet('Ma Thida Aye', 'TA', ['Hello, I’m at the main entrance of Junction City.'], ['Arriving in 5 min', 'I’m at the entrance', 'Please come down']); },
    call() { callModal('Ma Thida Aye', 'TA', '09 •••• 778'); },
    arrived() { go('f6', {}, { replace: true }); },
  },
});

/* ---------------- F6 · Proof Photo ---------------- */
screen('f6', {
  title: 'Proof photo', group: 'F', parent: 'f1', sb: 'light',
  render() {
    const j = job(), shot = j.proof;
    const corner = (pos, r) => `<i class="corner" style="${pos};border-radius:${r}"></i>`;
    return `<div style="position:absolute;inset:0;background:#0b0c1f"></div>
      <header class="bar" style="color:#fff">${UI.back().replace('class="icon-btn"', 'class="icon-btn" style="background:rgba(255,255,255,.12);color:#fff;box-shadow:none"')}<h1>Proof of Delivery</h1>${UI.ib('zap', { act: 'flash', label: 'Flash' }).replace('class="icon-btn"', 'class="icon-btn" style="background:rgba(255,255,255,.12);color:#fff;box-shadow:none"')}</header>
      <p style="color:rgba(255,255,255,.7);text-align:center;margin:0 0 14px;font-size:14px;position:relative">${shot ? 'Check the photo is clear, then continue' : 'Take a clear photo of the package at the destination'}</p>
      <div class="cam" id="cam">${shot ? ART.proof() : `<div style="position:absolute;inset:0;background:radial-gradient(80% 60% at 50% 40%,#2a2f52,#11132a)"></div><div style="position:absolute;inset:0;opacity:.85">${ART.proof()}</div>`}
        ${corner('top:18px;left:18px;border-right:0;border-bottom:0', '12px 0 0 0')}${corner('top:18px;right:18px;border-left:0;border-bottom:0', '0 12px 0 0')}${corner('bottom:18px;left:18px;border-right:0;border-top:0', '0 0 0 12px')}${corner('bottom:18px;right:18px;border-left:0;border-top:0', '0 0 12px 0')}
        <span class="pill" style="position:absolute;top:18px;left:50%;transform:translateX(-50%);background:rgba(255,255,255,.92);color:#0a0b2e">${ic('map-pin')}${esc(shortAddr(j.toFull))} · ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span>
        <span class="pill num" style="position:absolute;bottom:18px;left:50%;transform:translateX(-50%);background:rgba(255,255,255,.92);color:#0a0b2e">${ic('package')}#${j.id}</span></div>
      <div style="flex:none;padding:22px 30px 40px;display:flex;align-items:center;justify-content:space-between;position:relative">
        ${shot ? `${UI.btn('Retake', { act: 'retake', kind: 'glass', cls: 'auto' })}${UI.btn('Use Photo', { act: 'use', kind: 'accent', cls: 'auto', iconR: 'arrow-right' })}`
        : `<button class="ph" data-act="gallery" style="width:52px;border-radius:12px;aspect-ratio:1" aria-label="Last photo">${ART.box('Front')}</button><button data-act="shoot" aria-label="Take photo" style="width:78px;height:78px;border-radius:50%;border:5px solid #fff;background:#fff;box-shadow:inset 0 0 0 4px #0b0c1f"></button>${UI.ib('refresh-cw', { act: 'flip', label: 'Switch camera' }).replace('class="icon-btn"', 'class="icon-btn" style="background:rgba(255,255,255,.12);color:#fff;box-shadow:none"')}`}
      </div>`;
  },
  on: {
    shoot() { const go2 = () => { const c = $('#cam', R.el); c.animate([{ filter: 'brightness(3)' }, { filter: 'none' }], 380); setTimeout(() => { job().proof = true; refresh(); }, 300); }; st.perms.cam ? go2() : askPerm('cam', go2); },
    retake() { job().proof = false; refresh(); },
    use() { go('f7', {}, { replace: true }); },
    flash(el) { el.classList.toggle('on'); el.style.color = el.classList.contains('on') ? 'var(--amber)' : '#fff'; },
    flip() { toast('Switched camera', { tone: 'info', icon: 'refresh-cw', ms: 1200 }); },
    gallery() { viewPhoto('Front'); },
  },
});

/* ---------------- F7 · Payment (+ P5-style confirm) ---------------- */
screen('f7', {
  title: 'Payment complete', group: 'F', parent: 'f1',
  render() {
    const j = job(), fee = j.price + 200, earn = Math.round(j.price * .85 / 10) * 10;
    return `${UI.bar({ title: 'Collect Payment' })}
      <main class="body">
        ${UI.stepper(5, 5, 'Payment')}
        <div class="hero" style="text-align:center;padding:24px"><small style="font-size:13px">Collect from receiver</small><div style="font:800 40px/1.15 var(--font-display);letter-spacing:-.02em;margin:6px 0" class="num">${ks(j.price)}</div><small>Order #${j.id}</small></div>
        <div class="sec">Payment method</div>
        ${[['cash', 'Cash', 'banknote'], ['qr', 'KBZPay / AYA Pay / CB Pay', 'qr-code']].map(([v, l, i]) => `<div class="opt ${j.pay === v ? 'on' : ''}" data-act="pm" data-v="${v}" role="radio" aria-checked="${j.pay === v}">${UI.radio(j.pay === v)}<span class="ti">${l}</span>${ic(i)}</div>`).join('')}
        <div class="card mt">${UI.kv('Delivery fee', ks(3000))}${UI.kv('Fast plan', ks(500))}<div class="kv"><span>Promo</span><b class="neg num">– ${ks(700)}</b></div><div class="kv total"><span>Your earning (85%)</span><b class="num">${ks(earn)}</b></div></div>
      </main>
      <footer class="foot">${UI.btn(j.pay === 'qr' ? 'Show Payment QR' : 'Payment Received', { act: 'paid', icon: j.pay === 'qr' ? 'qr-code' : 'check' })}</footer>`;
  },
  on: {
    pm(el) { job().pay = el.dataset.v; refresh(); },
    paid() {
      const j = job();
      if (j.pay === 'qr') return sheet({ title: 'Scan to pay', sub: 'Ask the receiver to scan with KBZPay, AYA Pay or CB Pay.', body: `<div class="qr">${ART.qr()}</div><p style="text-align:center;font:800 24px var(--font-display);margin:14px 0 0" class="num">${ks(j.price)}</p><p class="hint" style="justify-content:center">${ic('timer')}Waiting for payment…</p>`, actions: [{ label: 'Payment Received', run: () => done() }] });
      modal({ icon: 'banknote', title: `Received ${ks(j.price)}?`, text: 'Confirm you’ve collected the cash from Ma Thida Aye.', actions: [{ label: 'Yes, Received', run: () => done() }, { label: 'Not Yet', kind: 'outline' }] });
      function done() { st.todayTrips++; st.todayEarn += Math.round(j.price * .85 / 10) * 10; go('f8', {}, { replace: true }); }
    },
  },
});

/* ---------------- F8 · Delivery Finished ---------------- */
screen('f8', {
  title: 'Delivery finished', group: 'F',
  render() {
    const j = job(), earn = Math.round(j.price * .85 / 10) * 10;
    return `<main class="body" style="padding-top:76px;text-align:center">
        ${UI.burst()}
        <h1 class="h1 mt">Delivery complete!</h1>
        <p class="lead" style="margin-top:6px">#${j.id} · Finished at ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</p>
        <div class="grid3 mt-l" style="text-align:left"><div class="stat navy"><small>Earned</small><b class="num">${fmt(earn)}<span style="font-size:12px;opacity:.7"> Ks</span></b></div><div class="stat"><small>Distance</small><b>7.6 km</b></div><div class="stat"><small>Time</small><b>33 min</b></div></div>
        <div class="card mt hstack" style="text-align:left">${UI.av('MT')}<span class="grow"><b style="display:block">Min Thu rated you</b>${UI.mini(4)}</span><i class="muted" style="font-size:13.5px">“Very careful!”</i></div>
        <div class="card" style="text-align:left">${UI.kv('Today’s trips', st.todayTrips)}${UI.kv('Today’s earnings', ks(st.todayEarn))}${UI.kv('Tokens earned', '+15 T')}</div>
      </main>
      <footer class="foot">${UI.btn('Find Next Order', { act: 'next', icon: 'search' })}<button class="btn btn-ghost" data-act="offline">Go Offline</button></footer>`;
  },
  on: {
    next() { st.job = null; st.online = true; reset('f1'); },
    offline() { st.job = null; st.online = false; reset('f1'); toast('You’re offline · great work today!', { icon: 'power', tone: 'info' }); },
  },
});

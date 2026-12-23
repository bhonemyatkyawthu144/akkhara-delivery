/* ==========================================================
   A-series · Authentication & registration
   ========================================================== */
const DEMO_PW = 'akkhara2026';
function pwScore(v) { let s = 0; if (v.length >= 8) s++; if (/\d/.test(v)) s++; if (/[A-Z]/.test(v) || /[^\w]/.test(v)) s++; if (v.length >= 12) s++; return v ? Math.max(1, s) : 0; }
function pwMeter(v, id = 'pwm') {
  const s = pwScore(v), lbl = ['', 'Weak passcode', 'Fair passcode', 'Good passcode', 'Strong passcode'][s], col = ['', 'var(--error)', 'var(--warning)', 'var(--navy-500)', 'var(--success)'][s];
  return `<div id="${id}" style="margin:-6px 0 14px"><div class="steps" style="margin:0 0 6px">${[1, 2, 3, 4].map(i => `<i style="${i <= s ? `background:${col}` : ''}"></i>`).join('')}</div><div class="hint" style="margin:0;color:${col || 'var(--muted)'};font-weight:600">${lbl || 'At least 8 characters with a number'}</div></div>`;
}
function enterApp() { st.authed = true; st.loaded = false; reset('b1', {}, { anim: 'fade' }); }
function nrcArt(side) {
  return `<svg viewBox="0 0 160 100" style="width:100%;height:100%;display:block"><rect width="160" height="100" rx="8" fill="${side === 'Front' ? '#f4efe1' : '#eef0e6'}"/><rect width="160" height="22" rx="8" fill="#000080"/><rect y="14" width="160" height="8" fill="#000080"/><text x="80" y="15" font-size="8" font-weight="700" text-anchor="middle" fill="#ffb020" font-family="Inter,sans-serif">NATIONAL REGISTRATION CARD</text>${side === 'Front' ? '<rect x="10" y="30" width="36" height="46" rx="4" fill="#c9cfe0"/><circle cx="28" cy="46" r="9" fill="#8a5a3b"/><path d="M14 76c2-10 8-14 14-14s12 4 14 14z" fill="#000080"/><g fill="#6a6d8a"><rect x="54" y="32" width="70" height="5" rx="2"/><rect x="54" y="43" width="92" height="4" rx="2" opacity=".6"/><rect x="54" y="52" width="80" height="4" rx="2" opacity=".6"/><rect x="54" y="61" width="60" height="4" rx="2" opacity=".6"/><rect x="54" y="72" width="88" height="6" rx="2" fill="#000080"/></g>' : '<g fill="#6a6d8a" opacity=".6"><rect x="12" y="32" width="136" height="4" rx="2"/><rect x="12" y="42" width="120" height="4" rx="2"/><rect x="12" y="52" width="128" height="4" rx="2"/></g><rect x="104" y="64" width="44" height="26" rx="3" fill="none" stroke="#000080" stroke-width="1.5"/><path d="M110 82c6-10 12 2 18-6s8 4 14-2" stroke="#000080" stroke-width="1.4" fill="none"/>'}</svg>`;
}

/* ---------------- A1 · Splash ---------------- */
/* Splash: flat brand navy with a quiet street map (navy on navy, no glow or grid).
   Streets, route and markers share one group tilted -8°, so the route runs exactly on the streets.
   The delivery plays in the empty band between the tagline and the buttons. */
const SPLASH = {
  route: 'M70 664 L70 590 L250 590 L250 520 L322 520', pick: [70, 664], drop: [322, 520],
  map() {
    const minorH = [44, 100, 220, 276, 326, 440, 520, 652, 712, 772, 836], minorV = [10, 130, 190, 322, 382];
    const road = (d, w, c) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
    return `<svg class="sp-map" viewBox="0 0 390 844" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs><linearGradient id="spFade" gradientUnits="userSpaceOnUse" x1="0" y1="330" x2="0" y2="540"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="spMask"><rect x="-80" y="-80" width="550" height="1004" fill="url(#spFade)"/></mask></defs>
      <g mask="url(#spMask)"><g transform="rotate(-8 195 422)">
        ${minorH.map(y => road(`M-80 ${y} H470`, 5, '#08088b')).join('')}
        ${minorV.map(x => road(`M${x} -80 V940`, 5, '#08088b')).join('')}
        ${[160, 380, 590].map(y => road(`M-80 ${y} H470`, 11, '#101098')).join('')}
        ${[70, 250].map(x => road(`M${x} -80 V940`, 11, '#101098')).join('')}
        <rect x="136" y="600" width="108" height="46" rx="8" fill="#0a2a7e"/>
        <text x="190" y="626" class="sp-lbl" text-anchor="middle">People's Park</text>
        <text x="64" y="470" class="sp-lbl" transform="rotate(-90 64 470)">Pyay Rd</text>
        <text x="262" y="586" class="sp-lbl">Bogyoke Rd</text>
      </g></g>
      <g transform="rotate(-8 195 422)">
        <path d="${SPLASH.route}" class="sp-plan"/>
        <path d="${SPLASH.route}" class="sp-done" id="spDone"/>
        <g transform="translate(${SPLASH.pick})"><circle r="9" class="sp-ring"/><circle r="7" fill="#fff"/><circle r="3" fill="#000080"/></g>
        <g class="sp-drop" transform="translate(${SPLASH.drop})">
          <circle r="10" class="sp-ripple"/>
          <g transform="rotate(8)"><g class="sp-pin"><path d="M0 0 C -4 -7 -12 -13 -12 -22 a12 12 0 0 1 24 0 C 12 -13 4 -7 0 0 Z" fill="#ffb020"/><circle cy="-22" r="4.5" fill="#000080"/></g>
            <g transform="translate(-45 -70)"><g class="sp-chip"><rect width="90" height="28" rx="14" fill="#fff"/><circle cx="15" cy="14" r="8" fill="#12a150"/><path d="M11.5 14 l2.5 2.5 l4.5 -5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="29" y="18.5" class="sp-chip-t">Delivered</text></g></g></g>
        </g>
        <g id="spRider" class="sp-rider" transform="translate(${SPLASH.pick})"><g transform="rotate(8)"><circle r="15" fill="#fff"/><svg x="-9.5" y="-10" width="19" height="19" viewBox="0 0 24 24" class="sp-scooter">${ICONS.scooter}</svg></g></g>
      </g></svg>`;
  },
};

screen('a1', {
  title: 'Splash', group: 'A', sb: 'light',
  render() {
    return `<div class="splash">
        ${SPLASH.map()}
        <div class="sp-brand fade-up">
          ${ART.logo(76, { light: true })}
          <div class="sp-name">Akkhara</div>
          <div class="sp-sub">Delivery</div>
          <p>Send anything, anywhere in town.</p>
        </div>
        <div class="sp-cta fade-up d2">${UI.btn('Get Started', { kind: 'accent', go: 'a5' })}<button class="btn btn-ghost" style="color:#fff" data-go="a2">I already have an account</button></div>
      </div>`;
  },
  // One delivery, on a loop: pick-up pulses, the rider eases along the streets while the
  // amber line fills in behind it, the pin lands with a "Delivered" tag, then it fades and restarts.
  mount(el) {
    const svg = $('.sp-map', el), done = $('#spDone', el), rider = $('#spRider', el), drop = $('.sp-drop', el);
    if (!done || !rider) return;
    const len = done.getTotalLength();
    done.style.strokeDasharray = `${len} ${len}`;
    const show = f => { done.style.strokeDashoffset = len * (1 - f); const p = done.getPointAtLength(len * f); rider.setAttribute('transform', `translate(${p.x} ${p.y})`); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { show(1); drop.classList.add('arrived'); return; }
    const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    const WAIT = 900, DRIVE = 4200, HOLD = 2400, CYCLE = WAIT + DRIVE + HOLD;
    let raf, t0 = performance.now(), phase = '';
    const set = ph => { if (ph === phase) return; phase = ph; svg.classList.toggle('waiting', ph === 'wait'); drop.classList.toggle('arrived', ph === 'hold' || ph === 'out'); svg.classList.toggle('out', ph === 'out'); };
    const tick = now => {
      const t = (now - t0) % CYCLE;
      if (t < WAIT) { set('wait'); show(0); }
      else if (t < WAIT + DRIVE) { set('drive'); show(ease((t - WAIT) / DRIVE)); }
      else { set(t > CYCLE - 450 ? 'out' : 'hold'); show(1); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  },
});

/* ---------------- A2 · Login (+ P8 Login Error) ---------------- */
screen('a2', {
  title: 'Login', group: 'A',
  render(p) {
    const err = p.err;
    return `<header class="bar" style="min-height:96px"><span class="spacer"></span><h1></h1><button class="link" data-act="lang" style="font-size:14px;display:flex;align-items:center;gap:6px">${ic('globe')}${st.lang === 'my' ? 'မြန်မာ' : 'English'}</button></header>
      <main class="body">
        <div class="fade-up">${ART.logo(52)}</div>
        <h1 class="display fade-up d1" style="margin-top:22px">Welcome back</h1>
        <p class="lead fade-up d1">Log in to send packages or start driving.</p>
        <div class="mt-l fade-up d2">
          ${UI.field({ label: 'Username or email', id: 'lg-user', icon: 'user', value: st.user.email, ac: 'username' })}
          ${UI.pw({ label: 'Password', id: 'lg-pw', value: err ? '••••••' .replace(/•/g, 'x') : DEMO_PW, err: err ? 'Incorrect password. Please try again.' : null, ac: 'current-password' })}
          <div class="hstack" style="justify-content:space-between;margin:-2px 0 22px">${UI.check('Remember me', { checked: true })}<button class="link" data-go="a4" style="font-size:14px">Forgot passcode?</button></div>
          ${UI.btn('Log In', { act: 'login', id: 'lg-btn' })}
          <div class="hstack" style="margin:18px 0;color:var(--subtle);font-size:13px"><i style="flex:1;height:1px;background:var(--line)"></i>or<i style="flex:1;height:1px;background:var(--line)"></i></div>
          ${UI.btn('Log in with Face ID', { kind: 'outline', icon: 'scan-face', act: 'faceid' })}
        </div>
      </main>
      <footer class="foot"><p class="note" style="margin:0">New to Akkhara? <a data-go="a5">Create account</a></p></footer>`;
  },
  mount(el, p) { if (p.err) later(() => toast(`Wrong password. ${st.loginAttempts} attempt${st.loginAttempts === 1 ? '' : 's'} left.`, { tone: 'err' }), 150); },
  on: {
    lang() { st.lang = st.lang === 'my' ? 'en' : 'my'; applyPrefs(); refresh(); },
    async login(el) {
      const u = $('#lg-user', R.el), pw = $('#lg-pw', R.el);
      if (!u.value.trim()) return fieldError(u, 'Enter your username or email');
      if (!pw.value) return fieldError(pw, 'Enter your password');
      await busy(el, 900);
      if (pw.value.length < 8) {
        st.loginAttempts = Math.max(0, st.loginAttempts - 1);
        if (!st.loginAttempts) { st.loginAttempts = 3; return modal({ icon: 'lock', tone: 'err', title: 'Account temporarily locked', text: 'Too many wrong attempts. Reset your passcode or try again in 15 minutes.', actions: [{ label: 'Reset Passcode', run: () => go('a4') }, { label: 'OK', kind: 'outline' }] }); }
        fieldError(pw, 'Incorrect password. Please try again.');
        toast(`Wrong password. ${st.loginAttempts} attempt${st.loginAttempts === 1 ? '' : 's'} left.`, { tone: 'err' });
        return;
      }
      st.loginAttempts = 3;
      st.mfa ? go('a3', { mode: 'login' }) : enterApp();
    },
    faceid() {
      const ov = modal({ top: `<div style="width:96px;height:96px;margin:0 auto 14px;border-radius:28px;display:grid;place-items:center;background:var(--primary-soft);color:var(--primary-ink)" data-fid>${ic('scan-face', '').replace('class="ic ', 'style="width:56px;height:56px" class="ic ')}</div>`, title: 'Face ID', text: 'Look at your phone to log in', actions: [{ label: 'Cancel', kind: 'ghost' }] });
      setTimeout(() => { const f = $('[data-fid]', ov.el); if (!f) return; f.style.background = 'var(--success-soft)'; f.style.color = 'var(--success)'; f.innerHTML = ic('circle-check', '').replace('class="ic ', 'style="width:56px;height:56px" class="ic '); $('h3', ov.el).textContent = 'Welcome back, Min Thu'; }, 1300);
      setTimeout(() => { if (OV.includes(ov)) { closeOv(ov); enterApp(); } }, 2000);
    },
  },
});

/* ---------------- A3 · Email Verification (+ P9 Code Sent Toast) ---------------- */
screen('a3', {
  title: 'Email verification', group: 'A', parent: 'a2',
  render(p) {
    const pre = p.blank ? '' : '482';
    return `${UI.bar({ title: 'Verification' })}
      <main class="body">
        <span class="tile xl soft round">${ic('mail')}</span>
        <h1 class="h1 mt">Check your email</h1>
        <p class="lead">We sent a 6-digit code to <b style="color:var(--ink)">${maskEmail(st.user.email)}</b>. Enter it below to continue.</p>
        <div class="otp" id="otp">${[0, 1, 2, 3, 4, 5].map(i => `<input inputmode="numeric" autocomplete="one-time-code" aria-label="Digit ${i + 1}" value="${pre[i] || ''}" class="${pre[i] ? 'filled' : ''}">`).join('')}</div>
        <div class="hint err" id="otp-err" style="display:none">${ic('circle-alert')}That code is incorrect. Check the latest email.</div>
        <p class="muted" style="font-size:14px;margin-top:18px" id="resend">Didn’t get it? <b style="color:var(--ink)">Resend in <span class="num" id="cd">00:45</span></b></p>
      </main>
      <footer class="foot">${UI.btn('Verify', { act: 'verify', id: 'vf', disabled: pre.length < 6 })}</footer>`;
  },
  mount(el, p) {
    const ins = $$('#otp input', el), btn = $('#vf', el);
    const upd = () => { const v = ins.map(i => i.value).join(''); btn.disabled = v.length < 6; ins.forEach(i => i.classList.toggle('filled', !!i.value)); $('#otp', el).classList.remove('err'); $('#otp-err', el).style.display = 'none'; };
    ins.forEach((inp, i) => {
      inp.addEventListener('input', () => {
        const d = inp.value.replace(/\D/g, '');
        if (d.length > 1) { d.split('').forEach((c, k) => ins[i + k] && (ins[i + k].value = c)); (ins[Math.min(5, i + d.length)] || ins[5]).focus(); }
        else { inp.value = d; if (d && ins[i + 1]) ins[i + 1].focus(); }
        upd();
      });
      inp.addEventListener('keydown', e => { if (e.key === 'Backspace' && !inp.value && ins[i - 1]) { ins[i - 1].focus(); ins[i - 1].value = ''; upd(); } });
      inp.addEventListener('paste', e => { const d = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6); if (d) { e.preventDefault(); d.split('').forEach((c, k) => ins[k] && (ins[k].value = c)); ins[Math.min(5, d.length)].focus(); upd(); } });
    });
    setTimeout(() => (ins.find(i => !i.value) || ins[5]).focus(), 420);
    let s = 45; const cd = () => { const r = $('#resend', el); if (!r) return; if (s <= 0) { r.innerHTML = `Didn’t get it? <button class="link" data-act="resend">Resend code</button>`; return; } $('#cd', el).textContent = `00:${String(s).padStart(2, '0')}`; s--; later(cd, 1000); };
    cd(); el._resetCd = () => { s = 45; $('#resend', el).innerHTML = `Didn’t get it? <b style="color:var(--ink)">Resend in <span class="num" id="cd">00:45</span></b>`; cd(); };
  },
  on: {
    resend() { toast(`New code sent to ${maskEmail(st.user.email)}`, { icon: 'check' }); if (R.el._resetCd) R.el._resetCd(); },
    async verify(el) {
      const code = $$('#otp input', R.el).map(i => i.value).join('');
      await busy(el, 800);
      if (code === '000000') { $('#otp', R.el).classList.add('err'); $('#otp-err', R.el).style.display = 'flex'; return; }
      const mode = cur().params.mode;
      if (mode === 'register') reset('a8');
      else if (mode === 'reset') go('j5', { mode: 'reset' }, { replace: true });
      else enterApp();
    },
  },
});

/* ---------------- A4 · Forgot Passcode ---------------- */
screen('a4', {
  title: 'Forgot passcode', group: 'A', parent: 'a2',
  render() {
    return `${UI.bar({ title: 'Forgot Passcode' })}
      <main class="body">
        <span class="tile xl navy round">${ic('lock')}</span>
        <h1 class="h1 mt">Reset your passcode</h1>
        <p class="lead">Enter the email linked to your account. We’ll send you a code to create a new passcode.</p>
        <div class="mt-l">${UI.field({ label: 'Email address', id: 'fp-mail', icon: 'mail', value: st.user.email, type: 'email', inputmode: 'email' })}</div>
        <div class="notice">${ic('info')}<span>For security, the code expires in 10 minutes.</span></div>
      </main>
      <footer class="foot">${UI.btn('Send Code', { act: 'send', icon: 'send' })}</footer>`;
  },
  on: {
    async send(el) {
      const m = $('#fp-mail', R.el);
      if (!/^\S+@\S+\.\S+$/.test(m.value)) return fieldError(m, 'Enter a valid email address');
      await busy(el, 900);
      toast(`New code sent to ${maskEmail(m.value)}`);
      go('a3', { mode: 'reset', blank: true });
    },
  },
});

/* ---------------- A5–A7 · Registration ---------------- */
function regReq(ids) { let ok = true; ids.forEach(([id, msg]) => { const e = $('#' + id, R.el); if (e && !e.value.trim()) { fieldError(e, msg); ok = false; } }); return ok; }
screen('a5', {
  title: 'Register · personal info', group: 'A',
  render() {
    const r = st.reg;
    return `${UI.bar({ title: 'Create Account' })}
      <main class="body">
        ${UI.stepper(3, 1, 'Personal info')}
        <div class="field half"><div>${UI.field({ label: 'First name', id: 'r-first', bind: 'reg.first', value: r.first, fcls: 'mb0' })}</div><div>${UI.field({ label: 'Last name', id: 'r-last', bind: 'reg.last', value: r.last })}</div></div>
        ${UI.field({ label: 'Username', id: 'r-user', bind: 'reg.username', value: r.username, icon: 'user', hint: `${ic('circle-check')}@${esc(r.username)} is available`, hintCls: 'ok' })}
        ${UI.field({ label: 'Father’s name', id: 'r-father', bind: 'reg.father', value: r.father, icon: 'users' })}
        <div class="field half"><div>${UI.field({ label: 'Date of birth', id: 'r-dob', bind: 'reg.dob', value: r.dob, type: 'date', icon: 'calendar' })}</div><div>${UI.field({ label: 'Phone number', id: 'r-phone', bind: 'reg.phone', value: r.phone, icon: 'phone', inputmode: 'tel', type: 'tel' })}</div></div>
      </main>
      <footer class="foot">${UI.btn('Continue', { act: 'next' })}<p class="note" style="margin:0">Already have an account? <a data-go="a2">Log in</a></p></footer>`;
  },
  onInput(t) { if (t.id === 'r-user') { const h = t.closest('.field').querySelector('.hint'); const taken = ['admin', 'akkhara', 'kominthu1'].includes(t.value.toLowerCase()); if (h) { h.className = `hint ${t.value ? (taken ? 'err' : 'ok') : ''}`; h.innerHTML = t.value ? (taken ? `${ic('circle-alert')}@${esc(t.value)} is taken` : `${ic('circle-check')}@${esc(t.value)} is available`) : 'Letters, numbers and dots'; } } },
  on: { next() { if (regReq([['r-first', 'Required'], ['r-last', 'Required'], ['r-user', 'Choose a username'], ['r-father', 'Required for NRC matching'], ['r-dob', 'Required'], ['r-phone', 'Enter your phone number']])) go('a6'); } },
});
screen('a6', {
  title: 'Register · ID & address', group: 'A', parent: 'a5',
  render(p) {
    const r = st.reg;
    return `${UI.bar({ title: 'Create Account' })}
      <main class="body">
        ${UI.stepper(3, 2, 'ID & address')}
        <div class="field half"><div>${UI.select({ label: 'Nationality', icon: 'globe', value: r.nationality, act: 'nat' })}</div><div>${UI.select({ label: 'Occupation', icon: 'briefcase', value: r.occupation, act: 'occ' })}</div></div>
        ${UI.field({ label: 'NRC number', id: 'r-nrc', bind: 'reg.nrc', value: r.nrc, icon: 'id-card', hint: 'Format: 12/KaMaYa(N)123456' })}
        ${UI.field({ label: 'Email', id: 'r-mail', bind: 'reg.email', value: r.email, icon: 'mail', type: 'email', inputmode: 'email' })}
        <div class="field half"><div>${UI.select({ label: 'Division', icon: 'map', value: r.division, act: 'div' })}</div><div>${UI.select({ label: 'Township', icon: 'map-pin', value: r.township, ph: 'Select', act: 'town', err: p.terr ? 'Required' : null, id: 'r-town' })}</div></div>
        ${UI.field({ label: 'Address', id: 'r-addr', bind: 'reg.address', value: r.address, icon: 'house' })}
      </main>
      <footer class="foot">${UI.btn('Continue', { act: 'next' })}</footer>`;
  },
  on: {
    nat() { pickSheet({ title: 'Nationality', items: DATA.nationalities, cur: st.reg.nationality, onPick: v => { st.reg.nationality = v; refresh(); } }); },
    occ() { pickSheet({ title: 'Occupation', items: DATA.occupations, cur: st.reg.occupation, onPick: v => { st.reg.occupation = v; refresh(); } }); },
    div() { pickSheet({ title: 'Division', items: DATA.divisions, cur: st.reg.division, onPick: v => { st.reg.division = v; st.reg.township = ''; refresh(); } }); },
    town() { townshipSheet(st.reg.township, v => { st.reg.township = v; cur().params.terr = false; refresh(); }); },
    next() {
      const ok = regReq([['r-nrc', 'Enter your NRC number'], ['r-mail', 'Enter your email'], ['r-addr', 'Enter your address']]);
      const m = $('#r-mail', R.el); if (m.value && !/^\S+@\S+\.\S+$/.test(m.value)) return fieldError(m, 'Enter a valid email address');
      if (!st.reg.township) { cur().params.terr = true; refresh(); return; }
      ok && go('a7');
    },
  },
});
function townshipSheet(curV, onPick) { pickSheet({ title: 'Select township', items: DATA.townships, cur: curV || 'Kamayut', search: 'Search township', cta: v => `Select ${v}`, onPick }); }
screen('a7', {
  title: 'Register · verify identity', group: 'A', parent: 'a6',
  render() {
    const r = st.reg, ready = r.nrcFront && r.nrcBack && r.pw.length >= 8 && r.pw === r.pw2 && r.terms;
    const tile = side => r['nrc' + side] ? `<div class="ph" style="aspect-ratio:1.45;border-radius:18px;box-shadow:inset 0 0 0 1px var(--line)" data-act="viewNrc" data-v="${side}">${nrcArt(side)}<span class="tag" style="display:flex;align-items:center;justify-content:center;gap:4px">${ic('check').replace('class="ic ', 'style="width:12px;height:12px;stroke-width:3;color:var(--success)" class="ic ')}NRC ${side}</span></div>` : `<button class="ph add" style="aspect-ratio:1.45;border-radius:18px" data-act="nrc" data-v="${side}">${ic('camera')}<b style="color:var(--ink);font-size:13.5px">NRC ${side}</b><span style="font-weight:500">Tap to upload</span></button>`;
    return `${UI.bar({ title: 'Create Account' })}
      <main class="body">
        ${UI.stepper(3, 3, 'Verify identity')}
        <h2 class="h2">Upload your NRC</h2><p class="lead" style="font-size:14px;margin-bottom:16px">Take clear photos of the front and back of your NRC card.</p>
        <div class="grid2" style="margin-bottom:20px">${tile('Front')}${tile('Back')}</div>
        ${UI.pw({ label: 'Create password', id: 'r-pw', bind: 'reg.pw', value: r.pw, ph: 'At least 8 characters' })}
        <div id="pwm-wrap">${pwMeter(r.pw)}</div>
        ${UI.pw({ label: 'Confirm password', id: 'r-pw2', bind: 'reg.pw2', value: r.pw2, ph: 'Re-enter password' })}
        <div id="match" class="hint" style="margin:-8px 0 16px"></div>
        ${UI.check('I agree to the <a class="link" data-act="terms">Terms & Conditions</a> and <a class="link" data-act="terms">Privacy Policy</a>.', { checked: r.terms, bind: 'reg.terms' })}
      </main>
      <footer class="foot">${UI.btn('Submit for Review', { act: 'submit', id: 'r-sub', disabled: !ready })}</footer>`;
  },
  onInput(t, el) {
    const r = st.reg;
    if (t.id === 'r-pw') $('#pwm-wrap', el).innerHTML = pwMeter(r.pw);
    const m = $('#match', el); m.className = 'hint ' + (r.pw2 ? (r.pw === r.pw2 ? 'ok' : 'err') : ''); m.innerHTML = r.pw2 ? (r.pw === r.pw2 ? `${ic('circle-check')}Passwords match` : `${ic('circle-alert')}Passwords don’t match`) : '';
    $('#r-sub', el).disabled = !(r.nrcFront && r.nrcBack && r.pw.length >= 8 && r.pw === r.pw2 && r.terms);
  },
  on: {
    nrc(el) { const side = el.dataset.v; capturePhoto(() => { st.reg['nrc' + side] = true; refresh(); toast(`NRC ${side.toLowerCase()} uploaded`, { icon: 'id-card' }); }); },
    viewNrc(el) { modal({ title: `NRC ${el.dataset.v}`, top: `<div style="border-radius:16px;overflow:hidden;margin:-6px 0 14px">${nrcArt(el.dataset.v)}</div>`, text: 'Text is readable and all four corners are visible.', actions: [{ label: 'Retake', kind: 'outline', run: () => { st.reg['nrc' + el.dataset.v] = false; refresh(); } }, { label: 'Looks good' }] }); },
    terms() { sheet({ title: 'Terms & Privacy', body: `<div style="font-size:14.5px;line-height:1.6;color:var(--ink-2)"><p><b>1. Using Akkhara.</b> You must be 18+ and provide accurate NRC details. One account per person.</p><p><b>2. Items.</b> You’re responsible for what you send. Prohibited items are listed in the Guide.</p><p><b>3. Payments.</b> Fees are shown before you confirm. Cancelling is free until a driver accepts. After that, a 500 Ks fee applies.</p><p><b>4. Privacy.</b> We use your location only while the app is open to match drivers and show tracking. NRC images are encrypted and reviewed by verified staff.</p></div>`, actions: [{ label: 'I Agree', run: () => { st.reg.terms = true; refresh(); } }] }); },
    async submit(el) { await busy(el, 1100); go('a3', { mode: 'register', blank: true }); toast(`Code sent to ${maskEmail(st.reg.email)}`); },
  },
});

/* ---------------- A8 · Waiting for Approval ---------------- */
screen('a8', {
  title: 'Waiting for approval', group: 'A',
  render(p) {
    const done = p.approved;
    return `<main class="body" style="padding-top:84px;text-align:center">
        <div style="position:relative;width:168px;height:168px;margin:0 auto"><div style="position:absolute;inset:0;border-radius:50%;background:var(--primary-soft)"></div>
          <svg viewBox="0 0 168 168" style="position:absolute;inset:0"><circle cx="84" cy="84" r="70" fill="none" stroke="var(--primary-soft-2)" stroke-width="6"/><circle cx="84" cy="84" r="70" fill="none" stroke="var(--amber)" stroke-width="6" stroke-linecap="round" stroke-dasharray="440" stroke-dashoffset="${done ? 0 : 300}" transform="rotate(-90 84 84)" style="transition:stroke-dashoffset 1s var(--ease-out)"/></svg>
          <div style="position:absolute;inset:34px;border-radius:50%;background:${done ? 'var(--success)' : 'var(--primary)'};color:#fff;display:grid;place-items:center;box-shadow:var(--sh-primary)">${ic(done ? 'check' : 'clock').replace('class="ic ', 'style="width:46px;height:46px" class="ic ')}</div></div>
        <h1 class="h1 mt-l">${done ? 'You’re approved!' : 'Waiting for approval'}</h1>
        <p class="lead">${done ? `Welcome to Akkhara, Ko ${esc(st.reg.first)} ${esc(st.reg.last)}. Log in to send your first package.` : `Thanks, Ko ${esc(st.reg.first)} ${esc(st.reg.last)}! An admin is checking your details. This usually takes up to 24 hours.`}</p>
        <div class="card mt-l tl" style="text-align:left;padding:18px">
          <div class="tl-i done"><span class="tl-dot">${ic('check')}</span><div><b>Account submitted</b><span>Today, ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span></div></div>
          <div class="tl-i ${done ? 'done' : 'cur'}"><span class="tl-dot">${done ? ic('check') : ''}</span><div><b>Admin review</b><span>${done ? 'NRC verified' : 'In progress'}</span></div></div>
          <div class="tl-i ${done ? 'done' : 'todo'}"><span class="tl-dot">${done ? ic('check') : ''}</span><div><b>Account approved</b><span>${done ? 'Just now' : 'We’ll notify you'}</span></div></div>
        </div>
      </main>
      <footer class="foot">${UI.btn(done ? 'Log In' : 'Back to Login', { act: 'login' })}<button class="btn btn-ghost" data-go="j7">Contact Support</button></footer>`;
  },
  mount(el, p) { if (!p.approved) later(() => { cur().params.approved = true; refresh(); toast('Your account has been approved', { icon: 'badge-check' }); }, 6000); },
  on: { login() { reset('a2', {}, { under: ['a1'] }); } },
});

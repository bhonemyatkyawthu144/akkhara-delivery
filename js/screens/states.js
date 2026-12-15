/* ==========================================================
   P-series · Shared system states: permissions, offline, session
   ========================================================== */
const PERMS = {
  loc: { icon: 'map-pin', title: 'Allow location access', text: 'We use your location to find nearby drivers and track deliveries.', perks: ['Faster pick-up suggestions', 'Live driver tracking'], ok: 'Allow While Using App', deny: 'You can set pick-up manually anytime' },
  cam: { icon: 'camera', title: 'Allow camera access', text: 'Needed to take the 4 side photos and proof photos.', perks: ['Drivers verify items faster', 'Photos stay private to your order'], ok: 'Allow Camera', deny: 'Camera is needed to add photos' },
  notif: { icon: 'bell', title: 'Turn on notifications', text: 'Get updates when your driver arrives or you earn tokens.', perks: ['Live delivery updates', 'Token rewards & promos'], ok: 'Turn On', deny: 'You can turn notifications on in Settings' },
};
function askPerm(kind, then) {
  if (OV.some(o => o.perm === kind)) return;
  const p = PERMS[kind];
  const ov = modal({
    icon: p.icon, big: true, title: p.title, text: p.text,
    body: `<div class="perks">${p.perks.map(x => `<div>${ic('check')}${x}</div>`).join('')}</div>`,
    actions: [
      { label: p.ok, run: () => { st.perms[kind] = true; if (kind === 'notif') st.notif = true; then ? then() : toast(kind === 'notif' ? 'Notifications on' : kind === 'loc' ? 'Location access allowed' : 'Camera access allowed', { icon: p.icon, ms: 1500 }); } },
      { label: 'Not Now', kind: 'ghost', run: () => toast(p.deny, { tone: 'info', icon: p.icon, ms: 2200 }) },
    ],
  });
  ov.perm = kind;
  return ov;
}
function sessionExpired() {
  modal({ icon: 'lock', title: 'Session expired', text: 'For your security, please log in again to continue.', dismiss: false, actions: [{ label: 'Log In Again', run: () => { st.authed = false; st.loaded = false; reset('a2', {}, { under: ['a1'] }); } }] });
}

/* ---------------- P11 · No Internet ---------------- */
screen('p11', {
  title: 'No internet', group: 'P',
  render() {
    return `<main class="body" style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding-bottom:80px">
        <div class="fade-up">${ART.noWifi()}</div>
        <h1 class="h1 mt-l fade-up d1">No internet connection</h1>
        <p class="lead fade-up d1" style="max-width:300px">Check your Wi-Fi or mobile data. Your draft order is saved.</p>
        <div class="fade-up d2" style="margin-top:24px">${UI.btn('Try Again', { act: 'retry', icon: 'refresh-cw', cls: 'auto' })}</div>
        <p class="hint fade-up d3" style="margin-top:18px">${ic('wifi-off')}Offline since ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</p>
      </main>`;
  },
  on: {
    async retry(el) {
      await busy(el, 1400);
      if (navigator.onLine === false) return toast('Still offline · check your connection', { tone: 'err', icon: 'wifi-off' });
      toast('Back online', { icon: 'check' });
      R.stack.length > 1 ? back() : reset(st.authed ? 'b1' : 'a1');
    },
  },
});
window.addEventListener('offline', () => { if (cur().id !== 'p11') go('p11', {}, { anim: 'fade' }); });
window.addEventListener('online', () => { if (cur().id === 'p11') toast('Connection restored', { icon: 'check' }); });

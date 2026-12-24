/* Smit & Amrita invitation, version 6.4 (24 Dec 2026). app.js = animations and logic. No editing needed; text and settings live in config.js.
   6.4: last story page shows the sister's line (UI.sisLine) signed with her name (UI.sisSig) under the closing line; hidden if empty.
   6.3: every letter now finishes appearing (the last letters on a page, e.g. "ri" of Kothari, stayed faded); RSVP form no longer shows
        the "Up to N including you" line.
   6.2: when RSVP is connected (CONFIG.scriptUrl), the plain site address or an unrecognised link shows only a closed cover page
        (no programme, venues or reply form) asking the guest to open their personal link, with the WhatsApp button.
   6.1: envelope address reads "For <name>" (no "the"), e.g. "For Bhavin & Family", "For Smit Modi".
   6: ribbon opens by tap, pull in any direction, swipe up or the "Tap to open" button; shorter wait between swipes (CONFIG.swipeGap);
      fainter flowers (CONFIG.petalAlpha); Drive images and video clips built in (were add-ons in config.js 5.2/5.3). */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp = (v,a,b) => Math.min(b, Math.max(a, v));
const seg = (v,a,b) => clamp((v-a)/(b-a), 0, 1);
const sm = x => { x = clamp(x,0,1); return x*x*(3-2*x); };
const back = k => { if (k <= 0) return 0; if (k >= 1) return 1; const c1 = 1.70158, c3 = c1 + 1; return 1 + c3*Math.pow(k-1,3) + c1*Math.pow(k-1,2); };
const easeIO = k => k < .5 ? 2*k*k : 1 - Math.pow(-2*k+2, 2)/2;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOLD = .86;
const GAP = () => Math.max(400, +CONFIG.swipeGap || 1000);   // ms after a page appears before the next swipe is accepted
let lang = 'en', guest = 'pending', sent = null, tick = null, ready = false, broken = false, SC = [], idx = 0, busy = false, anim = null, inStory = true, leftAt = 0, maxY = 0;
let opt = 1, scrollOpen = false, shownAt = 0, hintT = 0;
const PICS = { 2: {}, 3: {} };
const t = k => UI[lang][k];
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch(e){ return null; } };
const gName = () => !guest || guest === 'pending' || !guest.name ? '' : (lang === 'gu' ? (guest.nameGu || guest.name) : guest.name);
const stageEl = $('#stage');

/* ---------- translucent flowers, drawn behind the text ---------- */
const Petals = (() => {
  const cv = $('#petals'), cx = cv.getContext('2d');
  let w = 0, h = 0, ps = [], on = false, raf = 0, mode = 'mix';
  const alpha = () => clamp(CONFIG.petalAlpha == null ? .22 : +CONFIG.petalAlpha, 0, 1);
  const pick = () => {
    const r = Math.random();
    if (mode === 'rose') return r < .9 ? 'rose' : 'gold';
    if (mode === 'marigold') return r < .55 ? 'mari' : r < .95 ? 'mogra' : 'gold';
    return r < .4 ? 'rose' : r < .65 ? 'mari' : r < .88 ? 'mogra' : 'gold';
  };
  function size(){ const d = Math.min(2, devicePixelRatio || 1); w = stageEl.clientWidth; h = stageEl.clientHeight; cv.width = w*d; cv.height = h*d; cx.setTransform(d,0,0,d,0,0); }
  function mk(burst, x, y){
    const k = pick();
    return { k, x: x == null ? Math.random()*w : x, y: y == null ? Math.random()*h - h*.3 : y,
      s: k === 'rose' ? 7 + Math.random()*5 : k === 'gold' ? 3 + Math.random()*2.5 : 5 + Math.random()*3.5,
      r: Math.random()*6.28, vr: (Math.random()-.5)*.04, vx: burst ? (Math.random()-.5)*7 : 0,
      vy: burst ? -(1.5 + Math.random()*4.5) : .4 + Math.random()*.6, ph: Math.random()*6.28, burst, tone: Math.random() };
  }
  function rose(p){
    const s = p.s, g = cx.createRadialGradient(-s*.2, -s*.3, s*.1, 0, 0, s*1.1), deep = p.tone < .5;
    g.addColorStop(0, deep ? '#D8344F' : '#E85A74'); g.addColorStop(.6, deep ? '#9E1530' : '#C2304E'); g.addColorStop(1, deep ? '#5C0A1C' : '#86183A');
    cx.fillStyle = g; cx.beginPath(); cx.moveTo(0, -s);
    cx.bezierCurveTo(s*1.1, -s*.8, s*.9, s*.7, 0, s); cx.bezierCurveTo(-s*.9, s*.7, -s*1.1, -s*.8, 0, -s); cx.fill();
  }
  function mari(p){
    const s = p.s, n = 11;
    for (let i = 0; i < n; i++){ const a = i/n*6.283; cx.fillStyle = i % 2 ? '#F0A020' : '#E07A10'; cx.beginPath(); cx.arc(Math.cos(a)*s*.55, Math.sin(a)*s*.55, s*.48, 0, 6.283); cx.fill(); }
    cx.fillStyle = '#F7B733'; cx.beginPath(); cx.arc(0, 0, s*.5, 0, 6.283); cx.fill();
  }
  function mogra(p){
    const s = p.s;
    for (let i = 0; i < 5; i++){ cx.save(); cx.rotate(i*1.2566); cx.fillStyle = '#FFFDF6'; cx.beginPath(); cx.ellipse(0, -s*.55, s*.32, s*.58, 0, 0, 6.283); cx.fill(); cx.restore(); }
    cx.fillStyle = '#F2D36B'; cx.beginPath(); cx.arc(0, 0, s*.18, 0, 6.283); cx.fill();
  }
  function gold(p){
    const s = p.s, l = .55 + .45*Math.abs(Math.cos(p.ph*2));
    cx.fillStyle = `rgb(${Math.round(200+40*l)},${Math.round(160+40*l)},${Math.round(70+40*l)})`;
    cx.beginPath(); cx.moveTo(-s, -s*.4); cx.lineTo(s*.3, -s); cx.lineTo(s, s*.2); cx.lineTo(-s*.2, s); cx.closePath(); cx.fill();
  }
  function draw(p){
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r);
    cx.scale(1, .4 + .6*Math.abs(Math.cos(p.ph*.7)));
    cx.globalAlpha = p.burst ? Math.min(1, alpha()*1.6) : alpha();
    if (p.k === 'rose') rose(p); else if (p.k === 'mari') mari(p); else if (p.k === 'mogra') mogra(p); else gold(p);
    cx.restore();
  }
  function frame(){
    if (!on) return; cx.clearRect(0,0,w,h);
    for (let i = ps.length-1; i >= 0; i--){
      const p = ps[i]; p.ph += .025; p.r += p.vr;
      if (p.burst){ p.vx *= .98; p.vy = Math.min(p.vy + .07, 2.2); }
      p.x += p.vx + Math.sin(p.ph)*.5; p.y += p.vy;
      if (p.y > h + 24 || p.x < -40 || p.x > w + 40){ if (p.burst){ ps.splice(i,1); continue; } Object.assign(p, mk(false, null, -24)); }
      draw(p);
    }
    raf = requestAnimationFrame(frame);
  }
  return {
    start(){ if (on) return; size(); const n = reduce ? 5 : (w < 520 ? 10 : 14); for (let i=0;i<n;i++) ps.push(mk(false)); on = true; frame(); },
    burst(x, y, n){ if (reduce) return; if (!on) this.start(); const k = Math.min(n || 50, Math.max(0, 120 - ps.length)); for (let i=0;i<k;i++) ps.push(mk(true, x, y)); },
    pause(){ on = false; cancelAnimationFrame(raf); },
    resume(){ if (!on && ps.length){ on = true; frame(); } },
    setMode(m){ mode = m; ps.forEach(p => { if (!p.burst) p.k = pick(); }); },
    size
  };
})();
document.addEventListener('visibilitychange', () => document.hidden ? Petals.pause() : Petals.resume());
function burstEl(el, n){ if (!el) return; const r = el.getBoundingClientRect(), s = stageEl.getBoundingClientRect(); Petals.burst(r.left - s.left + r.width/2, r.top - s.top + r.height/2, n); }
function burstAt(fx, fy, n){ Petals.burst(stageEl.clientWidth*fx, stageEl.clientHeight*fy, n); }

/* ---------- data ---------- */
function jsonp(params, ms=12000){
  return new Promise((resolve, reject) => {
    const cb = 'cb' + Math.random().toString(36).slice(2), s = document.createElement('script');
    const done = () => { clearTimeout(timer); delete window[cb]; s.remove(); };
    const timer = setTimeout(() => { done(); reject(new Error('timeout')); }, ms);
    window[cb] = d => { done(); resolve(d); };
    s.onerror = () => { done(); reject(new Error('network')); };
    s.src = CONFIG.scriptUrl + (CONFIG.scriptUrl.includes('?') ? '&' : '?') + new URLSearchParams(Object.assign({}, params, { cb })).toString();
    document.head.appendChild(s);
  });
}
const myType = () => (guest && guest.type === 1) ? 1 : 2;
const myEvents = () => EVENTS.filter(e => e.types.includes(myType()));
const canRsvp = () => !!(guest && guest.id);
/* live site with no personal link (or an unrecognised one): show only the closed cover page */
const isLocked = () => !!CONFIG.scriptUrl && guest !== 'pending' && !canRsvp();
function venueOf(e){
  const v = VENUES[e.venue];
  if (!v.private) return { name: v.name[lang], addr: v.addr[lang], map: v.map };
  const p = guest && guest.privateVenues && guest.privateVenues[e.venue];
  return p ? { name: p.name, addr: p.address, map: p.map } : null;
}

/* ---------- line art (look 1) ---------- */
const D = (a,b) => ` class="ln draw" pathLength="1" data-d="${a},${b}"`;
const DP = (cls,a,b) => ` class="${cls} draw" pathLength="1" data-d="${a},${b}"`;
const pop = (tt, inner) => `<g class="pop" data-pop="${tt}">${inner}</g>`;
const f1 = n => (+n).toFixed(1);
const star = (x,y,r) => `M${x} ${y-r}L${x+r*.28} ${y-r*.28}L${x+r} ${y}L${x+r*.28} ${y+r*.28}L${x} ${y+r}L${x-r*.28} ${y+r*.28}L${x-r} ${y}L${x-r*.28} ${y-r*.28}Z`;
const bz = (tt,a,b,c,d) => { const u = 1-tt; return u*u*u*a + 3*u*u*tt*b + 3*u*tt*tt*c + tt*tt*tt*d; };
function fig(x, y, s, k, o = {}){
  const X = v => f1(x + v*s), Y = v => f1(y + v*s);
  const seated = k.length > 1, fem = k[0] === 'f';
  const d = o.d || [.1, .42], dd = (a) => DP(a, d[0], d[1]);
  const hy = seated ? -40 : -58, sh = seated ? -32 : -50;
  let b = `<circle${dd('pt b')} cx="${X(0)}" cy="${Y(hy)}" r="${f1(6*s)}"/>`;
  if (!seated){
    if (fem) b += `<path${dd('pt b')} d="M${X(-9)} ${Y(sh)}L${X(9)} ${Y(sh)}L${X(0)} ${Y(-34)}Z"/><path${dd('pt b')} d="M${X(0)} ${Y(-34)}L${X(-13)} ${Y(-6)}L${X(13)} ${Y(-6)}Z"/><path${dd('pt l')} d="M${X(-4)} ${Y(-6)}L${X(-5)} ${Y(0)}M${X(4)} ${Y(-6)}L${X(5)} ${Y(0)}"/>`;
    else b += `<path${dd('pt b')} d="M${X(-10)} ${Y(sh)}L${X(10)} ${Y(sh)}L${X(0)} ${Y(-32)}Z"/><path${dd('pt b')} d="M${X(0)} ${Y(-32)}L${X(-8)} ${Y(-18)}L${X(8)} ${Y(-18)}Z"/><path${dd('pt l')} d="M${X(-5)} ${Y(-18)}L${X(-7)} ${Y(0)}M${X(5)} ${Y(-18)}L${X(7)} ${Y(0)}"/>`;
  } else {
    b += `<path${dd('pt b')} d="M${X(-9)} ${Y(sh)}L${X(9)} ${Y(sh)}L${X(0)} ${Y(-16)}Z"/>`;
    b += fem ? `<path${dd('pt b')} d="M${X(0)} ${Y(-16)}L${X(-16)} ${Y(0)}L${X(16)} ${Y(0)}Z"/>` : `<path${dd('pt b')} d="M${X(-8)} ${Y(-16)}L${X(8)} ${Y(-16)}L${X(16)} ${Y(0)}L${X(-16)} ${Y(0)}Z"/>`;
  }
  if (fem && !seated && o.dupatta !== false) b += `<path${dd('pt l')} d="M${X(-9)} ${Y(sh)}Q${X(-14)} ${Y(-30)} ${X(-11)} ${Y(-14)}"/>`;
  const A = o.arms || [[-4,10,-6,20],[4,10,6,20]], sx = [-8, 8], ac = o.armCls || [];
  const arms = A.map((a,i) => { const ox = X(sx[i]), oy = Y(sh+1);
    return `<path${dd('pt l arm ' + (ac[i] || ''))} style="transform-origin:${ox}px ${oy}px" d="M${ox} ${oy}L${X(sx[i]+a[0])} ${Y(sh+1+a[1])}L${X(sx[i]+a[2])} ${Y(sh+1+a[3])}"/>`; }).join('');
  return `<g class="fg ${o.cls || ''}">${b}${arms}${o.extra || ''}</g>`;
}
const DIYA = tt => `<svg class="diya" viewBox="0 0 60 46" aria-hidden="true"><g class="pop" data-pop="${tt}"><g class="flk"><ellipse cx="30" cy="15" rx="11" ry="14" fill="rgba(255,190,80,.35)"/><path d="M30 2C23 11 25 21 30 24C35 21 37 11 30 2Z" fill="#FFC94D"/><path d="M30 10C27 15 28 20 30 22C32 20 33 15 30 10Z" fill="#FFF3C4"/></g></g><path d="M6 26C10 42 50 42 54 26Z" fill="#A8541F"/><path d="M6 26H54" stroke="#E2C987" stroke-width="2"/></svg>`;
const KAL = (a,b) => `
  <path${D(a,a+.2)} d="M40 68C14 84 14 128 40 140H80C106 128 106 84 80 68Z"/>
  <path${D(a+.1,a+.25)} d="M44 140L38 152H82L76 140"/>
  <path${D(a+.12,a+.27)} d="M42 56H78M46 56C46 62 44 64 40 68M74 56C74 62 76 64 80 68"/>
  <path${D(a+.18,a+.33)} d="M24 96C48 104 72 104 96 96"/>
  <path${D(a+.22,a+.38)} d="M60 104V124M50 114H70M60 104H67M70 114V121M60 124H53M50 114V107"/>
  <path${D(a+.26,b)} d="M46 46A14 10 0 1 0 74 46A14 10 0 1 0 46 46"/>
  <path${D(a+.3,b)} d="M60 40C40 30 25 32 14 40C28 42 44 44 60 48M60 40C80 30 95 32 106 40C92 42 76 44 60 48M60 44C52 26 54 14 60 6C66 14 68 26 60 44"/>`;
const MANDAP = `
  <path${D(.02,.3)} d="M50 360V150M62 360V150M238 360V150M250 360V150"/>
  <path${D(.05,.3)} d="M42 360H70M230 360H258M44 150H68M232 150H256"/>
  <path${D(.15,.45)} d="M30 150C60 120 90 70 150 40C210 70 240 120 270 150"/>
  <path${D(.25,.5)} d="M30 150Q50 165 70 150Q90 165 110 150Q130 165 150 150Q170 165 190 150Q210 165 230 150Q250 165 270 150"/>
  <path${D(.3,.5)} d="M150 40V22M142 30Q150 12 158 30"/>
  <path${D(.2,.5)} d="M70 360V205C70 160 230 160 230 205V360"/>
  <path${D(.35,.55)} d="M62 172C100 205 200 205 238 172"/>`;
const HAVELI = 'M0 160V90H30V70C30 52 56 52 56 70V90H96V54C96 22 146 6 150 4C154 6 204 22 204 54V90H244V70C244 52 270 52 270 70V90H300V160Z';

const ART = {
  sanji(){
    const arms = [[4,8,9,12],[-4,8,-9,12]];
    const ws = [[40,156,.95],[78,146,.9],[122,146,.9],[160,156,.95]].map((p,i) => fig(p[0], p[1], p[2], 'fs', { arms, armCls:['clapL','clapR'], cls:'sway', d:[.08+i*.05,.4+i*.05] })).join('');
    const dholak = `<path${DP('pp',.3,.5)} d="M82 172C82 162 118 162 118 172C118 182 82 182 82 172Z"/><path${DP('pp',.32,.52)} d="M82 172L118 172M88 165L92 179M100 164L100 180M112 165L108 179"/>`;
    return `<svg class="ev-art" viewBox="0 0 200 200" aria-hidden="true">${ws}${dholak}${pop(.5,'<circle cx="30" cy="190" r="3" fill="#FFC94D"/>')}${pop(.55,'<circle cx="170" cy="190" r="3" fill="#FFC94D"/>')}</svg><div class="notes"><i>♪</i><i>♫</i><i>♪</i></div>`;
  },
  mandap(){
    let lv = '';
    [26,50,74,100,126,150,174].forEach((x,i) => { const tt = (x-10)/180, y = 34 + 60*tt*(1-tt);
      lv += pop(.2+i*.03, `<path d="M${x} ${f1(y)}C${x-6} ${f1(y+8)} ${x-4} ${f1(y+18)} ${x} ${f1(y+24)}C${x+4} ${f1(y+18)} ${x+6} ${f1(y+8)} ${x} ${f1(y)}Z" fill="#5E8B3A"/>`); });
    const pole = `<g class="pole"><path${DP('pp',.2,.45)} d="M96 74H104V184H96Z"/><path${DP('pt l',.3,.5)} d="M96 96H104M96 118H104M96 140H104"/>${pop(.45,'<path d="M100 74C90 62 88 54 100 48C112 54 110 62 100 74Z" fill="#6E9A44"/><circle cx="100" cy="72" r="4" fill="#E8871E"/>')}</g>`;
    const men = fig(64, 186, 1, 'm', { arms:[[-4,10,-6,20],[10,2,22,-2]], armCls:['','reachR'], d:[.12,.42] }) + fig(136, 186, 1, 'm', { arms:[[-10,2,-22,-2],[4,10,6,20]], armCls:['reachL',''], d:[.16,.46] });
    return `<svg class="ev-art" viewBox="0 0 200 200" aria-hidden="true"><path${D(.02,.2)} d="M10 34Q100 64 190 34"/>${lv}${pole}${men}</svg>`;
  },
  mameru(){
    const box = `<g class="lid"><path${DP('pp',.35,.5)} d="M-14 -88H14V-80H-14Z"/><path d="M0 -88C-8 -98 -16 -94 -8 -88M0 -88C8 -98 16 -94 8 -88" stroke="#C8324A" stroke-width="2" fill="none"/></g><path${DP('pp',.3,.48)} d="M-12 -80H12V-66H-12Z"/><path d="M0 -80V-66" stroke="#C8324A" stroke-width="2"/>`;
    const mama = `<g class="walk"><g transform="translate(70 186)">${fig(0, 0, 1, 'm', { arms:[[-6,-8,-4,-17],[6,-8,4,-17]], cls:'bob', d:[.08,.4], extra: box })}</g></g>`;
    const her = fig(150, 186, 1, 'f', { arms:[[-10,4,-20,0],[4,10,6,20]], armCls:['reachL',''], d:[.14,.44] });
    const sp = [[60,40,8],[96,30,6],[130,46,7]].map((q,i) => pop(.6+i*.04, `<path d="${star(q[0],q[1],q[2])}" fill="#C9A24A"/>`)).join('');
    return `<svg class="ev-art" viewBox="0 0 200 200" aria-hidden="true">${mama}${her}${sp}</svg>`;
  },
  pithi(){
    const blob = (x,y,s,col,tt) => pop(tt, `<path transform="translate(${x} ${y}) scale(${s})" d="M0-30C18-32 30-14 26 4C22 22 4 30-12 26C-28 22-32 2-26-12C-20-26-12-28 0-30Z" fill="${col}"/>`);
    const groom = fig(100, 176, 1.1, 'ms', { arms:[[-6,10,-12,14],[6,10,12,14]], d:[.08,.38] });
    const w1 = fig(44, 186, 1, 'f', { arms:[[-4,10,-6,20],[10,4,22,8]], armCls:['','reachR'], d:[.12,.42] });
    const w2 = fig(156, 186, 1, 'f', { arms:[[-10,4,-22,8],[4,10,6,20]], armCls:['reachL',''], d:[.16,.46] });
    const bowl = `<path${DP('pp',.3,.5)} d="M84 188H116C116 196 108 199 100 199C92 199 84 196 84 188Z"/>${pop(.45,'<ellipse cx="100" cy="189" rx="13" ry="2.6" fill="#F2B705"/>')}`;
    const dots = [[93,122],[107,125],[90,150],[110,150]].map((q,i) => pop(.55+i*.05, `<circle cx="${q[0]}" cy="${q[1]}" r="2.6" fill="#F2B705"/>`)).join('');
    return `<svg class="ev-art" viewBox="0 0 200 200" aria-hidden="true">${blob(30,48,.5,'#F2A900',.06)}${blob(170,44,.6,'#E8A317',.12)}${blob(100,30,.35,'#FFD24A',.18)}${groom}${w1}${w2}${bowl}${dots}</svg>`;
  },
  bhojan(){
    const seat = [[56,'ms'],[100,'fs'],[144,'ms']].map((p,i) => fig(p[0], 168, .9, p[1], { arms:[[-5,9,-9,13],[5,9,9,13]], cls:'sway', d:[.08+i*.05,.4+i*.05] })).join('');
    const thalis = [56,100,144].map((x,i) => `<ellipse${DP('pp',.3+i*.04,.5+i*.04)} cx="${x}" cy="182" rx="17" ry="4.5"/>` + pop(.45+i*.05, `<circle cx="${x-7}" cy="181" r="2.4" fill="#E8871E"/><circle cx="${x}" cy="180" r="2.4" fill="#2FA36B"/><circle cx="${x+7}" cy="181" r="2.4" fill="#C8324A"/>`)
      + `<path class="steam" d="M${x-4} 172c-4-6 4-9 0-15" style="animation-delay:${i*.6}s"/>`).join('');
    const server = `<g class="pace">${fig(182, 190, .9, 'm', { arms:[[6,-2,12,-10],[-4,10,-6,20]], cls:'bob', d:[.2,.5], extra:`<path${DP('pp',.4,.55)} d="M188 128C186 120 200 120 198 128Z"/>` })}</g>`;
    return `<svg class="ev-art" viewBox="0 0 200 200" aria-hidden="true"><path${D(.02,.2)} d="M20 190H180"/>${seat}${thalis}${server}</svg>`;
  },
  raas(){
    /* clap garba around the garbo (no dandiya sticks) */
    const cols = ['#F2A52B','#C8324A','#2FA36B','#3B6FD6','#E2C987','#D4566A'];
    let bulbs = '', ring = '';
    for (let i=0;i<9;i++){ const x = 12+i*22, tt = x/200; bulbs += `<circle class="bulb" cx="${x}" cy="${f1(18+104*tt*(1-tt))}" r="3.5" fill="${cols[i%6]}" style="animation-delay:${(i*.27).toFixed(2)}s"/>`; }
    for (let i=0;i<8;i++){
      const male = i % 2 === 1;
      ring += `<g class="gr">${fig(0, 0, 1, male ? 'm' : 'f', { arms:[[-8,-6,-3,-14],[8,-6,3,-14]], armCls:['clapL','clapR'], cls:'bob', d:[.1,.4] })}</g>`;
    }
    const garbo = `<path${DP('pp',.15,.35)} d="M88 132C78 132 76 116 86 110H114C124 116 122 132 112 132Z"/>${pop(.3,'<g class="flk"><path d="M100 92C95 99 96 106 100 108C104 106 105 99 100 92Z" fill="#FFC94D"/></g>')}${pop(.32,'<circle cx="92" cy="121" r="1.8" fill="#FFD978"/><circle cx="100" cy="124" r="1.8" fill="#FFD978"/><circle cx="108" cy="121" r="1.8" fill="#FFD978"/>')}`;
    return `<svg class="ev-art" viewBox="0 0 200 200" aria-hidden="true"><path class="ln" d="M0 14Q100 66 200 14" style="stroke-width:1"/>${bulbs}${garbo}<g>${ring}</g></svg>`;
  },
  jaan(){
    const c = CITIES[lang];
    const car = `<g class="car2"><path${DP('pp',.2,.4)} d="M8 168H66V158L54 148H24L14 158H8Z"/><circle cx="20" cy="170" r="5" fill="#1C1430" stroke="#E2C987"/><circle cx="54" cy="170" r="5" fill="#1C1430" stroke="#E2C987"/>${pop(.35,'<circle cx="28" cy="146" r="2.4" fill="#E8871E"/><circle cx="38" cy="144" r="2.4" fill="#FFF6E6"/><circle cx="48" cy="146" r="2.4" fill="#E8871E"/>')}${fig(82, 170, .55, 'm', { cls:'bob', d:[.25,.45] })}${fig(96, 170, .55, 'm', { arms:[[-4,6,-2,12],[6,4,12,8]], cls:'bob', d:[.28,.48], extra:'<ellipse cx="100" cy="148" rx="4" ry="3" fill="#C8324A"/>' })}</g>`;
    return `<svg class="ev-art" viewBox="0 0 220 200" aria-hidden="true"><defs><clipPath id="hz"><rect width="220" height="172"/></clipPath><radialGradient id="sg"><stop offset="0" stop-color="#FFE6A0"/><stop offset="1" stop-color="#F08A2C"/></radialGradient></defs>
      <g clip-path="url(#hz)"><g class="sun"><circle cx="110" cy="172" r="46" fill="rgba(255,190,90,.18)"/><circle cx="110" cy="172" r="30" fill="url(#sg)"/></g></g>
      <path class="ln" d="M0 172H220" style="stroke-width:1.2"/>
      <path${D(.15,.55)} d="M30 100C80 30 140 120 190 46"/><path class="mpath" d="M30 100C80 30 140 120 190 46" fill="none" stroke="none"/>
      <circle cx="30" cy="100" r="4" fill="#E2C987"/>${pop(.55,'<circle cx="190" cy="46" r="5" fill="#FFC94D"/>')}
      <text x="30" y="118" text-anchor="middle" class="lbl">${esc(c[0])}</text><text x="190" y="32" text-anchor="middle" class="lbl">${esc(c[1])}</text>
      <circle class="dotm" cx="30" cy="100" r="4" fill="#FFF3C4"/>${car}</svg>`;
  },
  hastmelap(){
    const cap = (x1,y1,x2,y2,r) => `M${x1} ${y1-r}L${x2} ${y2-r}A${r} ${r} 0 0 1 ${x2} ${y2+r}L${x1} ${y1+r}Z`;
    const hand = (bride) => {
      const dd = cls => DP(cls, bride ? .05 : .1, bride ? .35 : .4);
      let s = `<path${dd('pt b')} d="M-50 -13L0 -12L0 12L-50 13Z"/>`;
      s += `<path${dd('pt b')} d="M0 -12C12 -15 26 -13 32 -9L33 10C25 15 10 15 0 12Z"/>`;
      s += `<path${dd('pt b')} d="${cap(32,-8,52,-10,3.2)}"/><path${dd('pt b')} d="${cap(33,-2,57,-3,3.4)}"/><path${dd('pt b')} d="${cap(33,4,55,5,3.3)}"/><path${dd('pt b')} d="${cap(32,9,48,11,2.8)}"/>`;
      s += `<path${dd('pt b')} d="M14 -12C18 -20 24 -26 30 -27C34 -27 35 -23 32 -20C28 -17 24 -13 22 -9Z"/>`;
      if (bride){
        s += `<path d="M-8 -13C-5 -6 -5 6 -8 13M-13 -13C-10 -6 -10 6 -13 13" stroke="#C8324A" stroke-width="2.4" fill="none"/><path d="M-18 -13C-15 -6 -15 6 -18 13" stroke="#E2C987" stroke-width="2.4" fill="none"/>`;
        s += pop(.4, `<circle class="mh" cx="16" cy="1" r="5.5"/><circle class="mhf" cx="16" cy="1" r="2"/><path class="mh" d="M3 -9C5 -3 5 5 3 10M26 -10L26 11"/><path class="mh" d="M44 -12L44 -7M48 -6L48 0M46 2L46 8M42 8L42 13"/><circle class="mhf" cx="52" cy="-10" r="2"/><circle class="mhf" cx="57" cy="-3" r="2.1"/><circle class="mhf" cx="55" cy="5" r="2.1"/><circle class="mhf" cx="48" cy="11" r="1.8"/><circle class="mhf" cx="29" cy="-25" r="1.8"/><circle class="mhf" cx="9" cy="-6" r="1"/><circle class="mhf" cx="9" cy="8" r="1"/><circle class="mhf" cx="23" cy="-5" r="1"/><circle class="mhf" cx="23" cy="7" r="1"/>`);
      } else s += `<path d="M-12 -13H-4V13H-12Z" style="fill:var(--acc)"/>`;
      return s;
    };
    let mg = '';
    for (let i=0;i<9;i++){ const tt = i/8; mg += pop(.15+i*.02, `<circle cx="${f1(bz(tt,24,60,140,176))}" cy="${f1(bz(tt,40,14,14,40)+4)}" r="6" fill="${i%2 ? '#FFF6E6' : '#F7A928'}"/>`); }
    return `<svg class="ev-art" viewBox="0 0 200 170" aria-hidden="true"><path${D(.04,.2)} d="M24 40C60 14 140 14 176 40"/>${mg}
      ${pop(.55,'<circle cx="100" cy="102" r="26" fill="rgba(255,214,120,.22)"/>')}
      <g class="hg"><g transform="translate(158 106) scale(-1 1) rotate(-6)">${hand(false)}</g></g>
      <g class="hb"><g transform="translate(42 98) rotate(6)">${hand(true)}</g></g></svg>`;
  }
};
const MOOD = { sanji:{c:'m-sanji',lt:1}, mandap:{c:'m-mandap'}, mameru:{c:'m-mameru'}, pithi:{c:'m-pithi'}, bhojan:{c:'m-bhojan'},
  raas:{c:'m-raas',lt:1}, jaan:{c:'m-jaan',lt:1}, hastmelap:{c:'m-hast',lt:1} };

/* ---------- pages ---------- */
const starsHTML = (n, top) => Array.from({length:n}, () => `<i style="left:${(Math.random()*100).toFixed(1)}%;top:${(Math.random()*top).toFixed(1)}%;animation-delay:${(Math.random()*3).toFixed(2)}s"></i>`).join('');
const BOW = `<svg class="bow" viewBox="0 0 150 108" aria-hidden="true"><defs><linearGradient id="sat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--acc-lt)"/><stop offset=".5" stop-color="#FFF3D0"/><stop offset="1" style="stop-color:var(--acc-dk)"/></linearGradient></defs>
  <g class="tl-l"><path class="s" d="M70 58L46 104L58 98L64 108L78 60Z"/></g>
  <g class="tl-r"><path class="s" d="M80 58L104 104L92 98L86 108L72 60Z"/></g>
  <g class="lp-l"><path class="s" d="M75 54C58 26 16 18 14 44C12 66 52 64 75 54Z"/><path class="sh" d="M75 54C60 38 32 34 28 46C26 56 52 58 75 54Z"/></g>
  <g class="lp-r"><path class="s" d="M75 54C92 26 134 18 136 44C138 66 98 64 75 54Z"/><path class="sh" d="M75 54C90 38 118 34 122 46C124 56 98 58 75 54Z"/></g>
  <g class="kn"><rect class="s" x="66" y="45" width="18" height="18" rx="6"/></g></svg>`;
const SCN = {
  env(){
    const f = COUPLE.first[lang], ty = myType(), nm = gName();
    const addr = nm ? (lang === 'gu' ? nm + ' માટે' : 'For ' + nm) : t('forYou');
    return `<section class="scene s-env" data-k="env" data-pic="cover">
      <div class="env">
        <div class="env-back"></div>
        <div class="ecard"><p class="c-jj">${esc(t('jj'))}</p>
          <p class="c-dear">${esc(nm ? t('dear') : '')}</p><p class="c-name">${esc(nm || t('dearGuest'))}</p>
          <p class="c-inv">${esc(t('cardInv'))}</p><div class="c-rule"></div>
          <p class="c-names">${esc(f[0])} <i>&amp;</i> ${esc(f[1])}</p><p class="c-date">${esc(COUPLE.dates[ty][lang])}</p><p class="c-tag">#smrit</p></div>
        <div class="env-front vel"><p class="addr">${esc(addr)}</p></div>
        <svg class="vline" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0L50 58L100 0"/></svg>
        <div class="flap"><div class="f vel"></div><div class="b"></div></div>
        <div class="rib${broken ? ' gone' : ''}" id="rib"><div class="rb-v"></div><div class="rb-h"></div>${BOW}<div class="pull" id="pull" role="button" tabindex="0" aria-label="${esc(t('pullRib'))}"></div></div>
      </div>
      <div class="env-hint${broken ? ' off' : ''}"><span class="ph">${esc(t('pullRib'))}</span><button class="link tapfb" type="button" id="tapOpen">${esc(t('tapOpen'))}</button></div>
    </section>`;
  },
  locked(){
    const f = COUPLE.first[lang];
    const msg = guest === null ? (t('lockMsg') || t('publicNote')) : t('badLink');
    const wa = CONFIG.whatsapp ? `<a class="btn fx" href="https://wa.me/${esc(CONFIG.whatsapp.replace(/\D/g,''))}" target="_blank" rel="noopener">${esc(t('askWa'))}</a>` : '';
    return `<section class="scene s-paper" data-k="lock" data-pic="cover" data-r=".05,.55"><svg class="art" viewBox="0 0 120 160" aria-hidden="true">${KAL(.02,.5)}</svg>
      <p class="sub" data-t="${esc(t('jj'))}"></p><p class="script big" data-t="${esc(f[0] + ' & ' + f[1])}"></p>
      <p class="ev-gloss" data-t="${esc(msg)}"></p><div class="ev-acts fx">${wa}</div></section>`;
  },
  bless(){
    const shl = [].concat(SHLOKA[lang] || []).map(x => `<p class="shl" data-t="${esc(x)}"></p>`).join('');
    return `<section class="scene s-paper" data-k="bless" data-pic="bless" data-r=".2,.66"><svg class="art" viewBox="0 0 120 160" aria-hidden="true">${KAL(.02,.5)}</svg>
      <div class="shls">${shl}</div><p class="script big" data-t="${esc(t('jj'))}"></p><p class="sub" data-t="${esc(t('blessLine'))}"></p></section>`;
  },
  couple(){
    const c = COUPLE, f = c.first[lang], s = c.smit[lang], a = c.amrita[lang];
    const lines = arr => (arr || []).map(x => `<p class="fam2" data-t="${esc(x)}"></p>`).join('');
    const beads = n => Array.from({length:n}, (_, i) => `<span class="${i%3 === 2 ? 'lf' : i%3 === 1 ? 'mo' : 'mg'}"></span>`).join('');
    const mem = c.memory && c.memory[lang] ? `<p class="mem2" data-t="${esc(c.memory[lang])}"></p>` : '';
    const at = (c.memoryAt && c.memoryAt[lang]) || 'end';
    return `<section class="scene s-dusk lt" data-k="names" data-pic="couple" data-r=".18,.7">
      <div class="sky decor">${starsHTML(30, 50)}</div>
      <svg class="haveli decor" viewBox="0 0 300 160" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="${HAVELI}" fill="currentColor"/><path d="M40 130v-12a6 6 0 0 1 12 0v12zM140 120v-16a10 10 0 0 1 20 0v16zM248 130v-12a6 6 0 0 1 12 0v12z" fill="#F2B45A" opacity=".7"/></svg>
      <div class="mandap decor"><svg viewBox="0 0 300 360" aria-hidden="true">${MANDAP}</svg></div>
      <div class="garl l decor"><div class="gw">${beads(14)}</div></div><div class="garl r decor"><div class="gw">${beads(11)}</div></div>
      <div class="cp-txt"><p class="sub" data-t="${esc(t('weddingOf'))}"></p>
        ${lines(s.pre)}${at === 'smitPre' ? mem : ''}<p class="script mid nm" data-t="${esc(f[0])}"></p>${lines(s.post)}${at === 'smitPost' ? mem : ''}
        <p class="amp fx">&amp;</p>
        ${lines(a.pre)}<p class="script mid nm" data-t="${esc(f[1])}"></p>${lines(a.post)}
        ${at === 'end' ? mem : ''}</div>
      <div class="diyas decor">${[0,1,2,3,4].map(i => DIYA(.12+i*.07)).join('')}</div>
    </section>`;
  },
  date(){
    const ty = myType(), dayStr = ty === 1 ? '27 · 28 · 29' : '28', wd = ty === 1 ? t('wd1') : DAYS[28].wd[lang];
    return `<section class="scene s-theme lt" data-k="date" data-pic="date" data-r=".04,.2"><p class="script big" data-t="${esc(t('saveDate'))}"></p>
      <div class="scroll${scrollOpen ? ' done' : ''}" id="scroll" style="--h:${scrollOpen ? SCR_MAX : SCR_MIN}px">
        <div class="rod"></div>
        <div class="paper"><div class="pin"><p class="p-top">${esc(t('month'))}</p><p class="p-day ink">${dayStr}</p><p class="p-wd ink ink2">${esc(wd)}</p>
          <div class="p-orn">❖</div><p class="p-pl">${esc(COUPLE.places[ty][lang])}</p><p class="p-tag">#smrit</p></div></div>
        <div class="rod"></div>
      </div>
      <p class="scr-hint">${esc(t('pullScroll'))}</p><button class="link tapfb" type="button" id="scrollTap">${esc(t('tapOpen'))}</button></section>`;
  },
  final(){
    /* sister's line (UI.sisLine) signed with her name (UI.sisSig); nothing is shown if sisLine is empty */
    const sis = t('sisLine') ? `<p class="ev-gloss" style="margin-top:16px;font-style:italic" data-t="${esc(t('sisLine'))}"></p>`
      + `<p class="script" style="font-size:34px;color:var(--acc-dk);margin-top:2px;line-height:1.1" data-t="${esc(t('sisSig') || '')}"></p>` : '';
    return `<section class="scene s-paper" data-k="final" data-pic="final" data-r=".08,.5"><svg class="art sm" viewBox="0 0 24 24" aria-hidden="true"><path${D(.02,.3)} d="M12 20c-3-2-6-5-6-9 3 0 5 1 6 3 1-2 3-3 6-3 0 4-3 7-6 9z"/><path${D(.1,.35)} d="M12 14c-1-3 0-6 0-9 1 3 1 6 0 9z"/></svg>
      <p class="big-it"><span class="em" data-t="${esc(t('closeEm'))}"></span> <span data-t="${esc(t('closeRest'))}"></span></p>
      ${sis}
      <div class="count fx" id="count"></div><p class="count-note fx" id="countNote"></p>
      <button class="btn solid fx" type="button" data-go="after">${esc(t('replyBelow'))}</button></section>`;
  }
};
function evScene(e){
  const m = MOOD[e.key], v = venueOf(e);
  const venue = v ? `<p class="ev-venue fx"><b>${esc(v.name)}</b><br>${esc(v.addr)}</p>` : `<p class="ev-venue fx">${esc(t('privVenue'))}</p>`;
  const acts = `<div class="ev-acts fx">${v && v.map ? `<a class="btn" href="${esc(v.map)}" target="_blank" rel="noopener">${esc(t('directions'))}</a>` : ''}<button class="btn" type="button" data-ics="${e.key}">${esc(t('cal'))}</button></div>`;
  const pre = e.key === 'jaan' ? `<div class="lay night decor">${starsHTML(40, 70)}</div><div class="lay dawn decor"></div>` : '';
  return `<section class="scene ev ${m.c}${m.lt ? ' lt' : ''}" data-k="ev-${e.key}" data-pic="${e.key}" data-r=".32,.66">${pre}<div class="artbox">${ART[e.key]()}</div>
    <p class="ev-day" data-t="${esc(DAYS[e.day][lang] + ' · ' + e.t[lang])}"></p><h3 class="ev-name" data-t="${esc(e[lang].name)}"></h3>
    <p class="ev-gloss" data-t="${esc(e[lang].gloss)}"></p>${venue}${acts}</section>`;
}

/* ---------- engine: one swipe = one page ---------- */
function splitInto(el, text){
  el.textContent = ''; const out = [], whole = /[\u0900-\u0D7F]/.test(text);
  text.split(/(\s+)/).forEach(w => {
    if (!w) return;
    if (/^\s+$/.test(w)){ el.appendChild(document.createTextNode(' ')); return; }
    const wd = document.createElement('span'); wd.className = 'wd'; el.appendChild(wd);
    (whole ? [w] : [...w]).forEach(c => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; wd.appendChild(s); out.push(s); });
  });
  return out;
}
/* each letter/element starts at _s and takes .13 to appear; pages stop at HOLD, so no start may be later than HOLD - .15 */
const LAST_START = HOLD - .15;
function prep(sc){
  const el = sc.el, list = [];
  $$('[data-t], .fx', el).forEach(x => { if (x.hasAttribute('data-t')) splitInto(x, x.dataset.t).forEach(c => { c._ch = 1; list.push(c); }); else list.push(x); });
  const r = (el.dataset.r || '.12,.5').split(',').map(Number), n = list.length;
  list.forEach((c,i) => { c._s = Math.min(LAST_START, r[0] + (r[1]-r[0])*(n > 1 ? i/(n-1) : 0) + (Math.random()-.5)*.02); c._v = -1; });
  sc.fx = list;
  sc.dr = $$('.draw', el).map(p => { const [a,b] = p.dataset.d.split(',').map(Number); return { p, a, b, v:-1 }; });
  sc.pop = $$('[data-pop]', el).map(x => ({ x, t:+x.dataset.pop, v:-1 }));
  sc.e = 0;
}
function once(sc, cond, fn){ if (cond && !sc.fired){ sc.fired = true; fn(); } }
const HOOK = {
  env(e, sc){
    const ang = sm(seg(e,.04,.34))*178, fl = sc.el.querySelector('.flap');
    fl.style.transform = `rotateX(${ang.toFixed(1)}deg)`; fl.style.zIndex = ang > 90 ? 1 : 5;
    sc.el.querySelector('.ecard').style.transform = `translateY(${(-sm(seg(e,.3,.78))*50).toFixed(1)}%)`;
  },
  names(e, sc){ once(sc, e > .5, () => burstAt(.5, .3, 40)); },
  'ev-mandap'(e, sc){ const k = sm(seg(e,.18,.5)); sc.el.querySelector('.pole').style.transform = `translateY(${((1-k)*60).toFixed(1)}px)`; },
  'ev-mameru'(e, sc){
    const k = sm(seg(e,.08,.5)); sc.el.querySelector('.walk').style.transform = `translateX(${((k-1)*80).toFixed(1)}px)`;
    const l = sm(seg(e,.55,.7)), lid = sc.el.querySelector('.lid');
    lid.style.transform = `translate(${(-l*6).toFixed(1)}px,${(-l*12).toFixed(1)}px) rotate(${(-l*18).toFixed(1)}deg)`;
    once(sc, e > .66, () => burstEl(sc.el.querySelector('.ev-name'), 20));
  },
  'ev-pithi'(e, sc){ once(sc, e > .5, () => burstEl(sc.el.querySelector('.ev-name'), 18)); },
  'ev-raas'(e, sc){ once(sc, e > .55, () => burstEl(sc.el.querySelector('.ev-name'), 24)); },
  'ev-jaan'(e, sc){
    const k = sm(seg(e,.05,.8));
    sc.el.querySelector('.night').style.opacity = 1-k; sc.el.querySelector('.dawn').style.opacity = k;
    sc.el.querySelector('.sun').style.transform = `translateY(${(46-k*56).toFixed(1)}px)`;
    const mp = sc.el.querySelector('.mpath'), dm = sc.el.querySelector('.dotm');
    try { const pt = mp.getPointAtLength(mp.getTotalLength()*sm(seg(e,.2,.6))); dm.setAttribute('cx', pt.x.toFixed(1)); dm.setAttribute('cy', pt.y.toFixed(1)); } catch(err){}
    sc.el.querySelector('.car2').style.transform = `translateX(${(-40 + sm(seg(e,.15,.85))*110).toFixed(1)}px)`;
  },
  'ev-hastmelap'(e, sc){
    const k = sm(seg(e,.3,.56));
    sc.el.querySelector('.hb').style.transform = `translateX(${(-34 + k*42).toFixed(1)}px)`;
    sc.el.querySelector('.hg').style.transform = `translateX(${(34 - k*42).toFixed(1)}px)`;
    once(sc, e > .58, () => burstAt(.5, .3, 50));
  }
};
const LIVE = {
  'ev-raas'(now, sc){
    if (!sc.gr) sc.gr = $$('.gr', sc.el);
    const base = now/1000*.45;
    sc.gr.forEach((g,i) => {
      const a = base + i/sc.gr.length*6.283, y = 150 + Math.sin(a)*22, x = 100 + Math.cos(a)*72, s = .5 + (y-128)/44*.3;
      g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`);
    });
  }
};
function apply(sc, e){
  for (const c of sc.fx){
    const v = Math.round(sm((e - c._s)/.13)*100)/100; if (v === c._v) continue; c._v = v;
    c.style.opacity = v;
    if (c._ch) c.style.filter = v >= 1 ? 'none' : `blur(${((1-v)*5).toFixed(1)}px)`;
    else c.style.transform = v >= 1 ? 'none' : `translateY(${((1-v)*14).toFixed(1)}px)`;
  }
  for (const d of sc.dr){ const v = Math.round(seg(e,d.a,d.b)*1000)/1000; if (v !== d.v){ d.v = v; d.p.style.strokeDashoffset = 1-v; } }
  for (const q of sc.pop){ const k = Math.round(seg(e,q.t,q.t+.12)*100)/100; if (k !== q.v){ q.v = k; q.x.style.opacity = k > 0 ? 1 : 0; q.x.style.transform = `scale(${back(k).toFixed(3)})`; } }
  const h = HOOK[sc.k]; if (h) h(e, sc);
}
function setE(sc, e){
  sc.e = e; const o = sc === SC[0] ? 1 : sm(e/.08);
  sc.el.style.opacity = o; sc.bg.style.opacity = o;
  sc.el.classList.toggle('act', sc === SC[0] || e > .05);
  apply(sc, e);
}
function showLayer(sc, on){ sc.el.style.visibility = sc.bg.style.visibility = on ? 'visible' : 'hidden'; }
const canSwipe = () => !busy || performance.now() - shownAt >= GAP();
function show(i, dir){
  const prev = SC[idx], next = SC[i];
  if (prev && prev !== next){
    [prev.el, prev.bg].forEach(x => { x.style.transition = 'opacity .7s ease'; x.style.opacity = 0; });
    prev.el.classList.remove('act');
    const p = prev; setTimeout(() => { if (SC[idx] !== p){ showLayer(p, false); p.el.style.transition = p.bg.style.transition = ''; p.bg.classList.remove('on'); } }, 720);
  }
  idx = i; next.fired = false; next.el.style.transition = next.bg.style.transition = ''; showLayer(next, true);
  requestAnimationFrame(() => next.bg.classList.add('on'));
  $$('.tapfb', next.el).forEach(b => { b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; });
  const delay = prev && prev !== next ? 250 : 0;
  shownAt = performance.now() + delay;
  if (reduce){ setE(next, HOLD); anim = null; busy = false; }
  else { setE(next, 0); anim = { sc: next, t0: performance.now() + delay, dur: dir < 0 ? 1500 : 3000 }; busy = true; }
  dotsUpdate(); hintUpdate();
  clearTimeout(hintT); hintT = setTimeout(hintUpdate, GAP() + delay + 30);
  VID.sync();
}
function go(dir){
  if (!ready || isLocked()) return;
  if (!broken){
    if (dir > 0){ untie(); return; }
    const b = $('.bow'); if (b && b.animate) b.animate([{transform:'scale(1)'},{transform:'scale(1.1)'},{transform:'scale(1)'}], {duration:500});
    return;
  }
  if (!canSwipe()) return;
  const n = idx + dir;
  if (n < 0) return;
  if (n >= SC.length){ leaveStory(); return; }
  show(n, dir);
}
function buildStory(keep){
  const locked = isLocked();
  const ids = locked ? ['locked'] : ['env','bless','couple','date', ...myEvents().map(e => 'ev:' + e.key), 'final'];
  $('#scenes').innerHTML = ids.map(id => id.startsWith('ev:') ? evScene(EVENTS.find(e => e.key === id.slice(3))) : SCN[id]()).join('');
  const bgs = $('#bgs'); bgs.innerHTML = '';
  SC = $$('#scenes .scene').map(el => {
    const bg = document.createElement('div');
    bg.className = 'sbg ' + [...el.classList].filter(c => !['scene','act','haspic','lt','ev'].includes(c)).join(' ');
    bg.innerHTML = '<div class="pbg"></div>'; bgs.appendChild(bg);
    const sc = { el, bg, k: el.dataset.k, pic: el.dataset.pic, fired:false }; prep(sc); return sc;
  });
  $('#dots').innerHTML = SC.map(() => '<i></i>').join('');
  $('#hint span').textContent = t('swipe'); $('#skip').textContent = t('skip');
  if (locked) broken = true;
  const i = keep ? Math.min(idx, SC.length-1) : 0;
  SC.forEach((sc, j) => { if (j !== i){ showLayer(sc, false); sc.el.style.opacity = sc.bg.style.opacity = 0; } });
  idx = i; anim = null; busy = false;
  const cur = SC[i]; showLayer(cur, true); cur.bg.classList.add('on');
  if (locked && !reduce){ setE(cur, 0); anim = { sc: cur, t0: performance.now() + 300, dur: 2600 }; busy = true; }
  else if (i === 0 && !broken) setE(cur, 0); else { cur.fired = true; setE(cur, HOLD); }
  applyPics(); dotsUpdate(); hintUpdate(); VID.sync();
}
function dotsUpdate(){ $$('#dots i').forEach((d,j) => d.classList.toggle('on', j === idx)); $('#dots').style.opacity = broken && !isLocked() ? 1 : 0; }
function hintUpdate(){ const lk = isLocked(); $('#hint').style.opacity = broken && !lk && canSwipe() ? 1 : 0; $('#skip').classList.toggle('on', broken && !lk && idx < SC.length - 1); }
function loop(now){
  if (anim && now >= anim.t0){
    const k = clamp((now - anim.t0)/anim.dur, 0, 1);
    setE(anim.sc, HOLD*easeIO(k));
    if (k >= 1){ anim = null; busy = false; hintUpdate(); }
  }
  const a = SC[idx]; if (a && LIVE[a.k] && a.e > 0) LIVE[a.k](now, a);
  requestAnimationFrame(loop);
}
function lockStory(v){ inStory = v; document.documentElement.classList.toggle('lock', v); VID.sync(); }
function leaveStory(){ if (isLocked()) return; lockStory(false); leftAt = performance.now(); maxY = 0; $('#after').scrollIntoView({ behavior:'smooth' }); }

/* ---------- painted images (looks 2 and 3): Drive links from PIC_IDS, else the img folder ---------- */
function picUrl(o, p){
  const id = typeof PIC_IDS !== 'undefined' && PIC_IDS[o] && PIC_IDS[o][p];
  return id ? `https://lh3.googleusercontent.com/d/${id}=w1080` : `${CONFIG.imgFolder}/${PIC_PREFIX[o]}-${p}.jpg`;
}
function preloadPics(o){
  if (o < 2) return;
  PIC_PAGES.forEach(p => {
    if (PICS[o][p] !== undefined) return;
    PICS[o][p] = null;
    const im = new Image(), url = picUrl(o, p);
    im.onload = () => { if (url === picUrl(o, p)){ PICS[o][p] = true; applyPics(); } };
    im.onerror = () => { if (url === picUrl(o, p) && PICS[o][p] !== true){ PICS[o][p] = false; applyPics(); } };
    im.src = url;
  });
}
function applyPics(){
  SC.forEach(sc => {
    const ok = opt > 1 && PICS[opt][sc.pic] === true;
    sc.bg.classList.toggle('pic', ok); sc.el.classList.toggle('haspic', ok);
    const pb = sc.bg.querySelector('.pbg'); pb.style.backgroundImage = ok ? `url("${picUrl(opt, sc.pic)}")` : '';
  });
  const pc = $('#picCount');
  if (pc) pc.textContent = opt < 2 ? 'not needed' : PIC_PAGES.filter(p => PICS[opt][p] === true).length + ' / ' + PIC_PAGES.length + ' found';
  VID.count();
}

/* ---------- video clips (looks 2 and 3) ----------
   <look>-<page>.mp4 (e.g. haveli-raas.mp4) next to index.html is found automatically and plays muted on a loop
   over that page's painting. The painting shows until the clip plays, and stays if the clip is missing or blocked.
   Only the current and next page's clips download. */
const VID = (() => {
  const found = { 2: {}, 3: {} };
  const url = (o, p) => `${PIC_PREFIX[o]}-${p}.mp4`;
  const off = () => CONFIG.videos === false || reduce || !!(navigator.connection && navigator.connection.saveData);
  const el = sc => sc.bg.querySelector('video.pvid');
  function probe(o){
    if (o < 2 || off()) return;
    PIC_PAGES.forEach(p => {
      if (found[o][p] !== undefined) return;
      found[o][p] = null;
      fetch(url(o, p), { method: 'HEAD', cache: 'no-store' })
        .then(r => { found[o][p] = r.ok; })
        .catch(() => { found[o][p] = false; })
        .then(() => { count(); sync(); });
    });
  }
  function make(sc){
    const v = document.createElement('video'), o = opt, p = sc.pic;
    v.className = 'pvid';
    v.muted = true; v.defaultMuted = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    v.preload = 'none';
    v.dataset.o = String(o); v.dataset.src = url(o, p);
    v.addEventListener('playing', () => v.classList.add('on'));
    v.addEventListener('timeupdate', () => { if (v.duration && v.currentTime > v.duration - .7) v.classList.remove('on'); });
    v.addEventListener('ended', () => { v.currentTime = 0; const pr = v.play(); if (pr) pr.catch(() => {}); });
    v.addEventListener('error', () => { found[o][p] = false; v.remove(); count(); });
    sc.bg.querySelector('.pbg').appendChild(v);
    return v;
  }
  function sync(){
    if (!SC.length) return;
    SC.forEach((sc, i) => {
      let v = el(sc);
      const has = opt > 1 && !off() && found[opt] && found[opt][sc.pic] === true;
      if (!has){ if (v) v.remove(); return; }
      if (v && v.dataset.o !== String(opt)){ v.remove(); v = null; }
      const near = i === idx || i === idx + 1;
      if (!v){ if (!near) return; v = make(sc); }
      if (near && !v.getAttribute('src')){ v.preload = 'auto'; v.src = v.dataset.src; }
      if (i === idx && inStory){ const pr = v.play(); if (pr) pr.catch(() => {}); }
      else if (!v.paused) v.pause();
    });
  }
  function count(){
    const pc = $('#picCount');
    if (!pc || opt < 2) return;
    const n = PIC_PAGES.filter(p => found[opt][p] === true).length;
    pc.textContent = pc.textContent.replace(/ · clips.*$/, '') + ' · clips ' + n;
  }
  function reset(){ SC.forEach(sc => { const v = el(sc); if (v) v.remove(); }); probe(opt); sync(); count(); }
  return { probe, sync, count, reset };
})();
function setOpt(o){
  opt = +o || 1; document.documentElement.dataset.opt = opt;
  $$('#review [data-opt]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.opt === opt)));
  store('inv-opt', String(opt)); preloadPics(opt); applyPics(); VID.reset();
}

/* ---------- ribbon bow: tap it, pull it (any direction), swipe up, or press "Tap to open" ---------- */
let rdrag = null, ru = 0;
const RIB_MAX = 150;
function ribSet(u, dx){
  const r = $('#rib'); if (!r) return; const q = s => r.querySelector(s);
  q('.lp-l').setAttribute('transform', `translate(75 54) scale(${(1-.55*u).toFixed(3)} ${(1-.2*u).toFixed(3)}) translate(-75 -54)`);
  q('.lp-r').setAttribute('transform', `translate(${(75+34*u).toFixed(1)} 54) rotate(${(28*u).toFixed(1)}) scale(${(1-.6*u).toFixed(3)}) translate(-75 -54)`);
  q('.tl-r').setAttribute('transform', `translate(${(dx*.9).toFixed(1)} ${(u*8).toFixed(1)})`);
  q('.kn').setAttribute('transform', `translate(${(14*u).toFixed(1)} 0)`);
  q('.rb-h').style.transform = `translateX(${(dx*.35).toFixed(1)}px)`;
}
function ribDown(e){ if (!ready || broken) return; e.preventDefault(); rdrag = { x: e.clientX, y: e.clientY, t: performance.now(), m: 0 }; ru = 0; $('#rib').classList.add('drag'); }
function ribMove(e){
  if (!rdrag) return;
  const ax = Math.abs(e.clientX - rdrag.x), ay = Math.abs(e.clientY - rdrag.y);
  rdrag.m = Math.max(rdrag.m, ax, ay);
  const dx = clamp(Math.max(ax, ay), 0, RIB_MAX); ru = dx/RIB_MAX; ribSet(ru, dx);
}
function ribUp(){
  if (!rdrag) return; const d = rdrag; rdrag = null; const r = $('#rib'); if (r) r.classList.remove('drag');
  if (ru > .4 || (d.m < 12 && performance.now() - d.t < 700)){ untie(); return; }
  const u0 = ru, t0 = performance.now();
  const st = now => { const k = clamp((now - t0)/300, 0, 1), u = u0*(1-easeIO(k)); ribSet(u, u*RIB_MAX); if (k < 1) requestAnimationFrame(st); };
  requestAnimationFrame(st);
}
function untie(){
  if (!ready || broken) return;
  broken = true;
  const r = $('#rib'); if (r) r.classList.add('gone');
  const h = $('.env-hint'); if (h) h.classList.add('off');
  Petals.start(); burstEl($('.bow'), 40);
  if (CONFIG.music) aud.play().then(() => $('#musicBtn').classList.add('on')).catch(() => {});
  SC[0].fired = false; anim = { sc: SC[0], t0: performance.now() + 600, dur: 3800 }; busy = true;
  shownAt = performance.now() + 1400;
  dotsUpdate(); hintUpdate();
  clearTimeout(hintT); hintT = setTimeout(hintUpdate, GAP() + 1430);
}

/* ---------- date scroll: hold and pull down to unroll ---------- */
const SCR_MIN = 14, SCR_MAX = 314;
let sdrag = null;
function scrSet(h){ const s = $('#scroll'); if (s) s.style.setProperty('--h', h.toFixed(1) + 'px'); }
function scrDown(e){ if (scrollOpen || !ready) return; e.preventDefault(); sdrag = { y: e.clientY, h: SCR_MIN }; }
function scrMove(e){ if (!sdrag) return; sdrag.h = SCR_MIN + clamp(e.clientY - sdrag.y, 0, SCR_MAX - SCR_MIN); scrSet(sdrag.h); }
function scrUp(){ if (!sdrag) return; const h = sdrag.h; sdrag = null; scrAnim(h, h > SCR_MIN + (SCR_MAX - SCR_MIN)*.45 ? SCR_MAX : SCR_MIN); }
function scrAnim(a, b){
  const t0 = performance.now(), dur = b > a ? 700 : 300;
  const st = now => {
    const k = clamp((now - t0)/dur, 0, 1); scrSet(a + (b-a)*easeIO(k));
    if (k < 1){ requestAnimationFrame(st); return; }
    if (b === SCR_MAX && !scrollOpen){ scrollOpen = true; const s = $('#scroll'); s.classList.add('done'); burstEl(s, 30); }
  };
  requestAnimationFrame(st);
}

/* ---------- input: swipe, wheel, keys, drags ---------- */
let ty0 = null, tx0 = 0;
stageEl.addEventListener('touchstart', e => {
  if (!inStory) return;
  if (e.target.closest('#pull, #scroll')){ ty0 = null; return; }
  ty0 = e.touches[0].clientY; tx0 = e.touches[0].clientX;
}, { passive:true });
stageEl.addEventListener('touchmove', e => { if (inStory) e.preventDefault(); }, { passive:false });
stageEl.addEventListener('touchend', e => {
  if (!inStory || ty0 === null) return;
  const dy = ty0 - e.changedTouches[0].clientY, dx = tx0 - e.changedTouches[0].clientX; ty0 = null;
  if (Math.abs(dy) > 24 && Math.abs(dy) > Math.abs(dx)) go(dy > 0 ? 1 : -1);
}, { passive:true });
let lastWheel = 0;
addEventListener('wheel', e => {
  if (!inStory) return;
  e.preventDefault();
  const now = performance.now(), quiet = now - lastWheel > 380; lastWheel = now;
  if (quiet && Math.abs(e.deltaY) > 6) go(e.deltaY > 0 ? 1 : -1);
}, { passive:false });
addEventListener('keydown', e => {
  if (!inStory) return;
  if (['ArrowDown','PageDown',' ','Enter'].includes(e.key)){
    if (e.key === 'Enter' && e.target.closest('button, a, input, textarea, select')) return;
    e.preventDefault(); if (!broken) untie(); else go(1);
  }
  if (['ArrowUp','PageUp'].includes(e.key)){ e.preventDefault(); go(-1); }
});
document.addEventListener('pointerdown', e => { if (e.target.closest('#pull')) ribDown(e); else if (e.target.closest('#scroll')) scrDown(e); });
addEventListener('pointermove', e => { ribMove(e); scrMove(e); });
addEventListener('pointerup', () => { ribUp(); scrUp(); });
addEventListener('pointercancel', () => { ribUp(); scrUp(); });
addEventListener('scroll', () => {
  if (inStory) return;
  maxY = Math.max(maxY, scrollY);
  if (scrollY <= 1 && maxY > 60 && performance.now() - leftAt > 1200){ lockStory(true); scrollTo(0, 0); }
}, { passive:true });

/* ---------- after the story ---------- */
function renderAfter(){
  const locked = isLocked();
  $('#after').hidden = locked;
  if (locked){ $('#musicBtn').hidden = true; return; }
  $('#glTitle').textContent = t('glance');
  $('#glance').innerHTML = myEvents().map(e => { const v = venueOf(e);
    return `<div class="gl"><p class="gl-t">${esc(DAYS[e.day].short[lang])} · ${esc(e.t[lang])}</p><p class="gl-n">${esc(e[lang].name)}</p><p class="gl-v">${v ? esc(v.name) : esc(t('privVenue'))}${v && v.map ? ` · <a href="${esc(v.map)}" target="_blank" rel="noopener">${esc(t('directions'))}</a>` : ''}</p></div>`; }).join('');
  $('#rsvpTitle').textContent = t('rsvp');
  $('#closeSig').textContent = t('closeSig'); $('#closeJJ').textContent = t('closeJJ');
  $('#foot').textContent = t('foot');
  const wa = $('#waBtn');
  if (CONFIG.whatsapp){ wa.hidden = false; wa.textContent = t('askWa'); wa.href = 'https://wa.me/' + CONFIG.whatsapp.replace(/\D/g,''); } else wa.hidden = true;
  renderRsvp();
}
function startCount(){
  clearInterval(tick);
  const box = $('#count'); if (!box) return;
  const target = new Date(CONFIG.firstEvent[myType()]).getTime();
  box.innerHTML = ['cdD','cdH','cdM','cdS'].map(k => `<div><b>–</b><small>${esc(t(k))}</small></div>`).join('');
  const bs = $$('b', box);
  const draw = () => {
    let s = Math.floor((target - Date.now())/1000);
    if (s <= 0){ box.innerHTML = ''; $('#countNote').textContent = t('cdOn'); clearInterval(tick); return; }
    const d = Math.floor(s/86400); s %= 86400; const h = Math.floor(s/3600); s %= 3600; const m = Math.floor(s/60); s %= 60;
    const p = n => String(n).padStart(2,'0');
    [String(d), p(h), p(m), p(s)].forEach((v,i) => { if (bs[i].textContent !== v) bs[i].textContent = v; });
    $('#countNote').textContent = t('cdNote');
  };
  draw(); tick = setInterval(draw, 1000);
}

/* ---------- RSVP ---------- */
function waLink(){ return CONFIG.whatsapp ? `<a class="btn" href="https://wa.me/${esc(CONFIG.whatsapp.replace(/\D/g,''))}" target="_blank" rel="noopener">${esc(t('askWa'))}</a>` : ''; }
function renderRsvp(){
  const box = $('#rsvpBox');
  if (!canRsvp()){ box.innerHTML = `<div class="note"><p>${esc(guest === null ? t('publicNote') : t('badLink'))}</p>${waLink()}</div>`; return; }
  if (guest.open === false || CONFIG.rsvpOpen === false){ box.innerHTML = `<div class="note"><p>${esc(t('closed'))}</p>${waLink()}</div>`; return; }
  if (sent){ showDone(sent); return; }
  const prev = guest.previous || null, evs = myEvents(), days = [...new Set(evs.map(e => e.day))];
  const chosen = prev && prev.events ? prev.events : evs.map(e => e.key), att = prev ? prev.attending : 'yes';
  const maxN = Math.max(1, parseInt(guest.max, 10) || 1);
  const opts = Array.from({length:maxN}, (_, i) => `<option value="${i+1}"${prev && +prev.guests === i+1 ? ' selected' : ''}>${esc((i === 0 ? t('person') : t('people')).replace('{n}', i+1))}</option>`).join('');
  box.innerHTML = `<form id="rsvpForm" novalidate>
    <div class="field"><label for="fName">${esc(t('name'))}</label><input id="fName" type="text" readonly value="${esc(gName())}"></div>
    <fieldset><legend>${esc(t('will'))}</legend>
      <label class="opt"><input type="radio" name="att" value="yes"${att !== 'no' ? ' checked' : ''}><span>${esc(t('yes'))}</span></label>
      <label class="opt"><input type="radio" name="att" value="no"${att === 'no' ? ' checked' : ''}><span>${esc(t('no'))}</span></label></fieldset>
    <div id="yesPart"${att === 'no' ? ' hidden' : ''}>
      <fieldset><legend>${esc(t('which'))}</legend>${days.map(d => `<p class="dayl">${esc(DAYS[d][lang])}</p>` + evs.filter(e => e.day === d).map(e =>
        `<label class="opt"><input type="checkbox" name="ev" value="${e.key}"${chosen.includes(e.key) ? ' checked' : ''}><span>${esc(e[lang].name)}<small>${esc(e.t[lang])}</small></span></label>`).join('')).join('')}</fieldset>
      <div class="field"><label for="fGuests">${esc(t('many'))}</label><select id="fGuests">${opts}</select></div>
    </div>
    <div class="field"><label for="fPhone">${esc(t('phone'))}</label><input id="fPhone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(prev && prev.phone || '')}"></div>
    <div class="field"><label for="fMsg">${esc(t('msg'))}</label><textarea id="fMsg" maxlength="300">${esc(prev && prev.message || '')}</textarea></div>
    <button class="btn solid" id="sendBtn" type="submit">${esc(t('send'))}</button><p class="status" id="status" role="status"></p></form>`;
  const form = $('#rsvpForm');
  form.querySelectorAll('input[name=att]').forEach(r => r.addEventListener('change', () => { $('#yesPart').hidden = form.att.value === 'no'; }));
  form.addEventListener('submit', submitRsvp);
}
function showDone(r){
  $('#rsvpBox').innerHTML = `<div class="done"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path class="tk" pathLength="1" d="M7.5 12.5l3 3 6-7" stroke-linecap="round" stroke-linejoin="round"/></svg><h3>${esc(t('thanks'))}</h3><p>${esc(r.attending === 'no' ? t('savedNo') : t('savedYes'))}</p><button class="btn" type="button" id="editBtn">${esc(t('edit'))}</button></div>`;
  $('#editBtn').addEventListener('click', () => { guest.previous = sent; sent = null; renderRsvp(); });
}
async function submitRsvp(ev){
  ev.preventDefault();
  const form = ev.target, st = $('#status'), btn = $('#sendBtn'), attending = form.att.value;
  const events = attending === 'yes' ? [...form.querySelectorAll('input[name=ev]:checked')].map(x => x.value) : [];
  st.className = 'status'; st.textContent = '';
  if (attending === 'yes' && !events.length){ st.className = 'status err'; st.textContent = t('pickEv'); return; }
  const r = { attending, events, guests: attending === 'yes' ? +$('#fGuests').value : 0, phone: $('#fPhone').value.trim().slice(0,20), message: $('#fMsg').value.trim().slice(0,300) };
  btn.disabled = true; btn.textContent = t('sending');
  try {
    if (CONFIG.scriptUrl){
      const res = await jsonp({ action:'rsvp', id:guest.id, attending:r.attending, events:r.events.join(','), guests:r.guests, phone:r.phone, message:r.message });
      if (!res || !res.ok) throw new Error((res && res.error) || 'failed');
    } else await new Promise(ok => setTimeout(ok, 700));
    sent = r; showDone(r);
  } catch(e){ st.className = 'status err'; st.textContent = t('errSend'); btn.disabled = false; btn.textContent = t('send'); }
}

/* ---------- add to calendar ---------- */
function icsDate(d){ return d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''); }
function icsText(s){ return String(s).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n'); }
function addToCalendar(key){
  const e = EVENTS.find(x => x.key === key); if (!e) return;
  const start = new Date('2027-01-' + e.day + 'T' + e.time + ':00+05:30'), end = new Date(start.getTime() + e.dur*60000);
  const v = venueOf(e), loc = v ? v.name + ', ' + v.addr : '';
  const body = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Smit and Amrita//Invitation//EN','BEGIN:VEVENT','UID:' + key + '@smit-amrita-wedding','DTSTAMP:' + icsDate(new Date()),'DTSTART:' + icsDate(start),'DTEND:' + icsDate(end),'SUMMARY:' + icsText(e.en.name + ' · Smit & Amrita'),'LOCATION:' + icsText(loc),'END:VEVENT','END:VCALENDAR'].join('\r\n');
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type:'text/calendar' })); a.download = key + '.ics'; document.body.appendChild(a); a.click(); a.remove(); } catch(err){}
}

/* ---------- music ---------- */
const aud = new Audio();
if (CONFIG.music){
  aud.src = CONFIG.music; aud.loop = true; aud.preload = 'auto';
  const mb = $('#musicBtn'); mb.hidden = false;
  aud.addEventListener('error', () => { mb.hidden = true; });
  mb.onclick = () => { if (aud.paused) aud.play().then(() => mb.classList.add('on')).catch(() => {}); else { aud.pause(); mb.classList.remove('on'); } };
}

/* ---------- start ---------- */
function setLangUI(){
  document.documentElement.lang = lang;
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  document.title = lang === 'gu' ? 'સ્મિત અને અમ્રિતાનું લગ્ન આમંત્રણ' : 'Smit and Amrita wedding invitation';
}
function setDemo(v){ $$('#review [data-demo]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.demo === v))); }
function buildAll(keep){ buildStory(keep); renderAfter(); startCount(); }
async function loadGuest(){
  const id = (new URLSearchParams(location.search).get('g') || '').trim();
  if (CONFIG.scriptUrl){ if (!id) return null; try { const r = await jsonp({ action:'guest', id }); return (r && r.ok) ? r : undefined; } catch(e){ return undefined; } }
  if (id && DEMO[id.toUpperCase()]) return DEMO[id.toUpperCase()];
  return id ? undefined : DEMO.DEMO1;
}
function applyGuest(g, keepLang){ guest = g; sent = null; if (!keepLang && g && g.lang === 'gu') lang = 'gu'; }
async function init(){
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  Petals.setMode(CONFIG.flowers);
  if (CONFIG.review){
    $('#review').hidden = false;
    setOpt(store('inv-opt') || CONFIG.option);
    if (CONFIG.scriptUrl) $('#rvGuest').hidden = true; else setDemo('DEMO1');
  } else setOpt(CONFIG.option);
  const saved = store('inv-lang') || '';
  lang = saved === 'gu' || saved === 'en' ? saved : ((navigator.language || '').toLowerCase().startsWith('gu') ? 'gu' : 'en');
  setLangUI();
  const g = await loadGuest();
  applyGuest(g, !!saved); setLangUI();
  if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch(e){} }
  buildAll(false); ready = true;
  requestAnimationFrame(loop);
}

addEventListener('resize', () => Petals.size());
$$('.lang button').forEach(b => b.addEventListener('click', () => { lang = b.dataset.lang; setLangUI(); store('inv-lang', lang); if (ready) buildAll(true); }));
document.addEventListener('click', e => {
  if (e.target.closest('#tapOpen')){ untie(); return; }
  if (!broken && e.target.closest('.s-env .env')){ untie(); return; }
  if (e.target.closest('#scrollTap')){ if (!scrollOpen) scrAnim(SCR_MIN, SCR_MAX); return; }
  const c = e.target.closest('[data-ics]'); if (c){ addToCalendar(c.dataset.ics); return; }
  if (e.target.closest('[data-go="after"]') || e.target.closest('#skip')){ if (broken) leaveStory(); return; }
  const op = e.target.closest('#review [data-opt]'); if (op){ setOpt(op.dataset.opt); return; }
  const dm = e.target.closest('#review [data-demo]');
  if (dm){ setDemo(dm.dataset.demo); applyGuest(dm.dataset.demo === 'NONE' ? null : DEMO[dm.dataset.demo], true); if (ready) buildAll(true); return; }
  if (e.target.closest('#rvToggle')) $('#review').classList.toggle('min');
});
init();

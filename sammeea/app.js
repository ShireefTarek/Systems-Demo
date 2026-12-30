(() => {
  const $ = q => document.querySelector(q), ar = (n, o) => n.toLocaleString('ar-EG', o), still = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // frequency, name, body colour, line under the name, hours, presenter
  const P = [
    { f: 90.2, n: 'صباح رايق', c: '#ffcf4d', d: 'عود لوحده لحد ما القهوة تفور.', h: [6, 11], w: 'سلمى نبيل' },
    { f: 94.4, n: 'ضهرية', c: '#ff8f7a', d: 'كيبورد ناعم وإيقاع خفيف لساعة الشغل التقيلة.', h: [11, 17], w: 'كريم فؤاد' },
    { f: 98.1, n: 'بلدي', c: '#a9dc4f', d: 'طبلة ورق ومزمار، والكراسي ملهاش لازمة.', h: [17, 21], w: 'دينا الشيمي' },
    { f: 102.3, n: 'ليلة طرب', c: '#b9a5f0', d: 'كمنجات بترد على العود، والآهات مسموحة.', h: [21, 25], w: 'أستاذ ماجد' },
    { f: 106, n: 'بعد نص الليل', c: '#6cc7e8', d: 'مقام حجاز على سينثات، للي لسه صاحي.', h: [25, 30], w: 'يوسف زين' }
  ], LO = 88, HI = 108, WID = .75;
  const hr = new Date().getHours(), air = P.findIndex(p => { const h = hr < 6 ? hr + 24 : hr; return h >= p.h[0] && h < p.h[1] });
  let freq = P[air].f, goal = freq, cur = -1, on = false, vol = .7, msg = null, msgT = 0, noise = 0;
  const near = f => P.reduce((a, p, i) => Math.abs(p.f - f) < Math.abs(P[a].f - f) ? i : a, 0), clear = f => Math.exp(-(((f - P[near(f)].f) / WID) ** 2) * 1.8);

  /* ---------- sound ---------- */
  let A, out, music, hiss, an, spec, wave, rev, timer, next = 0, step = 0;
  const hz = m => 440 * 2 ** ((m - 69) / 12), KS = new Map(), rnd = a => a[Math.random() * a.length | 0];
  const ks = m => { // plucked string
    if (KS.has(m)) return KS.get(m); const sr = A.sampleRate, n = sr * 1.9 | 0, b = A.createBuffer(1, n, sr), d = b.getChannelData(0), per = sr / hz(m), N = Math.floor(per - .5), fr = per - .5 - N, r = new Float32Array(N + 1); let lp = 0; for (let i = 0; i <= N; i++) { lp += (Math.random() * 2 - 1 - lp) * .55; r[i] = lp } let k = 0, z = 0; const g = m < 50 ? .4985 : .4965;
    for (let i = 0; i < n; i++) { const L = N + 1, a = r[k], c = r[(k + 1) % L], y = a * (1 - fr) + c * fr; d[i] = a * (1 - i / n); r[k] = (y + z) * g; z = y; k = (k + 1) % L } KS.set(m, b); return b
  };
  const env = (t, a, p, d) => { const g = A.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); return g };
  const oud = (m, t, v = .8, wet = .25) => { const s = A.createBufferSource(), g = A.createGain(), f = A.createBiquadFilter(); s.buffer = ks(m); f.type = 'peaking'; f.frequency.value = 240; f.gain.value = 6; g.gain.value = v; s.connect(f).connect(g).connect(music); const w = A.createGain(); w.gain.value = wet; g.connect(w).connect(rev); s.start(t) };
  const osc = (type, f, t, a, p, d, cut, wet = .3, det = 0, vib = 0) => { const o = A.createOscillator(), g = env(t, a, p, d), l = A.createBiquadFilter(); o.type = type; o.frequency.value = f; o.detune.value = det; l.frequency.value = cut; o.connect(l).connect(g).connect(music); if (vib) { const v = A.createOscillator(), vg = A.createGain(); v.frequency.value = 5.4; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(vib, t + .3); v.connect(vg).connect(o.detune); v.start(t); v.stop(t + a + d + .1) } if (wet) { const w = A.createGain(); w.gain.value = wet; g.connect(w).connect(rev) } o.start(t); o.stop(t + a + d + .1); return o };
  const dum = (t, v = 1) => { const o = osc('sine', 150, t, .002, .85 * v, .3, 900, .06); o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(62, t + .13) };
  const hit = (t, f, q, v, d, wet = .12) => { const s = A.createBufferSource(), b = A.createBiquadFilter(), g = env(t, .001, v, d); s.buffer = wave; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(g).connect(music); const w = A.createGain(); w.gain.value = wet; g.connect(w).connect(rev); s.start(t, Math.random()); s.stop(t + d + .05) };
  const tek = (t, v = 1) => { hit(t, 2600, 2.4, .9 * v, .07); hit(t, 780, 9, .7 * v, .05) }, riq = (t, v = 1) => hit(t, 8200, 1.4, .3 * v, .06, .05);
  const violins = (m, t, d, v = .055) => [-9, 7, 1].forEach((c, i) => osc('sawtooth', hz(m), t, .09 + i * .02, v, d, 2300, .5, c, 16));
  const key = (m, t, v = .1) => { osc('sine', hz(m), t, .004, v, 1.5, 4000, .3); osc('sine', hz(m) * 2, t, .004, v * .22, .5, 6000, .2); osc('triangle', hz(m), t, .004, v * .3, .8, 900, .1, 4) };
  // scales in semitones: rast and bayati use quarter tones
  const RAST = [0, 2, 3.5, 5, 7, 9, 10.5, 12, 14], BAY = [0, 1.5, 3, 5, 7, 8, 10, 12, 13.5], HIJ = [0, 1, 4, 5, 7, 8, 10, 12, 13];
  let deg = 4, bar = 0; const walk = (n, lo = 0, hi = 8) => deg = clamp(deg + rnd([-2, -1, -1, 1, 1, 2]) * n, lo, hi);
  const S = [
    { bpm: 76, div: 4, p(i, t, q) { const b = i % 16; if (!b) { oud(36, t, .8); oud(43, t + .03, .4) } if (b === 8 && Math.random() < .6) oud(43, t, .5); const dense = (bar % 4 === 3) ? .8 : .42; if (b % 2 === 0 && Math.random() < dense) { walk(1); oud(48 + RAST[deg], t, .75); if (Math.random() < .3) { oud(48 + RAST[deg], t + q * .5, .45); oud(48 + RAST[clamp(deg + 1, 0, 8)], t + q, .45) } } if (b === 14 && bar % 4 === 3) { deg = 0; oud(48, t, .8) } } },
    { bpm: 82, div: 4, p(i, t, q) { const b = i % 16, sw = i % 2 ? q * .18 : 0, C = [[50, 57, 60, 65], [43, 59, 62, 65], [48, 55, 59, 64], [45, 55, 60, 64]][bar % 4]; if (b === 0 || b === 10) C.forEach((m, k) => key(m, t + k * .012, b ? .06 : .09)); if (b === 0 || b === 7 || b === 10) dum(t + sw, .7); if (b === 4 || b === 12) hit(t, 1700, .8, .35, .13, .25); if (b % 2 === 0) riq(t + sw, b % 4 ? .6 : .3); if ([3, 6, 11, 14].includes(b) && Math.random() < .5) { walk(1); key(72 + [0, 2, 4, 7, 9, 12, 14, 16, 19][deg] - 12, t + sw, .07) } } },
    { bpm: 104, div: 4, p(i, t, q) { const b = i % 16; ({ 0: dum, 2: tek, 6: tek, 8: dum, 12: tek }[b] || (() => { if (Math.random() < .4) tek(t, .28) }))(t); if (b % 2 === 0) riq(t, b % 4 ? .5 : .9); if (bar % 4 === 3 && b > 11) tek(t, .6); if (bar % 4 < 3 && b % 2 === 0 && Math.random() < .68) { walk(1); const m = 62 + BAY[deg]; osc('square', hz(m), t, .012, .07, q * 1.7, 2600, .3, 0, 26); osc('sawtooth', hz(m), t, .012, .05, q * 1.7, 3200, .3, 12, 26) } if (b === 0) osc('triangle', hz(38), t, .01, .28, .35, 500, 0) } },
    { bpm: 64, div: 4, p(i, t, q) { const b = i % 16, m = bar % 4; if (b === 0) { dum(t, .6); oud(38, t, .7) } if (b === 6 || b === 12) tek(t, .3); if (b === 8) dum(t, .45); if (b % 4 === 2) riq(t, .4); if (m < 2 && b % 2 === 0 && Math.random() < .6) { walk(1); oud(50 + BAY[deg], t, .8, .4) } if (m === 2 && b % 4 === 0) { walk(1); violins(62 + BAY[deg], t, q * 4.4) } if (m === 3 && b === 0) { deg = 0; violins(62, t, q * 13); violins(69, t, q * 13, .035); violins(50, t, q * 13, .05) } } },
    { bpm: 112, div: 4, p(i, t, q) { const b = i % 16; if (b % 4 === 0) { const o = osc('sine', 130, t, .002, .8, .2, 700, 0); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(46, t + .1) } if (b % 4 === 2) riq(t, 1.1); if (b === 4 || b === 12) tek(t, .5); osc('sawtooth', hz(38 + (b % 8 > 5 ? HIJ[1] : 0)), t, .005, b % 4 ? .1 : .03, q * .9, 320 + 260 * Math.sin(i * .05), 0); const a = [0, 2, 4, 7, 4, 2, 1, 3][b % 8]; osc('square', hz(62 + HIJ[a]), t, .004, .035, q * 1.6, 900 + 1400 * (.5 + .5 * Math.sin(i * .021)), .55); if (b === 0 && bar % 2 === 0) [50, 57, 62, 66].forEach(m => osc('sawtooth', hz(m), t, .6, .022, q * 30, 1100, .5, rnd([-8, 8]))) } }
  ];
  const tick = () => { if (!on) return; const c = near(freq), s = S[c], q = 60 / s.bpm / s.div, ahead = document.hidden ? 1.6 : .22; if (next < A.currentTime) next = A.currentTime + .05; while (next < A.currentTime + ahead) { bar = step / 16 | 0; if (clear(freq) > .05) s.p(step, next, q); next += q; step++ } };
  const start = () => {
    A = new (window.AudioContext || webkitAudioContext)({ latencyHint: 'playback' }); const sr = A.sampleRate; out = A.createGain(); out.gain.value = 0; const lim = A.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 8; an = A.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = .72; spec = new Uint8Array(an.frequencyBinCount); music = A.createGain(); hiss = A.createGain(); hiss.gain.value = 0;
    wave = A.createBuffer(1, sr * 2, sr); const d = wave.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    rev = A.createConvolver(); const ir = A.createBuffer(2, sr * 1.7 | 0, sr); for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 3.2 } rev.buffer = ir; const rg = A.createGain(); rg.gain.value = .55; rev.connect(rg).connect(music);
    // rev feeds music, so send it straight to the limiter instead of looping
    rg.disconnect(); const rb = A.createGain(); rb.gain.value = 1; rg.connect(rb); start.rb = rb; music.connect(lim); rb.connect(lim); const n = A.createBufferSource(), nf = A.createBiquadFilter(); n.buffer = wave; n.loop = true; nf.type = 'bandpass'; nf.frequency.value = 2400; nf.Q.value = .4; n.connect(nf).connect(hiss).connect(lim); n.start(); lim.connect(an); an.connect(out); out.connect(A.destination)
  };
  const mix = () => { if (!A) return; const t = A.currentTime, k = clear(freq); music.gain.setTargetAtTime(k, t, .04); start.rb.gain.setTargetAtTime(k, t, .04); hiss.gain.setTargetAtTime(.22 * (1 - k), t, .04); out.gain.setTargetAtTime(on ? vol * vol * 1.3 : 0, t, .06) };
  const power = s => { if (s && !A) start(); on = s; if (s) { A.resume(); step = 0; next = 0; clearInterval(timer); timer = setInterval(tick, 60); tick() } else { clearInterval(timer); setTimeout(() => { if (!on) A.suspend() }, 400) } mix(); if (cols) write(); $('#pw').setAttribute('aria-pressed', s); $('#pw span').textContent = s ? 'وقّف' : 'اسمع'; $('#pw path').setAttribute('d', s ? 'M6 4h4.5v16H6zM13.5 4H18v16h-4.5z' : 'M7 4l13 8-13 8z') };
  $('#pw').onclick = () => power(!on);

  /* ---------- the grille is the screen ---------- */
  const cv = $('#dots'), cx = cv.getContext('2d'), off = document.createElement('canvas'), ox = off.getContext('2d', { willReadFrequently: true });
  let W, H, D, gp, cols, rows, val, tgt, mx = -999, my = -999, band = new Float32Array(48), beat = 0, scroll = 0, long = null;
  const size = () => { D = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; if (W * H * D * D > 5e6) D = 1; cv.width = W * D; cv.height = H * D; gp = clamp(Math.sqrt(W * H / 5200), 6.4, 26); cols = Math.ceil(W / gp) + 1; rows = Math.ceil(H / (gp * .866)) + 1; val = new Float32Array(cols * rows); tgt = new Float32Array(cols * rows); write(); scaleDraw() };
  const Q = 4, font = s => `800 ${s}px Changa, sans-serif`;
  const sample = (img, w, h, dx) => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = (c * gp + (r % 2) * gp / 2) / gp * Q + dx | 0, y = r * .866 * Q | 0; tgt[r * cols + c] = x >= 0 && x < w && y >= 0 && y < h ? img[(y * w + x) * 4 + 3] / 255 : 0 } };
  const write = () => { // draw the words small, then read them back one hole at a time
    const text = msg || (on ? P[cur < 0 ? near(freq) : cur].n : 'سمّيعة'), w = cols * Q, h = Math.ceil(rows * .866 * Q); ox.font = font(100); let words = [text], m = ox.measureText(text), hgt = 125; const fit = l => Math.min(w * .9 / Math.max(...l.map(t => ox.measureText(t).width)) * 100, h * .86 / l.length / 1.02 * (l.length > 1 ? 1 : .95)); 
    if (!msg && text.includes(' ')) { const s = text.split(' '), two = s.length === 2 ? s : [s[0] + ' ' + s[1], s.slice(2).join(' ')]; if (fit(two) > fit(words)) words = two }
    let fs = fit(words); long = null; if (msg) { fs = h * .62; ox.font = font(fs); const tw = Math.ceil(ox.measureText(text).width); off.width = tw + 8; off.height = h; ox.font = font(fs); ox.textBaseline = 'middle'; ox.direction = 'rtl'; ox.textAlign = 'center'; ox.fillText(text, off.width / 2, h * .53); long = { d: ox.getImageData(0, 0, off.width, h).data, w: off.width, h, v: w }; return }
    off.width = w; off.height = h; ox.font = font(fs); ox.textAlign = 'center'; ox.textBaseline = 'middle'; ox.direction = 'rtl'; words.forEach((t, i) => ox.fillText(t, w / 2, h / 2 + (i - (words.length - 1) / 2) * fs * 1.02 + fs * .02)); sample(ox.getImageData(0, 0, w, h).data, w, h, 0)
  };
  let lt = 0, fr = 0;
  const frame = now => {
    const dt = Math.min(60, now - lt); lt = now; requestAnimationFrame(frame);
    if (goal !== freq) { freq += (goal - freq) * (1 - .84 ** (dt / 16.7)); if (Math.abs(goal - freq) < .004) freq = goal; place() }
    noise += (1 - clear(freq) - noise) * .3; let lo = 0;
    if (on && an) { an.getByteFrequencyData(spec); for (let i = 0; i < 48; i++) { const a = 1 + 150 * (i / 48) ** 1.9 | 0; band[i] += (Math.min(1, spec[a] / 215) - band[i]) * .5 } lo = band[1] } else for (let i = 0; i < 48; i++) band[i] *= .9;
    beat += (lo - beat) * .4; if (long) { scroll += dt * (still ? .5 : 1) * .001 * Math.max(26, cols * .26) * Q; const dx = long.w - scroll; sample(long.d, long.w, long.h, dx - 0); if (scroll > long.w + long.v) { scroll = 0; if (--msgT <= 0) { msg = null; long = null; write() } } }
    if (!on && !long && noise < .01 && mx < -900 && fr > 40) { if (fr++ % 6) return } else fr++;
    cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, W, H); cx.fillStyle = '#1d1530'; cx.beginPath(); const T = now * .001;
    for (let r = 0, k = 0; r < rows; r++) { const y = r * gp * .866; for (let c = 0; c < cols; c++, k++) {
      const x = c * gp + (r % 2) * gp / 2, u = Math.abs(x / W - .5) * 2, b = band[u * 47 | 0], t = tgt[k]; val[k] += (t - val[k]) * (long ? .55 : .22); let v = val[k]; if (noise > .02) v = v * (1 - noise) + Math.random() * noise * .85;
      const h = Math.abs(y / H - .5) * 2, bar = b > h ? (b - h) : 0; let s = .15 + v * (.27 + .1 * b + .04 * beat) + (1 - v) * bar * .2 + .016 * Math.sin(u * 9 + y / H * 5 - T * 1.6);
      const ex = x - mx, ey = y - my, e = ex * ex + ey * ey, rr = gp * gp * 70; if (e < rr) s += (1 - e / rr) * (v > .5 ? -.2 : .16); s = clamp(s, .05, .5) * gp; cx.moveTo(x + s, y); cx.arc(x, y, s, 0, 6.283) } } cx.fill();
  };
  $('#grille').addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY }); $('#grille').addEventListener('pointerleave', () => mx = my = -999); addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') mx = my = -999 });

  /* ---------- tuning ---------- */
  const bd = $('#band'), sc = $('#scale'), pad = () => bd.clientWidth * .05, fx = f => pad() + (f - LO) / (HI - LO) * (bd.clientWidth - 2 * pad());
  $('#marks').innerHTML = P.map(p => `<li style="left:${5 + (p.f - LO) / (HI - LO) * 90}%">${p.n}</li>`).join('');
  const scaleDraw = () => { const w = bd.clientWidth, h = bd.clientHeight, x = sc.getContext('2d'); sc.width = w * D; sc.height = h * D; x.scale(D, D); x.fillStyle = '#f4ead2'; x.textAlign = 'center'; const n = w < 700 ? 2 : 5, big = clamp(h * .24, 15, 30); x.font = `600 ${big}px Handjet`; for (let i = 0; i <= 20 * n; i++) { const f = LO + i / n, u = i % n === 0, m = clamp(h * (u ? .16 : .09), 5, 30); x.globalAlpha = u ? 1 : .6; x.fillRect(fx(f) - .75, h - m, 1.5, m); if (u && f % (w < 700 ? 4 : 2) === 0) x.fillText(ar(f), fx(f), h - m - 5) } };
  const place = () => {
    $('#needle').style.transform = `translateX(${fx(freq)}px)`; $('#tune').style.setProperty('--a', (freq - 98) * 27 + 'deg'); mix(); const c = clear(freq) > .35 ? near(freq) : -1; bd.setAttribute('aria-valuenow', freq.toFixed(1));
    if (c !== cur) { cur = c; if (c >= 0) { const p = P[c]; document.body.style.setProperty('--b', p.c); $('meta[name=theme-color]').content = p.c; $('#nm').textContent = p.n; $('#ds').textContent = p.d; step = 0; deg = 4; bd.setAttribute('aria-valuetext', p.n); if (!msg) write() } else { $('#nm').textContent = 'وشّ'; $('#ds').textContent = 'لفّ شوية كمان، فيه برنامج قريب.'; bd.setAttribute('aria-valuetext', 'بين برنامجين') }
      [...$('#keys').children].forEach((b, i) => b.setAttribute('aria-pressed', i === c)); [...$('#marks').children].forEach((b, i) => b.classList.toggle('on', i === c)) }
  };
  const settle = () => { const n = near(goal); if (Math.abs(P[n].f - goal) < 1.25) goal = P[n].f }, tuneTo = i => goal = P[i].f;
  let dg = null; bd.addEventListener('pointerdown', e => { dg = e.pointerId; bd.setPointerCapture(dg); at(e) }); const at = e => goal = clamp(LO + (e.clientX - pad()) / (bd.clientWidth - 2 * pad()) * (HI - LO), LO, HI); bd.addEventListener('pointermove', e => { if (e.pointerId === dg) at(e) }); const bu = e => { if (e.pointerId === dg) { dg = null; settle() } }; bd.addEventListener('pointerup', bu); bd.addEventListener('pointercancel', bu);
  const keyTune = e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); tuneTo(clamp(near(goal) + d, 0, 4)) } }; bd.addEventListener('keydown', keyTune);
  const knob = (el, turn, end) => { let id = null, a = 0; const ang = e => { const r = el.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 57.2958 }; el.addEventListener('pointerdown', e => { id = e.pointerId; el.setPointerCapture(id); a = ang(e) }); el.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const b = ang(e), d = ((b - a + 540) % 360) - 180; a = b; turn(d) }); const u = e => { if (e.pointerId === id) { id = null; end && end() } }; el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u) };
  knob($('#tune'), d => goal = clamp(goal + d / 27, LO, HI), settle);
  let wt = 0; $('#radio').addEventListener('wheel', e => { if (e.ctrlKey || e.target.closest('#sheet')) return; const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; goal = clamp(goal + clamp(d * (e.deltaMode ? 30 : 1) / 160, -.8, .8), LO, HI); clearTimeout(wt); wt = setTimeout(settle, 160) }, { passive: true });
  const setVol = v => { vol = clamp(v, 0, 1); const k = $('#vol'); k.style.setProperty('--a', (vol - .5) * 270 + 'deg'); k.setAttribute('aria-valuenow', Math.round(vol * 100)); mix() }; knob($('#vol'), d => setVol(vol + d / 270)); $('#vol').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); setVol(vol + d * .05) } });
  $('#keys').innerHTML = P.map((p, i) => `<button type="button" data-i="${i}">${p.n}</button>`).join(''); $('#keys').onclick = e => { const b = e.target.closest('button'); if (b) { msg = null; long = null; tuneTo(+b.dataset.i); if (+b.dataset.i === cur) write(); if (!on) power(true) } };

  /* ---------- paper sheets ---------- */
  const sh = $('#sheet'), pp = sh.firstElementChild, clock = h => { h %= 24; const p = h < 12 ? (h < 4 ? 'بالليل' : 'الصبح') : h < 15 ? 'الضهر' : h < 18 ? 'العصر' : 'بالليل'; return `${ar(h % 12 || 12)} ${p}` }; let openS = null;
  const V = {
    day: () => `<h3>جدول النهارده</h3><ul>${P.map((p, i) => `<li class="${i === air ? 'on' : ''}"><button type="button" data-i="${i}"><time>${clock(p.h[0])}</time><b>${p.n}</b><small>مع ${p.w}، لحد ${clock(p.h[1])}</small></button></li>`).join('')}</ul>`,
    ask: () => `<h3>إهداءك هيظهر على السماعة</h3><form novalidate><label>من<input name="a" maxlength="14" autocomplete="off"></label><label>لـ<input name="b" maxlength="14" autocomplete="off"></label><label class="w">عايز تسمّعه إيه؟<select name="s">${P.map((p, i) => `<option value="${i}">${p.n}</option>`).join('')}</select></label><button class="send">ابعته على الهوا</button><p class="err" role="alert"></p></form>`
  };
  const sheet = k => { const was = openS; openS = k; document.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-expanded', b.dataset.s === k)); if (k) { pp.innerHTML = '<button type="button" class="x">اقفل</button>' + V[k](); const gh = $('#grille').clientHeight, full = gh < 400; sh.classList.toggle('full', full); pp.style.maxHeight = (full ? innerHeight : gh) + 'px'; sh.hidden = false; if (!was) { sh.classList.add('off'); sh.offsetWidth; sh.classList.remove('off') } const f = pp.querySelector('input,.x'); f && f.focus({ preventScroll: true }) } else { sh.classList.add('off'); setTimeout(() => { if (!openS) sh.hidden = true }, still ? 0 : 600); if (was) $(`[data-s=${was}]`).focus({ preventScroll: true }) } };
  $('#acts').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) sheet(openS === b.dataset.s ? null : b.dataset.s) }); addEventListener('keydown', e => { if (e.key === 'Escape' && openS) sheet(null) });
  $('#grille').addEventListener('pointerdown', e => { if (openS && !e.target.closest('.paper')) sheet(null) });
  pp.onclick = e => { if (e.target.closest('.x')) return sheet(null); const b = e.target.closest('li button'); if (b) { tuneTo(+b.dataset.i); if (!on) power(true); sheet(null) } };
  pp.addEventListener('submit', e => { e.preventDefault(); const f = new FormData(e.target), a = f.get('a').trim(), b = f.get('b').trim(); if (!a || !b) { pp.querySelector('.err').textContent = a ? 'اكتب الإهداء رايح لمين.' : 'اكتب اسمك الأول.'; pp.querySelector(`[name=${a ? 'b' : 'a'}]`).focus(); return } sheet(null); tuneTo(+f.get('s')); if (!on) power(true); msg = `من ${a} لـ ${b}، اسمع دي`; msgT = 2; scroll = 0; write(); $('#live').textContent = `الإهداء على الهوا: ${msg}` });

  setVol(.7); size(); place(); addEventListener('resize', size); requestAnimationFrame(frame);
  Promise.all([document.fonts.load('800 40px Changa', 'سم'), document.fonts.load('600 20px Handjet', '٩')]).catch(() => { }).then(() => { size(); place(); window.PRE && PRE.report && PRE.report(1) });
  window.SAM = { get s() { return { freq, cur, on, vol, msg, long: !!long } }, peak() { if (!an) return 0; const d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); return Math.max(...d.map(Math.abs)) }, tuneTo };
})();

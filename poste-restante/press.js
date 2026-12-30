// Prints the stamps: photo, country, price and perforations, drawn once each on a canvas.
export const RATIO = 4 / 3, PAD = .07; // PAD: clear edge round each stamp, so its shadow can go soft
const NX = 12, NY = 16;               // perforation holes across and down
const ink = '#17233f', paper = '#fdfcf8';

// cut half-moons out of the four edges of a box
export function perforate(c, x, y, w, h, nx = NX, ny = NY, out = false) {
  const p = w / nx, r = p * .3; c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath();
  const dot = (a, b) => { c.moveTo(a + r, b); c.arc(a, b, r, 0, 7) };
  for (let i = 0; i < nx; i++) { dot(x + (i + .5) * p, y); dot(x + (i + .5) * p, y + h) }
  const q = h / ny; for (let i = 0; i < ny; i++) { dot(x, y + (i + .5) * q); dot(x + w, y + (i + .5) * q) }
  c.fill(); c.restore();
}
export function ring(c, x, y, R, col, top, bottom, mid) {
  c.save(); c.translate(x, y); c.strokeStyle = c.fillStyle = col; c.lineWidth = R * .045; c.beginPath(); c.arc(0, 0, R, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, R * .6, 0, 7); c.stroke();
  c.font = `600 ${R * .25}px Besley`; c.textAlign = 'center'; c.textBaseline = 'middle';
  const arc = (s, a, flip) => { const f = R * .8, w = [...s].map(l => c.measureText(l).width + R * .035), t = w.reduce((m, v) => m + v, 0) / f; let g = -t / 2; [...s].forEach((l, i) => { const h = g + w[i] / f / 2; g += w[i] / f; c.save(); c.rotate(flip ? a - h : a + h); c.translate(0, flip ? f : -f); c.fillText(l, 0, 0); c.restore() }) };
  arc(top, 0, false); arc(bottom, 0, true); c.font = `700 ${R * .3}px Besley`; mid.forEach((m, i) => c.fillText(m, 0, (i - (mid.length - 1) / 2) * R * .34)); c.restore();
}
// big: on a phone the stamps are small, so the name gets the whole line and the price is printed on the photo
export function stamp(t, img, w, big) {
  const k = document.createElement('canvas'), P = Math.round(w * PAD), h = Math.round(w * RATIO); k.width = w + 2 * P; k.height = h + 2 * P; const c = k.getContext('2d');
  c.translate(P, P); c.fillStyle = paper; c.fillRect(0, 0, w, h);
  const b = w * .07, iw = w - 2 * b;
  if (t) {
    c.imageSmoothingQuality = 'high'; c.drawImage(img, b, b, iw, iw / img.naturalWidth * img.naturalHeight);
    c.fillStyle = ink; c.textBaseline = 'alphabetic'; const y = h - w * .098, face = '£' + t.gbp.toLocaleString('en-GB'), long = t.n.length > 9; c.font = `500 ${w * (long ? .084 : .092)}px Besley`; c.textAlign = 'right'; if (!big) c.fillText(face, w - b, y);
    if (big) {
      const line = b + iw / img.naturalWidth * img.naturalHeight; let f = w * .135; c.font = `800 ${f}px Besley`; const m = c.measureText(t.n).width; if (m > iw) c.font = `800 ${f * iw / m}px Besley`;
      c.fillStyle = ink; c.textAlign = 'left'; c.fillText(t.n, b, h - w * .092); c.font = `800 ${w * .125}px Besley`; c.textAlign = 'right'; c.fillStyle = '#fff'; c.shadowColor = '#0b1530'; c.shadowBlur = w * .05; for (let i = 0; i < 3; i++) c.fillText(face, w - b * 1.6, line - w * .05); c.shadowBlur = 0;
    } else {
    const max = iw - c.measureText(face).width - w * .055; let f = w * .098; c.textAlign = 'left'; c.font = `800 ${f}px Besley`; const m = c.measureText(t.n).width; if (m > max) c.font = `800 ${f * max / m}px Besley`; c.fillText(t.n, b, y) }
  } else ring(c, w / 2, h / 2, w * .34, ink, 'Poste Restante', 'Edinburgh', ['8', 'trips']);
  perforate(c, 0, 0, w, h); return k;
}
// the plain paper margin that runs round the whole sheet
export function margin(cols, rows, w, m) {
  const k = document.createElement('canvas'), h = w * RATIO, gw = cols * w, gh = rows * h; k.width = Math.round(gw + 2 * m); k.height = Math.round(gh + 2 * m); const c = k.getContext('2d');
  c.fillStyle = paper; c.fillRect(0, 0, k.width, k.height); c.clearRect(m, m, gw, gh); perforate(c, m, m, gw, gh, NX * cols, NY * rows);
  if (m > w * .12) { // the printer's colour dots and imprint, as on a real sheet
    const r = m * .13; ['#2f8fc0', '#c94a7b', '#e3b92f', ink].forEach((f, i) => { c.fillStyle = f; c.beginPath(); c.arc(m + r + i * r * 3.1, k.height - m * .46, r, 0, 7); c.fill() });
    c.fillStyle = ink; c.font = `500 ${m * .36}px Besley`; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText('Printed in Edinburgh for Poste Restante, 2027', k.width - m, k.height - m * .46);
  }
  return k;
}

// Texturas desenhadas em canvas: folhas, telhas, tábuas, água.
import * as T from 'three';
import { sorte } from './base.js';

function tela(w, h, desenhar, repetir = true, cor = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  desenhar(c.getContext('2d', { willReadFrequently: false }), w, h);
  const t = new T.CanvasTexture(c);
  if (repetir) t.wrapS = t.wrapT = T.RepeatWrapping;
  if (cor) t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const guarda = {};
const uma = (n, f) => guarda[n] ??= f();

// Tufo de folhas visto de frente. O alfa recorta a copa.
export const folhas = (tipo = 'folha') => uma('f' + tipo, () => tela(256, 256, (g, w) => {
  const r = sorte(tipo.length * 77 + 5);
  const forma = (x, y, c, l, a, cor) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = cor; g.beginPath(); g.moveTo(-c, 0); g.quadraticCurveTo(0, -l, c, 0); g.quadraticCurveTo(0, l, -c, 0); g.fill(); g.restore(); };
  if (tipo === 'banana') { const h = w; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(w / 2, h / 2, w * .3, h * .49, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.28)'; for (let y = 8; y < h; y += 9) { g.beginPath(); g.moveTo(w / 2, y + 10); g.lineTo(0, y - 6); g.moveTo(w / 2, y + 10); g.lineTo(w, y - 6); g.stroke(); } g.globalCompositeOperation = 'destination-out'; for (let y = 40; y < h; y += 46) for (const x of [0, w * .62]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * .38, y + 7); g.lineTo(x, y + 12); g.fill(); } g.globalCompositeOperation = 'source-over'; } else if (tipo === 'palma') {
    g.lineCap = 'round'; for (const lado of [-1, 1]) for (let i = 0; i < 64; i++) { // folíolos finos, com vãos entre eles
      const y = 4 + i * 3.7, c = w * .47 * Math.min(1, .55 + i / 26) * Math.min(1, (70 - i) / 16), v = 118 + r() * 80;
      g.strokeStyle = `rgb(${v * .86},${v},${v * .6})`; g.lineWidth = 1.7 + r() * .6; g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 + lado * c * .5, y + 3 + r() * 3, w / 2 + lado * c, y + 13 + r() * 9); g.stroke();
    }
    g.fillStyle = '#b9b27a'; g.fillRect(w / 2 - 3, 0, 6, w); return;
  }
  if (tipo === 'videira') { // folhas largas de cinco lobos, com nervuras
    for (let i = 0; i < 30; i++) { const a = r() * 6.28, d = Math.pow(r(), .6) * 86, x = w / 2 + Math.cos(a) * d, y = w / 2 + Math.sin(a) * d, t = 25 + r() * 13, v = 128 + i / 30 * 70 + r() * 40, L = 40; g.save(); g.translate(x, y); g.rotate(r() * 6.28);
      g.fillStyle = `rgb(${v * .86 | 0},${v | 0},${v * .6 | 0})`; g.beginPath(); for (let k = 0; k <= L; k++) { const u = k / L * Math.PI * 2, e = t * (.72 + .28 * Math.abs(Math.cos(u * 2.5))) * (Math.abs(u - Math.PI) < .24 ? .5 : 1); g.lineTo(Math.cos(u) * e, Math.sin(u) * e); } g.fill();
      g.strokeStyle = 'rgba(235,245,190,.5)'; g.lineWidth = 1.1; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(-t * .4, 0); g.lineTo(Math.cos(k * 1.2566) * t * .85, Math.sin(k * 1.2566) * t * .85); g.stroke(); } g.restore(); }
    return;
  }
  if (tipo === 'petalas') { // uma flor de frente; a cor vem do material
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.save(); g.translate(w / 2, w / 2); g.rotate(a); const d = g.createLinearGradient(0, 0, w * .46, 0); d.addColorStop(0, '#9a9a9a'); d.addColorStop(1, '#ffffff'); g.fillStyle = d; g.beginPath(); g.ellipse(w * .27, 0, w * .2, w * .125, 0, 0, 7); g.fill(); g.restore(); }
    g.fillStyle = '#f2c94a'; g.beginPath(); g.arc(w / 2, w / 2, w * .09, 0, 7); g.fill(); return;
  }
  if (tipo === 'agulha') {
    for (let k = 0; k < 15; k++) {
      const a = r() * 6.28, x = w / 2 + Math.cos(a) * r() * 60, y = w / 2 + Math.sin(a) * r() * 60, b = r() * 6.28;
      for (let i = 0; i < 26; i++) { const v = 120 + r() * 100; g.strokeStyle = `rgb(${v * .75},${v},${v * .72})`; g.lineWidth = 2.6; const q = i * 2.6 - 34, X = x + Math.cos(b) * q, Y = y + Math.sin(b) * q, s = i % 2 ? 1 : -1; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(b + s) * 19, Y + Math.sin(b + s) * 19); g.stroke(); }
    }
    return;
  }
  const n = tipo === 'arbusto' ? 150 : 185;
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, d = Math.pow(r(), .62) * 104, x = w / 2 + Math.cos(a) * d, y = w / 2 + Math.sin(a) * d * .92, luz = 118 + i / n * 92 + r() * 40;
    let cor = `rgb(${luz * .90 | 0},${luz | 0},${luz * .74 | 0})`;
    if (tipo === 'fruta' && i > n - 13) { g.fillStyle = `rgb(255,${140 + r() * 50 | 0},30)`; g.beginPath(); g.arc(x, y, 6.5, 0, 7); g.fill(); continue; }
    if (tipo === 'florada') cor = `rgb(${225 + r() * 30 | 0},${222 + r() * 33 | 0},${215 + r() * 40 | 0})`;
    if (tipo === 'flor') cor = `rgb(${200 + r() * 55 | 0},${120 + r() * 70 | 0},${190 + r() * 50 | 0})`;
    forma(x, y, 11 + r() * 8, 7 + r() * 4, a + (r() - .5) * 2, cor);
  }
}, false));

export const capim = () => uma('capim', () => tela(128, 128, (g, w) => {
  const r = sorte(9);
  for (let i = 0; i < 34; i++) { const x = 14 + r() * 100, h = 50 + r() * 72, v = 125 + r() * 110, k = (r() - .5) * 44; g.fillStyle = `rgb(${v * .93},${v},${v * .62})`; g.beginPath(); g.moveTo(x - 2.6, w); g.quadraticCurveTo(x - 1 + k * .3, w - h * .6, x + k, w - h); g.quadraticCurveTo(x + 2 + k * .3, w - h * .5, x + 2.8, w); g.fill(); }
}, false));
export const lavouraTex = tipo => uma('lav' + tipo, () => tela(128, 128, (g, w) => {
  const r = sorte(tipo.length * 13);
  if (tipo === 'soja') { for (let i = 0; i < 60; i++) { const x = 64 + (r() - .5) * 84, y = 30 + r() * 84, v = 130 + r() * 90; g.fillStyle = `rgb(${v * .72},${v},${v * .5})`; g.beginPath(); g.ellipse(x, y, 11, 8, r() * 3, 0, 7); g.fill(); } return; }
  for (let i = 0; i < 46; i++) { const x = 6 + r() * 116, h = 84 + r() * 34, v = 160 + r() * 80, k = (r() - .5) * 18; g.strokeStyle = `rgb(${v},${v},${v * .72})`; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, w); g.lineTo(x + k, w - h); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(x + k * .8, w - h * .8); g.lineTo(x + k, w - h); g.stroke(); }
}, false));

const grao = (g, w, h, n, f, semente = 4) => { const r = sorte(semente); for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,255'},${r() * f})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); } };
export const telha = () => uma('telha', () => { // 24 x 16 telhas, com manchas de limo e fuligem que quebram a repetição
  const t = tela(512, 512, (g, w, h) => {
    const r = sorte(3), lx = w / 24, ly = h / 16;
    for (let j = 0; j < 16; j++) for (let i = 0; i < 24; i++) {
      const x = i * lx, y = j * ly, l = .74 + r() * .36, q = r() * .16 - .08, d = g.createLinearGradient(x, 0, x + lx, 0), c = k => `rgb(${Math.min(255, 192 * l * k) | 0},${116 * (l + q) * k | 0},${82 * (l + q) * k | 0})`;
      d.addColorStop(0, c(.5)); d.addColorStop(.45, c(1.12)); d.addColorStop(1, c(.5)); g.fillStyle = d; g.fillRect(x, y, lx + 1, ly + 1);
      g.fillStyle = `rgba(30,10,5,${.4 + r() * .2})`; g.fillRect(x, y + r() * 2, lx + 1, 4);
    }
    for (let i = 0; i < 34; i++) { const x = r() * w, y = r() * h, e = 18 + r() * 60, c = r() < .6 ? '34,26,20' : '120,112,84', a = .05 + r() * .13; for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { if (x + dx < -e || x + dx > w + e || y + dy < -e * 2 || y + dy > h + e * 2) continue; g.save(); g.translate(x + dx, y + dy); g.scale(1, 1.8); const d = g.createRadialGradient(0, 0, 0, 0, 0, e); d.addColorStop(0, `rgba(${c},${a})`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(-e, -e, e * 2, e * 2); g.restore(); } }
    grao(g, w, h, 2600, .12);
  }); t.repeat.set(.5, .5); return t; // o dobro do tamanho no mundo, com a telha do mesmo tamanho
});
export const zinco = (tom = [186, 190, 190]) => uma('zinco' + tom, () => tela(256, 256, (g, w, h) => {
  for (let i = 0; i < 16; i++) { const d = g.createLinearGradient(i * 16, 0, i * 16 + 16, 0), c = k => `rgb(${tom.map(v => Math.min(255, v * k) | 0)})`; d.addColorStop(0, c(.72)); d.addColorStop(.5, c(1.12)); d.addColorStop(1, c(.72)); g.fillStyle = d; g.fillRect(i * 16, 0, 17, h); }
  const r = sorte(8); for (let i = 0; i < 22; i++) { g.fillStyle = `rgba(126,72,40,${r() * .16})`; g.fillRect(r() * w, r() * h, 6 + r() * 26, 20 + r() * 90); }
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 0, w, 3); grao(g, w, h, 500, .1);
}));
export const tabuas = () => uma('tabuas', () => tela(256, 256, (g, w, h) => {
  const r = sorte(12);
  for (let i = 0; i < 10; i++) { const v = .74 + r() * .36, x = i * w / 10; g.fillStyle = `rgb(${142 * v | 0},${112 * v | 0},${84 * v | 0})`; g.fillRect(x, 0, w / 10 + 1, h); g.strokeStyle = 'rgba(40,25,15,.16)'; for (let k = 0; k < 7; k++) { const q = x + r() * 25; g.beginPath(); g.moveTo(q, 0); g.bezierCurveTo(q + 4, h * .3, q - 4, h * .6, q + 2, h); g.stroke(); } g.fillStyle = 'rgba(25,15,8,.75)'; g.fillRect(x, 0, 2, h); }
  grao(g, w, h, 500, .1);
}));
export const tabuasVelhas = () => uma('tabuasVelhas', () => tela(512, 256, (g, w, h) => { // tábuas reaproveitadas, cada uma de uma cor
  const r = sorte(41), tons = [[104, 101, 97], [120, 114, 106], [90, 88, 85], [114, 90, 73], [122, 116, 108], [98, 84, 73], [97, 94, 91]];
  for (let i = 0; i < 16; i++) { const c = tons[r() * 7 | 0], v = .82 + r() * .3, x = i * 32; g.fillStyle = `rgb(${c.map(k => k * v | 0)})`; g.fillRect(x, 0, 33, h); g.strokeStyle = 'rgba(30,20,14,.2)'; for (let k = 0; k < 6; k++) { const q = x + r() * 32; g.beginPath(); g.moveTo(q, 0); g.lineTo(q + r() * 4 - 2, h); g.stroke(); } g.fillStyle = 'rgba(18,12,8,.85)'; g.fillRect(x, 0, 2, h); }
  grao(g, w, h, 900, .12);
}));
export const arame = () => uma('arame', () => tela(128, 128, (g, w, h) => { // tela de galinheiro: losangos de arame sobre fundo transparente
  g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(176,176,166,.95)'; g.lineWidth = 3; for (let i = -4; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32 - 128, 0); g.lineTo(i * 32, h); g.moveTo(i * 32, 0); g.lineTo(i * 32 - 128, h); g.stroke(); }
}));
export const tijolo = (claro = 0) => uma('tijolo' + claro, () => tela(256, 256, (g, w, h) => { // claro: sobra de caiação sobre o tijolo
  const r = sorte(17 + claro * 10); g.fillStyle = claro ? '#b9ad9c' : '#8f8174'; g.fillRect(0, 0, w, h);
  for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) { const v = .75 + r() * .4, c = r() < claro ? [206, 196, 180] : [150, 86, 66]; g.fillStyle = `rgb(${c.map(k => Math.min(255, k * v) | 0)})`; g.fillRect(i * 32 + (j % 2) * 16 + 1, j * 16 + 1, 30, 14); }
  grao(g, w, h, 900, .12);
}));
export const cascalho = () => uma('cascalho', () => tela(256, 256, (g, w, h) => { const r = sorte(51); g.fillStyle = '#6f6b68'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 90 + r() * 110 | 0; g.fillStyle = `rgb(${v},${v - 3},${v - 7})`; g.fillRect(r() * w, r() * h, 2 + r() * 5, 2 + r() * 4); } }));
export const pedra = () => uma('pedra', () => tela(256, 256, (g, w, h) => {
  const r = sorte(23); g.fillStyle = '#5d5148'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 130; i++) { const v = .6 + r() * .6, x = r() * w, y = r() * h, a = 14 + r() * 18; g.fillStyle = `rgb(${128 * v | 0},${112 * v | 0},${100 * v | 0})`; for (const dx of [0, -w, w]) { g.beginPath(); g.ellipse(x + dx, y, a, a * .6, r() * .6 - .3, 0, 7); g.fill(); g.strokeStyle = 'rgba(40,28,20,.6)'; g.stroke(); } }
  grao(g, w, h, 900, .12);
}));
export const lajota = (clara = false) => uma('lajota' + clara, () => tela(256, 256, (g, w, h) => { // quatro lajotas por lado, com rejunte claro
  const r = sorte(61), n = w / 4; g.fillStyle = clara ? '#a89c8a' : '#a98a76'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = r() * 22; g.fillStyle = clara ? `rgb(${205 + v},${193 + v},${172 + v})` : `rgb(${148 + v},${50 + v * .5},${30 + v * .4})`; g.fillRect(i * n + 1.5, j * n + 1.5, n - 3, n - 3); }
  grao(g, w, h, 900, .05); }));
// Piso intertravado de concreto, blocos de 10 x 20 cm em espinha de peixe. A imagem cobre 80 x 80 cm
export const intertravado = () => uma('intertravado', () => tela(256, 256, (g, w, h) => {
  const r = sorte(77), u = w / 8; g.fillStyle = '#6f6a63'; g.fillRect(0, 0, w, h);
  for (let i = -1; i < 9; i++) for (let j = -1; j < 9; j++) { const k = (((i - j) % 4) + 4) % 4; if (k !== 0 && k !== 2) continue; const v = (((i + 8) % 8) * 31 + ((j + 8) % 8) * 17) % 26; g.fillStyle = `rgb(${158 + v},${152 + v},${143 + v})`; k ? g.fillRect(i * u + 1.5, (j - 1) * u + 1.5, u - 3, 2 * u - 3) : g.fillRect(i * u + 1.5, j * u + 1.5, 2 * u - 3, u - 3); }
  grao(g, w, h, 1600, .07); }));
export const reboco = () => uma('reboco', () => tela(128, 128, (g, w, h) => { g.fillStyle = '#e9e1d0'; g.fillRect(0, 0, w, h); grao(g, w, h, 1500, .05); }));
export const casca = () => uma('casca', () => tela(64, 128, (g, w, h) => { g.fillStyle = '#7d6a55'; g.fillRect(0, 0, w, h); const r = sorte(6); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${r() < .6 ? '35,25,18' : '190,175,150'},${.12 + r() * .25})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 8 + r() * 26); } }));

// Relevo miúdo da água, em mosaico perfeito: soma de ondas com período inteiro.
export const ondas = () => uma('ondas', () => {
  const n = 128, d = new Uint8Array(n * n * 4), r = sorte(21), w = Array.from({ length: 22 }, () => [Math.round((r() - .5) * 18), Math.round((r() - .5) * 18), r() * 6.28]);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let x = 0, y = 0;
    for (const [a, b, f] of w) { const c = Math.cos((a * i + b * j) / n * 2 * Math.PI + f) / (4 + Math.hypot(a, b)); x += a * c; y += b * c; }
    const k = (j * n + i) * 4; d[k] = 128 + x * 9; d[k + 1] = 128 + y * 9; d[k + 2] = 255; d[k + 3] = 255;
  }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
});

// Reboco velho manchado de limo, com escorridos escuros e falhas claras. As cores já vêm prontas.
export const reboco_velho = () => uma('rebocoVelho', () => tela(512, 256, (g, w, h) => {
  const r = sorte(67); g.fillStyle = '#a3bdb2'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const x = r() * w, y = r() * h, a = 12 + r() * 46, f = g.createRadialGradient(x, y, 0, x, y, a), c = r() < .55 ? '196,197,186' : '88,96,88'; f.addColorStop(0, `rgba(${c},.55)`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(x - a, y - a, a * 2, a * 2); }
  for (let i = 0; i < 150; i++) { const x = r() * w, l = 2 + r() * 12, y = r() < .6 ? h * (.45 + r() * .4) : 0, c = h * (.15 + r() * .5), f = g.createLinearGradient(0, y, 0, y + c); f.addColorStop(0, 'rgba(34,38,34,0)'); f.addColorStop(.6, `rgba(34,38,34,${.12 + r() * .3})`); f.addColorStop(1, 'rgba(34,38,34,0)'); g.fillStyle = f; g.fillRect(x, y, l, c); }
  const f = g.createLinearGradient(0, h * .6, 0, h); f.addColorStop(0, 'rgba(30,33,28,0)'); f.addColorStop(1, 'rgba(30,33,28,.7)'); g.fillStyle = f; g.fillRect(0, h * .6, w, h * .4); grao(g, w, h, 1600, .1);
}));
// Tinta vermelha descascada, com o fundo rosado aparecendo
export const descascada = () => uma('descascada', () => tela(256, 128, (g, w, h) => {
  const r = sorte(71); g.fillStyle = '#7d2c30'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 520; i++) { const x = r() * w, y = r() * h, forte = x > w * .55 ? 1 : .35; g.fillStyle = `rgba(${r() < .6 ? '205,132,130' : '158,40,36'},${(.25 + r() * .6) * forte})`; g.beginPath(); g.ellipse(x, y, 1 + r() * 9 * forte, 1 + r() * 5, r() * 3, 0, 7); g.fill(); } grao(g, w, h, 500, .12);
}));

// Tijolo amarelado de obra, com a massa cinza sobrando nas juntas
export const tijoloObra = () => uma('tijoloObra', () => tela(256, 256, (g, w, h) => {
  const r = sorte(91), nl = 8, nc = 4, al = h / nl, la = w / nc; g.fillStyle = '#8f8c86'; g.fillRect(0, 0, w, h); grao(g, w, h, 2600, .16);
  for (let j = 0; j < nl; j++) for (let i = 0; i < nc; i++) { const c = [[158, 104, 62], [146, 88, 54], [166, 120, 74], [128, 78, 52]][r() * 4 | 0], x = i * la + (j % 2 ? la / 2 : 0), k = .85 + r() * .25; g.fillStyle = `rgb(${c.map(v => v * k | 0)})`; const x0 = x + 4 + r() * 5, y0 = j * al + 5 + r() * 4, l = la - 9 - r() * 7, a = al - 10 - r() * 5; for (const d of [0, -w]) g.fillRect(x0 + d, y0, l, a); }
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(150,148,142,${.35 + r() * .4})`; g.fillRect(r() * w, r() * h, 5 + r() * 22, 2 + r() * 6); } grao(g, w, h, 1800, .12);
}));
// Respingo de terra e limo no pé da parede: transparente em cima, sujo embaixo
export const respingo = () => uma('respingo', () => tela(512, 128, (g, w, h) => {
  const r = sorte(37); g.clearRect(0, 0, w, h); const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, 'rgba(84,70,58,0)'); f.addColorStop(.65, 'rgba(84,70,58,.1)'); f.addColorStop(1, 'rgba(70,58,50,.55)'); g.fillStyle = f; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 120; i++) { const x = r() * w, a = 8 + r() * 34, y = h - r() * r() * h * .75, c = g.createRadialGradient(x, y, 0, x, y, a), k = r() < .7 ? '62,54,46' : '120,82,60'; c.addColorStop(0, `rgba(${k},${.08 + r() * .2})`); c.addColorStop(1, `rgba(${k},0)`); g.fillStyle = c; g.fillRect(x - a, y - a, a * 2, a * 2); }
  g.globalCompositeOperation = 'destination-in'; const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(.4, 'rgba(0,0,0,.7)'); q.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
}));
// Veio de madeira gasta em tons de cinza claro: a cor de cada tábua vem do vértice
export const veio = () => uma('veio', () => tela(256, 256, (g, w, h) => {
  const r = sorte(52); g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 150; i++) { const x = r() * w, v = r() < .6 ? 60 + r() * 60 : 235, q = r() * 5 - 2.5; g.strokeStyle = `rgba(${v},${v},${v},${.1 + r() * .3})`; g.lineWidth = .6 + r() * 2.2; for (const d of [-w, 0, w]) { g.beginPath(); g.moveTo(x + d, 0); g.bezierCurveTo(x + d + q, h * .3, x + d - q, h * .7, x + d, h); g.stroke(); } }
  for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(40,34,30,.5)'; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 2, 4 + r() * 4, 0, 0, 7); g.fill(); }
  grao(g, w, h, 1400, .12);
}));

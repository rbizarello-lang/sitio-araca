// Dados, coordenadas, altura do terreno, sol e contas. Sem nada de tela aqui.
// Eixos: x para a direita da planta, z para baixo da planta, y para cima. Metros.
import sitio from '../dados/sitio.js';

export { sitio };
export const L = sitio.largura, P = sitio.profundidade;
export const NORTE = sitio.calibracao.norte_graus * Math.PI / 180;
export const LAT = sitio.calibracao.origem.lat, LON = sitio.calibracao.origem.lon;

const { nx, nz, min, max, u16 } = sitio.relevo;
export const NX = nx, NZ = nz, DX = L / (nx - 1), DZ = P / (nz - 1);
const bytes = Uint8Array.from(atob(u16), c => c.charCodeAt(0));
const bruto = new Uint16Array(bytes.buffer);
export const alturaBase = Float32Array.from(bruto, v => min + v / 65535 * (max - min));
export const alturas = alturaBase.slice(); // muda com as propostas

export const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
export const suave = t => { t = limitar(t, 0, 1); return t * t * (3 - 2 * t); };
export function sorte(semente) { // gerador repetível
  let s = semente >>> 0;
  return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

export function altura(x, z, g = alturas) {
  const u = limitar((x + L / 2) / DX, 0, nx - 1.001), v = limitar((z + P / 2) / DZ, 0, nz - 1.001);
  const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * nx + i;
  return (g[k] * (1 - a) + g[k + 1] * a) * (1 - b) + (g[k + nx] * (1 - a) + g[k + nx + 1] * a) * b;
}
export const dentroDoModelo = (x, z) => Math.abs(x) <= L / 2 && Math.abs(z) <= P / 2;
export function inclinacao(x, z, d = 1.5) {
  return Math.hypot((altura(x + d, z) - altura(x - d, z)) / (2 * d), (altura(x, z + d) - altura(x, z - d)) / (2 * d));
}

export function dentro(pts, x, z) {
  let r = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [a, b] = pts[i], [c, d] = pts[j];
    if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) r = !r;
  }
  return r;
}
export function area(pts) {
  let s = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) s += pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
  return s / 2;
}
export const comprimento = pts => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
export function centro(pts) {
  if (pts.length < 3) return pts.length === 1 ? pts[0] : aoLongo(pts, comprimento(pts) / 2);
  let x = 0, z = 0, a = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const f = pts[j][0] * pts[i][1] - pts[i][0] * pts[j][1];
    a += f; x += (pts[j][0] + pts[i][0]) * f; z += (pts[j][1] + pts[i][1]) * f;
  }
  return [x / (3 * a), z / (3 * a)];
}
export function aoLongo(pts, d) {
  for (let i = 1; i < pts.length; i++) {
    const s = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (d <= s || i === pts.length - 1) { const t = limitar(d / s, 0, 1); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]; }
    d -= s;
  }
  return pts[0];
}
export function distSegmento(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = limitar(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1);
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
}
export const distPoligono = (pts, x, z) => Math.min(...pts.map((p, i) => distSegmento(x, z, p, pts[(i + 1) % pts.length])));
export function afastar(pts, d) { // polígono crescido em d metros
  const s = Math.sign(area(pts));
  return pts.map((p, i) => {
    const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
    const n = (u, v) => { const x = v[1] - u[1], z = u[0] - v[0], l = Math.hypot(x, z) || 1; return [x / l * s, z / l * s]; };
    const m = n(a, p), q = n(p, b), x = m[0] + q[0], z = m[1] + q[1], k = Math.max(0.5, (x * x + z * z) / 2);
    return [p[0] + x / k * d, p[1] + z / k * d];
  });
}

// Posição aproximada no mundo, pela calibração sobre foto (erro de alguns metros)
export function paraGeo(x, z) {
  const o = sitio.calibracao.origem, c = Math.cos(NORTE), s = Math.sin(NORTE), X = x + L / 2, Z = z + P / 2;
  return [o.lat + (s * X - c * Z + o.ty_m) / o.m_por_grau_lat, o.lon + (c * X + s * Z + o.tx_m) / o.m_por_grau_lon];
}

// Sol: azimute a partir do norte e elevação, em graus. Hora local UTC-3.
export function sol(mes, dia, hora, lat = LAT, lon = LON, ano = 2026) {
  const r = Math.PI / 180, dias = (Date.UTC(ano, mes - 1, dia) - Date.UTC(2000, 0, 1, 12)) / 864e5 + (hora + 3) / 24;
  const g = (357.529 + 0.98560028 * dias) * r, q = 280.459 + 0.98564736 * dias;
  const ecl = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * r, e = 23.439 * r;
  const ra = Math.atan2(Math.cos(e) * Math.sin(ecl), Math.cos(ecl)), dec = Math.asin(Math.sin(e) * Math.sin(ecl));
  const ts = ((18.697374558 + 24.06570982441908 * dias) * 15 + lon) * r, h = ts - ra, f = lat * r;
  const el = Math.asin(Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(h));
  const az = Math.atan2(-Math.sin(h), Math.tan(dec) * Math.cos(f) - Math.sin(f) * Math.cos(h));
  return { azimute: (az / r + 360) % 360, elevacao: el / r };
}
export function direcaoSol(s) { // vetor unitário na cena
  const a = s.azimute * Math.PI / 180 + NORTE, e = s.elevacao * Math.PI / 180;
  return [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)];
}
export function nascerPor(mes, dia) {
  const acha = (a, b) => { for (let i = 0; i < 30; i++) { const m = (a + b) / 2; sol(mes, dia, m).elevacao > -0.83 === (sol(mes, dia, b).elevacao > -0.83) ? b = m : a = m; } return a; };
  return [acha(3, 12.5), acha(12.5, 22)];
}

export const poligonoObra = o => {
  const c = Math.cos(o.giro), s = Math.sin(o.giro), a = o.w / 2, b = o.d / 2;
  const cantos = o.tipo === 'lago' ? Array.from({ length: 28 }, (_, i) => { const t = i / 28 * 2 * Math.PI, r = 1 + 0.07 * Math.sin(2 * t + 1) + 0.05 * Math.sin(3 * t); return [Math.cos(t) * a * r, Math.sin(t) * b * r]; }) : [[-a, -b], [a, -b], [a, b], [-a, b]];
  return cantos.map(([x, z]) => [o.x + x * c + z * s, o.z - x * s + z * c]);
};

// Troca o relevo de partida: o de hoje mais os trechos de uma proposta. Mesma conta de "chao" em gerar_dados.py.
const alturaHoje = alturaBase.slice();
export function moldarBase(trechos = []) {
  alturaBase.set(alturaHoje);
  for (const { pts, perfil, borda, teto } of trechos) { // teto(x, z): altura máxima, para o trecho nascer aos poucos de uma linha
    const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]), lim = (v, n, d, t) => limitar(Math.round((v + t / 2) / d), 0, n - 1);
    for (let j = lim(Math.min(...zs) - borda, NZ, DZ, P); j <= lim(Math.max(...zs) + borda, NZ, DZ, P); j++) for (let i = lim(Math.min(...xs) - borda, NX, DX, L); i <= lim(Math.max(...xs) + borda, NX, DX, L); i++) {
      const x = i * DX - L / 2, z = j * DZ - P / 2, t = suave(1 - (dentro(pts, x, z) ? 0 : distPoligono(pts, x, z)) / borda), k = j * NX + i;
      if (t) alturaBase[k] = alturaBase[k] * (1 - t) + Math.min(noPerfil(perfil, z), teto?.(x, z) ?? Infinity) * t;
    }
  }
}
export function noPerfil(p, z) { // perfil: [[z, y], ...] em ordem de z
  if (z <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) if (z <= p[i][0]) return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (z - p[i - 1][0]) / (p[i][0] - p[i - 1][0]);
  return p.at(-1)[1];
}

// Aplica platôs e lagos das propostas. Devolve corte e aterro em m³ por obra.
export function moldarTerreno(obras) {
  alturas.set(alturaBase);
  const contas = {};
  for (const o of obras) {
    const lago = o.tipo === 'lago';
    if (!lago && !o.plato) continue;
    const pol = poligonoObra(o), folga = lago ? 3 : 2.5, r = Math.hypot(o.w, o.d) * 0.6 + folga;
    const i0 = Math.max(0, Math.floor((o.x - r + L / 2) / DX)), i1 = Math.min(NX - 1, Math.ceil((o.x + r + L / 2) / DX));
    const j0 = Math.max(0, Math.floor((o.z - r + P / 2) / DZ)), j1 = Math.min(NZ - 1, Math.ceil((o.z + r + P / 2) / DZ));
    const cel = [];
    let soma = 0, n = 0, menor = Infinity;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = i * DX - L / 2, z = j * DZ - P / 2, k = j * NX + i, d = distPoligono(pol, x, z), den = dentro(pol, x, z);
      if (!den && d > folga) continue;
      cel.push([k, d, den]);
      if (den) { soma += alturas[k]; n++; } else if (d < 1) menor = Math.min(menor, alturas[k]);
    }
    if (!n) continue;
    if (!isFinite(menor)) menor = soma / n;
    const piso = soma / n, nivel = menor + 0.25;
    let corte = 0, aterro = 0, volume = 0, espelho = 0;
    for (const [k, d, den] of cel) {
      const h = alturas[k];
      let novo;
      if (!lago) novo = den ? piso : h + (piso - h) * suave(1 - d / folga);
      else if (den) novo = nivel + 0.3 - (o.h + 0.3) * suave(d / 2.5);
      else novo = h + (nivel + 0.35 - h) * suave(1 - Math.max(0, d - 0.8) / (folga - 0.8));
      alturas[k] = novo;
      const dv = (h - novo) * DX * DZ;
      dv > 0 ? corte += dv : aterro -= dv;
      if (lago && den && novo < nivel) { volume += (nivel - novo) * DX * DZ; espelho += DX * DZ; }
    }
    contas[o.id] = { corte, aterro, piso, nivel, volume, espelho };
  }
  return contas;
}

export function aguaNoNivel(pts, nivel) { // área e volume do espelho num nível
  const pol = afastar(pts, 0.8), xs = pol.map(p => p[0]), zs = pol.map(p => p[1]);
  let a = 0, v = 0;
  for (let j = Math.ceil((Math.min(...zs) + P / 2) / DZ); j <= (Math.max(...zs) + P / 2) / DZ; j++)
    for (let i = Math.ceil((Math.min(...xs) + L / 2) / DX); i <= (Math.max(...xs) + L / 2) / DX; i++) {
      if (i < 0 || j < 0 || i >= NX || j >= NZ) continue;
      const h = alturaBase[j * NX + i];
      if (h < nivel && dentro(pol, i * DX - L / 2, j * DZ - P / 2)) { a += DX * DZ; v += (nivel - h) * DX * DZ; }
    }
  return { area: a, volume: v };
}
export const num = (v, c = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });

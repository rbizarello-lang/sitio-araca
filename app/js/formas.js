// Portes das árvores nativas, gerados por código. Cada forma devolve { H, R, tr, folha, material, fixo }.
// H e R: altura e raio nominais em metros, que o app estica para a medida pedida. fixo: triângulos do miolo da copa.
import * as T from 'three';
const TAU = Math.PI * 2, OURO = 2.39996;
const CASCA = { cinza: [1, .98, .95], escura: [.62, .55, .5], parda: [.86, .74, .62], avermelhada: [.95, .68, .54], clara: [1.45, 1.4, 1.3], lisa: [1.3, .98, .74], esverdeada: [1.0, 1.08, .84] };

// Lóbulos da copa: [x, y, z, raio horizontal, raio vertical]
const COPAS = {
  globo({ H, R, base, n, s, ach }, r) { // arredondada
    const yc = (H + base) / 2, Ry = (H - base) / 2 - s * ach, l = [[0, yc, 0, R * .5, (H - base) * .3]];
    for (let i = 0; i < n - 1; i++) { const u = 1 - (i + .5) / (n - 1) * 1.72, c = Math.sqrt(1 - u * u), a = i * OURO + r() * .5, q = s * (.85 + r() * .3), d = (R - s) * (.88 + r() * .16); l.push([Math.cos(a) * c * d, yc + u * Ry, Math.sin(a) * c * d, q, q * ach]); }
    return l;
  },
  umbela({ H, R, base, n, s, ach, queda = .5 }, r) { // guarda-chuva: tampo largo, vazio por baixo
    return Array.from({ length: n }, (_, i) => { const d = Math.sqrt((i + .4) / n), a = i * OURO + r() * .3, q = s * (.85 + r() * .3); return [Math.cos(a) * d * (R - s), H - s * ach - (H - base - 2 * s * ach) * queda * d * d - r() * .35, Math.sin(a) * d * (R - s), q, q * ach]; });
  },
  coluna({ H, base, R, n, s, ach }, r) { // estreita e alongada
    return Array.from({ length: n }, (_, i) => { const t = i / (n - 1), k = Math.sin(Math.PI * (.2 + .68 * t)), a = i * OURO + r() * .5, q = s * (.72 + .4 * k), d = Math.max(0, R - q) * k; return [Math.cos(a) * d, base + s * ach + (H - base - 2 * s * ach) * t, Math.sin(a) * d, q, q * ach]; });
  },
  solta({ H, base, R, n, s, ach }, r) { // tufos separados, com céu entre eles
    return Array.from({ length: n }, (_, i) => { const t = (i + .5) / n, a = i * OURO + r() * .9, k = Math.sin(Math.PI * (.3 + .55 * t)), q = s * (.75 + r() * .5), d = (R - q) * k * (.75 + r() * .3); return [Math.cos(a) * d, base + s * ach + (H - base - 2 * s * ach) * t, Math.sin(a) * d, q, q * ach]; });
  },
  chorao({ H, base, R, n, s, ach }, r) { // tampo arredondado com cortinas pendentes
    const c = Math.round(n * .4), l = [];
    for (let i = 0; i < c; i++) { const d = Math.sqrt(i / c), a = i * OURO; l.push([Math.cos(a) * d * R * .6, H - s * ach - d * d * (H - base) * .16, Math.sin(a) * d * R * .6, s, s * ach]); }
    for (let i = c; i < n; i++) { const a = (i - c) / (n - c) * TAU + r() * .25, q = s * .52, v = (H - base) * (.32 + r() * .08), d = (R - q) * (.86 + r() * .14); l.push([Math.cos(a) * d, base + v + r() * (H - base) * .16, Math.sin(a) * d, q, v]); }
    return l;
  },
};

// Tubo contínuo e curvo por uma lista de pontos, com raio próprio em cada um. Não abre fresta nas dobras.
function tubo(pts, raios, cor, lados = 6, passos = (pts.length - 1) * 2) {
  const c = new T.CatmullRomCurve3(pts), pos = [], nor = [], uv = [], cores = [], ix = [], comp = c.getLength(), u = new T.Vector3(), w = new T.Vector3();
  for (let i = 0; i <= passos; i++) {
    const t = i / passos, p = c.getPoint(t), d = c.getTangent(t), k = t * (raios.length - 1), a = Math.min(raios.length - 2, k | 0), e = raios[a] + (raios[a + 1] - raios[a]) * (k - a);
    u.set(1, 0, 0).addScaledVector(d, -d.x).normalize(); w.crossVectors(u, d);
    for (let j = 0; j <= lados; j++) { const g = j / lados * TAU, x = u.x * Math.cos(g) + w.x * Math.sin(g), y = u.y * Math.cos(g) + w.y * Math.sin(g), z = u.z * Math.cos(g) + w.z * Math.sin(g); pos.push(p.x + x * e, p.y + y * e, p.z + z * e); nor.push(x, y, z); uv.push(j / lados * 2, t * comp * .6); cores.push(...cor); }
    if (i) for (let j = 0; j < lados; j++) { const b = i * (lados + 1) + j, f = b - lados - 1; ix.push(f, b, f + 1, b, b + 1, f + 1); }
  }
  const g = new T.BufferGeometry(); g.setIndex(ix);
  for (const [n, v, t] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', cores, 3]]) g.setAttribute(n, new T.Float32BufferAttribute(v, t));
  return g;
}
// Mede a árvore pronta, para que a altura e a copa pedidas no app saiam certas.
function medir(m) {
  m.folha.computeBoundingBox(); const { min: a, max: b } = m.folha.boundingBox;
  return { ...m, H: b.y, R: (b.x - a.x + b.z - a.z) / 4 };
}

// fuste: altura da primeira forquilha. e: raio do tronco. bojo: raio relativo do tronco do chão até a forquilha.
function arvore(o) {
  return (t, r) => {
    const p = { ach: .8, tam: 1, cartas: 660, casca: 'cinza', torto: .05, troncos: 1, material: 'folha', sombra: .5, miolo: .34, bojo: [1.5, 1.08, .96, .88], graveto: 2, ...o };
    const { V, galho } = t, cor = CASCA[p.casca], tr = [], lob = COPAS[p.copa](p, r), forq = [];
    for (let k = 0; k < p.troncos; k++) {
      const ang = k * TAU / p.troncos + r() * .5, ab = p.troncos > 1 ? p.R * .32 : 0, e = p.e * (p.troncos > 1 ? .8 + r() * .35 : 1), m = p.bojo.length - 1, vira = r() * TAU, amp = p.fuste * p.torto, pts = [];
      for (let i = 0; i <= m; i++) { const q = i / m, s = Math.sin(q * 4.2 + .3) * amp * q ** .4 * (i ? 1 : 0), d = ab * (.25 + .75 * q ** 1.4); pts.push(V(Math.cos(ang) * d + Math.cos(vira) * s, i ? p.fuste * q : -.3, Math.sin(ang) * d + Math.sin(vira) * s)); }
      tr.push(tubo(pts, p.bojo.map(b => b * e), cor, p.troncos > 1 ? 6 : 9)); forq.push([pts[m], e * p.bojo[m]]);
    }
    // pernadas: saem da forquilha em curva e se dividem até o meio de cada tufo
    const np = p.troncos > 1 ? p.troncos : p.pernadas ?? 4, grupos = Array.from({ length: np }, () => []);
    lob.forEach(l => { const a = (Math.atan2(l[2], l[0]) + TAU) % TAU; grupos[Math.floor(a / TAU * np) % np].push(l); });
    grupos.forEach(g => {
      if (!g.length) return;
      const c = g.reduce((s, l) => s.add(V(l[0], l[1], l[2])), V(0, 0, 0)).multiplyScalar(1 / g.length);
      const [f, e] = forq.reduce((m, q) => q[0].distanceTo(c) < m[0].distanceTo(c) ? q : m), no = f.clone().lerp(c, .6), sub = (r() - .4) * .22, meio = f.clone().lerp(no, .5);
      meio.x += (no.x - f.x) * .18 + (r() - .5) * p.R * p.torto; meio.z += (no.z - f.z) * .18 + (r() - .5) * p.R * p.torto; meio.y -= (no.y - f.y) * (.06 + sub);
      const e0 = e * (p.troncos > 1 ? .95 : .66), e1 = e * .42; tr.push(tubo([f.clone().setY(f.y - e * .6), meio, no], [e0, (e0 + e1) / 2, e1 * .78], cor, 5, 4));
      for (const l of g) {
        const w = V(l[0], l[1] + (p.copa === 'chorao' ? l[4] * .7 : 0), l[2]), q = no.clone().lerp(w, .5); q.y += (w.distanceTo(no)) * .1 * (r() - .2);
        tr.push(tubo([no, q, w], [e1 * .7, e1 * .45, Math.max(.016, e1 * .22)], cor, 3, 2));
        for (let i = 0; i < p.graveto; i++) { const a = r() * TAU; tr.push(galho(w, w.clone().add(V(Math.cos(a) * l[3] * .75, l[4] * (.25 + r() * .5), Math.sin(a) * l[3] * .75)), Math.max(.014, e1 * .16), .008, cor, 3)); }
      }
    });
    const lenha = tr.reduce((s, g) => s + g.index.count / 3, 0), cheios = p.copa === 'chorao' ? lob.slice(0, Math.round(p.n * .4)) : lob, cartas = Math.min(p.cartas, (2980 - lenha - cheios.length * 80) / 2 | 0); // teto de 3 mil triângulos
    return medir({ tr, fixo: cheios.length * 80, folha: t.miolo(t.copa(lob, cartas, p.tam, r, p.sombra), cheios, r, p.miolo), material: p.material });
  };
}

function araucaria(t, r) { // taça: tronco reto e andares de galhos que sobem na ponta
  const { V, galho } = t, tr = [], lob = [], cor = CASCA.escura;
  for (let i = 0; i < 4; i++) tr.push(galho(V(0, i ? i * 4.68 : -.3, 0), V(0, (i + 1) * 4.7, 0), .44 - i * .07, .37 - i * .07, cor, 9));
  for (const [y, c, m, sobe] of [[13.6, 3.6, 5, 1.5], [15.1, 4.3, 7, 1.7], [16.6, 4.1, 7, 1.5], [18, 3, 5, 1]]) for (let i = 0; i < m; i++) {
    const a = i / m * TAU + y * 1.7 + r() * .25, k = c * (.92 + r() * .14), meio = V(Math.cos(a) * k * .6, y + .15, Math.sin(a) * k * .6), p = V(Math.cos(a) * k, y + sobe * .7, Math.sin(a) * k);
    tr.push(galho(V(0, y, 0), meio, .1, .07, cor, 4), galho(meio, p, .07, .04, cor, 4)); lob.push([p.x, p.y + .15, p.z, 1.05, .62]);
  }
  lob.push([0, 19, 0, 1.3, .6]);
  return medir({ tr, folha: t.copa(lob, 1150, .95, r, .5), material: 'agulha' });
}
function butiaYatay(t, r) { // tronco grosso com restos de folha e copa azulada, bem arqueada
  const { V, galho } = t, tr = [], h = 6.2;
  for (let i = 0; i < 9; i++) { const y = i * h / 9; tr.push(galho(V(0, i ? y : -.2, 0), V(0, y + h / 9, 0), .23 + i * .006, .28 + i * .006, i % 2 ? [.7, .64, .57] : [.6, .54, .48], 9)); }
  return medir({ tr, folha: t.palmas(h - .05, 28, 3, r, .13, 1.5, 2.5), material: 'palma' });
}
function jeriva(t, r) { // tronco liso, claro e fino; folhas longas e desgrenhadas
  const { V, galho } = t, tr = [], h = 9.8, dx = (r() - .5) * .5;
  for (let i = 0; i < 5; i++) tr.push(galho(V(dx * (i / 5) ** 2, i ? i * h / 5 : -.2, 0), V(dx * ((i + 1) / 5) ** 2, (i + 1) * h / 5, 0), i ? .17 : .22, .17, [1.25, 1.2, 1.12], 9));
  const folha = t.palmas(h - .05, 22, 3.6, r, .2, 1.45, 2.1); folha.translate(dx, 0, 0);
  return medir({ tr, folha, material: 'palma' });
}

export const FORMAS = {
  araucaria, 'butia-yatay': butiaYatay, jeriva,
  'angico-vermelho': arvore({ copa: 'umbela', H: 18, R: 5.5, base: 9, fuste: 7.5, e: .33, n: 15, s: 1.75, ach: .62, queda: .75, casca: 'avermelhada', tam: 1.35 }),
  timbauva: arvore({ copa: 'umbela', H: 15, R: 8.5, base: 7.5, fuste: 4, e: .55, n: 19, s: 2.3, ach: .5, queda: .55, casca: 'cinza', pernadas: 6, tam: 1.7, cartas: 700, graveto: 1 }),
  canafistula: arvore({ copa: 'umbela', H: 15, R: 5.5, base: 7, fuste: 5.5, e: .33, n: 14, s: 1.8, ach: .7, queda: .8, casca: 'parda', tam: 1.4 }),
  grapia: arvore({ copa: 'umbela', H: 25, R: 3.5, base: 16.5, fuste: 13.5, e: .36, n: 12, s: 1.5, ach: .55, queda: .6, casca: 'clara', torto: .015, tam: 1.5 }),
  cedro: arvore({ copa: 'solta', H: 18, R: 5, base: 8, fuste: 7.5, e: .36, n: 12, s: 2, ach: .85, casca: 'parda', torto: .02, tam: 1.75 }),
  cabreuva: arvore({ copa: 'globo', H: 24, R: 5.5, base: 13, fuste: 12.5, e: .38, n: 13, s: 2.1, casca: 'cinza', torto: .015, tam: 1.45 }),
  'louro-pardo': arvore({ copa: 'coluna', H: 22, R: 3.5, base: 10, fuste: 10, e: .3, n: 11, s: 2, ach: .85, casca: 'cinza', torto: .012, tam: 1.35 }),
  guajuvira: arvore({ copa: 'solta', H: 15, R: 4.5, base: 4.5, fuste: 3.8, e: .32, n: 13, s: 1.65, casca: 'cinza', torto: .12, tam: 1.05 }),
  canjerana: arvore({ copa: 'globo', H: 13, R: 5, base: 4.5, fuste: 4, e: .36, n: 13, s: 1.75, casca: 'parda', torto: .07, tam: 1.7 }),
  'acoita-cavalo': arvore({ copa: 'solta', H: 12, R: 5, base: 3, fuste: 2.4, e: .36, n: 14, s: 1.7, casca: 'escura', torto: .17, tam: 1.15 }),
  figueira: arvore({ copa: 'globo', H: 15, R: 8.5, base: 3.8, fuste: 2.8, e: .85, n: 17, s: 2.6, ach: .8, casca: 'cinza', bojo: [1.7, 1.2, 1, 1.05], pernadas: 7, torto: .08, tam: 1.8, cartas: 720, miolo: .36, graveto: 0 }),
  umbu: arvore({ copa: 'globo', H: 14, R: 6.5, base: 4, fuste: 2.8, e: .8, n: 14, s: 2.3, casca: 'clara', bojo: [2.6, 1.6, 1.15, 1], pernadas: 6, torto: .06, tam: 1.6, miolo: .46, graveto: 1 }),
  'ipe-roxo': arvore({ copa: 'globo', H: 14, R: 4.5, base: 6, fuste: 5.5, e: .27, n: 13, s: 1.55, casca: 'cinza', torto: .03, tam: 1.2 }),
  'ipe-amarelo': arvore({ copa: 'solta', H: 7, R: 2.5, base: 2.6, fuste: 2.3, e: .14, n: 11, s: 1, casca: 'parda', torto: .08, tam: .85, cartas: 520 }),
  caroba: arvore({ copa: 'solta', H: 14, R: 4, base: 7, fuste: 6.5, e: .22, n: 11, s: 1.6, ach: .65, casca: 'cinza', torto: .03, tam: 1.45, cartas: 500 }),
  paineira: arvore({ copa: 'globo', H: 15, R: 6, base: 6, fuste: 5.4, e: .5, n: 14, s: 1.9, ach: .75, casca: 'esverdeada', bojo: [1.05, 1.3, 1.42, 1.25, .85, .62], torto: .015, tam: 1.4 }),
  'corticeira-do-banhado': arvore({ copa: 'solta', H: 9, R: 4, base: 2.6, fuste: 1.9, e: .34, n: 12, s: 1.4, casca: 'parda', torto: .2, tam: 1.05, cartas: 520 }),
  'corticeira-da-serra': arvore({ copa: 'globo', H: 24, R: 7, base: 11, fuste: 10, e: .55, n: 15, s: 2.4, casca: 'parda', torto: .03, tam: 1.7 }),
  'pata-de-vaca': arvore({ copa: 'solta', H: 6, R: 3, base: 1.8, fuste: 1.4, e: .13, n: 11, s: 1.15, casca: 'cinza', torto: .1, troncos: 2, tam: .95, cartas: 520 }),
  bracatinga: arvore({ copa: 'solta', H: 10, R: 2.5, base: 5, fuste: 4.8, e: .15, n: 10, s: 1.15, ach: .75, casca: 'parda', torto: .025, tam: .9 }),
  taruma: arvore({ copa: 'globo', H: 11, R: 4, base: 3.8, fuste: 3, e: .32, n: 13, s: 1.45, casca: 'cinza', torto: .12, tam: 1.1 }),
  pitangueira: arvore({ copa: 'globo', H: 7, R: 2.5, base: 1.6, fuste: 1.6, e: .1, n: 13, s: .98, casca: 'lisa', troncos: 3, torto: .08, tam: .62, cartas: 760, material: 'arbusto', miolo: .49 }),
  araca: arvore({ copa: 'globo', H: 5, R: 2, base: 1.5, fuste: 1.3, e: .09, n: 11, s: .82, casca: 'lisa', troncos: 3, torto: .12, tam: .6, cartas: 640, material: 'arbusto' }),
  jabuticabeira: arvore({ copa: 'globo', H: 9, R: 3.5, base: 1.7, fuste: 1.5, e: .15, n: 14, s: 1.35, casca: 'lisa', troncos: 4, torto: .07, tam: .8, cartas: 800, material: 'arbusto', miolo: .54, graveto: 0 }),
  guabiroba: arvore({ copa: 'globo', H: 14, R: 4, base: 4.6, fuste: 4, e: .26, n: 14, s: 1.55, casca: 'parda', torto: .06, tam: 1.05, cartas: 740, miolo: .51, graveto: 1 }),
  cerejeira: arvore({ copa: 'coluna', H: 9, R: 2.5, base: 2.6, fuste: 2.4, e: .13, n: 11, s: 1.25, casca: 'lisa', torto: .04, tam: .8, cartas: 700 }),
  uvaia: arvore({ copa: 'coluna', H: 9, R: 2.5, base: 2.2, fuste: 2, e: .13, n: 11, s: 1.2, casca: 'clara', torto: .07, tam: .7, cartas: 700, material: 'arbusto' }),
  guabiju: arvore({ copa: 'globo', H: 8, R: 3, base: 2.2, fuste: 1.9, e: .17, n: 13, s: 1.15, casca: 'lisa', torto: .07, tam: .75, cartas: 760, material: 'arbusto', miolo: .51 }),
  'sete-capotes': arvore({ copa: 'solta', H: 8, R: 3, base: 2.2, fuste: 1.8, e: .15, n: 12, s: 1.2, casca: 'parda', torto: .14, tam: .95 }),
  'goiaba-serrana': arvore({ copa: 'globo', H: 4, R: 1.75, base: .7, fuste: .7, e: .07, n: 11, s: .75, casca: 'avermelhada', troncos: 4, torto: .12, tam: .55, cartas: 640, material: 'arbusto' }),
  'inga-feijao': arvore({ copa: 'globo', H: 9, R: 4, base: 2.4, fuste: 2, e: .22, n: 14, s: 1.5, casca: 'cinza', torto: .08, tam: 1.1, cartas: 760, miolo: .52, graveto: 0 }),
  'erva-mate': arvore({ copa: 'coluna', H: 8, R: 2.5, base: 1.8, fuste: 1.7, e: .15, n: 12, s: 1.25, casca: 'clara', torto: .03, tam: .8, cartas: 780, miolo: .52, graveto: 0 }),
  'aroeira-vermelha': arvore({ copa: 'globo', H: 6, R: 2.5, base: 1.6, fuste: 1.3, e: .16, n: 12, s: 1.05, casca: 'escura', torto: .15, tam: .8, cartas: 700, miolo: .49 }),
  'aroeira-salsa': arvore({ copa: 'chorao', H: 6, R: 3, base: .9, fuste: 1.7, e: .22, n: 20, s: 1.05, ach: .7, casca: 'cinza', torto: .12, tam: .62, cartas: 1050, material: 'arbusto', miolo: .38, graveto: 0 }),
  salseiro: arvore({ copa: 'chorao', H: 12, R: 3.5, base: 2.8, fuste: 3.6, e: .27, n: 19, s: 1.35, ach: .85, casca: 'escura', torto: .08, tam: .85, cartas: 950, miolo: .27, graveto: 0 }),
  'chal-chal': arvore({ copa: 'globo', H: 8, R: 3, base: 2.3, fuste: 2, e: .16, n: 13, s: 1.15, casca: 'avermelhada', torto: .1, tam: .85, cartas: 720 }),
  'camboata-vermelho': arvore({ copa: 'globo', H: 13, R: 4.5, base: 4.8, fuste: 4.2, e: .25, n: 13, s: 1.65, casca: 'cinza', torto: .05, tam: 1.35, miolo: .48 }),
  cocao: arvore({ copa: 'globo', H: 6, R: 2.5, base: 2, fuste: 1.7, e: .14, n: 12, s: 1, casca: 'escura', torto: .15, tam: .72, cartas: 700, material: 'arbusto' }),
  timbo: arvore({ copa: 'coluna', H: 13, R: 3, base: 6, fuste: 5.8, e: .18, n: 10, s: 1.4, casca: 'cinza', torto: .02, tam: 1.15, cartas: 540 }),
  'espinheira-santa': arvore({ copa: 'globo', H: 4, R: 1.5, base: .7, fuste: .7, e: .07, n: 10, s: .68, casca: 'cinza', troncos: 3, torto: .08, tam: .5, cartas: 640, material: 'arbusto', miolo: .49 }),
  'pinheiro-bravo': arvore({ copa: 'coluna', H: 10, R: 2.5, base: 2.4, fuste: 2.3, e: .2, n: 13, s: 1.25, casca: 'parda', torto: .02, tam: .7, cartas: 900, material: 'arbusto', miolo: .52, graveto: 0 }),
};

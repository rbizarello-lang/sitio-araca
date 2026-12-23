// Som ambiente gerado na hora: vento, pássaros de dia, grilos à noite. Começa desligado.
let ctx = null, geral, vento, noite = 0, laco = null;
function montar() {
  ctx = new (window.AudioContext || window.webkitAudioContext)(); geral = ctx.createGain(); geral.gain.value = 0; geral.connect(ctx.destination);
  const b = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), d = b.getChannelData(0); let v = 0; for (let i = 0; i < d.length; i++) { v = v * .985 + (Math.random() * 2 - 1) * .06; d[i] = v; }
  const f = ctx.createBufferSource(), p = ctx.createBiquadFilter(), l = ctx.createOscillator(), lg = ctx.createGain(); f.buffer = b; f.loop = true; p.type = 'lowpass'; p.frequency.value = 520; vento = ctx.createGain(); vento.gain.value = .5; l.frequency.value = .09; lg.gain.value = .2; l.connect(lg).connect(vento.gain); f.connect(p).connect(vento).connect(geral); f.start(); l.start();
}
function pio() {
  const t0 = ctx.currentTime + .05, n = 2 + Math.random() * 5 | 0, base = 2300 + Math.random() * 2300, lado = ctx.createStereoPanner(); lado.pan.value = Math.random() * 1.6 - .8; const g = ctx.createGain(); g.gain.value = .03 + Math.random() * .05; g.connect(lado).connect(geral);
  for (let i = 0; i < n; i++) { const o = ctx.createOscillator(), e = ctx.createGain(), t = t0 + i * (.11 + Math.random() * .05); o.frequency.setValueAtTime(base * (1 + Math.random() * .2), t); o.frequency.exponentialRampToValueAtTime(base * (.75 + Math.random() * .6), t + .08); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(1, t + .015); e.gain.exponentialRampToValueAtTime(.001, t + .1); o.connect(e).connect(g); o.start(t); o.stop(t + .12); }
}
function grilo() {
  const t0 = ctx.currentTime + .05, g = ctx.createGain(), o = ctx.createOscillator(), e = ctx.createGain(); g.gain.value = .016; o.frequency.value = 4300 + Math.random() * 300; e.gain.value = 0; o.connect(e).connect(g).connect(geral);
  for (let i = 0; i < 5; i++) { const t = t0 + i * .045; e.gain.setValueAtTime(1, t); e.gain.setValueAtTime(0, t + .025); } o.start(t0); o.stop(t0 + .3);
}
export const som = {
  ligado: false,
  hora(n) { noite = n; },
  ligar(v, n = noite) { this.ligado = v; noite = n; if (v && !ctx) montar(); if (!ctx) return; ctx.resume(); geral.gain.setTargetAtTime(v ? .8 : 0, ctx.currentTime, .4); clearInterval(laco); if (v) laco = setInterval(() => { if (document.hidden) return; if (noite > .5) grilo(); else if (Math.random() < .4) pio(); }, 620); },
};

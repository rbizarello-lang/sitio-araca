// Guarda o projeto na conta de quem abre pelo claude.ai, para aparecer em outro aparelho.
// Fora de lá não há onde guardar, e o projeto fica só neste navegador.
import { projeto, copia, receber } from './projeto.js';

export const nuvem = { estado: 'local' }; // local, ligando, salvo, salvando, falhou
export async function ligarNuvem(mudou, ocupado) {
  if (!window.claude?.use) return;
  const poe = e => { nuvem.estado = e; mudou(false); };
  poe('ligando');
  const db = await window.claude.use('db').catch(() => null); if (!db) return poe('local');
  const doc = db.doc('projeto/atual'); let lido = false, relogio, enviando = false, pendente = false, guardada = null;
  async function enviar() {
    if (enviando) { pendente = true; return; }
    enviando = true; poe('salvando'); const em = projeto.em;
    try { await doc.set({ em, obras: copia() }); poe(em === projeto.em ? 'salvo' : 'salvando'); } catch { poe('falhou'); }
    enviando = false; if (pendente) { pendente = false; enviar(); }
  }
  const agendar = () => { if (!lido) return; clearTimeout(relogio); relogio = setTimeout(enviar, 900); };
  function aplicar(d) {
    if (d && d.em > projeto.em) { try { const l = JSON.parse(d.obras); if (JSON.stringify(l) !== copia()) { receber(l, d.em); mudou(true); } else projeto.em = d.em; } catch { /* registro que este app não entende */ } }
    else if (projeto.em > (d?.em || 0)) return agendar();
    poe('salvo');
  }
  projeto.avisar = agendar;
  nuvem.soltar = () => { if (guardada) { const d = guardada; guardada = null; aplicar(d.d); } }; // chega no meio de um arraste: espera soltar
  doc.onSnapshot(s => {
    if (s.metadata?.fromCache) return;
    lido = true; const d = s.exists ? s.data() : null; if (ocupado()) guardada = { d }; else aplicar(d);
  }, () => poe('falhou'));
}

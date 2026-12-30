// Lê um arquivo de referência (mapas/, kml/) nas pastas acima do app, qualquer que seja o nome da pasta do app.
import { existsSync, readFileSync } from 'node:fs';

export function referencia(caminho) {
  for (const acima of ['../../', '../../../', '../../../../']) {
    const url = new URL(acima + caminho, import.meta.url);
    if (existsSync(url)) return readFileSync(url, 'utf8');
  }
  throw new Error(`Não encontrei ${caminho} nas pastas acima da maquete. Deixe a pasta da maquete dentro da pasta do projeto do sítio.`);
}

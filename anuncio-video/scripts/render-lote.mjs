// Renderiza los 60 anuncios del lote: versión "solo efectos" con Remotion
// y versión "con música" mezclando la pista con ffmpeg.
// Uso: node scripts/render-lote.mjs [filtro-de-id]
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import * as cp from 'child_process';
import fs from 'fs';
import path from 'path';

const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const exe = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
const filtro = process.argv[2] ?? '';
const CARPETAS = {app: '1-app-muy-pronto', tienda: '2-publicidad-tienda', visita: '3-atraer-clientes'};

const src = fs.readFileSync(path.join(raiz, 'src/lote/guiones.ts'), 'utf8');
const guiones = [...src.matchAll(/id: "([^"]+)",\s*cat: "(\w+)",\s*plantilla: "\w+",\s*musica: "(\w+)"/g)].map((m) => ({id: m[1], cat: m[2], musica: m[3]}));
console.log('guiones:', guiones.length);

const media = {};
/** Volumen medio (dB) de una pista, para igualar la música entre anuncios. */
function volumenMedio(f) {
  const r = cp.spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], {encoding: 'utf8'});
  const m = /mean_volume: ([-\d.]+) dB/.exec(r.stderr);
  return m ? parseFloat(m[1]) : -18;
}

const serveUrl = await bundle({entryPoint: path.join(raiz, 'src/index.ts')});
for (const g of guiones) {
  if (filtro && !g.id.includes(filtro)) continue;
  const dir = path.join(raiz, 'out/lote60', CARPETAS[g.cat]);
  fs.mkdirSync(dir, {recursive: true});
  const solo = path.join(dir, `${g.id}-solo-efectos.mp4`);
  const conm = path.join(dir, `${g.id}-con-musica.mp4`);
  if (!fs.existsSync(solo)) {
    const composition = await selectComposition({serveUrl, id: g.id, inputProps: {id: g.id}, browserExecutable: exe});
    await renderMedia({composition, serveUrl, codec: 'h264', crf: 21, outputLocation: solo, inputProps: {id: g.id}, browserExecutable: exe, concurrency: 4});
  }
  const pista = path.join(raiz, 'public/sonidos', `${g.musica}.wav`);
  if (!(g.musica in media)) media[g.musica] = volumenMedio(pista);
  const ganancia = (-25 - media[g.musica]).toFixed(1);
  const dur = parseFloat(cp.execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', solo]).toString());
  const filtroA = `[1:a]atrim=0:${dur},volume=${ganancia}dB,afade=t=in:d=0.15,afade=t=out:st=${(dur - 1.2).toFixed(2)}:d=1.2[m];[0:a][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]`;
  cp.execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', solo, '-i', pista, '-filter_complex', filtroA, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', conm]);
  console.log('listo', g.id);
}
console.log('TERMINADO');

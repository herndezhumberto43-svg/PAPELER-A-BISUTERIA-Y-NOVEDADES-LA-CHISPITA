// Renderiza los 60 anuncios del lote: versión "solo efectos" con Remotion
// y versión "con música" mezclando la pista con ffmpeg.
// Uso: node scripts/render-lote.mjs [filtro-de-id] [--voz]
// Con --voz: versión con locución en out/lote60-voz/ (voz + efectos, y voz + música).
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import * as cp from 'child_process';
import fs from 'fs';
import path from 'path';

const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const exe = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
const voz = process.argv.includes('--voz');
const filtro = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? '';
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
  const dir = path.join(raiz, voz ? 'out/lote60-voz' : 'out/lote60', CARPETAS[g.cat]);
  fs.mkdirSync(dir, {recursive: true});
  const suf = voz ? '-con-voz' : '';
  const solo = path.join(dir, `${g.id}${suf}-solo-efectos.mp4`);
  const conm = path.join(dir, `${g.id}${suf}${voz ? '-y-musica' : '-con-musica'}.mp4`);
  const inputProps = {id: g.id, voz};
  if (!fs.existsSync(solo)) {
    const composition = await selectComposition({serveUrl, id: g.id, inputProps, browserExecutable: exe});
    await renderMedia({composition, serveUrl, codec: 'h264', crf: 21, outputLocation: solo, inputProps, browserExecutable: exe, concurrency: 4});
  }
  const pista = path.join(raiz, 'public/sonidos', `${g.musica}.wav`);
  if (!(g.musica in media)) media[g.musica] = volumenMedio(pista);
  const ganancia = (-25 - media[g.musica]).toFixed(1);
  const dur = parseFloat(cp.execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', solo]).toString());
  // Con voz: la música se repite si hace falta y baja cuando suena la voz (sidechain).
  const filtroA = voz
    ? `[0:a]asplit=2[k][x];[1:a]atrim=0:${dur},volume=${(parseFloat(ganancia) + 1).toFixed(1)}dB,afade=t=in:d=0.15,afade=t=out:st=${(dur - 1.2).toFixed(2)}:d=1.2[m0];[m0][k]sidechaincompress=threshold=0.05:ratio=5:attack=20:release=300[m];[x][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]`
    : `[1:a]atrim=0:${dur},volume=${ganancia}dB,afade=t=in:d=0.15,afade=t=out:st=${(dur - 1.2).toFixed(2)}:d=1.2[m];[0:a][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]`;
  cp.execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', solo, ...(voz ? ['-stream_loop', '-1'] : []), '-i', pista, '-filter_complex', filtroA, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', conm]);
  console.log('listo', g.id);
}
console.log('TERMINADO');

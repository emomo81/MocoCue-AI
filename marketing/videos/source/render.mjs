// node render.mjs stills t1 t2 ... | node render.mjs video out.mp4   env FILM=guide|ad AR=16x9|9x16 JOBS=n
import { chromium } from 'playwright'; import { spawn, execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync, readFile, rmSync } from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), [mode, ...args] = process.argv.slice(2), AR = process.env.AR || '16x9', F = process.env.FILM || 'guide', [W, H] = AR === '16x9' ? [1920, 1080] : [1080, 1920];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
const srv = http.createServer((r, res) => { const f = path.join(here, decodeURIComponent(r.url.split('?')[0])); if (!f.startsWith(here + path.sep)) { res.writeHead(403); return res.end(); }
  readFile(f, (e, d) => { res.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(d); }); }).listen(0, '127.0.0.1'); await new Promise(r => srv.on('listening', r));
const url = `http://127.0.0.1:${srv.address().port}/film.html?ar=${AR}&film=${F}`, browser = await chromium.launch();
const open = async () => { const p = await browser.newPage({ viewport: { width: W, height: H } }); p.on('pageerror', e => console.log('[page error]', e.message)); p.on('response', r => r.status() >= 400 && !/favicon/.test(r.url()) && console.log(r.status(), r.url()));
  await p.goto(url); await p.waitForFunction(() => window.ready !== undefined); await p.evaluate(() => window.ready); return p; };
const p0 = await open(), film = await p0.evaluate(() => window.FILM); writeFileSync(`${here}/events-${F}.json`, JSON.stringify(film, null, 1));
if (mode === 'info') console.log(film.DUR, JSON.stringify(film.SC), JSON.stringify(film.VO.map(v => [v.i, +v.start.toFixed(2)])));
if (mode === 'stills') { const d = `${here}/stills/${F}-${AR}`; rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); const ts = args[0] === 'every' ? Array.from({ length: Math.floor(film.DUR / +args[1]) + 1 }, (_, i) => i * +args[1]) : args.map(Number);
  let i = 0; for (const t of ts) { await p0.evaluate(t => window.render(t), t); await p0.screenshot({ path: `${d}/${String(i++).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 88 }); } }
if (mode === 'video') { const N = Math.round(film.DUR * film.FPS), J = +(process.env.JOBS || 4), out = args[0], parts = [];
  await Promise.all(Array.from({ length: J }, async (_, j) => { const a = Math.round(N * j / J), b = Math.round(N * (j + 1) / J), f = `${out}.p${j}.mp4`; parts[j] = f; let p = j ? await open() : p0;
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(film.FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-threads', '2', '-pix_fmt', 'yuv420p', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', f], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = a; i < b; i++) { await p.evaluate(t => window.render(t), i / film.FPS); const buf = await p.screenshot({ type: 'jpeg', quality: 96, timeout: 60000 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); }));
  writeFileSync(`${out}.txt`, parts.map(f => `file '${path.resolve(f).replaceAll('\\', '/')}'`).join('\n')); execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', `${out}.txt`, '-c', 'copy', out]); parts.forEach(f => rmSync(f)); rmSync(`${out}.txt`); console.log('frames', N, film.DUR); }
await browser.close(); srv.close();

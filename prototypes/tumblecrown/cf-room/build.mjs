// node build.mjs → tc-rooms.js (Cloudflare Worker 한 파일). 규칙 파일이 바뀌면 다시 만들어요
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const dir = fileURLToPath(new URL('.', import.meta.url));
const r = await build({ entryPoints: [dir + 'sim-entry.js'], bundle: true, format: 'iife', globalName: 'SimMod', write: false, target: 'es2022', legalComments: 'none' });
const sim = r.outputFiles[0].text;
const out = '// 자동으로 만든 파일이에요 (cf-room/build.mjs). 직접 고치지 마세요\n' + 'function makeSim() {\n' + sim + '\nreturn SimMod;\n}\n' + readFileSync(dir + 'room.js', 'utf8');
writeFileSync(process.argv[2] || dir + 'tc-rooms.js', out);
console.log('ok', out.length, 'bytes');

import path from 'node:path';
import {rmSync} from 'node:fs';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
const S = process.argv[2];
const quadros = process.argv[3].split(',').map(Number);
const serveUrl = await bundle({entryPoint: path.join(import.meta.dirname, 'index.tsx'), publicDir: path.join(S, 'pub'), outDir: path.join(S, 'bundle'), enableCaching: false});
const composition = await selectComposition({serveUrl, id: 't', inputProps: {q: 0}});
for (const q of quadros) {
	await renderStill({serveUrl, composition, inputProps: {q}, frame: q, output: path.join(S, `q${q}.jpg`), imageFormat: 'jpeg', scale: 0.3, chromiumOptions: {gl: 'angle'}, timeoutInMilliseconds: 90000});
	console.log('ok', q);
}
rmSync(path.join(S, 'bundle'), {recursive: true, force: true});

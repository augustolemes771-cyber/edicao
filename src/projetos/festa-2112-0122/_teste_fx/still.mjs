import path from 'node:path';
import {rmSync} from 'node:fs';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
const S = process.argv[2];
const dir = import.meta.dirname;
const casos = JSON.parse(process.argv[3]);
const serveUrl = await bundle({entryPoint: path.join(dir, 'index.tsx'), publicDir: path.join(S, 'pub'), outDir: path.join(S, 'bundle'), enableCaching: false});
for (const [saida, inputProps] of casos) {
	const composition = await selectComposition({serveUrl, id: 't', inputProps});
	await renderStill({serveUrl, composition, inputProps, frame: inputProps.q, output: path.join(S, saida + '.jpg'), imageFormat: 'jpeg', scale: 0.4, chromiumOptions: {gl: 'angle'}});
}
rmSync(path.join(S, 'bundle'), {recursive: true, force: true});

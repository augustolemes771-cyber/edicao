// Compila o player do painel (painel/player/entrada.tsx) com esbuild e recompila sozinho quando qualquer arquivo importado
// muda (edit.ts, peças, motor). A versão muda a cada compilação, de qualquer vídeo; doVideo(projeto) muda só quando algo
// daquele vídeo muda. A página não recarrega sozinha: mostra "versão nova" no botão Atualizar.
import {createHash} from 'node:crypto';
import {readFileSync, readdirSync, statSync} from 'node:fs';
import path from 'node:path';

export const criarPlayer = async ({raiz, estado}) => {
	const saida = path.join(estado, 'player');
	let versao = 0, erro = null, ctx = null, entradas = {}, comecou = 0;
	// Arquivos (fora node_modules) que a partir destes são importados; a lista de projetos fica de fora, senão puxaria todos.
	const alcanca = (inicio, entra) => {
		const vistos = new Set(), fila = [...inicio];
		while (fila.length) {
			const f = fila.pop();
			if (vistos.has(f) || !entradas[f] || f.includes('node_modules/') || !entra(f)) continue;
			vistos.add(f);
			for (const i of entradas[f].imports) fila.push(i.path);
		}
		return vistos;
	};
	const carimbo = (f) => { try { const s = statSync(f); return {em: s.mtimeMs, mexido: Math.max(s.mtimeMs, s.ctimeMs), texto: `${s.mtimeMs}:${s.size}`}; } catch { return {em: 0, mexido: 0, texto: '-'}; } };
	const guardado = new Map(); // projeto -> {versao, codigo, midia}
	const codigoDe = (projeto, antes) => {
		if (antes?.versao === versao) return antes.codigo;
		const pasta = `src/projetos/${projeto}/`;
		const base = alcanca(['painel/player/entrada.tsx'], (f) => !f.startsWith('src/projetos/'));
		const dele = alcanca(Object.keys(entradas).filter((f) => f.startsWith(pasta)), (f) => !/^src\/projetos\/[^/]+$/.test(f));
		const h = createHash('sha1');
		for (const f of [...new Set([...base, ...dele])].sort()) {
			const c = carimbo(path.join(raiz, f));
			// Salvo depois que a compilação começou: ainda não está no player. Conta na próxima compilação.
			h.update(c.em > comecou ? `${f}|depois\n` : `${f}|${c.texto}\n`);
		}
		try { h.update(JSON.stringify(JSON.parse(readFileSync(path.join(raiz, 'src/projetos/ajustes.json'), 'utf8'))[projeto] ?? null)); } catch {}
		return h.digest('hex').slice(0, 12);
	};
	// Gravação, recorte e imagens do vídeo. Arquivo ainda sendo escrito (mexido há menos de 15 s) espera ficar pronto.
	const midiaDe = (projeto, antes) => {
		const pasta = path.join(raiz, 'public/projetos', projeto);
		let nomes = [];
		try { nomes = readdirSync(pasta, {withFileTypes: true}).filter((d) => d.isFile()).map((d) => d.name).sort(); } catch {}
		const cs = nomes.map((n) => [n, carimbo(path.join(pasta, n))]);
		if (antes && cs.some(([, c]) => Date.now() - c.mexido < 15000)) return antes.midia;
		return createHash('sha1').update(cs.map(([n, c]) => `${n}|${c.texto}`).join('\n')).digest('hex').slice(0, 12);
	};
	try {
		const esbuild = await import('esbuild');
		ctx = await esbuild.context({
			entryPoints: [path.join(raiz, 'painel/player/entrada.tsx')],
			bundle: true,
			outfile: path.join(saida, 'player.js'),
			format: 'iife',
			platform: 'browser',
			target: 'es2020',
			jsx: 'automatic',
			loader: {'.json': 'json', '.png': 'file', '.jpg': 'file', '.svg': 'file', '.woff2': 'file', '.ttf': 'file'},
			define: {'process.env.NODE_ENV': '"production"'},
			// staticFile() tem que apontar para os arquivos públicos servidos pelo painel desde o primeiro módulo.
			banner: {js: 'window.remotion_staticBase="/public";'},
			minify: true,
			sourcemap: false,
			logLevel: 'silent',
			metafile: true,
			plugins: [{name: 'versao', setup: (b) => { let inicio = 0; b.onStart(() => { inicio = Date.now(); }); b.onEnd((r) => {
				erro = r.errors.length ? r.errors.map((e) => `${e.location?.file ?? ''}:${e.location?.line ?? ''} ${e.text}`).join('\n').slice(0, 2000) : null;
				if (!erro) { versao = Date.now(); comecou = inicio; entradas = r.metafile?.inputs ?? {}; }
			}); }}],
		});
		await ctx.rebuild().catch(() => {});
		await ctx.watch();
	} catch (e) {
		erro = `Player indisponível: ${e.message}`;
	}
	return {
		pasta: saida,
		estado: () => ({versao, erro}),
		doVideo: (projeto) => {
			if (!versao) return null;
			const antes = guardado.get(projeto);
			const agora = {versao, codigo: codigoDe(projeto, antes), midia: midiaDe(projeto, antes)};
			guardado.set(projeto, agora);
			return `${agora.codigo}-${agora.midia}`;
		},
		parar: () => ctx?.dispose().catch(() => {}),
	};
};

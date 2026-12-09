// Revisão dos ADs das criadoras (pedido do usuário de 08/12/2026): lista os vídeos de CONTAS A POSTAR(ttk)/<Criadora>/
// videos prontos/ (prontos, reeditados e reeditar), mostra o editado com o original ao lado e deixa aprovar ou reprovar.
//   Aprovar  -> move a pasta do vídeo para <Criadora>/aprovados/<nome>/ (fora de videos prontos).
//   Reprovar -> move para videos prontos/reeditar/<nome>/ com o pedido completo em "o que refazer.txt" e o editado com o
//               nome original (08/12). Pastas antigas de reeditar podem ter o pedido no nome do arquivo (jeito manual).
// Vídeo SOLTO em reeditar (09/12: o usuário move só o arquivo, renomeado com o erro, sem a pasta): é identificado pelo
// tamanho igual ao out/<p>-final.mp4 deste PC (a entrega copia byte a byte); o original vem da cópia local do projeto
// (public/projetos/<p>/bruto-orig.mov ou bruto.mov) e, ao aprovar/reprovar, o vídeo ganha a pasta <nome>/ certa.
import {copyFileSync, existsSync, readFileSync, readdirSync, renameSync, statSync, mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';

const VIDEO = /\.(mp4|mov|m4v|webm)$/i;
export const ARQ_PEDIDO = 'o que refazer.txt';
const LOCAL = '__local__'; // "arquivo" do original guardado neste PC
const IGNORAR = new Set(['desktop.ini', '.ds_store', 'thumbs.db']);
const NAO_EDITAR = ['denner'];
const norm = (s) => s.normalize('NFKD').replace(/[^\w ]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();

export const criarRevisar = ({raiz}) => {
	// O destino vem de scripts/entrega.py (fonte única do caminho do Drive).
	const destino = () => {
		const m = /^DESTINO\s*=\s*'([^']+)'/m.exec(readFileSync(path.join(raiz, 'scripts/entrega.py'), 'utf8'));
		if (!m) throw new Error('Não achei DESTINO em scripts/entrega.py');
		if (!existsSync(m[1])) throw new Error(`O Drive "CONTAS A POSTAR(ttk)" não está acessível neste PC (${m[1]}). Abra o Google Drive para computador.`);
		return m[1];
	};
	const ls = (d) => { try { return readdirSync(d).filter((n) => !IGNORAR.has(n.toLowerCase())); } catch { return []; } };
	const ehDir = (f) => { try { return statSync(f).isDirectory(); } catch { return false; } };
	const sub = (pai, nome) => ls(pai).find((n) => n.toLowerCase() === nome && ehDir(path.join(pai, n)));
	// Vídeos da pasta e de uma subpasta abaixo (originais às vezes vêm em "AD 07 - Parte I/").
	const videos = (dir) => {
		const r = [];
		for (const n of ls(dir)) {
			const f = path.join(dir, n);
			if (ehDir(f)) for (const m of ls(f)) { if (VIDEO.test(m)) r.push(path.join(n, m)); }
			else if (VIDEO.test(n)) r.push(n);
		}
		return r;
	};
	const mtime = (f) => { try { return statSync(f).mtimeMs; } catch { return 0; } };
	// Pedido de reedição: o .txt gravado pela revisão; senão, o nome do arquivo editado (jeito manual antigo).
	const pedido = (dir, editado, nome) => {
		const f = path.join(dir, ARQ_PEDIDO);
		if (existsSync(f)) { try { return readFileSync(f, 'utf8').trim(); } catch {} }
		return norm(path.parse(editado).name) !== norm(nome) ? path.parse(editado).name : '';
	};
	// Finais montados neste PC: tamanho -> projeto e nome entregue (out/conferir/entregas.jsonl).
	const finais = () => {
		const entregue = {};
		const fe = path.join(raiz, 'out/conferir/entregas.jsonl');
		if (existsSync(fe)) for (const l of readFileSync(fe, 'utf8').split('\n')) { try { const j = JSON.parse(l); if (j.projeto && j.alvo) entregue[j.projeto] = path.parse(j.alvo.replace(/\\/g, '/')).name; } catch {} }
		const porTam = new Map();
		for (const n of ls(path.join(raiz, 'out'))) {
			const m = /^(.+)-final\.mp4$/.exec(n);
			if (!m) continue;
			try { porTam.set(statSync(path.join(raiz, 'out', n)).size, {projeto: m[1], nome: entregue[m[1]] ?? null}); } catch {}
		}
		return porTam;
	};
	const originalLocal = (projeto) => {
		if (!projeto || !/^[\w.-]+$/.test(projeto)) return null;
		for (const n of ['bruto-orig.mov', 'bruto.mov']) { const f = path.join(raiz, 'public/projetos', projeto, n); if (existsSync(f)) return f; }
		return null;
	};
	const soltoItem = (base, f, criadora, porTam) => {
		let tam = 0;
		try { tam = statSync(f).size; } catch {}
		const ach = porTam.get(tam);
		const arq = path.basename(f);
		return {
			id: path.relative(base, f).split(path.sep).join('/'),
			criadora, estado: 'reeditar', solto: true,
			nome: ach?.nome ?? path.parse(arq).name,
			projeto: ach?.projeto ?? null,
			editado: arq,
			originais: originalLocal(ach?.projeto) ? [LOCAL] : [],
			nota: path.parse(arq).name,
			quando: mtime(f),
		};
	};
	// Pasta sem o original (a equipe moveu só o editado): usa a cópia guardada neste PC, achada pelo nome entregue.
	const semOrig = (origs, nome) => (origs.length || !originalLocal(projetoDoFinal(nome)) ? origs : [LOCAL]);
	const item = (base, dir, criadora, estado) => {
		const nome = path.basename(dir);
		const vs = videos(dir);
		if (!vs.length) return null;
		// Editado: o arquivo com o nome da pasta; em reeditar ele foi renomeado com o erro, então é o mais novo da raiz da pasta.
		let editado = vs.find((v) => !v.includes(path.sep) && norm(path.parse(v).name) === norm(nome));
		if (!editado) editado = vs.filter((v) => !v.includes(path.sep)).sort((a, b) => mtime(path.join(dir, b)) - mtime(path.join(dir, a)))[0];
		if (!editado) return null;
		return {
			id: path.relative(base, dir).split(path.sep).join('/'),
			criadora, estado, nome,
			editado,
			originais: semOrig(vs.filter((v) => v !== editado), nome),
			nota: estado === 'reeditar' ? pedido(dir, editado, nome) : '',
			quando: mtime(path.join(dir, editado)),
		};
	};
	const listar = () => {
		const base = destino();
		const itens = [];
		let porTam = null;
		for (const c of ls(base)) {
			const pc = path.join(base, c);
			if (!ehDir(pc) || NAO_EDITAR.some((x) => norm(c).startsWith(x))) continue;
			const criadora = c.replace(/[\s(-]*(postar|p\))?[\s)-]*$/i, '').trim() || c;
			const vp = sub(pc, 'videos prontos');
			if (!vp) continue;
			const dvp = path.join(pc, vp);
			for (const n of ls(dvp)) {
				const f = path.join(dvp, n);
				if (!ehDir(f)) continue;
				const k = n.toLowerCase();
				if (k === 'reeditar' || k === 'reeditados') {
						for (const m of ls(f)) {
							const fm = path.join(f, m);
							if (ehDir(fm)) itens.push(item(base, fm, criadora, k === 'reeditar' ? 'reeditar' : 'reeditado'));
							else if (k === 'reeditar' && VIDEO.test(m)) itens.push(soltoItem(base, fm, criadora, (porTam ??= finais())));
						}
				} else itens.push(item(base, f, criadora, 'pronto'));
			}
		}
		return itens.filter(Boolean).sort((a, b) => b.quando - a.quando);
	};
	// Caminho seguro dentro de CONTAS A POSTAR(ttk) (nada fora dele é lido ou movido).
	const resolver = (rel) => {
		const base = destino();
		const f = path.resolve(base, String(rel ?? ''));
		if (!f.startsWith(path.resolve(base) + path.sep)) throw Object.assign(new Error('Caminho inválido'), {codigo: 400});
		return {base, f};
	};
	const pastaDoVideo = (id) => {
		const {base, f} = resolver(id);
		const partes = path.relative(base, f).split(path.sep);
		// <Criadora>/videos prontos/<nome>  ou  <Criadora>/videos prontos/(reeditar|reeditados)/<nome>
		const ok = partes.length >= 3 && norm(partes[1]) === 'videos prontos' && (partes.length === 3 || (partes.length === 4 && ['reeditar', 'reeditados'].includes(partes[2].toLowerCase())));
		const sumiu = () => Object.assign(new Error('Esse vídeo não está mais lá (talvez já tenha sido movido). Atualize a lista.'), {codigo: 404});
		const solto = partes.length === 4 && partes[2].toLowerCase() === 'reeditar' && VIDEO.test(f);
		if (solto) {
			if (!existsSync(f) || ehDir(f)) throw sumiu();
			const it = soltoItem(base, f, partes[0], finais());
			return {base, f, solto: it, criadora: path.join(base, partes[0]), vp: path.join(base, partes[0], partes[1]), nome: it.nome};
		}
		if (!ok || !ehDir(f)) throw sumiu();
		return {base, f, criadora: path.join(base, partes[0]), vp: path.join(base, partes[0], partes[1]), nome: path.basename(f)};
	};
	const livre = (alvo) => {
		if (!existsSync(alvo)) return alvo;
		for (let i = 2; ; i++) if (!existsSync(`${alvo} (${i})`)) return `${alvo} (${i})`;
	};
	const mover = (de, para) => {
		mkdirSync(path.dirname(para), {recursive: true});
		renameSync(de, para);
	};
	// Solto: cria a pasta <destino>/<nome>/ com o editado como <nome>.mp4 e o original copiado deste PC (se houver).
	const empastar = (v, pai, texto) => {
		const pasta = livre(path.join(pai, v.nome));
		mkdirSync(pasta, {recursive: true});
		if (texto) writeFileSync(path.join(pasta, ARQ_PEDIDO), `${texto}\n`, 'utf8');
		const orig = originalLocal(v.solto.projeto);
		if (orig) copyFileSync(orig, path.join(pasta, nomeOriginal(v.solto.projeto) ?? `original${path.extname(orig)}`));
		renameSync(v.f, path.join(pasta, `${v.nome}${path.extname(v.f)}`));
		return pasta;
	};
	const aprovar = ({id}) => {
		const v = pastaDoVideo(id);
		if (v.solto) { const para = empastar(v, path.join(v.criadora, 'aprovados')); return {ok: true, para: path.relative(v.base, para).split(path.sep).join('/')}; }
		const para = livre(path.join(v.criadora, 'aprovados', v.nome));
		mover(v.f, para);
		return {ok: true, para: path.relative(v.base, para).split(path.sep).join('/')};
	};
	const reprovar = ({id, texto}) => {
		const t = String(texto ?? '').replace(/\r\n?/g, '\n').trim().slice(0, 20000);
		if (t.length < 3) throw Object.assign(new Error('Escreva o que precisa ser refeito.'), {codigo: 400});
		const v = pastaDoVideo(id);
		if (v.solto) {
			// O nome do arquivo solto já era um pedido: fica junto no .txt.
			const antes = norm(v.solto.nota) !== norm(v.nome) ? `Pedido anterior (nome do arquivo): ${v.solto.nota}\n\n` : '';
			const para = empastar(v, path.dirname(v.f), antes + t);
			return {ok: true, para: path.relative(v.base, para).split(path.sep).join('/')};
		}
		if (!item(v.base, v.f, '', '')) throw Object.assign(new Error('Não achei o vídeo editado nessa pasta.'), {codigo: 404});
		// Grava o pedido completo ao lado do vídeo (sem limite: não vira mais nome de arquivo) e leva a pasta para
		// reeditar/<nome>/ (se já estiver em reeditar, só troca o pedido).
		writeFileSync(path.join(v.f, ARQ_PEDIDO), `${t}\n`, 'utf8');
		const pastaRe = path.join(v.vp, sub(v.vp, 'reeditar') ?? 'reeditar');
		let para = v.f;
		if (path.resolve(path.dirname(v.f)) !== path.resolve(pastaRe)) { para = livre(path.join(pastaRe, v.nome)); mover(v.f, para); }
		return {ok: true, para: path.relative(v.base, para).split(path.sep).join('/')};
	};
	const caminhoVideo = (id, arq) => {
		const v = pastaDoVideo(id);
		if (v.solto) {
			if (arq === LOCAL) { const o = originalLocal(v.solto.projeto); if (o) return o; }
			if (arq === v.solto.editado) return v.f;
			throw Object.assign(new Error('Arquivo inválido'), {codigo: 400});
		}
		if (arq === LOCAL) { const o = originalLocal(projetoDoFinal(v.nome)); if (o) return o; }
		const f = path.resolve(v.f, String(arq ?? ''));
		if (!f.startsWith(path.resolve(v.f) + path.sep) || !VIDEO.test(f)) throw Object.assign(new Error('Arquivo inválido'), {codigo: 400});
		return f;
	};
	// ---------- Roteiro simplificado (só o que o editor tinha de fazer) ----------
	// Acha a ficha do vídeo: 1) out/conferir/entregas.jsonl liga o nome do final ao projeto; 2) senão, casa o nome do
	// arquivo original com a linha "ARQUIVO DA CRIADORA" das fichas em entrada/*/ficha-*.txt.
	const fichas = () => {
		const r = [];
		const ent = path.join(raiz, 'entrada');
		for (const d of ls(ent)) for (const n of ls(path.join(ent, d))) if (/^ficha-.+\.txt$/.test(n)) r.push(path.join(ent, d, n));
		return r.sort((a, b) => mtime(b) - mtime(a));
	};
	const projetoDoFinal = (nome) => {
		const f = path.join(raiz, 'out/conferir/entregas.jsonl');
		if (!existsSync(f)) return null;
		let achou = null;
		for (const l of readFileSync(f, 'utf8').split('\n')) {
			try { const j = JSON.parse(l); if (j.alvo && norm(path.parse(j.alvo.replace(/\\/g, '/')).name) === norm(nome)) achou = j.projeto; } catch {}
		}
		return achou;
	};
	const acharFicha = (it) => {
		const todas = fichas();
		const p = projetoDoFinal(it.nome);
		if (p) {
			const f = todas.find((x) => path.basename(x) === `ficha-${p}.txt`);
			if (f) return {f, projeto: p};
		}
		const origs = it.originais.map((o) => norm(path.basename(o)));
		const prim = norm(it.criadora).split(' ')[0];
		for (const f of todas) {
			const t = readFileSync(f, 'utf8');
			const m = /^ARQUIVO DA CRIADORA: (.+)$/m.exec(t);
			if (!m) continue;
			const arq = m[1].trim();
			if (origs.includes(norm(path.basename(arq))) && norm(arq).startsWith(prim)) return {f, projeto: (/^PROJETO: (.+)$/m.exec(t) ?? [])[1]?.trim()};
		}
		return null;
	};
	const lerFicha = (t) => {
		const campo = (k) => (new RegExp(`^${k}[^:\\n]*: (.+)$`, 'm').exec(t) ?? [])[1]?.trim() ?? '';
		const bloco = (k) => { const m = new RegExp(`^${k}[^\\n]*\\n((?:  .*\\n?|\\s*\\n)*)`, 'm').exec(t); return m ? m[1].split('\n').map((l) => l.trim()).filter(Boolean) : []; };
		const linhas = bloco('LINHAS DO AD');
		const sem = (l, k) => l.replace(new RegExp(`^${k}:\\s*`, 'i'), '').trim();
		const link = (s) => (/\((https?:[^)\s]+)\)/.exec(s) ?? /(https?:\S+)/.exec(s) ?? [])[1] ?? '';
		const headline = linhas.filter((l) => /^HEADLINE:/i.test(l)).map((l) => sem(l, 'HEADLINE'));
		const refs = linhas.filter((l) => /^REF:/i.test(l)).map((l) => ({texto: sem(l, 'REF').replace(/\]\(.*$/, '').replace(/^\[/, ''), url: link(l)}));
		const outras = linhas.filter((l) => !/^(HEADLINE|REF):/i.test(l));
		// Pedidos ao editor: itens "EDITOR:" do checklist; sem checklist, a coluna EDITOR da tabela partida em frases.
		const check = bloco('CHECKLIST').filter((l) => /^\d+\./.test(l)).map((l) => l.replace(/^\d+\.\s*/, ''));
		let editor = check.filter((l) => /EDITOR:/i.test(l)).map((l) => ({padrao: /\[padrão\]/i.test(l), texto: l.replace(/\[padrão\]\s*/i, '').replace(/^.*?EDITOR:\s*/i, '').trim()}));
		if (!editor.length) {
			const col = bloco('TABELA').filter((l) => /^EDITOR:/i.test(l)).map((l) => sem(l, 'EDITOR')).join(' ');
			editor = col.split(/EDITOR:\s*/i).slice(1).map((s) => ({padrao: false, texto: s.split(/Criadora:/i)[0].trim()})).filter((x) => x.texto);
		}
		return {
			titulo: campo('TÍTULO'),
			formato: campo('FORMATO').replace(/\s*\(.*$/, ''),
			marca: campo('MARCA').replace(/\s*\(foto.*?\)/, '').split('|')[0].replace(/^\(copy\):\s*/, '').trim(),
			headline, refs, outras, editor,
		};
	};
	// Nome do arquivo original da criadora (linha ARQUIVO DA CRIADORA da ficha do projeto).
	const nomeOriginal = (projeto) => {
		const f = projeto && fichas().find((x) => path.basename(x) === `ficha-${projeto}.txt`);
		const m = f && /^ARQUIVO DA CRIADORA: (.+)$/m.exec(readFileSync(f, 'utf8'));
		return m ? path.basename(m[1].trim()).replace(/[\\/:*?"<>|]/g, ' ') : null;
	};
	const roteiro = ({id}) => {
		const v = pastaDoVideo(id);
		if (v.solto) {
			const f = v.solto.projeto && fichas().find((x) => path.basename(x) === `ficha-${v.solto.projeto}.txt`);
			return f ? {achou: true, projeto: v.solto.projeto, ...lerFicha(readFileSync(f, 'utf8'))} : {achou: false};
		}
		const it = item(v.base, v.f, path.basename(v.criadora), '');
		if (!it) throw Object.assign(new Error('Não achei o vídeo editado nessa pasta.'), {codigo: 404});
		const achou = acharFicha(it);
		if (!achou) return {achou: false};
		return {achou: true, projeto: achou.projeto, ...lerFicha(readFileSync(achou.f, 'utf8'))};
	};
	return {listar, aprovar, reprovar, caminhoVideo, roteiro};
};

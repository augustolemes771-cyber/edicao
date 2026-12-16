// Revisão dos ADs das criadoras (pedido do usuário de 08/12/2026): lista os vídeos de CONTAS A POSTAR(ttk)/<Criadora>/
// videos prontos/ (prontos, reeditados e reeditar), mostra o editado com o original ao lado e deixa aprovar ou reprovar.
//   Aprovar  -> move a pasta do vídeo para <Criadora>/aprovados/<nome>/ (fora de videos prontos).
//   Reprovar -> move para videos prontos/reeditar/<nome>/ com o pedido completo em "o que refazer.txt" e o editado com o
//               nome original (08/12). Pastas antigas de reeditar podem ter o pedido no nome do arquivo (jeito manual).
// Postado (16/12): vídeo que saiu de "videos prontos" (está em facebook/ ou outra pasta da criadora, ou foi entregue e não está
//               mais no Drive). Só consulta: não dá para aprovar nem reprovar. "aprovados" não conta como postado.
// Pendente (16/12): gravação na origem CONTAS(FELIPE EDITAR) esperando edição, com os mesmos critérios do `lote.py listar`
//               (criadoras e pastas puladas são lidas de lá). Só consulta.
// Duplicado (16/12): gravação que ainda está na origem mas já foi editada: tamanho idêntico ao de um arquivo das pastas da criadora em
//               CONTAS A POSTAR ou ao bruto guardado neste PC de um projeto já entregue. Não conta como pendente. Só consulta.
// Saída de "videos prontos" = postado (16/12): o Drive não guarda quando um arquivo mudou de pasta, então o painel observa a cada minuto
//               (vigiarSaidas) e anota em .painel/saidas.json entre quais horários o vídeo saiu.
// Vídeo SOLTO em reeditar (09/12: o usuário move só o arquivo, renomeado com o erro, sem a pasta): é identificado pelo
// tamanho igual ao out/<p>-final.mp4 deste PC (a entrega copia byte a byte); o original vem da cópia local do projeto
// (public/projetos/<p>/bruto-orig.mov ou bruto.mov) e, ao aprovar/reprovar, o vídeo ganha a pasta <nome>/ certa.
import {closeSync, copyFileSync, openSync, readSync, existsSync, readFileSync, readdirSync, renameSync, statSync, mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';

const VIDEO = /\.(mp4|mov|m4v|webm)$/i;
export const ARQ_PEDIDO = 'o que refazer.txt';
export const ARQ_MOTIVO = 'por que aconteceu.txt'; // causa do erro, escrita por quem reedita (16/12)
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
	const motivo = (dir) => { const f = path.join(dir, ARQ_MOTIVO); try { return existsSync(f) ? readFileSync(f, 'utf8').replace(/^\uFEFF/, '').trim() : ''; } catch { return ''; } };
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
			motivo: estado === 'pronto' ? '' : motivo(dir),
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
	// ---------- Postados ----------
	const entregas = () => {
		const r = new Map(); // projeto -> último destino entregue
		const f = path.join(raiz, 'out/conferir/entregas.jsonl');
		if (existsSync(f)) for (const l of readFileSync(f, 'utf8').split('\n')) { try { const j = JSON.parse(l); if (j.projeto && j.alvo) r.set(j.projeto, j.alvo.replace(/\\/g, '/')); } catch {} }
		return r;
	};
	let cachePost = {em: 0, itens: [], arqs: new Map(), tamanhos: new Map()};
	const postados = (forcar) => {
		if (!forcar && Date.now() - cachePost.em < 25000) return cachePost;
		const base = destino();
		const ent = entregas();
		const porTam = finais();
		const porNome = new Map([...ent].map(([p, a]) => [norm(path.parse(a).name), p]));
		const itens = [], arqs = new Map();
		const tamanhos = new Map(); // tamanho -> onde está: tudo o que já foi entregue (editados e originais)
		const ondeProj = new Map(); // projeto -> onde está o final dele no Drive
		const nomes = new Set(), projetos = new Set(); // tudo o que ainda está em algum lugar do Drive
		const nomeCriadora = (c) => c.replace(/[\s(-]*(postar|p\))?[\s)-]*$/i, '').trim() || c;
		const tamanho = (f) => { try { return statSync(f).size; } catch { return -1; } };
		const marcar = (f) => {
			const ach = porTam.get(tamanho(f));
			nomes.add(norm(path.parse(f).name));
			if (ach) { projetos.add(ach.projeto); ondeProj.set(ach.projeto, path.relative(base, f).split(path.sep).join('/')); }
			return ach;
		};
		const por = (it, f, dir) => { itens.push(it); arqs.set(it.id, {f, dir, projeto: it.projeto, originais: it.originais, editado: it.editado}); };
		const andar = (dir, criadora, conta, nivel) => {
			const filhos = ls(dir);
			const vs = filhos.filter((n) => VIDEO.test(n));
			for (const n of filhos) if (VIDEO.test(n) || !n.includes('.')) { const f = path.join(dir, n); if (!ehDir(f)) tamanhos.set(tamanho(f), path.relative(base, f).split(path.sep).join('/')); }
			const local = path.relative(base, dir).split(path.sep).slice(1);
			// Pasta de UM vídeo (o editado tem o nome da pasta): os outros vídeos dela são os originais.
			const ed = vs.find((n) => norm(path.parse(n).name) === norm(path.basename(dir)));
			for (const n of ed ? [ed] : vs) {
				const f = path.join(dir, n);
				const ach = marcar(f);
				if (!conta) continue;
				const nome = path.parse(n).name;
				const projeto = ach?.projeto ?? porNome.get(norm(nome)) ?? null;
				const outros = ed ? videos(dir).filter((v) => v !== ed) : [];
				por({
					id: path.relative(base, f).split(path.sep).join('/'), criadora, estado: 'postado', nome: ach?.nome ?? nome, projeto,
					editado: n, originais: outros.length ? outros : originalLocal(projeto) ? [LOCAL] : [], nota: '',
					onde: (ed ? local.slice(0, -1) : local).join('/'), quando: mtime(f),
				}, f, dir);
			}
			if (!ed && nivel < 6) for (const n of filhos) { const f = path.join(dir, n); if (!VIDEO.test(n) && ehDir(f)) andar(f, criadora, conta, nivel + 1); }
		};
		for (const c of ls(base)) {
			const pc = path.join(base, c);
			if (!ehDir(pc) || NAO_EDITAR.some((x) => norm(c).startsWith(x)) || !sub(pc, 'videos prontos')) continue;
			for (const d of ls(pc)) {
				const f = path.join(pc, d);
				if (ehDir(f)) andar(f, nomeCriadora(c), !['videos prontos', 'aprovados'].includes(norm(d)), 1);
			}
		}
		// Entregue e não está mais em pasta nenhuma: também saiu de "videos prontos" (assiste pelo final guardado neste PC).
		for (const [p, a] of ent) {
			const nome = path.parse(a).name;
			if (projetos.has(p) || nomes.has(norm(nome))) continue;
			const partes = a.split('/');
			const i = partes.findIndex((x) => x.startsWith('CONTAS A POSTAR'));
			if (i < 0 || !/^[\w.-]+$/.test(p)) continue;
			const f = path.join(raiz, 'out', `${p}-final.mp4`);
			const tem = existsSync(f);
			nomes.add(norm(nome)); // o mesmo vídeo entregue por dois projetos aparece uma vez só
			por({
				id: `__fora__/${p}`, criadora: nomeCriadora(partes[i + 1]), estado: 'postado', nome, projeto: p,
				editado: tem ? `${p}-final.mp4` : '', originais: originalLocal(p) ? [LOCAL] : [], nota: '', onde: '', quando: tem ? mtime(f) : 0,
			}, tem ? f : null, null);
		}
		// Gravações guardadas neste PC dos projetos já entregues (a criadora pode reenviar a mesma depois de o original sair do Drive).
		for (const p of new Set([...projetos, ...ent.keys()])) {
			if (!/^[\w.-]+$/.test(p)) continue;
			for (const n of ['bruto-original.mov', 'bruto-orig.mov', 'bruto.mov']) {
				const t = tamanho(path.join(raiz, 'public/projetos', p, n));
				if (t > 0 && !tamanhos.has(t)) tamanhos.set(t, ondeProj.get(p) ?? ent.get(p)?.split('CONTAS A POSTAR(ttk)/')[1] ?? p);
			}
		}
		cachePost = {em: Date.now(), itens: itens.sort((a, b) => b.quando - a.quando), arqs, tamanhos};
		return cachePost;
	};
	// ---------- Pendentes (ainda na origem, sem edição) ----------
	let cachePend = {em: 0, itens: [], arqs: new Map()};
	const ehGravacao = (f, n) => { // igual ao eh_video do lote.py: extensão ou, sem extensão, cabeçalho MP4/MOV
		if (/\.(mp4|mov|m4v)$/i.test(n)) return true;
		if (n.includes('.')) return false;
		try {
			const h = openSync(f, 'r'), b = Buffer.alloc(8);
			try { readSync(h, b, 0, 8, 0); } finally { closeSync(h); }
			return ['ftyp', 'moov', 'mdat', 'wide'].includes(b.toString('latin1', 4, 8));
		} catch { return false; }
	};
	const pendentes = (conhecidas = []) => {
		if (Date.now() - cachePend.em < 5000) return cachePend;
		const origem = /^ORIGEM\s*=\s*'([^']+)'/m.exec(readFileSync(path.join(raiz, 'scripts/entrega.py'), 'utf8'))?.[1];
		const itens = [], arqs = new Map();
		if (!origem || !existsSync(origem)) return (cachePend = {em: Date.now(), itens, arqs});
		const lote = readFileSync(path.join(raiz, 'scripts/lote.py'), 'utf8');
		const pular = new RegExp(/^PULAR\s*=\s*re\.compile\(r'(.+)', re\.I\)/m.exec(lote)[1], 'i');
		// Projeto de cada gravação já listada num lote (dá o roteiro); a lista mais nova vale.
		const proj = new Map();
		const dirL = path.join(raiz, 'entrada');
		const listas = ls(dirL).filter((n) => n.startsWith('lote')).map((n) => path.join(dirL, n, 'lista.tsv')).filter((f) => existsSync(f)).sort((a, b) => mtime(a) - mtime(b));
		for (const f of listas) for (const l of readFileSync(f, 'utf8').split(/\r?\n/)) { const [p, rel] = l.split('\t'); if (rel) proj.set(rel, p); }
		const ent = entregas();
		const jaFeitos = postados().tamanhos;
		const reg = lerSaidas();
		for (const m of lote.matchAll(/^ {4}'([^']+)': \('[^']*', '([^']+)'/gm)) {
			const pasta = m[1];
			const criadora = conhecidas.find((c) => [norm(pasta), norm(m[2])].includes(norm(c))) ?? pasta;
			const andar = (dir, nivel) => {
				for (const n of ls(dir)) {
					const f = path.join(dir, n);
					if (ehDir(f)) { if (nivel < 8) andar(f, nivel + 1); continue; }
					const rel = path.relative(origem, f).split(path.sep).join('/');
					if (pular.test(rel) || !ehGravacao(f, n)) continue;
					const quando = mtime(f);
					if (Date.now() - quando < 120000) continue; // ainda subindo
					let feito, enviado;
					try { const st = statSync(f); feito = jaFeitos.get(st.size); enviado = st.birthtimeMs || st.mtimeMs; } catch { continue; }
					const projeto = proj.get(rel) ?? null;
					const id = `__origem__/${rel}`;
					itens.push({
						id, criadora, estado: feito ? 'duplicado' : 'pendente', nome: VIDEO.test(n) ? path.parse(n).name.trim() : n, projeto, editado: n, originais: [], quando, enviado,
						...(feito ? {postagem: postagem(feito, reg)} : {}),
						nota: feito ? `Já foi editado. O vídeo pronto está em: ${feito.split('/').slice(0, -1).join(' / ')}${/\/(facebook|postados?)$/i.test(feito.split('/').slice(0, -1).join('/')) ? ` / ${feito.split('/').pop()}` : ''}` : projeto && ent.has(projeto) ? 'Já existe uma entrega deste vídeo, mas a gravação está de novo na pasta de origem.' : '',
						onde: rel.split('/').slice(0, -1).join('/'),
					});
					arqs.set(id, {f, projeto, originais: [], editado: n, dir: null});
				}
			};
			andar(path.join(origem, pasta), 1);
		}
		return (cachePend = {em: Date.now(), itens: itens.sort((a, b) => b.quando - a.quando), arqs});
	};
	// ---------- Quando cada vídeo saiu de "videos prontos" ----------
	const arqSaidas = path.join(raiz, '.painel', 'saidas.json');
	const lerSaidas = () => { try { return JSON.parse(readFileSync(arqSaidas, 'utf8')); } catch { return {inicio: null, ultima: null, presentes: [], saidas: {}}; } };
	const vigiarSaidas = () => {
		const agora = Date.now(), vistos = new Set(), retidos = new Set();
		// Leitura estrita: se o Drive falhar em qualquer pasta, desiste da rodada (senão tudo pareceria ter saído).
		const ler = (d) => readdirSync(d, {withFileTypes: true}).filter((x) => !IGNORAR.has(x.name.toLowerCase()));
		try {
			const base = destino();
			for (const c of ler(base)) {
				if (!c.isDirectory() || NAO_EDITAR.some((x) => norm(c.name).startsWith(x))) continue;
				const chave = (n) => `${c.name}|${norm(VIDEO.test(n) ? path.parse(n).name : n)}`;
				for (const d of ler(path.join(base, c.name))) {
					const k = norm(d.name);
					if (!d.isDirectory() || !['videos prontos', 'aprovados'].includes(k)) continue;
					const dp = path.join(base, c.name, d.name);
					for (const n of ler(dp)) {
						const s = n.name.toLowerCase();
						if (k === 'videos prontos' && n.isDirectory() && (s === 'reeditar' || s === 'reeditados')) for (const m of ler(path.join(dp, n.name))) (s === 'reeditar' ? retidos : vistos).add(chave(m.name));
						else vistos.add(chave(n.name));
					}
				}
			}
		} catch { return false; }
		const r = lerSaidas();
		if (!vistos.size && !retidos.size && r.presentes.length) return false;
		r.inicio ??= agora;
		for (const k of r.presentes) if (!vistos.has(k) && !retidos.has(k)) r.saidas[k] = {de: r.ultima, ate: agora};
		for (const k of [...vistos, ...retidos]) delete r.saidas[k]; // voltou (ou foi para reeditar): não está postado
		r.presentes = [...new Set([...vistos, ...retidos])];
		r.ultima = agora;
		mkdirSync(path.dirname(arqSaidas), {recursive: true});
		writeFileSync(`${arqSaidas}.tmp`, JSON.stringify(r), 'utf8');
		renameSync(`${arqSaidas}.tmp`, arqSaidas);
		return true;
	};
	// Vídeo pronto (caminho em CONTAS A POSTAR) -> {aPostar} se ainda está lá; senão {de, ate} da saída. Sem anotação (saiu antes de o
	// painel observar): entre a entrega no Drive (criação do arquivo) e o começo da observação.
	const postagem = (rel, reg) => {
		const partes = rel.split('/');
		if (['videos prontos', 'aprovados'].includes(norm(partes[1] ?? ''))) return {aPostar: true};
		for (const n of [partes.at(-1), partes.at(-2)]) { const s = reg.saidas[`${partes[0]}|${norm(VIDEO.test(n) ? path.parse(n).name : n)}`]; if (s) return s; }
		let de = null;
		try { de = statSync(path.join(destino(), rel)).birthtimeMs; } catch {}
		return {de, ate: reg.inicio};
	};
	// Itens só de consulta (postado ou pendente).
	const acharPostado = (id) => (String(id).startsWith('__origem__/') ? pendentes().arqs.get(id) : postados().arqs.get(id));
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
		const post = acharPostado(id); // só serve o que a própria lista de postados achou
		if (post) {
			const f = arq === LOCAL ? originalLocal(post.projeto) : arq === post.editado ? post.f : post.originais.includes(arq) && post.dir ? path.join(post.dir, arq) : null;
			if (!f) throw Object.assign(new Error('Arquivo inválido'), {codigo: 400});
			return f;
		}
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
		const post = acharPostado(id);
		if (post) {
			const f = post.projeto && fichas().find((x) => path.basename(x) === `ficha-${post.projeto}.txt`);
			return f ? {achou: true, projeto: post.projeto, ...lerFicha(readFileSync(f, 'utf8'))} : {achou: false};
		}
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
	const tudo = () => {
		const a = [...listar(), ...postados().itens];
		return [...a, ...pendentes([...new Set(a.map((i) => i.criadora))]).itens];
	};
	return {vigiarSaidas, listar: tudo, aprovar, reprovar, caminhoVideo, roteiro};
};

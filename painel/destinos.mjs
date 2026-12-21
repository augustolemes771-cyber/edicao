// Destinos dos pedidos que chegam de fora do painel (Sala de Controle / Bob): para cada tema, qual conversa recebe.
// Cada vídeo (projeto) tem a sua conversa do Claude Code no terminal do painel (/api/terminal?projeto=...), que abre com
// "node scripts/contexto.mjs <projeto>" e por isso já carrega as regras e o aprendizado do tema daquele projeto.
// Então "mandar ao agente do tema" = digitar no terminal de um projeto daquele tema:
//  - projeto "novo" (edição nova): a Sala cria um projeto novo no tema (POST /api/projetos) com nomeNovo(), também no
//    tema com projetoFixo e também sem tema (aí no tema da conversa padrão). Nunca digita numa conversa que já existe;
//  - tema com projetoFixo (Vídeos criadoras -> videos-criadoras): esse, salvo continuação de outro vídeo do tema pedido pelo nome;
//  - senão o projeto pedido (se existir), ou o projeto do tema mexido por último;
//  - tema sem projeto: cria um projeto novo no tema.
// Só leitura de arquivos: usado pela rota GET /api/sala/destinos e importado direto pela Sala de Controle.
import {existsSync, readdirSync, readFileSync, statSync} from 'node:fs';
import path from 'node:path';

const NOME = /^[a-z0-9-]+$/;
const ler = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };
const mexido = (dir) => {
	let m = 0;
	try { m = statSync(dir).mtimeMs; for (const f of readdirSync(dir)) { try { m = Math.max(m, statSync(path.join(dir, f)).mtimeMs); } catch {} } } catch {}
	return m;
};
export const slugTema = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** {temas: [{id, nome, descricao, projetoFixo, projetos: [{nome, mexido}], destino}]}; projetos do mais mexido ao menos. */
export const destinosSala = (raiz) => {
	const dirTemas = path.join(raiz, 'biblioteca/temas');
	const dirProj = path.join(raiz, 'src/projetos');
	const temas = [];
	let pastas = [];
	try { pastas = readdirSync(dirTemas, {withFileTypes: true}).filter((d) => d.isDirectory()); } catch {}
	for (const d of pastas) {
		const t = ler(path.join(dirTemas, d.name, 'tema.json'));
		if (!t || !NOME.test(d.name)) continue;
		const fixo = typeof t.projetoFixo === 'string' && NOME.test(t.projetoFixo) ? t.projetoFixo : null;
		const projetos = [...new Set(Array.isArray(t.projetos) ? t.projetos : [])]
			.filter((p) => typeof p === 'string' && NOME.test(p) && p !== fixo && existsSync(path.join(dirProj, p)))
			.map((p) => ({nome: p, mexido: Math.round(mexido(path.join(dirProj, p)))}))
			.sort((a, b) => b.mexido - a.mexido);
		temas.push({id: d.name, nome: String(t.nome ?? d.name), descricao: String(t.descricao ?? ''), projetoFixo: fixo, projetos, destino: fixo ?? projetos[0]?.nome ?? null});
	}
	return {temas};
};

/** Acha o tema por id ou nome ("festa", "Festa / DJ", "vídeos criadoras"). null se não achar. */
export const acharTema = (temas, pedido) => {
	const s = slugTema(pedido);
	if (!s) return null;
	return temas.find((t) => t.id === s) ?? temas.find((t) => slugTema(t.nome) === s)
		?? temas.find((t) => slugTema(t.nome).startsWith(`${s}-`) || s.startsWith(`${t.id}-`) || s.startsWith(`${slugTema(t.nome)}-`))
		?? temas.find((t) => s.length >= 4 && (slugTema(t.nome).includes(s) || t.id.includes(s))) ?? null;
};

/** Nome de projeto novo no tema: <tema>-DDMM-HHMM (como festa-2112-0122), com -2, -3... se já existir. */
export const nomeNovo = (raiz, tema, agora = new Date()) => {
	const d2 = (n) => String(n).padStart(2, '0');
	const base = `${slugTema(tema).slice(0, 40) || 'video'}-${d2(agora.getDate())}${d2(agora.getMonth() + 1)}-${d2(agora.getHours())}${d2(agora.getMinutes())}`;
	let nome = base;
	for (let i = 2; existsSync(path.join(raiz, 'src/projetos', nome)); i++) nome = `${base}-${i}`;
	return nome;
};

/**
 * Para onde vai um pedido. tema = id ou nome do tema (vazio = padrao); projeto = nome do vídeo, "novo" ou vazio.
 * Devolve {tema, temaNome, projeto, novo, motivo} (novo = true: criar o projeto antes de mandar) ou lança Error em português.
 */
export const resolverDestino = (raiz, {tema, projeto, padrao = 'videos-criadoras'} = {}) => {
	const {temas} = destinosSala(raiz);
	const temaDe = (p) => temas.find((t) => t.projetoFixo === p || t.projetos.some((x) => x.nome === p));
	const pedidoP = slugTema(projeto);
	const pedidoT = String(tema ?? '').trim();
	if (!pedidoT) {
		// Sem tema: o projeto pedido (se existe) ou a conversa padrão (criadoras).
		if (pedidoP && pedidoP !== 'novo' && existsSync(path.join(raiz, 'src/projetos', pedidoP))) {
			const t = temaDe(pedidoP);
			return {tema: t?.id ?? '', temaNome: t?.nome ?? '', projeto: pedidoP, novo: false, motivo: 'projeto pedido'};
		}
		const t = temaDe(padrao);
		// Projeto "novo" sem tema: cria no tema da conversa padrão (criadoras), nunca digita na conversa antiga.
		if (pedidoP === 'novo' && t) return {tema: t.id, temaNome: t.nome, projeto: nomeNovo(raiz, t.id), novo: true, motivo: 'vídeo novo pedido (sem tema: tema da conversa padrão)'};
		return {tema: t?.id ?? '', temaNome: t?.nome ?? '', projeto: padrao, novo: false, motivo: 'padrão (sem tema)'};
	}
	const t = acharTema(temas, pedidoT);
	if (!t) throw new Error(`Não achei o tema "${pedidoT}" no Painel de Edição. Temas: ${temas.map((x) => x.nome).join(', ')}.`);
	const base = {tema: t.id, temaNome: t.nome};
	// Edição nova = projeto novo (e conversa nova), também no tema com projeto fixo (regra dela, 21/12/2026).
	if (pedidoP === 'novo') return {...base, projeto: nomeNovo(raiz, t.id), novo: true, motivo: 'vídeo novo pedido'};
	// Tema com projeto fixo: continuação de um vídeo pedido pelo nome vai para ele; o resto, para o fixo.
	if (t.projetoFixo && (!pedidoP || pedidoP === t.projetoFixo || !t.projetos.some((x) => x.nome === pedidoP))) return {...base, projeto: t.projetoFixo, novo: false, motivo: 'projeto fixo do tema'};
	if (pedidoP) {
		if (t.projetos.some((x) => x.nome === pedidoP)) return {...base, projeto: pedidoP, novo: false, motivo: 'projeto pedido'};
		// Nome aproximado ("festa 2112" -> festa-2112-0122).
		const parecido = t.projetos.find((x) => x.nome.startsWith(pedidoP) || x.nome.includes(pedidoP));
		if (parecido) return {...base, projeto: parecido.nome, novo: false, motivo: 'projeto pedido (nome aproximado)'};
	}
	if (t.destino) return {...base, projeto: t.destino, novo: false, motivo: pedidoP ? `não achei "${pedidoP}" no tema; usei o vídeo mexido por último` : 'vídeo do tema mexido por último'};
	return {...base, projeto: nomeNovo(raiz, t.id), novo: true, motivo: 'tema ainda sem vídeo'};
};

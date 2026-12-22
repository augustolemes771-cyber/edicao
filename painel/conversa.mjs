// Chat do painel: lê a conversa do Claude Code de um vídeo (o arquivo .jsonl que o próprio Claude Code grava em
// ~/.claude/projects/<pasta>/) e devolve em linguagem simples: falas, passos ("Montando o vídeo") e a previsão.
// Só leitura. A conversa em si continua no terminal embutido (terminal.mjs); a página só troca o jeito de mostrar.
import {closeSync, existsSync, openSync, readdirSync, readFileSync, readSync, statSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const LIMITE_ARQUIVO = 8 * 1024 * 1024; // conversa enorme: lê só o fim
const MAX_ITENS = 160;

// Comando → frase que qualquer um entende. A primeira que casar vale.
const COMANDOS = [
	[/lote\.py["']?\s+entregar/i, 'Entregando os vídeos prontos no Drive'],
	[/lote\.py["']?\s+(listar|varrer)/i, 'Procurando vídeos novos no Drive'],
	[/lote\.py["']?\s+(preparar|casar)/i, 'Preparando o lote de vídeos'],
	[/lote\.py/i, 'Organizando o lote de vídeos'],
	[/entrega\.py/i, 'Entregando no Drive'],
	[/conferir-ad|conferir\.ts|run conferir|qualidade\.ts|verificar/i, 'Conferindo se o vídeo ficou certo'],
	[/fila-transcricao|transcrever|whisper/i, 'Transcrevendo a fala do vídeo'],
	[/montar/i, 'Montando o vídeo'],
	[/remotion\s+still|previas|miniaturas/i, 'Gerando imagens de prévia'],
	[/render/i, 'Gerando o vídeo'],
	[/contexto\.mjs/i, 'Lendo as regras e preferências do vídeo'],
	[/pendencias\.mjs/i, 'Vendo as anotações que você deixou'],
	[/ffmpeg|ffprobe|energia|quadros/i, 'Analisando o vídeo'],
	[/\btsc\b/i, 'Conferindo o código da edição'],
	[/\bgit\b/i, 'Salvando as mudanças'],
	[/\bsleep\b|start-sleep|wait-process/i, 'Esperando uma etapa terminar'],
	[/\brm\s|remove-item|\bdel\s/i, 'Limpando arquivos'],
	[/get-process|tasklist|get-ciminstance|nvidia-smi/i, 'Vendo como o computador está'],
	[/\bG:|CONTAS|drive/i, 'Mexendo nas pastas do Drive'],
	[/\b(ls|dir|cat|head|tail|get-childitem|get-content|find|grep)\b/i, 'Olhando os arquivos'],
];
const FERRAMENTAS = {
	Read: 'Lendo arquivos',
	Grep: 'Procurando nos arquivos',
	Glob: 'Procurando nos arquivos',
	Agent: 'Chamou um ajudante para uma parte do trabalho',
	Task: 'Chamou um ajudante para uma parte do trabalho',
	SendMessage: 'Falando com um ajudante',
	TaskStop: 'Parando uma tarefa',
	Workflow: 'Organizando vários ajudantes',
	Skill: 'Abrindo o guia de trabalho',
	WebFetch: 'Lendo uma página da internet',
	WebSearch: 'Pesquisando na internet',
	AskUserQuestion: 'Fez uma pergunta para você',
	Monitor: 'Acompanhando uma tarefa',
	PushNotification: 'Mandou um aviso',
	TodoWrite: 'Organizando as etapas',
};
const ESCONDER = new Set(['ToolSearch', 'StructuredOutput', 'ListAgents']);

export const descreverPasso = (nome, entrada = {}) => {
	if (ESCONDER.has(nome) || /^mcp__ccd_turn__/.test(nome)) return null;
	if (nome === 'Bash' || nome === 'PowerShell') {
		const cmd = String(entrada.command ?? '');
		for (const [re, frase] of COMANDOS) if (re.test(cmd)) return frase;
		return 'Executando uma etapa';
	}
	if (nome === 'Edit' || nome === 'Write' || nome === 'NotebookEdit') {
		const f = String(entrada.file_path ?? '').replace(/\\/g, '/');
		if (/src\/projetos\//.test(f)) return 'Ajustando a edição do vídeo';
		if (/\/memory\/|CLAUDE\.md|aprendizado\.md/i.test(f)) return 'Anotando uma regra para as próximas vezes';
		return 'Ajustando arquivos';
	}
	if (FERRAMENTAS[nome]) return FERRAMENTAS[nome];
	if (/browser|chrome/i.test(nome)) return 'Usando o navegador';
	if (/^mcp__/.test(nome)) return 'Usando uma ferramenta conectada';
	return 'Trabalhando';
};

// PAINEL_CONVERSAS: só para a cópia de teste do painel ler as conversas de outra pasta.
const pastaDasConversas = (raiz) => process.env.PAINEL_CONVERSAS || path.join(os.homedir(), '.claude', 'projects', raiz.replace(/[^a-zA-Z0-9]/g, '-'));

const lerInicio = (f, n = 96 * 1024) => {
	let fd;
	try {
		fd = openSync(f, 'r');
		const b = Buffer.alloc(n);
		const lidos = readSync(fd, b, 0, n, 0);
		return b.subarray(0, lidos).toString('utf8');
	} catch {
		return '';
	} finally {
		if (fd !== undefined) closeSync(fd);
	}
};
const lerFim = (f, tam) => {
	if (tam <= LIMITE_ARQUIVO) return readFileSync(f, 'utf8');
	const fd = openSync(f, 'r');
	try {
		const b = Buffer.alloc(LIMITE_ARQUIVO);
		readSync(fd, b, 0, LIMITE_ARQUIVO, tam - LIMITE_ARQUIVO);
		const t = b.toString('utf8');
		return t.slice(t.indexOf('\n') + 1);
	} finally {
		closeSync(fd);
	}
};

// Primeira fala do usuário no começo do arquivo (outra conversa que só CITA o pedido fixo não conta).
const primeiraFala = (inicio) => {
	for (const l of inicio.split('\n')) {
		if (!l.includes('"type":"user"')) continue;
		try {
			const o = JSON.parse(l);
			if (o.isMeta || o.isSidechain) continue;
			const t = textoDe(o.message?.content).trim();
			if (t) return t;
		} catch {}
	}
	return '';
};
const textoDe = (conteudo) => {
	if (typeof conteudo === 'string') return conteudo;
	if (!Array.isArray(conteudo)) return '';
	return conteudo.filter((c) => c?.type === 'text').map((c) => c.text ?? '').join('\n');
};
const ehInterno = (t) => /^\s*<(command-|local-command|system-reminder|bash-|task-notification|user-prompt-submit-hook)/.test(t) || /^\s*Caveat:/.test(t);
const mediana = (l) => {
	if (!l.length) return null;
	const s = [...l].sort((a, b) => a - b);
	return s[Math.floor(s.length / 2)];
};

// Lote das criadoras: entrada/lote* mais recente (lista.tsv = o que falta) e out/conferir/entregas.jsonl (o que saiu).
const lerLote = (raiz) => {
	const dir = path.join(raiz, 'entrada');
	if (!existsSync(dir)) return null;
	const pastas = readdirSync(dir, {withFileTypes: true})
		.filter((d) => d.isDirectory() && /^lote./i.test(d.name))
		.map((d) => ({nome: d.name, caminho: path.join(dir, d.name), st: statSync(path.join(dir, d.name))}))
		.sort((a, b) => b.st.mtimeMs - a.st.mtimeMs);
	for (const p of pastas.slice(0, 4)) {
		const ler = (n) => (existsSync(path.join(p.caminho, n)) ? readFileSync(path.join(p.caminho, n), 'utf8').split(/\r?\n/).map((l) => l.split('\t')[0].trim()).filter((x) => /^[a-z0-9][a-z0-9-]*$/.test(x)) : null);
		const lista = ler('lista.tsv');
		const completa = ler('lista-completa.tsv');
		if (!lista && !completa) continue;
		const chave = (x, todos) => (/ad\d\d-\d$/.test(x) || todos.has(x.replace(/-\d$/, '')) ? x.replace(/-\d$/, '') : x.endsWith('b') && todos.has(x.slice(0, -1)) ? x.slice(0, -1) : x);
		const tl = new Set(lista ?? []), tc = new Set(completa ?? []);
		const pend = new Set([...(lista ?? completa)].map((x) => chave(x, lista ? tl : tc)));
		const universo = new Set([...pend, ...[...tc].map((x) => chave(x, tc))]);
		const nome = p.nome.replace(/^lote/i, '');
		const criado = p.st.birthtimeMs || p.st.ctimeMs;
		const arqE = path.join(raiz, 'out/conferir/entregas.jsonl');
		const entregas = existsSync(arqE)
			? readFileSync(arqE, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter((e) => e?.projeto)
			: [];
		const saiu = new Map();
		for (const e of entregas) {
			const em = Date.parse(e.hora);
			if (String(e.lote ?? '') === nome || (em >= criado && universo.has(e.projeto))) saiu.set(e.projeto, em);
		}
		const faltam = [...pend].filter((x) => !saiu.has(x)).length;
		const total = saiu.size + faltam;
		if (!total) return null;
		const horas = [...saiu.values()].filter(Number.isFinite).sort((a, b) => a - b);
		const intervalos = horas.slice(1).map((h, i) => h - horas[i]).filter((d) => d > 0 && d < 3 * 3600e3);
		const porVideo = intervalos.length >= 2 ? mediana(intervalos) : null;
		return {nome, entregues: saiu.size, total, faltam, porVideo, fim: porVideo && faltam ? Date.now() + porVideo * faltam : null, mexido: p.st.mtimeMs, inicio: criado};
	}
	return null;
};

export const criarConversa = ({raiz, tarefas}) => {
	const pasta = pastaDasConversas(raiz);
	const achados = new Map(); // projeto → {arquivo, em}
	const lidos = new Map(); // arquivo → {versao, dados}
	let cacheLote = {em: 0, valor: null};

	// A conversa do vídeo é a mais recente que começou com o pedido fixo do terminal.js ("Vamos editar o video <p>.").
	const acharArquivo = (projeto) => {
		const c = achados.get(projeto);
		if (c && Date.now() - c.em < 10000) return c.arquivo;
		let arquivo = null;
		if (existsSync(pasta)) {
			const marca = `Vamos editar o video ${projeto}.`;
			const lista = readdirSync(pasta)
				.filter((n) => n.endsWith('.jsonl'))
				.map((n) => {
					const f = path.join(pasta, n);
					try { return {f, m: statSync(f).mtimeMs}; } catch { return null; }
				})
				.filter(Boolean)
				.sort((a, b) => b.m - a.m)
				.slice(0, 60);
			arquivo = lista.find((x) => primeiraFala(lerInicio(x.f)).startsWith(marca))?.f ?? null;
		}
		achados.set(projeto, {arquivo, em: Date.now()});
		return arquivo;
	};

	const analisar = (texto) => {
		const itens = [];
		const duracoes = [];
		let turnoInicio = 0, turnoFim = 0, primeira = true, ultimoPasso = null, perguntaAberta = false;
		// Trabalho em segundo plano (ajudantes e comandos longos): começa no resultado "async"/"background" da ferramenta e
		// termina no <task-notification> (ou num TaskStop).
		const usos = new Map(); // id da ferramenta → frase
		const fundo = new Map(); // id da ferramenta → {texto, t, tarefa}
		const ultimoGrupo = () => (itens.at(-1)?.tipo === 'passos' ? itens.at(-1) : null);
		for (const linha of texto.split('\n')) {
			if (!linha.trim()) continue;
			let o;
			try { o = JSON.parse(linha); } catch { continue; }
			if (o.isSidechain) continue;
			const t = Date.parse(o.timestamp ?? '') || 0;
			if (linha.includes('<task-notification>')) {
				for (const m of linha.matchAll(/<tool-use-id>([^<]+)<\/tool-use-id>/g)) fundo.delete(m[1]);
				for (const m of linha.matchAll(/<task-id>([^<]+)<\/task-id>/g)) for (const [k, v] of fundo) if (v.tarefa === m[1]) fundo.delete(k);
			}
			if (o.type === 'system' && o.subtype === 'turn_duration') {
				turnoFim = t || turnoFim;
				if (o.durationMs > 0) duracoes.push(o.durationMs);
				continue;
			}
			if (o.type === 'user' && !o.isMeta) {
				const c = o.message?.content;
				if (Array.isArray(c) && c.some((x) => x?.type === 'tool_result')) {
					const r = o.toolUseResult;
					const tarefa = r && typeof r === 'object' ? (r.isAsync ? r.agentId : r.backgroundTaskId) : null;
					if (tarefa) for (const x of c) if (x?.type === 'tool_result' && usos.has(x.tool_use_id)) fundo.set(x.tool_use_id, {...usos.get(x.tool_use_id), tarefa});
					continue;
				}
				const txt = textoDe(c).trim();
				if (!txt || ehInterno(txt)) continue;
				if (/^\[Request interrupted/i.test(txt)) {
					itens.push({tipo: 'nota', texto: 'Você interrompeu o trabalho.', t});
					turnoFim = t;
					continue;
				}
				turnoInicio = t;
				perguntaAberta = false;
				if (primeira && /^Vamos editar o video /.test(txt)) { primeira = 'auto'; continue; }
				primeira = false;
				itens.push({tipo: 'eu', texto: txt, t, id: o.uuid});
				continue;
			}
			if (o.type === 'assistant') {
				for (const c of o.message?.content ?? []) {
					if (c?.type === 'text' && c.text?.trim()) {
						if (primeira === 'auto' && /^\s*pronto\.?\s*$/i.test(c.text)) { primeira = false; itens.push({tipo: 'nota', texto: 'Conversa aberta e pronta.', t}); continue; }
						primeira = false;
						const ant = itens.at(-1);
						if (ant?.tipo === 'ia' && ant.msg === o.message.id) ant.texto += `\n\n${c.text.trim()}`;
						else itens.push({tipo: 'ia', texto: c.text.trim(), t, id: o.uuid, msg: o.message.id});
					} else if (c?.type === 'tool_use') {
						perguntaAberta = c.name === 'AskUserQuestion';
						if (c.name === 'TaskStop') for (const [k, v] of fundo) if (v.tarefa === c.input?.task_id) fundo.delete(k);
						const frase = descreverPasso(c.name, c.input);
						if (!frase) continue;
						const desc = String(c.input?.description ?? '').trim();
						usos.set(c.id, {texto: (c.name === 'Agent' || c.name === 'Task') && desc ? desc : frase, t});
						ultimoPasso = {texto: frase, t};
						const g = ultimoGrupo() ?? (itens.push({tipo: 'passos', lista: [], t}), itens.at(-1));
						const ult = g.lista.at(-1);
						if (ult?.texto === frase) { ult.vezes++; ult.t = t; }
						else g.lista.push({texto: frase, t, vezes: 1});
						g.fim = t;
					}
				}
			}
		}
		const trabalhando = turnoInicio > 0 && turnoFim < turnoInicio;
		return {
			itens: itens.slice(-MAX_ITENS).map(({msg, ...x}) => x),
			turno: {trabalhando, inicio: turnoInicio || null, fim: turnoFim || null, tipico: duracoes.length >= 3 ? mediana(duracoes.slice(-30)) : null, pergunta: trabalhando && perguntaAberta},
			ultimoPasso,
			fundo: [...fundo.values()].filter((x) => Date.now() - x.t < 12 * 3600e3).map(({texto, t}) => ({texto, t})),
		};
	};

	const previsoes = (projeto, turno) => {
		const lista = [];
		if (Date.now() - cacheLote.em > 15000) {
			try { cacheLote = {em: Date.now(), valor: lerLote(raiz)}; } catch { cacheLote = {em: Date.now(), valor: null}; }
		}
		const l = cacheLote.valor;
		// Lote parado há mais de um dia não é "andamento".
		if (l && l.faltam > 0 && Date.now() - l.mexido < 24 * 3600e3) lista.push({tipo: 'lote', rotulo: `Lote ${l.nome} das criadoras`, atual: l.entregues, total: l.total, fim: l.fim, porVideo: l.porVideo, inicio: l.inicio});
		for (const t of tarefas?.listar?.() ?? []) {
			if (!['fila', 'rodando'].includes(t.estado)) continue;
			if (t.projeto && projeto && t.projeto !== projeto && lista.length > 3) continue;
			const nome = {previa: 'Prévia em vídeo', final: 'Vídeo final', transcrever: 'Transcrição', roteiro: 'Roteiro', conferir: 'Conferência', link: 'Baixando do link', pack: 'Baixando o pacote'}[t.tipo] ?? 'Tarefa';
			lista.push({tipo: 'tarefa', rotulo: `${nome}${t.projeto ? ` · ${t.projeto}` : ''}`, pct: t.pct ?? null, fim: t.estado === 'rodando' && t.eta ? Date.now() + t.eta * 1000 : null, fila: t.estado === 'fila'});
		}
		if (turno.trabalhando && turno.tipico) lista.push({tipo: 'pedido', rotulo: 'Pedido atual', inicio: turno.inicio, tipico: turno.tipico});
		return lista;
	};

	const ler = (projeto, versaoCliente) => {
		const arquivo = acharArquivo(projeto);
		if (!arquivo || !existsSync(arquivo)) return {achou: false, itens: [], turno: {trabalhando: false}, previsoes: previsoes(projeto, {})};
		const st = statSync(arquivo);
		const versao = `${path.basename(arquivo)}:${st.size}:${Math.round(st.mtimeMs)}`;
		let c = lidos.get(arquivo);
		if (!c || c.versao !== versao) {
			c = {versao, dados: analisar(lerFim(arquivo, st.size))};
			lidos.set(arquivo, c);
			if (lidos.size > 12) lidos.delete(lidos.keys().next().value);
		}
		const prev = previsoes(projeto, c.dados.turno);
		if (versaoCliente && versaoCliente === versao) return {achou: true, mesmo: true, versao, turno: c.dados.turno, ultimoPasso: c.dados.ultimoPasso, fundo: c.dados.fundo, previsoes: prev};
		return {achou: true, versao, ...c.dados, previsoes: prev};
	};

	return {ler};
};

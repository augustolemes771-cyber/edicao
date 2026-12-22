'use strict';
// Tela única do painel: Tema → Mídias → Pedir a edição (chat com o Claude; o Claude Code roda por trás, embutido).
// Depois do código (ou do marcador "sala") pode vir "&projeto=<vídeo>": a Sala pede para abrir na conversa desse vídeo.
const [T, ...extraHash] = location.hash.slice(1).split('&');
const H = {'content-type': 'application/json', 'x-painel-token': T};
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const enc = encodeURIComponent;
// Aberto dentro da Sala de Controle (holograma do escritório virtual): o proxy da Sala manda só o marcador "#sala" no
// lugar do código. Ali o painel abre direto na conversa em andamento (só acompanhar), sem tela de tema, sem roubar o
// teclado da Sala e sem abrir conversa nova sozinho.
const NA_SALA = T === 'sala';
const nomeVideoOk = (n) => (/^[a-z0-9][a-z0-9-]{0,79}$/.test(String(n ?? '')) ? String(n) : '');
const guardar = (k, v) => { try { v == null ? localStorage.removeItem(`painel:${k}`) : localStorage.setItem(`painel:${k}`, v); } catch {} };
const lembrar = (k) => { try { return localStorage.getItem(`painel:${k}`); } catch { return null; } };

const api = async (url, corpo) => {
	const r = await fetch(url, corpo === undefined ? {headers: H} : {method: 'POST', headers: H, body: JSON.stringify(corpo)});
	const j = await r.json().catch(() => ({}));
	if (!r.ok || j.erro) throw new Error(j.erro || `Erro ${r.status}`);
	return j;
};
let toastT;
const toast = (msg) => {
	const el = $('#toast');
	el.textContent = msg;
	el.classList.add('on');
	clearTimeout(toastT);
	toastT = setTimeout(() => el.classList.remove('on'), 4200);
};
const tamanho = (b) => (b >= 1e9 ? `${(b / 1e9).toFixed(1)} GB` : b >= 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);

const S = {tema: null, formato: 'vertical', projeto: null, temas: [], pedidoSala: NA_SALA ? nomeVideoOk(new URLSearchParams(extraHash.join('&')).get('projeto')) : ''};
const temaAtual = () => S.temas.find((x) => x.id === S.tema);

// ---------- Etapas ----------
let passoAtual = 1;
const irPara = (n) => {
	passoAtual = n;
	for (const i of [1, 2, 3]) $(`#p${i}`).hidden = i !== n;
	for (const li of $$('#passos li')) {
		const i = Number(li.dataset.passo);
		li.classList.toggle('atual', i === n);
		li.classList.toggle('feito', i < n);
	}
	// Tema sem mídias (Vídeos criadoras): a etapa "Mídias" some da barra de cima.
	const t = n === 1 ? temaAtual() : (S.temas.find((x) => x.projetoFixo === S.projeto) ?? temaAtual());
	$('#passos li[data-passo="2"]').hidden = !!t?.semMidias;
	scrollTo(0, 0);
	if (n !== 3) paraPlayer({cmd: 'pause'}); // saiu da tela do vídeo: não deixa o som tocando por trás
	if (n === 2) abrirMidias();
	if (n === 3) abrirPedido();
};

// ---------- 1 · Tema ----------
const desenharTemas = () => {
	const el = $('#temas');
	if (!S.temas.length) { el.innerHTML = '<div class="carregando">Nenhum tema encontrado.</div>'; return; }
	const ordem = [...S.temas].sort((a, b) => Number(b.destaque) - Number(a.destaque));
	el.innerHTML = ordem
		.map((t) => `<button type="button" class="tema${t.destaque ? ' destaque' : ''}" role="radio" data-id="${esc(t.id)}" aria-checked="${S.tema === t.id}">
			${t.destaque ? '<em>Uso diário</em>' : ''}<b>${esc(t.nome)}</b><span>${esc(t.descricao || 'Sem descrição.')}</span>
			<small>${t.regras ? `${t.regras} regra${t.regras > 1 ? 's' : ''} aprendida${t.regras > 1 ? 's' : ''}` : 'Ainda sem regras aprendidas'}</small></button>`)
		.join('');
	$('#seguir1').disabled = !S.tema;
	// Tema com projeto fixo (Vídeos criadoras): sem nome nem formato, os vídeos vêm do Drive das criadoras.
	$('#linhaForm').hidden = !!temaAtual()?.projetoFixo;
	$('#passos li[data-passo="2"]').hidden = !!temaAtual()?.semMidias;
};
$('#temas').addEventListener('click', (e) => {
	const b = e.target.closest('.tema');
	if (!b) return;
	S.tema = b.dataset.id;
	guardar('tema', S.tema);
	$('#erro1').textContent = '';
	desenharTemas();
});
$('#formato').addEventListener('click', (e) => {
	const b = e.target.closest('button');
	if (!b) return;
	S.formato = b.dataset.v;
	guardar('formato', S.formato);
	for (const x of $$('#formato button')) x.setAttribute('aria-checked', String(x === b));
});
const dataCurta = () => {
	const d = new Date();
	const z = (n) => String(n).padStart(2, '0');
	return `${z(d.getDate())}${z(d.getMonth() + 1)}-${z(d.getHours())}${z(d.getMinutes())}`;
};
$('#seguir1').onclick = async () => {
	const bt = $('#seguir1');
	bt.disabled = true;
	$('#erro1').textContent = '';
	try {
		const t = temaAtual();
		if (t?.projetoFixo) {
			// Sempre a mesma sessão: não cria um vídeo novo por dia.
			const lista = await api('/api/projetos');
			const achou = lista.find((p) => p.nome === t.projetoFixo);
			if (achou) { S.projeto = achou.nome; S.formato = achou.formato ?? 'vertical'; }
			else { const r = await api('/api/projetos', {nome: t.projetoFixo, tema: S.tema, formato: 'vertical'}); S.projeto = r.nome; S.formato = r.formato; }
		} else {
			const nome = $('#nome').value.trim() || `${S.tema}-${dataCurta()}`;
			const r = await api('/api/projetos', {nome, tema: S.tema, formato: S.formato});
			S.projeto = r.nome;
			S.formato = r.formato;
		}
		guardar('projeto', S.projeto);
		irPara(t?.semMidias ? 3 : 2);
	} catch (e) {
		$('#erro1').textContent = e.message;
	} finally {
		bt.disabled = !S.tema;
	}
};

// ---------- 2 · Mídias ----------
let envios = []; // {nome, tamanho, pct, estado: 'enviando'|'ok'|'falha', msg}
let jaNoProjeto = [];
const desenharArquivos = () => {
	const lista = [
		...envios.map((e) => ({...e})),
		...jaNoProjeto.filter((m) => !envios.some((e) => e.nome === m.nome)).map((m) => ({nome: m.nome, tamanho: m.tamanho, estado: 'no-projeto'})),
	];
	$('#listaArquivos').innerHTML = lista
		.map((f) => {
			const info = f.estado === 'enviando' ? `${f.pct}%` : f.estado === 'falha' ? esc(f.msg || 'Falhou') : f.estado === 'ok' ? `${tamanho(f.tamanho)} · enviado` : `${tamanho(f.tamanho)} · no vídeo`;
			const cls = f.estado === 'ok' || f.estado === 'no-projeto' ? 'ok' : f.estado === 'falha' ? 'falha' : '';
			return `<li><span class="nome" title="${esc(f.nome)}">${esc(f.nome)}</span><span class="info ${cls}">${info}</span>${f.estado === 'enviando' ? `<div class="barra"><i style="width:${f.pct}%"></i></div>` : ''}</li>`;
		})
		.join('');
	$('#avisoSem').hidden = lista.length > 0 || listaDrive.length > 0;
};
const atualizarMidias = async () => {
	try {
		jaNoProjeto = (await api(`/api/midias?projeto=${enc(S.projeto)}`)).midias ?? [];
	} catch {}
	desenharArquivos();
};
const abrirMidias = () => {
	$('#rotuloVideo').textContent = `Vídeo: ${S.projeto}`;
	envios = [];
	listaDrive = [];
	$('#escolha').hidden = true;
	$('#statusDrive').hidden = true;
	atualizarMidias();
	carregarDriveSalvo();
};
const carregarDriveSalvo = async () => {
	try {
		const s = await api(`/api/drive-link/estado?projeto=${enc(S.projeto)}`);
		if (s.estado === 'nenhum' || !s.lista?.length) return;
		listaDrive = s.lista;
		linkDrive = s.url;
		if (['listado', 'ok'].includes(s.estado)) { mostrarDrive({estado: 'listado', total: s.lista.length}); desenharEscolha(); desenharArquivos(); }
	} catch {}
};
let fila = Promise.resolve();
const enviar = (file) => {
	const e = {nome: file.name, tamanho: file.size, pct: 0, estado: 'enviando'};
	envios = [e, ...envios.filter((x) => x.nome !== file.name)];
	desenharArquivos();
	fila = fila.then(
		() =>
			new Promise((ok) => {
				const x = new XMLHttpRequest();
				x.open('POST', `/api/midia?projeto=${enc(S.projeto)}&tipo=midias&nome=${enc(file.name)}`);
				x.setRequestHeader('x-painel-token', T);
				x.upload.onprogress = (ev) => {
					if (ev.lengthComputable) { e.pct = Math.min(99, Math.round((ev.loaded / ev.total) * 100)); desenharArquivos(); }
				};
				x.onload = () => {
					let j = {};
					try { j = JSON.parse(x.responseText); } catch {}
					if (x.status === 200 && !j.erro) { e.estado = 'ok'; e.pct = 100; }
					else { e.estado = 'falha'; e.msg = j.erro || `Erro ${x.status}`; }
					desenharArquivos();
					ok();
				};
				x.onerror = () => { e.estado = 'falha'; e.msg = 'Falha de conexão'; desenharArquivos(); ok(); };
				x.send(file);
			}),
	);
	return fila;
};
const receber = async (arquivos) => {
	const lista = [...arquivos];
	if (!lista.length) return;
	await Promise.all(lista.map(enviar));
	atualizarMidias();
};
const soltar = $('#soltar');
soltar.onclick = () => $('#arquivos').click();
soltar.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#arquivos').click(); } };
$('#arquivos').onchange = (e) => { receber(e.target.files); e.target.value = ''; };
for (const ev of ['dragenter', 'dragover']) soltar.addEventListener(ev, (e) => { e.preventDefault(); soltar.classList.add('sobre'); });
for (const ev of ['dragleave', 'drop']) soltar.addEventListener(ev, (e) => { e.preventDefault(); soltar.classList.remove('sobre'); });
soltar.addEventListener('drop', (e) => receber(e.dataTransfer.files));
// Soltar arquivo em qualquer lugar da página não pode abrir o vídeo no navegador.
for (const ev of ['dragover', 'drop']) addEventListener(ev, (e) => { if (!e.target.closest?.('#soltar')) e.preventDefault(); });

// Link do Drive: primeiro LISTA a pasta (sem baixar nada); você marca o que quer e só então baixa.
let sondaDrive, listaDrive = [], linkDrive = '';
const mostrarDrive = (s) => {
	const box = $('#statusDrive');
	box.hidden = false;
	box.classList.toggle('erro', s.estado === 'erro');
	$('.barra i', box).style.width = `${s.estado === 'erro' ? 0 : s.pct ?? 0}%`;
	const texto =
		s.estado === 'erro' ? s.erro
		: s.estado === 'ok' ? `Pronto: ${s.total} arquivo${s.total === 1 ? '' : 's'} baixado${s.total === 1 ? '' : 's'}.${s.falhas?.length ? ` ${s.falhas.length} falharam.` : ''}`
		: s.estado === 'listado' ? `Link anexado: ${s.total} arquivo${s.total === 1 ? '' : 's'}. Nada foi baixado; a IA puxa só o que precisar quando você pedir.`
		: `${s.fase ?? 'Trabalhando'}${s.arquivo ? ` · ${s.arquivo}` : ''}`;
	$('small', box).textContent = texto;
};
const marcados = () => $$('#escolhaLista input:checked').map((i) => i.value);
const atualizarContagem = () => {
	const n = marcados().length;
	$('#baixarSel').textContent = n ? `Baixar ${n} selecionado${n > 1 ? 's' : ''}` : 'Baixar selecionados';
	$('#baixarSel').disabled = !n;
};
const desenharEscolha = () => {
	const ja = new Set(jaNoProjeto.map((m) => m.nome));
	$('#escolha').hidden = !listaDrive.length;
	$('#escolhaTitulo').textContent = `${listaDrive.length} arquivo${listaDrive.length === 1 ? '' : 's'} no link`;
	$('#escolhaLista').innerHTML = listaDrive
		.map((a) => {
			const baixado = ja.has(a.nome.split('/').pop());
			return `<li><label><input type="checkbox" value="${esc(a.id)}" ${baixado ? 'disabled' : ''}><span title="${esc(a.nome)}">${esc(a.nome)}</span>${baixado ? '<em>já baixado</em>' : ''}</label></li>`;
		})
		.join('');
	atualizarContagem();
};
const acompanharDrive = () => {
	clearInterval(sondaDrive);
	sondaDrive = setInterval(async () => {
		try {
			const s = await api(`/api/drive-link/estado?projeto=${enc(S.projeto)}`);
			if (s.estado === 'nenhum') return;
			mostrarDrive(s);
			if (s.lista?.length) { listaDrive = s.lista; if (s.estado === 'listado') linkDrive = s.url; }
			if (!['rodando', 'listando'].includes(s.estado)) {
				clearInterval(sondaDrive);
				$('#anexar').disabled = false;
				for (const b of ['#baixarSel', '#baixarTodos']) $(b).disabled = false;
				if (s.estado === 'ok') { toast('Mídias do Drive baixadas.'); await atualizarMidias(); }
				if (s.estado !== 'erro') desenharEscolha();
			}
		} catch {}
	}, 900);
};
const baixarDrive = async (ids) => {
	if (!ids.length) return;
	for (const b of ['#baixarSel', '#baixarTodos']) $(b).disabled = true;
	try {
		await api('/api/drive-link', {projeto: S.projeto, url: linkDrive, modo: 'baixar', ids});
		mostrarDrive({estado: 'rodando', fase: 'Começando', pct: 0});
		acompanharDrive();
	} catch (e) {
		for (const b of ['#baixarSel', '#baixarTodos']) $(b).disabled = false;
		mostrarDrive({estado: 'erro', erro: e.message});
	}
};
$('#anexar').onclick = async () => {
	const link = $('#linkDrive').value.trim();
	if (!link) { $('#linkDrive').focus(); return; }
	$('#anexar').disabled = true;
	$('#escolha').hidden = true;
	listaDrive = [];
	try {
		await api('/api/drive-link', {projeto: S.projeto, url: link, modo: 'listar', ia: true});
		mostrarDrive({estado: 'listando', fase: 'Lendo a pasta do Drive', pct: 0});
		acompanharDrive();
	} catch (e) {
		$('#anexar').disabled = false;
		mostrarDrive({estado: 'erro', erro: e.message});
	}
};
$('#linkDrive').onkeydown = (e) => { if (e.key === 'Enter') $('#anexar').click(); };
$('#escolhaLista').addEventListener('change', atualizarContagem);
$('#selTodos').onclick = () => { for (const i of $$('#escolhaLista input:not(:disabled)')) i.checked = true; atualizarContagem(); };
$('#selNenhum').onclick = () => { for (const i of $$('#escolhaLista input')) i.checked = false; atualizarContagem(); };
$('#baixarSel').onclick = () => baixarDrive(marcados());
$('#baixarTodos').onclick = () => baixarDrive(listaDrive.map((a) => a.id));
$('#voltar2').onclick = () => irPara(1);
$('#seguir2').onclick = () => irPara(3);

// ---------- 3 · Pedir a edição ----------
// O vídeo NUNCA recarrega sozinho enquanto há um na tela: o painel recompila o player a cada mudança em qualquer projeto,
// e recarregar a cada uma dessas interrompia quem estava assistindo. Versão nova só acende o aviso no botão Atualizar; a
// troca acontece no clique, com a versão nova carregando escondida atrás da atual (mesmo ponto, mesmo volume, tocando se
// estava tocando). Só entra sozinha quando ainda não há vídeo nenhum na tela (ex.: a edição acabou de ser criada).
// meta: dados do vídeo na tela (null = ainda nenhum). marca: versão que está na tela. proposta: outro vídeo que a conversa
// da Sala passou a editar.
const PV = {projeto: null, meta: null, quadro: 0, tocando: false, marca: null, nova: false, proposta: '', pendente: null, pedindo: false, arrastando: false, volume: 100, mudo: false};
{
	const v = Number(lembrar('volume') ?? 100);
	PV.volume = v >= 0 && v <= 100 ? v : 100;
	PV.mudo = lembrar('mudo') === '1';
}
let sondaPlayer;
const videoNaTela = () => (NA_SALA && S.videoSala) || S.projeto;
const estadoPlayer = (projeto) => api(`/api/player?projeto=${enc(projeto)}`);
const marcaDe = (p) => String(p.doVideo ?? p.versao ?? ''); // doVideo: muda só quando ESTE vídeo muda
const enderecoPlayer = (projeto, versao, quadro = 0) => `/player.html?projeto=${enc(projeto)}&v=${enc(versao ?? '')}#quadro=${quadro}`;
function paraPlayer(d, f = $('#player')) { f?.contentWindow?.postMessage({paraPlayer: true, ...d}, location.origin); }
const relogio = (s) => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

const mostrarNova = () => {
	const b = $('#plAtualizar');
	const carregando = PV.pedindo || (PV.pendente && !PV.pendente.sozinha);
	b.classList.toggle('tem-nova', PV.nova || !!PV.proposta);
	b.classList.toggle('carregando', !!carregando);
	b.disabled = !!carregando;
	$('#plAviso').textContent = carregando ? 'Carregando…' : PV.proposta ? `A conversa foi para ${PV.proposta}` : PV.nova ? 'Tem versão nova' : '';
	$('#plAviso').title = $('#plAviso').textContent;
};
const mostrarPonto = () => {
	const m = PV.meta, fps = m?.fps || 30, total = m?.quadros ?? 1;
	const barra = $('#plBarra');
	if (!PV.arrastando) barra.value = PV.quadro;
	barra.style.setProperty('--p', `${m ? (PV.quadro / Math.max(1, total - 1)) * 100 : 0}%`);
	const texto = `${relogio(PV.quadro / fps)} / ${relogio(m ? total / fps : 0)}`;
	if ($('#plTempo').textContent !== texto) { $('#plTempo').textContent = texto; barra.setAttribute('aria-valuetext', texto.replace('/', 'de')); }
};
const mostrarControles = () => {
	for (const id of ['#plBarra', '#plVoltar', '#plTocar', '#plAvancar']) $(id).disabled = !PV.meta;
	$('#plBarra').max = Math.max(1, (PV.meta?.quadros ?? 2) - 1);
	const t = $('#plTocar');
	t.classList.toggle('tocando', PV.tocando);
	t.setAttribute('aria-label', PV.tocando ? 'Pausar' : 'Tocar');
	const mudo = PV.mudo || PV.volume === 0;
	$('#plMudo').classList.toggle('mudo', mudo);
	$('#plMudo').setAttribute('aria-pressed', String(mudo));
	$('#plMudo').setAttribute('aria-label', mudo ? 'Ligar o som' : 'Tirar o som');
	$('#plVolume').value = PV.mudo ? 0 : PV.volume;
	$('#plVolume').style.setProperty('--p', `${PV.mudo ? 0 : PV.volume}%`);
	mostrarPonto();
};
const mandarSom = (f) => { paraPlayer({cmd: 'volume', volume: PV.volume / 100}, f); paraPlayer({cmd: 'mudo', mudo: PV.mudo || PV.volume === 0}, f); };

const largarPendente = () => {
	if (!PV.pendente) return;
	clearTimeout(PV.pendente.prazo);
	clearInterval(PV.pendente.espera);
	PV.pendente.f.remove();
	PV.pendente = null;
};
// Abre um vídeo do zero (entrou na tela ou trocou de vídeo).
const carregarPlayer = (projeto, p) => {
	largarPendente();
	Object.assign(PV, {projeto, meta: null, quadro: 0, tocando: false, marca: p ? marcaDe(p) : null, nova: false, proposta: ''});
	$('#player').src = enderecoPlayer(projeto, p?.versao);
	mostrarControles();
	mostrarNova();
};
// Carrega a versão nova atrás da atual e só troca quando ela está pronta para aparecer.
const prepararTroca = (p, {sozinha = false} = {}) => {
	largarPendente();
	const f = document.createElement('iframe');
	f.title = 'Prévia do vídeo';
	f.allow = 'autoplay; fullscreen';
	f.className = 'player-carregando';
	f.src = enderecoPlayer(PV.projeto, p.versao, PV.quadro);
	const pend = {f, sozinha, marca: marcaDe(p), meta: null};
	pend.prazo = setTimeout(() => {
		if (PV.pendente !== pend) return;
		largarPendente();
		// A versão nova não abriu: fica a que estava na tela. Sozinha, não insiste até a próxima mudança.
		if (sozinha) PV.marca = pend.marca; else { PV.nova = true; toast('A versão nova ainda não abriu. Deixei a que estava; tente de novo daqui a pouco.'); }
		mostrarNova();
	}, 30000);
	PV.pendente = pend;
	$('#player').after(f);
	mostrarNova();
};
const imagemPronta = (f) => {
	try { return [...f.contentDocument.querySelectorAll('video')].every((v) => v.readyState >= 2 && !v.seeking); } catch { return true; }
};
const concluirTroca = (pend) => {
	if (PV.pendente !== pend) return;
	clearTimeout(pend.prazo);
	clearInterval(pend.espera);
	PV.pendente = null;
	const tocava = PV.tocando;
	$('#player').remove();
	pend.f.id = 'player';
	pend.f.classList.remove('player-carregando');
	Object.assign(PV, {meta: pend.meta, marca: pend.marca, nova: false, tocando: false, quadro: Math.min(PV.quadro, pend.meta.quadros - 1)});
	paraPlayer({cmd: 'ir', quadro: PV.quadro});
	mandarSom();
	if (tocava) paraPlayer({cmd: 'play'});
	mostrarControles();
	mostrarNova();
};
addEventListener('message', (e) => {
	if (e.origin !== location.origin || !e.data?.dePlayer) return;
	const d = e.data, pend = PV.pendente;
	if (pend && e.source === pend.f.contentWindow) {
		if (d.tipo !== 'meta' || pend.meta) return;
		pend.meta = d;
		// Espera a imagem do ponto certo aparecer (no máximo 5 s) para a troca não piscar preto.
		const desde = Date.now();
		pend.espera = setInterval(() => { if ((Date.now() - desde > 400 && imagemPronta(pend.f)) || Date.now() - desde > 5000) concluirTroca(pend); }, 100);
		return;
	}
	if (e.source !== $('#player')?.contentWindow) return;
	if (d.tipo === 'meta') {
		PV.meta = d;
		if (pend?.sozinha) { largarPendente(); PV.nova = true; mostrarNova(); } // o vídeo da tela abriu antes: a nova fica para o clique
		mandarSom();
		mostrarControles();
	} else if (d.tipo === 'quadro') {
		if (PV.arrastando) return;
		PV.quadro = d.quadro;
		mostrarPonto();
	} else if (d.tipo === 'tocando') {
		PV.tocando = d.tocando;
		mostrarControles();
	} else if (d.tipo === 'tecla') teclaPlayer(d.key);
});
const vigiarPlayer = () => {
	clearInterval(sondaPlayer);
	sondaPlayer = setInterval(async () => {
		if (passoAtual !== 3 || !PV.projeto || PV.pendente || PV.pedindo) return;
		const projeto = PV.projeto;
		try {
			const p = await estadoPlayer(projeto);
			if (projeto !== PV.projeto || PV.pendente || !p.versao) return;
			if (PV.marca === null) PV.marca = marcaDe(p);
			if (marcaDe(p) === PV.marca) return;
			if (!PV.meta) prepararTroca(p, {sozinha: true});
			else if (!PV.nova) { PV.nova = true; mostrarNova(); }
		} catch {}
	}, 5000);
};
$('#plAtualizar').onclick = async () => {
	if (!PV.projeto || PV.pedindo || PV.pendente?.sozinha === false) return;
	const projeto = PV.projeto, proposta = PV.proposta;
	PV.pedindo = true;
	mostrarNova();
	try {
		const p = await estadoPlayer(proposta || projeto);
		if (projeto !== PV.projeto) return; // trocou de vídeo enquanto esperava
		if (proposta) {
			S.videoSala = proposta;
			mostrarTitulo();
			carregarPlayer(proposta, p);
			return;
		}
		if (p.erro) toast('A edição está no meio de uma mudança. Vou abrir a última versão que funciona.');
		prepararTroca(p);
	} catch (e) { toast(`Não consegui atualizar: ${e.message}`); } finally { PV.pedindo = false; mostrarNova(); }
};
const irParaQuadro = (q) => {
	if (!PV.meta) return;
	PV.quadro = Math.max(0, Math.min(PV.meta.quadros - 1, Math.round(q)));
	paraPlayer({cmd: 'ir', quadro: PV.quadro});
	mostrarPonto();
};
const pular = (s) => irParaQuadro(PV.quadro + s * (PV.meta?.fps || 30));
const telaCheia = () => { if (document.fullscreenElement) document.exitFullscreen(); else $('#tocador').requestFullscreen?.().catch(() => toast('Não consegui abrir em tela cheia aqui.')); };
const alternarMudo = () => {
	if (PV.volume === 0) { PV.volume = 100; PV.mudo = false; } else PV.mudo = !PV.mudo;
	guardar('volume', PV.volume);
	guardar('mudo', PV.mudo ? '1' : null);
	mandarSom();
	mostrarControles();
};
function teclaPlayer(k) {
	if (k === ' ') paraPlayer({cmd: 'alternar'});
	else if (k === 'ArrowLeft') pular(-5);
	else if (k === 'ArrowRight') pular(5);
	else if (k === 'Home') irParaQuadro(0);
	else if (k === 'm' || k === 'M') alternarMudo();
	else if (k === 'f' || k === 'F') telaCheia();
	else return false;
	return true;
}
// Teclas do vídeo só quando ela não está escrevendo nem com o foco num botão ou no terminal.
document.addEventListener('keydown', (e) => {
	if (passoAtual !== 3 || !PV.meta || e.ctrlKey || e.altKey || e.metaKey) return;
	if (e.target.closest?.('input,textarea,select,summary,a,.term-caixa,[contenteditable]') || (e.key === ' ' && e.target.closest?.('button'))) return;
	if (teclaPlayer(e.key)) e.preventDefault();
});
$('#plTocar').onclick = () => paraPlayer({cmd: 'alternar'});
$('#plVoltar').onclick = () => pular(-5);
$('#plAvancar').onclick = () => pular(5);
$('#plMudo').onclick = alternarMudo;
$('#plTela').onclick = telaCheia;
$('#plVolume').oninput = (e) => {
	PV.volume = Number(e.target.value);
	PV.mudo = false;
	guardar('volume', PV.volume);
	guardar('mudo', null);
	mandarSom();
	mostrarControles();
};
$('#plBarra').onpointerdown = () => { PV.arrastando = true; };
for (const ev of ['pointerup', 'pointercancel']) $('#plBarra').addEventListener(ev, () => { PV.arrastando = false; });
$('#plBarra').onchange = () => { PV.arrastando = false; };
$('#plBarra').oninput = (e) => irParaQuadro(Number(e.target.value));
mostrarControles();

// O Claude Code continua rodando no terminal embutido (mesma sessão, mesmo WebSocket). A página mostra a conversa como
// chat: o histórico vem de /api/conversa (lido do .jsonl do Claude Code) e, enquanto o servidor não tem essa rota
// (painel ainda não reiniciado), da própria tela do terminal. Perguntas do Claude viram botões. A tela original fica
// em "Tela técnica".
let term, fit, ws, tentativas = 0, encerrado = false, tempoReconexao;
const C = {modo: '', versao: '', dados: null, tela: null, conectado: false, tecnica: false, abertos: new Set(), sonda: null, ultimoDesenho: ''};
const estado = (cls, texto, botao) => {
	C.conectado = cls === 'on';
	C.faixa = {cls, texto};
	const b = $('#reconectar');
	b.hidden = !botao;
	if (botao) b.textContent = botao;
	desenharAgora();
	$('#enviar').disabled = !C.conectado;
};
const ajustar = () => {
	if (!term || passoAtual !== 3) return;
	try { fit.fit(); } catch {}
};
const iniciarTerminal = () => {
	term = new Terminal({
		fontFamily: 'ui-monospace,"Cascadia Code",Menlo,Consolas,monospace',
		fontSize: 14,
		lineHeight: 1.15,
		cursorBlink: true,
		scrollback: 8000,
		allowProposedApi: true,
		theme: {background: '#030405', foreground: '#eef3f3', cursor: '#12d4cd', selectionBackground: '#12d4cd55'},
	});
	fit = new FitAddon.FitAddon();
	term.loadAddon(fit);
	term.open($('#term'));
	term.onData((d) => { if (ws?.readyState === 1) ws.send(JSON.stringify({t: 'i', d})); });
	term.onResize(({cols, rows}) => { if (ws?.readyState === 1) ws.send(JSON.stringify({t: 'r', cols, rows})); });
	// Ctrl+C com texto selecionado copia (como no Windows Terminal); sem seleção, interrompe o Claude como no cmd.
	term.attachCustomKeyEventHandler((e) => {
		if (e.type === 'keydown' && e.ctrlKey && !e.shiftKey && e.key.toLowerCase() === 'c' && term.hasSelection()) {
			navigator.clipboard?.writeText(term.getSelection()).catch(() => {});
			term.clearSelection();
			return false;
		}
		return true;
	});
	new ResizeObserver(ajustar).observe($('#termCaixa'));
};
// Na Sala: só liga numa conversa que já está rodando (ligar o WebSocket abriria um Claude Code novo). Sem conversa,
// espera e confere de novo a cada 5 s; o botão "Abrir de novo" (clique dela) pode abrir uma nova.
const esperarConversa = async () => {
	clearTimeout(tempoReconexao);
	if (passoAtual !== 3 || !S.projeto) return;
	let ativo = false;
	try { ativo = (await api(`/api/terminal/estado?projeto=${enc(S.projeto)}`)).ativo; } catch {}
	if (passoAtual !== 3) return;
	if (ativo) conectar(true);
	else {
		estado('off', 'Nenhuma conversa rodando neste vídeo agora. Quando começar, aparece aqui sozinha.', 'Abrir de novo');
		tempoReconexao = setTimeout(esperarConversa, 5000);
	}
};
const conectar = (jaConferido) => {
	if (NA_SALA && jaConferido !== true && jaConferido !== 'forcar') { esperarConversa(); return; }
	clearTimeout(tempoReconexao);
	encerrado = false;
	try { ws?.close(); } catch {}
	ajustar();
	estado('', 'Conectando ao Claude…');
	ws = new WebSocket(`ws://${location.host}/api/terminal?projeto=${enc(S.projeto)}&cols=${term.cols}&rows=${term.rows}&t=${enc(T)}`);
	const meu = ws;
	meu.onopen = () => {
		tentativas = 0;
		term.reset();
		estado('on', NA_SALA ? 'Ao vivo · conversa do painel' : 'Conectado');
		C.modo = '';
		buscarConversa();
		if (!NA_SALA) (C.tecnica ? term : $('#msg')).focus();
	};
	meu.onmessage = (ev) => {
		let m;
		try { m = JSON.parse(ev.data); } catch { return; }
		if (m.t === 'o') { term.write(m.d); lerTelaDepois(); if (NA_SALA) vigiarVideoDaConversa(); }
		else if (m.t === 'x') { encerrado = true; estado('off', 'A conversa com o Claude foi encerrada.', 'Abrir de novo'); if (NA_SALA) tempoReconexao = setTimeout(esperarConversa, 5000); }
		else if (m.t === 'e') { encerrado = true; estado('off', m.msg, 'Tentar de novo'); }
	};
	meu.onclose = () => {
		if (meu !== ws || encerrado) return;
		if (NA_SALA) { estado('off', 'Conexão perdida. Reconectando…'); tempoReconexao = setTimeout(esperarConversa, 3000); return; }
		if (tentativas < 5) {
			tentativas++;
			estado('off', 'Conexão perdida. Reconectando…');
			tempoReconexao = setTimeout(conectar, 1500 * tentativas);
		} else estado('off', 'Não consegui reconectar.', 'Reconectar');
	};
};

// ---------- Leitura da tela do terminal (perguntas, se está trabalhando e, sem a rota nova, a conversa) ----------
// No máximo 3 leituras por segundo: a animação do Claude Code manda tela nova o tempo todo (adiar a cada pedaço
// faria a leitura nunca acontecer enquanto ele trabalha).
let tempoTela = null;
const lerTelaDepois = () => {
	if (tempoTela) return;
	tempoTela = setTimeout(() => { tempoTela = null; C.tela = lerTela(); desenharTudo(); }, 300);
};
const traduzOpcao = (t) =>
	t.replace(/^Yes, and don.t ask again.*$/i, 'Sim, e não perguntar de novo')
		.replace(/^Yes, allow all edits.*$/i, 'Sim, e liberar as próximas mudanças')
		.replace(/^Yes\b.*$/i, (x) => (x.length < 6 ? 'Sim' : x))
		.replace(/^No, and tell Claude what to do differently.*$/i, 'Não, e explicar o que fazer')
		.replace(/^No\b.*$/i, (x) => (x.length < 5 ? 'Não' : x))
		.replace(/^Type something(?: else)?\.?$/i, 'Escrever outra resposta')
		.replace(/^Submit answers?$/i, 'Enviar respostas')
		.replace(/^Cancel$/i, 'Cancelar')
		.replace(/^No, exit$/i, 'Não, sair')
		.replace(/^Yes, I trust this folder$/i, 'Sim, confio nesta pasta');
// Linha animada do Claude Code enquanto trabalha ("✢ Pensando… (12s · ↓ 300 tokens)").
const GIRA = /^\s*[·✢✳✶✻✽*]\s+\S[^()]*…\s*(\(.*)?$/;
const lerTela = () => {
	const b = term.buffer.active;
	const L = [];
	for (let i = 0; i < b.length; i++) L.push((b.getLine(i)?.translateToString(true) ?? '').replace(/\s+$/, ''));
	const regra = (s) => /^\s*─{12,}/.test(s);
	const primeiraRegra = L.findIndex(regra);
	const corpo = primeiraRegra >= 0 ? L.slice(0, primeiraRegra) : L;
	const baixo = primeiraRegra >= 0 ? L.slice(primeiraRegra) : [];
	const txtBaixo = baixo.join('\n');
	const r = {trabalhando: false, decorrido: '', pergunta: null, itens: [], terminou: ''};
	// Trabalhando: o rodapé oferece "esc to interrupt" ou há a linha animada "Pensando… (12s · …)".
	const anim = [...corpo].reverse().find((s) => GIRA.test(s));
	if (/esc to interrupt/i.test(txtBaixo) || anim) {
		r.trabalhando = true;
		r.decorrido = /\((\d+[hms][^·)]*)/.exec(anim ?? '')?.[1]?.trim() ?? '';
	}
	const fim = [...corpo].reverse().find((s) => /^\s*✻\s+\S+ for .+· done/i.test(s));
	if (fim) r.terminou = /done\s+([\d:]+)/i.exec(fim)?.[1] ?? '';
	// Pergunta: menu do Claude Code (com ou sem número) com "enter to select/confirm" ou "esc to cancel" no rodapé.
	// As opções ficam na coluna do "❯" (a marcada) e as explicações mais para dentro.
	const rodape = baixo.findIndex((x) => /enter to (select|confirm|submit)|esc to cancel/i.test(x));
	const marca = rodape >= 0 ? baixo.findLastIndex((x, k) => k < rodape && /^\s*❯\s+\S/.test(x)) : -1;
	if (marca >= 0) {
		const col = baixo[marca].indexOf('❯') + 2;
		const ehOpcao = (x) => x.length > col && !x.slice(0, col).replace('❯', '').trim() && x[col] !== ' ';
		const ehDetalhe = (x) => x.length > col && !x.slice(0, col + 1).trim();
		let ini = marca, fim = marca;
		while (ini - 1 > 0 && (ehOpcao(baixo[ini - 1]) || ehDetalhe(baixo[ini - 1])) && !regra(baixo[ini - 1])) ini--;
		while (fim + 1 < rodape && (ehOpcao(baixo[fim + 1]) || ehDetalhe(baixo[fim + 1]) || !baixo[fim + 1].trim())) fim++;
		while (ini < marca && !ehOpcao(baixo[ini])) ini++; // título não entra nas opções
		const opcoes = [];
		for (let k = ini; k <= fim; k++) {
			const x = baixo[k];
			if (ehOpcao(x)) opcoes.push({texto: traduzOpcao(x.slice(col).replace(/^\d+\.\s+/, '').trim()), marcada: k === marca, pos: opcoes.length});
			else if (x.trim() && opcoes.length && !opcoes.at(-1).detalhe) opcoes.at(-1).detalhe = x.trim();
		}
		const titulo = baixo.slice(0, ini).filter((x) => x.trim() && !regra(x)).map((x) => x.trim()).slice(-4).join('\n')
			.replace(/^Ask\s*·\s*/im, '').replace(/Do you want to proceed\?/i, 'Posso seguir?').replace(/Do you want to make this edit to (.+)\?/i, 'Posso mudar o arquivo $1?')
			.replace(/Trust this folder\?/i, 'Confiar nesta pasta?').replace(/Files here can run code without asking\.[^\n]*/i, 'Os arquivos daqui podem rodar comandos sem perguntar.');
		if (opcoes.length >= 2) r.pergunta = {titulo, opcoes};
	}
	// Conversa a partir da tela (só quando o servidor ainda não tem /api/conversa).
	let atual = null;
	const fecha = () => { if (atual) { atual.texto = atual.texto.replace(/\n{3,}/g, '\n\n').trim(); if (atual.texto || atual.tipo === 'passos') r.itens.push(atual); } atual = null; };
	let pulandoResultado = false, cabecalho = true;
	for (const s of corpo) {
		if (cabecalho) { if (/^\s*❯\s/.test(s) || /^\s*●\s/.test(s)) cabecalho = false; else continue; }
		let m;
		if ((m = /^\s{0,2}❯\s?(.*)$/.exec(s))) { fecha(); atual = {tipo: 'eu', texto: m[1]}; pulandoResultado = false; continue; }
		if ((m = /^\s{0,2}●\s(.*)$/.exec(s))) {
			fecha();
			pulandoResultado = false;
			const ferramenta = /^([A-Z][A-Za-z]+)\((.*)\)?/.exec(m[1]);
			if (ferramenta || / · \d+[smh]\s*$/.test(m[1]) || /^Answered Claude/i.test(m[1])) {
				const nome = ferramenta?.[1] ?? '';
				const frase = /Bash|PowerShell/.test(nome) ? 'Executando uma etapa' : /Read|Grep|Glob|Search/.test(nome) ? 'Lendo arquivos' : /Edit|Write|Update/.test(nome) ? 'Ajustando arquivos' : /Agent|Task/.test(nome) ? 'Chamou um ajudante' : /^Answered/i.test(m[1]) ? 'Você respondeu a pergunta' : 'Executando uma etapa';
				const ant = r.itens.at(-1);
				if (ant?.tipo === 'passos') { ant.lista.push({texto: frase, vezes: 1}); }
				else r.itens.push({tipo: 'passos', lista: [{texto: frase, vezes: 1}]});
				pulandoResultado = true;
				continue;
			}
			atual = {tipo: 'ia', texto: m[1]};
			continue;
		}
		if (/^\s*⎿/.test(s)) { pulandoResultado = true; continue; }
		if (GIRA.test(s) || /^\s*✻\s/.test(s)) { fecha(); continue; }
		if (/^\s{2,4}(?:Read|Ran|Searched|Edited|Wrote|Listed|Updated|Created)\s+(?:for\s+)?\d/.test(s)) {
			fecha();
			const ant = r.itens.at(-1);
			const p = {texto: 'Mexendo nos arquivos', vezes: 1};
			if (ant?.tipo === 'passos') ant.lista.push(p); else r.itens.push({tipo: 'passos', lista: [p]});
			continue;
		}
		if (pulandoResultado) { if (!s.trim()) pulandoResultado = false; continue; }
		if (atual) atual.texto += s.trim() ? (atual.texto.endsWith('\n') || !atual.texto ? '' : /^\s*([-*•]|\d+\.)\s/.test(s) ? '\n' : ' ') + s.trim() : '\n\n';
	}
	fecha();
	// O pedido fixo que abre a conversa e o "pronto" dele não interessam a ninguém.
	r.itens = r.itens.filter((x, k) => !(x.tipo === 'eu' && /^Vamos editar o video /.test(x.texto)) && !(x.tipo === 'ia' && /^pronto\.?$/i.test(x.texto) && (k === 0 || r.itens[k - 1].tipo !== 'eu' || /^Vamos editar/.test(r.itens[k - 1].texto))));
	return r;
};

// ---------- Conversa pelo servidor ----------
const buscarConversa = async () => {
	clearTimeout(C.sonda);
	if (passoAtual !== 3 || !S.projeto) return;
	const proj = S.projeto;
	try {
		const r = await fetch(`/api/conversa?projeto=${enc(proj)}&v=${enc(C.modo === 'jsonl' ? C.versao : '')}`, {headers: H});
		if (proj !== S.projeto) return;
		if (r.status === 404) C.modo = 'tela';
		else if (r.ok) {
			const j = await r.json();
			if (j.achou === false) { C.modo = 'tela'; C.dados = j; }
			else {
				C.modo = 'jsonl';
				if (j.mesmo) Object.assign(C.dados, {turno: j.turno, ultimoPasso: j.ultimoPasso, fundo: j.fundo, previsoes: j.previsoes});
				else { C.dados = j; C.versao = j.versao; }
			}
			desenharTudo();
		}
	} catch {}
	C.sonda = setTimeout(buscarConversa, C.modo === 'tela' ? 4000 : 2000);
};

// ---------- Desenho ----------
const hora = (ms) => (ms ? new Date(ms).toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'}) : '');
const duracao = (ms) => {
	const min = Math.max(1, Math.round(ms / 60000));
	if (min < 60) return `${min} min`;
	const h = Math.floor(min / 60), r = min % 60;
	return r ? `${h} h ${r} min` : `${h} h`;
};
const desde = (ms) => (ms ? (Date.now() - ms < 60000 ? 'agora mesmo' : `há ${duracao(Date.now() - ms)}`) : '');
// Markdown simples: parágrafos, listas, **negrito**, `código`, títulos viram negrito.
const md = (texto) => {
	const linha = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/^#{1,6}\s+(.*)$/, '<strong>$1</strong>');
	const out = [];
	let lista = null;
	for (const bloco of String(texto).split(/\n{2,}/)) {
		const ls = bloco.split('\n');
		if (ls.every((l) => /^\s*([-*•]|\d+[.)])\s+/.test(l) || !l.trim())) {
			const ord = /^\s*\d/.test(ls[0]);
			out.push(`<${ord ? 'ol' : 'ul'}>${ls.filter((l) => l.trim()).map((l) => `<li>${linha(l.replace(/^\s*([-*•]|\d+[.)])\s+/, ''))}</li>`).join('')}</${ord ? 'ol' : 'ul'}>`);
		} else out.push(`<p>${ls.map(linha).join('<br>')}</p>`);
	}
	void lista;
	return out.join('');
};
// Resposta longa: mostra o começo (primeiro parágrafo, até ~320 letras) e o botão "Ver tudo".
const resumo = (texto) => {
	if (texto.length <= 420) return null;
	const primeiro = texto.split(/\n{2,}/)[0];
	let curto = primeiro.length <= 360 ? primeiro : primeiro.slice(0, 340).replace(/\s+\S*$/, '') + '…';
	if (curto.length < 80 && texto.split(/\n{2,}/)[1]) curto += `\n\n${texto.split(/\n{2,}/)[1].slice(0, 260)}${texto.split(/\n{2,}/)[1].length > 260 ? '…' : ''}`;
	return curto;
};
// Marca da imagem anexada na mensagem (ver "Anexar imagem") e o endereço da miniatura.
const MARCA_ANEXO = /\s*\[Imagem anexada[^\]]*?:\s*([^\]\s]+)\]/g;
const urlDoAnexo = (caminho) => {
	const t = `?t=${enc(T)}`;
	let m = /\/\.painel\/anexos\/([a-z0-9-]+)\/([\w-]+\.(?:png|jpg|webp|gif))$/.exec(caminho);
	if (m) return `/anexo/${m[1]}/${m[2]}${t}`;
	m = /(?:^|\/)public\/projetos\/([a-z0-9-]+)\/referencias\/([^/]+)$/.exec(caminho);
	return m ? `/midia/${m[1]}/referencias/${enc(m[2])}${t}` : '';
};
const AV = '<span class="av" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg></span>';
const desenharItem = (it, i, ultimo) => {
	const chave = `${it.tipo}:${it.t ?? i}`;
	if (it.tipo === 'eu') {
		// Imagens anexadas: a marca com o caminho vira miniatura (o "[Image #1]" é quando o Claude Code anexou sozinho).
		const caminhos = [...it.texto.matchAll(MARCA_ANEXO)].map((m) => m[1]);
		const soltas = (it.texto.match(/\[Image #\d+\]/g) ?? []).length;
		const texto = it.texto.replace(MARCA_ANEXO, '').replace(/\s*\[Image #\d+\]/g, '').trim();
		const fotos = caminhos.length || soltas ? `<div class="fotos">${caminhos.map((c) => { const u = urlDoAnexo(c); return u ? `<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" alt="Imagem anexada" loading="lazy"></a>` : '<span class="sem-foto">🖼 imagem anexada</span>'; }).join('')}${'<span class="sem-foto">🖼 imagem anexada</span>'.repeat(soltas)}</div>` : '';
		const longo = texto.length > 600 && !C.abertos.has(chave);
		return `<div class="fala eu"><div class="bolha">${fotos}${esc(longo ? `${texto.slice(0, 560)}…` : texto)}${longo ? `<br><button type="button" class="mais" data-abrir="${esc(chave)}">Ver tudo</button>` : ''}</div><time>${hora(it.t)}</time></div>`;
	}
	if (it.tipo === 'ia') {
		const curto = C.abertos.has(chave) ? null : resumo(it.texto);
		return `<div class="fala ia">${AV}<div class="bolha">${md(curto ?? it.texto)}${curto ? `<button type="button" class="mais" data-abrir="${esc(chave)}">Ver resposta completa</button>` : ''}</div><time>${hora(it.t)}</time></div>`;
	}
	if (it.tipo === 'passos') {
		const total = it.lista.reduce((n, p) => n + (p.vezes || 1), 0);
		const agoraMesmo = ultimo && trabalhandoAgora();
		const ultimoTexto = it.lista.at(-1)?.texto ?? '';
		const resumoTxt = agoraMesmo ? `${ultimoTexto}…` : `${total} ${total === 1 ? 'passo feito' : 'passos feitos'} · ${[...new Set(it.lista.map((p) => p.texto))].slice(0, 3).join(', ')}`;
		return `<details class="passos-linha${agoraMesmo ? ' agora-mesmo' : ''}" data-chave="${esc(chave)}"${C.abertos.has(chave) ? ' open' : ''}><summary><i>✓</i><span>${esc(resumoTxt)}</span></summary><ol>${it.lista.map((p) => `<li>${esc(p.texto)}${p.vezes > 1 ? ` <small>×${p.vezes}</small>` : ''}${p.t ? `<small>${hora(p.t)}</small>` : ''}</li>`).join('')}</ol></details>`;
	}
	if (it.tipo === 'nota') return `<div class="nota"><span>${esc(it.texto)}</span></div>`;
	return '';
};
// Trabalhando: a tela mostra a animação/"esc to interrupt" ou a conversa salva tem um pedido sem fim ainda.
const trabalhandoAgora = () => !!C.tela?.trabalhando || (C.modo === 'jsonl' && !!C.dados?.turno?.trabalhando);
const desenharConversa = () => {
	const el = $('#conversa');
	const itens = C.modo === 'jsonl' ? C.dados?.itens ?? [] : C.tela?.itens ?? [];
	let html = '';
	if (C.modo === 'tela' && itens.length) html += '<div class="aviso-tela">Mostrando o trecho mais recente da conversa. O histórico completo aparece depois que o painel for reiniciado.</div>';
	if (!itens.length) {
		html += C.conectado
			? '<div class="vazio"><b>Pronto para começar</b>Escreva abaixo o que você quer no vídeo, ou use um dos pedidos prontos. Eu mostro aqui o que estou fazendo.</div>'
			: '<div class="vazio"><b>Ligando a conversa…</b>Só um instante.</div>';
	} else html += itens.map((it, i) => desenharItem(it, i, i === itens.length - 1)).join('');
	if (html === C.ultimoDesenho) return;
	const perto = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
	C.ultimoDesenho = html;
	el.innerHTML = html;
	if (perto || !C.rolou) { el.scrollTop = el.scrollHeight; C.rolou = true; }
};
const desenharAgora = () => {
	const box = $('#agora');
	const d = C.dados ?? {};
	const tela = C.tela;
	const f = C.faixa ?? {cls: '', texto: 'Conectando…'};
	let cls = f.cls, titulo = f.texto, sub = '';
	if (f.cls === 'on') {
		const fundo = d.fundo ?? [];
		if (tela?.pergunta) { cls = 'esperando'; titulo = 'O Claude está esperando sua resposta'; sub = 'Escolha uma opção logo abaixo da conversa.'; }
		else if (trabalhandoAgora()) {
			cls = 'trabalhando';
			const passoTela = C.modo !== 'jsonl' ? [...(tela?.itens ?? [])].reverse().find((x) => x.tipo === 'passos')?.lista.at(-1)?.texto : '';
			titulo = d.ultimoPasso?.texto && d.turno?.trabalhando ? d.ultimoPasso.texto : passoTela || 'Trabalhando no seu pedido';
			const ini = d.turno?.trabalhando ? d.turno.inicio : null;
			sub = ini ? `Começou ${desde(ini)}` : tela?.decorrido ? `Trabalhando há ${tela.decorrido.replace(/(\d+)m/, '$1 min ').replace(/(\d+)s/, '$1 s').replace(/(\d+)h/, '$1 h ').trim()}` : 'Pode acompanhar por aqui.';
		} else if (fundo.length) {
			cls = 'trabalhando';
			titulo = fundo.length === 1 ? 'Uma tarefa rodando em segundo plano' : `${fundo.length} tarefas rodando ao mesmo tempo`;
			sub = 'Você pode pedir outra coisa enquanto isso. Eu aviso aqui quando terminarem.';
		} else {
			cls = 'on';
			titulo = 'Pronto para o próximo pedido';
			const fimT = d.turno?.fim ?? null;
			sub = fimT ? `Último pedido terminou às ${hora(fimT)}` : tela?.terminou ? `Último pedido terminou às ${tela.terminou}` : 'Escreva abaixo o que você quer.';
		}
	}
	box.className = `agora ${cls}`;
	$('#agoraTitulo').textContent = titulo;
	$('#agoraSub').textContent = sub;
	$('#parar').hidden = !(f.cls === 'on' && trabalhandoAgora());
	// Previsões
	const prev = (d.previsoes ?? []).map((p) => {
		if (p.tipo === 'lote') {
			const pct = p.total ? (p.atual / p.total) * 100 : 0;
			const quando = p.fim ? `termina por volta das ${hora(p.fim)} (faltam ~${duracao(p.fim - Date.now())})` : p.atual ? 'calculando a previsão…' : 'previsão depois das primeiras entregas';
			return `<div class="prev"><b>${esc(p.rotulo)}: ${p.atual} de ${p.total} vídeos entregues${p.inicio ? ` · começou às ${hora(p.inicio)}` : ''}</b><em>${esc(quando)}</em><div class="barra"><i style="width:${pct.toFixed(1)}%"></i></div></div>`;
		}
		if (p.tipo === 'tarefa') {
			const quando = p.fila ? 'na fila' : p.fim ? `falta ~${duracao(p.fim - Date.now())}` : p.pct != null ? `${Math.round(p.pct)}%` : 'em andamento';
			return `<div class="prev${p.pct == null ? ' incerto' : ''}"><b>${esc(p.rotulo)}</b><em>${esc(quando)}</em><div class="barra"><i style="width:${p.pct ?? 0}%"></i></div></div>`;
		}
		// Pedido rápido (menos de 1 min, normalmente) não precisa de previsão.
		if (p.tipo === 'pedido' && trabalhandoAgora() && p.tipico >= 60000) {
			const passou = Date.now() - p.inicio;
			const pct = Math.min(95, (passou / p.tipico) * 100);
			const quando = passou < p.tipico ? `pedidos assim levam uns ${duracao(p.tipico)}` : 'está levando mais que o normal';
			return `<div class="prev"><b>Pedido atual · ${desde(p.inicio)}</b><em>${esc(quando)}</em><div class="barra"><i style="width:${pct.toFixed(1)}%"></i></div></div>`;
		}
		return '';
	}).filter(Boolean);
	$('#previsoes').hidden = !prev.length;
	$('#previsoes').innerHTML = prev.join('');
	// Ajudantes em segundo plano
	const fundo = f.cls === 'on' ? d.fundo ?? [] : [];
	$('#fundo').hidden = !fundo.length;
	$('#fundo').innerHTML = fundo.length
		? `<span class="rot">Em segundo plano</span>${fundo.slice(0, 6).map((x) => `<span class="chip" title="${esc(x.texto)} · desde ${hora(x.t)}"><span>${esc(x.texto)}</span></span>`).join('')}${fundo.length > 6 ? `<span class="chip mais"><span>+${fundo.length - 6}</span></span>` : ''}`
		: '';
};
const desenharPergunta = () => {
	const box = $('#pergunta');
	const p = C.conectado && !C.tecnica ? C.tela?.pergunta : null;
	box.hidden = !p;
	if (!p) { box.dataset.chave = ''; return; }
	const chave = JSON.stringify(p);
	if (box.dataset.chave === chave) return;
	box.dataset.chave = chave;
	box.innerHTML = `<b>O Claude precisa de você</b>${p.titulo ? `<p>${esc(p.titulo)}</p>` : ''}<div class="opcoes">${p.opcoes
		.map((o) => `<button type="button" class="btn${o.marcada ? ' primario' : ''}" data-pos="${o.pos}">${esc(o.texto)}${o.detalhe ? `<small>${esc(o.detalhe)}</small>` : ''}</button>`)
		.join('')}<button type="button" class="btn fantasma" data-esc="1">Cancelar</button></div>`;
};
const desenharTudo = () => {
	if (passoAtual !== 3) return;
	desenharAgora();
	desenharConversa();
	desenharPergunta();
};
setInterval(() => { if (passoAtual === 3) desenharAgora(); }, 15000); // "há 3 min" e previsões andam sozinhos

$('#conversa').addEventListener('click', (e) => {
	const b = e.target.closest('[data-abrir]');
	if (!b) return;
	C.abertos.add(b.dataset.abrir);
	C.ultimoDesenho = '';
	desenharConversa();
});
$('#conversa').addEventListener('toggle', (e) => {
	const d = e.target.closest?.('details[data-chave]');
	if (!d) return;
	if (d.open) C.abertos.add(d.dataset.chave); else C.abertos.delete(d.dataset.chave);
	C.ultimoDesenho = '';
}, true);
$('#pergunta').addEventListener('click', (e) => {
	const b = e.target.closest('button');
	if (!b || ws?.readyState !== 1) return;
	const p = C.tela?.pergunta;
	if (b.dataset.esc) ws.send(JSON.stringify({t: 'i', d: String.fromCharCode(27)}));
	else if (p) {
		// Anda com as setas da opção marcada até a escolhida e confirma com Enter.
		const de = p.opcoes.find((o) => o.marcada)?.pos ?? 0, para = Number(b.dataset.pos);
		const seta = String.fromCharCode(27) + (para > de ? '[B' : '[A');
		ws.send(JSON.stringify({t: 'i', d: seta.repeat(Math.abs(para - de))}));
		setTimeout(() => { if (ws?.readyState === 1) ws.send(JSON.stringify({t: 'i', d: String.fromCharCode(13)})); }, 150);
	}
	$('#pergunta').dataset.chave = '';
	C.tela = {...C.tela, pergunta: null};
	desenharPergunta();
	if (/Escrever outra/.test(b.textContent)) setTimeout(() => $('#msg').focus(), 200);
});
$('#parar').onclick = () => {
	if (ws?.readyState !== 1) return;
	if (!confirm('Parar o que o Claude está fazendo agora? Ele interrompe a tarefa atual e espera um novo pedido.')) return;
	ws.send(JSON.stringify({t: 'i', d: String.fromCharCode(27)}));
	toast('Pedi para o Claude parar.');
};
$('#verTela').onclick = () => {
	C.tecnica = !C.tecnica;
	$('#verTela').setAttribute('aria-pressed', String(C.tecnica));
	$('#verTela').textContent = C.tecnica ? 'Voltar ao chat' : 'Tela técnica';
	$('#termCaixa').classList.toggle('escondido', !C.tecnica);
	$('.lado-claude').classList.toggle('tecnica', C.tecnica);
	setTimeout(() => { ajustar(); if (C.tecnica) term?.focus(); else { C.ultimoDesenho = ''; desenharTudo(); } }, 60);
};

// ---------- Escrever ----------
const enviarTexto = (texto) => {
	if (ws?.readyState !== 1) { toast('O Claude ainda não está conectado. Espere um instante e tente de novo.'); return false; }
	if (C.tela?.pergunta) { toast('Antes, responda a pergunta do Claude (os botões logo acima).'); return false; }
	// Texto e Enter separados: colado junto, o Claude Code trata o Enter como parte do texto.
	ws.send(JSON.stringify({t: 'i', d: texto.replace(/\s+/g, ' ').trim()}));
	setTimeout(() => { if (ws?.readyState === 1) ws.send(JSON.stringify({t: 'i', d: String.fromCharCode(13)})); }, 250);
	setTimeout(buscarConversa, 1500);
	return true;
};
const caixaMsg = $('#msg');
const crescer = () => { caixaMsg.style.height = 'auto'; caixaMsg.style.height = `${Math.min(180, caixaMsg.scrollHeight)}px`; };
caixaMsg.addEventListener('input', crescer);
caixaMsg.addEventListener('keydown', (e) => {
	if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#escrever').requestSubmit(); }
});
// ---------- Anexar imagem ----------
// A imagem sobe para o painel (.painel/anexos/<vídeo>/) e o caminho dela vai junto com a mensagem, com o pedido para o
// Claude abrir o arquivo: é assim que o Claude Code vê a imagem. Painel ainda não reiniciado (sem /api/anexo): vai para
// as referências do vídeo, que o Claude também consegue abrir.
const ANEXO_MAX = 5;
const ANEXO_TIPOS = /^image\/(png|jpeg|webp|gif)$/;
let anexos = [];
const desenharAnexos = () => {
	const el = $('#anexos');
	el.hidden = !anexos.length;
	el.innerHTML = anexos.map((a, i) => `<div class="anexo ${a.estado}" title="${esc(a.estado === 'falha' ? a.msg : a.nome)}"><img src="${esc(a.previa)}" alt=""><button type="button" class="tirar" data-tirar="${i}" aria-label="Tirar imagem">×</button>${a.estado === 'enviando' ? '<small>enviando…</small>' : a.estado === 'falha' ? '<small>falhou</small>' : ''}</div>`).join('');
};
const subirAnexo = async (a, file) => {
	const ext = ({'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif'})[file.type];
	const proj = S.projeto;
	const mandar = (url) => fetch(url, {method: 'POST', headers: {'x-painel-token': T}, body: file});
	try {
		let r = await mandar(`/api/anexo?projeto=${enc(proj)}&nome=${enc(`imagem.${ext}`)}`);
		let j = await r.json().catch(() => ({}));
		if (r.status === 404 && !j.erro) {
			const nome = `chat-${Date.now().toString(36)}.${ext}`;
			r = await mandar(`/api/midia?projeto=${enc(proj)}&tipo=referencias&nome=${enc(nome)}`);
			j = await r.json().catch(() => ({}));
			if (r.ok && !j.erro) j.caminho = `public/projetos/${proj}/referencias/${j.nome || nome}`;
		}
		if (!r.ok || j.erro || !j.caminho) throw new Error(j.erro || `Erro ${r.status}`);
		Object.assign(a, {estado: 'ok', caminho: j.caminho});
	} catch (e) {
		Object.assign(a, {estado: 'falha', msg: e.message || 'Falha ao enviar'});
		toast(`Não consegui anexar a imagem: ${a.msg}`);
	}
	desenharAnexos();
};
const anexar = (arquivos) => {
	const imgs = [...arquivos].filter((f) => ANEXO_TIPOS.test(f.type));
	if (!imgs.length) { if ([...arquivos].length) toast('Só dá para anexar imagem (png, jpg, webp ou gif).'); return; }
	if (!S.projeto) return;
	for (const f of imgs) {
		if (anexos.length >= ANEXO_MAX) { toast(`No máximo ${ANEXO_MAX} imagens por mensagem.`); break; }
		if (f.size > 20e6) { toast('Imagem grande demais (máximo 20 MB).'); continue; }
		const a = {nome: f.name || 'imagem colada', previa: URL.createObjectURL(f), estado: 'enviando'};
		anexos.push(a);
		a.subida = subirAnexo(a, f);
	}
	desenharAnexos();
};
const limparAnexos = () => { for (const a of anexos) URL.revokeObjectURL(a.previa); anexos = []; desenharAnexos(); };
$('#anexar').onclick = () => $('#arqAnexo').click();
$('#arqAnexo').onchange = (e) => { anexar(e.target.files); e.target.value = ''; };
$('#anexos').onclick = (e) => {
	const b = e.target.closest('[data-tirar]');
	if (!b) return;
	const [a] = anexos.splice(Number(b.dataset.tirar), 1);
	if (a) URL.revokeObjectURL(a.previa);
	desenharAnexos();
};
caixaMsg.addEventListener('paste', (e) => {
	const fs = [...(e.clipboardData?.files ?? [])].filter((f) => ANEXO_TIPOS.test(f.type));
	if (!fs.length) return;
	e.preventDefault();
	anexar(fs);
});
const formEscrever = $('#escrever');
for (const ev of ['dragenter', 'dragover']) formEscrever.addEventListener(ev, (e) => { if ([...(e.dataTransfer?.types ?? [])].includes('Files')) { e.preventDefault(); formEscrever.classList.add('sobre'); } });
formEscrever.addEventListener('dragleave', (e) => { if (!formEscrever.contains(e.relatedTarget)) formEscrever.classList.remove('sobre'); });
formEscrever.addEventListener('drop', (e) => { e.preventDefault(); formEscrever.classList.remove('sobre'); anexar(e.dataTransfer?.files ?? []); });

let mandando = false;
$('#escrever').onsubmit = async (e) => {
	e.preventDefault();
	if (mandando) return;
	let texto = caixaMsg.value.trim();
	if (!texto && !anexos.length) return;
	if (anexos.some((a) => a.estado === 'enviando')) {
		mandando = true;
		toast('Terminando de anexar a imagem…');
		await Promise.all(anexos.map((a) => a.subida));
		mandando = false;
	}
	if (anexos.some((a) => a.estado === 'falha')) { toast('Uma imagem não foi anexada. Tire ela (×) ou tente de novo.'); return; }
	const prontos = anexos.filter((a) => a.caminho);
	if (prontos.length) {
		const plural = prontos.length > 1;
		texto = `${texto || (plural ? 'Veja as imagens que anexei.' : 'Veja a imagem que anexei.')} ${prontos.map((a) => `[Imagem anexada (abra com a ferramenta Read para ver): ${a.caminho}]`).join(' ')}`;
	}
	if (enviarTexto(texto)) {
		caixaMsg.value = '';
		crescer();
		limparAnexos();
		const el = $('#conversa');
		el.scrollTop = el.scrollHeight;
	}
};
// Na Sala: a conversa (ex.: a das Vídeos criadoras) pode estar trabalhando em OUTRO vídeo (ex.: dj-festa). O vídeo
// mostrado é o último projeto que a conversa citou na tela (comandos, caminhos, código); o título e o player seguem ele.
let tempoVideo;
const vigiarVideoDaConversa = () => {
	clearTimeout(tempoVideo);
	tempoVideo = setTimeout(() => {
		if (!term || !S.nomesProjetos?.size) return;
		const b = term.buffer.active;
		let ultimo = null;
		for (let i = Math.max(0, b.length - 1500); i < b.length; i++) {
			const linha = b.getLine(i)?.translateToString(true) ?? '';
			for (const m of linha.matchAll(/[a-z0-9]+(?:-[a-z0-9]+)+/g)) if (m[0] !== S.projeto && S.nomesProjetos.has(m[0])) ultimo = m[0];
		}
		if (!ultimo) return;
		if (ultimo === videoNaTela()) { if (PV.proposta) { PV.proposta = ''; mostrarNova(); } return; }
		// Ela está assistindo (tocando ou parada no meio): só avisa, e o botão Atualizar leva para o outro vídeo.
		if (PV.meta && (PV.tocando || PV.quadro > 0)) { if (PV.proposta !== ultimo) { PV.proposta = ultimo; mostrarNova(); } return; }
		S.videoSala = ultimo;
		mostrarTitulo();
		estadoPlayer(ultimo).catch(() => null).then((p) => { if (S.videoSala === ultimo) carregarPlayer(ultimo, p); });
	}, 1200);
};
const mostrarTitulo = () => {
	const v = (NA_SALA && S.videoSala) || S.projeto;
	const tv = S.temas.find((x) => x.projetoFixo === v) ?? S.temas.find((x) => x.projetos?.some((p) => p.nome === v)) ?? S.temas.find((x) => x.id === S.tema);
	const tc = S.temas.find((x) => x.projetoFixo === S.projeto);
	$('#tituloVideo').textContent = v;
	$('#subVideo').textContent = `${tv ? tv.nome : 'Tema'} · ${S.formato === 'vertical' ? 'vertical 9:16' : 'horizontal 16:9'}${v !== S.projeto ? ` · conversa: ${tc ? tc.nome : S.projeto}` : ''}`;
};
const abrirPedido = () => {
	mostrarTitulo();
	$('#palco').classList.toggle('horizontal', S.formato !== 'vertical');
	$('#subDrive').textContent = '';
	api(`/api/drive-link/estado?projeto=${enc(S.projeto)}`).then((s) => { if (s.lista?.length) $('#subDrive').textContent = `Drive anexado · ${s.lista.length} arquivo${s.lista.length === 1 ? '' : 's'} · a IA puxa o que precisar`; }).catch(() => {});
	// Voltou para o mesmo vídeo (ex.: foi em Mídias): ele continua aberto no ponto em que estava.
	const video = videoNaTela();
	if (PV.projeto !== video || !PV.meta) estadoPlayer(video).catch(() => null).then((p) => { if (videoNaTela() === video && (PV.projeto !== video || !PV.meta)) carregarPlayer(video, p); });
	vigiarPlayer();
	desenharAtalhos();
	if (!term) iniciarTerminal();
	C.ultimoDesenho = '';
	desenharTudo();
	// Espera o painel aparecer para medir o tamanho certo do terminal antes de conectar.
	setTimeout(() => { ajustar(); if (!ws || ws.readyState > 1) conectar(); else { buscarConversa(); if (!NA_SALA) $('#msg').focus(); } }, 80);
};
// Botões de pedido pronto (tema.json "atalhos"): mandam o pedido para a conversa, como se tivesse escrito.
const temaDoProjeto = () => S.temas.find((t) => t.projetoFixo === S.projeto) ?? S.temas.find((t) => t.projetos?.some((p) => p.nome === S.projeto));
const desenharAtalhos = () => {
	const t = temaDoProjeto() ?? temaAtual();
	const lista = t?.atalhos ?? [];
	$('#atalhos').hidden = !lista.length;
	$('#maisMidias').hidden = !!t?.semMidias;
	// Poucos à vista (os principais primeiro); o resto abre em "Mais pedidos".
	const ordem = lista.map((a, i) => ({a, i})).sort((x, y) => Number(!!y.a.destaque) - Number(!!x.a.destaque));
	const desenhar = (todos) => {
		const vis = todos ? ordem : ordem.slice(0, 5);
		$('#atalhosLista').innerHTML = vis.map(({a, i}) => `<button type="button" class="btn mini${a.destaque ? ' principal' : ''}" data-i="${i}" title="${esc(a.texto)}">${esc(a.rotulo)}</button>`).join('') +
			(ordem.length > 5 ? `<button type="button" class="btn mini ver-mais" data-mais="1">${todos ? 'Menos' : `Mais pedidos (${ordem.length - 5})`}</button>` : '');
	};
	let todos = false;
	desenhar(todos);
	$('#atalhosLista').onclick = (e) => {
		const b = e.target.closest('button');
		if (!b) return;
		if (b.dataset.mais) { todos = !todos; desenhar(todos); return; }
		mandarPedido(lista[Number(b.dataset.i)]);
	};
};
const mandarPedido = (a) => {
	if (!a) return;
	let texto = a.texto;
	if (a.pedir) {
		const v = prompt(a.pergunta || 'Qual?');
		if (!v?.trim()) return;
		texto = texto.replaceAll(`{${a.pedir}}`, v.trim());
	}
	if (a.confirmar && !confirm(a.confirmar)) return;
	if (enviarTexto(texto)) toast(`Pedido enviado: ${a.rotulo}`);
};
$('#reconectar').onclick = () => { tentativas = 0; if (encerrado) term.reset(); conectar('forcar'); };
$('#maisMidias').onclick = () => irPara(2);
$('#reiniciar').onclick = async () => {
	if (!confirm('Encerrar esta conversa e começar uma nova com o Claude?')) return;
	try {
		encerrado = true;
		await api('/api/terminal/reiniciar', {projeto: S.projeto});
		term.reset();
		Object.assign(C, {modo: '', versao: '', dados: null, tela: null, ultimoDesenho: '', abertos: new Set()});
		tentativas = 0;
		setTimeout(conectar, 400);
	} catch (e) { toast(e.message); }
};
$('#janela').onclick = async () => {
	try { await api('/api/abrir-code', {projeto: S.projeto}); toast('Abri o Claude Code numa janela separada.'); } catch (e) { toast(e.message); }
};
$('#trocar').onclick = () => {
	try { ws?.close(); } catch {}
	ws = null;
	encerrado = true;
	clearTimeout(tempoReconexao);
	clearTimeout(C.sonda);
	Object.assign(C, {modo: '', versao: '', dados: null, tela: null, ultimoDesenho: '', abertos: new Set()});
	guardar('projeto', null);
	S.projeto = null;
	S.videoSala = null;
	iniciar(false);
};

// ---------- Começo ----------
// Na Sala: qual conversa mostrar. Primeiro o vídeo que ela escolheu aqui dentro (se a conversa dele está rodando),
// depois a conversa fixa das Vídeos criadoras (onde o Bob e a revisão mandam os pedidos), depois outro tema fixo rodando.
// Nada rodando: fica na das Vídeos criadoras, esperando ela começar.
const projetoDaSala = async () => {
	let lista = [];
	try { lista = await api('/api/projetos'); } catch {}
	const existe = (n) => n && (lista.some((p) => p.nome === n) || S.temas.some((t) => t.projetoFixo === n));
	const fixos = [...S.temas].sort((a, b) => Number(b.destaque) - Number(a.destaque)).map((t) => t.projetoFixo).filter(Boolean);
	S.nomesProjetos = new Set([...lista.map((p) => p.nome), ...S.temas.flatMap((t) => (t.projetos ?? []).map((p) => p.nome))]);
	// A Sala disse qual vídeo está trabalhando (último pedido que ela entregou ao painel): é essa conversa que aparece.
	if (S.pedidoSala && existe(S.pedidoSala)) return {nome: S.pedidoSala, lista};
	// A conversa fixa primeiro: é nela que o Bob, a revisão e os pedidos de edição trabalham. Um vídeo aberto à toa aqui
	// dentro (sessão vazia) não pode tomar o lugar dela.
	const candidatos = [...new Set([...fixos, lembrar('projeto')])].filter(existe);
	for (const n of candidatos) {
		try { if ((await api(`/api/terminal/estado?projeto=${enc(n)}`)).ativo) return {nome: n, lista}; } catch {}
	}
	return fixos[0] ? {nome: fixos[0], lista} : null;
};
let vezSala = 0; // duas escolhas ao mesmo tempo (começo e aviso da Sala): vale a mais nova
const abrirNaSala = async () => {
	const vez = ++vezSala;
	const achado = await projetoDaSala();
	if (vez !== vezSala) return true;
	if (!achado) return false;
	const t = S.temas.find((x) => x.projetoFixo === achado.nome) ?? S.temas.find((x) => x.projetos?.some((p) => p.nome === achado.nome));
	const p = achado.lista.find((x) => x.nome === achado.nome);
	S.projeto = achado.nome;
	S.videoSala = null;
	if (t) S.tema = t.id;
	S.formato = p?.formato ?? 'vertical';
	irPara(3);
	return true;
};
// Na Sala: a Sala avisa (postMessage da página que abriu este painel) quando entrega um pedido à conversa de outro vídeo.
// Troca só o que aparece aqui: fecha a ligação de acompanhar a conversa anterior (ela continua rodando no painel) e
// liga na conversa do vídeo novo; se ela ainda não começou, espera e aparece sozinha quando começar.
const abrirVideoDaSala = async (nome) => {
	S.pedidoSala = nome;
	if (!S.temas.length || (nome === S.projeto && passoAtual === 3)) return; // ainda abrindo: o começo já usa o pedido
	try { ws?.close(); } catch {}
	ws = null;
	encerrado = true;
	clearTimeout(tempoReconexao);
	term?.reset();
	clearTimeout(C.sonda);
	Object.assign(C, {modo: '', versao: '', dados: null, tela: null, ultimoDesenho: '', abertos: new Set()});
	if (!(await abrirNaSala())) S.pedidoSala = '';
};
if (NA_SALA) addEventListener('message', (e) => {
	if (e.source !== parent || parent === window || e.data?.tipo !== 'painel:abrir') return;
	const nome = nomeVideoOk(e.data.projeto);
	if (nome) abrirVideoDaSala(nome);
});
const iniciar = async (automatico = true) => {
	irPara(1);
	if (NA_SALA && automatico && (await abrirNaSala())) return;
	const lembrado = lembrar('projeto');
	const box = $('#continuar');
	box.hidden = true;
	if (lembrado) {
		try {
			const lista = await api('/api/projetos');
			if (lista.some((p) => p.nome === lembrado)) {
				box.innerHTML = `<span>Você estava editando <b>${esc(lembrado)}</b>.</span><button class="btn" id="retomar">Continuar esse vídeo</button>`;
				box.hidden = false;
				$('#retomar').onclick = () => { S.projeto = lembrado; irPara(3); };
			}
		} catch {}
	}
};
(async () => {
	if (!T) {
		$('#p1').innerHTML = '<div class="cabeca"><h1>Abra pelo atalho do painel</h1><p>Este endereço precisa do código de acesso. Feche esta aba e abra o painel pelo atalho “Painel de Edição”.</p></div>';
		return;
	}
	$('#linkRevisar').href = `/revisar.html#${T}`;
	S.formato = lembrar('formato') || 'vertical';
	for (const x of $$('#formato button')) x.setAttribute('aria-checked', String(x.dataset.v === S.formato));
	try {
		S.temas = (await api('/api/temas')).temas ?? [];
		const ult = lembrar('tema');
		S.tema = S.temas.some((t) => t.id === ult) ? ult : null;
	} catch (e) {
		$('#temas').innerHTML = `<div class="carregando">Não consegui carregar os temas: ${esc(e.message)}</div>`;
		return;
	}
	desenharTemas();
	iniciar();
})();

'use strict';
// Revisão dos ADs das criadoras: editado + original ao lado + roteiro (só a edição); aprovar ou reprovar com o que refazer.
const T = location.hash.slice(1);
const H = {'content-type': 'application/json', 'x-painel-token': T};
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const enc = encodeURIComponent;
const api = async (url, corpo) => {
	const r = await fetch(url, corpo === undefined ? {headers: H} : {method: 'POST', headers: H, body: JSON.stringify(corpo)});
	const j = await r.json().catch(() => ({}));
	if (!r.ok || j.erro) throw new Error(j.erro || `Erro ${r.status}`);
	return j;
};
let toastT;
const toast = (msg) => { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 4200); };
const lembrar = (k, v) => { try { if (v === undefined) return localStorage.getItem(`revisar:${k}`); localStorage.setItem(`revisar:${k}`, v); } catch {} };

const NOMES = {pronto: 'Pronto', reeditado: 'Reeditado', reeditar: 'Reeditar', postado: 'Postado', pendente: 'Novo', duplicado: 'Duplicado'};
const naOrigem = (i) => i?.estado === 'pendente' || i?.estado === 'duplicado';
const dataHora = (ms) => { const d = new Date(ms), z = (n) => String(n).padStart(2, '0'); return `${z(d.getDate())}/${z(d.getMonth() + 1)}/${d.getFullYear()} às ${z(d.getHours())}:${z(d.getMinutes())}`; };
// Duplicado: quando a gravação entrou na pasta a editar e quando o vídeo pronto saiu de "videos prontos" (postado).
const observacao = (i) => {
	if (i.estado !== 'duplicado') return [];
	const p = i.postagem ?? {};
	const saiu = p.aPostar ? 'ainda não, continua em videos prontos'
		: p.de && p.ate ? (p.ate - p.de < 180000 ? dataHora(p.ate) : `entre ${dataHora(p.de)} e ${dataHora(p.ate)}`)
		: p.ate ? `antes de ${dataHora(p.ate)}` : 'data não registrada';
	return [`Na pasta a editar: ${i.editado}`, `Original já editado: ${i.nomeOriginal || 'não achei a cópia'}`, `Vídeo pronto: ${i.nomePronto || 'não está mais no Drive'}`, `Enviado para editar: ${dataHora(i.enviado)}`, `Postado: ${saiu}`];
};
const textoReedicao = (i) => (!i.reedicao ? '' : i.reedicao.rodando ? `Reedição pedida em ${dataHora(i.reedicao.em)}. Acompanhe na conversa do painel.` : `A reedição pedida em ${dataHora(i.reedicao.em)} foi interrompida (o painel fechou). Clique em Reeditar de novo.`);
const notaDe = (it) => (!it.nota ? '' : naOrigem(it) ? [it.nota, ...observacao(it)].join('\n') : [`Pedido de reedição: ${it.nota}`, textoReedicao(it)].filter(Boolean).join('\n'));
const soConsulta = (i) => i.estado === 'postado' || naOrigem(i);
const S = {itens: [], filtro: 'todos', criadora: '', atual: null, verOriginal: lembrar('original') === '1', verRoteiro: lembrar('roteiro') === '1'};
const video = (it, arq) => `/api/revisar/video?id=${enc(it.id)}&arq=${enc(arq)}&t=${enc(T)}`;
// "Todos" = o que falta revisar; postados e pendentes ficam só na aba deles. "Pendentes" = novos + reeditar (o que o botão
// "Editar todos os pendentes" edita).
const noFiltro = (i, f) => (f === 'todos' ? !soConsulta(i) : f === 'pendente' ? i.estado === 'pendente' || i.estado === 'reeditar' : i.estado === f);
const visiveis = () => S.itens.filter((i) => noFiltro(i, S.filtro) && (!S.criadora || i.criadora === S.criadora));

const desenharLista = () => {
	const vs = visiveis();
	for (const b of document.querySelectorAll('#filtros button')) {
		const f = b.dataset.f;
		const n = S.itens.filter((i) => noFiltro(i, f) && (!S.criadora || i.criadora === S.criadora)).length;
		b.innerHTML = `${{todos: 'Todos', pronto: 'Prontos', reeditado: 'Reeditados', reeditar: 'Reeditar', postado: 'Postados', pendente: 'Pendentes', duplicado: 'Duplicados'}[f]} <small>${n}</small>`;
		b.setAttribute('aria-selected', String(f === S.filtro));
	}
	$('#lista').innerHTML = vs.length
		? vs.map((i) => `<li data-id="${esc(i.id)}" aria-current="${S.atual?.id === i.id}"><b>${esc(i.nome)}</b><span><i class="selo ${i.estado}">${NOMES[i.estado]}</i>${esc(i.criadora)}</span>${i.estado === 'duplicado' ? observacao(i).map((o) => `<em class="obs">${esc(o)}</em>`).join('') : i.reedicao ? `<em class="obs">${esc(textoReedicao(i))}</em>` : i.nota ? `<em title="${esc(i.nota)}">${esc(i.nota)}</em>` : ''}</li>`).join('')
		: '<li class="carregando">Nenhum vídeo aqui.</li>';
	const conta = (e) => S.itens.filter((i) => i.estado === e).length;
	const post = conta('postado'), novos = conta('pendente'), re = conta('reeditar'), dup = conta('duplicado'), rev = S.itens.length - post - novos - dup;
	$('#resumo').textContent = `${rev} vídeo${rev === 1 ? '' : 's'} para revisar · ${novos + re} para editar (${novos} novo${novos === 1 ? '' : 's'} + ${re} reeditar) · ${dup} duplicado${dup === 1 ? '' : 's'} · ${post} postado${post === 1 ? '' : 's'}`;
};
const desenharPaineis = () => {
	$('#verOriginal').setAttribute('aria-pressed', String(S.verOriginal));
	$('#verRoteiro').setAttribute('aria-pressed', String(S.verRoteiro));
	const comPronto = S.atual?.estado === 'duplicado'; // duplicado: o original já editado fica sempre ao lado, para comparar
	$('#pOriginal').hidden = comPronto ? false : !S.verOriginal || naOrigem(S.atual);
	$('#pRoteiro').hidden = !S.verRoteiro;
	const it = S.atual;
	if (!it) return;
	const vo = $('#vOriginal');
	if ((S.verOriginal || comPronto) && it.originais.length) {
		const arq = $('#qualOriginal').value || it.originais[0];
		const src = video(it, arq);
		if (vo.dataset.src !== src) { vo.dataset.src = src; vo.src = src; }
	} else if (!S.verOriginal && !comPronto && vo.src) { vo.pause(); }
	if (S.verRoteiro && $('#roteiro').dataset.id !== it.id) carregarRoteiro(it);
};
const mostrarMotivo = (it) => { $('#pedido').hidden = it.estado !== 'reeditado'; $('#pedidoTexto').textContent = it.pedido || 'O pedido não ficou guardado para este vídeo.'; $('#motivo').hidden = !it.motivo; $('#motivoTexto').textContent = it.motivo || ''; };
const abrir = (it) => {
	S.atual = it;
	$('#vazio').hidden = !!it;
	$('#detalhe').hidden = !it;
	desenharLista();
	if (!it) return;
	$('#titulo').textContent = it.nome;
	$('#sub').textContent = `${it.criadora} · ${NOMES[it.estado]}${it.solto ? ' · arquivo solto em reeditar (ganha a pasta certa ao aprovar ou reprovar)' : ''}${it.estado === 'postado' ? (it.onde ? ` em ${it.onde}` : ' · não está mais no Drive') : ''}${it.estado === 'pendente' ? ` · esperando edição em ${it.onde}` : it.estado === 'duplicado' ? ` · ainda na pasta a editar: ${it.onde}` : it.originais.length ? '' : ' · sem original'}`;
	$('#decidir').hidden = soConsulta(it);
	$('#decidirDup').hidden = it.estado !== 'duplicado';
	const re = it.estado === 'reeditar'; // em reeditar só há dois botões: cancelar e reeditar
	$('#cancelarVideo').hidden = !re; $('#reeditar').hidden = !re;
	$('#aprovar').hidden = re; $('#reprovar').hidden = re;
	$('#rotOriginal').textContent = it.estado === 'duplicado' ? 'Já editado' : 'Original';
	$('#semOriginal').textContent = it.estado === 'duplicado' ? 'Não achei a cópia do original que foi editado.' : 'Esta pasta não tem o vídeo original.';
	$('#verOriginal').hidden = naOrigem(it);
	$('#rotEditado').textContent = it.estado === 'pendente' ? 'Gravação (ainda sem edição)' : it.estado === 'duplicado' ? `Na pasta a editar: ${it.editado}` : 'Editado';
	$('#nota').hidden = !it.nota;
	$('#nota').textContent = notaDe(it); mostrarMotivo(it);
	const ve = $('#vEditado');
	if (it.editado) ve.src = video(it, it.editado);
	else { ve.removeAttribute('src'); ve.load(); }
	const vo = $('#vOriginal');
	vo.removeAttribute('src'); vo.dataset.src = ''; vo.load();
	const q = $('#qualOriginal');
	q.innerHTML = it.originais.map((o) => `<option value="${esc(o)}">${o === '__local__' ? 'cópia guardada neste PC' : o === '__original__' ? `Original: ${esc(it.nomeOriginal)}` : o === '__pronto__' ? `Versão editada: ${esc(it.nomePronto)}` : esc(o)}</option>`).join('');
	q.hidden = it.estado !== 'duplicado' && it.originais.length < 2 && it.originais[0] !== '__local__';
	vo.hidden = !it.originais.length;
	$('#semOriginal').hidden = !!it.originais.length;
	$('#roteiro').dataset.id = '';
	$('#roteiro').innerHTML = '';
	fecharReprovar();
	desenharPaineis();
};
const carregarRoteiro = async (it) => {
	const el = $('#roteiro');
	el.dataset.id = it.id;
	el.innerHTML = '<p>Lendo o roteiro…</p>';
	try {
		const r = await api(`/api/revisar/roteiro?id=${enc(it.id)}`);
		if (S.atual?.id !== it.id) return;
		if (!r.achou) { el.innerHTML = '<p>Não achei o roteiro deste vídeo (vídeos editados antes de 16/11 não têm ficha guardada).</p>'; return; }
		const meta = [r.formato && `Formato: ${r.formato}`, r.marca && `Produto: ${r.marca}`].filter(Boolean);
		el.innerHTML = `
			<p class="ad">${esc(r.titulo || it.nome)}</p>
			${meta.length ? `<div class="meta">${meta.map((m) => `<span>${esc(m)}</span>`).join('')}</div>` : ''}
			${r.headline.length ? `<h4>Headline</h4>${r.headline.map((h) => `<div class="headline">${esc(h)}</div>`).join('')}` : ''}
			<h4>O que o editor tinha de fazer</h4>
			${r.editor.length ? `<ol>${r.editor.map((e) => `<li>${esc(e.texto)}${e.padrao ? '<small>padrão</small>' : ''}</li>`).join('')}</ol>` : '<p>O roteiro não tem pedido específico para a edição.</p>'}
			${r.outras.length ? `<h4>Outras instruções</h4><ol>${r.outras.map((o) => `<li>${esc(o)}</li>`).join('')}</ol>` : ''}
			${r.refs.length ? `<h4>Referência</h4>${r.refs.map((f) => `<p>${f.url ? `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.texto || 'Abrir a ref')}</a>` : esc(f.texto)}</p>`).join('')}` : ''}`;
	} catch (e) { if (S.atual?.id === it.id) el.innerHTML = `<p>${esc(e.message)}</p>`; }
};

// ---------- Decidir ----------
const proximo = (id) => {
	const vs = visiveis();
	const i = vs.findIndex((x) => x.id === id);
	S.itens = S.itens.filter((x) => x.id !== id);
	const nv = visiveis();
	abrir(nv[Math.min(Math.max(i, 0), nv.length - 1)] ?? null);
};
const travar = (sim) => { for (const b of ['#aprovar', '#reprovar', '#mandar']) $(b).disabled = sim; };
$('#aprovar').onclick = async () => {
	const it = S.atual;
	if (!it) return;
	travar(true);
	try {
		$('#vEditado').pause(); $('#vOriginal').pause();
		$('#vEditado').removeAttribute('src'); $('#vOriginal').removeAttribute('src'); // solta o arquivo antes de mover
		await api('/api/revisar/aprovar', {id: it.id});
		toast(`Aprovado: ${it.nome} foi para ${it.criadora}/aprovados`);
		proximo(it.id);
	} catch (e) { toast(e.message); $('#vEditado').src = video(it, it.editado); } finally { travar(false); }
};
// Duplicados: "Aprovado" = deve ser editado; "Duplicado" = sai da pasta a editar (o servidor só tira se houver cópia idêntica).
const decidirDup = async (decisao) => {
	const it = S.atual;
	if (it?.estado !== 'duplicado') return;
	if (decisao === 'duplicado' && !confirm(`Tirar "${it.editado}" da pasta a editar de ${it.criadora}?\n\nAntes de tirar, confiro se existe outra cópia idêntica guardada.`)) return;
	const bs = [$('#dupSim'), $('#dupNao')];
	for (const b of bs) b.disabled = true;
	if (decisao === 'duplicado') { $('#dupSim').textContent = 'Conferindo a cópia…'; $('#vEditado').pause(); $('#vEditado').removeAttribute('src'); $('#vEditado').load(); }
	try {
		await api('/api/revisar/duplicado', {id: it.id, decisao});
		toast(decisao === 'duplicado' ? `${it.editado} saiu da pasta a editar.` : `${it.editado} vai ser editado: agora está em Pendentes.`);
		if (S.atual?.id === it.id) proximo(it.id);
		carregar();
	} catch (e) { toast(e.message); if (S.atual?.id === it.id) $('#vEditado').src = video(it, it.editado); } finally { for (const b of bs) b.disabled = false; $('#dupSim').textContent = 'Duplicado: tirar da pasta'; }
};
$('#dupSim').onclick = () => decidirDup('duplicado');
$('#dupNao').onclick = () => decidirDup('aprovado');
// ---------- Cancelar vídeo e avisar a criadora (só em reeditar) ----------
// Nada sai das pastas até o botão vermelho da caixa. O texto pode ser editado; ao cancelar ele é copiado e continua na tela.
const CX = {it: null, pedido: 0, feito: false, ocupado: false};
const copiar = async (t) => {
	try { await navigator.clipboard.writeText(t); return true; } catch {}
	try { const a = $('#cxTexto'); a.focus(); a.select(); return document.execCommand('copy'); } catch { return false; }
};
const gerarTexto = async () => {
	const it = CX.it, n = ++CX.pedido;
	const bs = [$('#cxGerar'), $('#cxConfirmar'), $('#cxCopiar')];
	for (const b of bs) b.disabled = true;
	$('#cxTexto').value = ''; $('#cxTexto').placeholder = 'Escrevendo o texto…'; $('#cxTexto').readOnly = true;
	let aviso = '';
	try {
		const r = await api('/api/revisar/cancelar/texto', {id: it.id, obs: $('#cxObs').value.trim()});
		if (n === CX.pedido) $('#cxTexto').value = r.texto;
	} catch (e) { aviso = `Não consegui gerar (${e.message}). Escreva aqui o texto ou clique em Gerar de novo.`; }
	if (n !== CX.pedido) return;
	$('#cxTexto').placeholder = aviso; $('#cxTexto').readOnly = false;
	for (const b of bs) b.disabled = false;
};
$('#cancelarVideo').onclick = async () => {
	const it = S.atual;
	if (it?.estado !== 'reeditar') return;
	Object.assign(CX, {it, feito: false, ocupado: false});
	$('#cxTitulo').textContent = `Cancelar ${it.nome}`;
	$('#cxSub').textContent = `${it.criadora} vai gravar de novo. Confira o texto antes de cancelar.`;
	$('#cxObs').value = ''; $('#cxObsBloco').hidden = false; $('#cxConfirmar').hidden = false; $('#cxVoltar').textContent = 'Voltar';
	$('#cxPlano').textContent = 'Vendo o que vai sair das pastas…';
	$('#cxCancelar').showModal();
	gerarTexto();
	try {
		const p = await api(`/api/revisar/cancelar/plano?id=${enc(it.id)}`);
		if (CX.it !== it || CX.feito) return;
		$('#cxPlano').innerHTML = `<b>Vai sair do Drive:</b><ul><li>${esc(p.pasta)}</li>${p.origem.map((o) => `<li>pasta a editar: ${esc(o)}</li>`).join('')}</ul>${p.copiaNoPC ? 'A gravação continua guardada neste PC.' : '<span class="atencao">Não há cópia da gravação neste PC.</span>'}`;
	} catch (e) { if (CX.it === it) $('#cxPlano').textContent = e.message; }
};
$('#cxGerar').onclick = gerarTexto;
$('#cxObs').onkeydown = (e) => { if (e.key === 'Enter' && !$('#cxGerar').disabled) { e.preventDefault(); gerarTexto(); } };
$('#cxCopiar').onclick = async () => toast((await copiar($('#cxTexto').value)) ? 'Texto copiado.' : 'Não consegui copiar: selecione o texto e use Ctrl+C.');
$('#cxVoltar').onclick = () => $('#cxCancelar').close();
$('#cxCancelar').oncancel = (e) => { if (CX.ocupado) e.preventDefault(); };
$('#cxCancelar').onclose = () => { CX.pedido++; };
$('#cxConfirmar').onclick = async () => {
	const it = CX.it, texto = $('#cxTexto').value.trim();
	if (texto.length < 10) { toast('Escreva o texto para o supervisor antes de cancelar.'); $('#cxTexto').focus(); return; }
	const falta = $('#cxTexto').value.toLowerCase().indexOf('[completar]');
	if (falta >= 0) { toast('Preencha ou apague o trecho [completar] antes de cancelar.'); $('#cxTexto').focus(); $('#cxTexto').setSelectionRange(falta, falta + 11); return; }
	const copiou = await copiar(texto);
	CX.ocupado = true;
	const bs = [$('#cxConfirmar'), $('#cxVoltar'), $('#cxGerar')];
	for (const b of bs) b.disabled = true;
	$('#cxConfirmar').textContent = 'Cancelando…';
	for (const v of [$('#vEditado'), $('#vOriginal')]) { v.pause(); v.removeAttribute('src'); v.load(); } // solta os arquivos
	$('#vOriginal').dataset.src = '';
	try {
		const r = await api('/api/revisar/cancelar', {id: it.id, texto});
		CX.feito = true;
		$('#cxTitulo').textContent = `${it.nome} foi cancelado`;
		$('#cxSub').textContent = copiou ? 'O texto já está copiado: é só colar na conversa com o supervisor.' : 'Copie o texto e mande para o supervisor.';
		$('#cxObsBloco').hidden = true; $('#cxConfirmar').hidden = true; $('#cxVoltar').textContent = 'Fechar';
		$('#cxPlano').innerHTML = `<b>Saiu do Drive:</b><ul>${r.removidos.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${r.ficou.length ? `<span class="atencao">Não consegui tirar, apague à mão: ${esc(r.ficou.join(', '))}</span>` : ''}`;
		if (S.atual?.id === it.id) proximo(it.id);
		carregar();
	} catch (e) { toast(e.message); $('#cxPlano').innerHTML = `<span class="atencao">${esc(e.message)}</span>`; if (S.atual?.id === it.id) $('#vEditado').src = video(it, it.editado); }
	finally { CX.ocupado = false; for (const b of bs) b.disabled = false; $('#cxConfirmar').textContent = 'Cancelar vídeo e tirar das pastas'; }
};
const modoTexto = (re) => {
	$('#caixaReprovar').classList.toggle('reeditar', re);
	$('#rotTexto').textContent = re ? 'Instrução da reedição: mantenha como está ou altere' : 'O que precisa ser refeito?';
	$('#dicaTexto').textContent = re ? 'É o que o Claude vai seguir. Ao clicar em Reeditar agora, a edição começa.' : 'Enter pula linha. O pedido vai inteiro para o arquivo “o que refazer.txt” na pasta do vídeo.';
	$('#mandar').textContent = re ? 'Reeditar agora' : 'Mandar para reeditar';
	$('#mandar').className = `btn ${re ? 'aprovar' : 'perigo'}`;
	$('#cancelar').textContent = re ? 'Voltar' : 'Cancelar';
};
$('#reeditar').onclick = () => {
	const it = S.atual;
	if (it?.estado !== 'reeditar') return;
	if (it.reedicao?.rodando && !confirm('Este vídeo já foi mandado para reedição. Mandar de novo?')) return;
	modoTexto(true);
	$('#texto').value = it.nota || '';
	$('#caixaReprovar').hidden = false; $('#botoesDecidir').hidden = true; $('#texto').focus();
};
const reeditarAgora = async (it, texto) => {
	travar(true); $('#mandar').textContent = 'Mandando para o Claude…';
	try {
		for (const v of [$('#vEditado'), $('#vOriginal')]) v.pause();
		const r = await api('/api/revisar/reeditar', {id: it.id, texto});
		toast(`Reedição de ${it.nome} pedida. Quando ficar pronto, ele aparece em Reeditados.`);
		if (S.atual?.id === it.id) { fecharReprovar(); S.atual = {...it, id: r.para}; }
		await carregar();
	} catch (e) { toast(e.message); $('#mandar').textContent = 'Reeditar agora'; } finally { travar(false); }
};
const fecharReprovar = () => { $('#caixaReprovar').hidden = true; $('#botoesDecidir').hidden = false; $('#texto').value = ''; };
$('#reprovar').onclick = () => { modoTexto(false); $('#caixaReprovar').hidden = false; $('#botoesDecidir').hidden = true; $('#texto').focus(); };
$('#cancelar').onclick = fecharReprovar;
$('#mandar').onclick = async () => {
	const it = S.atual;
	const texto = $('#texto').value.trim();
	if (texto.length < 3) { $('#texto').focus(); toast('Escreva o que precisa ser refeito.'); return; }
	if (it.estado === 'reeditar') return reeditarAgora(it, texto);
	travar(true);
	try {
		$('#vEditado').pause(); $('#vOriginal').pause();
		$('#vEditado').removeAttribute('src'); $('#vOriginal').removeAttribute('src');
		await api('/api/revisar/reprovar', {id: it.id, texto});
		toast(`Reprovado: ${it.nome} foi para reeditar`);
		await carregar(it.id);
	} catch (e) { toast(e.message); $('#vEditado').src = video(it, it.editado); } finally { travar(false); }
};
$('#texto').onkeydown = (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('#mandar').click(); } };

// ---------- Filtros e lista ----------
$('#filtros').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; S.filtro = b.dataset.f; desenharLista(); };
$('#criadora').onchange = (e) => { S.criadora = e.target.value; desenharLista(); };
$('#lista').onclick = (e) => { const li = e.target.closest('li[data-id]'); if (li) abrir(S.itens.find((i) => i.id === li.dataset.id)); };
$('#verOriginal').onclick = () => { S.verOriginal = !S.verOriginal; lembrar('original', S.verOriginal ? '1' : '0'); desenharPaineis(); };
$('#verRoteiro').onclick = () => { S.verRoteiro = !S.verRoteiro; lembrar('roteiro', S.verRoteiro ? '1' : '0'); desenharPaineis(); };
$('#qualOriginal').onchange = () => desenharPaineis();

// Reprovado: some da posição antiga e volta como "Reeditar"; abre o próximo da lista.
// Sem "saiu": atualização (botão, a cada 30 s e ao voltar para a aba) com o que mudou direto no Drive.
let lendo = false;
const carregar = async (saiu) => {
	if (lendo) return;
	lendo = true;
	$('#atualizar').disabled = true;
	const antes = visiveis();
	const pos = antes.findIndex((x) => x.id === S.atual?.id);
	try {
		S.itens = (await api('/api/revisar/lista')).itens;
	} catch (e) {
		if (!S.itens.length) $('#lista').innerHTML = `<li class="carregando">${esc(e.message)}</li>`;
		else toast(e.message);
		return;
	} finally { lendo = false; $('#atualizar').disabled = false; }
	const cs = [...new Set(S.itens.map((i) => i.criadora))].sort((a, b) => a.localeCompare(b));
	if (S.criadora && !cs.includes(S.criadora)) S.criadora = '';
	$('#criadora').innerHTML = '<option value="">Todas as criadoras</option>' + cs.map((c) => `<option ${c === S.criadora ? 'selected' : ''}>${esc(c)}</option>`).join('');
	const vs = visiveis();
	if (saiu) { abrir(vs.filter((x) => x.estado !== 'reeditar' || S.filtro === 'reeditar')[Math.max(pos, 0)] ?? vs[0] ?? null); return; }
	if (!S.atual) { desenharLista(); return; }
	const mesmo = S.itens.find((x) => x.id === S.atual.id);
	if (mesmo) {
		// Continua lá: só troca os dados (pedido, originais) sem reiniciar o vídeo que está tocando.
		S.atual = mesmo;
		$('#nota').hidden = !mesmo.nota;
		$('#nota').textContent = notaDe(mesmo); mostrarMotivo(mesmo);
		desenharLista();
	} else if (!$('#caixaReprovar').hidden && $('#texto').value.trim()) {
		desenharLista(); // está escrevendo o pedido: não troca de vídeo no meio
		toast('Este vídeo foi movido no Drive. O pedido não será enviado.');
	} else {
		const postou = S.itens.some((x) => x.estado === 'postado' && x.nome === S.atual.nome);
		toast(postou ? `${S.atual.nome} saiu de videos prontos: agora está em Postados.` : `${S.atual.nome} foi movido direto no Drive e saiu da lista.`);
		abrir(vs[Math.min(Math.max(pos, 0), vs.length - 1)] ?? null);
	}
};
$('#atualizar').onclick = () => carregar();
setInterval(() => { if (!document.hidden) carregar(); }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) carregar(); });
if (!T) document.body.innerHTML = '<p style="padding:40px">Abra pelo botão “Revisar vídeos” do painel.</p>';
else { $('#voltar').href = `/#${T}`; carregar(); }

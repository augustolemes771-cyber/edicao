// Versão limpa do aftermovie do DJ Gabriel Allves (pedido de 21/12: "não quero efeitos com muita cor, aplique algum efeito
// no DJ, nas transições, algo pra dar mais dinamismo, sem firulas" + "efeitos que combinem com o estilo da música e as
// batidas"). Só as cores do vídeo; o único acréscimo é branco (flash, contorno, nome).
//  - festaBase (modo 'cheia'): desenha o video.mp4 enquadrado pelo foco de cada corte (cortes.json) e faz TUDO que mexe na
//    imagem: punch e tremor disparados pelos ataques REAIS do grave do mix (audio.json, de audio_batidas.py; força pela
//    energia do ataque), saltos de zoom acelerando nos builds (cortes visuais no riser/rufo), calma nos breaks, preto de 2
//    quadros antes dos drops (o mudo do mix), flash branco curto nos drops, as transições entre cortes (whip, empurrão, zoom
//    através, giro curto, flash, glitch discreto; 3 a 6 quadros, na batida) e o efeito no DJ: recorte RVM
//    (recorte-dj.webm, recorte_dj.py) que salta para a frente com o fundo escurecido e desfocado, rastro curto e, no
//    drop 2 (batida 52), contorno branco fino.
//  - festaNome (modo 'sobre'): GABRIEL ALLVES em branco, Anton (condensada grossa), entrada seca na batida.
// Tudo é calculado pelo quadro GLOBAL G (cena.de + frame). Sem Math.random.
import React, {useMemo} from 'react';
import {
	AbsoluteFill,
	Freeze,
	getInputProps,
	getRemotionEnvironment,
	getStaticFiles,
	OffthreadVideo,
	random,
	Sequence,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import type {CenaPeca, Pecas} from '../../pecas/peca';
import {anton} from '../../motor/tema';
import dadosCortes from './cortes.json';
import audio from './audio.json';

// ------------------------------------------------------------------------------------------------ grade e cortes
const BPM = 135;
const PASTA = 'projetos/festa-2112-0122';
const VIDEO = 'video.mp4';

type Zoom = {tipo: 'linear'; z0: number; z1: number} | {tipo: 'punch'; z0: number; z1: number; em: number} | {tipo: 'degraus'; z: number[]};
type Corte = {i: number; batida: number; batidas: number; q0: number; q1: number; vel: number; foco: [number, number]; zoom: Zoom; transicao: string; efeitos: string; zoomTexto?: string};
const CORTES = (dadosCortes.cortes as unknown as Corte[]).slice().sort((a, b) => a.q0 - b.q0);
const TOTAL = (dadosCortes as {quadros: number}).quadros;
const DROPS = (dadosCortes as {drops: number[]}).drops;

const qb = (b: number) => Math.round((b * 60 * 30) / BPM);
const INDICE: number[] = (() => {
	const r: number[] = [];
	let k = 0;
	for (let q = 0; q < Math.max(TOTAL, CORTES[CORTES.length - 1].q1); q++) {
		while (k + 1 < CORTES.length && CORTES[k + 1].q0 <= q) k++;
		r.push(k);
	}
	return r;
})();
const corteEm = (G: number) => CORTES[INDICE[Math.max(0, Math.min(INDICE.length - 1, G))]];
const ultima = (G: number, passo = 1) => {
	let k = Math.floor((G * BPM) / 60 / 30 / passo);
	while (qb((k + 1) * passo) <= G) k++;
	while (k > 0 && qb(k * passo) > G) k--;
	return {k: k * passo, idade: G - qb(k * passo)};
};

const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const saiCubica = (t: number) => 1 - (1 - lim(t)) ** 3;
const entraCubica = (t: number) => lim(t) ** 3;
const suave = (t: number) => -(Math.cos(Math.PI * lim(t)) - 1) / 2;
const dentro = (G: number, a: number, b: number) => G >= a && G < b;

// ------------------------------------------------------------------------------------------------ áudio real (audio.json)
// grave: [quadro, força 0-1] dos ataques do bumbo/grave; energia: nível do grave por quadro (0-1).
const GRAVE = audio.grave as [number, number][];
const ENERGIA = audio.energia as number[];
const energiaEm = (G: number) => ENERGIA[lim(G, 0, ENERGIA.length - 1)] ?? 0;
const NOS_DROPS = DROPS.map((d) => qb(d));
// Ataque mais recente (até 6 quadros atrás) com força >= mínimo. Os drops valem 1.
const ataqueEm = (G: number, minimo: number) => {
	for (const q of NOS_DROPS) if (G - q >= 0 && G - q < 6) return {idade: G - q, forca: 1};
	let melhor: {idade: number; forca: number} | null = null;
	for (const [q, f] of GRAVE) {
		if (q > G) break;
		if (G - q < 6 && f >= minimo) melhor = {idade: G - q, forca: f};
	}
	return melhor;
};
const forcaPerto = (G: number, raio = 2) => {
	let f = 0;
	for (const [q, v] of GRAVE) if (Math.abs(q - G) <= raio) f = Math.max(f, v);
	if (NOS_DROPS.includes(G)) f = 1;
	return f;
};

// ------------------------------------------------------------------------------------------------ seções da música (mix.py)
// Builds (riser/rufo): saltos de zoom que aceleram (1 batida -> 1/2 -> 1/4), como cortes. Breaks: sem punch nem tremor.
const BUILDS: [number, number][] = [
	[10, 14],
	[38, 39.75],
	[49, 51.75],
	[84, 87],
];
const CALMA: [number, number][] = [
	[15.5, 16],
	[36, 38],
	[48, 49],
	[80, 84],
	[124, 128],
];
const emCalma = (G: number) => CALMA.some(([a, b]) => dentro(G, qb(a), qb(b)));
const saltoBuild = (G: number) => {
	for (const [b0, b1] of BUILDS) {
		if (!dentro(G, qb(b0), qb(b1))) continue;
		const L = b1 - b0;
		const b = (G * BPM) / 60 / 30 - b0;
		// passo: 1 batida na 1ª metade, 1/2 no 3º quarto, 1/4 no fim
		let k = 0;
		const m1 = L / 2;
		const m2 = (L * 3) / 4;
		if (b < m1) k = Math.floor(b);
		else if (b < m2) k = Math.floor(m1) + Math.floor((b - m1) * 2);
		else k = Math.floor(m1) + Math.floor((m2 - m1) * 2) + Math.floor((b - m2) * 4);
		const ciclo = [1, 1.07, 1.14, 1.04];
		return {z: ciclo[k % ciclo.length], prog: lim(b / L)};
	}
	return null;
};

// ------------------------------------------------------------------------------------------------ zoom de cada corte
const zoomDoCorte = (c: Corte, G: number) => {
	const n = c.q1 - c.q0;
	const a = G - c.q0;
	const p = lim(a / Math.max(1, n - 1));
	const z = c.zoom;
	if (z.tipo === 'punch') {
		const e = Math.round(z.em * 30);
		if (a < e) return z.z0;
		return lerp(z.z0, z.z1, saiCubica((a - e + 1) / 3));
	}
	if (z.tipo === 'degraus') {
		const L = z.z.length;
		let k = 0;
		for (let j = 1; j < L; j++) if (qb(c.batida + (j * c.batidas) / L) <= G) k = j;
		if (k === 0) return z.z[0];
		const t = G - qb(c.batida + (k * c.batidas) / L);
		return lerp(z.z[k - 1], z.z[k], saiCubica((t + 1) / 2));
	}
	if (c.i === 19 || /vácuo/.test(c.zoomTexto ?? '')) {
		const qf = qb(15.5);
		if (G < qf) return z.z0;
		return lerp(z.z0, z.z1, saiCubica((G - qf + 1) / 4));
	}
	const m = /em (\d+) quadros/.exec(c.zoomTexto ?? '');
	if (m) return lerp(z.z0, z.z1, saiCubica(a / Number(m[1])));
	if (z.z1 < z.z0) return lerp(z.z0, z.z1, saiCubica(p));
	if (z.z1 / z.z0 >= 1.3) return lerp(z.z0, z.z1, entraCubica(p));
	return lerp(z.z0, z.z1, suave(p));
};

// punch no ataque real do grave: amplitude pela força do ataque (drop = 1)
const punchDe = (G: number) => {
	if (emCalma(G)) return 0;
	const at = ataqueEm(G, 0.45);
	if (!at || at.idade >= 5) return 0;
	let amp = 0.012 + 0.05 * at.forca ** 2;
	if (G >= qb(120)) amp *= 0.5;
	else if (corteEm(G).vel < 1) amp *= 0.6;
	return amp * (1 - at.idade / 5) ** 2;
};
// tremor só nos graves fortes com o grave alto (energia), maior nos drops
const tremorDe = (G: number) => {
	if (emCalma(G)) return 0;
	let amp = 0;
	for (const q of NOS_DROPS) {
		const idade = G - q;
		if (idade >= 0 && idade < 7) amp = Math.max(amp, (q === qb(52) ? 20 : 14) * (1 - idade / 7));
	}
	const at = ataqueEm(G, 0.75);
	if (at && at.idade < 4 && energiaEm(G) > 0.7) amp = Math.max(amp, (4 + 10 * (at.forca - 0.75) * 4) * (1 - at.idade / 4));
	if (G >= qb(120)) amp *= 0.5;
	return amp;
};

type Quadro = {s: number; tx: number; ty: number};
/** Enquadramento do vídeo no quadro G como se fosse o corte c (para as camadas congeladas das transições). */
const enquadrar = (G: number, c: Corte, W: number, H: number, comPulso = true): Quadro => {
	let s = zoomDoCorte(c, G);
	if (comPulso) {
		s *= 1 + punchDe(G);
		const sb = saltoBuild(G);
		if (sb) s *= sb.z;
		const amp = tremorDe(G);
		if (amp > 0) s = Math.max(s, 1 + (2 * (amp + 2)) / W);
	}
	const [fx, fy] = c.foco;
	const mx = s > 1 ? ((s - 1) * W) / 2 : 0;
	const my = s > 1 ? ((s - 1) * H) / 2 : 0;
	return {s, tx: lim((0.5 - fx) * W * s, -mx, mx), ty: lim((0.5 - fy) * H * s, -my, my)};
};

// ------------------------------------------------------------------------------------------------ transições
type TipoTr = 'whip' | 'empurra' | 'zoom' | 'giro' | 'flash' | 'glitch';
type Tr = {q: number; tipo: TipoTr; dir?: 'esq' | 'dir' | 'cima' | 'baixo'; giro?: 1 | -1; forca?: number};
const T = (b: number, tipo: TipoTr, extra: Partial<Tr> = {}): Tr => ({q: qb(b), tipo, ...extra});
// Uma por corte escolhido, sempre no quadro do corte (na batida). Drops, cortes de meia batida, stutter, builds e o início
// dos saltos do DJ ficam secos (o punch do grave já dá o impacto).
const TRANSICOES: Tr[] = [
	T(4, 'glitch'),
	T(6, 'zoom'),
	T(8, 'empurra', {dir: 'cima'}),
	T(10, 'giro', {giro: 1}),
	T(11, 'whip', {dir: 'dir'}),
	T(18, 'whip', {dir: 'cima'}),
	T(19, 'giro', {giro: -1}),
	T(23, 'flash', {forca: 0.5}),
	T(26, 'empurra', {dir: 'dir'}),
	T(27, 'zoom'),
	T(29, 'glitch'),
	T(32, 'empurra', {dir: 'cima'}),
	T(34, 'giro', {giro: 1}),
	T(36, 'flash', {forca: 0.35}),
	T(42, 'whip', {dir: 'esq'}),
	T(43, 'empurra', {dir: 'cima'}),
	T(44, 'zoom'),
	T(46, 'giro', {giro: -1}),
	T(47, 'whip', {dir: 'dir'}),
	T(48, 'zoom'),
	T(54, 'empurra', {dir: 'esq'}),
	T(58, 'giro', {giro: 1}),
	T(59, 'whip', {dir: 'cima'}),
	T(60, 'zoom'),
	T(62, 'zoom'),
	T(64, 'whip', {dir: 'esq'}),
	T(65, 'empurra', {dir: 'cima'}),
	T(67, 'glitch'),
	T(68, 'flash', {forca: 0.35}),
	T(70, 'whip', {dir: 'dir'}),
	T(72, 'empurra', {dir: 'esq'}),
	T(76, 'zoom'),
	T(78, 'giro', {giro: -1}),
	T(82, 'flash', {forca: 0.3}),
	T(83, 'empurra', {dir: 'cima'}),
	T(92, 'whip', {dir: 'esq'}),
	T(94, 'zoom'),
	T(96, 'empurra', {dir: 'cima'}),
	T(98, 'giro', {giro: 1}),
	T(102, 'glitch'),
	T(104, 'zoom'),
	T(106, 'whip', {dir: 'dir'}),
	T(108, 'empurra', {dir: 'esq'}),
	T(110, 'giro', {giro: -1}),
	T(112, 'whip', {dir: 'cima'}),
	T(114, 'zoom'),
];
// janela de cada tipo em quadros relativos ao corte: [início, fim) com o corte em 0
const JANELA: Record<TipoTr, [number, number]> = {whip: [-3, 3], empurra: [-1, 4], zoom: [-3, 2], giro: [-3, 3], flash: [-1, 2], glitch: [-2, 2]};
const trEm = (G: number) => TRANSICOES.find((t) => G - t.q >= JANELA[t.tipo][0] && G - t.q < JANELA[t.tipo][1]) ?? null;

// Movimento extra de uma camada (por cima do enquadramento): deslocamento, giro, escala, borrões e brilho.
type Mov = {dx: number; dy: number; rot: number; k: number; dirBlur: [number, number] | null; blur: number; brilho: number; glitch: number};
const PARADO: Mov = {dx: 0, dy: 0, rot: 0, k: 1, dirBlur: null, blur: 0, brilho: 1, glitch: 0};
const vetor = (d: Tr['dir']): [number, number] => (d === 'esq' ? [-1, 0] : d === 'dir' ? [1, 0] : d === 'cima' ? [0, -1] : [0, 1]);

// Velocidade medida dos whips naturais da câmera (correlação de fase no video.mp4, px por quadro numa cópia de 90 px).
const WHIP: Record<number, [number, number]> = {};
const medir = (q0: number, v: [number, number][]) => v.forEach((x, i) => (WHIP[q0 + i] = x));
medir(401, [[3, -1], [3, -1], [3, -1], [3, -1], [2, -1], [2, -1], [2, -1], [2, -1], [2, -1], [2, -1], [1, -1], [1, -1], [1, 0], [1, -1], [1, 0], [1, 0], [1, 0], [1, 0], [1, 0], [1, 0], [1, 0], [2, 0], [2, 0], [2, 0], [2, 1], [2, 1]]);
medir(733, [[-5, -4], [-5, -4], [-4, -4], [-3, -3], [-3, -3], [-3, -3], [-2, -3], [-2, -3], [-2, -3], [-2, -3], [-2, -3], [-1, -2], [-1, -2], [-1, -2], [0, -2], [0, -2], [-1, -2], [-1, -2], [-1, -1], [-1, -1]]);
medir(1053, [[1, 0], [2, 0], [2, 0], [3, 0], [3, 0], [4, 0], [5, 0], [7, -1], [6, 0], [7, 0], [9, 0], [9, 0], [9, 0], [11, 0]]);

// ------------------------------------------------------------------------------------------------ efeito no DJ (recorte RVM)
// recorte-dj.webm: janelas de 20 quadros emendadas, na ordem de JANELAS em recorte_dj.py. ini = quadro em que o salto
// começa (ataque real do grave mais forte no começo da janela); recorte = faixa x do quadro onde fica o DJ (tira vizinhos
// que o RVM também pegou); contorno = contorno branco fino.
const N_REC = 20;
const JANELAS_REC = [213, 267, 533, 693, 827, 1200, 1333, 1547];
// fundo: faixa (y de 0 a 1) em que o recorte some de cima para baixo (mesa, pernas e fumaça no pé do quadro não saltam)
type Salto = {j0: number; ini: number; contorno: boolean; clip: [number, number][]; ancoraY: number; fundo?: [number, number]};
const RET = (x0: number, x1: number): [number, number][] => [[x0, 0], [x1, 0], [x1, 1], [x0, 1]];
const SALTOS: Salto[] = [
	{j0: 267, ini: 267, contorno: false, clip: RET(0, 0.92), ancoraY: 0.7},
	{j0: 533, ini: 533, contorno: false, clip: RET(0, 1), ancoraY: 0.7},
	{j0: 693, ini: 693, contorno: true, clip: RET(0, 1), ancoraY: 0.7, fundo: [0.74, 0.86]},
	{j0: 827, ini: 834, contorno: false, clip: RET(0, 1), ancoraY: 0.72},
	{j0: 1200, ini: 1202, contorno: false, clip: RET(0.31, 1), ancoraY: 0.72},
	{j0: 1333, ini: 1334, contorno: false, clip: RET(0, 1), ancoraY: 0.72, fundo: [0.8, 0.92]},
	{j0: 1547, ini: 1548, contorno: false, clip: RET(0, 0.8), ancoraY: 0.72},
];
/** Quanto o DJ está "para a frente" (0-1) no quadro relativo f de um salto com d quadros: sobe em 3, segura, volta em 7. */
const saltoP = (f: number, d: number) => {
	if (f < 0 || f >= d) return 0;
	if (f < 3) return saiCubica((f + 1) / 3);
	const volta = d - 8;
	if (f < volta) return 1;
	return 1 - suave((f - volta + 1) / 7);
};
const saltoEm = (G: number) => {
	const s = SALTOS.find((x) => dentro(G, x.ini, x.j0 + N_REC));
	if (!s) return null;
	const d = s.j0 + N_REC - s.ini;
	const f = G - s.ini;
	const forca = 0.6 + 0.4 * forcaPerto(s.ini);
	return {s, f, d, forca, P: saltoP(f, d), idx: JANELAS_REC.indexOf(s.j0)};
};

// ------------------------------------------------------------------------------------------------ fonte (cópia leve no Studio)
const leveNoRender = () => {
	try {
		return (getInputProps() as {leve?: boolean}).leve === true;
	} catch {
		return false;
	}
};
const useFonte = () =>
	useMemo(() => {
		const {isStudio, isRendering, isPlayer} = getRemotionEnvironment();
		const leve = `${PASTA}/_leve/${VIDEO.replace(/\.[^.]+$/, '.mp4')}`;
		if (isRendering) return staticFile(leveNoRender() ? leve : `${PASTA}/${VIDEO}`);
		if (isPlayer) return staticFile(leve);
		if (!isStudio) return staticFile(`${PASTA}/${VIDEO}`);
		const arquivos = getStaticFiles();
		const versao = (nome: string) => {
			const a = arquivos.find((f) => f.name === nome);
			return a ? `${staticFile(nome)}?v=${a.lastModified}` : null;
		};
		return versao(leve) ?? versao(`${PASTA}/${VIDEO}`) ?? staticFile(`${PASTA}/${VIDEO}`);
	}, []);

// ------------------------------------------------------------------------------------------------ desenho
const GRAO = `url("data:image/svg+xml;utf8,${encodeURIComponent(
	"<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 1 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>",
).replace(/%2523/g, '%23')}")`;
const ESTILO_VIDEO: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover'};
const COR = 'contrast(1.06) saturate(1.04)';

const FiltrosMov: React.FC<{id: string; m: Mov; G: number}> = ({id, m, G}) => (
	<svg width={0} height={0} style={{position: 'absolute'}}>
		<defs>
			{m.dirBlur && (
				<filter id={`${id}-dir`} x="-5%" y="-5%" width="110%" height="110%">
					<feGaussianBlur stdDeviation={`${m.dirBlur[0].toFixed(1)} ${m.dirBlur[1].toFixed(1)}`} edgeMode="duplicate" />
				</filter>
			)}
			{m.glitch > 0 && (
				<filter id={`${id}-gl`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
					<feTurbulence type="fractalNoise" baseFrequency="0.00001 0.018" numOctaves={1} seed={Math.floor(random(`gs-${G}`) * 999)} result="t" />
					<feComponentTransfer in="t" result="q">
						<feFuncR type="discrete" tableValues="0.5 0.5 0.2 0.5 0.8 0.5 0.5 0.5 0.35 0.5" />
					</feComponentTransfer>
					<feColorMatrix in="q" type="matrix" values="1 0 0 0 0  0 0 0 0 0.5  0 0 0 0 0  0 0 0 0 1" result="m" />
					<feDisplacementMap in="SourceGraphic" in2="m" scale={m.glitch * 2} xChannelSelector="R" yChannelSelector="G" />
				</filter>
			)}
		</defs>
	</svg>
);
const filtroMov = (id: string, m: Mov) =>
	[m.glitch > 0 ? `url(#${id}-gl)` : '', m.dirBlur ? `url(#${id}-dir)` : '', m.blur > 0.2 ? `blur(${m.blur.toFixed(2)}px)` : '', m.brilho !== 1 ? `brightness(${m.brilho.toFixed(3)})` : '']
		.filter(Boolean)
		.join(' ') || undefined;

/** Uma camada de vídeo: enquadramento (q) dentro do movimento da transição (m). */
const Camada: React.FC<{id: string; q: Quadro; m: Mov; G: number; tremor: [number, number]; children: React.ReactNode}> = ({id, q, m, G, tremor, children}) => (
	<AbsoluteFill style={{overflow: 'hidden'}}>
		<FiltrosMov id={id} m={m} G={G} />
		<AbsoluteFill
			style={{
				transform: `translate(${(m.dx + tremor[0]).toFixed(2)}px, ${(m.dy + tremor[1]).toFixed(2)}px) rotate(${m.rot.toFixed(3)}deg) scale(${m.k.toFixed(4)})`,
				transformOrigin: '50% 50%',
				filter: filtroMov(id, m),
			}}
		>
			<AbsoluteFill style={{transform: `translate(${q.tx.toFixed(2)}px, ${q.ty.toFixed(2)}px) scale(${q.s.toFixed(4)})`, transformOrigin: '50% 50%'}}>{children}</AbsoluteFill>
		</AbsoluteFill>
	</AbsoluteFill>
);

/** O recorte do DJ (uma cópia), com escala própria em volta da âncora (pés/tronco), por cima do fundo. */
const RecorteDJ: React.FC<{
	src: string;
	idx: number;
	de: number; // quadro local (da cena) em que a janela começa
	escala: number;
	ox: number;
	oy: number;
	opacidade: number;
	clip: string;
	fundo: [number, number];
	filtro?: string;
}> = ({src, idx, de, escala, ox, oy, opacidade, clip, fundo, filtro}) => {
	const mask = `linear-gradient(to bottom, #000 ${(fundo[0] * 100).toFixed(1)}%, transparent ${(fundo[1] * 100).toFixed(1)}%)`;
	return (
	<AbsoluteFill style={{transform: `scale(${escala.toFixed(4)})`, transformOrigin: `${(ox * 100).toFixed(1)}% ${(oy * 100).toFixed(1)}%`, opacity: opacidade, filter: filtro}}>
		<Sequence from={de} durationInFrames={N_REC} layout="none">
			<OffthreadVideo src={src} transparent muted trimBefore={idx * N_REC} style={{...ESTILO_VIDEO, position: 'absolute', inset: 0, clipPath: clip, WebkitMaskImage: mask, maskImage: mask, filter: `url(#alfa-dj) ${COR} brightness(0.95)`}} />
		</Sequence>
	</AbsoluteFill>
	);
};

const Base: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const frame = useCurrentFrame();
	const {fps, width: W, height: H} = useVideoConfig();
	const fonte = useFonte();
	const inicio = Math.round(cena.de * fps);
	const G = Math.round((cena.de + frame / fps) * fps);
	const id = `fc${inicio}`;
	const c = corteEm(G);

	// preto de 2 quadros antes dos drops (o mudo de 1/4 de batida do mix)
	if (DROPS.filter((d) => d > 0).some((d) => G === qb(d) - 2 || G === qb(d) - 1)) return <AbsoluteFill style={{backgroundColor: '#000'}} />;

	const amp = tremorDe(G);
	const tremor: [number, number] = amp ? [amp * (random(`tx-${G}`) * 2 - 1), amp * (random(`ty-${G}`) * 2 - 1)] : [0, 0];

	// ----- cor por trecho (só brilho, contraste, saturação do próprio vídeo)
	const a = G - c.q0;
	const p = lim(a / Math.max(1, c.q1 - c.q0 - 1));
	let brilho = 1;
	let saturacao = 1;
	let cinza = 0;
	let desfoque = 0;
	if (/dessatura[çc][ãa]o (\d+)%/.test(c.efeitos)) saturacao = 1 - Number(/dessatura[çc][ãa]o (\d+)%/.exec(c.efeitos)![1]) / 100;
	if (/[Pp]reto e branco progressivo/.test(c.efeitos)) cinza = p ** 1.4;
	if (/[Cc]or volta saturada/.test(c.efeitos)) saturacao = lerp(1.25, 1, saiCubica(a / 14));
	if (c.batida >= 120) {
		const escuro = /65%/.test(c.efeitos) ? 0.35 : 0.45;
		const anterior = c.batida >= 124 ? 0.45 : 1;
		brilho = lerp(anterior, escuro, saiCubica(a / 10));
		desfoque = c.batida >= 124 ? lerp(5, 9, p) : lerp(0, 5, suave(p));
	}
	const corCorte = `${COR} brightness(${brilho.toFixed(3)}) saturate(${saturacao.toFixed(3)})${cinza > 0.01 ? ` grayscale(${cinza.toFixed(3)})` : ''}${desfoque > 0.2 ? ` blur(${desfoque.toFixed(2)}px)` : ''}`;

	// ----- flash branco: drops (impacto), estrobos do build, stutter
	let flash = 0;
	for (const q of NOS_DROPS) {
		const idade = G - q;
		if (idade === 0) flash = Math.max(flash, q === 0 ? 1 : 0.6);
		if (idade === 1) flash = Math.max(flash, q === 0 ? 0.55 : 0.22);
	}
	for (const [b0, b1] of [
		[12, 14],
		[84, 86.5],
	]) {
		if (!dentro(G, qb(b0), qb(b1))) continue;
		const {k, idade} = ultima(G, 0.5);
		if (idade === 0) flash = Math.max(flash, lerp(0.1, 0.35, (k - b0) / (b1 - b0)));
	}
	for (const q of [...[15, 16, 17, 18].map((i) => CORTES.find((x) => x.i === i)!.q0), ...[87, 87.25, 87.5, 87.75].map(qb)]) {
		const idade = G - q;
		if (idade === 0) flash = Math.max(flash, 0.28);
	}
	if (G >= TOTAL - 6) flash = Math.max(flash, ((G - (TOTAL - 6) + 1) / 6) ** 2);

	// ----- transição ativa
	const tr = trEm(G);
	const live = (key: string, extra?: React.CSSProperties) => (
		<OffthreadVideo key={key} src={fonte} trimBefore={inicio} muted style={{...ESTILO_VIDEO, filter: corCorte, ...extra}} />
	);
	const congelado = (q: number, cor: string) => (
		<Freeze frame={q - inicio}>
			<OffthreadVideo src={fonte} trimBefore={inicio} muted style={{...ESTILO_VIDEO, filter: cor}} />
		</Freeze>
	);
	const corDe = (cc: Corte) => {
		let sat = 1;
		if (/dessatura[çc][ãa]o (\d+)%/.test(cc.efeitos)) sat = 1 - Number(/dessatura[çc][ãa]o (\d+)%/.exec(cc.efeitos)![1]) / 100;
		return `${COR} saturate(${sat.toFixed(3)})`;
	};

	let corpo: React.ReactNode;
	if (tr && (tr.tipo === 'whip' || tr.tipo === 'empurra') && tr.q - 1 >= inicio) {
		// duas camadas: a que sai (ao vivo até o corte, depois congelada no último quadro) e a que entra (congelada no
		// primeiro quadro antes do corte, depois ao vivo), deslizando juntas na direção do movimento
		const [j0, j1] = JANELA[tr.tipo];
		const n = j1 - j0;
		const t = tr.tipo === 'whip' ? suave((G - tr.q - j0 + 1) / n) : saiCubica((G - tr.q - j0 + 1) / n);
		const [ux, uy] = vetor(tr.dir);
		const L = ux !== 0 ? W : H;
		const borrao = (tr.tipo === 'whip' ? 46 : 16) * Math.sin(Math.PI * lim((G - tr.q - j0 + 0.5) / n));
		const db: [number, number] = [Math.abs(ux) * borrao, Math.abs(uy) * borrao];
		const cSai = corteEm(tr.q - 1);
		const cEnt = corteEm(tr.q);
		const antes = G < tr.q;
		const mSai: Mov = {...PARADO, dx: ux * L * t, dy: uy * L * t, dirBlur: borrao > 1 ? db : null};
		const mEnt: Mov = {...PARADO, dx: -ux * L * (1 - t), dy: -uy * L * (1 - t), dirBlur: borrao > 1 ? db : null};
		corpo = (
			<>
				<Camada id={`${id}a`} q={enquadrar(antes ? G : tr.q - 1, cSai, W, H)} m={mSai} G={G} tremor={[0, 0]}>
					{antes ? live('v') : congelado(tr.q - 1, corDe(cSai))}
				</Camada>
				<Camada id={`${id}b`} q={enquadrar(antes ? tr.q : G, cEnt, W, H)} m={mEnt} G={G} tremor={[0, 0]}>
					{antes ? congelado(tr.q, corDe(cEnt)) : live('v')}
				</Camada>
			</>
		);
	} else {
		// uma camada: movimento da transição de um quadro só, whip natural e o salto do DJ
		const m: Mov = {...PARADO};
		if (tr) {
			const d = G - tr.q; // < 0 saindo, >= 0 entrando
			const u = d < 0 ? (d - JANELA[tr.tipo][0] + 1) / -JANELA[tr.tipo][0] : 1 - d / JANELA[tr.tipo][1]; // força 0-1, máxima no corte
			if (tr.tipo === 'zoom') {
				m.k = d < 0 ? 1 + 0.55 * u * u : 1 + 0.4 * u * u;
				m.blur = 9 * u;
				m.brilho = 1 + 0.18 * u;
			} else if (tr.tipo === 'giro') {
				const g = tr.giro ?? 1;
				m.rot = d < 0 ? g * 9 * u * u : -g * 9 * u * u;
				m.k = 1 + 0.3 * u * u;
				m.blur = 6 * u;
			} else if (tr.tipo === 'flash') {
				if (d === 0) flash = Math.max(flash, tr.forca ?? 0.5);
				if (d === 1) flash = Math.max(flash, (tr.forca ?? 0.5) * 0.35);
				if (d === -1) flash = Math.max(flash, (tr.forca ?? 0.5) * 0.3);
				m.k = d >= 0 ? 1 + 0.05 * u : 1;
			} else if (tr.tipo === 'glitch') {
				m.glitch = 14 + 10 * random(`gl-${G}`);
				m.dx = (random(`gx-${G}`) - 0.5) * 24;
				m.k = 1.03;
				m.brilho = 1.06;
			}
		}
		const w = WHIP[G];
		if (w) {
			const vx = Math.abs(w[0]) * 12;
			const vy = Math.abs(w[1]) * 12;
			if (vx + vy > 20) m.dirBlur = [Math.min(40, vx * 0.42), Math.min(40, vy * 0.42)];
		}
		const sa = saltoEm(G);
		const q = enquadrar(G, c, W, H);
		if (sa && sa.P > 0.001) {
			const {s, P, forca, f, d, idx} = sa;
			const rec = staticFile(`${PASTA}/recorte-dj.webm`);
			const de = s.j0 - inicio;
			const clip = `polygon(${s.clip.map(([x, y]) => `${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%`).join(', ')})`;
			const e = 0.085 * forca; // quanto o DJ cresce
			const ox = c.foco[0];
			const contorno = s.contorno ? lim(Math.min((f + 1) / 2, (d - 1 - f) / 4)) : 0;
			const rastro = (k: number) => saltoP(f - k, d);
			corpo = (
				<Camada id={id} q={q} m={m} G={G} tremor={tremor}>
					{/* fundo recua (parallax), escurece e desfoca */}
					<AbsoluteFill style={{transform: `scale(${(1 - 0.035 * P).toFixed(4)})`, transformOrigin: '50% 50%', filter: `brightness(${(1 - 0.5 * P).toFixed(3)}) blur(${(7 * P).toFixed(2)}px)`}}>
						{live('v')}
					</AbsoluteFill>
					<svg width={0} height={0} style={{position: 'absolute'}}>
						{/* tira a fumaça e as franjas semitransparentes do RVM (alfa < ~0,3 some) */}
						<filter id="alfa-dj" colorInterpolationFilters="sRGB">
							<feGaussianBlur in="SourceAlpha" stdDeviation={1.4} result="b" />
							<feComponentTransfer in="b" result="a">
								<feFuncA type="table" tableValues="0 0 0.2 0.8 1 1" />
							</feComponentTransfer>
							<feComposite in="SourceGraphic" in2="a" operator="in" />
						</filter>
					</svg>
					{/* rastro curto: duas cópias atrasadas e apagadas, só enquanto ele se move */}
					{[2, 1].map((k) => {
						const pk = rastro(k);
						const op = Math.abs(P - pk) > 0.05 ? (k === 1 ? 0.38 : 0.18) : 0;
						return op > 0 ? <RecorteDJ key={k} src={rec} idx={idx} de={de} escala={1 + e * pk} ox={ox} oy={s.ancoraY} opacidade={op} clip={clip} fundo={s.fundo ?? [0.84, 0.97]} /> : null;
					})}
					<RecorteDJ
						src={rec}
						idx={idx}
						de={de}
						escala={1 + e * P}
						ox={ox}
						oy={s.ancoraY}
						opacidade={1}
						clip={clip}
						fundo={s.fundo ?? [0.84, 0.97]}
						filtro={contorno > 0.01 ? `url(#${id}-ct)` : undefined}
					/>
					{contorno > 0.01 && (
						<svg width={0} height={0} style={{position: 'absolute'}}>
							<filter id={`${id}-ct`} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
								<feComponentTransfer in="SourceAlpha" result="a">
									<feFuncA type="discrete" tableValues="0 0 0 1 1" />
								</feComponentTransfer>
								<feGaussianBlur in="a" stdDeviation={1.2} result="as" />
								<feMorphology in="as" operator="dilate" radius={1.6} result="d0" />
								<feGaussianBlur in="d0" stdDeviation={0.9} result="d" />
								<feFlood floodColor="#FFFFFF" floodOpacity={contorno * 0.8} />
								<feComposite in2="d" operator="in" result="o" />
								<feMerge>
									<feMergeNode in="o" />
									<feMergeNode in="SourceGraphic" />
								</feMerge>
							</filter>
						</svg>
					)}
				</Camada>
			);
		} else {
			corpo = (
				<Camada id={id} q={q} m={m} G={G} tremor={tremor}>
					{live('v')}
				</Camada>
			);
		}
	}

	// dissolve real nas batidas 120 e 124: o último quadro do corte que sai some por cima do que entra
	const dis = [
		{c: CORTES.find((x) => x.i === 84)!, n: 6},
		{c: CORTES.find((x) => x.i === 85)!, n: 8},
	].find(({c: cc, n}) => dentro(G, cc.q0, cc.q0 + n) && cc.q0 - 1 >= inicio);

	// vinheta: respira no contratempo; aperta no build (tensão) e fica fixa na calma
	const sb = saltoBuild(G);
	const meio = ultima(G, 0.5);
	const contra = meio.k % 1 !== 0 && meio.idade < 6 ? 1 - meio.idade / 6 : 0;
	let vinheta = emCalma(G) ? 0.5 : 0.34 + 0.12 * contra;
	if (sb) vinheta = lerp(0.4, 0.62, sb.prog);
	if (c.batida >= 120) vinheta = 0.55;
	const vacuo = dentro(G, qb(15.5), qb(16) - 2) ? saiCubica((G - qb(15.5) + 1) / (qb(16) - 2 - qb(15.5))) : 0;

	return (
		<AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
			<svg width={0} height={0} style={{position: 'absolute'}}>
				<filter id={`${id}-alta`} colorInterpolationFilters="sRGB">
					<feComponentTransfer>
						{(['feFuncR', 'feFuncG', 'feFuncB'] as const).map((F) => (
							<F key={F} type="table" tableValues="0 0.25 0.5 0.73 0.9" />
						))}
					</feComponentTransfer>
				</filter>
			</svg>
			<AbsoluteFill style={{filter: `url(#${id}-alta)`}}>
				{corpo}
				{dis && (
					<AbsoluteFill style={{opacity: 1 - suave((G - dis.c.q0 + 1) / (dis.n + 1))}}>
						<Camada id={`${id}s`} q={enquadrar(dis.c.q0 - 1, corteEm(dis.c.q0 - 1), W, H, false)} m={PARADO} G={G} tremor={[0, 0]}>
							{congelado(dis.c.q0 - 1, `${COR} brightness(${dis.c.batida >= 124 ? 0.45 : 1})`)}
						</Camada>
					</AbsoluteFill>
				)}
			</AbsoluteFill>
			<AbsoluteFill
				style={{
					backgroundImage: GRAO,
					backgroundSize: '240px 240px',
					backgroundPosition: `${Math.floor(random(`gx-${G}`) * 240)}px ${Math.floor(random(`gy-${G}`) * 240)}px`,
					opacity: 0.06,
					mixBlendMode: 'overlay',
				}}
			/>
			<AbsoluteFill style={{background: `radial-gradient(ellipse 78% 62% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,${vinheta.toFixed(3)}) 100%)`}} />
			{vacuo > 0 && <AbsoluteFill style={{background: `radial-gradient(ellipse ${lerp(80, 46, vacuo)}% ${lerp(80, 46, vacuo) * 0.62}% at 50% 36%, rgba(0,0,0,0) 35%, rgba(0,0,0,${(0.45 + 0.4 * vacuo).toFixed(3)}) 100%)`}} />}
			{flash > 0 && <AbsoluteFill style={{backgroundColor: '#FFFFFF', opacity: flash}} />}
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------------------------------------ nome
// GABRIEL pequeno e espaçado em cima de ALLVES grande. Entrada seca: GABRIEL na batida, ALLVES meia batida depois, cada um
// num estalo de 2 quadros (escala 1,12 -> 1). Pulso leve nos ataques fortes do grave. Saída seca na batida final da janela.
type Aparicao = {b0: number; b1: number; cy: number; escala: number};
const APARICOES: Aparicao[] = [
	{b0: 2, b1: 3.75, cy: 0.8, escala: 1},
	{b0: 72, b1: 76, cy: 0.8, escala: 1},
	{b0: 121.5, b1: 128, cy: 0.585, escala: 0.82},
];
const Nome: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const frame = useCurrentFrame();
	const {fps, width} = useVideoConfig();
	const G = Math.round((cena.de + frame / fps) * fps);
	const ap = APARICOES.find((x) => dentro(G, qb(x.b0), qb(x.b1)));
	if (!ap) return null;
	const q0 = qb(ap.b0);
	const estalo = (qi: number) => {
		const f = G - qi;
		if (f < 0) return null;
		return {k: f === 0 ? 1.12 : f === 1 ? 1.03 : 1, op: 1};
	};
	const l1 = estalo(q0);
	const l2 = estalo(qb(ap.b0 + 0.5));
	const at = ataqueEm(G, 0.6);
	const pul = at && at.idade < 4 ? 1 + 0.025 * at.forca * (1 - at.idade / 4) : 1;
	// fim: os últimos 6 quadros do vídeo somem com o flash final
	const fimOp = G >= TOTAL - 8 ? lim((TOTAL - 2 - G) / 6) : 1;
	const sombra = '0 4px 18px rgba(0,0,0,0.55), 0 0 2px rgba(0,0,0,0.6)';
	const larg = width * 0.74 * ap.escala;
	return (
		<AbsoluteFill style={{pointerEvents: 'none', opacity: fimOp}}>
			<div
				style={{
					position: 'absolute',
					left: (width - larg) / 2,
					width: larg,
					top: `${(ap.cy * 100).toFixed(2)}%`,
					transform: `translateY(-50%) scale(${pul.toFixed(4)})`,
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					fontFamily: anton,
					color: '#FFFFFF',
					textShadow: sombra,
					lineHeight: 0.9,
				}}
			>
				<div style={{fontSize: 64 * ap.escala, letterSpacing: `${0.42}em`, marginRight: `${-0.42}em`, opacity: l1 ? 1 : 0, transform: `scale(${(l1?.k ?? 1).toFixed(3)})`}}>GABRIEL</div>
				<div style={{fontSize: 236 * ap.escala, letterSpacing: '0.01em', marginTop: 6 * ap.escala, opacity: l2 ? 1 : 0, transform: `scale(${(l2?.k ?? 1).toFixed(3)})`}}>ALLVES</div>
			</div>
		</AbsoluteFill>
	);
};

export const pecas: Pecas = {
	festaBase: Base,
	festaNome: Nome,
};

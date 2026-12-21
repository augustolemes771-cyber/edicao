// Base do aftermovie do DJ Gabriel Allves (PROJETO C.A): o vídeo montado por montar.py, desenhado pela própria peça e preso
// à grade de 135 BPM (quadro = round(batida x 40/3)).
//  - festaBase (modo 'cheia'): vídeo sem som em tela cheia, enquadrado pelo foco de cada corte (cortes.json), com o zoom do
//    corte, punch em cada batida (+2,5%, +5% no tempo 1), tremor, separação RGB e flash nos drops, estrobo, cor por trecho
//    (dessaturação nos breaks, preto e branco 38-40, assinatura escura e desfocada), vinheta que respira e grão fino.
//    Também é ela que deforma a imagem nas transições (borrão do whip, zoom-blur, túnel, glitch do rewind, dissolve real).
//  - festaTransicoes (modo 'sobre'): o que vai por cima nas transições: preto de 2 quadros antes dos drops, scanlines e faixa
//    de tracking do rewind, flashes do stutter, vácuo, riscos de velocidade do whip/zoom-blur/túnel, luz dourada dos
//    dissolves e o flash do loop.
// Tudo é calculado pelo quadro GLOBAL (cena.de + frame): a janela da cena só liga e desliga. Sem Math.random.
import React, {useMemo} from 'react';
import {
	AbsoluteFill,
	Freeze,
	getInputProps,
	getRemotionEnvironment,
	getStaticFiles,
	OffthreadVideo,
	random,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
} from 'remotion';
import type {CenaPeca, Pecas} from '../../pecas/peca';
import dadosCortes from './cortes.json';

// ------------------------------------------------------------------------------------------------ grade e cortes
const BPM = 135;
const PASTA = 'projetos/festa-2112-0122';
const VIDEO = 'video.mp4';

type Zoom = {tipo: 'linear'; z0: number; z1: number} | {tipo: 'punch'; z0: number; z1: number; em: number} | {tipo: 'degraus'; z: number[]};
type Corte = {
	i: number;
	batida: number;
	batidas: number;
	q0: number;
	q1: number;
	vel: number;
	foco: [number, number];
	zoom: Zoom;
	transicao: string;
	efeitos: string;
	zoomTexto?: string;
};
const CORTES = (dadosCortes.cortes as unknown as Corte[]).slice().sort((a, b) => a.q0 - b.q0);
const TOTAL = (dadosCortes as {quadros: number}).quadros;
const DROPS = (dadosCortes as {drops: number[]}).drops;

/** Quadro de uma batida (pode ser fracionária): round(batida x 13,333). */
export const qb = (b: number) => Math.round((b * 60 * 30) / BPM);
// índice do corte por quadro, O(1)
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
const corteN = (i: number) => CORTES.find((c) => c.i === i)!;

/** Última batida inteira (ou meia, com passo 0.5) que começou até o quadro G, e quantos quadros se passaram. */
const ultima = (G: number, passo = 1) => {
	let k = Math.floor((G * BPM) / 60 / 30 / passo);
	while (qb((k + 1) * passo) <= G) k++;
	while (k > 0 && qb(k * passo) > G) k--;
	return {k: k * passo, idade: G - qb(k * passo)};
};

// ------------------------------------------------------------------------------------------------ utilidades
const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const saiCubica = (t: number) => 1 - (1 - t) ** 3;
const entraCubica = (t: number) => t * t * t;
const suave = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const dentro = (G: number, a: number, b: number) => G >= a && G < b;

// ------------------------------------------------------------------------------------------------ fonte (cópia leve no Studio)
// Mesmo mecanismo do src/VideoEditado.tsx (useFonteStudio): Studio e player do painel usam public/<pasta>/_leve/<nome>.mp4
// (scripts/proxy.mjs, 720p) quando existe; a prévia recebe {leve: true} do render-job e também usa a leve; o render final, o
// original. getInputProps() só com try/catch: dentro do <Player> do painel ele lança erro.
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

// ------------------------------------------------------------------------------------------------ zoom de cada corte
const zoomDoCorte = (c: Corte, G: number) => {
	const n = c.q1 - c.q0;
	const a = G - c.q0;
	const p = lim(a / Math.max(1, n - 1));
	const z = c.zoom;
	if (z.tipo === 'punch') {
		const e = Math.round(z.em * 30);
		if (a < e) return z.z0;
		const t = a - e;
		// salto com 2% de sobra que assenta em 4 quadros
		if (t < 2) return lerp(z.z0, z.z1 * 1.02, saiCubica((t + 1) / 2));
		return z.z1 * (1 + 0.02 * lim(1 - (t - 1) / 4));
	}
	if (z.tipo === 'degraus') {
		const L = z.z.length;
		let k = 0;
		for (let j = 1; j < L; j++) if (qb(c.batida + (j * c.batidas) / L) <= G) k = j;
		if (k === 0) return z.z[0];
		const t = G - qb(c.batida + (k * c.batidas) / L);
		return lerp(z.z[k - 1], z.z[k], saiCubica(lim((t + 1) / 2)));
	}
	// vácuo (b15): 1,2 até o congelado da 15,5; depois encolhe para 0,92 em 4 quadros
	if (c.i === 19 || /vácuo/.test(c.zoomTexto ?? '')) {
		const qf = qb(15.5);
		if (G < qf) return z.z0;
		return lerp(z.z0, z.z1, saiCubica(lim((G - qf + 1) / 4)));
	}
	// stutter da 87: o zoom sobe em 4 degraus de 1/4 de batida
	if (/stutter/.test(c.transicao) && c.batidas >= 1) {
		const k = lim(Math.floor((a / n) * 4), 0, 3);
		return lerp(z.z0, z.z1, k / 3);
	}
	const m = /em (\d+) quadros/.exec(c.zoomTexto ?? '');
	if (m) return lerp(z.z0, z.z1, saiCubica(lim(a / Number(m[1]))));
	if (z.z1 < z.z0) return lerp(z.z0, z.z1, saiCubica(p)); // impacto / saída de túnel: rápido e assenta
	if (z.z1 / z.z0 >= 1.3) return lerp(z.z0, z.z1, entraCubica(p)); // túnel e saída em zoom-blur: acelera
	return lerp(z.z0, z.z1, suave(p));
};

// ------------------------------------------------------------------------------------------------ janelas de efeito
const NOS_DROPS = DROPS.map((d) => qb(d));
const ESTROBO_1Q = [corteN(2).q0, corteN(36).q0, qb(51), qb(51.5)];
const ESTROBO_CRESCE: [number, number][] = [
	[12, 14],
	[84, 86.5],
];
const STUTTER: number[] = [...[15, 16, 17, 18].map((i) => corteN(i).q0), ...[87, 87.25, 87.5, 87.75].map(qb)];
const REWIND: [number, number] = [qb(3.5), qb(4)];
const SEM_PULSO: [number, number][] = [
	[qb(15.5), qb(16)],
	[qb(36), qb(40)],
	[qb(48), qb(52)],
	[qb(80), qb(82)],
];
const ZOOM_BLUR_SAI = [corteN(40), corteN(76)];
const ZOOM_BLUR_ENTRA = [corteN(41), corteN(77)];
const TUNEL_ENTRA = corteN(49);
const TUNEL_SAI = corteN(50);
const DISSOLVE: {c: Corte; n: number}[] = [
	{c: corteN(84), n: 6},
	{c: corteN(85), n: 8},
];

// Velocidade medida da câmera nos whips (deslocamento por quadro numa cópia de 90 px de largura, correlação de fase sobre
// o video.mp4): o borrão segue o movimento real. Chave: quadro global.
const WHIP: Record<number, [number, number]> = {};
const medir = (q0: number, v: [number, number][]) => v.forEach((x, i) => (WHIP[q0 + i] = x));
medir(401, [[3, -1], [3, -1], [3, -1], [3, -1], [2, -1], [2, -1], [2, -1], [2, -1], [2, -1], [2, -1], [1, -1], [1, -1], [1, 0], [1, -1], [1, 0], [1, 0], [1, 0], [1, 0], [1, 0], [1, 0], [1, 0], [2, 0], [2, 0], [2, 0], [2, 1], [2, 1]]);
medir(733, [[-5, -4], [-5, -4], [-4, -4], [-3, -3], [-3, -3], [-3, -3], [-2, -3], [-2, -3], [-2, -3], [-2, -3], [-2, -3], [-1, -2], [-1, -2], [-1, -2], [0, -2], [0, -2], [-1, -2], [-1, -2], [-1, -1], [-1, -1]]);
medir(1053, [[1, 0], [2, 0], [2, 0], [3, 0], [3, 0], [4, 0], [5, 0], [7, -1], [6, 0], [7, 0], [9, 0], [9, 0], [9, 0], [11, 0]]);
const PX_MEDIDA = 1080 / 90;

// ------------------------------------------------------------------------------------------------ estado da imagem
type Estado = {
	c: Corte;
	s: number; // escala total
	tx: number;
	ty: number;
	brilho: number;
	contraste: number;
	saturacao: number;
	cinza: number;
	desfoque: number;
	direcional: [number, number] | null; // desvio do borrão direcional (px) em x e y
	rgb: number; // deslocamento dos canais (px)
	glitch: number; // força do deslocamento em faixas (px)
	flash: number;
	vinheta: number;
};

const pulsoDe = (G: number) => {
	if (SEM_PULSO.some(([a, b]) => dentro(G, a, b))) return 0;
	const {k, idade} = ultima(G);
	if (idade >= 5) return 0;
	let amp = k % 4 === 0 ? 0.05 : 0.025;
	if (G >= qb(120)) amp *= 0.5;
	else if (corteEm(G).vel < 1) amp *= 0.6;
	return amp * (1 - idade / 5) ** 2;
};

const tremorDe = (G: number) => {
	let amp = 0;
	for (const q of NOS_DROPS) {
		const idade = G - q;
		if (idade >= 0 && idade < 6) amp = Math.max(amp, (q === qb(52) ? 22 : 14) * (1 - idade / 6));
	}
	// tremor leve no bumbo (cortes 44-46 e 54-55)
	if (dentro(G, qb(44), qb(46)) || dentro(G, qb(54), qb(55))) {
		const {idade} = ultima(G);
		if (idade < 4) amp = Math.max(amp, 5 * (1 - idade / 4));
	}
	if (G >= qb(120)) amp *= 0.5;
	return amp;
};

/** Enquadramento do vídeo base no quadro G (sem o tremor): escala s e deslocamento tx/ty em px de uma tela W x H. */
export const enquadramento = (G: number, W = 1080, H = 1920) => {
	const c = corteEm(G);
	let s = zoomDoCorte(c, G) * (1 + pulsoDe(G));
	// sobra de escala para o tremor e o zoom-blur não mostrarem a borda
	const amp = tremorDe(G);
	if (amp > 0) s = Math.max(s, 1 + (2 * (amp + 2)) / W);
	for (const z of ZOOM_BLUR_SAI) if (dentro(G, z.q1 - 6, z.q1)) s *= 1 + 0.08 * ((G - (z.q1 - 6) + 1) / 6) ** 2;
	for (const z of ZOOM_BLUR_ENTRA) if (dentro(G, z.q0, z.q0 + 6)) s *= 1 + 0.22 * saiCubica(1 - (G - z.q0) / 6);
	const [fx, fy] = c.foco;
	const mx = s > 1 ? ((s - 1) * W) / 2 : 0;
	const my = s > 1 ? ((s - 1) * H) / 2 : 0;
	return {s, tx: lim((0.5 - fx) * W * s, -mx, mx), ty: lim((0.5 - fy) * H * s, -my, my)};
};

/** Ponto do vídeo (u, v de 0 a 1 no quadro original) em px da tela no quadro G. Para as outras peças alinharem com a base. */
export const paraTela = (u: number, v: number, G: number, W = 1080, H = 1920) => {
	const {s, tx, ty} = enquadramento(G, W, H);
	return {x: W / 2 + (u - 0.5) * W * s + tx, y: H / 2 + (v - 0.5) * H * s + ty};
};

const estadoEm = (G: number, W: number, H: number): Estado => {
	const c = corteEm(G);
	const {s, tx, ty} = enquadramento(G, W, H);
	const a = G - c.q0;
	const n = c.q1 - c.q0;
	const p = lim(a / Math.max(1, n - 1));
	const e: Estado = {c, s, tx, ty, brilho: 1, contraste: 1.06, saturacao: 1.12, cinza: 0, desfoque: 0, direcional: null, rgb: 0, glitch: 0, flash: 0, vinheta: 0};

	// cor por trecho
	if (/dessatura[çc][ãa]o (\d+)%/.test(c.efeitos)) e.saturacao = 1 - Number(/dessatura[çc][ãa]o (\d+)%/.exec(c.efeitos)![1]) / 100;
	if (/[Pp]reto e branco progressivo/.test(c.efeitos)) {
		e.cinza = p ** 1.4;
		e.contraste = 1.06 + 0.1 * p;
	}
	if (/[Cc]or volta saturada/.test(c.efeitos)) e.saturacao = lerp(1.42, 1.12, saiCubica(lim(a / 14)));
	if (/^slow do DJ de frente/.test(c.efeitos) && c.batida >= 50 && c.batida < 52) e.saturacao = 0.9;
	if (c.batida >= 120) {
		const escuro = /65%/.test(c.efeitos) ? 0.35 : 0.45;
		const anterior = c.batida >= 124 ? 0.45 : 1;
		e.brilho = lerp(anterior, escuro, saiCubica(lim(a / 10)));
		e.desfoque = c.batida >= 124 ? lerp(5, 9, p) : lerp(0, 5, suave(p));
		e.saturacao = 1.05;
	}

	// drops: flash branco quente 2 quadros (60%; o quadro 0 é branco cheio, emenda com o flash final do loop) + RGB
	for (const q of NOS_DROPS) {
		const idade = G - q;
		if (idade === 0) e.flash = Math.max(e.flash, q === 0 ? 1 : 0.6);
		if (idade === 1) e.flash = Math.max(e.flash, q === 0 ? 0.6 : 0.3);
		if (idade >= 0 && idade < 4) e.rgb = Math.max(e.rgb, (q === qb(52) ? 18 : 13) * (1 - idade / 4));
	}
	// estrobos
	for (const q of ESTROBO_1Q) if (G === q) e.flash = Math.max(e.flash, 0.55);
	for (const [b0, b1] of ESTROBO_CRESCE) {
		if (!dentro(G, qb(b0), qb(b1))) continue;
		const {k, idade} = ultima(G, 0.5);
		if (idade === 0) e.flash = Math.max(e.flash, lerp(0.12, 0.45, (k - b0) / (b1 - b0)));
	}
	// stutter: RGB + flash em cada pedaço
	for (const q of STUTTER) {
		const idade = G - q;
		if (idade >= 0 && idade < 3) e.rgb = Math.max(e.rgb, 10 * (1 - idade / 3));
	}
	// rewind: faixas deslocadas, RGB tremendo, imagem lavada
	if (dentro(G, REWIND[0], REWIND[1])) {
		const t = (G - REWIND[0]) / (REWIND[1] - REWIND[0]);
		e.glitch = 26 + 30 * random(`gl-${G}`);
		e.rgb = Math.max(e.rgb, 6 + 6 * random(`glr-${G}`));
		e.saturacao *= 0.7;
		e.contraste = 1.18;
		e.brilho *= 1 + 0.12 * Math.sin(t * Math.PI);
	}
	// zoom-blur de saída e entrada
	for (const z of ZOOM_BLUR_SAI) {
		if (!dentro(G, z.q1 - 6, z.q1)) continue;
		const t = ((G - (z.q1 - 6) + 1) / 6) ** 2;
		e.desfoque = Math.max(e.desfoque, 12 * t);
		e.brilho *= 1 + 0.35 * t;
	}
	for (const z of ZOOM_BLUR_ENTRA) {
		if (!dentro(G, z.q0, z.q0 + 6)) continue;
		const t = saiCubica(1 - (G - z.q0) / 6);
		e.desfoque = Math.max(e.desfoque, 11 * t);
		e.brilho *= 1 + 0.3 * t;
	}
	// túnel: entra no cone (borrão crescendo nos últimos 8 quadros) e sai no DJ
	if (dentro(G, TUNEL_ENTRA.q1 - 8, TUNEL_ENTRA.q1)) {
		const t = ((G - (TUNEL_ENTRA.q1 - 8) + 1) / 8) ** 2;
		e.desfoque = Math.max(e.desfoque, 14 * t);
		e.brilho *= 1 - 0.25 * t;
	}
	if (dentro(G, TUNEL_SAI.q0, TUNEL_SAI.q0 + 7)) {
		const t = saiCubica(1 - (G - TUNEL_SAI.q0) / 7);
		e.desfoque = Math.max(e.desfoque, 13 * t);
		e.brilho *= 1 + 0.25 * t;
	}
	// whip: borrão na direção do movimento real da câmera
	const w = WHIP[G];
	if (w) {
		const vx = Math.abs(w[0]) * PX_MEDIDA;
		const vy = Math.abs(w[1]) * PX_MEDIDA;
		const k = 0.42;
		if (vx + vy > 20) e.direcional = [Math.min(40, vx * k), Math.min(40, vy * k)];
	}

	// vinheta que respira no contratempo (fixa nos breaks)
	const parado = SEM_PULSO.some(([x, y]) => dentro(G, x, y));
	const meio = ultima(G, 0.5);
	const contra = meio.k % 1 !== 0 && meio.idade < 6 ? 1 - meio.idade / 6 : 0;
	e.vinheta = parado ? 0.5 : 0.36 + 0.14 * contra;
	if (c.batida >= 120) e.vinheta = 0.55;
	return e;
};

// ------------------------------------------------------------------------------------------------ desenho do vídeo
const GRAO = `url("data:image/svg+xml;utf8,${encodeURIComponent(
	"<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 1'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>",
).replace(/%2523/g, '%23')}")`;

const Filtros: React.FC<{id: string; e: Estado; G: number}> = ({id, e, G}) => (
	<svg width={0} height={0} style={{position: 'absolute'}}>
		<defs>
			{e.rgb > 0.5 && (
				<filter id={`${id}-rgb`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
					<feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
					<feOffset in="r" dx={e.rgb} dy={e.rgb * 0.18} result="r2" />
					<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
					<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
					<feOffset in="b" dx={-e.rgb} dy={-e.rgb * 0.18} result="b2" />
					<feBlend in="r2" in2="g" mode="screen" result="rg" />
					<feBlend in="rg" in2="b2" mode="screen" />
				</filter>
			)}
			{e.glitch > 0 && (
				<filter id={`${id}-gl`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
					<feTurbulence type="fractalNoise" baseFrequency="0.00001 0.022" numOctaves={1} seed={Math.floor(random(`gs-${G}`) * 999)} result="t" />
					<feComponentTransfer in="t" result="q">
						<feFuncR type="discrete" tableValues="0.5 0.5 0.15 0.5 0.85 0.5 0.5 0.3 0.5 0.7" />
					</feComponentTransfer>
					<feColorMatrix in="q" type="matrix" values="1 0 0 0 0  0 0 0 0 0.5  0 0 0 0 0  0 0 0 0 1" result="m" />
					<feDisplacementMap in="SourceGraphic" in2="m" scale={e.glitch * 2} xChannelSelector="R" yChannelSelector="G" />
				</filter>
			)}
			{e.direcional && (
				<filter id={`${id}-dir`} x="-5%" y="-5%" width="110%" height="110%">
					<feGaussianBlur stdDeviation={`${e.direcional[0]} ${e.direcional[1]}`} edgeMode="duplicate" />
				</filter>
			)}
		</defs>
	</svg>
);

const filtroCss = (id: string, e: Estado) =>
	[
		e.glitch > 0 ? `url(#${id}-gl)` : '',
		e.direcional ? `url(#${id}-dir)` : '',
		e.rgb > 0.5 ? `url(#${id}-rgb)` : '',
		e.desfoque > 0.2 ? `blur(${e.desfoque.toFixed(2)}px)` : '',
		`brightness(${e.brilho.toFixed(3)})`,
		`contrast(${e.contraste.toFixed(3)})`,
		`saturate(${e.saturacao.toFixed(3)})`,
		e.cinza > 0.01 ? `grayscale(${e.cinza.toFixed(3)})` : '',
	]
		.filter(Boolean)
		.join(' ');

const Camada: React.FC<{e: Estado; id: string; dx: number; dy: number; children: React.ReactNode; opacidade?: number}> = ({e, id, dx, dy, children, opacidade}) => (
	<AbsoluteFill style={{opacity: opacidade, overflow: 'hidden'}}>
		<AbsoluteFill
			style={{
				transform: `translate(${(e.tx + dx).toFixed(2)}px, ${(e.ty + dy).toFixed(2)}px) scale(${e.s.toFixed(4)})`,
				transformOrigin: '50% 50%',
				filter: filtroCss(id, e),
				willChange: 'transform, filter',
			}}
		>
			{children}
		</AbsoluteFill>
	</AbsoluteFill>
);

const ESTILO_VIDEO: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover'};

const PulsoBatida: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const fonte = useFonte();
	const inicio = Math.round(cena.de * fps);
	const G = Math.round((cena.de + frame / fps) * fps);
	const e = estadoEm(G, width, height);
	const id = `fb${inicio}`;
	const amp = tremorDe(G);
	const dx = amp ? amp * (random(`tx-${G}`) * 2 - 1) : 0;
	const dy = amp ? amp * (random(`ty-${G}`) * 2 - 1) : 0;

	// dissolve real: o último quadro do corte que sai, congelado, some por cima do que entra
	const dis = DISSOLVE.find(({c, n}) => dentro(G, c.q0, c.q0 + n) && c.q0 - 1 >= inicio);
	const eSai = dis ? estadoEm(dis.c.q0 - 1, width, height) : null;

	return (
		<AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
			<Filtros id={id} e={e} G={G} />
			{/* segura as altas luzes (camisa branca estourava nos planos com refletor) */}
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
			<Camada e={e} id={id} dx={dx} dy={dy}>
				<OffthreadVideo src={fonte} trimBefore={inicio} muted style={ESTILO_VIDEO} />
			</Camada>
			</AbsoluteFill>
			{dis && eSai && (
				<>
					<Filtros id={`${id}s`} e={eSai} G={dis.c.q0 - 1} />
					<Camada e={eSai} id={`${id}s`} dx={0} dy={0} opacidade={1 - suave((G - dis.c.q0 + 1) / (dis.n + 1))}>
						<Freeze frame={dis.c.q0 - 1 - inicio}>
							<OffthreadVideo src={fonte} trimBefore={inicio} muted style={ESTILO_VIDEO} />
						</Freeze>
					</Camada>
				</>
			)}
			{/* grão fino */}
			<AbsoluteFill
				style={{
					backgroundImage: GRAO,
					backgroundSize: '240px 240px',
					backgroundPosition: `${Math.floor(random(`gx-${G}`) * 240)}px ${Math.floor(random(`gy-${G}`) * 240)}px`,
					opacity: 0.075,
					mixBlendMode: 'overlay',
				}}
			/>
			{/* altas luzes levemente douradas + vinheta */}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 45% at 50% 30%, rgba(255,201,90,0.10), rgba(255,201,90,0) 70%)', mixBlendMode: 'soft-light'}} />
			<AbsoluteFill
				style={{
					background: `radial-gradient(ellipse 78% 62% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,${e.vinheta.toFixed(3)}) 100%)`,
				}}
			/>
			{e.flash > 0 && <AbsoluteFill style={{backgroundColor: '#FFF4D6', opacity: e.flash}} />}
		</AbsoluteFill>
	);
};

// ------------------------------------------------------------------------------------------------ transições (por cima)
const OURO = '#FFC95A';
const PRATA = '#E8E8EC';
const QUENTE = '#FFF4D6';

/** Riscos de velocidade saindo de um centro (zoom-blur e túnel). Nada no miolo: o rosto fica limpo. */
const Riscos: React.FC<{cx: number; cy: number; forca: number; G: number; raioMin: number; semente: string}> = ({cx, cy, forca, G, raioMin, semente}) => {
	const {width, height} = useVideoConfig();
	const N = 64;
	const rMax = Math.hypot(width, height);
	return (
		<svg width={width} height={height} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', filter: 'blur(0.8px)'}}>
			{Array.from({length: N}, (_, i) => {
				const ang = (i / N) * Math.PI * 2 + (random(`${semente}a${i}`) - 0.5) * 0.09;
				const vel = 0.6 + random(`${semente}v${i}`) * 0.8;
				const fase = (((random(`${semente}f${i}`) + G * 0.11 * vel) % 1) + 1) % 1;
				const r0 = raioMin + fase * (rMax - raioMin) * 0.7;
				const len = (120 + random(`${semente}l${i}`) * 380) * (0.5 + forca * 0.8);
				const cor = i % 5 === 0 ? OURO : i % 2 ? PRATA : QUENTE;
				const op = forca * (0.25 + random(`${semente}o${i}`) * 0.5) * lim(1 - fase * 0.6);
				const w = 1.2 + random(`${semente}w${i}`) * 2.6;
				return (
					<line
						key={i}
						x1={cx + Math.cos(ang) * r0}
						y1={cy + Math.sin(ang) * r0}
						x2={cx + Math.cos(ang) * (r0 + len)}
						y2={cy + Math.sin(ang) * (r0 + len)}
						stroke={cor}
						strokeWidth={w}
						strokeLinecap="round"
						opacity={op}
					/>
				);
			})}
		</svg>
	);
};

/** Riscos paralelos na direção do whip. */
const RiscosDir: React.FC<{ang: number; forca: number; G: number; semente: string}> = ({ang, forca, G, semente}) => {
	const {width, height} = useVideoConfig();
	const N = 26;
	const ux = Math.cos(ang);
	const uy = Math.sin(ang);
	return (
		<svg width={width} height={height} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', filter: 'blur(1.2px)'}}>
			{Array.from({length: N}, (_, i) => {
				// posição perpendicular espalhada, fora da faixa do rosto (y 15-38%) quando o risco é quase horizontal
				let px = random(`${semente}x${i}`) * width;
				let py = random(`${semente}y${i}`) * height;
				if (Math.abs(uy) < 0.5 && py > height * 0.15 && py < height * 0.38) py = height * (0.42 + random(`${semente}z${i}`) * 0.5);
				const len = (300 + random(`${semente}l${i}`) * 600) * forca;
				const desl = ((G * 140 + random(`${semente}d${i}`) * 2000) % 2400) - 1200;
				px += ux * desl;
				py += uy * desl;
				const cor = i % 4 === 0 ? OURO : PRATA;
				return (
					<line
						key={i}
						x1={px}
						y1={py}
						x2={px + ux * len}
						y2={py + uy * len}
						stroke={cor}
						strokeWidth={1 + random(`${semente}w${i}`) * 2}
						strokeLinecap="round"
						opacity={forca * (0.15 + random(`${semente}o${i}`) * 0.3)}
					/>
				);
			})}
		</svg>
	);
};

const PRETO_ANTES = DROPS.filter((d) => d > 0).flatMap((d) => [qb(d) - 2, qb(d) - 1]);
const VACUO: [number, number] = [qb(15.5), qb(16) - 2];

const TransicoesBatida: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const G = Math.round((cena.de + frame / fps) * fps);
	const camadas: React.ReactNode[] = [];

	// (7) preto de 2 quadros antes dos drops (e no fim do vácuo)
	if (PRETO_ANTES.includes(G)) return <AbsoluteFill style={{backgroundColor: '#000'}} />;

	// (1) rewind: scanlines, faixa de tracking subindo, rasgos prateados
	if (dentro(G, REWIND[0], REWIND[1])) {
		const t = (G - REWIND[0]) / (REWIND[1] - REWIND[0]);
		const faixaY = (1 - ((t * 1.7) % 1)) * height;
		camadas.push(
			<AbsoluteFill key="sl" style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.32) 0px, rgba(0,0,0,0.32) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)'}} />,
			<div
				key="tr"
				style={{
					position: 'absolute',
					left: 0,
					right: 0,
					top: faixaY - 70,
					height: 140,
					backgroundImage: GRAO,
					backgroundSize: '120px 60px',
					backgroundPosition: `${Math.floor(random(`trx-${G}`) * 300)}px 0px`,
					opacity: 0.55,
					mixBlendMode: 'screen',
					filter: 'contrast(2.2) brightness(1.2)',
				}}
			/>,
			...Array.from({length: 5}, (_, i) => {
				const y = random(`ry-${G}-${i}`) * height;
				return (
					<div
						key={`rg${i}`}
						style={{
							position: 'absolute',
							left: random(`rx-${G}-${i}`) * width * 0.4,
							top: y,
							width: width * (0.3 + random(`rw-${G}-${i}`) * 0.7),
							height: 2 + random(`rh-${G}-${i}`) * 5,
							background: i % 2 ? PRATA : QUENTE,
							opacity: 0.35 + random(`ro-${G}-${i}`) * 0.35,
							mixBlendMode: 'screen',
						}}
					/>
				);
			}),
			<AbsoluteFill key="dk" style={{backgroundColor: '#000', opacity: 0.12 + 0.12 * random(`rk-${G}`)}} />,
		);
	}

	// (2) stutter: flash curto em cada pedaço, crescendo
	STUTTER.forEach((q, i) => {
		const idade = G - q;
		if (idade < 0 || idade > 1) return;
		const forca = 0.32 + 0.06 * (i % 4);
		camadas.push(<AbsoluteFill key={`st${i}`} style={{backgroundColor: QUENTE, opacity: idade === 0 ? forca : forca * 0.35, mixBlendMode: 'screen'}} />);
	});

	// (3) vácuo: as bordas escurecem e fecham sobre o DJ congelado
	if (dentro(G, VACUO[0], VACUO[1])) {
		const t = saiCubica((G - VACUO[0] + 1) / (VACUO[1] - VACUO[0]));
		const r = lerp(80, 46, t);
		camadas.push(
			<AbsoluteFill
				key="vc"
				style={{background: `radial-gradient(ellipse ${r}% ${r * 0.62}% at 50% 36%, rgba(0,0,0,0) 35%, rgba(0,0,0,${0.45 + 0.4 * t}) 100%)`}}
			/>,
		);
	}

	// (4) whip: riscos na direção do giro real
	const w = WHIP[G];
	if (w && Math.hypot(w[0], w[1]) >= 4) {
		const forca = lim((Math.hypot(w[0], w[1]) - 3) / 8);
		camadas.push(<RiscosDir key="wh" ang={Math.atan2(w[1], w[0])} forca={forca} G={G} semente="wh" />);
	}
	// reforço de luz no fim do whip 79-80 e na chegada da 55
	for (const q of [qb(80), qb(55)]) {
		const d = G - q;
		if (d >= -2 && d <= 1) camadas.push(<AbsoluteFill key={`wl${q}`} style={{backgroundColor: QUENTE, opacity: 0.22 * (1 - Math.abs(d + 0.5) / 2.5), mixBlendMode: 'screen'}} />);
	}

	// (5) zoom-blur: riscos radiais em volta do foco, máximo na troca
	for (const [sai, entra] of [
		[ZOOM_BLUR_SAI[0], ZOOM_BLUR_ENTRA[0]],
		[ZOOM_BLUR_SAI[1], ZOOM_BLUR_ENTRA[1]],
	]) {
		const d = G - entra.q0;
		if (d < -6 || d >= 6) continue;
		const forca = d < 0 ? ((d + 7) / 7) ** 2 : saiCubica(1 - d / 6);
		const c = d < 0 ? sai : entra;
		const pt = paraTela(c.foco[0], c.foco[1], G, width, height);
		camadas.push(<Riscos key={`zb${entra.q0}`} cx={pt.x} cy={pt.y} forca={forca} G={G} raioMin={width * 0.3} semente={`zb${entra.q0}`} />);
		if (Math.abs(d + 0.5) <= 1.5) camadas.push(<AbsoluteFill key={`zf${entra.q0}`} style={{background: `radial-gradient(circle at ${(pt.x / width) * 100}% ${(pt.y / height) * 100}%, rgba(255,244,214,0.55), rgba(255,244,214,0) 60%)`, mixBlendMode: 'screen'}} />);
	}

	// (6) túnel 60-62: riscos acelerando para dentro do cone, anel escuro fechando; saída no DJ
	if (dentro(G, TUNEL_ENTRA.q0 + 8, TUNEL_SAI.q0 + 7)) {
		const entrando = G < TUNEL_SAI.q0;
		const t = entrando ? lim((G - TUNEL_ENTRA.q0 - 8) / (TUNEL_ENTRA.q1 - TUNEL_ENTRA.q0 - 8)) : 1 - (G - TUNEL_SAI.q0) / 7;
		const c = entrando ? TUNEL_ENTRA : TUNEL_SAI;
		const pt = paraTela(c.foco[0], c.foco[1], G, width, height);
		const forca = entrando ? t ** 1.6 : saiCubica(t);
		camadas.push(<Riscos key="tn" cx={pt.x} cy={pt.y} forca={forca} G={entrando ? -G : G} raioMin={width * (entrando ? 0.18 : 0.32)} semente="tn" />);
		if (entrando) {
			camadas.push(
				<AbsoluteFill
					key="ta"
					style={{background: `radial-gradient(circle at ${(pt.x / width) * 100}% ${(pt.y / height) * 100}%, rgba(0,0,0,0) ${lerp(70, 22, t)}%, rgba(0,0,0,${0.75 * t}) ${lerp(100, 55, t)}%)`}}
				/>,
			);
		}
		if (!entrando && G - TUNEL_SAI.q0 < 2) camadas.push(<AbsoluteFill key="tf" style={{backgroundColor: QUENTE, opacity: G === TUNEL_SAI.q0 ? 0.5 : 0.2}} />);
	}

	// (8) dissolve dourado nas batidas 120 e 124
	for (const {c, pico, n} of [
		{c: corteN(84), pico: 0.5, n: 6},
		{c: corteN(85), pico: 0.42, n: 8},
	]) {
		const d = G - c.q0;
		if (d < -4 || d > n) continue;
		const t = d < 0 ? (d + 5) / 5 : 1 - d / (n + 1);
		camadas.push(
			<AbsoluteFill
				key={`dd${c.q0}`}
				style={{
					background: `radial-gradient(ellipse 85% 60% at 50% 40%, rgba(255,201,90,${(pico * t).toFixed(3)}), rgba(184,120,30,${(pico * 0.55 * t).toFixed(3)}) 55%, rgba(184,120,30,0) 100%)`,
					mixBlendMode: 'screen',
				}}
			/>,
		);
	}

	// (9) flash do loop nos 6 últimos quadros (emenda com o branco do quadro 0)
	const fim = TOTAL;
	if (G >= fim - 6) {
		const t = (G - (fim - 6) + 1) / 6;
		camadas.push(<AbsoluteFill key="lp" style={{backgroundColor: t >= 1 ? '#FFFFFF' : QUENTE, opacity: t * t}} />);
	}

	if (!camadas.length) return null;
	return <AbsoluteFill style={{pointerEvents: 'none'}}>{camadas}</AbsoluteFill>;
};

export const pecas: Pecas = {
	festaBase: PulsoBatida,
	festaTransicoes: TransicoesBatida,
};

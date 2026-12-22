// Kit "mito x verdade" (série TE CONTARAM ERRADO, @augusto7kkkkk) · base: paleta, tempo, câmera com paralaxe, céu e luz.
// Tudo é desenhado em UM svg 1080x1920 por cena (<Quadro>), em camadas (<Camada k>) que a câmera desloca com profundidade.
// Zona livre para desenho e texto: x 60..940, y 280..1330. Dali para baixo fica o primeiro plano (mesa, neve, plateia) e a legenda.
import React, {createContext, useContext, useId} from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {CenaPeca} from '../peca';

export const COR = {
	tinta: '#1b1230', // o "preto" da série
	noite: '#141a3c',
	noite2: '#27336b',
	noite3: '#4a5aa8',
	creme: '#fff0d4',
	papel: '#f3deb4',
	papel2: '#dfc08a',
	sepia: '#8a5a34',
	vermelho: '#dc3331',
	vermelho2: '#9e1d2b',
	ouro: '#ffcf3a',
	ouro2: '#d9922b',
	verde: '#2f9e6b',
	verde2: '#1c6650',
	azul: '#3d7fd6',
	marrom: '#8a5636',
	madeira: '#7a4428',
	madeira2: '#4f2a22',
	neve: '#e9f2ff',
	neve2: '#a9bfe8',
	pele: '#f2b48c',
	pele2: '#d98f68',
	branco: '#ffffff',
};

// ------------------------------------------------------------------ matemática
export const L = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const eo = (v: number) => 1 - (1 - L(v)) ** 3; // sai rápido, assenta
export const eio = (v: number) => {
	const k = L(v);
	return k * k * (3 - 2 * k);
};
export const rnd = (i: number) => {
	const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return s - Math.floor(s);
};
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
// Mistura duas cores hex.
export const misto = (a: string, b: string, k: number) => {
	const [x, y] = [hex(a), hex(b)];
	return `#${x.map((v, i) => Math.round(mix(v, y[i], L(k))).toString(16).padStart(2, '0')).join('')}`;
};
export const escuro = (c: string, k = 0.3) => misto(c, '#1b1230', k);
export const claro = (c: string, k = 0.25) => misto(c, '#fff4dc', k);
export const useUid = () => `m${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

// ------------------------------------------------------------------ tempo da cena (tudo em segundos locais)
export const useMito = (cena: CenaPeca) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const dur = cena.ate - cena.de;
	const marcos = ((cena.dados as {marcos?: number[]} | undefined)?.marcos ?? []).map((m) => m - cena.de);
	return {
		t,
		dur,
		p: L(t / dur),
		// marcos do edit.ts (palavras faladas) já em segundos locais; m(0) é o primeiro
		m: (i: number) => marcos[i] ?? 0,
		// mola que parte em `em` (segundos locais)
		mola: (em = 0, rigidez = 170, amort = 14) => spring({frame: frame - Math.round(em * fps), fps, config: {damping: amort, stiffness: rigidez}}),
		// 0 a 1 suave entre em e em+d
		passo: (em: number, d = 0.4) => eo((t - em) / d),
		reto: (em: number, d = 0.4) => L((t - em) / d),
	};
};
export type Tempo = ReturnType<typeof useMito>;

// ------------------------------------------------------------------ câmera
export type Ponto = [x: number, y: number, zoom: number];
const CtxCam = createContext({x: 540, y: 960, z: 1});
// Camada com profundidade: k<1 longe (anda menos), 1 = plano dos personagens, k>1 perto da lente.
export const Camada: React.FC<{k?: number; children: React.ReactNode; opacity?: number; desfoque?: number}> = ({k = 1, children, opacity, desfoque}) => {
	const c = useContext(CtxCam);
	const z = 1 + (c.z - 1) * k;
	const x = 540 + (c.x - 540) * k;
	const y = 960 + (c.y - 960) * k;
	return (
		<g transform={`translate(${540 - x * z} ${960 - y * z}) scale(${z})`} opacity={opacity} style={desfoque ? {filter: `blur(${desfoque}px)`} : undefined}>
			{children}
		</g>
	);
};

// ------------------------------------------------------------------ céus (fundo sem câmera)
export type Ceu = 'noite' | 'aurora' | 'entardecer' | 'dia' | 'papel' | 'oficina' | 'vermelho' | 'teatro' | 'frio' | 'verde' | 'roxo';
const CEUS: Record<Ceu, [string, string, string]> = {
	noite: ['#10143a', '#28367a', '#6a6fc0'],
	aurora: ['#0c1440', '#1d4a78', '#3fa58f'],
	entardecer: ['#2d1c55', '#b8456a', '#ffb066'],
	dia: ['#3f8fd0', '#8ccbe8', '#ffeec2'],
	papel: ['#e9cd96', '#f4e0b5', '#e2be84'],
	oficina: ['#2a1730', '#5a2c33', '#b8683a'],
	vermelho: ['#8f1626', '#d2302f', '#f0603c'],
	teatro: ['#1a0d26', '#4a1430', '#8f2436'],
	frio: ['#1a2a56', '#3c69a8', '#b6d8f0'],
	verde: ['#0f3a3a', '#1f7a5e', '#8fd08a'],
	roxo: ['#1c1140', '#4b2a86', '#a05cc0'],
};

export const Raios: React.FC<{x?: number; y?: number; cor?: string; opacity?: number; giro?: number; n?: number}> = ({x = 540, y = 800, cor = COR.creme, opacity = 0.12, giro = 0, n = 16}) => (
	<g transform={`translate(${x} ${y}) rotate(${giro})`} opacity={opacity} fill={cor}>
		{Array.from({length: n}, (_, i) => {
			const a = (i / n) * Math.PI * 2;
			const b = a + Math.PI / n;
			return <path key={i} d={`M0 0 L${Math.cos(a) * 1900} ${Math.sin(a) * 1900} L${Math.cos(b) * 1900} ${Math.sin(b) * 1900}Z`} />;
		})}
	</g>
);

// Luz suave atrás do assunto (dá volume sem sair do plano).
export const Halo: React.FC<{x?: number; y?: number; r?: number; cor?: string; opacity?: number}> = ({x = 540, y = 820, r = 620, cor = '#ffd98a', opacity = 0.55}) => {
	const id = useUid();
	return (
		<>
			<defs>
				<radialGradient id={id}>
					<stop offset="0" stopColor={cor} stopOpacity={opacity} />
					<stop offset="0.5" stopColor={cor} stopOpacity={opacity * 0.4} />
					<stop offset="1" stopColor={cor} stopOpacity={0} />
				</radialGradient>
			</defs>
			<circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
		</>
	);
};

// Grão de papel: ladrilho de ruído em imagem (leve), muda de lugar a cada 3 quadros.
const RUIDO = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  1.4 0 0 0 -0.35"/></filter><rect width="260" height="260" filter="url(#n)"/></svg>')}")`;
const Textura: React.FC = () => {
	const f = Math.floor(useCurrentFrame() / 3);
	return <div style={{position: 'absolute', inset: 0, backgroundImage: RUIDO, backgroundPosition: `${rnd(f) * 260}px ${rnd(f + 9) * 260}px`, mixBlendMode: 'overlay', opacity: 0.32}} />;
};

// ------------------------------------------------------------------ passagens entre cenas
// A cena que sai cobre a tela nos últimos quadros e a que entra descobre: use a MESMA passagem (e cor) no `sai` de uma e no `entra` da outra.
export type Passagem = 'corte' | 'tinta' | 'faixas' | 'circulo' | 'papel' | 'empurra';
const Cobre: React.FC<{tipo: Passagem; k: number; saindo: boolean; cor: string}> = ({tipo, k, saindo, cor}) => {
	// k: 0 = tela livre, 1 = tela coberta
	if (k <= 0.001 || tipo === 'corte' || tipo === 'empurra') return null;
	const e2 = escuro(cor, 0.3);
	if (tipo === 'circulo') {
		const r = (1 - k) * 1250;
		return (
			<g fill="none">
				<circle cx={540} cy={900} r={r + 1600} strokeWidth={3200} stroke={cor} />
				<circle cx={540} cy={900} r={r + 22} strokeWidth={44} stroke={e2} />
			</g>
		);
	}
	if (tipo === 'faixas')
		return (
			<g transform="rotate(-14 540 960)">
				{Array.from({length: 6}, (_, i) => {
					const kk = L(k * 1.6 - i * 0.12);
					const w = 1700 * kk;
					return <rect key={i} x={saindo ? -320 : 1380 - w} y={-420 + i * 470} width={w} height={474} fill={i % 2 ? cor : e2} />;
				})}
			</g>
		);
	if (tipo === 'papel') {
		const x = saindo ? mix(1250, -60, k) : mix(-1330, -60, k);
		const borda = (bx: number, s: number) => Array.from({length: 33}, (_, i) => `L${bx + s * rnd(i + 3) * 44} ${-40 + i * 62.5}`).join(' ');
		return (
			<g transform={`translate(${x} 0)`}>
				<path d={`M0 -40 ${borda(-26, -1)} L1200 1960 L1200 -40Z`} fill={e2} />
				<path d={`M0 -40 ${borda(0, -1)} L1170 1960 L1170 -40Z`} fill={cor} />
			</g>
		);
	}
	// tinta: escorre de cima e termina de cair por baixo
	const y = saindo ? mix(-340, 2150, k) : mix(2150, -340, k);
	const gotas = Array.from({length: 9}, (_, i) => ({x: i * 135, h: 60 + rnd(i + 2) * 240}));
	if (saindo)
		return (
			<g>
				<path d={`M-10 -400 L-10 ${y} ${gotas.map((g) => `C${g.x + 10} ${y} ${g.x + 14} ${y + g.h} ${g.x + 62} ${y + g.h} S${g.x + 115} ${y} ${g.x + 135} ${y}`).join(' ')} L1230 -400Z`} fill={cor} />
			</g>
		);
	return <path d={`M-10 2400 L-10 ${y} ${gotas.map((g) => `C${g.x + 30} ${y - 10} ${g.x + 30} ${y + g.h * 0.5} ${g.x + 68} ${y + g.h * 0.5} S${g.x + 105} ${y - 10} ${g.x + 135} ${y}`).join(' ')} L1230 2400Z`} fill={cor} transform={`translate(0 ${-0})`} />;
};

// ------------------------------------------------------------------ quadro (a cena)
export const Quadro: React.FC<{
	cena: CenaPeca;
	ceu?: Ceu;
	de?: Ponto;
	para?: Ponto;
	entra?: Passagem;
	sai?: Passagem;
	corEntra?: string;
	corSai?: string;
	// Tremor de impacto em `em` (segundos locais).
	tremor?: number;
	// Elementos HTML por cima do desenho (textos, carimbo, selo).
	texto?: React.ReactNode;
	vinheta?: number;
	// Escurece a base para a legenda (0 desliga).
	base?: number;
	children: React.ReactNode;
}> = ({cena, ceu = 'noite', de = [540, 960, 1.02], para = [540, 930, 1.12], entra = 'corte', sai = 'corte', corEntra = COR.vermelho, corSai = COR.vermelho, tremor, texto, vinheta = 0.5, base = 0.6, children}) => {
	const {t, dur, p} = useMito(cena);
	const id = useUid();
	// Metade do caminho chega logo (assenta), o resto segue andando até o fim: nunca para.
	const k = 0.5 * eo(t / 0.8) + 0.5 * p;
	const bate = tremor !== undefined && t >= tremor ? Math.exp(-(t - tremor) * 9) : 0;
	const chega = entra === 'empurra' ? 0.35 * (1 - eo(t / 0.35)) : entra === 'corte' ? 0.05 * (1 - eo(t / 0.3)) : 0;
	const parte = sai === 'empurra' ? 0.5 * L(1 - (dur - t) / 0.2) ** 2 : 0;
	const cam = {
		x: mix(de[0], para[0], k) + Math.sin(t * 1.3) * 5 + Math.sin(t * 71) * 16 * bate,
		y: mix(de[1], para[1], k) + Math.cos(t * 1.1) * 5 + Math.cos(t * 83) * 16 * bate,
		z: mix(de[2], para[2], k) + chega + parte + bate * 0.05,
	};
	const [a, b, c] = CEUS[ceu];
	const kE = entra === 'corte' ? 0 : 1 - eio(t / 0.24);
	const kS = sai === 'corte' ? 0 : eio(1 - (dur - 0.034 - t) / 0.2);
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: b}}>
			<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
				<defs>
					<linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor={a} />
						<stop offset="0.42" stopColor={b} />
						<stop offset="0.74" stopColor={c} />
					</linearGradient>
					<radialGradient id={`${id}v`} cx="0.5" cy="0.42" r="0.75">
						<stop offset="0.5" stopColor={COR.tinta} stopOpacity="0" />
						<stop offset="1" stopColor={COR.tinta} stopOpacity={vinheta} />
					</radialGradient>
					<linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
						<stop offset="0" stopColor={COR.tinta} stopOpacity="0" />
						<stop offset="0.35" stopColor={COR.tinta} stopOpacity={base} />
						<stop offset="1" stopColor={COR.tinta} stopOpacity={Math.min(1, base * 1.3)} />
					</linearGradient>
				</defs>
				<rect width={1080} height={1920} fill={`url(#${id}c)`} />
				<CtxCam.Provider value={cam}>{children}</CtxCam.Provider>
				<rect width={1080} height={1920} fill={`url(#${id}v)`} />
				<rect y={1260} width={1080} height={660} fill={`url(#${id}b)`} />
			</svg>
			<Textura />
			{texto}
			{(kE > 0 || kS > 0) && (
				<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
					<Cobre tipo={entra} k={kE} saindo={false} cor={corEntra} />
					<Cobre tipo={sai} k={kS} saindo cor={corSai} />
				</svg>
			)}
		</div>
	);
};

// Estilo Pesca. video.mp4 (montar.py) já traz cortes, rampas e música; aqui: câmera, clarões, mira no estouro e textos.
// Tudo pelo quadro global G; batida n = DROP + n * BEAT.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import type {CenaPeca, Pecas} from '../../pecas/peca';

loadFont({family: 'AntonPesca', url: staticFile('fontes/anton.ttf')});

export const BEAT = 60 / 130;
export const DROP = 214 / 30;
export const b = (n: number) => DROP + n * BEAT;
const COR = '#d8ff2f';
const lim = (v: number) => Math.min(1, Math.max(0, v));
const solta = (dt: number, dur: number) => (dt < 0 ? 0 : Math.pow(1 - lim(dt / dur), 3));

// batida do puxão e o ponto da água (0 a 1) onde o peixe estourou
const GOLPES = [
	{n: 0, x: 0.28, y: 0.4},
	{n: 5, x: 0.34, y: 0.43},
	{n: 9, x: 0.17, y: 0.47},
	{n: 14, x: 0.82, y: 0.6},
	{n: 17, x: 0.3, y: 0.31},
	{n: 21, x: 0.71, y: 0.39},
	{n: 27, x: 0.45, y: 0.39},
];
const RAJADA = [
	{n: 30, x: 0.34, y: 0.43},
	{n: 31, x: 0.17, y: 0.47},
	{n: 32, x: 0.71, y: 0.39},
	{n: 33, x: 0.28, y: 0.4},
	{n: 34, x: 0.3, y: 0.31},
	{n: 35, x: 0.45, y: 0.39},
];
const CORTES = [2.3, 3.9, 5.2, ...[0, 4, 8, 12, 16, 20, 26, 30, 31, 32, 33, 34, 35, 36].map(b)];

const useT = (cena: CenaPeca) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const ini = Math.round(cena.de * fps);
	return {t: (ini + frame) / fps, G: ini + frame, ini, width, height};
};

const Base: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const {t, G, ini, width, height} = useT(cena);
	const suspense = t < DROP;
	const nb = (t - DROP) / BEAT;
	let escala = 1.02;
	let ox = 0.5;
	let oy = 0.5;
	let tx = 0;
	let ty = 0;
	let rot = 0;
	let clarao = 0;
	let borrao = 0;
	if (suspense) {
		escala = 1.02 + 0.14 * Math.pow(t / DROP, 1.6);
		oy = t < 5.2 ? 0.45 : 0.4;
		ox = t < 5.2 ? 0.5 : 0.28;
	} else {
		const fraco = nb >= 36 ? 0.35 : 1;
		escala += fraco * 0.045 * solta((nb % 1) * BEAT, 0.3);
	}
	for (const g of [...GOLPES, ...RAJADA]) {
		const dt = t - b(g.n);
		const curto = g.n >= 30;
		const dur = curto ? BEAT : 1.15 * BEAT;
		if (dt < -0.02 || dt >= dur) continue;
		const entra = lim((dt + 0.02) / 0.1);
		const sai = 1 - lim((dt - dur + 0.2) / 0.2);
		escala += (curto ? 0.16 : 0.34) * (1 - Math.pow(1 - entra, 3)) * sai;
		ox = g.x;
		oy = g.y;
		const tr = solta(dt, 0.4) * (curto ? 14 : 30);
		tx += Math.sin(G * 2.9) * tr;
		ty += Math.cos(G * 3.7) * tr;
		rot += Math.sin(G * 2.1) * tr * 0.04;
		clarao = Math.max(clarao, solta(dt, 0.2) * (g.n === 0 ? 0.95 : curto ? 0.22 : 0.45));
	}
	for (const c of CORTES) {
		const d = Math.abs(t - c);
		if (d < 0.09) borrao = Math.max(borrao, (1 - d / 0.09) * (suspense ? 5 : 9));
	}
	const vazio = t >= DROP - 0.1 && t < DROP; // vácuo antes da batida
	const barras = suspense ? 0.085 : 0.085 * solta(t - DROP, 0.25);
	// coração: a tela escurece e volta a cada duas batidas no suspense
	const pulso = suspense ? solta((((t - DROP) % (2 * BEAT)) + 2 * BEAT) % (2 * BEAT), 0.5) : 0;
	const filtro = suspense
		? `saturate(${(0.55 + 0.2 * (t / DROP)).toFixed(3)}) contrast(1.12) brightness(${(0.86 - 0.06 * pulso).toFixed(3)})`
		: `saturate(1.28) contrast(1.1) brightness(0.98)`;
	const fim = lim((t - (b(46) - 0.5)) / 0.5);
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<AbsoluteFill
				style={{
					transformOrigin: `${ox * 100}% ${oy * 100}%`,
					transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${escala})`,
					filter: `${filtro}${borrao > 0.3 ? ` blur(${borrao.toFixed(1)}px)` : ''}`,
				}}
			>
				<OffthreadVideo src={staticFile('projetos/aleatorios-2412-2313/video.mp4')} trimBefore={ini} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: `radial-gradient(ellipse 80% 62% at 50% 45%, transparent 45%, rgba(0,0,0,${suspense ? 0.55 + 0.25 * pulso : 0.32}) 100%)`}} />
			<div style={{position: 'absolute', top: 0, left: 0, width, height: height * barras, background: '#000'}} />
			<div style={{position: 'absolute', bottom: 0, left: 0, width, height: height * barras, background: '#000'}} />
			{clarao > 0.01 && <AbsoluteFill style={{background: '#fff', opacity: clarao}} />}
			{(vazio || fim > 0) && <AbsoluteFill style={{background: '#000', opacity: vazio ? 0.92 : fim}} />}
		</AbsoluteFill>
	);
};

// Anel que fecha em cima do estouro + riscos de velocidade saindo do ponto.
const Mira: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const {t, width, height} = useT(cena);
	const g = GOLPES.find((x) => t >= b(x.n) - 0.05 && t < b(x.n) + 0.8 * BEAT);
	if (!g) return null;
	const dt = t - b(g.n) + 0.05;
	const fecha = 1 - Math.pow(1 - lim(dt / 0.18), 3);
	const op = 1 - lim((dt - 0.6 * BEAT) / (0.2 * BEAT));
	const cx = g.x * width;
	const cy = g.y * height;
	const r = width * (0.34 - 0.21 * fecha);
	const risco = solta(dt, 0.45);
	return (
		<svg width={width} height={height} style={{position: 'absolute', opacity: op}}>
			<g style={{filter: 'drop-shadow(0 0 14px rgba(0,0,0,0.6))'}}>
				<circle cx={cx} cy={cy} r={r} fill="none" stroke={COR} strokeWidth={8} strokeDasharray={`${r * 1.1} ${r * 0.47}`} transform={`rotate(${dt * 140} ${cx} ${cy})`} />
				{[0, 90, 180, 270].map((a) => (
					<line key={a} x1={cx + r * 0.82} y1={cy} x2={cx + r * 1.28} y2={cy} stroke={COR} strokeWidth={8} transform={`rotate(${a} ${cx} ${cy})`} />
				))}
			</g>
			{risco > 0.02 &&
				Array.from({length: 28}, (_, i) => {
					const a = (i / 28) * Math.PI * 2 + (i % 3) * 0.07;
					const d0 = width * (0.45 + 0.2 * ((i * 7) % 5) / 5) + (1 - risco) * width * 0.3;
					const d1 = d0 + width * 0.5 * risco;
					return <line key={i} x1={cx + Math.cos(a) * d0} y1={cy + Math.sin(a) * d0} x2={cx + Math.cos(a) * d1} y2={cy + Math.sin(a) * d1} stroke="#fff" strokeWidth={3 + (i % 4)} opacity={0.75 * risco} />;
				})}
		</svg>
	);
};

// Um texto por vez: {texto, pequeno?, estilo: 'calma' | 'golpe' | 'grito'}
const Texto: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const d = cena.dados as {texto: string; pequeno?: string; estilo: 'calma' | 'golpe' | 'grito'};
	const t = frame / fps;
	const dur = cena.ate - cena.de;
	const e = 1 - Math.pow(1 - lim(t / 0.14), 3);
	const op = Math.min(lim(t / 0.08), lim((dur - t) / 0.12));
	const calma = d.estilo === 'calma';
	const golpe = d.estilo === 'golpe';
	const escala = calma ? 1 + 0.05 * (t / dur) : 1 + (1 - e) * 1.1;
	const tam = width * (calma ? 0.075 : golpe ? 0.19 : 0.12) * (calma ? 1 : Math.min(1, 11 / Math.max(11, d.texto.length * (golpe ? 1.5 : 1))));
	return (
		<div style={{position: 'absolute', top: height * 0.66, width, textAlign: 'center', fontFamily: 'AntonPesca', textTransform: 'uppercase', opacity: op, transform: `scale(${escala}) rotate(${golpe ? -4 : 0}deg)`, textShadow: '0 6px 24px rgba(0,0,0,0.75)'}}>
			{d.pequeno ? <div style={{fontSize: width * 0.055, color: '#fff', letterSpacing: width * 0.012}}>{d.pequeno}</div> : null}
			<div style={{fontSize: tam, lineHeight: 1.08, color: golpe ? COR : '#fff', letterSpacing: calma ? width * 0.012 : 0, padding: '0 40px'}}>{d.texto}</div>
		</div>
	);
};

export const pecas: Pecas = {pescaBase: Base, pescaMira: Mira, pescaTexto: Texto};

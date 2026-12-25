// hist-comum · interface das histórias em capítulos 3D (@historiascommotions): textos neon, capítulos, gancho, CTA,
// passagem de névoa e o palco que troca de cenário. Tudo determinístico por "s" (segundo do vídeo).
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {Cena, Som} from '../../motor/plano';
import {anton, poppins} from '../../motor/tema';
import type {CenaPeca} from '../../pecas/peca';
import {AMARELO, D, Diretor, L, Trecho3D, V3, eo, rnd} from '../seca-1877/base';

export type K = [number, V3, V3, number?];
// [início, cenário, bloom, chaves de câmera]
export type Plano = [number, number, number, K[]];
// texto na tela: [de, até, grande, cor, tamanho, em cima, embaixo]
export type Frase = [number, number, React.ReactNode, string, number, string?, string?];
export type Cap = [number, number, string, string]; // de, até, nome, cor

const brilhoTxt = (c: string) => `0 0 10px ${c}, 0 0 30px ${c}, 0 0 66px ${c}, 0 6px 26px rgba(2,4,14,.95)`;
const sub: React.CSSProperties = {fontFamily: poppins, fontWeight: 800, fontSize: 46, letterSpacing: '0.12em', lineHeight: 1.3, textShadow: '0 3px 14px #000, 0 0 24px #000'};

const Txt: React.FC<{s: number; f: Frase}> = ({s, f: [de, ate, grande, cor, tam, cima, baixo]}) => {
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.28), sai = L((ate - s) / 0.12);
	return (
		<div style={{position: 'absolute', left: 30, right: 30, top: 225, textAlign: 'center', fontFamily: anton, fontSize: tam, lineHeight: 1.12, color: '#f6f9ff', opacity: k * sai, letterSpacing: `${0.09 * (1 - k) + 0.01}em`, transform: `translateY(${46 * (1 - k)}px) scale(${1 + (s - de) * 0.015})`, filter: k < 0.98 ? `blur(${16 * (1 - k)}px)` : undefined, textShadow: brilhoTxt(cor)}}>
			{cima && <div style={{...sub, marginBottom: 12}}>{cima}</div>}{grande}{baixo && <div style={sub}>{baixo}</div>}
		</div>
	);
};
const Capitulo: React.FC<{s: number; c: Cap; n: number}> = ({s, c: [de, ate, nome, cor], n}) => {
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.35), sai = L((ate - s) / 0.16);
	return (
		<div style={{position: 'absolute', top: 215, left: 0, right: 0, textAlign: 'center', opacity: k * sai, fontFamily: poppins, textShadow: '0 3px 16px rgba(0,0,0,.85)'}}>
			<div style={{fontWeight: 700, fontSize: 34, letterSpacing: '0.32em', color: '#fff', marginRight: '-0.32em'}}>CAPÍTULO {n}</div>
			<svg width={420} height={30} style={{margin: '8px auto', display: 'block'}}><path d="M10 15 Q 60 0 110 15 T 210 15 T 310 15 T 410 15" fill="none" stroke={cor} strokeWidth={6} strokeLinecap="round" strokeDasharray={440} strokeDashoffset={440 * (1 - k)} style={{filter: `drop-shadow(0 0 8px ${cor})`}} /></svg>
			<div style={{fontWeight: 900, fontSize: 66, letterSpacing: '0.05em', color: '#f6f9ff', textShadow: brilhoTxt(cor)}}>{nome}</div>
		</div>
	);
};
const Passagem: React.FC<{s: number; t: number; curta: boolean}> = ({s, t, curta}) => {
	const a = curta ? 0.13 : 0.2, b = curta ? 0.16 : 0.26, u = s - t;
	if (u < -a || u > b) return null;
	const e = u < 0 ? 1 + u / a : 1 - u / b, k = e * e * (3 - 2 * e), v = (u + a) / (a + b);
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
			<div style={{position: 'absolute', inset: 0, background: '#060a18', opacity: 0.88 * k}} />
			{Array.from({length: 9}).map((_, i) => { const y = rnd(i, 3) * 1900, x = -500 + v * 900 + rnd(i, 4) * 900, r = 420 + rnd(i, 5) * 300; return <div key={i} style={{position: 'absolute', left: x - r, top: y - r * 0.6, width: r * 2, height: r * 1.2, opacity: 0.5 * k, background: `radial-gradient(closest-side, ${i % 2 ? '#27457c' : '#3a2a66'}, transparent)`}} />; })}
		</div>
	);
};

export type Historia = {
	T: D;
	fog: string[];
	planos: Plano[];
	mundo: (m: number, s: number) => React.ReactNode;
	gancho: {cima: string; meio: string; baixo: string; cor: string; tam: number; ate: number};
	frases: Frase[];
	caps: Cap[];
};

const trechos = (h: Historia): Trecho3D[] => h.planos.map(([de, m, bloom, ks]) => ({de, fog: h.fog[m], dens: [[de, 0]], bloom, ks: ks.map(([t, p, a, f = 50]) => ({t, p, a, f}))}));

// O último plano volta ao primeiro cenário com o relógio negativo (s - T.fim), então o fim emenda no começo.
export const Palco: React.FC<{cena: CenaPeca; h: Historia}> = ({cena, h}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const s = cena.de + frame / fps;
	const {T, planos: pl, gancho: g} = h;
	let i = 0;
	pl.forEach((x, j) => s >= x[0] - 1e-4 && (i = j));
	const m = pl[i][1], volta = i === pl.length - 1;
	const opG = s < 8 ? L((g.ate - s) / 0.16) : L((s - T.fim + 0.34) / 0.28);
	const cta = eo((s - T.cta - 0.1) / 0.4), ctaSai = L((T.fim - 0.36 - s) / 0.25), toque = Math.max(0, Math.sin(L((s - T.handle) / 0.35) * Math.PI));
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: h.fog[m]}}>
			<ThreeCanvas width={width} height={height} gl={{antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'}} camera={{fov: 50, near: 0.1, far: 900}} style={{position: 'absolute', inset: 0}}>
				<React.Fragment key={volta ? 'v' : m}>{h.mundo(m, volta ? s - T.fim : s)}</React.Fragment>
				<Diretor s={s} trechos={trechos(h)} />
			</ThreeCanvas>
			<div style={{position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0'}}>
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 46%, transparent 55%, rgba(2,3,10,.55) 100%), linear-gradient(rgba(2,4,14,.6), transparent 36%)'}} />
				{!volta && <div style={{position: 'absolute', left: 0, right: 0, top: 1210, height: 420, opacity: L((s - 0.1) / 0.4) * L((T.cta - s) / 0.3), background: 'radial-gradient(closest-side, rgba(4,6,16,.55) 0%, rgba(4,6,16,.36) 35%, rgba(4,6,16,.14) 68%, transparent 100%)'}} />}
				{opG > 0 && (
					<div style={{position: 'absolute', top: 205, width: '100%', textAlign: 'center', opacity: opG, color: '#f6f9ff'}}>
						<div style={{...sub, fontSize: 58}}>{g.cima}</div>
						<div style={{fontFamily: anton, fontSize: g.tam, lineHeight: 1.14, textShadow: brilhoTxt(g.cor)}}>{g.meio}</div>
						<div style={{...sub, fontSize: 58}}>{g.baixo}</div>
					</div>
				)}
				{h.frases.map((f, j) => <Txt key={j} s={s} f={f} />)}
				{h.caps.map((c, j) => <Capitulo key={j} s={s} c={c} n={j + 1} />)}
				{s > T.cta && ctaSai > 0 && (
					<div style={{position: 'absolute', inset: 0, opacity: cta * ctaSai}}>
						<div style={{position: 'absolute', top: 215, width: '100%', textAlign: 'center', fontFamily: anton, fontSize: 210, lineHeight: 1, color: '#f6f9ff', textShadow: brilhoTxt(g.cor)}}>SEGUE</div>
						<div style={{position: 'absolute', top: 465, left: 60, right: 60, height: 148, borderRadius: 74, background: AMARELO, boxShadow: `0 0 ${36 + 50 * toque}px ${AMARELO}`, transform: `scale(${(0.8 + 0.2 * cta) * (1 + 0.06 * toque)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: poppins, fontWeight: 900, fontSize: 68, letterSpacing: '-0.01em', color: '#0a1030'}}>@historiascommotions</div>
						<div style={{position: 'absolute', top: 640, width: '100%', textAlign: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 54, color: '#fff', textShadow: '0 4px 18px #000, 0 0 30px #000'}}>pra ver a próxima história</div>
					</div>
				)}
				{pl.slice(1).map((p, j) => <Passagem key={j} s={s} t={p[0]} curta={p[1] === pl[j][1]} />)}
			</div>
		</div>
	);
};

// duas cenas (história e chamada), com os sons de cada uma
export const cenasHistoria = (nome: string, T: D, sons: [number, Som, number][]): Cena[] => {
	const ok = sons.map(([em, som, ganho]) => ({em, som, ganho}));
	const base = {tipo: 'peca' as const, nome, modo: 'cheia' as const, dados: {T, mistura: true}, som: null, sai: 'corte' as const};
	return [
		{...base, de: 0, ate: T.cta, sons: ok.filter((x) => x.em < T.cta)} as Cena,
		{...base, de: T.cta, ate: T.fim + 0.15, esconderLegenda: true, sons: ok.filter((x) => x.em >= T.cta)} as Cena,
	];
};

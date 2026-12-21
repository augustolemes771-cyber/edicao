// Trailer do DJ Gabriel Allves (festa-2112-1841).
//  trailerBase (cheia): vídeo base com pulso na batida, luz (abertura escura, facho de luz, respiro apagado) e faixas de cinema.
//  trailerLogo (sobre): logo do PROJETO C.A (abertura 20-24 e final 128-132).
// O nome GABRIEL ALLVES (atrás do DJ em 32-40 e a assinatura final) e as transições estão no video.mp4 (montar.py).
// Tudo pelo quadro global G; batida = G x 135/1800.
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {CenaPeca, Pecas} from '../../pecas/peca';
import {PASTA, DROPS, beat, decai, enquadrar, lim, qb, sai} from './base';

const useG = (cena: CenaPeca) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	return {G: Math.round(cena.de * fps) + frame, frame, width, height, ini: Math.round(cena.de * fps)};
};

// ── base ─────────────────────────────────────────────────────────────────────────────────────────
const faixaDe = (b: number) => {
	// altura de cada faixa de cinema (fração da tela)
	if (b < 24) return 0.115;
	if (b < 31.5) return 0.115 + 0.05 * lim((b - 24) / 7.5);
	if (b < 32) return 0.165;
	if (b < 96) return 0;
	if (b < 104) return 0.115 * sai((b - 96) / 1.5) + 0.05 * lim((b - 101) / 3);
	return 0;
};

const Base: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const {G, width, height, ini} = useG(cena);
	const b = beat(G);
	const e = enquadrar(G, width);
	const k = Math.floor(b + 0.02);
	const f = G - qb(k);
	// ── luz ──
	let brilho = 1;
	let sat = 1;
	let contraste = 1;
	if (b < 24) {
		// abertura: a luz "acende" a cada impacto e apaga devagar
		const impactos = [0, 4, 9, 16, 20].map((i) => decai(G - qb(i), 26));
		brilho = 0.72 + 0.55 * Math.max(...impactos);
		sat = 0.85;
		contraste = 1.08;
		brilho *= lim(G / 26);
	} else if (b < 32) {
		brilho = 0.85 + 0.3 * decai(f, 6) * lim((b - 24) / 6);
		if (b >= 31) sat = 1 - 0.8 * lim(b - 31);
	} else if (b >= 96 && b < 104) {
		const t = lim((b - 96) / 8);
		brilho = 0.92 - 0.28 * t;
		sat = 0.95 - 0.55 * t;
		contraste = 1.14;
	} else {
		brilho = 1 + 0.2 * decai(f, 6) * (k % 2 === 0 ? 1 : 0.4);
		sat = 1.06;
	}
	if (b >= 130) brilho *= 1 - 0.85 * lim((b - 130) / 2);
	// ── clarões ──
	let clarao = 0;
	for (const d of DROPS) clarao = Math.max(clarao, decai(G - qb(d), 9) * 0.95);
	// vácuo antes das viradas: preto por 3 quadros
	const preto = DROPS.some((d) => G >= qb(d) - 3 && G < qb(d));
	const faixa = faixaDe(b) * height;
	const facho = b >= 32 && !(b >= 96 && b < 104) ? 0.3 : b < 24 ? 0.16 : 0;
	const lado = Math.sin((b / 4) * Math.PI);
	const video: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'};
	const camada: React.CSSProperties = {transform: e.transform, filter: `brightness(${brilho.toFixed(3)}) saturate(${sat.toFixed(3)}) contrast(${contraste})`};
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<AbsoluteFill style={camada}>
				<OffthreadVideo src={staticFile(`${PASTA}/video.mp4`)} trimBefore={ini} style={video} />
			</AbsoluteFill>
			{facho > 0 && (
				<AbsoluteFill
					style={{
						mixBlendMode: 'screen',
						opacity: facho * (0.6 + 0.8 * decai(f, 8)),
						background: `radial-gradient(60% 45% at ${50 + 55 * lado}% 0%, #8a4dff 0%, transparent 70%), radial-gradient(55% 40% at ${50 - 55 * lado}% 100%, #00a6ff 0%, transparent 70%)`,
					}}
				/>
			)}
			<AbsoluteFill style={{background: `radial-gradient(ellipse 85% 65% at 50% 45%, transparent 45%, rgba(0,0,0,${b < 24 || (b >= 96 && b < 104) ? 0.82 : 0.4}) 100%)`}} />
			{clarao > 0.01 && <AbsoluteFill style={{background: '#fff', opacity: clarao}} />}
			{faixa > 1 && (
				<>
					<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: faixa, background: '#000'}} />
					<div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: faixa, background: '#000'}} />
				</>
			)}
			{preto && <AbsoluteFill style={{background: '#000'}} />}
		</AbsoluteFill>
	);
};

// ── logo do evento ───────────────────────────────────────────────────────────────────────────────
const Logo: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const {G, frame, width, height} = useG(cena);
	const d = (cena.dados ?? {}) as {cy?: number; larg?: number};
	const lado = (d.larg ?? 0.6) * width;
	const revela = sai(frame / 9);
	const some = lim((qb(132) - G) / 6) * (beat(G) < 24.5 ? lim((qb(24) - G) / 5) : 1);
	const v = -25 + lim((frame - 4) / 22) * 150;
	const mascara = `linear-gradient(115deg, transparent ${v - 14}%, #000 ${v}%, transparent ${v + 14}%)`;
	const img: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%'};
	const src = staticFile(`${PASTA}/logo.jpg`);
	return (
		<div
			style={{
				position: 'absolute',
				left: (width - lado) / 2,
				top: (d.cy ?? 0.4) * height - lado / 2,
				width: lado,
				height: lado,
				transform: `scale(${0.85 + 0.15 * revela + 0.03 * frame / 60})`,
				opacity: some,
				mixBlendMode: 'screen',
				clipPath: `circle(${revela * 120}% at 50% 19%)`,
				background: '#000',
				filter: 'contrast(1.06)',
			}}
		>
			<Img src={src} style={img} />
			<Img src={src} style={{...img, filter: 'brightness(2.1) saturate(0.85)', WebkitMaskImage: mascara, maskImage: mascara}} />
		</div>
	);
};

export const pecas: Pecas = {trailerBase: Base, trailerLogo: Logo};

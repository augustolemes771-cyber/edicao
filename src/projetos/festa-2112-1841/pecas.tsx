// Trailer do DJ Gabriel Allves (festa-2112-1841).
//  trailerBase (cheia): vídeo base com pulso na batida, luz (abertura escura, facho de luz, respiro apagado). Tela cheia, sem faixas pretas.
//  trailerLogo (sobre): logo do PROJETO C.A (abertura 20-24 e final 128-132).
// O nome GABRIEL ALLVES (atrás do DJ em 32-40 e a assinatura final) e as transições estão no video.mp4 (montar.py).
// Tudo pelo quadro global G; batida = G x 135/1800.
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {FontLoader} from 'three/examples/jsm/loaders/FontLoader.js';
import {TextGeometry} from 'three/examples/jsm/geometries/TextGeometry.js';
import fonteJson from '../../../public/fontes/montserrat-black.typeface.json';
import type {CenaPeca, Pecas} from '../../pecas/peca';
import {PASTA, VIDEO, DROPS, beat, decai, enquadrar, lim, qb, sai} from './base';

const useG = (cena: CenaPeca) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	return {G: Math.round(cena.de * fps) + frame, frame, width, height, ini: Math.round(cena.de * fps)};
};

// ── base ─────────────────────────────────────────────────────────────────────────────────────────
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
		brilho = 0.84 + 0.42 * Math.max(...impactos);
		sat = 0.85;
		contraste = 1.08;
		brilho *= lim(G / 26);
	} else if (b < 32) {
		brilho = 0.85 + 0.3 * decai(f, 6) * lim((b - 24) / 6);
		if (b >= 31) sat = 1 - 0.8 * lim(b - 31);
	} else if (b >= 96 && b < 104) {
		const t = lim((b - 96) / 8);
		brilho = 1.0 - 0.22 * t;
		sat = 0.95 - 0.55 * t;
		contraste = 1.14;
	} else {
		brilho = 1 + 0.2 * decai(f, 6) * (k % 2 === 0 ? 1 : 0.4);
		sat = 1.06;
	}
	if (b >= 130) brilho *= 1 - 0.85 * lim((b - 130) / 2);
	// ── clarões ──
	let clarao = 0;
	for (const d of DROPS) clarao = Math.max(clarao, decai(G - qb(d), 9) * (d === 104 ? 0.3 : 0.95)); // em 104 a passagem é o feixe
	// vácuo antes das viradas: preto por 3 quadros
	const preto = DROPS.some((d) => d !== 104 && G >= qb(d) - 3 && G < qb(d));
	const facho = b >= 75.8 && b < 80.2 ? 0 : b >= 32 && // tela em três: preto e branco sem luz colorida por cima
		 !(b >= 96 && b < 104) ? 0.3 : b < 24 ? 0.16 : 0;
	const lado = Math.sin((b / 4) * Math.PI);
	const video: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'};
	const camada: React.CSSProperties = {transform: e.transform, filter: `brightness(${brilho.toFixed(3)}) saturate(${sat.toFixed(3)}) contrast(${contraste})`};
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<AbsoluteFill style={camada}>
				<OffthreadVideo src={staticFile(`${PASTA}/${VIDEO}`)} trimBefore={ini} style={video} muted />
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
			<AbsoluteFill style={{background: `radial-gradient(ellipse 85% 65% at 50% 45%, transparent 45%, rgba(0,0,0,${b < 24 || (b >= 96 && b < 104) ? 0.6 : 0.4}) 100%)`}} />
			{clarao > 0.01 && <AbsoluteFill style={{background: '#fff', opacity: clarao}} />}
			{preto && <AbsoluteFill style={{background: '#000'}} />}
		</AbsoluteFill>
	);
};

// ── logo do evento ───────────────────────────────────────────────────────────────────────────────
const Logo: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const {G, frame, width, height} = useG(cena);
	const d = (cena.dados ?? {}) as {cy?: number; larg?: number; cx?: number};
	const lado = (d.larg ?? 0.6) * width;
	const dur = Math.round((cena.ate - cena.de) * 30);
	// entrada: nasce pequena e desfocada, passa um pouco do tamanho e assenta, com a revelação a partir da coroa
	const t = lim(frame / 12);
	const volta = 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
	// saída: avança para a câmera, desfoca e some
	const s = lim((frame - (dur - 10)) / 10);
	const escala = (0.35 + 0.65 * volta + 0.04 * (frame / 60)) * (1 + 1.3 * s * s);
	const desfoque = ((1 - sai(t)) * 18 + s * s * 22) * (width / 1080);
	const revela = sai(frame / 11);
	const some = sai(frame / 4) * (1 - s);
	const v = -25 + lim((frame - 6) / 22) * 150;
	const mascara = `linear-gradient(115deg, transparent ${v - 14}%, #000 ${v}%, transparent ${v + 14}%)`;
	const img: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%'};
	const src = staticFile(`${PASTA}/logo.jpg`);
	return (
		<>
		<div style={{position: 'absolute', left: (d.cx ?? 0.5) * width - lado * 0.75, top: (d.cy ?? 0.4) * height - lado * 0.75, width: lado * 1.5, height: lado * 1.5, opacity: some, background: 'radial-gradient(circle, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.45) 42%, rgba(0,0,0,0) 70%)'}} />
		<div
			style={{
				position: 'absolute',
				left: (d.cx ?? 0.5) * width - lado / 2,
				top: (d.cy ?? 0.4) * height - lado / 2,
				width: lado,
				height: lado,
				transform: `scale(${escala.toFixed(4)})`,
				opacity: some,
				mixBlendMode: 'screen',
				clipPath: `circle(${revela * 120}% at 50% 19%)`,
				background: '#000',
				filter: `contrast(1.06) blur(${desfoque.toFixed(1)}px)`,
			}}
		>
			<Img src={src} style={img} />
			<Img src={src} style={{...img, filter: 'brightness(2.1) saturate(0.85)', WebkitMaskImage: mascara, maskImage: mascara}} />
		</div>
		</>
	);
};

// ── arroba do Instagram do DJ, em 3D: entra girando, atravessa a tela e para no alto ─────────────────
const fonte = new FontLoader().parse(fonteJson as never);
const CAM = 20;
const ALT = 2 * CAM * Math.tan((15 * Math.PI) / 180); // altura visível no plano z = 0 (lente de 30 graus)
const Arroba: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const d = (cena.dados ?? {}) as {texto?: string; cy?: number; larg?: number};
	const larguraTela = (ALT * width) / height;
	const {geo, escala} = React.useMemo(() => {
		const g = new TextGeometry(d.texto ?? '', {font: fonte, size: 1, depth: 0.42, curveSegments: 12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.022, bevelSegments: 4});
		g.computeBoundingBox();
		const b = g.boundingBox!;
		g.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -0.21);
		return {geo: g, escala: (larguraTela * (d.larg ?? 0.86)) / (b.max.x - b.min.x)};
	}, [d.texto, d.larg, larguraTela]);
	const mats = React.useMemo(
		() => [
			new THREE.MeshStandardMaterial({color: '#ffffff', emissive: '#8c8c96', roughness: 0.35, metalness: 0.1}), // frente
			new THREE.MeshStandardMaterial({color: '#7b3cff', emissive: '#2a0a6e', roughness: 0.4, metalness: 0.3}), // laterais
		],
		[],
	);
	const dur = Math.round((cena.ate - cena.de) * 30);
	const t = lim(frame / 24); // entra no primeiro quadro e chega ao alto em 0,8 s
	const p = 1 - (1 - t) ** 3; // chega rápido e assenta
	const s = lim((frame - (dur - 9)) / 9); // saída: gira e sobe para fora
	const alto = (0.5 - (d.cy ?? 0.14)) * ALT;
	const x = -larguraTela * 1.25 * (1 - p) + Math.sin(Math.PI * t) * larguraTela * 0.22;
	const y = alto * p - ALT * 0.04 * (1 - p) + s * s * ALT * 0.28;
	const z = 7 * Math.sin(Math.PI * t); // passa perto da câmera no meio do caminho
	const parado = lim((frame - 24) / 20);
	const giroY = -4 * Math.PI * (1 - p) + 0.14 * parado * Math.sin((frame - 24) / 22) + s * s * Math.PI * 1.5;
	const giroX = 0.5 * (1 - p) - 0.06 * p;
	return (
		<AbsoluteFill style={{opacity: lim((frame + 1) / 3) * (1 - s), filter: 'drop-shadow(0 0 18px rgba(140,80,255,0.55)) drop-shadow(0 10px 18px rgba(0,0,0,0.7))'}}>
			<ThreeCanvas width={width} height={height} gl={{alpha: true, antialias: true}} camera={{fov: 30, position: [0, 0, CAM], near: 0.1, far: 80}}>
				<ambientLight intensity={0.55} />
				<directionalLight position={[-3, 5, 9]} intensity={1.5} color="#ffffff" />
				<directionalLight position={[6, -2, 4]} intensity={1.2} color="#59c8ff" />
				<pointLight position={[-6 + (((frame - 24) % 60) / 60) * 12, alto, 2.5]} intensity={frame > 24 ? 18 : 0} distance={9} color="#ffffff" />
				<mesh geometry={geo} material={mats} position={[x, y, z]} rotation={[giroX, giroY, 0]} scale={escala} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};

export const pecas: Pecas = {trailerBase: Base, trailerLogo: Logo, trailerArroba: Arroba};

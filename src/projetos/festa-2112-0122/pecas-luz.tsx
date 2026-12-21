// Peças de luz do festa-2112-0122: festaEq (equalizador 3D, batidas 56-60) e festaPoeira (poeira de ouro e vazamento de luz
// nos momentos lentos). Tudo calculado pela batida/quadro GLOBAL (135 BPM, 30 fps), sem depender da janela da cena.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import type {CenaPeca, Pecas} from '../../pecas/peca';
import {AmbienteEstudio} from '../../pecas/tres/Realismo';

const grampo = (x: number) => Math.min(1, Math.max(0, x));
const suave = (x: number) => {
	const t = grampo(x);
	return t * t * (3 - 2 * t);
};

const useTempo = (cena: CenaPeca) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const t = cena.de + frame / fps;
	return {frame, fps, width, height, b: (t * 135) / 60, q: Math.round(t * 30), fim: Math.round((cena.ate - cena.de) * fps)};
};

// ── Equalizador 3D ────────────────────────────────────────────────────────────────────────────────────────────────
// Energia real do IMG_1860.wav entre 63,17 e 64,95 s (quadros globais 747 a 800, batidas 56-60): FFT de 16 bandas
// logarítmicas (35 Hz a 14 kHz), em dB relativo por banda, ataque imediato e queda rápida, somado ao envelope do bumbo.
// Cada linha = 1 quadro; cada dígito = altura 0-9 de uma barra (grave à esquerda, agudo à direita).
const EQ_Q0 = 747;
const EQ = (
	'8543433345535333 8534479997644434 9778887996857433 9666876789856433 6544977656745322 9755977866645333 ' +
	'8544765654534333 9644665644444333 9544764544433333 8443663433333333 9533654474748733 8433644469958633 ' +
	'8533555469747533 8544544357646433 8443445798999987 9647769988999999 7656557999899999 7545445887897777 ' +
	'9855445877777666 8644434677666555 9544444666655554 9533468985544444 7657996794433333 8858975674436433 ' +
	'6646875556648422 9756877658658533 8544765546446433 9644766545445433 9546899995557433 9666777988999534 ' +
	'7545556668867423 9746576767656433 7546486575545323 9656688876545333 8547798955444333 6438887753333222 ' +
	'4356675543222222 5999886564334333 5999865554333333 5999855753333333 5999855553333344 5998649798879899 ' +
	'4898667788978899 7876656688768888 5555764466546566 8556766555545555 8445555444444444 9767554444444444 ' +
	'9658679985444444 9656678774333333 9958688774333333 7646787553223333 9857697874333344 9656576664333333'
).split(' ');

const N_BARRAS = 16;
const SEG = 9;
const PASSO = 0.212;
const LARG = 0.158;
const H_SEG = 0.066;
const V_SEG = 0.0835; // passo vertical: 9 segmentos = 0,75 u ≈ 192 px (10% da tela)
const DIST = 14;
const FOV = 30;
const PX = 960 / (DIST * Math.tan((FOV / 2) * (Math.PI / 180))); // px por unidade no plano z = 0
const Y_BASE = (960 - 0.715 * 1920) / PX;
const X_CENTRO = (0.48 - 0.5) * 1080 / PX;

const Barras: React.FC<{alturas: number[]}> = ({alturas}) => {
	const {caixa, topo, mats} = useMemo(() => {
		const metal = (cor: string, emissivo: string, i: number, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
			new THREE.MeshPhysicalMaterial({
				color: cor,
				metalness: 0.92,
				roughness: 0.2,
				clearcoat: 0.7,
				clearcoatRoughness: 0.1,
				envMapIntensity: 1.7,
				emissive: new THREE.Color(emissivo),
				emissiveIntensity: i,
				...extra,
			});
		const par = (cor: string, emissivo: string, forca: number, topoCor: string) => ({
			corpo: metal(cor, emissivo, forca),
			reflexo: [0.26, 0.15, 0.08, 0.035].map((op) => metal(cor, emissivo, forca * 1.4, {transparent: true, opacity: op, depthWrite: false})),
			cume: new THREE.MeshBasicMaterial({color: topoCor, toneMapped: false}),
		});
		return {
			caixa: new THREE.BoxGeometry(LARG, H_SEG, LARG),
			topo: new THREE.BoxGeometry(LARG * 1.04, 0.022, LARG * 1.04),
			mats: [par('#f2b546', '#a4660c', 0.42, '#ffe7ae'), par('#dfe3ea', '#6f7888', 0.34, '#ffffff')],
		};
	}, []);
	return (
		<group position={[X_CENTRO, Y_BASE, 0]}>
			{alturas.map((h, i) => {
				const u = (i - (N_BARRAS - 1) / 2) / ((N_BARRAS - 1) / 2);
				const m = mats[i % 2];
				const n = h * SEG;
				const cheios = Math.floor(n);
				const resto = n - cheios;
				const blocos = Array.from({length: Math.ceil(n - 0.02)}, (_, s) => (s < cheios ? 1 : resto));
				return (
					// arco suave: as pontas vêm um pouco para a frente e giram para o centro
					<group key={i} position={[u * ((N_BARRAS - 1) / 2) * PASSO, 0, u * u * 0.55 - 0.28]} rotation={[0, -u * 0.22, 0]}>
						{blocos.map((f, s) => (
							<mesh key={s} geometry={caixa} material={m.corpo} position={[0, s * V_SEG + (H_SEG * f) / 2, 0]} scale={[1, f, 1]} />
						))}
						{n > 0.05 ? <mesh geometry={topo} material={m.cume} position={[0, Math.max(0, n - 1) * V_SEG + H_SEG * Math.min(1, n) + 0.03, 0]} /> : null}
						{blocos.slice(0, m.reflexo.length).map((f, s) => (
							<mesh key={`r${s}`} geometry={caixa} material={m.reflexo[s]} position={[0, -0.03 - s * V_SEG - (H_SEG * f) / 2, 0]} scale={[1, f, 1]} />
						))}
					</group>
				);
			})}
			{/* fio de luz do chão */}
			<mesh position={[0, -0.014, 0.1]}>
				<boxGeometry args={[N_BARRAS * PASSO + 0.06, 0.006, 0.006]} />
				<meshBasicMaterial color="#ffd27a" toneMapped={false} transparent opacity={0.85} />
			</mesh>
		</group>
	);
};

const FestaEq: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const {width, height, q, b} = useTempo(cena);
	const k = q - EQ_Q0;
	// sobe do zero em 4 quadros na batida 56 e desce em 4 na 60 (quadros 747 e 800)
	const sobe = 1 - Math.pow(1 - grampo((k + 1) / 4), 3);
	const desce = grampo((800 - q) / 4);
	const vida = Math.min(sobe, desce);
	if (vida <= 0) return null;
	const linha = EQ[Math.max(0, Math.min(EQ.length - 1, k))];
	const alturas = Array.from({length: N_BARRAS}, (_, i) => Math.max(0.09, Number(linha[i]) / 9) * vida);
	const golpe = Math.exp(-(b - Math.floor(b)) * 6);
	return (
		<AbsoluteFill>
			{/* escurece só a base para as barras lerem sobre os cones */}
			<AbsoluteFill
				style={{
					opacity: vida,
					background: 'radial-gradient(ellipse 58% 12% at 48% 68%, rgba(8,4,14,0.74) 0%, rgba(8,4,14,0.5) 55%, rgba(8,4,14,0) 100%)',
				}}
			/>
			<AbsoluteFill style={{filter: `drop-shadow(0 0 ${8 + golpe * 14}px rgba(255,190,80,${0.35 + golpe * 0.35})) drop-shadow(0 14px 18px rgba(0,0,0,0.55))`}}>
				<ThreeCanvas
					width={width}
					height={height}
					camera={{fov: FOV, position: [0, 0, DIST], near: 0.1, far: 60}}
					gl={{alpha: true, antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1}}
				>
					<AmbienteEstudio intensidade={1.1} />
					<ambientLight intensity={0.35} />
					<directionalLight position={[-4, 5, 6]} intensity={2.2} color="#fff0d2" />
					<directionalLight position={[5, 1, 3]} intensity={1.1} color="#ffc95a" />
					<pointLight position={[0, Y_BASE + 1, 1.4]} intensity={1.5 + golpe * 4} color="#ffd9a0" />
					<Barras alturas={alturas} />
				</ThreeCanvas>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ── Poeira de ouro e vazamento de luz ─────────────────────────────────────────────────────────────────────────────
const semPulso = (b: number) => (b >= 36 && b < 40) || (b >= 48 && b < 52);

// Rosto do DJ em cada momento (x, y, raio, fração da tela): a poeira se apaga ali.
const rostoEm = (b: number): [number, number, number] | null => {
	if (b < 8) return [0.52, 0.29, 0.16];
	if (b >= 35 && b < 36) return [0.55, 0.42, 0.2];
	if (b >= 36 && b < 38) return [0.6, 0.3, 0.19];
	if (b >= 38 && b < 40) return [0.5, 0.22, 0.18];
	if (b >= 68 && b < 70) return [0.27, 0.19, 0.17];
	if (b >= 98 && b < 100) return [0.33, 0.25, 0.17];
	if (b >= 116 && b < 120) return [0.49, 0.23, 0.18];
	return null;
};

// Deslocamento extra acumulado pelos empurrões: cada batida sobe um degrau rápido que desacelera.
const empurrao = (b: number) => {
	const conta = (ate: number) => ate - (Math.max(0, Math.min(ate, 40) - 36) + Math.max(0, Math.min(ate, 52) - 48));
	if (semPulso(b)) return Math.floor(conta(b));
	const i = Math.floor(b);
	return conta(i) + 1 - Math.pow(1 - (b - i), 3);
};

// Vazamentos: [batida inicial, duração em batidas, lado (-1 esquerda, 1 direita), altura]
const VAZAMENTOS: [number, number, -1 | 1, number][] = [
	[6, 2, -1, 0.62],
	[35, 2, 1, 0.2],
	[37.5, 2, -1, 0.7],
	[68, 2, 1, 0.55],
	[98, 2, 1, 0.66],
	[116, 2, -1, 0.3],
	[120, 2, 1, 0.14],
	[124, 2, -1, 0.74],
];

const TOTAL = 210;

const FestaPoeira: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const {frame, width, height, b, fim} = useTempo(cena);
	const ref = useRef<HTMLCanvasElement>(null);
	const final = b >= 116;
	// densidade: leve no começo, média nos slows e break, densa no plano final/assinatura (cresce de 116 a 121)
	const quantas = b < 8 ? 70 : final ? Math.round(130 + 80 * suave((b - 116) / 5)) : 115;
	const forca = b < 8 ? 0.75 : 1;
	// entra e sai em 4 quadros; no fim do vídeo fica acesa até o flash do loop
	const borda = Math.min(grampo((frame + 1) / 4), cena.ate * 30 >= 1700 ? 1 : grampo((fim - frame) / 4));
	const rosto = (cena.dados as {rosto?: [number, number, number]} | undefined)?.rosto ?? rostoEm(b);
	const brilho = semPulso(b) ? 0 : Math.exp(-(b - Math.floor(b)) * 4.5);

	useLayoutEffect(() => {
		const g = ref.current?.getContext('2d');
		if (!g) return;
		const W = 1080;
		const H = 1920;
		g.clearRect(0, 0, W, H);
		g.globalCompositeOperation = 'lighter';
		const t = (b * 60) / 135;
		const passo = empurrao(b);
		for (let i = 0; i < Math.min(quantas, TOTAL); i++) {
			const r = (s: string) => random(`poeira-${s}-${i}`);
			const tipo = r('t');
			const perto = tipo > 0.9; // bokeh grande em primeiro plano
			const medio = !perto && tipo > 0.62;
			const prof = perto ? 0.8 + r('d') * 0.2 : medio ? 0.45 + r('d') * 0.3 : 0.1 + r('d') * 0.3;
			const raio = perto ? 20 + r('s') * 30 : medio ? 6 + r('s') * 8 : 2 + r('s') * 3.2;
			const sobe = (0.012 + prof * 0.03) * t * (final ? 1.5 : 1) + passo * (0.004 + prof * 0.011);
			const y = ((((r('y') - sobe) % 1.12) + 1.12) % 1.12) - 0.06;
			const x = r('x') + Math.sin(t * (0.5 + r('v')) + r('f') * 6.283) * (0.012 + prof * 0.025) + (r('dx') - 0.5) * 0.012 * t * 0.2;
			const xx = (((x % 1) + 1) % 1) * W;
			const yy = y * H;
			let a = perto ? 0.2 + r('a') * 0.16 : medio ? 0.45 + r('a') * 0.3 : 0.6 + r('a') * 0.4;
			// cintilar: parte das partículas acende a cada batida
			const acende = r(`c${Math.floor(b)}`) > 0.55 ? brilho : brilho * 0.25;
			a *= forca * (0.8 + 0.2 * Math.sin(t * 3 + r('p') * 6.283)) * (1 + acende * 0.8);
			if (rosto) {
				const d = Math.hypot(xx - rosto[0] * W, (yy - rosto[1] * H) * 0.85) / (rosto[2] * W);
				a *= 0.04 + 0.96 * suave((d - 0.7) / 0.8);
			}
			// na assinatura, fraca em cima da logo e do nome
			if (b >= 120 && x > 0.14 && x < 0.86 && y > 0.24 && y < 0.67) a *= 0.5;
			a = Math.min(1, a);
			if (a < 0.02) continue;
			const prata = r('cor') > 0.86;
			const cor = prata ? '232,236,245' : r('tom') > 0.5 ? '255,201,90' : '255,218,140';
			const grad = g.createRadialGradient(xx, yy, 0, xx, yy, raio * (perto ? 1 : 2.6));
			if (perto) {
				// disco de desfoque: miolo uniforme e borda um pouco mais clara
				grad.addColorStop(0, `rgba(${cor},${a * 0.7})`);
				grad.addColorStop(0.72, `rgba(${cor},${a * 0.85})`);
				grad.addColorStop(1, `rgba(${cor},0)`);
			} else {
				grad.addColorStop(0, `rgba(255,244,214,${a})`);
				grad.addColorStop(0.36, `rgba(${cor},${a * 0.85})`);
				grad.addColorStop(1, `rgba(${cor},0)`);
			}
			g.fillStyle = grad;
			g.beginPath();
			g.arc(xx, yy, raio * (perto ? 1 : 2.6), 0, 6.283);
			g.fill();
			// estrelinha nas partículas que acendem na batida
			if (medio && acende > 0.35 && r('e') > 0.6) {
				const L = raio * 4.5 * acende;
				g.fillStyle = `rgba(255,236,190,${Math.min(1, a) * acende})`;
				g.fillRect(xx - L, yy - 1, L * 2, 2);
				g.fillRect(xx - 1, yy - L, 2, L * 2);
			}
		}
	});

	return (
		<AbsoluteFill style={{opacity: borda, mixBlendMode: 'screen', pointerEvents: 'none'}}>
			{VAZAMENTOS.map(([de, dur, lado, alto], i) => {
				const p = (b - de) / dur;
				if (p <= 0 || p >= 1) return null;
				const op = Math.sin(Math.PI * p) * (b >= 120 ? 0.5 : 0.62);
				// entra pela borda, atravessa um pedaço e volta a sumir
				const cx = lado < 0 ? -18 + p * 46 : 118 - p * 46;
				const cy = alto * 100 - p * 10;
				return (
					<AbsoluteFill
						key={i}
						style={{
							opacity: op,
							background:
								`radial-gradient(ellipse 62% 24% at ${cx}% ${cy}%, rgba(255,178,66,0.95) 0%, rgba(232,128,28,0.5) 38%, rgba(190,90,10,0) 74%), ` +
								`radial-gradient(ellipse 16% 40% at ${cx + lado * -6}% ${cy + 4}%, rgba(255,226,160,0.6) 0%, rgba(255,190,90,0) 72%)`,
						}}
					/>
				);
			})}
			<canvas ref={ref} width={1080} height={1920} style={{width, height}} />
		</AbsoluteFill>
	);
};

export const pecas: Pecas = {
	festaEq: FestaEq,
	festaPoeira: FestaPoeira,
};

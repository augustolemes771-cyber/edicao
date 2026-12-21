// Peças de marca do aftermovie do DJ Gabriel Allves (evento PROJETO C.A), festa-2112-0122.
//   festaNome  (NomeAllves3D): GABRIEL / ALLVES em 3D, face prata cromada e laterais ouro. Três modos pela batida global:
//              slam (2-4), atrás do DJ (20-26, com o recorte RVM recorte-nome.webm) e assinatura (117-128).
//   festaCoroa (Coroa3D): coroa de ouro 3D. Aparições 4-6 (acima do stinger), 15,5-16 (coroação na cabeça do DJ no quadro
//              congelado) e 120-121,5 (desce e pousa na coroa da logo, que acende).
//   festaLogo  (LogoEvento): a logo original (logo.jpg) em mix-blend screen, sem redesenhar. Stinger 4-6 e assinatura 120-128.
// Grade: 135 BPM a 30 fps, quadro da batida b = round(b x 13,3333). Tudo é calculado pela batida GLOBAL
// (b = (cena.de + frame/fps) x 135/60), então a janela da cena pode ser maior que o trecho útil.
// O vídeo base (video.mp4) não tem zoom: o zoom de cada corte (cortes.json) e o pulso de batida do plano são aplicados por
// cima pela PulsoBatida. Peças que precisam casar com a imagem (coroa na cabeça, recorte do DJ) refazem essa mesma conta.
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {FontLoader} from 'three/examples/jsm/loaders/FontLoader.js';
import {TextGeometry} from 'three/examples/jsm/geometries/TextGeometry.js';
import type {CenaPeca, Pecas} from '../../pecas/peca';
import {AmbienteEstudio, comRugosidade} from '../../pecas/tres/Realismo';
import fonteJson from '../../../public/fontes/montserrat-black.typeface.json';
import cortesJson from './cortes.json';

// ── Grade e tempo ────────────────────────────────────────────────────────────────────────────────────────────────
const PASTA = 'projetos/festa-2112-0122';
const BPM = 135;
const QPB = (30 * 60) / BPM; // quadros por batida (13,333)
const qb = (b: number) => Math.round(b * QPB);
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const easeOut = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
const easeIn = (t: number) => Math.min(1, Math.max(0, t)) ** 2;
const decai = (f: number, dur: number) => (f < 0 || f >= dur ? 0 : (1 - f / dur) ** 2);

// Quadro global (do vídeo editado) e batida global da peça.
const useTempo = (cena: CenaPeca) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const g0 = Math.round(cena.de * fps);
	const gq = g0 + frame;
	const b = ((cena.de + frame / fps) * BPM) / 60;
	return {frame, fps, width, height, g0, gq, b};
};

// Batida inteira mais recente e quadros desde ela.
const ultimaBatida = (gq: number) => {
	let lb = Math.floor(gq / QPB + 1e-6);
	if (qb(lb) > gq) lb -= 1;
	return {lb, f: gq - qb(lb)};
};
// Pulso próprio das peças: +amp em cada batida, decaindo em 6 quadros.
const pulso = (gq: number, amp: number, dur = 6) => 1 + amp * decai(ultimaBatida(gq).f, dur);
// Varredura de luz por compasso (downbeat): 0 a 1 nos 14 quadros depois do downbeat, null fora.
const varreduraCompasso = (gq: number, dur = 14) => {
	const db = Math.floor(gq / QPB / 4 + 1e-6) * 4;
	const f = gq - qb(db);
	return f >= 0 && f < dur ? f / dur : null;
};

// ── Zoom e pulso do vídeo base (mesma conta da PulsoBatida, pelo cortes.json e pelo plano) ──────────────────────────
type Zoom = {tipo: string; z0?: number; z1?: number; em?: number; z?: number[]};
type Corte = {q0: number; q1: number; batida: number; foco: number[]; zoom: Zoom};
const CORTES = (cortesJson as unknown as {cortes: Corte[]}).cortes;
const corteEm = (gq: number) => CORTES.find((c) => gq >= c.q0 && gq < c.q1);
const zoomDoCorte = (c: Corte, gq: number) => {
	const z = c.zoom;
	const p = (gq - c.q0) / Math.max(1, c.q1 - c.q0);
	if (z.tipo === 'punch') return (gq - c.q0) / 30 >= (z.em ?? 0) ? (z.z1 ?? 1) : (z.z0 ?? 1);
	if (z.tipo === 'degraus' && z.z?.length) return z.z[Math.min(z.z.length - 1, Math.floor(p * z.z.length))];
	return (z.z0 ?? 1) + ((z.z1 ?? z.z0 ?? 1) - (z.z0 ?? 1)) * p;
};
// Pulso de escala do plano: +2,5% por batida (+5% no downbeat) decaindo em 5 quadros; desligado nos breaks (36-40, 48-52),
// metade na assinatura (120-128).
const pulsoBase = (gq: number) => {
	const {lb, f} = ultimaBatida(gq);
	if ((lb >= 36 && lb < 40) || (lb >= 48 && lb < 52)) return 1;
	let a = lb % 4 === 0 ? 0.05 : 0.025;
	if (lb >= 120) a /= 2;
	return 1 + a * Math.max(0, 1 - f / 5);
};
// Escala total e foco (0..1) da imagem base num quadro global.
export const camBase = (gq: number) => {
	const c = corteEm(gq);
	if (!c) return {s: 1, fx: 0.5, fy: 0.5};
	return {s: zoomDoCorte(c, gq) * pulsoBase(gq), fx: c.foco[0], fy: c.foco[1]};
};
// Ponto da imagem crua (0..1) para a tela (0..1), com o zoom pelo foco.
const naTela = (gq: number, x: number, y: number) => {
	const {s, fx, fy} = camBase(gq);
	return {x: fx + (x - fx) * s, y: fy + (y - fy) * s, s};
};

// ── Mundo 3D: câmera fixa (fov 30 em z 20); conversão tela (0..1) -> mundo no plano z = 0 ────────────────────────────
const CAM_Z = 20;
const FOV = 30;
const ALT_M = 2 * CAM_Z * Math.tan((FOV / 2) * (Math.PI / 180));
const useMundo = () => {
	const {width, height} = useVideoConfig();
	const L = (ALT_M * width) / height;
	return {
		L,
		A: ALT_M,
		x: (sx: number) => (sx - 0.5) * L,
		y: (sy: number) => (0.5 - sy) * ALT_M,
	};
};
const GL = {alpha: true, antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08};
const FILTRO = 'drop-shadow(0 0 14px rgba(255,201,90,0.30)) drop-shadow(0 18px 26px rgba(0,0,0,0.55))';

const Tela: React.FC<{children: React.ReactNode; filtro?: string}> = ({children, filtro = FILTRO}) => {
	const {width, height} = useVideoConfig();
	return (
		<ThreeCanvas
			width={width}
			height={height}
			gl={GL}
			camera={{fov: FOV, position: [0, 0, CAM_Z], near: 0.1, far: 80}}
			style={{position: 'absolute', inset: 0, filter: filtro}}
		>
			{children}
		</ThreeCanvas>
	);
};

// Brilho em estrela (4 pontas, ouro quente), em CSS por cima do canvas.
const Estrela: React.FC<{x: number; y: number; tam: number; op: number; rot?: number}> = ({x, y, tam, op, rot = 0}) => {
	if (op <= 0.01 || tam <= 1) return null;
	const raio = (deg: number, comp: number, esp: number) => (
		<div
			style={{
				position: 'absolute',
				left: '50%',
				top: '50%',
				width: tam * comp,
				height: esp,
				marginLeft: (-tam * comp) / 2,
				marginTop: -esp / 2,
				transform: `rotate(${deg}deg)`,
				background: 'linear-gradient(90deg, rgba(255,201,90,0) 0%, rgba(255,214,140,0.85) 38%, #fffaf0 50%, rgba(255,214,140,0.85) 62%, rgba(255,201,90,0) 100%)',
				borderRadius: esp,
			}}
		/>
	);
	return (
		<div
			style={{
				position: 'absolute',
				left: x - tam / 2,
				top: y - tam / 2,
				width: tam,
				height: tam,
				opacity: op,
				transform: `rotate(${rot}deg)`,
				mixBlendMode: 'screen',
				pointerEvents: 'none',
			}}
		>
			<div
				style={{
					position: 'absolute',
					inset: 0,
					background: 'radial-gradient(circle, rgba(255,250,236,1) 0%, rgba(255,205,110,0.55) 10%, rgba(255,170,60,0.12) 26%, rgba(255,160,40,0) 46%)',
				}}
			/>
			{raio(0, 1, Math.max(1.5, tam * 0.028))}
			{raio(90, 1, Math.max(1.5, tam * 0.028))}
			{raio(45, 0.45, Math.max(1, tam * 0.016))}
			{raio(135, 0.45, Math.max(1, tam * 0.016))}
		</div>
	);
};

// Clarão dourado radial (modo screen).
const Clarao: React.FC<{x: number; y: number; raio: number; op: number}> = ({x, y, raio, op}) =>
	op <= 0.01 ? null : (
		<div
			style={{
				position: 'absolute',
				left: x - raio,
				top: y - raio,
				width: raio * 2,
				height: raio * 2,
				opacity: op,
				mixBlendMode: 'screen',
				background: 'radial-gradient(circle, rgba(255,248,230,0.95) 0%, rgba(255,201,90,0.55) 22%, rgba(184,120,30,0.18) 48%, rgba(0,0,0,0) 70%)',
			}}
		/>
	);

// ═════════════════════════════════════════════ NOME 3D ═══════════════════════════════════════════════════════════
const fonte = new FontLoader().parse(fonteJson as never);
type Letra = {geo: THREE.BufferGeometry; x: number; larg: number; linha: 0 | 1};
type Bloco = {letras: Letra[]; largura: number; altura: number; yBase: [number, number]};

// GABRIEL em cima (menor, espaçado até ter a largura de ALLVES) e ALLVES embaixo. Unidades do bloco: ALLVES em corpo 1.
let blocoCache: Bloco | null = null;
const montarBloco = (): Bloco => {
	if (blocoCache) return blocoCache;
	const dados = fonte.data as unknown as {glyphs: Record<string, {ha: number}>; resolution: number};
	const fazer = (texto: string, tam: number, prof: number) =>
		[...texto].map((ch) => {
			const geo = new TextGeometry(ch, {
				font: fonte,
				size: tam,
				depth: prof,
				curveSegments: 12,
				bevelEnabled: true,
				bevelThickness: 0.045 * tam,
				bevelSize: 0.03 * tam,
				bevelSegments: 5,
			});
			geo.computeBoundingBox();
			const bb = geo.boundingBox!;
			const cx = (bb.min.x + bb.max.x) / 2;
			geo.translate(-cx, 0, -prof / 2);
			return {geo, cx, larg: bb.max.x - bb.min.x, ha: ((dados.glyphs[ch]?.ha ?? 600) / dados.resolution) * tam, top: bb.max.y};
		});
	const all = fazer('ALLVES', 1, 0.34);
	const gab = fazer('GABRIEL', 0.56, 0.24);
	// ALLVES com espaçamento fechado (-2%)
	const letras: Letra[] = [];
	let x = 0;
	all.forEach((l, i) => {
		letras.push({geo: l.geo, x: x + l.cx, larg: l.larg, linha: 1});
		x += l.ha + (i < all.length - 1 ? -0.02 : 0);
	});
	// largura visual de ALLVES: da borda esquerda da 1ª letra à borda direita da última
	const esq = letras[0].x - letras[0].larg / 2;
	const ult = letras[letras.length - 1];
	const largVis = ult.x + ult.larg / 2 - esq;
	letras.forEach((l) => (l.x -= esq));
	// GABRIEL espaçado para a mesma largura visual
	const somaG = gab.reduce((s, l) => s + l.larg, 0);
	const esp = (largVis - somaG) / (gab.length - 1);
	let xg = 0;
	gab.forEach((l) => {
		letras.push({geo: l.geo, x: xg + l.larg / 2, larg: l.larg, linha: 0});
		xg += l.larg + esp;
	});
	const capA = Math.max(...all.map((l) => l.top));
	const capG = Math.max(...gab.map((l) => l.top));
	const vao = 0.24 * capA;
	const altura = capA + vao + capG;
	// bases: linha 0 (GABRIEL) e 1 (ALLVES), com o bloco centrado em y = 0
	const yBase: [number, number] = [capA + vao - altura / 2, -altura / 2];
	blocoCache = {letras, largura: largVis, altura, yBase};
	return blocoCache;
};

// Pontos sobre a face da frente das letras (para o nome se desfazer em partículas), em unidades do bloco.
let pontosCache: Float32Array | null = null;
const N_PART = 1400;
const pontosDoNome = (bloco: Bloco, centro: boolean) => {
	if (pontosCache) return pontosCache;
	const tris: {a: THREE.Vector3; b: THREE.Vector3; c: THREE.Vector3; area: number}[] = [];
	for (const l of bloco.letras) {
		const pos = l.geo.getAttribute('position');
		const grupo = l.geo.groups[0];
		const ini = grupo ? grupo.start : 0;
		const fim = grupo ? grupo.start + grupo.count : pos.count;
		const dx = l.x - (centro ? bloco.largura / 2 : 0);
		const dy = bloco.yBase[l.linha];
		for (let i = ini; i + 2 < fim; i += 3) {
			const a = new THREE.Vector3().fromBufferAttribute(pos, i);
			const b = new THREE.Vector3().fromBufferAttribute(pos, i + 1);
			const c = new THREE.Vector3().fromBufferAttribute(pos, i + 2);
			if (a.z < 0 || b.z < 0 || c.z < 0) continue; // só a face da frente
			const area = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).length() / 2;
			if (area <= 1e-6) continue;
			for (const v of [a, b, c]) v.add(new THREE.Vector3(dx, dy, 0));
			tris.push({a, b, c, area});
		}
	}
	const total = tris.reduce((s, t) => s + t.area, 0);
	const acum: number[] = [];
	let s = 0;
	for (const t of tris) acum.push((s += t.area / total));
	const out = new Float32Array(N_PART * 3);
	for (let i = 0; i < N_PART; i++) {
		const r = random(`np${i}`);
		let k = acum.findIndex((v) => v >= r);
		if (k < 0) k = tris.length - 1;
		const t = tris[k];
		let u = random(`nu${i}`);
		let v = random(`nv${i}`);
		if (u + v > 1) {
			u = 1 - u;
			v = 1 - v;
		}
		out[i * 3] = t.a.x + (t.b.x - t.a.x) * u + (t.c.x - t.a.x) * v;
		out[i * 3 + 1] = t.a.y + (t.b.y - t.a.y) * u + (t.c.y - t.a.y) * v;
		out[i * 3 + 2] = t.a.z;
	}
	pontosCache = out;
	return out;
};

// Passada de brilho: faixa de luz branca quente que corre na diagonal pela superfície (aditiva, por cima do metal).
const criarBrilho = () =>
	new THREE.ShaderMaterial({
		uniforms: {uPos: {value: -99}, uInt: {value: 0}, uLarg: {value: 0.35}},
		vertexShader: `varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
		fragmentShader: `uniform float uPos; uniform float uInt; uniform float uLarg; varying vec3 vP;
			void main(){ float d = (vP.x + vP.y * 0.45) - uPos; float b = exp(-d*d/(2.0*uLarg*uLarg));
			gl_FragColor = vec4(vec3(1.0, 0.92, 0.78) * b * uInt, 1.0); }`,
		transparent: true,
		blending: THREE.AdditiveBlending,
		depthWrite: false,
		depthFunc: THREE.LessEqualDepth,
		polygonOffset: true,
		polygonOffsetFactor: -1,
		polygonOffsetUnits: -1,
	});

const criarMetais = () => ({
	face: new THREE.MeshPhysicalMaterial({
		color: '#f3f4f7',
		metalness: 1,
		roughness: 0.13,
		clearcoat: 1,
		clearcoatRoughness: 0.06,
		envMapIntensity: 1.75,
		transparent: true,
	}),
	lado: comRugosidade(
		new THREE.MeshPhysicalMaterial({color: '#e7a63c', metalness: 1, roughness: 0.2, clearcoat: 0.5, clearcoatRoughness: 0.2, envMapIntensity: 1.6, transparent: true}),
		0.25,
	),
});

type EstadoLetra = {dx: number; dy: number; dz: number; op: number; rx?: number};
type PropsNome = {
	// centro do bloco (alinhar centro) ou borda esquerda (alinhar esquerda), em mundo
	x: number;
	y: number;
	z?: number;
	largura: number; // largura do bloco em mundo
	alinhar: 'centro' | 'esquerda';
	rotX?: number;
	opacidade: number;
	letra?: (i: number, l: Letra, xMundo: number) => EstadoLetra;
	brilhoPos: number | null; // posição da faixa de luz (mundo, eixo x + 0,45y)
	brilhoInt: number;
	particulas?: number | null; // 0..1: o nome vira partículas de ouro puxadas para trás
};

const Nome3D: React.FC<PropsNome> = ({x, y, z = 0, largura, alinhar, rotX = 0, opacidade, letra, brilhoPos, brilhoInt, particulas = null}) => {
	const bloco = useMemo(() => montarBloco(), []);
	const mats = useMemo(() => bloco.letras.map(() => criarMetais()), [bloco]);
	const brilho = useMemo(() => criarBrilho(), []);
	const k = largura / bloco.largura;
	const x0 = alinhar === 'centro' ? -bloco.largura / 2 : 0;
	brilho.uniforms.uPos.value = brilhoPos ?? -99;
	brilho.uniforms.uInt.value = brilhoPos === null ? 0 : brilhoInt * opacidade;
	brilho.uniforms.uLarg.value = 0.3 * Math.max(0.6, largura / 4);

	// partículas
	const geoP = useMemo(() => {
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N_PART * 3), 3));
		const cor = new Float32Array(N_PART * 3);
		const tam = new Float32Array(N_PART);
		for (let i = 0; i < N_PART; i++) {
			const prata = random(`pc${i}`) < 0.3;
			const c = prata ? [0.95, 0.95, 0.97] : [1, 0.72 + random(`pg${i}`) * 0.12, 0.3 + random(`pb${i}`) * 0.12];
			cor.set(c, i * 3);
			tam[i] = 0.5 + random(`pt${i}`) * 1.1;
		}
		g.setAttribute('aCor', new THREE.BufferAttribute(cor, 3));
		g.setAttribute('aTam', new THREE.BufferAttribute(tam, 1));
		return g;
	}, []);
	const matP = useMemo(
		() =>
			new THREE.ShaderMaterial({
				uniforms: {uAlpha: {value: 1}, uEsc: {value: 1}},
				vertexShader: `attribute vec3 aCor; attribute float aTam; uniform float uEsc; varying vec3 vC;
					void main(){ vC = aCor; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = aTam * uEsc * (420.0 / -mv.z); gl_Position = projectionMatrix * mv; }`,
				fragmentShader: `uniform float uAlpha; varying vec3 vC;
					void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); a = a * a; gl_FragColor = vec4(vC * (1.0 + 1.5 * a), a * uAlpha); }`,
				transparent: true,
				blending: THREE.AdditiveBlending,
				depthWrite: false,
			}),
		[],
	);
	if (particulas !== null) {
		const base = pontosDoNome(bloco, false);
		const arr = (geoP.getAttribute('position') as THREE.BufferAttribute).array as Float32Array;
		const t = particulas;
		for (let i = 0; i < N_PART; i++) {
			const bx = base[i * 3] + x0;
			const by = base[i * 3 + 1];
			const ang = random(`pa${i}`) * Math.PI * 2;
			const forca = 0.25 + random(`pf${i}`) * 0.9;
			const atraso = random(`pd${i}`) * 0.25;
			const tt = Math.max(0, (t - atraso) / (1 - atraso));
			// expandem para fora, sobem um pouco e são puxadas para o fundo (z negativo) em espiral
			const e = easeOut(tt);
			const giro = tt * 2.2 * (random(`ps${i}`) - 0.5);
			arr[i * 3] = bx + Math.cos(ang + giro) * forca * e * 1.4;
			arr[i * 3 + 1] = by + Math.sin(ang + giro) * forca * e * 0.9 + e * 0.25;
			arr[i * 3 + 2] = base[i * 3 + 2] - easeIn(tt) * 14 * (0.6 + random(`pz${i}`) * 0.8);
		}
		(geoP.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
		matP.uniforms.uAlpha.value = Math.max(0, 1 - t) ** 1.3 * Math.min(1, t * 6 + 0.4);
		matP.uniforms.uEsc.value = 1 / Math.max(0.2, k) * 0.07 * (1 + t * 0.6);
	}

	return (
		<group position={[x, y, z]} rotation={[rotX, 0, 0]} scale={k}>
			{particulas === null || particulas < 0.15
				? bloco.letras.map((l, i) => {
						const xm = x + (x0 + l.x) * k;
						const e = letra ? letra(i, l, xm) : {dx: 0, dy: 0, dz: 0, op: 1};
						const op = Math.max(0, Math.min(1, e.op * opacidade * (particulas === null ? 1 : 1 - particulas / 0.15)));
						if (op <= 0.003) return null;
						mats[i].face.opacity = op;
						mats[i].lado.opacity = op;
						const pos: [number, number, number] = [x0 + l.x + e.dx / k, bloco.yBase[l.linha] + e.dy / k, e.dz / k];
						return (
							<group key={i} position={pos} rotation={[e.rx ?? 0, 0, 0]}>
								<mesh geometry={l.geo} material={[mats[i].face, mats[i].lado]} />
								{brilhoPos !== null && <mesh geometry={l.geo} material={brilho} />}
							</group>
						);
					})
				: null}
			{particulas !== null && <points geometry={geoP} material={matP} />}
		</group>
	);
};

const LuzesNome: React.FC<{varreX: number | null; clarao?: number; intensidade?: number}> = ({varreX, clarao = 0, intensidade = 1.1}) => (
	<>
		<AmbienteEstudio intensidade={intensidade} />
		<ambientLight intensity={0.22} />
		<directionalLight position={[-5, 7, 9]} intensity={2.4} color="#fff3dc" />
		<directionalLight position={[6, -2, 5]} intensity={0.9} color="#ffd9a0" />
		<pointLight position={[varreX ?? 0, 0.6, 3.2]} intensity={varreX === null ? 0 : 60} distance={9} color="#fff6e6" />
		<pointLight position={[0, 0, 6]} intensity={clarao * 90} distance={16} color="#ffd27a" />
	</>
);

// Layout do nome atrás do DJ (tela 0..1): bloco à esquerda da cabeça, com a borda direita encostando nela.
const ATRAS = {
	// plano 20 (1863 32,60 s, zoom 1,00-1,05) e plano 23 (1863 33,93 s, zoom 1,25-1,30): a cabeça chega mais à esquerda
	plano20: {esq: 0.075, dir: 0.455, cy: 0.215},
	plano23: {esq: 0.075, dir: 0.42, cy: 0.205},
};

const NomeAllves3D: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const {gq, width, height, g0} = useTempo(cena);
	const m = useMundo();
	const dados = (cena.dados ?? {}) as {fundo?: boolean};
	const b = gq / QPB;
	const px = (sx: number) => sx * width;
	const py = (sy: number) => sy * height;

	// ── (1) SLAM: batidas 2 a 4 (bate na 2, vira partículas na 3,5 junto com o rewind) ──
	if (gq >= qb(2) && gq < qb(4)) {
		const f = gq - qb(2);
		const fPart = gq - qb(3.5);
		const esc = f < 4 ? 1.6 - 0.6 * easeOut(f / 4) : 1 - 0.025 * Math.sin(((f - 4) / 5) * Math.PI) * Math.max(0, 1 - (f - 4) / 5);
		const tremor = f < 6 ? (1 - f / 6) ** 1.5 : 0;
		const tx = Math.sin(f * 2.9) * 0.09 * tremor;
		const ty = Math.cos(f * 3.7) * 0.07 * tremor;
		const larg = 0.74 * m.L * esc;
		const cy = 0.64;
		const brilhoT = f >= 3 && f < 15 ? (f - 3) / 12 : null;
		const part = fPart >= 0 ? Math.min(1, fPart / (qb(4) - qb(3.5))) : null;
		const altBloco = (larg / montarBloco().largura) * montarBloco().altura;
		const cantoE = {x: px(0.5) - (larg / m.L) * width * 0.5, y: py(cy) - (altBloco / m.A) * height * 0.5};
		const cantoD = {x: px(0.5) + (larg / m.L) * width * 0.5, y: py(cy) + (altBloco / m.A) * height * 0.5};
		const estrela = f >= 2 && part === null ? Math.max(0, 1 - Math.abs(f - 5) / 6) : 0;
		return (
			<AbsoluteFill>
				<Tela>
					<LuzesNome varreX={brilhoT === null ? null : -3 + brilhoT * 6} clarao={decai(f, 6)} />
					<Nome3D
						x={tx}
						y={m.y(cy) + ty}
						z={f < 4 ? (1 - easeOut(f / 4)) * 2.5 : 0}
						largura={larg}
						alinhar="centro"
						rotX={f < 4 ? 0.22 * (1 - easeOut(f / 4)) : 0}
						opacidade={Math.min(1, 0.55 + f * 0.25)}
						brilhoPos={brilhoT === null ? null : -3.4 + brilhoT * 7}
						brilhoInt={1.1}
						particulas={part}
					/>
				</Tela>
				<Clarao x={px(0.5)} y={py(cy)} raio={width * 0.55} op={0.55 * decai(f, 5)} />
				<Estrela x={cantoE.x + 8} y={cantoE.y + 6} tam={width * 0.17} op={estrela} rot={f * 3} />
				<Estrela x={cantoD.x - 10} y={cantoD.y - 4} tam={width * 0.13} op={estrela * 0.85} rot={-f * 3} />
			</AbsoluteFill>
		);
	}

	// ── (2) ATRÁS DO DJ: batidas 20 a 26 (plano 1863 a partir de 32,60 s), com o recorte RVM por cima ──
	if (gq >= qb(20) && gq < qb(26)) {
		const q20 = qb(20);
		const plano23 = gq >= qb(23);
		const lay = plano23 ? ATRAS.plano23 : ATRAS.plano20;
		const larg = (lay.dir - lay.esq) * m.L;
		const borda = m.x(lay.dir + 0.01); // letras só aparecem à esquerda da borda da cabeça (saem de trás dele)
		const cam = camBase(gq);
		const transform = `scale(${cam.s})`;
		const origem = `${cam.fx * 100}% ${cam.fy * 100}%`;
		const v = varreduraCompasso(gq);
		// saída: varredura de luz da esquerda para a direita de 25,25 a 26; cada letra some quando a luz passa
		const fSai = (gq - qb(25.25)) / (qb(26) - qb(25.25));
		const saiX = fSai >= 0 ? m.x(lay.esq - 0.05) + easeIn(fSai) * (lay.dir - lay.esq + 0.12) * m.L : null;
		const brilhoPos = saiX !== null ? saiX : v !== null ? m.x(lay.esq - 0.08) + v * (lay.dir - lay.esq + 0.2) * m.L : null;
		const letra = (i: number, l: Letra, xm: number): EstadoLetra => {
			// linha 0 (GABRIEL) entra na batida 20, linha 1 (ALLVES) na 20,5; deslizam da direita (de trás da cabeça)
			const ini = l.linha === 0 ? q20 : qb(20.5);
			const p = easeOut((gq - ini) / 11);
			const dx = (1 - p) * larg * 1.05;
			const xr = xm + dx;
			let op = gq < ini ? 0 : interpolate(xr, [borda - 0.12, borda + 0.02], [1, 0], lim);
			if (saiX !== null) op *= interpolate(xr, [saiX - 0.02, saiX + 0.12], [0, 1], lim);
			const pul = (pulso(gq, 0.02) - 1) * 0.6;
			return {dx, dy: pul * 0.3, dz: -(1 - p) * 1.2, op};
		};
		const xEsq = m.x(lay.esq);
		const de = q20 - g0;
		return (
			<AbsoluteFill>
				{dados.fundo !== false && (
					<AbsoluteFill style={{transform, transformOrigin: origem}}>
						<OffthreadVideo
							src={staticFile(`${PASTA}/video.mp4`)}
							trimBefore={g0}
							muted
							style={{width: '100%', height: '100%', objectFit: 'cover'}}
						/>
					</AbsoluteFill>
				)}
				<Tela filtro="drop-shadow(0 0 12px rgba(255,201,90,0.28)) drop-shadow(0 10px 18px rgba(0,0,0,0.6))">
					<LuzesNome varreX={brilhoPos} />
					<Nome3D
						x={xEsq}
						y={m.y(lay.cy)}
						largura={larg}
						alinhar="esquerda"
						opacidade={1}
						letra={letra}
						brilhoPos={brilhoPos}
						brilhoInt={saiX !== null ? 1.6 : 0.9}
					/>
				</Tela>
				<AbsoluteFill style={{transform, transformOrigin: origem}}>
					<Sequence from={de} layout="none">
						<OffthreadVideo
							src={staticFile(`${PASTA}/recorte-nome.webm`)}
							transparent
							muted
							style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}}
						/>
					</Sequence>
				</AbsoluteFill>
			</AbsoluteFill>
		);
	}

	// ── (3) ASSINATURA: batidas 117 a 128. Sobe do fundo girando 12° -> 0, trava na 120, desce para y 54-66% na 121 ──
	if (gq >= qb(117) && gq < qb(128)) {
		const f = gq - qb(117);
		const sobe = easeOut(f / (qb(120) - qb(117)));
		const fTrava = gq - qb(120);
		const fDesce = gq - qb(121);
		const desce = fDesce >= 0 ? easeOut(fDesce / 6) : 0;
		const cySobe = 0.86 - 0.22 * sobe; // termina em 0,64 (faixa 58-70%)
		const cy = cySobe - 0.04 * desce; // 0,60 (faixa 54-66%)
		const fFim = gq - (qb(128) - 6);
		const fim = fFim >= 0 ? fFim / 6 : 0;
		// pulso de 2% por batida; na cauda (124-128) também no contratempo, como eco
		let p = pulso(gq, 0.02);
		if (b >= 124) p += 0.012 * decai(gq - qb(Math.floor(b) + 0.5), 5);
		const esc = (0.9 + 0.1 * sobe) * p * (1 + 0.04 * decai(fTrava, 6)) * (1 + 0.12 * easeIn(fim));
		const larg = 0.7 * m.L * esc;
		const v = varreduraCompasso(gq, 16);
		const brilhoDesce = fDesce >= 0 && fDesce < 6 ? fDesce / 6 : null;
		const bp = brilhoDesce !== null ? brilhoDesce : v;
		const brilhoPos = bp === null ? null : -3.6 + bp * 7.4;
		const op = Math.min(1, f / 6) * (1 - fim);
		const altPx = ((larg / montarBloco().largura) * montarBloco().altura * height) / m.A;
		const estrela = b >= 121 ? 0.5 + 0.5 * decai(ultimaBatida(gq).f, 8) : 0;
		return (
			<AbsoluteFill>
				<Tela>
					<LuzesNome varreX={brilhoPos} clarao={decai(fTrava, 5) * 0.6 + easeIn(fim) * 1.5} />
					<Nome3D
						x={0}
						y={m.y(cy)}
						largura={larg}
						alinhar="centro"
						rotX={(1 - sobe) * ((12 * Math.PI) / 180)}
						opacidade={op}
						brilhoPos={brilhoPos}
						brilhoInt={brilhoDesce !== null ? 1.8 : 1 + easeIn(fim) * 2}
					/>
				</Tela>
				<Estrela x={px(0.5 - 0.35 * esc) + 10} y={py(cy) - altPx / 2 + 6} tam={width * 0.12} op={estrela * op} rot={gq * 0.8} />
				<Estrela x={px(0.5 + 0.35 * esc) - 12} y={py(cy) + altPx / 2 - 4} tam={width * 0.1} op={estrela * op * 0.8} rot={-gq * 0.8} />
			</AbsoluteFill>
		);
	}
	return null;
};

// ═════════════════════════════════════════════ COROA 3D ══════════════════════════════════════════════════════════
// Aro de ouro (raio 1) com 8 pontas (5 aparecem de frente, como a coroa da logo), pérolas de prata nas pontas, frisos,
// cravos e uma pedra central lapidada. Origem: centro da base do aro. Altura total ~1,2.
const R = 1;
const ALT_ARO = 0.42;
const ALTURAS = [1.0, 0.72, 0.6, 0.72, 0.86, 0.72, 0.6, 0.72];
const formaPonta = (w: number, h: number) => {
	const s = new THREE.Shape();
	s.moveTo(-w / 2, 0);
	s.quadraticCurveTo(-w * 0.1, h * 0.42, 0, h);
	s.quadraticCurveTo(w * 0.1, h * 0.42, w / 2, 0);
	s.lineTo(-w / 2, 0);
	return s;
};
type PecasCoroa = {pontas: {geo: THREE.BufferGeometry; ang: number; h: number}[]; aro: THREE.BufferGeometry; aroDentro: THREE.BufferGeometry; friso: THREE.BufferGeometry; cravo: THREE.BufferGeometry; perola: THREE.BufferGeometry; pedra: THREE.BufferGeometry};
let coroaCache: PecasCoroa | null = null;
const pecasCoroa = (): PecasCoroa => {
	if (coroaCache) return coroaCache;
	const w = ((2 * Math.PI * R) / ALTURAS.length) * 1.02;
	const pontas = ALTURAS.map((h, i) => {
		const geo = new THREE.ExtrudeGeometry(formaPonta(w, h), {depth: 0.05, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.016, bevelSegments: 3, curveSegments: 18});
		geo.translate(0, 0, -0.025);
		return {geo, ang: (i / ALTURAS.length) * Math.PI * 2, h};
	});
	coroaCache = {
		pontas,
		aro: new THREE.CylinderGeometry(R + 0.02, R + 0.02, ALT_ARO, 128, 1, true),
		aroDentro: new THREE.CylinderGeometry(R - 0.03, R - 0.03, ALT_ARO + 0.4, 128, 1, true),
		friso: new THREE.TorusGeometry(R + 0.03, 0.05, 18, 160),
		cravo: new THREE.SphereGeometry(0.045, 20, 14),
		perola: new THREE.SphereGeometry(0.075, 28, 20),
		pedra: new THREE.OctahedronGeometry(0.13, 0),
	};
	return coroaCache;
};

const Coroa: React.FC<{brilho: number}> = ({brilho}) => {
	const p = useMemo(() => pecasCoroa(), []);
	const mat = useMemo(
		() => ({
			ouro: comRugosidade(new THREE.MeshPhysicalMaterial({color: '#f1b64a', metalness: 1, roughness: 0.17, clearcoat: 0.6, clearcoatRoughness: 0.12, envMapIntensity: 1.7}), 0.22),
			ouroEsc: new THREE.MeshPhysicalMaterial({color: '#6b4512', metalness: 0.9, roughness: 0.55, side: THREE.BackSide, envMapIntensity: 0.6}),
			prata: new THREE.MeshPhysicalMaterial({color: '#f4f4f6', metalness: 1, roughness: 0.07, clearcoat: 1, envMapIntensity: 1.9}),
			pedra: new THREE.MeshPhysicalMaterial({color: '#ffffff', metalness: 1, roughness: 0.03, clearcoat: 1, envMapIntensity: 2.4, flatShading: true}),
		}),
		[],
	);
	mat.ouro.emissive = new THREE.Color('#ffb347');
	mat.ouro.emissiveIntensity = 0.04 + brilho * 0.25;
	return (
		<group>
			<mesh geometry={p.aro} material={mat.ouro} position={[0, ALT_ARO / 2, 0]} />
			<mesh geometry={p.aroDentro} material={mat.ouroEsc} position={[0, ALT_ARO / 2 + 0.15, 0]} />
			<mesh geometry={p.friso} material={mat.ouro} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} />
			<mesh geometry={p.friso} material={mat.ouro} rotation={[Math.PI / 2, 0, 0]} position={[0, ALT_ARO - 0.02, 0]} scale={[1, 1, 0.8]} />
			{Array.from({length: 24}, (_, i) => {
				const a = (i / 24) * Math.PI * 2 + Math.PI / 24;
				return <mesh key={`c${i}`} geometry={p.cravo} material={i % 2 ? mat.prata : mat.ouro} position={[Math.sin(a) * (R + 0.04), ALT_ARO / 2, Math.cos(a) * (R + 0.04)]} />;
			})}
			{p.pontas.map((pt, i) => (
				<group key={`p${i}`} rotation={[0, pt.ang, 0]}>
					<group position={[0, ALT_ARO - 0.04, R + 0.005]} rotation={[0.12, 0, 0]}>
						<mesh geometry={pt.geo} material={mat.ouro} />
						<mesh geometry={p.perola} material={mat.prata} position={[0, pt.h + 0.05, 0.01]} scale={i === 0 ? 1.35 : 1} />
					</group>
				</group>
			))}
			<mesh geometry={p.pedra} material={mat.pedra} position={[0, ALT_ARO / 2, R + 0.1]} scale={[1, 1.35, 0.55]} />
		</group>
	);
};

// Logo da assinatura: 70% da largura, centro em y 34,5%. Coroa da logo na imagem: x 0,31-0,69, y 0,08-0,30.
const LOGO_ASS = {larg: 0.7, cy: 0.345};
const LOGO_STG = {larg: 0.35, cy: 0.4};
const COROA_NA_IMG = {cx: 0.5, cy: 0.19, larg: 0.38, base: 0.295};
const coroaDaLogo = (width: number, height: number) => {
	const lado = LOGO_ASS.larg * width;
	const topo = LOGO_ASS.cy * height - lado / 2;
	return {
		x: 0.5,
		yBase: (topo + COROA_NA_IMG.base * lado) / height,
		larg: (COROA_NA_IMG.larg * lado) / width,
	};
};

// Cabeça do DJ no quadro congelado (1863 20,82 s, quadros 207-213), medida na imagem crua: topo do cabelo em x 0,583 y 0,09.
const CABECA = {x: 0.583, yBase: 0.105, larg: 0.215};

const Coroa3D: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const {gq, width, height} = useTempo(cena);
	const m = useMundo();
	const px = (sx: number) => sx * width;
	const py = (sy: number) => sy * height;
	// largura da coroa (mundo) para uma largura de tela: 2R + frisos ~ 2,12 de frente
	const escPara = (largTela: number) => (largTela * m.L) / 2.12;
	const brilhoBatida = decai(ultimaBatida(gq).f, 6);

	// (1) batidas 4-6: pequena, meia volta, acima do stinger da logo
	if (gq >= qb(4) && gq < qb(6)) {
		const f = gq - qb(4);
		const dur = qb(6) - qb(4);
		const entra = easeOut(f / 4);
		const sai = 1 - interpolate(f, [dur - 3, dur], [0, 1], lim);
		const s = escPara(0.12) * (0.6 + 0.4 * entra) * sai * pulso(gq, 0.03);
		const yTopoLogo = LOGO_STG.cy - (LOGO_STG.larg * width) / height / 2;
		const cy = yTopoLogo - 0.012;
		return (
			<AbsoluteFill>
				<Tela>
					<LuzesNome varreX={-1.5 + (f / dur) * 3} clarao={brilhoBatida * 0.4} />
					<group position={[0, m.y(cy), 0]} rotation={[0.32, Math.PI * (f / dur) - 0.4, 0]} scale={s}>
						<Coroa brilho={brilhoBatida} />
					</group>
				</Tela>
				<Estrela x={px(0.5)} y={py(cy) - escPara(0.12) * 1.15 * (height / m.A)} tam={width * 0.08} op={brilhoBatida * sai} rot={f * 4} />
			</AbsoluteFill>
		);
	}

	// (2) batidas 15,5-16: cai em 4 quadros, quica uma vez e pousa na cabeça do DJ (no quadro congelado)
	if (gq >= qb(15.5) && gq < qb(16)) {
		const f = gq - qb(15.5); // 0..5
		const alvo = naTela(gq, CABECA.x, CABECA.yBase);
		const s = escPara(CABECA.larg * alvo.s);
		let dy = 0; // em fração da altura da tela
		if (f < 3) dy = -0.16 * (1 - easeIn((f + 1) / 3)); // 0: alto, 2,9: encosta
		else if (f < 4) dy = -0.012; // quique
		const cy = alvo.y + dy;
		const toque = f >= 2 ? f - 2 : -1;
		const sp = 0.6 * decai(toque, 4);
		return (
			<AbsoluteFill>
				<Tela>
					<LuzesNome varreX={toque >= 0 ? -1 + toque * 0.8 : null} clarao={sp} />
					<group position={[m.x(alvo.x), m.y(cy), 0]} rotation={[0.3, -0.12 + (f < 3 ? (3 - f) * 0.25 : 0), f < 3 ? (3 - f) * 0.05 : 0]} scale={s}>
						<Coroa brilho={sp} />
					</group>
				</Tela>
				<Clarao x={px(alvo.x)} y={py(alvo.y) - 20} raio={width * 0.3} op={toque >= 0 ? 0.75 * decai(toque, 4) : 0} />
				{toque >= 0 &&
					Array.from({length: 6}, (_, i) => {
						const a = (i / 6) * Math.PI * 2 + 0.4;
						const d = (14 + toque * 34) * (0.8 + random(`fc${i}`) * 0.5);
						return (
							<Estrela
								key={i}
								x={px(alvo.x) + Math.cos(a) * d * 1.6}
								y={py(alvo.y) - 30 + Math.sin(a) * d}
								tam={width * (0.05 + random(`ft${i}`) * 0.04)}
								op={1 - toque / 4}
								rot={toque * 12 + i * 20}
							/>
						);
					})}
			</AbsoluteFill>
		);
	}

	// (3) batidas 120-121,5: desce girando e pousa na coroa da logo na batida 121; some enquanto a logo assume
	if (gq >= qb(120) && gq < qb(121.5)) {
		const f = gq - qb(120);
		const dur = qb(121) - qb(120);
		const alvo = coroaDaLogo(width, height);
		const p = easeOut(Math.min(1, f / dur));
		const cy = alvo.yBase - (1 - p) * 0.2;
		const s = escPara(alvo.larg) * (1.25 - 0.25 * p);
		const giro = (1 - p) * Math.PI * 2;
		const fPos = gq - qb(121);
		const op = fPos >= 0 ? 1 - fPos / (qb(121.5) - qb(121)) : Math.min(1, f / 3);
		return (
			<AbsoluteFill style={{opacity: op}}>
				<Tela>
					<LuzesNome varreX={-2 + p * 4} clarao={fPos >= 0 ? decai(fPos, 5) : 0} />
					<group position={[0, m.y(cy), 0]} rotation={[0.18 * (1 - p) + 0.06, giro, 0]} scale={s}>
						<Coroa brilho={fPos >= 0 ? decai(fPos, 6) : brilhoBatida * 0.5} />
					</group>
				</Tela>
			</AbsoluteFill>
		);
	}
	return null;
};

// ═════════════════════════════════════════════ LOGO DO EVENTO ════════════════════════════════════════════════════
// A logo original em camadas (coroa na frente, letras atrás, com paralaxe leve), varredura de luz diagonal e revelação
// radial a partir da coroa. Tudo dentro de um grupo em mix-blend screen: o preto da imagem some sobre o vídeo.
const Logo: React.FC<{
	cx: number;
	cy: number;
	larg: number;
	escala: number;
	opacidade: number;
	brilho: number; // 1 = normal
	varre: number | null; // 0..1 posição da varredura
	revela: number; // 0..1 raio da revelação radial a partir da coroa
	paralaxe: number; // px
}> = ({cx, cy, larg, escala, opacidade, brilho, varre, revela, paralaxe}) => {
	const {width, height} = useVideoConfig();
	const lado = larg * width;
	const src = staticFile(`${PASTA}/logo.jpg`);
	const img: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%'};
	const v = varre === null ? null : -25 + varre * 150;
	const mascara = v === null ? undefined : `linear-gradient(115deg, transparent ${v - 14}%, rgba(0,0,0,0.9) ${v - 3}%, #000 ${v}%, rgba(0,0,0,0.9) ${v + 3}%, transparent ${v + 14}%)`;
	if (opacidade <= 0.003 || revela <= 0) return null;
	return (
		<div
			style={{
				position: 'absolute',
				left: cx * width - lado / 2,
				top: cy * height - lado / 2,
				width: lado,
				height: lado,
				transform: `scale(${escala})`,
				opacity: opacidade,
				filter: `brightness(${brilho}) contrast(1.06)`,
				mixBlendMode: 'screen',
				clipPath: revela >= 1 ? undefined : `circle(${revela * 120}% at ${COROA_NA_IMG.cx * 100}% ${COROA_NA_IMG.cy * 100}%)`,
				background: '#000',
			}}
		>
			<Img src={src} style={{...img, clipPath: 'inset(29% 0 0 0)', transform: `translate(${-paralaxe}px, ${-paralaxe * 0.4}px)`}} />
			<Img src={src} style={{...img, clipPath: 'inset(0 0 70% 0)', transform: `translate(${paralaxe}px, ${paralaxe * 0.4}px) scale(1.012)`}} />
			{mascara && (
				<Img
					src={src}
					style={{...img, filter: 'brightness(2.1) saturate(0.85)', WebkitMaskImage: mascara, maskImage: mascara, transform: `translate(${paralaxe * 0.5}px, 0)`}}
				/>
			)}
		</div>
	);
};

const LogoEvento: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const {gq, width, height} = useTempo(cena);
	const brilhoBatida = 1 + 0.06 * decai(ultimaBatida(gq).f, 6);

	// (1) STINGER, batidas 4-6: 35% da largura, centro em y 40%; entra 0,8 -> 1 em 3 quadros, sai em fade de 3 quadros
	if (gq >= qb(4) && gq < qb(6)) {
		const f = gq - qb(4);
		const dur = qb(6) - qb(4);
		const esc = 0.8 + 0.2 * easeOut(f / 3);
		const op = Math.min(1, (f + 1) / 2) * (1 - interpolate(f, [dur - 3, dur], [0, 1], lim));
		const varre = f >= 4 && f < 20 ? (f - 4) / 16 : null;
		return (
			<AbsoluteFill>
				<Logo cx={0.5} cy={LOGO_STG.cy} larg={LOGO_STG.larg} escala={esc} opacidade={op} brilho={brilhoBatida} varre={varre} revela={1} paralaxe={Math.sin(f / 9) * 3} />
			</AbsoluteFill>
		);
	}

	// (2) ASSINATURA, batidas 120-128: revela em wipe radial a partir da coroa quando a Coroa3D pousa (batida 121)
	if (gq >= qb(120) && gq < qb(128)) {
		const fPouso = gq - qb(121);
		if (fPouso < 0) return null;
		const revela = easeOut(fPouso / 7);
		const fFim = gq - (qb(128) - 6);
		const fim = fFim >= 0 ? fFim / 6 : 0;
		const esc = (1 + 0.04 * decai(fPouso, 8)) * (1 + 0.1 * easeIn(fim));
		const v = varreduraCompasso(gq, 18);
		const varre = fPouso >= 2 && fPouso < 16 ? (fPouso - 2) / 14 : v;
		const alvo = coroaDaLogo(width, height);
		return (
			<AbsoluteFill>
				<Logo
					cx={0.5}
					cy={LOGO_ASS.cy}
					larg={LOGO_ASS.larg}
					escala={esc}
					opacidade={1 - fim}
					brilho={brilhoBatida * (1 + 0.5 * decai(fPouso, 6)) * (1 + 1.2 * easeIn(fim))}
					varre={varre}
					revela={revela}
					paralaxe={0}
				/>
				<Clarao x={width * 0.5} y={alvo.yBase * height - 30} raio={width * 0.45} op={0.85 * decai(fPouso, 6)} />
			</AbsoluteFill>
		);
	}
	return null;
};

export const pecas: Pecas = {
	festaNome: NomeAllves3D,
	festaCoroa: Coroa3D,
	festaLogo: LogoEvento,
};

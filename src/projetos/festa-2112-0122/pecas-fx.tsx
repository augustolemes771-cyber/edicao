// Efeitos 3D do aftermovie do DJ Gabriel Allves: onda de choque (festaOnda), confete ouro e prata (festaConfete) e leque de
// lasers (festaLasers). Tudo é calculado pelo quadro GLOBAL (cena.de + frame), então a janela da cena só liga e desliga:
// uma cena por janela ou uma cena longa dão o mesmo resultado. Sem Math.random (random() do remotion).
import React, {useMemo} from 'react';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import type {CenaPeca, Pecas} from '../../pecas/peca';
import {AmbienteEstudio} from '../../pecas/tres/Realismo';
import plano from './cortes.json';

const BPM = 135;
const K = 210; // px por unidade no plano z = 0 (câmera fov 35 a 14,5)
const DIST = 14.5;
const CAMERA = {fov: 35, position: [0, 0, DIST] as [number, number, number], near: 0.1, far: 60};
const GL = {alpha: true, antialias: true, preserveDrawingBuffer: true};

type Corte = {q0: number; q1: number; foco: number[]; zoom: {tipo: string; z0?: number; z1?: number; z?: number[]}};
const CORTES = plano.cortes as unknown as Corte[];

const limitar = (x: number) => Math.min(1, Math.max(0, x));
const degrau = (a: number, b: number, x: number) => {
	const t = limitar((x - a) / (b - a));
	return t * t * (3 - 2 * t);
};

// Quadro global e batida global.
const useGrade = (cena: CenaPeca) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const seg = cena.de + frame / fps;
	return {q: Math.round(cena.de * fps) + frame, b: (seg * BPM) / 60, fps, width, height};
};
const quadroDe = (batida: number, fps: number) => Math.round((batida * 60 * fps) / BPM);

// Corte no ar: foco e zoom atual (o vídeo é ampliado em torno do foco, então o foco não sai do lugar).
const corteEm = (q: number) => {
	const c = CORTES.find((x) => q >= x.q0 && q < x.q1) ?? CORTES[CORTES.length - 1];
	const t = limitar((q - c.q0) / Math.max(1, c.q1 - c.q0));
	const z0 = c.zoom.z0 ?? c.zoom.z?.[0] ?? 1;
	const z1 = c.zoom.z1 ?? z0;
	return {fx: c.foco[0], fy: c.foco[1], zoom: z0 + (z1 - z0) * t};
};

// Ponto da imagem (0 a 1) depois do zoom do corte.
const comZoom = (x: number, y: number, c: {fx: number; fy: number; zoom: number}) => ({
	x: c.fx + (x - c.fx) * c.zoom,
	y: c.fy + (y - c.fy) * c.zoom,
});

// ── Onda de choque ────────────────────────────────────────────────────────────────────────────────────────────────
// Só nos cinco drops; no 52 são dois anéis com 3 quadros de intervalo.
const ONDAS = [
	{batida: 0, atraso: 0, forca: 1},
	{batida: 16, atraso: 0, forca: 1},
	{batida: 40, atraso: 0, forca: 0.9},
	{batida: 52, atraso: 0, forca: 1.15},
	{batida: 52, atraso: 3, forca: 0.8},
	{batida: 88, atraso: 0, forca: 1},
];
const DURA_ONDA = 11;

const VERT_PLANO = /* glsl */ `
varying vec2 vUv;
void main() {
	vUv = uv;
	gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

// Halo do anel: perfil gaussiano em volta do raio 0,8 do plano, com cintilação em volta da circunferência.
const FRAG_HALO = /* glsl */ `
uniform float uForca;
uniform float uLargura;
uniform float uSemente;
varying vec2 vUv;
void main() {
	vec2 p = (vUv - 0.5) * 2.0;
	float r = length(p);
	float a = atan(p.y, p.x);
	float d = (r - 0.8) / uLargura;
	float nucleo = exp(-d * d * 9.0);
	float halo = exp(-d * d * 0.55) * 0.42;
	// rastro por dentro do anel
	float rastro = smoothstep(0.35, 0.8, r) * step(r, 0.8) * 0.10;
	float cint = 0.78 + 0.22 * sin(a * 9.0 + uSemente) * sin(a * 23.0 - uSemente * 1.7);
	vec3 ouro = vec3(1.0, 0.70, 0.27);
	vec3 quente = vec3(1.0, 0.95, 0.82);
	vec3 cor = ouro * (halo + rastro) + quente * nucleo * 0.9;
	// zera antes da borda do plano (senão aparece um quadrado)
	gl_FragColor = vec4(cor * cint * uForca * smoothstep(1.0, 0.88, r), 1.0);
}`;

const Anel: React.FC<{raio: number; espessura: number; alfa: number; semente: number; x: number; y: number}> = ({raio, espessura, alfa, semente, x, y}) => {
	const halo = useMemo(
		() =>
			new THREE.ShaderMaterial({
				vertexShader: VERT_PLANO,
				fragmentShader: FRAG_HALO,
				uniforms: {uForca: {value: 0}, uLargura: {value: 0.1}, uSemente: {value: 0}},
				transparent: true,
				depthWrite: false,
				depthTest: false,
				blending: THREE.AdditiveBlending,
			}),
		[],
	);
	halo.uniforms.uForca.value = alfa;
	halo.uniforms.uLargura.value = Math.max(0.015, (espessura * 3.2) / raio);
	halo.uniforms.uSemente.value = semente;
	const r = raio / K;
	return (
		// Leve inclinação: o anel lê como um toro no espaço, não como um círculo chapado.
		<group position={[x, y, 0]} rotation={[-0.42, 0.16, 0]}>
			<mesh scale={[(r * 2) / 0.8, (r * 2) / 0.8, 1]} material={halo}>
				<planeGeometry args={[1, 1]} />
			</mesh>
			<mesh>
				<torusGeometry args={[r, (espessura / K) * 0.5, 12, 160]} />
				<meshBasicMaterial color="#ffd67a" transparent opacity={Math.min(1, alfa * 1.15)} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
			</mesh>
		</group>
	);
};

const OndaChoque: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const {q, fps, width, height} = useGrade(cena);
	const ativos = ONDAS.map((o, i) => {
		const n = q - quadroDe(o.batida, fps) - o.atraso;
		if (n < 0 || n >= DURA_ONDA) return null;
		const t = n / (DURA_ONDA - 1);
		const sai = 1 - Math.pow(1 - t, 2.6);
		// Nasce já maior que a cabeça (não risca o rosto) e vai até 140% da largura de diâmetro.
		// O segundo anel nasce mais aberto para não passar por cima do rosto.
		const raio = width * (o.atraso ? 0.34 + 0.34 * sai : 0.25 + 0.47 * sai);
		return {i, t, raio, espessura: 17 * (1 - t) + 2.5, alfa: Math.pow(1 - t * 0.96, 1.25) * o.forca};
	}).filter((x): x is NonNullable<typeof x> => x !== null);
	if (!ativos.length) return null;
	const c = corteEm(q);
	const cx = c.fx * width;
	const cy = c.fy * height;
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{/* Refração: a imagem sob a borda do anel desfoca e clareia. */}
			{ativos.map((a) => {
				const m = `radial-gradient(circle at ${cx}px ${cy}px, transparent ${a.raio - 62}px, #000 ${a.raio - 18}px, #000 ${a.raio + 10}px, transparent ${a.raio + 46}px)`;
				return (
					<AbsoluteFill
						key={`r${a.i}`}
						style={{
							backdropFilter: `blur(${4 * (1 - a.t)}px) brightness(${1 + 0.28 * (1 - a.t)}) saturate(1.25)`,
							maskImage: m,
							WebkitMaskImage: m,
						}}
					/>
				);
			})}
			<AbsoluteFill style={{mixBlendMode: 'screen'}}>
				<ThreeCanvas width={width} height={height} gl={GL} camera={CAMERA}>
					<color attach="background" args={['#000000']} />
					{ativos.map((a) => (
						<Anel key={a.i} raio={a.raio} espessura={a.espessura} alfa={a.alfa} semente={a.i * 2.3 + a.t * 4} x={(cx - width / 2) / K} y={(height / 2 - cy) / K} />
					))}
				</ThreeCanvas>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ── Confete ouro e prata ──────────────────────────────────────────────────────────────────────────────────────────
const RAJADAS = [16, 52, 88];
const TOTAL = 220;
const ARRASTO = 3.2; // 1/s
const GRAVIDADE = 2400; // px/s² (queda terminal ≈ 750 px/s)

const matOuro = new THREE.MeshStandardMaterial({color: '#ffc95a', metalness: 1, roughness: 0.27, envMapIntensity: 1.7, emissive: '#3a2405', side: THREE.DoubleSide});
const matPrata = new THREE.MeshStandardMaterial({color: '#eef1f6', metalness: 1, roughness: 0.22, envMapIntensity: 1.6, emissive: '#1d2026', side: THREE.DoubleSide});

// Plaquinha levemente curvada: o reflexo corre pela peça quando ela gira.
const geoPlaca = (() => {
	const g = new THREE.PlaneGeometry(1, 1.7, 1, 4);
	const p = g.attributes.position;
	for (let i = 0; i < p.count; i++) p.setZ(i, 0.55 * Math.pow(p.getY(i) / 1.7, 2));
	g.computeVertexNormals();
	return g;
})();

type Placa = {
	ouro: boolean;
	perto: boolean;
	lado: number;
	x0: number;
	y0: number;
	vx: number;
	vy: number;
	z: number;
	tam: number;
	atraso: number;
	rot: [number, number, number];
	giro: [number, number, number];
	balanco: number;
	fase: number;
};

const placas = (semente: number): Placa[] =>
	Array.from({length: TOTAL}, (_, i) => {
		const r = (k: string) => random(`confete-${semente}-${i}-${k}`);
		const lado = i % 2 === 0 ? 1 : -1; // 1 = canto esquerdo
		const perto = i % 17 < 2; // ~12% passam perto da câmera, desfocadas
		return {
			ouro: Math.floor(i / 2) % 2 === 0,
			perto,
			lado,
			x0: -30 + r('x') * 110,
			y0: 1840 + r('y') * 110,
			vx: 180 + Math.pow(r('vx'), 0.9) * 2900,
			vy: 3300 + Math.pow(r('vy'), 0.8) * 4700,
			z: perto ? 3.2 + r('z') * 2.4 : -3.5 + r('z') * 5,
			tam: (perto ? 34 : 23) + r('t') * 13,
			atraso: r('a') * 0.14,
			rot: [r('a1') * 6.28, r('a2') * 6.28, r('a3') * 6.28],
			giro: [4 + r('g1') * 11, (r('g2') - 0.5) * 14, (r('g3') - 0.5) * 7],
			balanco: 12 + r('b') * 38,
			fase: r('f') * 6.28,
		};
	});

const Confete: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const {q, fps, width, height} = useGrade(cena);
	const rajada = RAJADAS.find((b) => q >= quadroDe(b, fps) && q < quadroDe(b + 4, fps));
	const lista = useMemo(() => placas(rajada ?? 0), [rajada]);
	if (rajada === undefined) return null;
	const n = q - quadroDe(rajada, fps);
	const dura = quadroDe(rajada + 4, fps) - quadroDe(rajada, fps);
	// Some antes do compasso seguinte.
	const fim = 1 - degrau(dura - 13, dura - 1, n);
	const c = corteEm(q);
	const rostoVisivel = c.fy < 0.36; // só nos planos com rosto no alto
	const rosto = comZoom(c.fx + 0.02, c.fy - 0.02, c);
	const s = width / 1080;

	const desenhar = (perto: boolean) =>
		lista.map((p, i) => {
			if (p.perto !== perto) return null;
			// +0,09 s: no quadro do drop a rajada já saiu do canto.
			const t = n / fps + 0.09 - p.atraso;
			if (t <= 0) return null;
			const e = (1 - Math.exp(-ARRASTO * t)) / ARRASTO;
			const balanco = Math.sin(p.fase + t * 7) * p.balanco * degrau(0.3, 1, t);
			const xe = p.x0 + p.vx * e + balanco;
			const x = (p.lado === 1 ? xe : 1080 - xe) * s;
			const y = (p.y0 - (p.vy + GRAVIDADE / ARRASTO) * e + (GRAVIDADE / ARRASTO) * t) * s;
			if (y > height + 80 || y < -120 || x < -120 || x > width + 120) return null;
			const nx = x / width;
			const ny = y / height;
			let k = fim;
			// Faixa do rosto (y 15–35%): metade das peças; em cima do rosto, nenhuma.
			if (i % 4 < 2) k *= 1 - degrau(0.11, 0.15, ny) * (1 - degrau(0.35, 0.39, ny));
			if (rostoVisivel) {
				const d = Math.hypot((nx - rosto.x) / (0.23 * c.zoom), (ny - rosto.y) / (0.15 * c.zoom));
				k *= degrau(0.85, 1.3, d);
			}
			if (k <= 0.02) return null;
			const prof = (DIST - p.z) / DIST;
			const lado = (p.tam * s * k) / K;
			// Esticada na saída (velocidade alta).
			const estica = 1 + 0.9 * Math.exp(-t * 9);
			return (
				<mesh
					key={i}
					geometry={geoPlaca}
					material={p.ouro ? matOuro : matPrata}
					position={[((x - width / 2) / K) * prof, ((height / 2 - y) / K) * prof, p.z]}
					rotation={[p.rot[0] + p.giro[0] * t, p.rot[1] + p.giro[1] * t, p.rot[2] + p.giro[2] * t]}
					scale={[lado, lado * estica, lado]}
				/>
			);
		});

	const tela = (perto: boolean) => (
		<AbsoluteFill style={{filter: perto ? 'blur(7px)' : 'drop-shadow(0 6px 8px rgba(0,0,0,0.35))', opacity: perto ? 0.9 : 1}}>
			<ThreeCanvas width={width} height={height} gl={GL} camera={CAMERA}>
				<AmbienteEstudio intensidade={1.25} />
				<ambientLight intensity={0.5} />
				<directionalLight position={[-3, 5, 6]} intensity={2.6} color="#fff0d2" />
				<directionalLight position={[5, -2, 4]} intensity={1.2} color="#ffffff" />
				{desenhar(perto)}
			</ThreeCanvas>
		</AbsoluteFill>
	);

	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{tela(false)}
			{tela(true)}
		</AbsoluteFill>
	);
};

// ── Leque de lasers ───────────────────────────────────────────────────────────────────────────────────────────────
const VERT_FEIXE = /* glsl */ `
uniform float uW0;
uniform float uW1;
varying vec2 vUv;
varying vec4 vClip;
void main() {
	vUv = uv;
	vec3 p = position;
	p.x *= mix(uW0, uW1, uv.y);
	gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
	vClip = gl_Position;
}`;

// Feixe: fio brilhante, halo e névoa que anda. O recorte (cabeça e tronco do DJ, ou só as bordas) é feito aqui, em
// coordenadas de tela 0..1 com y para baixo.
const FRAG_FEIXE = /* glsl */ `
uniform vec3 uCor;
uniform float uForca;
uniform float uTempo;
uniform float uSemente;
uniform float uCorpo;
uniform float uBordas;
uniform vec4 uCabeca;
uniform vec4 uTronco;
varying vec2 vUv;
varying vec4 vClip;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y);
}
void main() {
	float x = (vUv.x - 0.5) * 2.0;
	float nucleo = exp(-x * x * 110.0);
	float meio = exp(-x * x * 20.0) * 0.6;
	float halo = exp(-x * x * 4.5) * 0.22;
	float nevoa = 0.55 + 0.9 * ruido(vec2(x * 2.2 + uSemente, vUv.y * 9.0 - uTempo * 2.4));
	float comp = smoothstep(0.0, 0.035, vUv.y) * pow(1.0 - vUv.y, 0.45);
	vec3 cor = uCor * (meio + halo * nevoa) + mix(uCor, vec3(1.0), 0.65) * nucleo;
	vec2 s = vec2(vClip.x / vClip.w * 0.5 + 0.5, 0.5 - vClip.y / vClip.w * 0.5);
	float a = comp * uForca;
	if (uCorpo > 0.5) {
		float cab = length((s - uCabeca.xy) / uCabeca.zw);
		vec2 q = abs((s - uTronco.xy) / uTronco.zw);
		float tro = pow(pow(q.x, 3.2) + pow(q.y, 3.2), 1.0 / 3.2);
		a *= smoothstep(0.9, 1.12, cab) * smoothstep(0.93, 1.08, tro);
	}
	if (uBordas > 0.5) {
		a *= smoothstep(0.5, 0.95, length((s - vec2(0.5, 0.45)) / vec2(0.5, 0.62)));
	}
	gl_FragColor = vec4(cor * a, 1.0);
}`;

const OURO_LASER = new THREE.Color().setRGB(1.0, 0.68, 0.22);
const BRANCO_QUENTE = new THREE.Color().setRGB(1.0, 0.92, 0.76);

// Plano unitário com a origem na base (y de 0 a 1).
const geoFeixe = (() => {
	const g = new THREE.PlaneGeometry(1, 1, 1, 1);
	g.translate(0, 0.5, 0);
	return g;
})();

const novoMaterialFeixe = () =>
	new THREE.ShaderMaterial({
		vertexShader: VERT_FEIXE,
		fragmentShader: FRAG_FEIXE,
		uniforms: {
			uW0: {value: 0.1},
			uW1: {value: 0.4},
			uCor: {value: new THREE.Color()},
			uForca: {value: 0},
			uTempo: {value: 0},
			uSemente: {value: 0},
			uCorpo: {value: 0},
			uBordas: {value: 0},
			uCabeca: {value: new THREE.Vector4()},
			uTronco: {value: new THREE.Vector4()},
		},
		transparent: true,
		depthWrite: false,
		depthTest: false,
		blending: THREE.AdditiveBlending,
		side: THREE.DoubleSide,
	});

type Janela = {
	de: number;
	ate: number;
	forca: number;
	// largura do feixe (1 = normal)
	fino: number;
	// origem: null = atrás da cabeça do DJ; senão y fixo (0..1)
	origemY: number | null;
	// direção do meio do leque em graus (0 = para cima, 180 = para baixo) e meia abertura máxima
	centro: number;
	abertura: number;
	corpo: boolean;
	bordas: boolean;
};

const JANELAS: Janela[] = [
	// Atrás do DJ: finos, saindo de trás da cabeça.
	{de: 20, ate: 26, forca: 1.15, fino: 0.85, origemY: null, centro: 0, abertura: 112, corpo: true, bordas: false},
	// Drop do punho: por cima, 35%, só nas bordas.
	{de: 40, ate: 44, forca: 0.35, fino: 1.5, origemY: -0.03, centro: 180, abertura: 58, corpo: false, bordas: true},
	// Depois do confete do drop 3 (o confete ocupa 88–92 e os dois não aparecem juntos).
	{de: 92, ate: 94, forca: 1.1, fino: 0.9, origemY: null, centro: 0, abertura: 112, corpo: true, bordas: false},
];

const Lasers: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const {q, b, fps, width, height} = useGrade(cena);
	const materiais = useMemo(() => Array.from({length: 7}, novoMaterialFeixe), []);
	const j = JANELAS.find((x) => q >= quadroDe(x.de, fps) && q < quadroDe(x.ate, fps));
	if (!j) return null;
	const n = q - quadroDe(j.de, fps);
	const resta = quadroDe(j.ate, fps) - q;
	const c = corteEm(q);
	// Fase dentro da batida, pela grade de quadros (o drop cai em fase 0 exata).
	const beat = (q * BPM) / (60 * fps);
	const fase = (((beat + 0.02) % 1) + 1) % 1;
	// Abre no tempo forte e fecha no contratempo.
	const abre = 0.45 + 0.55 * (0.5 + 0.5 * Math.cos(fase * Math.PI * 2));
	const pisca = 0.62 + 0.38 * Math.exp(-fase * 4.5);
	const entra = degrau(-1, 3, n);
	const sai = degrau(0, 4, resta);
	const varre = 13 * Math.sin((b * Math.PI) / 2);

	// Silhueta medida no plano 1863 (o DJ das duas janelas de trás), acompanhando o zoom do corte.
	const cab = comZoom(c.fx + 0.035, c.fy - 0.052, c);
	const tro = comZoom(c.fx - 0.015, c.fy + 0.355, c);
	const origem = j.origemY === null ? {x: cab.x, y: cab.y + 0.015} : {x: 0.5, y: j.origemY};
	const ox = ((origem.x - 0.5) * width) / K;
	const oy = ((0.5 - origem.y) * height) / K;
	const oz = -2.2;
	const prof = (DIST - oz) / DIST;
	// Atrás do DJ em modo 'atras' o recorte já cobre os feixes; em 'sobre' a silhueta é recortada no shader.
	const mascarar = j.corpo && cena.modo !== 'atras';

	return (
		<AbsoluteFill style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
			<ThreeCanvas width={width} height={height} gl={GL} camera={CAMERA}>
				<color attach="background" args={['#000000']} />
				{materiais.map((m, i) => {
					const k = (i - 3) / 3; // -1 a 1
					const ang = ((j.centro + k * j.abertura * abre + varre) * Math.PI) / 180;
					// Os feixes vêm na direção da câmera (z), o que dá a perspectiva do leque.
					const dir = new THREE.Vector3(Math.sin(ang), Math.cos(ang), 0.2 + 0.12 * (1 - Math.abs(k))).normalize();
					const lado = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 0, 1)).normalize();
					const normal = new THREE.Vector3().crossVectors(lado, dir);
					const quat = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(lado, dir, normal));
					const u = m.uniforms;
					u.uW0.value = 0.34 * j.fino;
					u.uW1.value = 2.1 * j.fino;
					u.uCor.value.copy(i % 2 === 0 ? OURO_LASER : BRANCO_QUENTE);
					// Alternância leve entre pares e ímpares a cada meia batida.
					u.uForca.value = j.forca * pisca * entra * sai * ((Math.floor(beat * 2) + i) % 2 === 0 ? 1 : 0.72);
					u.uTempo.value = q / fps;
					u.uSemente.value = i * 3.7;
					u.uCorpo.value = mascarar ? 1 : 0;
					u.uBordas.value = j.bordas ? 1 : 0;
					u.uCabeca.value.set(cab.x, cab.y, 0.135 * c.zoom, 0.105 * c.zoom);
					u.uTronco.value.set(tro.x, tro.y, 0.3 * c.zoom, 0.33 * c.zoom);
					return <mesh key={i} geometry={geoFeixe} material={m} position={[ox * prof, oy * prof, oz]} quaternion={quat} scale={[1, 12.5, 1]} />;
				})}
			</ThreeCanvas>
		</AbsoluteFill>
	);
};

export const pecas: Pecas = {
	festaOnda: OndaChoque,
	festaConfete: Confete,
	festaLasers: Lasers,
};

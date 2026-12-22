// cooper-1971 · base: câmera e pós próprias (tempo de respiração "q" para o último quadro casar com o primeiro), boneco articulado,
// Boeing 727 com escada traseira, dinheiro, nuvens, chuva e raio. O resto (Letreiro, Brilho, chave...) vem de ../seca-1877/base.
import React, {useMemo, useRef} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {Brilho, Chave, L, V3, chave, eio, lerp, rnd} from '../seca-1877/base';

export const VERDE = '#3dffa2';
export const AZUL = '#4f9dff';
export const ROXO = '#9a6bff';
export const RUBRO = '#ff2f4e';
export const AMBAR = '#ffc46b';

// ---------------------------------------------------------------- câmera
const hermite = (ks: Chave[], s: number, get: (k: Chave) => number) => {
	const n = ks.length;
	if (s <= ks[0].t) return get(ks[0]);
	if (s >= ks[n - 1].t) return get(ks[n - 1]);
	let i = 0;
	while (s > ks[i + 1].t) i++;
	const d = (j: number) => (get(ks[j + 1]) - get(ks[j])) / (ks[j + 1].t - ks[j].t);
	const m = (j: number) => {
		if (j === 0) return d(0);
		if (j === n - 1) return d(n - 2);
		const a = d(j - 1), b = d(j);
		return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
	};
	const h = ks[i + 1].t - ks[i].t, u = (s - ks[i].t) / h, u2 = u * u, u3 = u2 * u;
	return (2 * u3 - 3 * u2 + 1) * get(ks[i]) + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * get(ks[i + 1]) + (u3 - u2) * h * m(i + 1);
};
export type Trecho = {de: number; ks: Chave[]; fog: string; dens: [number, number][]; bloom?: number; treme?: number; amp?: number; q?: number; exp?: number};

export const Diretor: React.FC<{s: number; trechos: Trecho[]; clarao: number}> = ({s, trechos, clarao}) => {
	const {gl, scene, camera, size} = useThree();
	const ref = useRef({s, clarao});
	ref.current = {s, clarao};
	const comp = useMemo(() => {
		gl.toneMapping = THREE.ACESFilmicToneMapping;
		const pr = gl.getPixelRatio();
		const alvo = new THREE.WebGLRenderTarget(size.width * pr, size.height * pr, {type: THREE.HalfFloatType, samples: 4});
		const c = new EffectComposer(gl, alvo);
		c.setPixelRatio(pr);
		c.setSize(size.width, size.height);
		c.addPass(new RenderPass(scene, camera));
		c.addPass(new ShaderPass({
			uniforms: {tDiffuse: {value: null}},
			vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
			fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 v; float ok(float x){ return (x>=0. && x<1000.) ? min(x,6.) : 0.; } void main(){ vec4 c=texture2D(tDiffuse,v); gl_FragColor=vec4(ok(c.r),ok(c.g),ok(c.b),1.); }',
		}));
		const b = new UnrealBloomPass(new THREE.Vector2(size.width * pr * 0.5, size.height * pr * 0.5), 0.6, 0.5, 0.6);
		c.addPass(b);
		c.addPass(new OutputPass());
		return {c, b};
	}, [gl, scene, camera, size.width, size.height]);
	useFrame(() => {
		const t = ref.current.s;
		let i = 0;
		trechos.forEach((x, j) => t >= x.de && (i = j));
		const tr = trechos[i], q = t - (tr.q ?? 0), amp = tr.amp ?? 1, tm = tr.treme ?? 0;
		const v = (g: (k: Chave) => number) => hermite(tr.ks, t, g);
		const mx = (Math.sin(q * 1.1) * 0.05 + Math.sin(q * 2.3) * 0.02) * amp + Math.sin(q * 31) * tm, my = Math.sin(q * 0.9) * 0.04 * amp + Math.sin(q * 37) * tm;
		const cam = camera as THREE.PerspectiveCamera;
		cam.position.set(v((k) => k.p[0]) + mx, v((k) => k.p[1]) + my, v((k) => k.p[2]));
		cam.up.set(Math.sin(q * 0.55) * 0.03, 1, 0);
		cam.lookAt(v((k) => k.a[0]), v((k) => k.a[1]), v((k) => k.a[2]));
		cam.fov = v((k) => k.f ?? 52);
		cam.near = 0.08;
		cam.far = 900;
		cam.updateProjectionMatrix();
		cam.updateMatrixWorld();
		const cor = new THREE.Color(tr.fog).lerp(new THREE.Color('#5a78c8'), ref.current.clarao * 0.28);
		scene.background = cor;
		scene.fog = new THREE.FogExp2(cor, chave(t, tr.dens));
		gl.toneMappingExposure = tr.exp ?? 1.2;
		comp.b.strength = tr.bloom ?? 0.6;
		comp.c.render();
	}, 1);
	return null;
};

// ---------------------------------------------------------------- texturas desenhadas (canvas)
const telas = new Map<string, THREE.CanvasTexture>();
export const tela = (id: string, w: number, h: number, des: (c: CanvasRenderingContext2D) => void) => {
	const ja = telas.get(id);
	if (ja) return ja;
	const el = document.createElement('canvas');
	el.width = w; el.height = h;
	des(el.getContext('2d')!);
	const t = new THREE.CanvasTexture(el);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 8;
	telas.set(id, t);
	return t;
};
// nota desenhada por mim (sem retrato nem brasão)
export const texNota = () => tela('nota', 512, 220, (c) => {
	c.fillStyle = '#bcd8bd'; c.fillRect(0, 0, 512, 220);
	c.strokeStyle = '#2f6b4c'; c.lineWidth = 10; c.strokeRect(12, 12, 488, 196);
	c.lineWidth = 2;
	for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(256, 110, 70 + i * 7, 22 + i * 3.1, 0, 0, 7); c.globalAlpha = 0.35; c.stroke(); }
	c.globalAlpha = 1; c.fillStyle = '#dcebd8'; c.beginPath(); c.ellipse(256, 110, 74, 82, 0, 0, 7); c.fill(); c.lineWidth = 6; c.stroke();
	c.fillStyle = '#1f5a3c'; c.font = '900 96px "Arial Black", Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('20', 256, 114);
	c.font = '900 40px "Arial Black", Arial'; [[62, 48], [450, 48], [62, 174], [450, 174]].forEach(([x, y]) => c.fillText('20', x, y));
});

export const Mt: React.FC<{c: string; r?: number; m?: number; e?: string; ei?: number; lado?: THREE.Side}> = ({c, r = 0.75, m = 0, e, ei = 1, lado}) => <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e ?? '#000000'} emissiveIntensity={ei} side={lado ?? THREE.FrontSide} />;

// ---------------------------------------------------------------- boneco articulado (olha para +z)
const caps = (r: number, h: number) => new THREE.CapsuleGeometry(r, h, 5, 14).translate(0, -h / 2, 0);
const B = {
	coxa: caps(0.082, 0.36), canela: caps(0.062, 0.36), sapato: new THREE.CapsuleGeometry(0.052, 0.15, 5, 12).rotateX(Math.PI / 2).translate(0, -0.42, 0.06),
	braco: caps(0.058, 0.24), ante: caps(0.047, 0.22), mao: new THREE.SphereGeometry(0.052, 12, 10).translate(0, -0.29, 0),
	tronco: new THREE.CylinderGeometry(0.215, 0.165, 0.5, 24).scale(1, 1, 0.62).translate(0, 1.2, 0),
	ombro: new THREE.CapsuleGeometry(0.085, 0.3, 6, 14).rotateZ(Math.PI / 2).translate(0, 1.42, 0),
	barra: new THREE.CylinderGeometry(0.168, 0.2, 0.2, 24).scale(1, 1, 0.7).translate(0, 0.9, 0),
	saia: new THREE.CylinderGeometry(0.17, 0.24, 0.42, 24).scale(1, 1, 0.8).translate(0, 0.78, 0),
	pescoco: new THREE.CylinderGeometry(0.052, 0.06, 0.12, 14).translate(0, 1.52, 0),
	cabeca: new THREE.SphereGeometry(0.118, 24, 18).scale(0.92, 1.16, 1).translate(0, 1.68, 0.01),
	queixo: new THREE.SphereGeometry(0.075, 16, 12).scale(1, 0.8, 0.9).translate(0, 1.595, 0.045),
	nariz: new THREE.ConeGeometry(0.018, 0.05, 8).rotateX(0.35).translate(0, 1.668, 0.128),
	orelha: new THREE.SphereGeometry(0.025, 10, 8).scale(0.5, 1, 0.8),
	cabelo: new THREE.SphereGeometry(0.128, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52).scale(0.95, 1.1, 1.04).rotateX(-0.35).translate(0, 1.7, -0.006),
	lente: new THREE.CapsuleGeometry(0.03, 0.022, 4, 12).rotateZ(Math.PI / 2).scale(1, 1, 0.45),
	haste: new THREE.BoxGeometry(0.23, 0.014, 0.012).translate(0, 1.71, 0.118),
	gravata: new THREE.ExtrudeGeometry(new THREE.Shape([[-0.018, 0], [0.018, 0], [0.036, -0.27], [0, -0.32], [-0.036, -0.27]].map(([x, y]) => new THREE.Vector2(x, y))), {depth: 0.012, bevelEnabled: false}).translate(0, 1.43, 0),
	camisa: new THREE.ExtrudeGeometry(new THREE.Shape([[-0.095, 0], [0.095, 0], [0, -0.36]].map(([x, y]) => new THREE.Vector2(x, y))), {depth: 0.01, bevelEnabled: false}).translate(0, 1.47, 0),
	lapela: new THREE.ExtrudeGeometry(new THREE.Shape([[0.075, 0], [0.125, -0.02], [0.135, -0.13], [0.0, -0.37]].map(([x, y]) => new THREE.Vector2(x, y))), {depth: 0.012, bevelEnabled: false}).translate(0, 1.47, 0),
};
export type Pose = {tronco?: number; bE?: V3; cE?: number; bD?: V3; cD?: number; pE?: number; jE?: number; pD?: number; jD?: number; abre?: number; cab?: V3};
export const andar = (f: number, a = 1): Pose => ({
	tronco: 0.05 * a, pE: Math.sin(f) * 0.5 * a, jE: Math.max(0, Math.cos(f)) * 0.75 * a, pD: -Math.sin(f) * 0.5 * a, jD: Math.max(0, -Math.cos(f)) * 0.75 * a,
	bE: [-Math.sin(f) * 0.45 * a, 0, -0.08], cE: -0.25, bD: [Math.sin(f) * 0.45 * a, 0, 0.08], cD: -0.25,
});
export const SENTADO: Pose = {pE: -1.5, jE: 1.45, pD: -1.5, jD: 1.45, bE: [-0.45, 0, -0.05], cE: -0.95, bD: [-0.45, 0, 0.05], cD: -0.95};
export const Boneco: React.FC<{pos: V3; rot?: V3; esc?: number; terno?: string; calca?: string; pele?: string; cabelo?: string; gravata?: string | null; oculos?: boolean; saia?: boolean; quepe?: string; pose?: Pose; mochila?: boolean; saco?: boolean; maoD?: React.ReactNode; maoE?: React.ReactNode; luz?: number}> = ({pos, rot = [0, 0, 0], esc = 1, terno = '#20242f', calca, pele = '#c9956f', cabelo = '#17120f', gravata = '#08080a', oculos, saia, quepe, pose = {}, mochila, saco, maoD, maoE, luz = 0}) => {
	const P = pose, T = <Mt c={terno} r={0.7} e={terno} ei={luz} />, C = <Mt c={calca ?? terno} r={0.75} e={calca ?? terno} ei={luz} />, K = <Mt c={pele} r={0.6} e={pele} ei={luz * 0.5} />, S = <Mt c="#0c0c10" r={0.35} />;
	const perna = (d: number, a = 0, j = 0) => (
		<group position={[d * 0.095, 0.92, 0]} rotation={[a, 0, d * (P.abre ?? 0)]}>
			<mesh geometry={B.coxa}>{saia ? K : C}</mesh>
			<group position={[0, -0.42, 0]} rotation={[j, 0, 0]}><mesh geometry={B.canela}>{saia ? K : C}</mesh><mesh geometry={B.sapato}>{S}</mesh></group>
		</group>
	);
	const braco = (d: number, r: V3 = [0, 0, d * 0.08], c = -0.15, na?: React.ReactNode) => (
		<group position={[d * 0.235, 1.42, 0]} rotation={r}>
			<mesh geometry={B.braco}>{T}</mesh>
			<group position={[0, -0.29, 0]} rotation={[c, 0, 0]}><mesh geometry={B.ante}>{T}</mesh><mesh geometry={B.mao}>{K}</mesh><group position={[0, -0.3, 0]}>{na}</group></group>
		</group>
	);
	return (
		<group position={pos} rotation={rot} scale={esc}>
			{perna(-1, P.pE, P.jE)}{perna(1, P.pD, P.jD)}
			<group position={[0, 0.92, 0]} rotation={[P.tronco ?? 0, 0, 0]}><group position={[0, -0.92, 0]}>
				<mesh geometry={B.tronco}>{T}</mesh><mesh geometry={B.ombro}>{T}</mesh><mesh geometry={saia ? B.saia : B.barra}>{saia ? C : T}</mesh>
				{gravata && (
					<group position={[0, 0, 0.112]} rotation={[0.0, 0, 0]}>
						<mesh geometry={B.camisa}><Mt c="#eef2fa" e="#8a92a8" ei={0.25} /></mesh>
						<mesh geometry={B.gravata} position={[0, 0, 0.014]}><Mt c={gravata} r={0.5} /></mesh>
						<mesh geometry={B.lapela} position={[0, 0, 0.012]}>{T}</mesh><mesh geometry={B.lapela} position={[0, 0, 0.026]} rotation={[0, Math.PI, 0]}>{T}</mesh>
					</group>
				)}
				{braco(-1, P.bE, P.cE, maoE)}{braco(1, P.bD, P.cD, maoD)}
				<mesh geometry={B.pescoco}>{K}</mesh>
				<group position={[0, 1.55, 0]} rotation={P.cab ?? [0, 0, 0]}><group position={[0, -1.55, 0]}>
					<mesh geometry={B.cabeca}>{K}</mesh><mesh geometry={B.queixo}>{K}</mesh><mesh geometry={B.nariz}>{K}</mesh>
					{[-1, 1].map((d) => <mesh key={d} geometry={B.orelha} position={[d * 0.11, 1.67, 0]}>{K}</mesh>)}
					<mesh geometry={B.cabelo}><Mt c={cabelo} r={0.45} /></mesh>
					{saia && <mesh position={[0, 1.66, -0.075]} scale={[1, 1.25, 0.8]}><sphereGeometry args={[0.12, 18, 14]} /><Mt c={cabelo} r={0.45} /></mesh>}
					{quepe && <mesh position={[0, 1.83, 0.01]} rotation={[-0.15, 0, 0.12]}><cylinderGeometry args={[0.085, 0.115, 0.075, 20]} /><Mt c={quepe} /></mesh>}
					{oculos ? (
						<group><mesh geometry={B.haste}>{S}</mesh>{[-1, 1].map((d) => <mesh key={d} geometry={B.lente} position={[d * 0.048, 1.7, 0.118]}><Mt c="#050507" r={0.12} m={0.4} /></mesh>)}</group>
					) : (
						[-1, 1].map((d) => <mesh key={d} position={[d * 0.042, 1.695, 0.112]}><sphereGeometry args={[0.013, 10, 8]} /><meshBasicMaterial color="#0b0908" /></mesh>)
					)}
				</group></group>
				{mochila && <Paraquedas pos={[0, 1.2, -0.24]} esc={0.72} rot={[0, Math.PI, 0]} />}
				{mochila && [-1, 1].map((d) => <mesh key={d} position={[d * 0.13, 1.25, 0.03]}><boxGeometry args={[0.045, 0.46, 0.27]} /><Mt c="#7d7f58" /></mesh>)}
				{saco && <Saco pos={[0.2, 0.92, 0.17]} esc={0.55} />}
			</group></group>
		</group>
	);
};
export const Saco: React.FC<{pos: V3; esc?: number}> = ({pos, esc = 1}) => (
	<group position={pos} scale={esc}>
		<mesh scale={[1, 1.1, 0.85]}><icosahedronGeometry args={[0.26, 3]} /><Mt c="#d8d0ba" /></mesh>
		<mesh position={[0, 0.3, 0]}><coneGeometry args={[0.13, 0.2, 14]} /><Mt c="#d8d0ba" /></mesh>
		<mesh position={[0, 0.27, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.085, 0.022, 8, 18]} /><Mt c="#5b4630" /></mesh>
		<mesh position={[0, 0.02, 0.225]}><planeGeometry args={[0.26, 0.26]} /><meshBasicMaterial transparent map={tela('cifrao', 128, 128, (c) => { c.font = '900 120px "Arial Black", Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#176b43'; c.fillText('$', 64, 68); })} /></mesh>
	</group>
);
// paraquedas dobrado, com tirantes e punho
export const Paraquedas: React.FC<{pos: V3; esc?: number; rot?: V3; cor?: string}> = ({pos, esc = 1, rot = [0, 0, 0], cor = '#6d7048'}) => (
	<group position={pos} rotation={rot} scale={esc}>
		<mesh><capsuleGeometry args={[0.17, 0.34, 6, 18]} /><Mt c={cor} /></mesh>
		<mesh position={[0, 0, 0.05]}><boxGeometry args={[0.42, 0.62, 0.17]} /><Mt c={cor} /></mesh>
		{[-0.2, 0, 0.2].map((y) => <mesh key={y} position={[0, y, 0.145]}><boxGeometry args={[0.44, 0.045, 0.02]} /><Mt c="#c9c08a" /></mesh>)}
		{[-1, 1].map((d) => <mesh key={d} position={[d * 0.12, 0.03, 0.15]} rotation={[0.1, 0, d * 0.1]} scale={[0.55, 1.5, 1]}><torusGeometry args={[0.16, 0.022, 8, 26]} /><Mt c="#c9c08a" /></mesh>)}
		<mesh position={[0.16, 0.1, 0.2]}><torusGeometry args={[0.055, 0.016, 8, 18]} /><Mt c="#ff5a2a" e="#ff5a2a" ei={0.8} /></mesh>
	</group>
);
export const Maleta: React.FC<{pos: V3; rot?: V3; abre?: number; esc?: number}> = ({pos, rot = [0, 0, 0], abre = 0, esc = 1}) => (
	<group position={pos} rotation={rot} scale={esc}>
		<mesh position={[0, 0.05, 0]}><boxGeometry args={[0.46, 0.1, 0.33]} /><Mt c="#17131a" r={0.4} /></mesh>
		<group position={[0, 0.1, -0.165]} rotation={[-abre * 1.75, 0, 0]}>
			<mesh position={[0, 0.02, 0.165]}><boxGeometry args={[0.46, 0.04, 0.33]} /><Mt c="#17131a" r={0.4} /></mesh>
			<mesh position={[0, -0.003, 0.165]}><boxGeometry args={[0.42, 0.01, 0.29]} /><Mt c="#5a2a32" /></mesh>
		</group>
		<mesh position={[0, 0.06, 0.19]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.055, 0.012, 8, 18, Math.PI]} /><Mt c="#0a0a0c" /></mesh>
		{[-1, 1].map((d) => <mesh key={d} position={[d * 0.14, 0.085, 0.168]}><boxGeometry args={[0.05, 0.03, 0.01]} /><Mt c="#e7c46a" m={0.6} r={0.3} /></mesh>)}
		{abre > 0.05 && (
			<group position={[0, 0.105, 0]}>
				<mesh position={[0, -0.002, 0]}><boxGeometry args={[0.42, 0.01, 0.29]} /><Mt c="#1a0a0e" /></mesh>
				{[0, 1].map((f) => [0, 1, 2, 3].map((i) => (
					<group key={`${f}${i}`} position={[-0.115, 0.03 + f * 0.046, -0.095 + i * 0.05]}>
						<mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.023, 0.023, 0.19, 14]} /><Mt c="#ff2436" e="#ff1230" ei={1.1} r={0.5} /></mesh>
						<mesh position={[0.1, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.006, 0.006, 0.02, 6]} /><Mt c="#e7c46a" /></mesh>
					</group>
				)))}
				<mesh position={[0.12, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.045, 0.045, 0.2, 20]} /><Mt c="#2d5bd8" r={0.35} /></mesh>
				<mesh position={[0.12, 0.05, 0.105]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.018, 0.018, 0.02, 12]} /><Mt c="#e7c46a" m={0.7} r={0.3} /></mesh>
				{[-0.07, -0.02, 0.03, 0.08].map((z, i) => <mesh key={z} position={[0.03, 0.085, z]} rotation={[0, i * 0.2, 0]}><torusGeometry args={[0.05, 0.005, 6, 20, Math.PI]} /><meshBasicMaterial color={i % 2 ? '#ffd24a' : '#4aff9a'} /></mesh>)}
			</group>
		)}
	</group>
);

// ---------------------------------------------------------------- Boeing 727 (nariz em -z, medidas em metros)
const SECOES = ([[-20.4, 0.04, -0.4], [-19.9, 0.52, -0.38], [-18.8, 1.02, -0.26], [-17.2, 1.5, -0.12], [-15, 1.8, -0.02], [-12.5, 1.88, 0], [-6, 1.88, 0], [0, 1.88, 0], [6.5, 1.88, 0], [10, 1.72, 0.17], [14, 1.35, 0.5], [18, 0.92, 0.88], [20.4, 0.68, 1.05]] as V3[]).map((v) => new THREE.Vector3(...v));
const fuselagem = () => {
	const cv = new THREE.CatmullRomCurve3(SECOES), N = 170, M = 72, p: number[] = [], c: number[] = [], ix: number[] = [];
	const branco = new THREE.Color('#e9eef8'), cinza = new THREE.Color('#8b97b2'), faixa = new THREE.Color('#c9182f'), vidro = new THREE.Color('#050912');
	for (let i = 0; i <= N; i++) {
		const v = cv.getPoint(i / N);
		for (let j = 0; j <= M; j++) {
			const a = (j / M) * Math.PI * 2, x = Math.cos(a) * v.y, y = Math.sin(a) * v.y + v.z, r = Math.sin(a);
			p.push(x, y, v.x);
			let k = r > -0.12 ? branco : cinza;
			if (r > -0.16 && r < 0.05) k = faixa;
			if (v.x > -18.3 && v.x < -16.9 && r > 0.42 && r < 0.78) k = vidro;
			c.push(k.r, k.g, k.b);
			if (i < N && j < M) { const q = i * (M + 1) + j; ix.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1); }
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
	g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
	g.setIndex(ix);
	g.computeVertexNormals();
	return g;
};
const chapa = (pts: number[][], e: number) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), {depth: e, bevelEnabled: true, bevelSize: 0.06, bevelThickness: e * 0.4, bevelSegments: 2});
let G727: {fus: THREE.BufferGeometry; asa: THREE.BufferGeometry; deriva: THREE.BufferGeometry; est: THREE.BufferGeometry; nac: THREE.BufferGeometry; jan: THREE.BufferGeometry} | null = null;
const geo727 = () => {
	if (G727) return G727;
	// planta em (x, z) extrudada na vertical
	const plana = (pts: number[][], e: number) => chapa(pts, e).rotateX(Math.PI / 2);
	const asa = plana([[1.2, -5.6], [5.2, -1.2], [16.4, 6.2], [16.4, 8.2], [5.6, 4.4], [1.2, 4.4]], 0.26);
	const est = plana([[0, 14.9], [5.3, 18.3], [5.3, 19.9], [0, 18.8]], 0.14);
	const deriva = chapa([[8.6, 1.5], [15.1, 6.9], [18.9, 6.9], [17.2, 1.1]], 0.22).rotateY(-Math.PI / 2).translate(0.11, 0, 0);
	const nac = new THREE.LatheGeometry([[0.5, -2.3], [0.62, -2.36], [0.72, -2.1], [0.76, -1], [0.72, 0.8], [0.52, 2.3], [0.44, 2.3]].map(([x, y]) => new THREE.Vector2(x, y)), 32).rotateX(Math.PI / 2);
	const js: THREE.BufferGeometry[] = [];
	for (let i = 0; i < 23; i++) for (const d of [-1, 1]) js.push(new THREE.CapsuleGeometry(0.115, 0.13, 4, 10).scale(1, 1, 0.12).rotateY(Math.PI / 2).rotateZ(d * 0.24).translate(d * 1.836, 0.44, -12.6 + i * 0.93));
	return (G727 = {fus: fuselagem(), asa, est, deriva, nac, jan: mergeGeometries(js)});
};
export const DOBRA: V3 = [0, -1.5, 10.7];
export const degrau = (d: number, ang: number): V3 => [0, DOBRA[1] - Math.sin(ang) * d + 0.05, DOBRA[2] + Math.cos(ang) * d];
export const ABERTA = 0.62;
export const Aviao: React.FC<{s: number; pos?: V3; rot?: V3; escada?: number; trem?: boolean; porta?: number; jato?: number; luz?: number}> = ({s, pos = [0, 0, 0], rot = [0, 0, 0], escada = 0, trem, porta = 0, jato = 1, luz = 1}) => {
	const g = geo727(), ang = lerp(-0.18, ABERTA, escada), pisca = Math.pow(Math.max(0, Math.sin(s * 5.2)), 12);
	const W = <Mt c="#aeb9cf" r={0.42} m={0.25} />;
	return (
		<group position={pos} rotation={rot}>
			<mesh geometry={g.fus}><meshStandardMaterial vertexColors roughness={0.36} metalness={0.15} side={THREE.DoubleSide} /></mesh>
			<mesh geometry={g.jan}><meshBasicMaterial color={[1.9 * luz, 1.25 * luz, 0.55 * luz]} toneMapped={false} /></mesh>
			{[-1, 1].map((d) => (
				<group key={d}>
					<group scale={[d, 1, 1]}>
						<mesh geometry={g.asa} position={[0, -0.95, 0]} rotation={[0, 0, 0.05]}><Mt c="#aeb9cf" r={0.42} m={0.25} lado={THREE.DoubleSide} /></mesh>
						<mesh geometry={g.est} position={[0, 7.0, 0]}><Mt c="#dfe6f4" r={0.42} lado={THREE.DoubleSide} /></mesh>
						{[4.2, 7.6, 11].map((x) => <mesh key={x} position={[x, -1.15 + x * 0.05, 3.6 + x * 0.3]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.13, 2, 4, 10]} />{W}</mesh>)}
					</group>
					<group position={[d * 2.72, 0.72, 11.2]}>
						<mesh geometry={g.nac}><Mt c="#d5dcea" r={0.35} m={0.3} lado={THREE.DoubleSide} /></mesh>
						<mesh position={[0, 0, -1.9]}><circleGeometry args={[0.6, 28]} /><Mt c="#06070c" lado={THREE.DoubleSide} /></mesh>
						<mesh position={[0, 0, 2.2]}><circleGeometry args={[0.45, 28]} /><meshBasicMaterial color={[1.6 * jato, 0.55 * jato, 0.22 * jato]} toneMapped={false} side={THREE.DoubleSide} /></mesh>
						<Brilho pos={[0, 0, 2.6]} tam={2.6} cor="#ff8a4a" op={0.4 * jato} />
						<mesh position={[-d * 0.95, 0, 0.2]}><boxGeometry args={[1.1, 0.22, 2.6]} /><Mt c="#d5dcea" /></mesh>
					</group>
					<Brilho pos={[d * 16.6, -0.15, 7.2]} tam={2.6} cor={d < 0 ? '#ff2a3a' : '#2aff7a'} op={0.95} />
				</group>
			))}
			<mesh geometry={g.deriva}><Mt c="#c9182f" r={0.4} /></mesh>
			{/* tomada de ar do motor central, na base da deriva */}
			<group position={[0, 2.35, 8.7]}>
				<mesh><torusGeometry args={[0.62, 0.12, 12, 32]} /><Mt c="#d5dcea" r={0.3} m={0.3} /></mesh>
				<mesh position={[0, 0, 0.12]}><circleGeometry args={[0.6, 28]} /><Mt c="#06070c" lado={THREE.DoubleSide} /></mesh>
				<mesh position={[0, -0.28, 2.7]} rotation={[Math.PI / 2 + 0.12, 0, 0]} scale={[1, 1, 0.9]}><cylinderGeometry args={[0.55, 0.7, 5.3, 28]} /><Mt c="#c9182f" r={0.4} /></mesh>
			</group>
			<mesh position={[0, 1.05, 20.36]}><circleGeometry args={[0.6, 28]} /><meshBasicMaterial color={[1.5 * jato, 0.5 * jato, 0.2 * jato]} toneMapped={false} side={THREE.DoubleSide} /></mesh>
			<Brilho pos={[0, 1.05, 21]} tam={3.4} cor="#ff8a4a" op={0.5 * jato} />
			<Brilho pos={[0, 2.1, -4]} tam={1 + 7 * pisca} cor="#ff3344" op={0.25 + 0.75 * pisca} />
			<Brilho pos={[0, -2.05, 0]} tam={1 + 7 * pisca} cor="#ff3344" op={0.25 + 0.75 * pisca} />
			{/* escada traseira (ventral) */}
			<mesh position={[0, -1.13, 12.5]} rotation={[-0.176, 0, 0]}><boxGeometry args={[1.34, 0.1, 4.1]} /><Mt c="#5d6880" /></mesh>
			<mesh position={[0, -1.19, 12.5]} rotation={[-0.176, 0, 0]}><boxGeometry args={[1.1, 0.03, 3.8]} /><meshBasicMaterial color={escada > 0.02 ? [1.15 * escada, 0.72 * escada, 0.32 * escada] : '#3a4256'} toneMapped={false} /></mesh>
			{escada > 0.05 && <pointLight position={[0, -2.1, 12.6]} intensity={13 * escada} distance={14} color="#ffc070" />}
			{escada > 0.05 && <Brilho pos={[0, -1.6, 12.4]} tam={5} cor="#ffb050" op={0.16 * escada} />}
			<group position={DOBRA} rotation={[ang, 0, 0]}>
				{[-1, 1].map((d) => (
					<group key={d}>
						<mesh position={[d * 0.5, 0, 2.6]}><boxGeometry args={[0.07, 0.2, 5.2]} />{W}</mesh>
						{escada > 0.3 && <mesh position={[d * 0.5, 0.86 * escada, 2.75]}><boxGeometry args={[0.045, 0.045, 4.5]} /><Mt c="#e8edf8" e="#ffcf8a" ei={0.12} /></mesh>}
						{escada > 0.3 && [0.7, 1.9, 3.1, 4.3].map((z) => <mesh key={z} position={[d * 0.5, 0.43 * escada, z]}><boxGeometry args={[0.03, 0.86 * escada, 0.03]} />{W}</mesh>)}
					</group>
				))}
				{Array.from({length: 13}).map((_, i) => <mesh key={i} position={[0, 0, 0.35 + i * 0.39]} rotation={[-ang, 0, 0]}><boxGeometry args={[0.96, 0.045, 0.28]} /><Mt c="#7e8aa5" e="#ffb050" ei={0.22 * escada} r={0.5} /></mesh>)}
			</group>
			{/* porta da frente (lado -x) */}
			{porta > 0 && <mesh position={[-1.87, 0.15, -14.2]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[0.95, 1.95]} /><meshBasicMaterial color={[2.3 * porta, 1.5 * porta, 0.65 * porta]} toneMapped={false} side={THREE.DoubleSide} /></mesh>}
			{trem && [[0, -14.5, 0.5], [-2.7, 1.6, 0.62], [2.7, 1.6, 0.62]].map(([x, z, r]) => (
				<group key={`${x}${z}`} position={[x, 0, z]}>
					<mesh position={[0, -1.9, 0]}><cylinderGeometry args={[0.12, 0.12, 2.2, 12]} />{W}</mesh>
					{[-0.3, 0.3].map((q) => <mesh key={q} position={[q, -3.4 + r, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[r, r, 0.32, 24]} /><Mt c="#101118" /></mesh>)}
				</group>
			))}
		</group>
	);
};

// ---------------------------------------------------------------- nuvens (cartões que olham para a câmera, com clarão)
let texN: THREE.DataTexture | null = null;
const nuvemTex = () => {
	if (texN) return texN;
	const N = 192, d = new Uint8Array(N * N * 4);
	const ru = (x: number, y: number) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (i: number, j: number) => rnd(i * 13 + j * 57, 3); return lerp(lerp(h(X, Y), h(X + 1, Y), a), lerp(h(X, Y + 1), h(X + 1, Y + 1), a), b); };
	for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
		const u = x / N, v = y / N, r = Math.hypot(u - 0.5, v - 0.5) * 2;
		const f = ru(u * 4, v * 4) * 0.5 + ru(u * 9 + 7, v * 9) * 0.28 + ru(u * 20, v * 20 + 5) * 0.15 + ru(u * 42, v * 42) * 0.07;
		const a = Math.pow(L((1 - r) * 1.5), 1.2) * L((f - 0.3 - r * 0.12) * 2.6), luz = 0.45 + 0.55 * L(v * 1.1 + (f - 0.5) * 0.9);
		d.set([luz * 255, luz * 255, luz * 255, a * 255], (y * N + x) * 4);
	}
	texN = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
	texN.magFilter = texN.minFilter = THREE.LinearFilter;
	texN.needsUpdate = true;
	return texN;
};
const OBJ = new THREE.Object3D();
export const Nuvens: React.FC<{q: number; n: number; caixa: [V3, V3]; vel: V3; tam?: [number, number]; cor?: string; op?: number; clarao?: number; vazio?: number; sd?: number}> = ({q, n, caixa, vel, tam = [14, 34], cor = '#4a5f96', op = 0.6, clarao = 0, vazio = 0, sd = 0}) => {
	const mat = useMemo(() => new THREE.ShaderMaterial({
		transparent: true, depthWrite: false,
		uniforms: {m: {value: nuvemTex()}, cor: {value: new THREE.Color()}, op: {value: 1}, cl: {value: 0}},
		vertexShader: 'varying vec2 v; varying float d; void main(){ v=uv; vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.); d=-p.z; gl_Position=projectionMatrix*p; }',
		fragmentShader: 'uniform sampler2D m; uniform vec3 cor; uniform float op; uniform float cl; varying vec2 v; varying float d; void main(){ vec4 t=texture2D(m,v); vec3 c=cor*t.r*(.55+.45*v.y)+vec3(.45,.6,1.)*cl*t.r*.9; gl_FragColor=vec4(c,t.a*op*smoothstep(1.5,16.,d)*(1.-smoothstep(150.,260.,d))); }',
	}), []);
	const m = useMemo(() => { const i = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, n); i.frustumCulled = false; return i; }, [mat, n]);
	const ref = useRef({q, clarao, op});
	ref.current = {q, clarao, op};
	useFrame(({camera}) => {
		const inv = m.parent ? m.parent.getWorldQuaternion(new THREE.Quaternion()).invert() : new THREE.Quaternion();
		for (let i = 0; i < n; i++) {
			const p = [0, 1, 2].map((e) => { const l = caixa[1][e] - caixa[0][e], x = rnd(i, e + 40 + sd) * l + ref.current.q * vel[e]; return caixa[0][e] + (((x % l) + l) % l); });
			if (vazio && Math.abs(p[0]) < vazio) p[0] = (p[0] < 0 ? -1 : 1) * (vazio + Math.abs(p[0]) * 0.6);
			const t = lerp(tam[0], tam[1], rnd(i, 44 + sd));
			OBJ.position.set(p[0], p[1], p[2]);
			OBJ.quaternion.copy(inv).multiply(camera.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), (rnd(i, 45) - 0.5) * 0.7));
			OBJ.scale.set(t * 1.5, t, 1);
			OBJ.updateMatrix();
			m.setMatrixAt(i, OBJ.matrix);
		}
		m.instanceMatrix.needsUpdate = true;
		mat.uniforms.cor.value.set(cor); mat.uniforms.op.value = ref.current.op; mat.uniforms.cl.value = ref.current.clarao;
	});
	return <primitive object={m} />;
};
export const Chuva: React.FC<{q: number; n: number; centro: V3; meia: V3; vel: V3; op?: number; comp?: number; cor?: string}> = ({q, n, centro, meia, vel, op = 0.5, comp = 1.1, cor = '#a9c8ff'}) => {
	const m = useMemo(() => { const i = new THREE.InstancedMesh(new THREE.BoxGeometry(0.014, 1, 0.014), new THREE.MeshBasicMaterial({color: cor, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}), n); i.frustumCulled = false; return i; }, [n, cor]);
	(m.material as THREE.MeshBasicMaterial).opacity = op;
	const ref = useRef(q);
	ref.current = q;
	useFrame(() => {
		OBJ.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...vel).normalize());
		for (let i = 0; i < n; i++) {
			const p = [0, 1, 2].map((e) => { const l = meia[e] * 2, x = rnd(i, e + 60) * l + ref.current * vel[e] * (0.85 + rnd(i, 66) * 0.3) - centro[e]; return centro[e] - meia[e] + (((x % l) + l) % l); });
			OBJ.position.set(p[0], p[1], p[2]);
			OBJ.scale.set(1, comp * (0.6 + rnd(i, 64) * 0.8), 1);
			OBJ.updateMatrix();
			m.setMatrixAt(i, OBJ.matrix);
		}
		m.instanceMatrix.needsUpdate = true;
	});
	return <primitive object={m} />;
};
export const Raio: React.FC<{pos: V3; op: number; sd: number; alt?: number}> = ({pos, op, sd, alt = 70}) => {
	const geo = useMemo(() => {
		const gs: THREE.BufferGeometry[] = [];
		const galho = (o: THREE.Vector3, n: number, dy: number, r: number, id: number) => {
			const pts = [o.clone()];
			for (let i = 0; i < n; i++) {
				const p = pts[pts.length - 1].clone().add(new THREE.Vector3((rnd(id * 31 + i, sd) - 0.5) * dy * 1.5, -dy * (0.6 + rnd(id * 17 + i, sd + 1) * 0.7), 0));
				pts.push(p);
				if (n > 7 && rnd(i, sd + 2) > 0.62) galho(p, 5, dy * 0.6, r * 0.5, id * 5 + i + 2);
			}
			gs.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), pts.length * 5, r, 5));
		};
		galho(new THREE.Vector3(), 12, alt / 12, 0.32, 1);
		return mergeGeometries(gs);
	}, [sd, alt]);
	if (op <= 0.02) return null;
	return <group position={pos}><mesh geometry={geo}><meshBasicMaterial color={[2.6, 3.4, 5]} toneMapped={false} fog={false} transparent opacity={L(op)} /></mesh><Brilho pos={[0, -alt * 0.3, -2]} tam={alt * 1.3} cor="#6a90ff" op={0.4 * L(op)} /></group>;
};
// notas soltas no ar, saindo de um ponto
export const NotasVoando: React.FC<{u: number; n: number; de: V3; vento: V3; abre?: number; tam?: number; op?: number}> = ({u, n, de, vento, abre = 3, tam = 0.34, op = 1}) => {
	const m = useMemo(() => { const i = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 0.43, 6, 1), new THREE.MeshStandardMaterial({map: texNota(), side: THREE.DoubleSide, roughness: 0.8, emissive: '#3dffa2', emissiveMap: texNota(), emissiveIntensity: 0.35, transparent: true}), n); i.frustumCulled = false; return i; }, [n]);
	(m.material as THREE.MeshStandardMaterial).opacity = op;
	const ref = useRef(u);
	ref.current = u;
	useFrame(() => {
		for (let i = 0; i < n; i++) {
			const t = ref.current - rnd(i, 70) * 1.1, k = Math.max(0, t), ab = abre * (1 - Math.exp(-k * 1.6));
			OBJ.position.set(de[0] + vento[0] * k + (rnd(i, 71) - 0.5) * 2 * ab + Math.sin(k * 3 + i) * 0.25, de[1] + vento[1] * k + (rnd(i, 72) - 0.5) * 2 * ab, de[2] + vento[2] * k * (0.6 + rnd(i, 73) * 0.8) + (rnd(i, 74) - 0.5) * ab);
			OBJ.rotation.set(i + k * (3 + rnd(i, 75) * 5), i * 2 + k * 2.4, i * 3 + k * 1.5);
			OBJ.scale.setScalar(t <= 0 ? 0.0001 : tam * Math.min(1, k * 5));
			OBJ.updateMatrix();
			m.setMatrixAt(i, OBJ.matrix);
		}
		m.instanceMatrix.needsUpdate = true;
	});
	return u > 0 && op > 0.01 ? <primitive object={m} /> : null;
};
// maço de notas com cinta
export const Maco: React.FC<{pos: V3; rot?: V3; esc?: number; velho?: number}> = ({pos, rot = [0, 0, 0], esc = 1, velho = 0}) => (
	<group position={pos} rotation={rot} scale={esc}>
		<mesh><boxGeometry args={[1, 0.16, 0.43]} /><Mt c={velho ? '#8f9c78' : '#cfe3cd'} e={VERDE} ei={0.12} /></mesh>
		{[1, -1].map((d) => <mesh key={d} position={[0, d * 0.082, 0]} rotation={[-d * Math.PI / 2, 0, 0]}><planeGeometry args={[1, 0.43]} /><meshStandardMaterial map={texNota()} color={velho ? '#c4b98c' : '#ffffff'} emissive={VERDE} emissiveMap={texNota()} emissiveIntensity={velho ? 0.3 : 0.25} roughness={0.8} /></mesh>)}
		<mesh position={[velho ? 0.2 : 0, 0, 0]}><boxGeometry args={[velho ? 0.05 : 0.15, 0.175, 0.445]} /><Mt c={velho ? '#7a4a2c' : '#f1ead6'} /></mesh>
	</group>
);
export const clarao = (s: number, ts: number[]) => ts.reduce((a, t) => { const u = s - t; return u < 0 || u > 0.7 ? a : Math.max(a, Math.exp(-u * 7) * (0.75 + 0.25 * Math.cos(u * 60))); }, 0);
export {eio};

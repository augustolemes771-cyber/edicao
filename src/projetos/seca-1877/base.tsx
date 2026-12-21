// seca-1877 · base: tempo, câmera por chaves (curva contínua), pós-produção (bloom de verdade), peças 3D reaproveitadas.
// Tudo determinístico por "s" (segundo do vídeo). Atualizações por quadro ficam em useFrame (o Remotion chama advance()).
import React, {useMemo, useRef} from 'react';
import {useFrame, useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {FontLoader} from 'three/examples/jsm/loaders/FontLoader.js';
import {TextGeometry} from 'three/examples/jsm/geometries/TextGeometry.js';
import fonteJson from '../../../public/fontes/montserrat-black.typeface.json';

export type D = Record<string, number>;
export type V3 = [number, number, number];
export const LARANJA = '#ff8a2a';
export const VERM = '#ff3324';
export const CIANO = '#35e0ff';
export const AMARELO = '#ffcf3a';

export const L = (v: number) => Math.max(0, Math.min(1, v));
export const eo = (x: number) => 1 - Math.pow(1 - L(x), 3);
export const eio = (x: number) => {
	const t = L(x);
	return t * t * t * (t * (t * 6 - 15) + 10);
};
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const rnd = (i: number, sd = 0) => {
	const x = Math.sin(i * 127.1 + sd * 311.7) * 43758.5453;
	return x - Math.floor(x);
};
// valor por chaves [t, v], com suavização entre elas
export const chave = (s: number, ks: [number, number][]) => {
	if (s <= ks[0][0]) return ks[0][1];
	for (let i = 1; i < ks.length; i++) if (s <= ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], eio((s - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])));
	return ks[ks.length - 1][1];
};

// ---------------------------------------------------------------- câmera
export type Chave = {t: number; p: V3; a: V3; f?: number};
// Hermite cúbica com tangente limitada (sem passar do ponto): a câmera nunca para seca nem dá salto dentro do trecho.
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
export type Trecho3D = {de: number; ks: Chave[]; fog: string; dens: [number, number][]; bloom?: number};

export const Diretor: React.FC<{s: number; trechos: Trecho3D[]}> = ({s, trechos}) => {
	const {gl, scene, camera, size} = useThree();
	const ref = useRef(s);
	ref.current = s;
	const comp = useMemo(() => {
		gl.toneMapping = THREE.ACESFilmicToneMapping;
		gl.toneMappingExposure = 1.15;
		const pr = gl.getPixelRatio();
		const alvo = new THREE.WebGLRenderTarget(size.width * pr, size.height * pr, {type: THREE.HalfFloatType, samples: 4});
		const c = new EffectComposer(gl, alvo);
		c.setPixelRatio(pr);
		c.setSize(size.width, size.height);
		c.addPass(new RenderPass(scene, camera));
		// pixel solto com valor infinito/NaN (borda de triângulo no MSAA) virava uma mancha branca gigante no bloom: corta antes
		c.addPass(new ShaderPass({
			uniforms: {tDiffuse: {value: null}},
			vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
			fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 v; float ok(float x){ return (x>=0. && x<1000.) ? min(x,6.) : 0.; } void main(){ vec4 c=texture2D(tDiffuse,v); gl_FragColor=vec4(ok(c.r),ok(c.g),ok(c.b),1.); }',
		}));
		const b = new UnrealBloomPass(new THREE.Vector2(size.width * pr * 0.5, size.height * pr * 0.5), 0.75, 0.55, 0.55);
		c.addPass(b);
		c.addPass(new OutputPass());
		return {c, b};
	}, [gl, scene, camera, size.width, size.height]);
	useFrame(() => {
		const t = ref.current;
		let i = 0;
		trechos.forEach((x, j) => t >= x.de && (i = j));
		const tr = trechos[i];
		const v = (g: (k: Chave) => number) => hermite(tr.ks, t, g);
		// respiração de câmera na mão
		const mx = Math.sin(t * 1.1) * 0.05 + Math.sin(t * 2.3) * 0.02, my = Math.sin(t * 0.9 + 2) * 0.04;
		const cam = camera as THREE.PerspectiveCamera;
		cam.position.set(v((k) => k.p[0]) + mx, v((k) => k.p[1]) + my, v((k) => k.p[2]));
		cam.up.set(Math.sin(t * 0.55) * 0.018, 1, 0);
		cam.lookAt(v((k) => k.a[0]), v((k) => k.a[1]), v((k) => k.a[2]));
		cam.fov = v((k) => k.f ?? 52);
		cam.near = 0.1;
		cam.far = 900;
		cam.updateProjectionMatrix();
		cam.updateMatrixWorld();
		const cor = new THREE.Color(tr.fog);
		scene.background = cor;
		scene.fog = new THREE.FogExp2(cor, chave(t, tr.dens));
		comp.b.strength = tr.bloom ?? 0.75;
		comp.c.render();
	}, 1);
	return null;
};

// ---------------------------------------------------------------- texto 3D
const fonte = new FontLoader().parse(fonteJson as never);
export const Letreiro: React.FC<{texto: string; tam: number; pos: V3; cor: string; forca?: number; prof?: number; rot?: V3; op?: number; escala?: number}> = ({texto, tam, pos, cor, forca = 2, prof = 0.12, rot = [0, 0, 0], op = 1, escala = 1}) => {
	const geo = useMemo(() => {
		const g = new TextGeometry(texto, {font: fonte, size: tam, depth: tam * prof, curveSegments: 6, bevelEnabled: false});
		g.center();
		return g;
	}, [texto, tam, prof]);
	const cores = useMemo(() => [new THREE.Color(cor).multiplyScalar(forca), new THREE.Color(cor).multiplyScalar(0.25)], [cor, forca]);
	if (op <= 0.01 || escala <= 0.01) return null;
	return (
		<mesh geometry={geo} position={pos} rotation={rot} scale={escala}>
			<meshBasicMaterial attach="material-0" color={cores[0]} toneMapped={false} transparent opacity={op} fog={false} />
			<meshBasicMaterial attach="material-1" color={cores[1]} transparent opacity={op} fog={false} />
		</mesh>
	);
};

// ---------------------------------------------------------------- brilho redondo (sprite aditivo)
let texBrilho: THREE.DataTexture | null = null;
export const brilhoTex = () => {
	if (texBrilho) return texBrilho;
	const N = 128, d = new Uint8Array(N * N * 4);
	for (let y = 0; y < N; y++)
		for (let x = 0; x < N; x++) {
			const r = Math.hypot(x - 63.5, y - 63.5) / 64, v = Math.pow(L(1 - r), 2.2);
			d.set([255, 255, 255, Math.round(v * 255)], (y * N + x) * 4);
		}
	texBrilho = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
	texBrilho.magFilter = texBrilho.minFilter = THREE.LinearFilter;
	texBrilho.needsUpdate = true;
	return texBrilho;
};
export const Brilho: React.FC<{pos: V3; tam: number; cor: string; op?: number; fog?: boolean}> = ({pos, tam, cor, op = 1, fog = false}) => (
	<sprite position={pos} scale={[tam, tam, 1]}>
		<spriteMaterial map={brilhoTex()} color={cor} transparent opacity={op} blending={THREE.AdditiveBlending} depthWrite={false} fog={fog} />
	</sprite>
);

// poeira/partículas numa caixa, andando devagar
export const Particulas: React.FC<{s: number; n: number; caixa: [V3, V3]; cor: string; tam?: number; vel?: V3; op?: number}> = ({s, n, caixa, cor, tam = 0.12, vel = [0.4, 0.2, 0], op = 0.8}) => {
	const geo = useMemo(() => {
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
		return g;
	}, [n]);
	const ref = useRef(s);
	ref.current = s;
	useFrame(() => {
		const a = geo.attributes.position as THREE.BufferAttribute;
		for (let i = 0; i < n; i++) {
			const q = [0, 1, 2].map((e) => {
				const lado = caixa[1][e] - caixa[0][e];
				const v = rnd(i, e + 5) * lado + ref.current * vel[e] * (0.5 + rnd(i, e + 9));
				return caixa[0][e] + ((v % lado) + lado) % lado;
			});
			a.setXYZ(i, q[0], q[1], q[2]);
		}
		a.needsUpdate = true;
	});
	return (
		<points geometry={geo} frustumCulled={false}>
			<pointsMaterial map={brilhoTex()} color={cor} size={tam} transparent opacity={op} blending={THREE.AdditiveBlending} depthWrite={false} />
		</points>
	);
};

export const Estrelas: React.FC<{centro: V3; op?: number}> = ({centro, op = 1}) => {
	const geo = useMemo(() => {
		const g = new THREE.BufferGeometry(), a: number[] = [];
		for (let i = 0; i < 1100; i++) {
			const z = rnd(i, 1) * 2 - 1, f = rnd(i, 2) * Math.PI * 2, r = Math.sqrt(1 - z * z);
			a.push(r * Math.cos(f) * 420, z * 420, r * Math.sin(f) * 420);
		}
		g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
		return g;
	}, []);
	return (
		<points geometry={geo} position={centro} frustumCulled={false}>
			<pointsMaterial map={brilhoTex()} color="#cfe2ff" size={3.2} transparent opacity={op} depthWrite={false} fog={false} />
		</points>
	);
};

// ---------------------------------------------------------------- mar com grade neon
const VERT = `
uniform float uT; uniform float uAlt; uniform float uSwell; uniform float uSwellZ;
varying vec3 vP; varying float vH;
void main(){ vec3 p=position; vec4 w=modelMatrix*vec4(p,1.);
 float h=sin(w.x*.16+uT*1.1)*.55+sin(w.z*.21-uT*1.35+w.x*.05)*.6+sin((w.x+w.z)*.37+uT*1.9)*.22;
 h*=uAlt; float g=exp(-pow((w.z-uSwellZ)/13.,2.)); h+=g*uSwell*(.82+.18*sin(w.x*.09+uT*.6));
 w.y+=h; vH=h; vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FRAG = `
uniform vec3 uFria; uniform vec3 uQuente; uniform vec3 uFog; uniform float uDens; uniform float uCalor; uniform float uAlt; uniform vec3 uFoco; uniform float uRaio; uniform float uScan; uniform float uSwell;
varying vec3 vP; varying float vH;
void main(){ vec2 g=vP.xz/2.4; vec2 d=fwidth(g); vec2 l=abs(fract(g-.5)-.5)/max(d,vec2(1e-4)); float linha=1.-min(min(l.x,l.y)/1.35,1.);
 linha*=1.-smoothstep(.25,.9,max(d.x,d.y));
 float q=clamp(uCalor*(1.-smoothstep(uRaio*.35,uRaio,distance(vP.xz,uFoco.xz)))+clamp(vH/9.,0.,1.)*step(.5,uSwell),0.,1.);
 vec3 c=mix(uFria,uQuente,q); float crista=smoothstep(.35,1.4,vH/max(uAlt,.3));
 vec3 col=c*.035+c*linha*(.55+.9*q)+c*crista*.09+uQuente*q*.03;
 float sc=exp(-pow((vP.z-uScan)/1.6,2.)); col+=vec3(.25,.95,1.)*sc*(.5+linha*1.6);
 float dist=distance(cameraPosition,vP); float f=1.-exp(-uDens*uDens*dist*dist);
 gl_FragColor=vec4(mix(col,uFog,f),1.); }`;
export const Oceano: React.FC<{s: number; pos: V3; lado?: V3; fria?: string; quente?: string; fog: string; dens: number; calor?: number; foco?: V3; raio?: number; alt?: number; swell?: number; swellZ?: number; scan?: number}> = ({s, pos, lado = [300, 300, 200], fria = '#1b9fd0', quente = '#ff3a1c', fog, dens, calor = 0, foco = [0, 0, 0], raio = 60, alt = 1, swell = 0, swellZ = -90, scan = 9999}) => {
	const mat = useMemo(() => new THREE.ShaderMaterial({vertexShader: VERT, fragmentShader: FRAG, uniforms: Object.fromEntries(['uT', 'uAlt', 'uSwell', 'uSwellZ', 'uDens', 'uCalor', 'uRaio', 'uScan'].map((k) => [k, {value: 0}]).concat([['uFria', {value: new THREE.Color()}], ['uQuente', {value: new THREE.Color()}], ['uFog', {value: new THREE.Color()}], ['uFoco', {value: new THREE.Vector3()}]] as never)) as never}), []);
	const geo = useMemo(() => new THREE.PlaneGeometry(lado[0], lado[1], lado[2], lado[2]).rotateX(-Math.PI / 2), [lado[0], lado[1], lado[2]]);
	const u = mat.uniforms;
	u.uT.value = s; u.uAlt.value = alt; u.uSwell.value = swell; u.uSwellZ.value = swellZ; u.uDens.value = dens; u.uCalor.value = calor; u.uRaio.value = raio; u.uScan.value = scan;
	u.uFria.value.set(fria); u.uQuente.value.set(quente); u.uFog.value.set(fog); u.uFoco.value.set(...foco);
	return <mesh geometry={geo} material={mat} position={pos} frustumCulled={false} />;
};

// ---------------------------------------------------------------- gente (silhueta low-poly com luz de contorno)
const G = {
	saia: new THREE.CylinderGeometry(0.17, 0.36, 0.85, 9),
	tronco: new THREE.CylinderGeometry(0.2, 0.17, 0.62, 9),
	cabeca: new THREE.SphereGeometry(0.145, 14, 10),
	aba: new THREE.CylinderGeometry(0.33, 0.35, 0.035, 16),
	copa: new THREE.CylinderGeometry(0.13, 0.17, 0.16, 12),
	perna: new THREE.CylinderGeometry(0.075, 0.06, 0.8, 7).translate(0, -0.4, 0),
	braco: new THREE.CylinderGeometry(0.05, 0.045, 0.62, 7).translate(0, -0.31, 0),
	trouxa: new THREE.IcosahedronGeometry(0.27, 1),
	pau: new THREE.CylinderGeometry(0.022, 0.022, 1.35, 6),
};
export const Gente: React.FC<{pos: V3; rot?: number; esc?: number; fase: number; tipo: number; cor?: string; anda?: number}> = ({pos, rot = 0, esc = 1, fase, tipo, cor = '#2a1a12', anda = 1}) => {
	const m = <meshStandardMaterial color={cor} roughness={0.85} flatShading />;
	const p = Math.sin(fase) * 0.5 * anda;
	const mulher = tipo % 2 === 1;
	return (
		<group position={[pos[0], pos[1] + Math.abs(Math.cos(fase)) * 0.045 * esc * anda, pos[2]]} rotation={[0, rot, 0]} scale={esc}>
			<group rotation={[0.1 * anda, 0, 0]}>
				{mulher ? <mesh geometry={G.saia} position={[0, 0.72, 0]}>{m}</mesh> : null}
				<mesh geometry={G.perna} position={[-0.1, 0.8, 0]} rotation={[p, 0, 0]}>{m}</mesh>
				<mesh geometry={G.perna} position={[0.1, 0.8, 0]} rotation={[-p, 0, 0]}>{m}</mesh>
				<mesh geometry={G.tronco} position={[0, 1.1, 0]}>{m}</mesh>
				<mesh geometry={G.cabeca} position={[0, 1.58, 0.03]}>{m}</mesh>
				<mesh geometry={G.braco} position={[-0.23, 1.36, 0]} rotation={[mulher ? -2.7 : -p * 0.9, 0, mulher ? 0.12 : -0.08]}>{m}</mesh>
				<mesh geometry={G.braco} position={[0.23, 1.36, 0]} rotation={[tipo === 0 ? -0.7 : p * 0.9, 0, 0.08]}>{m}</mesh>
				{mulher ? (
					<mesh geometry={G.trouxa} position={[0, 1.92, 0]} scale={[1.15, 0.8, 1]}><meshStandardMaterial color="#5a3a24" roughness={0.9} flatShading /></mesh>
				) : (
					<>
						<mesh geometry={G.aba} position={[0, 1.67, 0.03]}><meshStandardMaterial color="#5a3d20" roughness={0.9} /></mesh>
						<mesh geometry={G.copa} position={[0, 1.75, 0.03]}><meshStandardMaterial color="#5a3d20" roughness={0.9} /></mesh>
					</>
				)}
				{tipo === 0 && <mesh geometry={G.pau} position={[0.27, 0.72, 0.42]} rotation={[0.12, 0, 0]}>{m}</mesh>}
			</group>
		</group>
	);
};
export {G as GEO_GENTE};

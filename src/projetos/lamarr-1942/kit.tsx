// lamarr-1942 · kit: paleta (rosa, turquesa, champanhe sobre violeta escuro), material de silhueta com contorno neon, modelos que se
// repetem (Hedy e Antheil sem rosto, torpedo, navio, rolo de piano) e o sinal de rádio em pontos de luz.
import React, {useMemo, useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {V3, brilhoTex, rnd} from '../seca-1877/base';

export const ROSA = '#ff4fa3';
export const TURQ = '#2ff0cf';
export const OURO = '#ffd9a0';
export const RUIM = '#ff2f45';
export const AMAR = '#ffcf3a';
export const FUNDO = '#0a0618';

// ---------------------------------------------------------------- materiais
const cacheRim = new Map<string, THREE.ShaderMaterial>();
// silhueta: corpo quase escuro + contorno neon (fresnel); não depende das luzes da cena
export const rim = (base: string, cor: string, forca = 1.6, pot = 2.4): THREE.ShaderMaterial => {
	const k = `${base}|${cor}|${forca}|${pot}`;
	let m = cacheRim.get(k);
	if (!m) {
		m = new THREE.ShaderMaterial({
			fog: true,
			side: THREE.DoubleSide,
			uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {uB: {value: new THREE.Color(base)}, uC: {value: new THREE.Color(cor)}, uF: {value: forca}, uP: {value: pot}}]),
			vertexShader: '#include <fog_pars_vertex>\nvarying vec3 vN; varying vec3 vV; void main(){ vec4 mvPosition=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=-mvPosition.xyz; gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
			fragmentShader: '#include <fog_pars_fragment>\nuniform vec3 uB; uniform vec3 uC; uniform float uF; uniform float uP; varying vec3 vN; varying vec3 vV; void main(){ vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 v=normalize(vV); float f=pow(1.-clamp(dot(n,v),0.,1.),uP); float d=.45+.55*clamp(dot(n,normalize(vec3(-.35,.8,.45))),0.,1.); gl_FragColor=vec4(uB*d+uC*f*uF,1.);\n#include <fog_fragment>\n}',
		});
		cacheRim.set(k, m);
	}
	return m;
};
export const luz = (cor: string, f = 2) => new THREE.Color(cor).multiplyScalar(f);

// ---------------------------------------------------------------- geometria
export const junta = (gs: THREE.BufferGeometry[]) => {
	const l = gs.map((g) => (g.index ? g.toNonIndexed() : g));
	l.forEach((g) => Object.keys(g.attributes).forEach((a) => !['position', 'normal', 'uv'].includes(a) && g.deleteAttribute(a)));
	return mergeGeometries(l);
};
export const osso = (a: V3, b: V3, r1: number, r2: number) => {
	const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), c = d.length();
	const g = new THREE.CylinderGeometry(r2, r1, c, 14).translate(0, c / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate(...a);
	return junta([g, new THREE.SphereGeometry(r1, 14, 10).translate(...a), new THREE.SphereGeometry(r2, 14, 10).translate(...b)]);
};
const bola = (p: V3, x: number, y = x, z = x) => new THREE.SphereGeometry(1, 22, 16).scale(x, y, z).translate(...p);
const caixa = (p: V3, t: V3, ry = 0) => new THREE.BoxGeometry(...t).rotateY(ry).translate(...p);
const torno = (ps: [number, number][], n = 40) => new THREE.LatheGeometry(ps.map(([r, y]) => new THREE.Vector2(r, y)), n);

let geoHedy: {corpo: THREE.BufferGeometry; pele: THREE.BufferGeometry; cabelo: THREE.BufferGeometry} | null = null;
const hedy = () => {
	if (geoHedy) return geoHedy;
	const curva = new THREE.SplineCurve([[0.66, 0], [0.5, 0.07], [0.3, 0.26], [0.205, 0.5], [0.19, 0.7], [0.212, 0.88], [0.2, 1.0], [0.142, 1.14], [0.16, 1.25], [0.176, 1.33], [0.13, 1.4], [0.02, 1.43]].map(([x, y]) => new THREE.Vector2(x, y)));
	const corpo = junta([new THREE.LatheGeometry(curva.getPoints(70), 44).scale(1, 1, 0.78), osso([0, 0.05, -0.45], [0, 0.4, -0.12], 0.22, 0.12)]);
	const pele = junta([
		osso([-0.165, 1.405, 0], [0.165, 1.405, 0], 0.055, 0.055), osso([0, 1.4, 0], [0, 1.56, 0.01], 0.05, 0.042),
		bola([0, 1.64, 0.02], 0.082, 0.112, 0.092),
		osso([0.175, 1.4, 0], [0.37, 1.2, -0.06], 0.046, 0.036), osso([0.37, 1.2, -0.06], [0.2, 1.05, 0.08], 0.036, 0.028),
		osso([-0.175, 1.4, 0], [-0.31, 1.16, 0], 0.046, 0.036), osso([-0.31, 1.16, 0], [-0.43, 0.94, 0.1], 0.036, 0.026), bola([-0.45, 0.9, 0.12], 0.03, 0.05, 0.03),
	]);
	const g: THREE.BufferGeometry[] = [bola([0, 1.68, -0.02], 0.112, 0.1, 0.112), bola([0, 1.57, -0.07], 0.12, 0.15, 0.08)];
	for (const d of [-1, 1]) [[0.085, 1.66, 0.045], [0.112, 1.6, 0.05], [0.106, 1.54, 0.062], [0.128, 1.485, 0.056], [0.12, 1.435, 0.05]].forEach(([x, y, r]) => g.push(bola([d * x, y, -0.015], r, r * 0.9, r * 1.15)));
	geoHedy = {corpo, pele, cabelo: junta(g)};
	return geoHedy;
};
export const Hedy: React.FC<{pos: V3; rot?: number; esc?: number; cor?: string; s: number}> = ({pos, rot = 0, esc = 2, cor = ROSA, s}) => {
	const g = hedy();
	return (
		<group position={pos} rotation={[0, rot + Math.sin(s * 0.9) * 0.05, Math.sin(s * 0.7) * 0.008]} scale={esc}>
			<mesh geometry={g.corpo} material={rim('#2a0c2c', cor, 1.5, 2.2)} />
			<mesh geometry={g.pele} material={rim('#160a1e', cor, 1.2, 2.6)} />
			<mesh geometry={g.cabelo} material={rim('#0b0512', OURO, 0.9, 2.8)} />
		</group>
	);
};
let geoHomem: THREE.BufferGeometry | null = null;
export const Antheil: React.FC<{pos: V3; rot?: number; esc?: number; cor?: string; s: number}> = ({pos, rot = 0, esc = 2, cor = TURQ, s}) => {
	geoHomem ??= junta([
		osso([-0.1, 0.05, 0], [-0.09, 0.85, 0], 0.075, 0.1), osso([0.1, 0.05, 0], [0.09, 0.85, 0], 0.075, 0.1), bola([-0.1, 0.03, 0.06], 0.065, 0.04, 0.13), bola([0.1, 0.03, 0.06], 0.065, 0.04, 0.13),
		torno([[0.02, 0.74], [0.2, 0.75], [0.185, 1.0], [0.2, 1.25], [0.215, 1.4], [0.12, 1.47], [0.02, 1.49]]).scale(1, 1, 0.68),
		osso([-0.19, 1.4, 0], [0.19, 1.4, 0], 0.07, 0.07), osso([0, 1.45, 0], [0, 1.57, 0], 0.055, 0.05), bola([0, 1.66, 0.01], 0.09, 0.118, 0.1), bola([0, 1.71, -0.02], 0.1, 0.085, 0.105),
		osso([0.23, 1.38, 0], [0.42, 1.28, 0.12], 0.06, 0.05), osso([0.42, 1.28, 0.12], [0.62, 1.38, 0.18], 0.05, 0.036), bola([0.66, 1.39, 0.18], 0.045, 0.03, 0.04),
		osso([-0.23, 1.38, 0], [-0.31, 1.1, -0.03], 0.06, 0.05), osso([-0.31, 1.1, -0.03], [-0.22, 0.88, 0.1], 0.05, 0.036),
	]);
	return <mesh geometry={geoHomem} material={rim('#0c1626', cor, 1.3, 2.3)} position={pos} rotation={[0, rot + Math.sin(s * 0.8 + 1) * 0.04, 0]} scale={esc} />;
};

// torpedo: 8 de comprimento, centro na origem, nariz em -z
let geoTorp: {corpo: THREE.BufferGeometry; aletas: THREE.BufferGeometry; helice: THREE.BufferGeometry} | null = null;
export const torpedoGeo = () => {
	if (geoTorp) return geoTorp;
	const ps: [number, number][] = [[0.09, -4], [0.2, -3.75], [0.42, -3], [0.58, -2.2], [0.6, -1.6], [0.6, 2.7]];
	for (let i = 1; i <= 14; i++) { const a = (i / 14) * Math.PI / 2; ps.push([Math.max(0.001, 0.6 * Math.cos(a)), 2.7 + 1.3 * Math.sin(a)]); }
	const corpo = torno(ps, 48).rotateX(-Math.PI / 2);
	const f = new THREE.Shape([[0.2, -3.75], [1.05, -3.6], [1.05, -2.95], [0.42, -2.3]].map(([x, y]) => new THREE.Vector2(x, y)));
	const aletas = junta([0, 1, 2, 3].map((i) => new THREE.ExtrudeGeometry(f, {depth: 0.06, bevelEnabled: false}).translate(0, 0, -0.03).rotateX(-Math.PI / 2).rotateZ((i * Math.PI) / 2)));
	const pas = [0, 1, 2, 3].map((i) => new THREE.SphereGeometry(1, 14, 8).scale(0.2, 0.42, 0.045).rotateY(0.6).translate(0, 0.46, 0).rotateZ((i * Math.PI) / 2));
	geoTorp = {corpo, aletas, helice: junta([...pas, new THREE.CylinderGeometry(0.13, 0.13, 0.22, 16).rotateX(Math.PI / 2)])};
	return geoTorp;
};
export const Torpedo: React.FC<{s: number; pos?: V3; rot?: V3; esc?: number; cor?: string; base?: string; liga?: number; giro?: number}> = ({s, pos = [0, 0, 0], rot = [0, 0, 0], esc = 1, cor = TURQ, base = '#26384a', liga = 1, giro = 14}) => {
	const g = torpedoGeo();
	return (
		<group position={pos} rotation={rot} scale={esc}>
			<mesh geometry={g.corpo} material={rim(base, cor, 1.1, 2.6)} />
			<mesh geometry={g.aletas} material={rim('#3a5068', cor, 1.2, 2)} />
			<mesh geometry={g.helice} position={[0, 0, 4.12]} rotation={[0, 0, s * giro]} material={rim('#a07a3c', OURO, 0.9, 2)} />
			<mesh geometry={g.helice} position={[0, 0, 4.4]} rotation={[0, 0, -s * giro + 0.6]} scale={0.88} material={rim('#a07a3c', OURO, 0.9, 2)} />
			{[-2.6, -0.4, 1.7].map((z) => <mesh key={z} position={[0, 0, z]}><torusGeometry args={[0.61, 0.025, 8, 60]} /><meshBasicMaterial color={luz(cor, 0.15 + 1.9 * liga)} toneMapped={false} /></mesh>)}
			{[-1.5, 0.7].map((z) => <mesh key={z} position={[0, 0.5, z]}><boxGeometry args={[0.34, 0.26, 0.7]} /><meshStandardMaterial color="#1c2a3a" roughness={0.5} metalness={0.5} /></mesh>)}
			{/* antena do receptor de rádio */}
			<mesh position={[0, 1.35, -0.4]}><cylinderGeometry args={[0.025, 0.045, 1.6, 8]} /><meshStandardMaterial color="#9fb4c8" /></mesh>
			<mesh position={[0, 2.2, -0.4]}><sphereGeometry args={[0.11, 16, 12]} /><meshBasicMaterial color={luz(cor, 0.2 + 2.4 * liga)} toneMapped={false} /></mesh>
		</group>
	);
};

// navio de guerra: 24 de comprimento, proa em -z, linha d'água em y = 0
let geoNavio: {casco: THREE.BufferGeometry; torre: THREE.BufferGeometry; mastro: THREE.BufferGeometry; vigias: THREE.BufferGeometry} | null = null;
const navio = () => {
	if (geoNavio) return geoNavio;
	const N = 40, v: number[] = [], idx: number[] = [];
	for (let i = 0; i <= N; i++) {
		const u = i / N, z = -12 + 24 * u;
		const b = 1.55 * Math.pow(Math.sin(Math.min(1, u * 1.55 + 0.001) * Math.PI / 2), 0.8) * (u > 0.8 ? 1 - (u - 0.8) * 1.3 : 1);
		const conves = 1.35 + Math.pow(1 - u, 3) * 1.0, rake = (1 - Math.min(1, u * 5)) * 1.1;
		for (const [w, y, dz] of [[b, conves, 0], [b * 0.86, 0, rake * 0.6], [b * 0.55, -0.9, rake], [0, -1.35, rake * 1.3], [-b * 0.55, -0.9, rake], [-b * 0.86, 0, rake * 0.6], [-b, conves, 0]] as V3[]) v.push(w, y, z + dz);
		if (i < N) for (let k = 0; k < 7; k++) { const a = i * 7 + k, c = i * 7 + ((k + 1) % 7); idx.push(a, c, a + 7, c, c + 7, a + 7); }
	}
	const c0 = v.length / 3; // popa fechada
	v.push(0, 0.4, 12); for (let k = 0; k < 7; k++) idx.push(N * 7 + k, N * 7 + ((k + 1) % 7), c0);
	const casco = new THREE.BufferGeometry();
	casco.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); casco.setIndex(idx);
	const c = casco.toNonIndexed(); c.computeVertexNormals();
	const canhao = (z: number, y: number, d: number) => [caixa([0, y, z], [1.3, 0.6, 1.4]), ...[-0.25, 0.25].map((x) => new THREE.CylinderGeometry(0.07, 0.09, 2.2, 10).rotateX(Math.PI / 2).translate(x, y + 0.08, z + d * 1.6))];
	const chamine = (z: number) => new THREE.CylinderGeometry(0.42, 0.5, 2.3, 22).scale(1, 1, 1.35).rotateX(0.14).translate(0, 3.6, z);
	const torre = junta([
		caixa([0, 2.0, 0.6], [1.9, 1.3, 9.5]), caixa([0, 3.1, -2.7], [1.7, 1.1, 2.3]), caixa([0, 4.05, -2.8], [2.3, 0.8, 1.5]), caixa([0, 4.6, -2.9], [1.2, 0.35, 1.1]),
		chamine(-0.1), chamine(2.6), caixa([0, 2.9, 4.7], [1.2, 0.8, 1.6]), ...canhao(-6.4, 2.05, -1), ...canhao(-4.9, 2.75, -1), ...canhao(6.9, 1.85, 1), ...canhao(8.9, 1.75, 1),
	]);
	const mastro = junta([
		new THREE.CylinderGeometry(0.05, 0.1, 4.6, 10).translate(0, 6.8, -2.4), caixa([0, 7.4, -2.4], [2.2, 0.07, 0.07]), caixa([0, 8.3, -2.4], [1.4, 0.06, 0.06]), new THREE.CylinderGeometry(0.05, 0.08, 4, 10).translate(0, 5.2, 4.7), caixa([0, 6.5, 4.7], [1.4, 0.06, 0.06]),
		osso([-1, 7.4, -2.4], [-0.6, 6.5, 4.7], 0.018, 0.018), osso([1, 7.4, -2.4], [0.6, 6.5, 4.7], 0.018, 0.018), osso([0, 9, -2.4], [0, 7.1, 4.7], 0.018, 0.018),
	]);
	const vg: THREE.BufferGeometry[] = [];
	for (const d of [-1, 1]) {
		for (let i = 0; i < 9; i++) vg.push(new THREE.CircleGeometry(0.1, 14).rotateY((d * Math.PI) / 2).translate(d * 0.97, 2.15, -3.6 + i * 1.02));
		vg.push(new THREE.PlaneGeometry(1.2, 0.24).rotateY((d * Math.PI) / 2).translate(d * 1.17, 4.12, -2.8));
	}
	vg.push(new THREE.PlaneGeometry(2, 0.24).rotateY(Math.PI).translate(0, 4.12, -3.57));
	geoNavio = {casco: c, torre, mastro, vigias: junta(vg)};
	return geoNavio;
};
export const Navio: React.FC<{pos: V3; rot?: V3; esc?: number; cor?: string; base?: string}> = ({pos, rot = [0, 0, 0], esc = 1, cor = TURQ, base = '#223044'}) => {
	const g = navio();
	return (
		<group position={pos} rotation={rot} scale={esc}>
			<mesh geometry={g.casco} material={rim(base, cor, 0.75, 2.2)} />
			<mesh geometry={g.torre} material={rim(base, cor, 0.8, 2)} />
			<mesh geometry={g.mastro} material={rim('#4a5c74', cor, 1, 1.6)} />
			<mesh geometry={g.vigias}><meshBasicMaterial color={luz(OURO, 1.5)} toneMapped={false} side={THREE.DoubleSide} /></mesh>
			<mesh position={[0, 9.15, -2.4]}><sphereGeometry args={[0.16, 14, 10]} /><meshBasicMaterial color={luz(cor, 2.6)} toneMapped={false} /></mesh>
		</group>
	);
};

// ---------------------------------------------------------------- papel furado (rolo de piano): textura com furos de luz
let texPapel: THREE.CanvasTexture | null = null;
let texFuros: THREE.CanvasTexture | null = null;
export const papel = () => {
	if (texPapel && texFuros) return {mapa: texPapel, furos: texFuros};
	const faz = (fundo: string, furo: string, linhas: boolean) => {
		const c = document.createElement('canvas'); c.width = 512; c.height = 1024;
		const x = c.getContext('2d')!;
		x.fillStyle = fundo; x.fillRect(0, 0, 512, 1024);
		if (linhas) { x.fillStyle = 'rgba(120,80,60,.16)'; for (let i = 0; i < 90; i++) x.fillRect(0, rnd(i, 3) * 1024, 512, 1); x.fillStyle = 'rgba(90,50,60,.5)'; x.fillRect(14, 0, 3, 1024); x.fillRect(495, 0, 3, 1024); }
		x.fillStyle = furo;
		for (let i = 0; i < 74; i++) {
			const cx = 40 + Math.floor(rnd(i, 1) * 36) * 12, y = (i / 74) * 1024, h = 14 + Math.floor(rnd(i, 2) * 4) * 14;
			for (const dy of [0, -1024]) { x.beginPath(); x.roundRect(cx, y + dy, 9, h, 4); x.fill(); }
		}
		const t = new THREE.CanvasTexture(c);
		t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
		return t;
	};
	texPapel = faz('#efdcc0', '#0a2420', true);
	texFuros = faz('#000000', '#ffffff', false);
	return {mapa: texPapel, furos: texFuros};
};
// dois carretéis com o papel esticado entre eles; "anda" = voltas do papel (os dois rolos usam o mesmo valor: sincronia)
export const Rolo: React.FC<{pos: V3; esc?: number; anda: number; cor: string; liga?: number; larg?: number; alt?: number}> = ({pos, esc = 1, anda, cor, liga = 1, larg = 1.5, alt = 2.2}) => {
	const mat = useMemo(() => {
		const p = papel(), mapa = p.mapa.clone(), furos = p.furos.clone();
		mapa.repeat.set(1, alt / 3); furos.repeat.set(1, alt / 3);
		return new THREE.MeshStandardMaterial({map: mapa, color: new THREE.Color('#6f5c6e'), emissiveMap: furos, emissive: new THREE.Color(cor), roughness: 0.85, side: THREE.DoubleSide});
	}, [cor, alt]);
	mat.map!.offset.y = mat.emissiveMap!.offset.y = anda;
	mat.emissiveIntensity = 0.3 + 3 * liga;
	return (
		<group position={pos} scale={esc}>
			<mesh material={mat} position={[0, 0, 0.21]}><planeGeometry args={[larg, alt]} /></mesh>
			{[1, -1].map((d) => (
				<group key={d} position={[0, (d * alt) / 2, 0]} rotation={[anda * 9, 0, 0]}>
					<mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[d > 0 ? 0.24 : 0.19, d > 0 ? 0.24 : 0.19, larg, 28]} /><meshStandardMaterial color="#d8c09c" roughness={0.8} /></mesh>
					{[-1, 1].map((l) => (
						<group key={l} position={[l * (larg / 2 + 0.05), 0, 0]} rotation={[0, 0, Math.PI / 2]}>
							<mesh><cylinderGeometry args={[0.36, 0.36, 0.07, 32]} /><meshStandardMaterial color="#5a2f2a" roughness={0.45} metalness={0.2} /></mesh>
							<mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.36, 0.022, 8, 40]} /><meshBasicMaterial color={luz(cor, 0.3 + 1.7 * liga)} toneMapped={false} /></mesh>
							{[0, 1, 2].map((k) => <mesh key={k} position={[Math.cos(k * 2.09) * 0.22, -l * 0.045, Math.sin(k * 2.09) * 0.22]}><cylinderGeometry args={[0.05, 0.05, 0.02, 12]} /><meshBasicMaterial color={luz(OURO, 1.1)} /></mesh>)}
						</group>
					))}
				</group>
			))}
		</group>
	);
};

// ---------------------------------------------------------------- sinal: linha de pontos de luz recalculada por quadro
export const Sinal: React.FC<{n: number; f: (u: number, i: number) => V3; cor: string; tam?: number; op?: number; ate?: number}> = ({n, f, cor, tam = 0.22, op = 1, ate = 1}) => {
	const geo = useMemo(() => {
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
		return g;
	}, [n]);
	const ref = useRef(f);
	ref.current = f;
	useFrame(() => {
		const a = geo.attributes.position as THREE.BufferAttribute;
		for (let i = 0; i < n; i++) a.setXYZ(i, ...ref.current(i / (n - 1), i));
		a.needsUpdate = true;
	});
	geo.setDrawRange(0, Math.max(0, Math.floor(n * ate)));
	if (op <= 0.01) return null;
	return <points geometry={geo} frustumCulled={false}><pointsMaterial map={brilhoTex()} color={luz(cor, 1.7)} size={tam} transparent opacity={op} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></points>;
};
export const Anel: React.FC<{pos: V3; r: number; cor: string; op: number; rot?: V3; esp?: number}> = ({pos, r, cor, op, rot = [0, 0, 0], esp = 0.05}) =>
	op <= 0.01 ? null : <mesh position={pos} rotation={rot} scale={r}><torusGeometry args={[1, esp / Math.max(0.3, r), 8, 72]} /><meshBasicMaterial color={luz(cor, 1.8)} transparent opacity={op} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>;
export const Fio: React.FC<{pts: V3[]; cor: string; r?: number; f?: number; fecha?: boolean; reta?: boolean}> = ({pts, cor, r = 0.03, f = 2, fecha = false, reta = false}) => {
	const geo = useMemo(() => {
		const v = pts.map((p) => new THREE.Vector3(...p));
		if (!reta) return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v, fecha), pts.length * 6, r, 7, fecha);
		const l = fecha ? [...v, v[0]] : v;
		return junta(l.slice(1).map((b, i) => osso(l[i].toArray() as V3, b.toArray() as V3, r, r)));
	}, [pts, r, fecha, reta]);
	return <mesh geometry={geo}><meshBasicMaterial color={luz(cor, f)} toneMapped={false} /></mesh>;
};
// facho de refletor (cone aditivo) da ponta "de" até "ate"
export const Facho: React.FC<{de: V3; ate: V3; r: number; cor: string; op: number}> = ({de, ate, r, cor, op}) => {
	const d = new THREE.Vector3(...ate).sub(new THREE.Vector3(...de)), c = d.length();
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize());
	const mat = useMemo(() => new THREE.ShaderMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: {uC: {value: new THREE.Color()}, uO: {value: 1}}, vertexShader: 'varying vec2 vU; varying vec3 vN; varying vec3 vV; void main(){ vU=uv; vec4 m=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-m.xyz); gl_Position=projectionMatrix*m; }', fragmentShader: 'uniform vec3 uC; uniform float uO; varying vec2 vU; varying vec3 vN; varying vec3 vV; void main(){ float e=pow(abs(dot(normalize(vN),normalize(vV))),1.6); float v=pow(clamp(vU.y,0.,1.),1.7); gl_FragColor=vec4(uC*e*v*uO,1.); }'}), []);
	mat.uniforms.uC.value.set(cor); mat.uniforms.uO.value = op;
	return <group position={de} quaternion={q}><mesh material={mat} position={[0, -c / 2, 0]}><coneGeometry args={[r, c, 48, 1, true]} /></mesh></group>;
};
export const tela = (w: number, h: number, pinta: (x: CanvasRenderingContext2D) => void) => {
	const c = document.createElement('canvas'); c.width = w; c.height = h;
	pinta(c.getContext('2d')!);
	const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
	return t;
};
// luz direcional com o alvo dentro do próprio mundo (o alvo padrão é a origem da cena, longe dos mundos deslocados em x)
export const Sol: React.FC<{pos: V3; f: number; cor: string}> = ({pos, f, cor}) => {
	const alvo = useMemo(() => new THREE.Object3D(), []);
	return <><primitive object={alvo} /><directionalLight position={pos} intensity={f} color={cor} target={alvo} /></>;
};
export {bola, caixa, torno};

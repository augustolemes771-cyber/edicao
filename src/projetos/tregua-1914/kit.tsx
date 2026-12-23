// tregua-1914 · kit: soldados estilizados (britânico de quepe, alemão de pickelhaube ou gorro), árvore com velas, notas de música,
// campo nevado com as duas trincheiras, sacos de areia, arame e tocos. Paleta: verde-pinho, âmbar de vela, vermelho-azevinho, gelo.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Brilho, L, V3, eo, lerp, rnd} from '../seca-1877/base';

export const PINHO = '#35e8a4';
export const VELA = '#ffb347';
export const AZEV = '#ff4538';
export const GELO = '#d6fff0';
const O3 = new THREE.Object3D();

const cache = new Map<string, THREE.MeshStandardMaterial>();
export const mat = (cor: string, e = 0.04, r = 0.85, extra: THREE.MeshStandardMaterialParameters = {}) => {
	const k = cor + e + '|' + r + JSON.stringify(extra);
	let m = cache.get(k);
	if (!m) cache.set(k, (m = new THREE.MeshStandardMaterial({color: cor, emissive: cor, emissiveIntensity: e, roughness: r, ...extra})));
	return m;
};
const luzCache = new Map<string, THREE.MeshBasicMaterial>();
export const luzMat = (cor: string, f = 1) => {
	const k = cor + f;
	let m = luzCache.get(k);
	if (!m) luzCache.set(k, (m = new THREE.MeshBasicMaterial({color: new THREE.Color(cor).multiplyScalar(f), toneMapped: false})));
	return m;
};
const perfil = (ps: [number, number][], n = 22) => new THREE.LatheGeometry(ps.map(([x, y]) => new THREE.Vector2(x, y)), n);

// ---------------------------------------------------------------- soldado
const G = {
	casaco: perfil([[0.0, 0.42], [0.37, 0.42], [0.35, 0.52], [0.29, 0.8], [0.245, 1.0], [0.27, 1.18], [0.275, 1.32], [0.22, 1.42], [0.1, 1.49], [0, 1.5]]).scale(1, 1, 0.78),
	cinto: new THREE.TorusGeometry(0.25, 0.03, 8, 30).rotateX(Math.PI / 2).scale(1, 1.3, 0.8),
	gola: new THREE.TorusGeometry(0.12, 0.05, 10, 24).rotateX(Math.PI / 2),
	cachecol: new THREE.TorusGeometry(0.135, 0.062, 10, 24).rotateX(Math.PI / 2 - 0.12),
	ponta: new THREE.CapsuleGeometry(0.05, 0.26, 4, 8).scale(1, 1, 0.5),
	perna: new THREE.CylinderGeometry(0.1, 0.075, 0.5, 12).translate(0, -0.25, 0),
	bota: mergeGeometries([new THREE.CylinderGeometry(0.085, 0.09, 0.26, 12).translate(0, 0.17, 0), new THREE.SphereGeometry(1, 14, 10).scale(0.095, 0.075, 0.17).translate(0, 0.06, 0.07)]),
	braco: new THREE.CapsuleGeometry(0.082, 0.26, 6, 12).translate(0, -0.15, 0),
	ante: new THREE.CapsuleGeometry(0.07, 0.2, 6, 12).translate(0, -0.13, 0),
	punho: new THREE.CylinderGeometry(0.085, 0.09, 0.08, 14).translate(0, -0.25, 0),
	mao: mergeGeometries([new THREE.SphereGeometry(1, 14, 10).scale(0.058, 0.085, 0.07).translate(0, -0.35, 0), new THREE.CapsuleGeometry(0.022, 0.05, 4, 8).rotateX(-0.6).translate(0, -0.33, 0.07)]),
	cabeca: new THREE.SphereGeometry(1, 28, 22).scale(0.185, 0.215, 0.195),
	cabelo: new THREE.SphereGeometry(1, 24, 16).scale(0.196, 0.2, 0.2),
	olho: new THREE.SphereGeometry(1, 12, 10).scale(0.022, 0.032, 0.014),
	esfera: new THREE.SphereGeometry(1, 14, 10),
	// quepe britânico
	copa: new THREE.CylinderGeometry(0.255, 0.215, 0.1, 28),
	faixa: new THREE.CylinderGeometry(0.21, 0.205, 0.075, 28),
	pala: new THREE.CylinderGeometry(0.2, 0.215, 0.018, 24, 1, false, -Math.PI / 2, Math.PI).scale(0.92, 1, 0.95),
	// pickelhaube e gorro alemães
	casco: new THREE.SphereGeometry(0.222, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.95, 1.06),
	abaC: new THREE.CylinderGeometry(0.235, 0.262, 0.022, 28).scale(1, 1, 1.12),
	ponteira: mergeGeometries([new THREE.CylinderGeometry(0.05, 0.065, 0.03, 14), new THREE.ConeGeometry(0.026, 0.16, 12).translate(0, 0.09, 0)]),
	gorro: new THREE.CylinderGeometry(0.2, 0.205, 0.13, 26),
	bigode: mergeGeometries([new THREE.CapsuleGeometry(0.02, 0.06, 4, 8).rotateZ(Math.PI / 2 - 0.3).translate(0.042, 0, 0), new THREE.CapsuleGeometry(0.02, 0.06, 4, 8).rotateZ(Math.PI / 2 + 0.3).translate(-0.042, 0, 0)]),
	boca: new THREE.SphereGeometry(1, 16, 10),
	fivela: new THREE.BoxGeometry(0.075, 0.06, 0.02),
	alca: new THREE.BoxGeometry(0.05, 0.5, 0.02),
};
export type Lado = 'br' | 'al';
export type Braco = {o: V3; c: number}; // ombro (rotação) e cotovelo
export const SOLTO: Braco = {o: [0.08, 0, 0.12], c: -0.25};
const PELES = ['#d39a78', '#c78c68', '#dba486'];
const CAB = ['#5a3a20', '#2c1d16', '#a8743a', '#7a3c1e'];
export const Soldado: React.FC<{
	lado: Lado; pos: V3; rot?: number; esc?: number; s: number; i?: number; canta?: number; dir?: Braco; esq?: Braco; incl?: number; cabeca?: V3; anda?: number; fase?: number; chute?: number;
	oficial?: boolean; gorro?: boolean; naMao?: React.ReactNode; treme?: number; bigode?: boolean;
}> = ({lado, pos, rot = 0, esc = 1, s, i = 0, canta = 0, dir = SOLTO, esq = SOLTO, incl = 0, cabeca = [0, 0, 0], anda = 0, fase = 0, chute = 0, oficial, gorro, naMao, treme = 0, bigode}) => {
	const br = lado === 'br', cor = br ? (oficial ? '#8a6a34' : '#9a7a42') : oficial ? '#4f6a66' : '#5f7f76', esc2 = br ? '#5c4626' : '#33463f', couro = br ? '#b09a60' : '#2a1c14';
	const pele = mat(PELES[i % 3], 0.1, 0.7), casaco = mat(cor, 0.07), escuro = mat(esc2, 0.05), ouro = mat('#e8b850', 0.35, 0.35), preto = luzMat('#0a0d0c'), cabelo = mat(CAB[i % 4], 0.05);
	const bal = Math.sin(s * 2.2 + i * 1.7), abre = canta * (0.35 + 0.65 * Math.abs(Math.sin(s * 5.2 + i)));
	const p = Math.sin(fase) * 0.55 * anda, tx = treme * Math.sin(s * 41 + i * 3) * 0.012;
	const braco = (x: number, b: Braco, bn: number, item?: React.ReactNode) => (
		<group position={[x, 1.34, 0]} rotation={[b.o[0] + bn, b.o[1], x > 0 ? b.o[2] : -b.o[2]]}>
			<mesh geometry={G.braco} material={casaco} />
			<group position={[0, -0.32, 0]} rotation={[b.c, 0, 0]}>
				<mesh geometry={G.ante} material={casaco} /><mesh geometry={G.punho} material={escuro} /><mesh geometry={G.mao} material={pele} />
				{item}
			</group>
		</group>
	);
	return (
		<group position={[pos[0] + tx, pos[1] + Math.abs(Math.cos(fase)) * 0.05 * anda, pos[2]]} rotation={[0, rot, 0]} scale={esc}>
			{[-1, 1].map((d) => (
				<group key={d} position={[d * 0.12, 0.72, 0]} rotation={[d > 0 ? p : -p - chute, 0, 0]}>
					<mesh geometry={G.perna} material={escuro} /><mesh geometry={G.bota} position={[0, -0.72, 0]} material={mat('#1d1512', 0.03, 0.5)} />
				</group>
			))}
			<group rotation={[incl, 0, bal * 0.025 * (0.4 + canta)]}>
				<mesh geometry={G.casaco} material={casaco} />
				<mesh geometry={G.cinto} position={[0, 0.98, 0]} material={mat(couro, 0.04, 0.5)} /><mesh geometry={G.fivela} position={[0, 0.98, 0.222]} material={ouro} />
				{br && [-0.12, 0.12].map((x) => <mesh key={x} geometry={G.alca} position={[x, 1.2, 0.2]} rotation={[-0.05, 0, 0]} material={mat(couro, 0.04)} />)}
				{[1.12, 1.24, 1.35, 0.84, 0.7].map((y) => <mesh key={y} geometry={G.esfera} position={[0, y, y > 1.3 ? 0.2 : y < 0.8 ? 0.25 : 0.217]} scale={0.02} material={ouro} />)}
				{oficial ? <mesh geometry={G.gola} position={[0, 1.47, 0]} material={mat('#b02a24', 0.25)} /> : i % 2 === 0 ? <><mesh geometry={G.cachecol} position={[0, 1.48, 0.01]} material={mat(br ? '#2f9a6a' : '#c0342c', 0.16)} /><mesh geometry={G.ponta} position={[0.09, 1.3, 0.215]} rotation={[-0.1, 0, 0.12]} material={mat(br ? '#2f9a6a' : '#c0342c', 0.16)} /></> : <mesh geometry={G.gola} position={[0, 1.47, 0]} material={escuro} />}
				{oficial && [0, 1, 2].map((k) => <mesh key={k} position={[0.1 + k * 0.05, 1.23, 0.2]} material={[ouro, mat('#c0342c', 0.4), ouro][k]}><boxGeometry args={[0.035, 0.07, 0.02]} /></mesh>)}
				{braco(-0.3, dir, 0, naMao)}{braco(0.3, esq, 0)}
				<group position={[0, 1.7, 0.02]} rotation={[cabeca[0] - canta * 0.12 + bal * 0.03, cabeca[1], cabeca[2] + bal * 0.03]}>
					<mesh geometry={G.cabeca} material={pele} /><mesh geometry={G.cabelo} position={[0, 0.02, -0.03]} material={cabelo} />
					<mesh geometry={G.cabeca} position={[0, -0.012, 0.016]} material={pele} />
					{[-1, 1].map((d) => (
						<React.Fragment key={d}>
							<mesh geometry={G.olho} position={[d * 0.068, 0.012, 0.2]} scale={[1, canta > 0.5 && i % 3 === 0 ? 0.3 : 1, 1]} material={preto} />
							<mesh geometry={G.esfera} position={[d * 0.068, 0.068, 0.198]} rotation={[0, 0, -d * 0.12]} scale={[0.034, 0.009, 0.012]} material={cabelo} />
							<mesh geometry={G.esfera} position={[d * 0.115, -0.045, 0.165]} scale={[0.032, 0.022, 0.02]} material={mat('#e0705a', 0.2)} />
							<mesh geometry={G.esfera} position={[d * 0.185, -0.005, 0.01]} scale={[0.025, 0.045, 0.035]} material={pele} />
						</React.Fragment>
					))}
					<mesh geometry={G.esfera} position={[0, -0.03, 0.215]} scale={[0.027, 0.032, 0.035]} material={mat('#d8866a', 0.12)} />
					<mesh geometry={G.boca} position={[0, -0.11, 0.186]} scale={[0.034 + 0.01 * abre, 0.008 + 0.04 * abre, 0.016]} material={mat('#4a1614', 0.02)} />
					{(bigode ?? i % 3 === 1) && <mesh geometry={G.bigode} position={[0, -0.073, 0.208]} material={cabelo} />}
					{br || (oficial && br) ? (
						<group position={[0, 0.13, 0]} rotation={[-0.1, 0, 0.04]}>
							<mesh geometry={G.faixa} material={oficial ? mat('#b02a24', 0.25) : escuro} /><mesh geometry={G.copa} position={[0, 0.08, 0]} material={casaco} />
							<mesh geometry={G.pala} position={[0, -0.03, 0.07]} rotation={[0.28, 0, 0]} material={mat(oficial ? '#1c1410' : esc2, 0.04, 0.4)} /><mesh geometry={G.esfera} position={[0, 0.02, 0.215]} scale={[0.026, 0.03, 0.012]} material={ouro} />
						</group>
					) : gorro ? (
						<group position={[0, 0.15, -0.005]} rotation={[-0.08, 0, -0.04]}>
							<mesh geometry={G.gorro} material={casaco} /><mesh geometry={G.faixa} position={[0, -0.03, 0]} scale={[1.01, 0.7, 1.01]} material={mat('#c0342c', 0.25)} /><mesh geometry={G.esfera} position={[0, 0.035, 0.205]} scale={[0.02, 0.02, 0.01]} material={ouro} />
						</group>
					) : (
						<group position={[0, 0.075, 0]} rotation={[-0.08, 0, 0]}>
							<mesh geometry={G.casco} material={mat('#26302c', 0.08, 0.35)} /><mesh geometry={G.abaC} material={mat('#1c2420', 0.06, 0.35)} />
							<mesh geometry={G.ponteira} position={[0, 0.215, 0]} material={ouro} /><mesh geometry={G.esfera} position={[0, 0.095, 0.21]} rotation={[-0.4, 0, 0]} scale={[0.07, 0.055, 0.014]} material={ouro} />
						</group>
					)}
				</group>
			</group>
		</group>
	);
};
// quepe e capacete soltos (para o chão)
export const Quepe: React.FC<{pos: V3; rot?: V3; esc?: number}> = ({pos, rot = [0, 0, 0], esc = 1}) => (
	<group position={pos} rotation={rot} scale={esc}><mesh geometry={G.faixa} material={mat('#5c4626', 0.05)} /><mesh geometry={G.copa} position={[0, 0.08, 0]} material={mat('#9a7a42', 0.07)} /><mesh geometry={G.pala} position={[0, -0.03, 0.07]} rotation={[0.28, 0, 0]} material={mat('#5c4626', 0.04, 0.4)} /><mesh geometry={G.esfera} position={[0, 0.02, 0.215]} scale={[0.026, 0.03, 0.012]} material={mat('#e8b850', 0.35, 0.35)} /></group>
);
export const Capacete: React.FC<{pos: V3; rot?: V3; esc?: number}> = ({pos, rot = [0, 0, 0], esc = 1}) => (
	<group position={pos} rotation={rot} scale={esc}><mesh geometry={G.casco} material={mat('#26302c', 0.08, 0.35)} /><mesh geometry={G.abaC} material={mat('#1c2420', 0.06, 0.35)} /><mesh geometry={G.ponteira} position={[0, 0.215, 0]} material={mat('#e8b850', 0.35, 0.35)} /><mesh geometry={G.esfera} position={[0, 0.095, 0.21]} rotation={[-0.4, 0, 0]} scale={[0.07, 0.055, 0.014]} material={mat('#e8b850', 0.35, 0.35)} /></group>
);
export const Fuzil: React.FC<{pos: V3; rot?: V3}> = ({pos, rot = [0, 0, 0]}) => (
	<group position={pos} rotation={rot}>
		<mesh position={[0, 0.3, 0]} material={mat('#6a4224', 0.06, 0.6)}><boxGeometry args={[0.055, 0.62, 0.11]} /></mesh>
		<mesh position={[0, 0.82, 0.01]} material={mat('#6a4224', 0.06, 0.6)}><boxGeometry args={[0.045, 0.6, 0.06]} /></mesh>
		<mesh position={[0, 0.95, -0.02]} material={mat('#46524e', 0.1, 0.3)}><cylinderGeometry args={[0.016, 0.018, 0.95, 10]} /></mesh>
		<mesh position={[0.05, 0.58, 0]} material={mat('#46524e', 0.1, 0.3)}><boxGeometry args={[0.07, 0.03, 0.03]} /></mesh>
	</group>
);

// ---------------------------------------------------------------- velas e árvore
const geoChama = perfil([[0, 0], [0.032, 0.03], [0.036, 0.06], [0.02, 0.12], [0, 0.19]], 12);
const geoVela = new THREE.CylinderGeometry(0.026, 0.03, 0.16, 10).translate(0, 0.08, 0);
export const Vela: React.FC<{pos: V3; s: number; i?: number; k?: number; esc?: number; halo?: number; cor?: string}> = ({pos, s, i = 0, k = 1, esc = 1, halo = 1, cor = '#f4e6cc'}) => {
	const f = 1 + 0.14 * Math.sin(s * 11 + i * 2.1) + 0.08 * Math.sin(s * 23 + i);
	return (
		<group position={pos} scale={esc}>
			<mesh geometry={geoVela} material={mat(cor, 0.2)} />
			{k > 0.01 && <><mesh geometry={geoChama} position={[0, 0.16, 0]} scale={[k, k * f, k]} rotation={[0, 0, Math.sin(s * 5 + i) * 0.1]} material={luzMat('#ffb040', 2.6)} />{halo > 0 && <Brilho pos={[0, 0.25, 0]} tam={0.85 * halo * k * (0.9 + 0.1 * f)} cor={VELA} op={0.55} />}</>}
		</group>
	);
};
const CAM: [number, number, number][] = [[1.0, 0.45, 0.95], [0.84, 0.95, 0.85], [0.66, 1.42, 0.75], [0.48, 1.85, 0.66], [0.3, 2.22, 0.58]]; // raio, y, altura
const geoArv = (() => {
	const l = CAM.map(([r, y, h], c) => {
		const n = 22, g = new THREE.ConeGeometry(r, h, n, 3, false).toNonIndexed(), p = g.attributes.position;
		for (let i = 0; i < p.count; i++) {
			const x = p.getX(i), z = p.getZ(i), q = Math.hypot(x, z) / r, a = Math.atan2(z, x), k = 1 + 0.16 * Math.cos(a * 11 + c) * q;
			p.setXYZ(i, x * k, p.getY(i) - q * q * 0.1 * (1 + 0.6 * Math.cos(a * 11 + c)), z * k);
		}
		return g.rotateY(c * 0.4).translate(0, y + h / 2, 0);
	});
	const g = mergeGeometries(l);
	g.computeVertexNormals();
	return g;
})();
const PONTAS = CAM.flatMap(([r, y], c) => Array.from({length: 7 - c}, (_, i) => { const a = (i / (7 - c)) * Math.PI * 2 + c * 0.5 + 0.35; return [Math.cos(a) * r * 1.0, y - 0.05, Math.sin(a) * r * 1.0] as V3; }));
const geoNeveArv = mergeGeometries(CAM.flatMap(([r, y, h], c) => Array.from({length: 13 - c}, (_, i) => { const a = (i / (13 - c)) * Math.PI * 2 + c, q = 0.62 + rnd(i, c) * 0.25; return new THREE.SphereGeometry(1, 8, 6).scale(0.13 - c * 0.012, 0.04, 0.1).rotateX(0.5).rotateY(-a + Math.PI / 2).translate(Math.cos(a) * r * q, y + h * (1 - q) - 0.02, Math.sin(a) * r * q); })));
export const N_VELAS = PONTAS.length + 1;
export const Arvore: React.FC<{pos: V3; esc?: number; s: number; k?: number; halo?: number; sopro?: number; frente?: boolean}> = ({pos, esc = 1, s, k = 1, halo = 1, frente}) => (
	<group position={pos} scale={esc}>
		<mesh position={[0, 0.25, 0]} material={mat('#4a2e1c')}><cylinderGeometry args={[0.09, 0.12, 0.55, 10]} /></mesh>
		<mesh position={[0, 0.14, 0]} material={mat('#7a5230', 0.06)}><cylinderGeometry args={[0.3, 0.24, 0.3, 8]} /></mesh>
		<mesh geometry={geoArv} material={mat('#1f7a50', 0.09, 0.9, {flatShading: true})} />
		<mesh geometry={geoNeveArv} material={mat('#b8d8d0', 0.06)} />
		{PONTAS.map((p, i) => (!frente || p[2] > -0.35) && <Vela key={i} pos={p} s={s} i={i} k={eo(k * (N_VELAS + 3) - ((i * 7) % N_VELAS))} halo={halo} cor={i % 2 ? '#e0483a' : '#f4e6cc'} />)}
		<Vela pos={[0, 2.72, 0]} s={s} i={50} k={eo(k * (N_VELAS + 3) - N_VELAS + 1)} esc={1.5} halo={halo * 1.3} />
	</group>
);

// ---------------------------------------------------------------- notas de música
const geoNota = (() => {
	const cab = (x: number, y: number) => new THREE.SphereGeometry(1, 16, 10).scale(0.15, 0.105, 0.05).rotateZ(0.35).translate(x, y, 0), h = (x: number, a: number, b: number) => new THREE.BoxGeometry(0.035, b - a, 0.05).translate(x, (a + b) / 2, 0);
	const band = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.13, 0.62], [0.2, 0.5], [0.32, 0.38], [0.29, 0.2]].map(([x, y]) => new THREE.Vector3(x, y, 0))), 14, 0.03, 6);
	return [mergeGeometries([cab(0, 0), h(0.13, 0, 0.64), band]), mergeGeometries([cab(0, 0), h(0.13, 0, 0.6), cab(0.46, 0.08), h(0.59, 0.08, 0.68), new THREE.BoxGeometry(0.5, 0.09, 0.05).rotateZ(0.17).translate(0.36, 0.62, 0)])];
})();
// corrente de notas: sai de "a", faz um arco e chega em "b". k: quanto da corrente já saiu (0..1)
export const Canto: React.FC<{s: number; de: number; a: V3; b: V3; n: number; cor: string; vel?: number; alto?: number; esc?: number; op?: number; abre?: number; sd?: number}> = ({s, de, a, b, n, cor, vel = 0.32, alto = 2.4, esc = 1, op = 1, abre = 1.1, sd = 0}) => (
	<>
		{Array.from({length: n}).map((_, i) => {
			const t0 = (s - de) * vel - i / n;
			if (t0 < 0 || op <= 0.01) return null;
			const t = t0 % 1, e = Math.min(1, t / 0.12, (1 - t) / 0.12), o = (rnd(i, sd) - 0.5) * 2 * abre;
			return <mesh key={i} geometry={geoNota[i % 2]} position={[lerp(a[0], b[0], t) + o * Math.sin(Math.PI * t) + Math.sin(s * 2 + i) * 0.1, lerp(a[1], b[1], t) + Math.sin(Math.PI * t) * alto * (0.75 + rnd(i, sd + 1) * 0.5), lerp(a[2], b[2], t) + (rnd(i, sd + 2) - 0.5) * abre]} rotation={[0, Math.sin(s * 1.6 + i * 2) * 0.35, Math.sin(s * 2.4 + i) * 0.22]} scale={Math.max(0.001, esc * e * op * (0.8 + rnd(i, sd + 3) * 0.5))} material={luzMat(cor, 1.5)} />;
		})}
	</>
);

// ---------------------------------------------------------------- campo nevado (inimigos frente a frente no eixo z)
const suave = (a: number, b: number, x: number) => { const t = L((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const CRAT: [number, number, number][] = [[-5.2, -6.5, 2.4], [6, 5, 2.7], [5.4, -9.5, 2], [-7, 8.6, 2.6], [-12, -1, 3], [13, -3, 3.2], [1.2, -11.8, 1.5], [-1.6, 11.6, 1.6]];
export const Z_TRI = 17.2;
export const alt = (x: number, z: number) => {
	let h = 0.14 * Math.sin(x * 0.6 + z * 0.3) + 0.12 * Math.cos(z * 0.7 - x * 0.35) + 0.05 * Math.sin(x * 2.1) * Math.cos(z * 1.7);
	h *= suave(1, 5, Math.hypot(x, z));
	for (const [a, b, r] of CRAT) { const d = Math.hypot(x - a, z - b) / r; if (d < 1.6) h += -0.75 * Math.exp(-d * d * 3) + 0.24 * Math.exp(-Math.pow((d - 1) / 0.24, 2)); }
	const w = Math.abs(z) + Math.sin(x * 0.28) * 0.12, v = suave(15.9, 16.25, w) * (1 - suave(18.4, 18.9, w));
	h += 0.3 * Math.exp(-Math.pow((w - 15.2) / 0.9, 2));
	return lerp(h, -1.2, v) + Math.max(0, Math.abs(z) - 30) * 0.03;
};
const geoCampo = () => {
	const g = new THREE.PlaneGeometry(110, 130, 230, 420).rotateX(-Math.PI / 2), p = g.attributes.position, c = new Float32Array(p.count * 3), n = g.attributes.normal;
	for (let i = 0; i < p.count; i++) p.setY(i, alt(p.getX(i), p.getZ(i)));
	g.computeVertexNormals();
	const neve = new THREE.Color('#8fb3ac'), lama = new THREE.Color('#35281e'), q = new THREE.Color();
	for (let i = 0; i < p.count; i++) {
		const x = p.getX(i), z = p.getZ(i), m = L(suave(0.93, 0.75, n.getY(i)) + suave(-0.3, -0.8, p.getY(i)) + 0.6 * suave(0.55, 0.9, 0.5 + 0.5 * Math.sin(x * 1.3 + Math.sin(z * 0.9) * 2) * Math.cos(z * 1.1 + x * 0.4)) * suave(2.5, 6, Math.hypot(x, z)));
		q.copy(neve).lerp(lama, m).multiplyScalar(0.9 + rnd(i, 4) * 0.2);
		c.set([q.r, q.g, q.b], i * 3);
	}
	g.setAttribute('color', new THREE.BufferAttribute(c, 3));
	return g;
};
const geoSaco = new THREE.SphereGeometry(1, 14, 10).scale(0.4, 0.15, 0.22);
export const sacos = (l: [number, number, number, number][]) => {
	const m = new THREE.InstancedMesh(geoSaco, mat('#8a7a5a', 0.05, 0.95), l.length);
	l.forEach(([x, y, z, r], i) => { O3.position.set(x, y, z); O3.rotation.set(0, r, (rnd(i, 3) - 0.5) * 0.12); O3.scale.setScalar(0.94 + rnd(i, 5) * 0.14); O3.updateMatrix(); m.setMatrixAt(i, O3.matrix); });
	m.frustumCulled = false;
	return m;
};
// cerca de arame: cavaletes em X e rolos
export const geoRolo = (comp: number, r = 0.42) => {
	const c = new THREE.CatmullRomCurve3(Array.from({length: Math.round(comp * 9)}, (_, i) => { const a = i * 0.75, x = i / 9 - comp / 2; return new THREE.Vector3(x, r + Math.cos(a) * r * (0.85 + rnd(i, 1) * 0.25), Math.sin(a) * r * (0.85 + rnd(i, 2) * 0.25)); }));
	return new THREE.TubeGeometry(c, Math.round(comp * 40), 0.012, 4);
};
export const Arame: React.FC<{pos: V3; comp?: number; rot?: number}> = ({pos, comp = 6, rot = 0}) => {
	const g = useMemo(() => geoRolo(comp), [comp]);
	return (
		<group position={pos} rotation={[0, rot, 0]}>
			<mesh geometry={g} material={mat('#7fa89c', 0.18, 0.4)} />
			{Array.from({length: Math.round(comp / 2) + 1}).map((_, i) => [-1, 1].map((d) => <mesh key={`${i}${d}`} position={[-comp / 2 + i * 2, 0.45, 0]} rotation={[d * 0.62, 0, 0.05 * d]} material={mat('#4a3222')}><cylinderGeometry args={[0.035, 0.045, 1.25, 7]} /></mesh>))}
		</group>
	);
};
const geoToco = (() => {
	const l: THREE.BufferGeometry[] = [new THREE.CylinderGeometry(0.1, 0.26, 4.2, 8, 4).translate(0, 2.1, 0)];
	[[1.9, 0.9, 1.3], [2.6, -0.8, 1.1], [3.2, 0.6, 0.9], [3.8, -0.4, 0.7]].forEach(([y, r, c], i) => l.push(new THREE.CylinderGeometry(0.02, 0.07, c, 6).translate(0, c / 2, 0).rotateZ(r).rotateY(i * 1.4).translate(0, y, 0)));
	return mergeGeometries(l.map((g) => g.toNonIndexed()));
})();
export const Toco: React.FC<{pos: V3; esc?: number; rot?: number}> = ({pos, esc = 1, rot = 0}) => <mesh geometry={geoToco} position={pos} scale={esc} rotation={[0, rot, 0.05]} material={mat('#2a2420', 0.03)} />;

let gCampo: THREE.BufferGeometry | null = null;
export const Campo: React.FC<{velasA?: number; velasB?: number; s: number; arame?: boolean}> = ({velasA = 0, velasB = 0, s, arame = true}) => {
	const g = (gCampo ??= geoCampo());
	const sac = useMemo(() => sacos([-1, 1].flatMap((d) => Array.from({length: 150}, (_, i) => { const f = Math.floor(i / 50), x = (i % 50) * 0.76 - 19 + (f % 2) * 0.38; return [x, alt(x, d * 15.65) + 0.1 + f * 0.24, d * (15.65 + f * 0.05), (rnd(i, d + 2) - 0.5) * 0.25] as [number, number, number, number]; }))), []);
	return (
		<group>
			<mesh geometry={g} material={mat('#ffffff', 0, 0.9, {vertexColors: true})} frustumCulled={false} />
			<primitive object={sac} />
			{arame && [-1, 1].map((d) => [-9, 9].map((x) => <Arame key={`${d}${x}`} pos={[x, alt(x, d * 12.4) - 0.1, d * 12.4]} comp={12} rot={0.05 * d} />))}
			{Array.from({length: 26}).map((_, i) => { const x = (rnd(i, 1) - 0.5) * 80, z = (i % 2 ? 1 : -1) * (24 + rnd(i, 2) * 24); return <Toco key={i} pos={[x, alt(x, z) - 0.1, z]} esc={0.9 + rnd(i, 3) * 1.1} rot={i} />; })}
			{/* fileira de velas nos parapeitos */}
			{([[-1, velasA], [1, velasB]] as [number, number][]).map(([d, k]) => k > 0 && Array.from({length: 21}).map((_, i) => { const x = (i - 10) * 1.25 + 0.4; return <Vela key={`${d}${i}`} pos={[x, alt(x, d * 15.65) + 0.72, d * 15.6]} s={s} i={i} k={eo(k * 14 - Math.abs(i - 10))} esc={1.35} halo={1.3} />; }))}
		</group>
	);
};

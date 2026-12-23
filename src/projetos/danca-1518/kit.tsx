// danca-1518 · kit: gente de 1518 (saia rodada, avental, touca, túnica, gorro) com pose de dança contínua, multidão instanciada,
// casas em enxaimel, catedral de uma torre só, calçamento, vitral, sapato vermelho, carroça, cavalo e instrumentos.
// Paleta: noite cor de vinho, rubi, cobre claro e azul de vitral.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Brilho, L, V3, eo, lerp, rnd} from '../seca-1877/base';
import {RUIDO, useShader} from '../estrela-belem/kit';

export const RUBI = '#ff2f42';
export const COBRE = '#ffa06a';
export const VITRAL = '#59c4ff';
export const LINHO = '#fff0e6';

const cache = new Map<string, THREE.MeshStandardMaterial>();
export const mat = (cor: string, e = 0.05, r = 0.8, extra: THREE.MeshStandardMaterialParameters = {}) => {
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
// geometria pintada por vértice, para juntar peças de cores diferentes numa malha só
export const pint = (g: THREE.BufferGeometry, cor: string) => {
	const q = g.index ? g.toNonIndexed() : g, n = q.attributes.position.count, c = new THREE.Color(cor), a = new Float32Array(n * 3);
	for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
	q.setAttribute('color', new THREE.BufferAttribute(a, 3));
	q.deleteAttribute('uv');
	return q;
};
export const junta = (l: THREE.BufferGeometry[]) => mergeGeometries(l);
export const PINT = new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.8, side: THREE.DoubleSide});
const torno = (ps: [number, number][], n = 24, a0 = 0, a1 = Math.PI * 2) => new THREE.LatheGeometry(ps.map(([x, y]) => new THREE.Vector2(x, y)), n, a0, a1);
const cx = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const el = (a: number, b: number, c: number, n = 14) => new THREE.SphereGeometry(1, n, Math.max(6, Math.round(n * 0.7))).scale(a, b, c);

// ---------------------------------------------------------------- pose
export type Pose = {bd: V3; cd: number; be: V3; ce: number; pd: V3; jd: number; pe: V3; je: number; tor: V3; cab: V3};
// bd/be: ombro direito (+x) e esquerdo; cd/ce: cotovelo; pd/pe: quadril; jd/je: joelho; tor: tronco; cab: cabeça
const A: Pose = {bd: [-0.25, 0, 2.5], cd: 0.55, be: [-0.2, 0, -1.05], ce: -1.15, pd: [0.05, 0, 0.1], jd: 0.05, pe: [-0.95, 0, -0.3], je: 1.25, tor: [0.02, 0.22, -0.16], cab: [-0.22, 0.1, 0.2]};
const espelho = (p: Pose): Pose => ({bd: [p.be[0], 0, -p.be[2]], cd: -p.ce, be: [p.bd[0], 0, -p.bd[2]], ce: -p.cd, pd: [p.pe[0], 0, -p.pe[2]], jd: p.je, pe: [p.pd[0], 0, -p.pd[2]], je: p.jd, tor: [p.tor[0], -p.tor[1], -p.tor[2]], cab: [p.cab[0], -p.cab[1], -p.cab[2]]});
const B = espelho(A);
export const PARADO: Pose = {bd: [0.05, 0, 0.14], cd: 0, be: [0.05, 0, -0.14], ce: 0, pd: [0, 0, 0.03], jd: 0, pe: [0, 0, -0.03], je: 0, tor: [0, 0, 0], cab: [0.05, 0, 0]};
export const CAIDO: Pose = {bd: [-0.55, 0, 0.3], cd: -0.1, be: [-0.75, 0, -0.25], ce: 0.1, pd: [0, 0, 0], jd: 0, pe: [0, 0, 0], je: 0, tor: [0.62, 0.15, 0.1], cab: [0.6, 0.1, 0.15]};
const mistV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const mist = (a: Pose, b: Pose, k: number): Pose => ({bd: mistV(a.bd, b.bd, k), cd: lerp(a.cd, b.cd, k), be: mistV(a.be, b.be, k), ce: lerp(a.ce, b.ce, k), pd: mistV(a.pd, b.pd, k), jd: lerp(a.jd, b.jd, k), pe: mistV(a.pe, b.pe, k), je: lerp(a.je, b.je, k), tor: mistV(a.tor, b.tor, k), cab: mistV(a.cab, b.cab, k)});
export const danca = (ph: number): Pose => mist(A, B, 0.5 + 0.5 * Math.tanh(Math.sin(ph) * 1.7) / 0.935);

// ---------------------------------------------------------------- corpo em peças pintadas
export type Roupa = {m: boolean; a: string; b: string; cab: string; pele: string; chapeu: 'touca' | 'gorro' | 'capuz' | 'boina' | 'barrete'; sapato?: string};
export const ROUPAS: Roupa[] = [
	{m: true, a: '#d8202e', b: '#fff0e0', cab: '#8a3a1a', pele: '#e8b090', chapeu: 'touca'}, // Frau Troffea
	{m: false, a: '#3a78a8', b: '#c86a3a', cab: '#3a2418', pele: '#d89a78', chapeu: 'boina'},
	{m: true, a: '#4a88b8', b: '#f4dcc8', cab: '#4a2a18', pele: '#dca482', chapeu: 'touca'},
	{m: false, a: '#c8783c', b: '#5a3440', cab: '#a8683a', pele: '#e2aa88', chapeu: 'capuz'},
	{m: true, a: '#c88a58', b: '#9a3a44', cab: '#2c1a14', pele: '#cf916e', chapeu: 'barrete'},
	{m: false, a: '#a83844', b: '#4a6a88', cab: '#5a3620', pele: '#dca080', chapeu: 'gorro'},
];
const Q0: V3 = [0.09, 0.9, 0], OMB: V3 = [0.235, 1.36, 0], CAB: V3 = [0, 1.5, 0];
const partes = new Map<string, Record<'saia' | 'tronco' | 'cabeca' | 'braco' | 'ante' | 'coxa' | 'canela', THREE.BufferGeometry>>();
export const corpo = (r: Roupa, f = 1) => {
	const k = JSON.stringify(r) + f, tem = partes.get(k);
	if (tem) return tem;
	const n = (x: number) => Math.max(6, Math.round(x * f));
	// saia/túnica com pregas (origem na cintura)
	const dobra = (g: THREE.BufferGeometry, h: number, v: number) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), q = L(-y / h), a = Math.atan2(z, x), e = 1 + 0.1 * q * Math.cos(a * v); p.setXYZ(i, x * e, y - q * 0.018 * Math.cos(a * v), z * e); } g.computeVertexNormals(); return g; };
	const saia = r.m
		? junta([pint(dobra(torno([[0.16, 0.02], [0.215, -0.06], [0.26, -0.2], [0.33, -0.42], [0.41, -0.64], [0.465, -0.83]], n(54)), 0.85, 9), r.a), pint(dobra(torno([[0.418, -0.655], [0.472, -0.845]], n(54)), 0.85, 9), r.b), pint(dobra(torno([[0.17, 0.02], [0.228, -0.06], [0.275, -0.2], [0.345, -0.42], [0.4, -0.58]], n(18), -0.62, 1.24), 0.85, 9), '#fff2e4')])
		: junta([pint(dobra(torno([[0.18, 0.02], [0.215, -0.05], [0.25, -0.2], [0.29, -0.36]], n(40)), 0.4, 7), r.a), pint(dobra(torno([[0.285, -0.33], [0.3, -0.38]], n(40)), 0.4, 7), r.b), pint(new THREE.TorusGeometry(0.195, 0.026, 6, n(24)).rotateX(Math.PI / 2), '#3a1e14'), pint(cx(0.07, 0.06, 0.03).translate(0, 0, 0.2), '#ffc070'), pint(el(0.07, 0.09, 0.05, n(10)).translate(0.17, -0.12, 0.17), '#5a3020')]);
	const tronco = junta([
		pint(torno([[0.155, 0.98], [0.175, 1.05], [0.215, 1.2], [0.235, 1.3], [0.2, 1.39], [0.1, 1.45], [0, 1.46]], n(24)).scale(1, 1, 0.76), r.a),
		pint(new THREE.TorusGeometry(0.105, 0.035, 6, n(20)).rotateX(Math.PI / 2 + 0.15).translate(0, 1.445, 0.012), r.m ? '#fff2e4' : r.b),
		pint(new THREE.CylinderGeometry(0.06, 0.065, 0.12, n(12)).translate(0, 1.49, 0), r.pele),
		...(r.m ? [0, 1, 2, 3].map((i) => pint(cx(0.1 - i * 0.012, 0.014, 0.02).rotateZ(i % 2 ? 0.3 : -0.3).translate(0, 1.32 - i * 0.07, 0.178 - i * 0.012), '#fff2e4')) : [0, 1, 2].map((i) => pint(el(0.018, 0.018, 0.012, 8).translate(0, 1.32 - i * 0.09, 0.178 - i * 0.012), '#ffc070'))),
	]);
	// cabeça (origem no pescoço)
	const c: THREE.BufferGeometry[] = [
		pint(el(0.15, 0.178, 0.16, n(26)).translate(0, 0.19, 0.01), r.pele),
		pint(el(0.16, 0.17, 0.158, n(22)).translate(0, 0.212, -0.025), r.cab),
		pint(el(0.022, 0.028, 0.03, n(10)).translate(0, 0.17, 0.172), new THREE.Color(r.pele).multiplyScalar(0.88).getStyle()),
	];
	[-1, 1].forEach((d) => c.push(pint(el(0.026, 0.032, 0.012, n(12)).translate(d * 0.056, 0.212, 0.156), '#fffaf4'), pint(el(0.0135, 0.018, 0.009, n(10)).translate(d * 0.054, 0.209, 0.167), '#1a0c10'), pint(cx(0.052, 0.011, 0.014).rotateZ(-d * 0.42).translate(d * 0.058, 0.262, 0.153), r.cab), pint(el(0.026, 0.018, 0.012, n(8)).translate(d * 0.088, 0.152, 0.136), '#e87868'), pint(el(0.02, 0.034, 0.026, n(8)).translate(d * 0.15, 0.19, 0), r.pele)));
	if (r.chapeu === 'touca') c.push(pint(new THREE.SphereGeometry(1, n(26), n(14), 0, Math.PI * 2, 0, Math.PI * 0.56).scale(0.178, 0.17, 0.178).rotateX(-0.62).translate(0, 0.226, -0.022), '#fff2e4'), pint(new THREE.TorusGeometry(0.172, 0.018, 6, n(28), Math.PI * 1.15).rotateZ(-Math.PI * 0.075).scale(1, 1.04, 1).rotateX(-0.3).translate(0, 0.21, 0.055), '#ffffff'), ...[-1, 1].flatMap((d) => [...[0, 1, 2, 3, 4].map((i) => pint(el(0.036 - i * 0.003, 0.045, 0.034 - i * 0.003, n(10)).translate(d * (0.16 + i * 0.012), 0.1 - i * 0.068, 0.02 + (i % 2) * 0.012), r.cab)), pint(new THREE.TorusGeometry(0.026, 0.012, 6, 10).rotateX(Math.PI / 2).translate(d * 0.21, -0.2, 0.025), '#59c4ff')]));
	else if (r.chapeu === 'boina') c.push(pint(el(0.215, 0.06, 0.205, n(24)).rotateZ(0.16).translate(-0.02, 0.35, -0.01), r.b), pint(new THREE.TorusGeometry(0.155, 0.022, 6, n(24)).rotateX(Math.PI / 2 - 0.12).translate(0, 0.302, 0), r.a), pint(el(0.03, 0.17, 0.012, n(10)).rotateZ(0.75).translate(-0.2, 0.44, 0.02), '#fff2e4'));
	else if (r.chapeu === 'capuz') c.push(pint(new THREE.SphereGeometry(1, n(24), n(14), 0, Math.PI * 2, 0, Math.PI * 0.62).scale(0.19, 0.19, 0.19).rotateX(-0.7).translate(0, 0.215, -0.02), r.b), pint(new THREE.ConeGeometry(0.075, 0.26, n(12)).rotateX(-2.1).translate(0, 0.27, -0.27), r.b), pint(torno([[0.24, -0.1], [0.19, -0.02], [0.12, 0.05]], n(20)), r.b));
	else if (r.chapeu === 'gorro') c.push(pint(new THREE.SphereGeometry(1, n(24), n(10), 0, Math.PI * 2, 0, Math.PI / 2).scale(0.172, 0.16, 0.172).rotateX(-0.16).translate(0, 0.262, -0.012), r.b), pint(new THREE.TorusGeometry(0.168, 0.026, 6, n(24)).rotateX(Math.PI / 2 - 0.16).translate(0, 0.268, -0.01), r.a));
	else c.push(pint(torno([[0.21, 0], [0.19, 0.04], [0.165, 0.08], [0.15, 0.15], [0.08, 0.2], [0, 0.21]], n(22)).rotateX(-0.2).translate(0, 0.24, -0.03), r.b), pint(el(0.09, 0.09, 0.08, n(12)).translate(0, 0.14, -0.17), r.cab));
	const manga = r.m ? '#fff2e4' : r.a;
	const braco = junta([pint(new THREE.CapsuleGeometry(r.m ? 0.072 : 0.066, 0.17, 4, n(12)).translate(0, -0.12, 0), manga), pint(el(0.085, 0.08, 0.082, n(12)).translate(0, -0.02, 0), r.a)]);
	const ante = junta([pint(new THREE.CapsuleGeometry(0.05, 0.17, 4, n(12)).translate(0, -0.12, 0), r.m ? r.pele : r.b), pint(new THREE.CylinderGeometry(0.068, 0.06, 0.05, n(12)).translate(0, -0.04, 0), manga), pint(el(0.042, 0.062, 0.03, n(10)).translate(0, -0.275, 0), r.pele), ...[-1, 0, 1].map((d) => pint(new THREE.CapsuleGeometry(0.012, 0.05, 3, 6).rotateZ(d * 0.35).translate(d * 0.024, -0.345, 0), r.pele)), pint(new THREE.CapsuleGeometry(0.013, 0.04, 3, 6).rotateZ(0.9).translate(0.05, -0.29, 0.01), r.pele)]);
	const meia = r.m ? '#e8c8b0' : r.b;
	const coxa = pint(new THREE.CapsuleGeometry(0.078, 0.3, 4, n(12)).translate(0, -0.2, 0), meia);
	const canela = junta([pint(new THREE.CapsuleGeometry(0.056, 0.28, 4, n(12)).translate(0, -0.2, 0), meia), pint(el(0.062, 0.05, 0.125, n(14)).translate(0, -0.42, 0.045), r.sapato ?? '#3a1e16'), pint(new THREE.ConeGeometry(0.03, 0.09, n(8)).rotateX(Math.PI / 2 - 0.15).translate(0, -0.435, 0.19), r.sapato ?? '#3a1e16'), pint(new THREE.CylinderGeometry(0.062, 0.066, 0.07, n(12)).translate(0, -0.37, 0), r.sapato ?? '#3a1e16')]);
	const o = {saia, tronco, cabeca: junta(c), braco, ante, coxa, canela};
	partes.set(k, o);
	return o;
};

export const Pessoa: React.FC<{pos: V3; rot?: number; esc?: number; r: Roupa; p: Pose; roda?: number; pulo?: number; cai?: number; boca?: number; naD?: React.ReactNode; naE?: React.ReactNode; frente?: React.ReactNode}> = ({pos, rot = 0, esc = 1, r, p, roda = 0, pulo = 0, cai = 0, boca = 0.5, naD, naE, frente}) => {
	const g = corpo(r), kp = r.m ? 0.45 : 1, ds = 0.6 * cai;
	const perna = (d: number, q: V3, j: number) => (
		<group position={[d * Q0[0], Q0[1], 0]} rotation={[q[0] * kp, 0, q[2] * (r.m ? 0.6 : 1)]}>
			<mesh geometry={g.coxa} material={PINT} />
			<group position={[0, -0.42, 0]} rotation={[j * kp, 0, 0]}><mesh geometry={g.canela} material={PINT} /></group>
		</group>
	);
	const braco = (d: number, q: V3, c: number, item?: React.ReactNode) => (
		<group position={[d * OMB[0], OMB[1], 0]} rotation={q}>
			<mesh geometry={g.braco} material={PINT} />
			<group position={[0, -0.27, 0]} rotation={[0, 0, c]}><mesh geometry={g.ante} material={PINT} />{item}</group>
		</group>
	);
	return (
		<group position={[pos[0], pos[1] + pulo, pos[2]]} rotation={[0, rot, 0]} scale={esc}>
			{cai < 0.35 && <>{perna(1, p.pd, p.jd)}{perna(-1, p.pe, p.je)}</>}
			<group position={[0, -ds, 0]}>
				<mesh geometry={g.saia} material={PINT} position={[0, 1.0, 0]} rotation={[0, p.tor[1] * 0.6, p.tor[2] * 0.35]} scale={[1 + roda * 0.42 + cai * 0.45, 1 - roda * 0.1 - cai * 0.52, 1 + roda * 0.42 + cai * 0.45]} />
				<group position={[0, 1, 0]} rotation={p.tor}>
					<group position={[0, -1, 0]}>
						<mesh geometry={g.tronco} material={PINT} />
						{braco(1, p.bd, p.cd, naD)}{braco(-1, p.be, p.ce, naE)}{frente}
						<group position={CAB} rotation={p.cab}>
							<mesh geometry={g.cabeca} material={PINT} />
							<mesh position={[0, 0.105, 0.145]} scale={[0.03, 0.008 + 0.026 * boca, 0.014]} material={luzMat('#4a0c14')}><sphereGeometry args={[1, 14, 10]} /></mesh>
						</group>
					</group>
				</group>
			</group>
		</group>
	);
};
// quem dança: a pose vem do tempo. d = quanto dança (0 parado, 1 total); cai = desaba sentada na própria saia
export const Dancarino: React.FC<{pos: V3; rot?: number; esc?: number; r: Roupa; s: number; i?: number; d?: number; cai?: number; vel?: number; roda?: number; boca?: number; naD?: React.ReactNode}> = ({pos, rot = 0, esc = 1, r, s, i = 0, d = 1, cai = 0, vel = 5.9, roda = 0, boca = 0.6, naD}) => {
	const ph = s * vel + i * 2.1;
	const p = mist(mist(PARADO, danca(ph), d), CAIDO, cai);
	return <Pessoa pos={pos} rot={rot} esc={esc} r={r} p={p} roda={(0.25 + 0.2 * Math.sin(ph * 2) + roda) * d * (1 - cai)} pulo={Math.abs(Math.cos(ph)) * 0.1 * d * (1 - cai)} cai={cai} boca={boca * (1 - cai)} naD={naD} />;
};

// ---------------------------------------------------------------- multidão: pose A e pose B na mesma malha, mistura por pessoa
const montaPose = (r: Roupa, p: Pose, f: number) => {
	const g = corpo(r, f), kp = r.m ? 0.45 : 1, M = (pos: V3, rot: V3) => new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(1, 1, 1));
	const l: THREE.BufferGeometry[] = [], T = M([0, 1, 0], p.tor).multiply(M([0, -1, 0], [0, 0, 0]));
	const poe = (b: THREE.BufferGeometry, ...m: THREE.Matrix4[]) => l.push(b.clone().applyMatrix4(m.reduce((a, q) => a.clone().multiply(q), new THREE.Matrix4())));
	poe(g.saia, M([0, 1, 0], [0, p.tor[1] * 0.6, p.tor[2] * 0.35]));
	poe(g.tronco, T); poe(g.cabeca, T, M(CAB, p.cab));
	([[1, p.bd, p.cd], [-1, p.be, p.ce]] as [number, V3, number][]).forEach(([d, q, c]) => { const o = M([d * OMB[0], OMB[1], 0], q); poe(g.braco, T, o); poe(g.ante, T, o, M([0, -0.27, 0], [0, 0, c])); });
	([[1, p.pd, p.jd], [-1, p.pe, p.je]] as [number, V3, number][]).forEach(([d, q, j]) => { const o = M([d * Q0[0], Q0[1], 0], [q[0] * kp, 0, q[2] * (r.m ? 0.6 : 1)]); poe(g.coxa, o); poe(g.canela, o, M([0, -0.42, 0], [j * kp, 0, 0])); });
	return junta(l);
};
const matMult = (() => {
	const m = new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.85, side: THREE.DoubleSide});
	m.onBeforeCompile = (sh) => {
		sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aA; attribute vec3 aB; attribute vec2 aK;').replace('#include <begin_vertex>', 'vec3 transformed = mix(position, mix(aA, aB, aK.x), aK.y);');
	};
	return m;
})();
const geoMult = new Map<string, THREE.BufferGeometry>();
export type Lugar = {p: V3; rot: number; esc?: number};
const O3 = new THREE.Object3D();
// k(i): 0..1 quanto a pessoa já entrou; d(i): quanto dança
export const Multidao: React.FC<{lugares: Lugar[]; s: number; k?: (i: number) => number; d?: (i: number) => number; f?: number; roupas?: Roupa[]; vel?: number; gira?: boolean}> = ({lugares, s, k = () => 1, d = () => 1, f = 0.45, roupas = ROUPAS, vel = 5.9, gira = true}) => {
	const ms = useMemo(() => roupas.map((r, t) => {
		const ch = JSON.stringify(r) + f;
		let b = geoMult.get(ch);
		if (!b) { b = montaPose(r, PARADO, f); b.setAttribute('aA', montaPose(r, A, f).attributes.position); b.setAttribute('aB', montaPose(r, B, f).attributes.position); geoMult.set(ch, b); }
		const ids = lugares.map((_, i) => i).filter((i) => i % roupas.length === t), g = new THREE.BufferGeometry();
		Object.entries(b.attributes).forEach(([n, a]) => g.setAttribute(n, a));
		g.setAttribute('aK', new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, ids.length) * 2), 2));
		const m = new THREE.InstancedMesh(g, matMult, Math.max(1, ids.length));
		m.count = ids.length;
		m.frustumCulled = false;
		return {m, ids};
	}), [lugares, roupas, f]);
	ms.forEach(({m, ids}) => {
		const ak = m.geometry.attributes.aK as THREE.InstancedBufferAttribute;
		ids.forEach((i, j) => {
			const l = lugares[i], q = k(i), dd = d(i), ph = s * vel * (0.92 + rnd(i, 3) * 0.16) + rnd(i, 4) * 6.3, e = (l.esc ?? 1) * (0.94 + rnd(i, 5) * 0.14);
			O3.position.set(l.p[0], l.p[1] + Math.abs(Math.cos(ph)) * 0.1 * dd, l.p[2]);
			O3.rotation.set(0, l.rot + (gira ? Math.sin(s * 1.3 + i * 1.9) * 0.9 * dd : 0), 0);
			O3.scale.set(Math.max(0.001, e * Math.min(1, q * 1.4)), Math.max(0.001, e * q), Math.max(0.001, e * Math.min(1, q * 1.4)));
			O3.updateMatrix();
			m.setMatrixAt(j, O3.matrix);
			ak.setXY(j, 0.5 + 0.5 * Math.tanh(Math.sin(ph) * 1.7) / 0.935, dd);
		});
		m.instanceMatrix.needsUpdate = true;
		ak.needsUpdate = true;
	});
	return <>{ms.map(({m}, i) => <primitive key={i} object={m} />)}</>;
};

// ---------------------------------------------------------------- fita de luz que segue o giro
export const Fita: React.FC<{s: number; pos: V3; r?: number; y?: number; cor: string; vel?: number; fase?: number; larg?: number; op?: number; comp?: number}> = ({s, pos, r = 0.9, y = 1.2, cor, vel = 3.4, fase = 0, larg = 0.11, op = 1, comp = 1.5}) => {
	const N = 90;
	const g = useMemo(() => {
		const q = new THREE.BufferGeometry(), id: number[] = [];
		q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3));
		q.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 6), 3));
		for (let i = 0; i < N - 1; i++) id.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
		q.setIndex(id);
		return q;
	}, []);
	const P = g.attributes.position as THREE.BufferAttribute, C = g.attributes.color as THREE.BufferAttribute, c = new THREE.Color(cor);
	for (let i = 0; i < N; i++) {
		const u = i / (N - 1), t = s - u * comp, a = t * vel + fase, R = r * (0.92 + 0.16 * Math.sin(t * 2.3 + fase)), h = y + Math.sin(t * 2.1 + fase) * 0.42, w = larg * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.04)) * (1 - u * 0.6), b = Math.pow(1 - u, 1.3) * op * 1.7;
		P.setXYZ(i * 2, Math.cos(a) * R, h + w, Math.sin(a) * R); P.setXYZ(i * 2 + 1, Math.cos(a) * R, h - w, Math.sin(a) * R);
		C.setXYZ(i * 2, c.r * b, c.g * b, c.b * b); C.setXYZ(i * 2 + 1, c.r * b, c.g * b, c.b * b);
	}
	P.needsUpdate = C.needsUpdate = true;
	const m = useMemo(() => new THREE.MeshBasicMaterial({vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false}), []);
	return op <= 0.01 ? null : <mesh geometry={g} material={m} position={pos} frustumCulled={false} />;
};

// ---------------------------------------------------------------- calçamento (pedra a pedra) e casas em enxaimel
let texPedra: [THREE.DataTexture, THREE.DataTexture] | null = null;
const pedras = () => {
	if (texPedra) return texPedra;
	const N = 512, K = 9, cor = new Uint8Array(N * N * 4), rel = new Uint8Array(N * N * 4), m = (v: number) => ((v % K) + K) % K;
	for (let y = 0; y < N; y++)
		for (let x = 0; x < N; x++) {
			const u = (x / N) * K, v = (y / N) * K, iu = Math.floor(u), iv = Math.floor(v);
			let d1 = 9, d2 = 9, id = 0;
			for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
				const cu = m(iu + a), cv = m(iv + b), n = cu * 31 + cv * 17, d = Math.hypot(iu + a + 0.5 + (rnd(n, 1) - 0.5) * 0.55 - u, (iv + b + 0.5 + (rnd(n, 2) - 0.5) * 0.55 - v) * 1.15);
				if (d < d1) { d2 = d1; d1 = d; id = n; } else if (d < d2) d2 = d;
			}
			const e = L((d2 - d1) / 0.28), h = Math.sqrt(e) * (1 - d1 * 0.35), t = (0.62 + rnd(id, 5) * 0.5) * (0.16 + 0.84 * L(e * 1.6)), i4 = (y * N + x) * 4;
			cor.set([Math.min(255, 168 * t), Math.min(255, 126 * t), Math.min(255, 128 * t), 255], i4);
			rel.set([h * 255, h * 255, h * 255, 255], i4);
		}
	const faz = (d: Uint8Array, srgb: boolean) => { const t = new THREE.DataTexture(d as never, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
	return (texPedra = [faz(cor, true), faz(rel, false)]);
};
export const Calcada: React.FC<{raio: number; pos?: V3; passo?: number; escuro?: string}> = ({raio, pos = [0, 0, 0], passo = 2.6, escuro = '#ffffff'}) => {
	const [g, m] = useMemo(() => {
		const q = new THREE.CircleGeometry(raio, 72).rotateX(-Math.PI / 2), p = q.attributes.position, u = q.attributes.uv, [a, b] = pedras();
		for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / passo, p.getZ(i) / passo);
		return [q, new THREE.MeshStandardMaterial({map: a, bumpMap: b, bumpScale: 3, roughness: 0.62, color: escuro})] as const;
	}, [raio, passo, escuro]);
	return <mesh geometry={g} material={m} position={pos} />;
};
const REBOCO = ['#b88a74', '#a87068', '#c09a80', '#98686a', '#b07a5c', '#8a6a74'], TELHA = ['#a03c40', '#b04c40', '#8c3444'];
export type Casa = {x: number; z: number; rot: number; w: number; h: number; d: number; sd: number; y?: number};
export const geoCasas = (l: Casa[], fino = true) => {
	const S: THREE.BufferGeometry[] = [], J: THREE.BufferGeometry[] = [];
	l.forEach((c) => {
		const M = new THREE.Matrix4().makeRotationY(c.rot).setPosition(c.x, c.y ?? 0, c.z), s: THREE.BufferGeometry[] = [], j: THREE.BufferGeometry[] = [];
		const {w, h, d, sd} = c, n = Math.max(2, Math.round(h / 1.7)), fh = h / n, viga = '#2e1418', reb = REBOCO[Math.floor(rnd(sd, 1) * 6)], e = 0.09;
		let W = w, D = d;
		for (let f = 0; f < n; f++) {
			W = w + f * 0.16; D = d + f * 0.16;
			const y = f * fh, zf = D / 2;
			s.push(pint(cx(W, fh, D).translate(0, y + fh / 2, 0), f === 0 ? '#7a5a5c' : reb));
			s.push(pint(cx(W + 0.1, 0.15, D + 0.1).translate(0, y + fh, 0), viga));
			if (f > 0) {
				const nv = Math.max(3, Math.round(W / 0.8));
				for (let i = 0; i <= nv; i++) s.push(pint(cx(0.1, fh, e).translate(-W / 2 + 0.05 + (i / nv) * (W - 0.1), y + fh / 2, zf + 0.02), viga));
				if (fino) [-1, 1].forEach((k) => s.push(pint(cx(0.09, fh * 1.02, e).rotateZ(k * 0.45).translate(k * (W / 2 - W / nv / 2), y + fh / 2, zf + 0.015), viga)));
				if (fino) [-1, 1].forEach((k) => { for (let i = 0; i <= 2; i++) s.push(pint(cx(e, fh, 0.1).translate(k * (W / 2 + 0.01), y + fh / 2, -D / 2 + (i / 2) * D), viga)); s.push(pint(cx(e, fh * 1.15, 0.09).rotateX(k * 0.7).translate(k * (W / 2 + 0.01), y + fh / 2, D / 4), viga)); });
				s.push(pint(cx(W, 0.08, e).translate(0, y + fh * 0.32, zf + 0.02), viga));
				for (let i = 1; i < nv - 1; i += nv > 4 ? 1 : 1) {
					if (rnd(sd + i, f + 7) < 0.35) continue;
					const x = -W / 2 + ((i + 0.5) / nv) * W, ww = (W / nv) * 0.66, wh = fh * 0.46, cor = rnd(sd + i, f + 8) < 0.72 ? '#ffb070' : '#ff7a58';
					j.push(pint(cx(ww, wh, 0.03).translate(x, y + fh * 0.62, zf + 0.01), cor));
					if (fino) s.push(pint(cx(0.03, wh, 0.05).translate(x, y + fh * 0.62, zf + 0.03), viga), pint(cx(ww, 0.03, 0.05).translate(x, y + fh * 0.62, zf + 0.03), viga), pint(cx(ww + 0.1, 0.05, 0.1).translate(x, y + fh * 0.38, zf + 0.05), viga));
				}
			} else {
				s.push(pint(cx(0.72, 1.25, 0.08).translate(W * 0.18, 0.62, zf + 0.02), '#4a2420'), pint(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 18, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).rotateZ(-Math.PI).translate(W * 0.18, 1.25, zf + 0.02), '#4a2420'));
				j.push(pint(cx(0.5, 0.5, 0.04).translate(-W * 0.24, fh * 0.6, zf + 0.02), '#ff9a5c'));
			}
		}
		// telhado íngreme com a empena para a frente
		const rh = W * (0.85 + rnd(sd, 3) * 0.35), t = new THREE.Shape();
		t.moveTo(-W / 2, 0); t.lineTo(W / 2, 0); t.lineTo(0, rh);
		s.push(pint(new THREE.ExtrudeGeometry(t, {depth: D, bevelEnabled: false}).translate(0, h, -D / 2), reb));
		const an = Math.atan2(rh, W / 2), co = Math.hypot(rh, W / 2) + 0.35;
		[-1, 1].forEach((k) => {
			s.push(pint(cx(co, 0.12, D + 0.5).translate(-co / 2 + 0.03, 0.03, 0).rotateZ(k > 0 ? -an + Math.PI : an).scale(1, 1, 1).translate(0, h + rh + 0.05, 0), TELHA[Math.floor(rnd(sd, 4) * 3)]));
			s.push(pint(cx(co, 0.12, 0.1).translate(-co / 2, -0.06, 0).rotateZ(k > 0 ? -an + Math.PI : an).translate(0, h + rh, D / 2 + 0.2), viga));
		});
		s.push(pint(cx(0.09, rh * 0.9, e).translate(0, h + rh * 0.45, D / 2 + 0.02), viga), pint(cx(W * 0.52, 0.08, e).translate(0, h + rh * 0.46, D / 2 + 0.02), viga));
		j.push(pint(cx(W * 0.16, rh * 0.2, 0.03).translate(W * 0.1, h + rh * 0.24, D / 2 + 0.02), '#ffb070'));
		s.push(pint(cx(0.4, 1.3, 0.4).translate(-W * 0.25, h + rh * 0.75, -D * 0.2), '#5a3438'));
		S.push(junta(s).applyMatrix4(M)); J.push(junta(j).applyMatrix4(M));
	});
	return [junta(S), junta(J)] as const;
};
const JANELA = new THREE.MeshBasicMaterial({vertexColors: true, toneMapped: false});
export const Casas: React.FC<{l: Casa[]; fino?: boolean}> = ({l, fino = true}) => {
	const [a, b] = useMemo(() => geoCasas(l, fino), [l, fino]);
	return <><mesh geometry={a} material={PINT} /><mesh geometry={b} material={JANELA} /></>;
};

// ---------------------------------------------------------------- vitral
const VIT = `${RUIDO} uniform float uT; uniform float uF; uniform float uP; varying vec3 vP;
vec3 pal(float h){ return h<.34?vec3(1.,.09,.13):h<.6?vec3(.1,.42,1.):h<.8?vec3(1.,.62,.2):h<.9?vec3(.2,.85,.95):vec3(.95,.35,.5); }
void main(){ vec3 c; float l;
 if(uP>.5){ float r=length(vP.xy), a=atan(vP.y,vP.x)/6.28318+.5; float n=r<.18?1.:r<.42?8.:r<.7?16.:24.; float r0=r<.18?0.:r<.42?.18:r<.7?.42:.7, r1=r<.18?.18:r<.42?.42:r<.7?.7:1.;
  float u=fract(a*n), v=(r-r0)/(r1-r0); float k=floor(a*n); c=pal(h31(vec3(mod(k,2.)*3.+floor(r0*20.),2.,floor(r0*31.)))); float du=min(u,1.-u)*6.28318*r/n, dv=min(v,1.-v)*(r1-r0);
  l=n<2.?dv*2.:min(du,dv); float pet=length(vec2((u-.5)*1.5,v-.5)); c=mix(c,vec3(1.,.72,.4),smoothstep(.2,.17,pet)*step(1.5,n)); l=min(l,abs(pet-.19)*.3+step(n,1.5));
 } else { vec2 p=vP.xy*vec2(3.4,2.6); vec2 i=floor(p); float d1=9.,d2=9.,h=0.; for(int x=-1;x<2;x++) for(int y=-1;y<2;y++){ vec2 g=i+vec2(x,y); vec2 o=g+.5+.42*(vec2(h31(vec3(g,1.)),h31(vec3(g,5.)))*2.-1.); float d=distance(p,o); if(d<d1){d2=d1;d1=d;h=h31(vec3(g,9.));}else if(d<d2)d2=d; } c=pal(h); l=(d2-d1)*.12; }
 float ch=smoothstep(.006,.016,l); c*=(.62+.6*fbm(vP*5.+uT*.05))*uF; gl_FragColor=vec4(mix(vec3(.02,.006,.012),c,ch),1.); }`;
export const ogiva = (w: number, h: number) => { const s = new THREE.Shape(), r = w * 1.1; s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - r); s.quadraticCurveTo(w / 2, h - r * 0.35, 0, h); s.quadraticCurveTo(-w / 2, h - r * 0.35, -w / 2, h - r); s.closePath(); return s; };
export const Rosacea: React.FC<{pos: V3; r: number; s: number; f?: number; rot?: V3; gira?: number}> = ({pos, r, s, f = 1.2, rot = [0, 0, 0], gira = 0}) => {
	const m = useShader(VIT, {uT: s, uF: f, uP: 1});
	return <group position={pos} rotation={rot} scale={r}><mesh material={m} rotation={[0, 0, gira]}><circleGeometry args={[1, 80]} /></mesh><mesh position={[0, 0, 0]} material={mat('#5a3038', 0.12)}><torusGeometry args={[1.04, 0.07, 10, 80]} /></mesh></group>;
};
export const Lanceta: React.FC<{pos: V3; w: number; h: number; s: number; f?: number; rot?: V3}> = ({pos, w, h, s, f = 1.1, rot = [0, 0, 0]}) => {
	const m = useShader(VIT, {uT: s, uF: f, uP: 0});
	const [g, b] = useMemo(() => [new THREE.ShapeGeometry(ogiva(w, h), 14), new THREE.ShapeGeometry(ogiva(w * 1.16, h + w * 0.12), 14)], [w, h]);
	return <group position={pos} rotation={rot}><mesh geometry={b} position={[0, -w * 0.05, -0.02]} material={mat('#5a3038', 0.12)} /><mesh geometry={g} material={m} /></group>;
};

// ---------------------------------------------------------------- catedral de uma torre só
const geoCat = (() => {
	const P = '#a8605c', E = '#7c4044', l: THREE.BufferGeometry[] = [pint(cx(6, 7.6, 3).translate(0, 3.8, 0), P), pint(cx(4.4, 6.2, 9).translate(0, 3.1, -5.6), E)];
	const t = new THREE.Shape(); t.moveTo(-2.5, 0); t.lineTo(2.5, 0); t.lineTo(0, 3);
	l.push(pint(new THREE.ExtrudeGeometry(t, {depth: 9.2, bevelEnabled: false}).translate(0, 6.2, -10.2), '#5a1c2a'));
	[-3, -1, 1, 3].forEach((x) => l.push(pint(cx(0.42, 8, 0.5).translate(x, 4, 1.6), P), pint(new THREE.ConeGeometry(0.3, 1, 4).rotateY(Math.PI / 4).translate(x, 8.5, 1.6), P)));
	[2.7, 5.4, 7.6].forEach((y) => l.push(pint(cx(6.3, 0.18, 3.3).translate(0, y, 0), E)));
	for (let i = 0; i < 17; i++) l.push(pint(cx(0.07, 1.9, 0.1).translate(-2.7 + i * 0.3375, 6.5, 1.56), E));
	// torre norte e agulha rendada
	l.push(pint(new THREE.CylinderGeometry(1.15, 1.25, 4.2, 8).rotateY(Math.PI / 8).translate(-1.75, 9.7, 0), P));
	[0, 1, 2, 3].forEach((i) => { const a = Math.PI / 4 + (i * Math.PI) / 2; l.push(pint(new THREE.CylinderGeometry(0.26, 0.26, 4.4, 6).translate(-1.75 + Math.cos(a) * 1.45, 9.8, Math.sin(a) * 1.45), P), pint(new THREE.ConeGeometry(0.28, 0.9, 6).translate(-1.75 + Math.cos(a) * 1.45, 12.4, Math.sin(a) * 1.45), E)); });
	for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; l.push(pint(new THREE.CylinderGeometry(0.05, 0.11, 5.6, 5).rotateX(0).translate(0, 2.8, 0).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-Math.sin(a) * 0.19, 0, Math.cos(a) * 0.19))).translate(-1.75 + Math.cos(a) * 1.08, 11.8, Math.sin(a) * 1.08), P)); }
	[0, 1, 2, 3, 4, 5].forEach((i) => l.push(pint(new THREE.TorusGeometry(1.0 - i * 0.165, 0.07, 5, 8).rotateX(Math.PI / 2).rotateY(Math.PI / 8).translate(-1.75, 12.3 + i * 0.88, 0), E)));
	l.push(pint(cx(0.09, 0.9, 0.09).translate(-1.75, 17.7, 0), '#ffc070'), pint(cx(0.45, 0.09, 0.09).translate(-1.75, 17.85, 0), '#ffc070'));
	// portais
	[-2, 0, 2].forEach((x) => l.push(pint(new THREE.ExtrudeGeometry(ogiva(1.35, x ? 2.1 : 2.6), {depth: 0.2, bevelEnabled: false}).translate(x, 0, 1.5), P), pint(new THREE.ExtrudeGeometry(ogiva(0.85, x ? 1.6 : 2.1), {depth: 0.05, bevelEnabled: false}).translate(x, 0, 1.72), '#2a1014')));
	return junta(l);
})();
export const Catedral: React.FC<{pos: V3; esc?: number; rot?: number; s: number}> = ({pos, esc = 1, rot = 0, s}) => (
	<group position={pos} rotation={[0, rot, 0]} scale={esc}>
		<mesh geometry={geoCat} material={PINT} /><Rosacea pos={[0, 4.05, 1.62]} r={0.95} s={s} f={1.5} />
		{[-2, 2].map((x) => <Lanceta key={x} pos={[x, 3, 1.56]} w={0.6} h={2.1} s={s} f={1.3} />)}
		{[0, 1].map((i) => <mesh key={i} position={[-1.75, 9.8, 1.17]} material={luzMat('#ff9a5c', 1.2)}><boxGeometry args={[0.35, 2.4, 0.04]} /></mesh>)}
	</group>
);

// ---------------------------------------------------------------- lua, tocha, notas, xis
export const Lua: React.FC<{pos: V3; r: number; cor?: string}> = ({pos, r, cor = '#ff9a80'}) => {
	const m = useShader(`${RUIDO} uniform vec3 uC; varying vec3 vP; varying vec3 vN; void main(){ vec3 p=normalize(vP); float n=fbm(p*2.6+3.), c=smoothstep(.5,.62,fbm(p*5.+9.)); vec3 k=uC*(.62+.55*n)*(1.-.32*c); gl_FragColor=vec4(k,1.); }`, {uC: cor}, {fog: false});
	return <group position={pos}><mesh material={m}><sphereGeometry args={[r, 48, 32]} /></mesh><Brilho pos={[0, 0, -r]} tam={r * 5} cor={cor} op={0.5} /></group>;
};
const geoFogo = torno([[0, 0], [0.09, 0.05], [0.12, 0.13], [0.08, 0.28], [0.03, 0.42], [0, 0.5]], 12);
export const Tocha: React.FC<{pos: V3; s: number; i?: number; alt?: number; cor?: string; k?: number}> = ({pos, s, i = 0, alt = 2, cor = '#ff9040', k = 1}) => {
	const f = 1 + 0.16 * Math.sin(s * 12 + i * 2) + 0.08 * Math.sin(s * 27 + i);
	return (
		<group position={pos}>
			<mesh position={[0, alt / 2, 0]} material={mat('#5a3020', 0.08)}><cylinderGeometry args={[0.04, 0.055, alt, 8]} /></mesh>
			<mesh position={[0, alt + 0.02, 0]} material={mat('#3a2024', 0.1, 0.4)}><cylinderGeometry args={[0.13, 0.07, 0.2, 10]} /></mesh>
			{k > 0.02 && <><mesh geometry={geoFogo} position={[0, alt + 0.08, 0]} scale={[k, k * f, k]} rotation={[0, 0, Math.sin(s * 6 + i) * 0.12]} material={luzMat(cor, 2)} /><Brilho pos={[0, alt + 0.3, 0]} tam={2.6 * k * (0.92 + 0.08 * f)} cor={cor} op={0.5} /></>}
		</group>
	);
};
const geoNota = (() => {
	const cab = (x: number, y: number) => el(0.15, 0.105, 0.05, 16).rotateZ(0.35).translate(x, y, 0), h = (x: number, a: number, b: number) => cx(0.035, b - a, 0.05).translate(x, (a + b) / 2, 0);
	return [mergeGeometries([cab(0, 0), h(0.13, 0, 0.64), cx(0.05, 0.3, 0.05).rotateZ(0.6).translate(0.2, 0.52, 0)]), mergeGeometries([cab(0, 0), h(0.13, 0, 0.6), cab(0.46, 0.08), h(0.59, 0.08, 0.68), cx(0.5, 0.09, 0.05).rotateZ(0.17).translate(0.36, 0.62, 0)])];
})();
export const Nota: React.FC<{pos: V3; esc: number; rot?: V3; cor: string; i?: number; f?: number}> = ({pos, esc, rot = [0, 0, 0], cor, i = 0, f = 1.3}) => <mesh geometry={geoNota[i % 2]} position={pos} rotation={rot} scale={Math.max(0.001, esc)} material={luzMat(cor, f)} />;
export const Xis: React.FC<{pos: V3; tam: number; k: number; cor?: string}> = ({pos, tam, k, cor = '#ff1c2c'}) => k <= 0 ? null : <group position={pos} scale={lerp(1.9, 1, eo(k)) * tam}>{[-1, 1].map((d, i) => <mesh key={d} rotation={[0, 0, d * 0.78]} scale={[1, Math.max(0.001, eo(k * 2 - i)), 1]} material={luzMat(cor, 1.25)}><boxGeometry args={[0.16, 2.3, 0.1]} /></mesh>)}</group>;

// ---------------------------------------------------------------- instrumentos
const geoViela = (() => {
	const s = new THREE.Shape(); s.moveTo(0, -0.24); s.bezierCurveTo(0.17, -0.24, 0.16, -0.05, 0.085, 0); s.bezierCurveTo(0.14, 0.05, 0.13, 0.2, 0, 0.2); s.bezierCurveTo(-0.13, 0.2, -0.14, 0.05, -0.085, 0); s.bezierCurveTo(-0.16, -0.05, -0.17, -0.24, 0, -0.24);
	return junta([pint(new THREE.ExtrudeGeometry(s, {depth: 0.05, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2}), '#b8542c'), pint(cx(0.045, 0.34, 0.04).translate(0, 0.34, 0.05), '#3a1a14'), pint(el(0.035, 0.05, 0.03, 10).translate(0, 0.53, 0.05), '#b8542c'), ...[-1, 0, 1].map((d) => pint(cx(0.005, 0.62, 0.006).translate(d * 0.013, 0.17, 0.085), '#fff0d0')), pint(cx(0.09, 0.02, 0.03).translate(0, -0.1, 0.075), '#3a1a14')]);
})();
export const Viela: React.FC<{pos: V3; rot?: V3; esc?: number}> = ({pos, rot = [0, 0, 0], esc = 1}) => <mesh geometry={geoViela} material={PINT} position={pos} rotation={rot} scale={esc} />;
const geoTambor = (() => {
	const l = [pint(new THREE.CylinderGeometry(0.24, 0.24, 0.3, 28, 1, true), '#c02832'), pint(new THREE.CylinderGeometry(0.236, 0.236, 0.31, 28), '#f8dcc0')];
	[-0.15, 0.15].forEach((y) => l.push(pint(new THREE.TorusGeometry(0.245, 0.02, 6, 32).rotateX(Math.PI / 2).translate(0, y, 0), '#ffb060')));
	for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; l.push(pint(cx(0.012, 0.31, 0.012).rotateZ(i % 2 ? 0.28 : -0.28).translate(0, 0, 0.247).rotateY(a), '#fff0d0')); }
	return junta(l);
})();
export const Tambor: React.FC<{pos: V3; rot?: V3; esc?: number}> = ({pos, rot = [0, 0, 0], esc = 1}) => <mesh geometry={geoTambor} material={PINT} position={pos} rotation={rot} scale={esc} />;
const geoCharamela = junta([pint(new THREE.CylinderGeometry(0.018, 0.03, 0.5, 12), '#c8743c'), pint(torno([[0.03, 0], [0.04, -0.06], [0.1, -0.14]], 18).translate(0, -0.25, 0), '#c8743c'), pint(new THREE.TorusGeometry(0.03, 0.01, 6, 14).rotateX(Math.PI / 2).translate(0, -0.1, 0), '#ffc070')]);
export const Charamela: React.FC<{pos: V3; rot?: V3}> = ({pos, rot = [0, 0, 0]}) => <mesh geometry={geoCharamela} material={PINT} position={pos} rotation={rot} />;

// ---------------------------------------------------------------- sapato de couro (bico fino, tira e cruz pintada)
export const geoSapato = (cor: string) => {
	const Z: [number, number, number, number][] = [[-0.5, 0.02, 0.2, 0.1], [-0.49, 0.13, 0.34, 0.04], [-0.42, 0.175, 0.42, 0.03], [-0.25, 0.185, 0.44, 0.03], [-0.08, 0.18, 0.38, 0.03], [0.1, 0.195, 0.27, 0.03], [0.28, 0.2, 0.21, 0.03], [0.44, 0.165, 0.165, 0.03], [0.58, 0.1, 0.125, 0.035], [0.7, 0.045, 0.1, 0.05], [0.78, 0.004, 0.09, 0.09]];
	const m = 28, p: number[] = [], id: number[] = [];
	Z.forEach(([z, w, h, b]) => { for (let i = 0; i < m; i++) { const a = (i / m) * Math.PI * 2, sn = Math.sin(a); p.push(Math.cos(a) * w * (sn < 0 ? 0.96 : 1), sn > 0 ? b + 0.05 + Math.pow(sn, 0.8) * (h - 0.05) : b + 0.05 * (1 + sn), z); } });
	for (let k = 0; k < Z.length - 1; k++) for (let i = 0; i < m; i++) { const a = k * m + i, b = k * m + ((i + 1) % m); id.push(a, a + m, b, b, a + m, b + m); }
	const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals();
	const sola = new THREE.Shape(); Z.forEach(([z, w], i) => (i ? sola.lineTo(w + 0.02, z) : sola.moveTo(w, z - 0.02))); [...Z].reverse().forEach(([z, w]) => sola.lineTo(-w - 0.02, z));
	return junta([pint(g, cor), pint(new THREE.ExtrudeGeometry(sola, {depth: 0.05, bevelEnabled: false}).rotateX(Math.PI / 2).translate(0, 0.05, 0), '#5a2418'),
		pint(new THREE.TorusGeometry(0.142, 0.03, 8, 30).scale(1, 1.45, 1).rotateX(Math.PI / 2 + 0.09).translate(0, 0.468, -0.25), '#c87850'), pint(new THREE.CircleGeometry(0.14, 26).scale(1, 1.45, 1).rotateX(-Math.PI / 2 + 0.09).translate(0, 0.474, -0.25), '#2a060a'),
		pint(new THREE.TorusGeometry(0.2, 0.026, 8, 24, Math.PI).scale(0.98, 1.72, 1).translate(0, 0.07, 0.04), '#8a1420'), pint(cx(0.09, 0.02, 0.09).rotateX(0.42).translate(0, 0.418, 0.045), '#ffc070'),
		pint(cx(0.034, 0.014, 0.21).rotateX(0.27).translate(0, 0.262, 0.31), '#ffe0b0'), pint(cx(0.13, 0.014, 0.034).rotateX(0.27).translate(0, 0.272, 0.28), '#ffe0b0')]);
};
const gSap = new Map<string, THREE.BufferGeometry>();
export const Sapato: React.FC<{pos: V3; rot?: V3; esc?: number; cor?: string}> = ({pos, rot = [0, 0, 0], esc = 1, cor = '#c80a1c'}) => { let g = gSap.get(cor); if (!g) gSap.set(cor, (g = geoSapato(cor))); return <mesh geometry={g} material={PINT} position={pos} rotation={rot} scale={esc} />; };

// ---------------------------------------------------------------- cavalo e carroça (andam para +x)
const geoCav = (() => {
	const c = '#7a4034', k = '#2a1216';
	const corpoC = junta([pint(el(0.78, 0.4, 0.34, 26).translate(0, 1.3, 0), c), pint(el(0.4, 0.42, 0.35, 20).translate(-0.55, 1.34, 0), c), pint(el(0.36, 0.42, 0.32, 20).translate(0.55, 1.34, 0), c), pint(new THREE.CylinderGeometry(0.16, 0.29, 0.95, 16).rotateZ(-0.62).translate(0.98, 1.85, 0), c), pint(new THREE.TorusGeometry(0.33, 0.055, 8, 24).rotateY(Math.PI / 2).rotateZ(-0.3).translate(0.72, 1.45, 0), '#c02832'),
		...Array.from({length: 7}, (_, i) => pint(el(0.09, 0.13, 0.05, 10).translate(0.62 + i * 0.1, 1.88 + i * 0.105, 0), k)), pint(el(0.09, 0.42, 0.09, 12).rotateZ(-0.35).translate(-1.02, 1.12, 0), k)]);
	const cabC = junta([pint(el(0.2, 0.17, 0.14, 18), c), pint(new THREE.CylinderGeometry(0.085, 0.14, 0.42, 14).rotateZ(-Math.PI / 2 - 0.5).translate(0.2, -0.12, 0), c), pint(el(0.11, 0.095, 0.095, 14).translate(0.38, -0.23, 0), '#5a2c28'), ...[-1, 1].flatMap((d) => [pint(new THREE.ConeGeometry(0.045, 0.17, 8).rotateX(d * 0.2).translate(-0.06, 0.2, d * 0.075), c), pint(el(0.024, 0.026, 0.016, 8).translate(0.09, 0.04, d * 0.128), '#12060a')]), pint(new THREE.TorusGeometry(0.115, 0.014, 6, 18).rotateY(Math.PI / 2).rotateZ(-0.5).translate(0.26, -0.15, 0), '#3a1a14')]);
	return {corpoC, cabC, p1: pint(new THREE.CylinderGeometry(0.115, 0.07, 0.62, 12).translate(0, -0.28, 0), c), p2: junta([pint(new THREE.CylinderGeometry(0.062, 0.05, 0.52, 10).translate(0, -0.24, 0), c), pint(new THREE.CylinderGeometry(0.065, 0.085, 0.12, 12).translate(0.01, -0.53, 0), k)])};
})();
export const Cavalo: React.FC<{pos: V3; s: number; anda?: number}> = ({pos, s, anda = 1}) => (
	<group position={[pos[0], pos[1] + Math.abs(Math.sin(s * 6)) * 0.03 * anda, pos[2]]}>
		<mesh geometry={geoCav.corpoC} material={PINT} /><group position={[1.28, 2.3, 0]} rotation={[0, 0, Math.sin(s * 6) * 0.07 * anda]}><mesh geometry={geoCav.cabC} material={PINT} /></group>
		{([[0.55, 0.17, 0], [0.55, -0.17, 2.4], [-0.58, 0.17, 3.6], [-0.58, -0.17, 1.2]] as V3[]).map(([x, z, f], i) => { const a = Math.sin(s * 6 + f) * 0.42 * anda; return <group key={i} position={[x, 1.18, z]} rotation={[0, 0, a]}><mesh geometry={geoCav.p1} material={PINT} /><group position={[0, -0.58, 0]} rotation={[0, 0, -Math.max(0, Math.cos(s * 6 + f)) * 0.6 * anda]}><mesh geometry={geoCav.p2} material={PINT} /></group></group>; })}
	</group>
);
const geoRoda = (() => { const l = [pint(new THREE.TorusGeometry(0.55, 0.055, 8, 36), '#6a3420'), pint(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 14).rotateX(Math.PI / 2), '#8a4a2c')]; for (let i = 0; i < 5; i++) l.push(pint(cx(0.055, 1.08, 0.05).rotateZ((i / 5) * Math.PI), '#8a4a2c')); return junta(l); })();
const geoCarro = (() => { const l: THREE.BufferGeometry[] = [pint(cx(3.2, 0.12, 1.5).translate(0, 0.85, 0), '#6a3420')]; [-1, 1].forEach((d) => { for (let i = 0; i < 3; i++) l.push(pint(cx(3.3, 0.14, 0.06).translate(0, 1.0 + i * 0.18, d * 0.77), i % 2 ? '#8a4a2c' : '#7a4028')); for (let i = 0; i < 5; i++) l.push(pint(cx(0.08, 0.62, 0.1).translate(-1.55 + i * 0.775, 1.15, d * 0.8), '#4a2018')); l.push(pint(cx(2.2, 0.08, 0.08).translate(2.5, 0.98, d * 0.45), '#6a3420')); l.push(pint(cx(0.06, 0.5, 1.5).translate(d * 1.6, 1.15, 0), '#7a4028')); }); return junta(l); })();
export const Carroca: React.FC<{pos: V3; s: number; rot?: V3; anda?: number; children?: React.ReactNode}> = ({pos, s, rot = [0, 0, 0], anda = 1, children}) => (
	<group position={pos} rotation={rot}>
		<mesh geometry={geoCarro} material={PINT} />
		{[-1, 1].flatMap((d) => [-1, 1].map((x) => <mesh key={`${d}${x}`} geometry={geoRoda} material={PINT} position={[x * 1.05, 0.6, d * 0.95]} rotation={[0, 0, -s * 2.6 * anda]} />))}
		<Cavalo pos={[3.1, 0, 0]} s={s} anda={anda} />
		<group position={[0, 0.91, 0]}>{children}</group>
	</group>
);

// ---------------------------------------------------------------- centeio com o fungo (grãos escuros e compridos)
export const geoCenteio = () => {
	const l: THREE.BufferGeometry[] = [pint(new THREE.CylinderGeometry(0.05, 0.08, 7, 10).translate(0, -2.6, 0), '#c88a48')], fungo: THREE.BufferGeometry[] = [];
	for (let i = 0; i < 26; i++) {
		const y = i * 0.17, a = i * Math.PI * 0.5 + (i % 4 < 2 ? 0.2 : -0.2), r = 0.2 * (1 - i / 60), mau = [4, 7, 10, 15, 18].includes(i);
		const M = new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(r, y, 0)).multiply(new THREE.Matrix4().makeRotationZ(-0.42));
		if (mau) fungo.push(new THREE.CapsuleGeometry(0.13, 0.85, 6, 14).translate(0, 0.45, 0).applyMatrix4(new THREE.Matrix4().makeRotationZ(-0.35)).applyMatrix4(M));
		else l.push(pint(el(0.13, 0.27, 0.11, 14).translate(0, 0.14, 0).applyMatrix4(M), i % 2 ? '#e8b060' : '#d89848'));
		l.push(pint(new THREE.CylinderGeometry(0.004, 0.012, 1.5, 5).translate(0, 1.0, 0).applyMatrix4(M), '#f0c888'));
	}
	[[-1.2, 0.9, 1], [-2.6, -1, 2.2]].forEach(([y, d, r]) => l.push(pint(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, y, 0), new THREE.Vector3(d * 0.9, y + 1.6, 0.2), new THREE.Vector3(d * 2.1, y + 0.7, 0.4)), 20, 0.07, 6).scale(1, 1, 0.5).rotateY(r * 0.2), '#a8803c')));
	return [junta(l), mergeGeometries(fungo)] as const;
};
// ---------------------------------------------------------------- imagem de São Vito (vulto de madeira, sem rosto, com auréola e palma)
export const geoSanto = (() => mergeGeometries([
	torno([[0.62, 0], [0.55, 0.3], [0.44, 1.1], [0.38, 1.9], [0.44, 2.4], [0.4, 2.7], [0.16, 2.92], [0.12, 3.05], [0, 3.06]], 30).scale(1, 1, 0.7), el(0.24, 0.3, 0.25, 24).translate(0, 3.28, 0),
	new THREE.CapsuleGeometry(0.13, 0.75, 6, 12).rotateZ(-0.85).translate(0.66, 2.35, 0.1), new THREE.CapsuleGeometry(0.09, 0.6, 6, 12).rotateZ(0.15).translate(0.96, 2.95, 0.16), el(0.09, 0.16, 0.06, 12).translate(1.0, 3.42, 0.18),
	new THREE.CapsuleGeometry(0.13, 0.75, 6, 12).rotateZ(0.85).translate(-0.66, 2.35, 0.1), new THREE.CapsuleGeometry(0.09, 0.6, 6, 12).rotateZ(-0.15).translate(-0.96, 2.95, 0.16), el(0.09, 0.16, 0.06, 12).translate(-1.0, 3.42, 0.18),
].map((g) => { const q = g.index ? g.toNonIndexed() : g; q.deleteAttribute('uv'); return q; })))();
export const Santo: React.FC<{pos: V3; esc?: number; m: THREE.Material; aureola?: string; f?: number}> = ({pos, esc = 1, m, aureola = '#ffb060', f = 1.4}) => <group position={pos} scale={esc}><mesh geometry={geoSanto} material={m} /><mesh position={[0, 3.32, -0.14]} material={luzMat(aureola, f)}><torusGeometry args={[0.46, 0.035, 10, 60]} /></mesh></group>;

// estrela-belem · capítulo 1: Júpiter e Saturno se aproximam três vezes; Kepler no terraço; as duas luas cheias no meio.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Brilho, D, L, Particulas, V3, chave, eo, lerp} from '../seca-1877/base';
import {AZUL, Jupiter, Lua, OURO, Pessoa, Saturno, VIOLETA} from './kit';

const JP: V3 = [-4.6, 8.6, -60], SP: V3 = [6, -8.6, -60], JL: V3 = [-6.5, 18, -60], SL: V3 = [7.5, -16.5, -60];
const mix = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const DU: V3 = [0.525, -0.851, 0];
export const LUA2: V3 = [JP[0] + DU[0] * 12.9, JP[1] + DU[1] * 12.9, -57];
const LUA1: V3 = [JP[0] + DU[0] * 8.9, JP[1] + DU[1] * 8.9, -57];
const CHAO = -6;

const neon = (cor: string, op = 1, f = 1.8) => <meshBasicMaterial color={new THREE.Color(cor).multiplyScalar(f)} toneMapped={false} transparent opacity={op} fog={false} />;
const arestas = (g: THREE.BufferGeometry, r: number) => {
	const e = new THREE.EdgesGeometry(g).attributes.position, l: [THREE.Vector3, THREE.Quaternion, number][] = [];
	for (let i = 0; i < e.count; i += 2) {
		const a = new THREE.Vector3().fromBufferAttribute(e, i).multiplyScalar(r), b = new THREE.Vector3().fromBufferAttribute(e, i + 1).multiplyScalar(r), d = b.clone().sub(a);
		l.push([a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), d.length()]);
	}
	return l;
};
// sólidos encaixados, o modelo de universo que Kepler desenhou
const Solidos: React.FC<{pos: V3; s: number; k: number}> = ({pos, s, k}) => {
	const ls = useMemo(() => [{l: arestas(new THREE.BoxGeometry(1.15, 1.15, 1.15), 1), c: OURO}, {l: arestas(new THREE.TetrahedronGeometry(0.72), 1), c: AZUL}, {l: arestas(new THREE.OctahedronGeometry(0.34), 1), c: '#ff8ad0'}], []);
	return (
		<group position={pos} scale={0.68 * k}>
			{ls.map(({l, c}, j) => <group key={j} rotation={[0.4, s * (j % 2 ? -0.7 : 0.5), 0.2]}>{l.map(([p, q, d], i) => <mesh key={i} position={p} quaternion={q}><cylinderGeometry args={[0.013, 0.013, d, 6]} />{neon(c)}</mesh>)}</group>)}
			{[1.02, 0.42].map((r, i) => <mesh key={r} rotation={[1.2, s * 0.4 * (i ? -1 : 1), 0]}><torusGeometry args={[r, 0.009, 6, 72]} />{neon(VIOLETA)}</mesh>)}
		</group>
	);
};
export const Armilar: React.FC<{pos: V3; esc: number; s: number; cor?: string}> = ({pos, esc, s, cor = '#d09a44'}) => {
	const m = <meshStandardMaterial color={cor} metalness={0.75} roughness={0.32} emissive={cor} emissiveIntensity={0.28} />;
	return (
		<group position={pos} scale={esc}>
			<mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.42, 0.52, 0.12, 24]} />{m}</mesh>
			<mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.05, 0.1, 0.66, 12]} />{m}</mesh>
			<group position={[0, 1.42, 0]}>
				<mesh><torusGeometry args={[0.72, 0.035, 10, 64]} />{m}</mesh>
				<mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.75, 0.045, 10, 64]} />{m}</mesh>
				<group rotation={[0.41, 0, 0]}>
					<group rotation={[0, s * 0.5, 0]}>
						<mesh><torusGeometry args={[0.62, 0.024, 8, 64]} />{m}</mesh><mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.62, 0.024, 8, 64]} />{m}</mesh>
						{[-0.34, 0, 0.34].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[Math.sqrt(0.385 - y * y), 0.022, 8, 64]} />{m}</mesh>)}
						<mesh><cylinderGeometry args={[0.012, 0.012, 1.5, 6]} />{m}</mesh>
					</group>
				</group>
				<mesh><sphereGeometry args={[0.13, 20, 14]} />{neon(AZUL, 1, 1.3)}</mesh>
			</group>
		</group>
	);
};

const BAL = new THREE.LatheGeometry(([[0.13, 0], [0.13, 0.08], [0.07, 0.14], [0.14, 0.34], [0.07, 0.62], [0.12, 0.7], [0.12, 0.78]] as const).map(([x, y]) => new THREE.Vector2(x, y)), 14);
const Terraco: React.FC<{s: number; T: D}> = ({s, T}) => {
	const ped = <meshStandardMaterial color="#6d668c" roughness={0.9} />, mad = <meshStandardMaterial color="#6e4632" roughness={0.75} />;
	const k = eo((s - T.kepler + 0.15) / 0.6);
	return (
		<group position={[0, CHAO, 0]}>
			<mesh position={[0, -0.25, 1]}><boxGeometry args={[14, 0.5, 9]} />{ped}</mesh>
			{Array.from({length: 24}).map((_, i) => <mesh key={i} geometry={BAL} position={[-6.4 + i * 0.556, 0, -3.1]}>{ped}</mesh>)}
			<mesh position={[0, 0.86, -3.1]}><boxGeometry args={[13.6, 0.16, 0.36]} />{ped}</mesh>
			{[-6.8, 6.8].map((x) => <mesh key={x} position={[x, 0.6, -3.1]}><boxGeometry args={[0.6, 1.4, 0.6]} />{ped}</mesh>)}
			<Pessoa pos={[-1.05, 0, -0.5]} rot={Math.PI - 0.75} esc={1.12} cor="#4b3a78" cor2="#8f6fd8" chapeu="kepler" pele="#c99878" capa dir={[-1.15, 0, -0.1]} esq={[-1.9 - 0.12 * Math.sin(s * 3), 0, 0.25]} />
			{/* mesa com o livro de contas e a vela */}
			<group position={[1.0, 0, -1.3]}>
				<mesh position={[0, 0.92, 0]}><boxGeometry args={[2.1, 0.1, 1.1]} />{mad}</mesh>
				{[-0.9, 0.9].map((x) => [-0.42, 0.42].map((z) => <mesh key={`${x}${z}`} position={[x, 0.45, z]}><cylinderGeometry args={[0.05, 0.06, 0.9, 8]} />{mad}</mesh>))}
				{[-1, 1].map((d) => <mesh key={d} position={[-0.35 + d * 0.27, 1.02, 0.15]} rotation={[0.18, 0, d * 0.1]}><boxGeometry args={[0.52, 0.05, 0.66]} /><meshStandardMaterial color="#f0e2c0" emissive="#f0d8a0" emissiveIntensity={0.35} /></mesh>)}
				{Array.from({length: 10}).map((_, i) => <mesh key={i} position={[-0.62 + (i % 2) * 0.54, 1.075 + 0.02 * (2 - Math.floor(i / 2)) * -0.5, -0.05 + Math.floor(i / 2) * 0.1]} rotation={[-Math.PI / 2 + 0.18, 0, 0]} scale={[L((s - T.kepler - i * 0.09) / 0.2), 1, 1]}><planeGeometry args={[0.36, 0.022]} />{neon(VIOLETA, 1, 1.2)}</mesh>)}
				<mesh position={[-0.92, 1.1, -0.3]}><cylinderGeometry args={[0.05, 0.05, 0.28, 10]} /><meshStandardMaterial color="#fff0d0" emissive="#ffcf90" emissiveIntensity={0.4} /></mesh>
				<Brilho pos={[-0.92, 1.33, -0.3]} tam={0.75 + 0.05 * Math.sin(s * 13)} cor="#ffb050" />
				<Solidos pos={[0.45, 1.85, 0]} s={s} k={k} />
			</group>
			<Armilar pos={[-3.1, 0, -1.7]} esc={1.15} s={s} />
			<pointLight position={[0.3, 2.2, 0.4]} intensity={14} distance={9} color="#ffb060" />
			<pointLight position={[1.7, 2.6, 0.6]} intensity={9} distance={8} color="#a27bff" />
		</group>
	);
};

export const Planetas: React.FC<{s: number; T: D}> = ({s, T}) => {
	const sep = chave(s, [[T.jupiter + 0.5, 1], [T.tres, 0], [T.tres + 0.36, 0.55], [T.vezes + 0.33, 0], [T.vezes + 0.62, 0.5], [T.ano + 0.1, 0]]);
	const pj = mix(JP, JL, sep), ps = mix(SP, SL, sep);
	const nasce = eo((s - T.cap1) / 0.8), sat = eo((s - T.saturno + 0.35) / 0.6);
	const meio: V3 = [(pj[0] + ps[0]) / 2 - 0.8, (pj[1] + ps[1]) / 2 + 0.6, -60];
	return (
		<group>
			<hemisphereLight args={['#8a86e8', '#2a1a3a', 0.7]} />
			<directionalLight position={[-20, 25, 20]} intensity={1.7} color="#c9c2ff" />
			<directionalLight position={[6, 6, -40]} intensity={1.8} color="#ffd9a0" />
			<Brilho pos={[pj[0], pj[1], -64]} tam={34} cor="#ff8a3a" op={0.26 * nasce} />
			<Brilho pos={[ps[0], ps[1], -64]} tam={28} cor={OURO} op={0.28 * sat} />
			<Jupiter pos={pj} r={6.9 * (0.6 + 0.4 * nasce)} s={s} />
			<Saturno pos={[lerp(26, ps[0], sat), ps[1], ps[2]]} r={3.9} s={s} />
			{/* cada aproximação solta uma onda de luz */}
			{[T.tres, T.vezes + 0.33, T.ano + 0.1].map((t, i) => {
				const u = (s - t + 0.05) / 0.75;
				return u > 0 && u < 1 ? <group key={i} position={meio}><mesh rotation={[0, 0, 0]} scale={2 + 16 * eo(u)}><torusGeometry args={[1, 0.02, 8, 96]} />{neon([OURO, AZUL, '#ff8ad0'][i], 1 - u)}</mesh><Brilho pos={[0, 0, 1]} tam={16 * (1 - u)} cor={OURO} op={0.7 * (1 - u)} /></group> : null;
			})}
			{s > T.kepler - 1.2 && <Terraco s={s} T={T} />}
			{([[LUA1, T.duas], [LUA2, T.luas]] as [V3, number][]).map(([p, t], i) => {
				const k = eo((s - t + 0.08) / 0.4);
				return k > 0 ? <group key={i}><Brilho pos={[p[0], p[1], p[2] - 2]} tam={9.5 * k} cor="#cfdcff" op={0.55} /><Lua pos={p} r={1.93 * k * (1 + 0.12 * Math.sin(L((s - t) / 0.5) * Math.PI))} giro={i * 1.3 + s * 0.1} brilho={1.25} /></group> : null;
			})}
			<Particulas s={s} n={240} caixa={[[-22, -26, -75], [22, 28, -8]]} cor="#c8b0ff" tam={0.28} vel={[0.5, 0.3, 0]} op={0.6} />
		</group>
	);
};

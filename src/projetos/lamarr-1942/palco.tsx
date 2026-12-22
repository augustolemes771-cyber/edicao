// lamarr-1942 · gancho e final: o set de filmagem (câmera de cinema, refletores, arco art déco) e, atrás dele, a prancheta onde o
// torpedo de luz se desmancha e vira um fone de ouvido.
import React, {useMemo, useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {MeshSurfaceSampler} from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import {Brilho, D, L, Letreiro, Particulas, V3, brilhoTex, eio, eo, rnd} from '../seca-1877/base';
import {AMAR, Facho, Fio, Hedy, OURO, ROSA, TURQ, bola, caixa, junta, luz, osso, rim, tela, torno, torpedoGeo} from './kit';

const arco = (r: number, y0: number, n = 40): V3[] => [[-r, 0, 0], [-r, y0 * 0.5, 0], ...Array.from({length: n + 1}, (_, i): V3 => { const a = Math.PI - (i / n) * Math.PI; return [Math.cos(a) * r, y0 + Math.sin(a) * r, 0]; }), [r, y0 * 0.5, 0], [r, 0, 0]];

const CameraCinema: React.FC<{s: number}> = ({s}) => {
	const g = useMemo(() => ({
		corpo: junta([caixa([0, 0, 0], [0.62, 0.8, 1.15]), caixa([0.4, 0.05, 0.05], [0.2, 0.34, 0.8]), new THREE.CylinderGeometry(0.2, 0.2, 0.5, 24).rotateX(Math.PI / 2).translate(0, 0.05, -0.8), new THREE.CylinderGeometry(0.42, 0.26, 0.42, 4, 1, true).rotateY(Math.PI / 4).rotateX(-Math.PI / 2).translate(0, 0.05, -1.2), osso([-0.2, -0.1, 0.6], [-0.35, -0.6, 1.3], 0.035, 0.035)]),
		pes: junta([caixa([0, -0.55, 0], [0.5, 0.22, 0.6]), osso([0, -0.6, 0], [-0.75, -2.65, 0.55], 0.06, 0.04), osso([0, -0.6, 0], [0.75, -2.65, 0.55], 0.06, 0.04), osso([0, -0.6, 0], [0, -2.65, -0.8], 0.06, 0.04)]),
		lata: junta([new THREE.CylinderGeometry(0.52, 0.52, 0.34, 40).rotateZ(Math.PI / 2), new THREE.CylinderGeometry(0.12, 0.12, 0.42, 20).rotateZ(Math.PI / 2)]),
		raios: junta([0, 1, 2, 3, 4].map((i) => caixa([0, 0.29, 0], [0.38, 0.2, 0.09]).rotateX((i / 5) * Math.PI * 2))),
	}), []);
	const m = rim('#1b1526', ROSA, 1.1, 2.1);
	return (
		<group position={[1.62, 2.65, 5.1]} rotation={[0, 0.3, 0]}>
			<mesh geometry={g.corpo} material={m} /><mesh geometry={g.pes} material={m} />
			{[[-0.3, 0.86], [0.62, 0.86]].map(([z, y], i) => (
				<group key={i} position={[0, y, z]} rotation={[s * 2.2 * (i ? 1 : 1.2), 0, 0]}>
					<mesh geometry={g.lata} material={rim('#241a34', ROSA, 1.1, 2)} />
					<mesh geometry={g.raios}><meshStandardMaterial color="#6a5a86" metalness={0.6} roughness={0.4} /></mesh>
				</group>
			))}
			<mesh position={[-0.2, 0.3, 0.59]}><sphereGeometry args={[0.06, 14, 10]} /><meshBasicMaterial color={luz('#ff2f45', 2.6)} toneMapped={false} /></mesh>
		</group>
	);
};
const Refletor: React.FC<{pos: V3; alvo: V3; cor: string; s: number; op?: number}> = ({pos, alvo, cor, s, op = 0.5}) => {
	const g = useMemo(() => junta([new THREE.CylinderGeometry(0.42, 0.36, 0.8, 26).rotateX(Math.PI / 2), new THREE.TorusGeometry(0.43, 0.05, 8, 30).translate(0, 0, -0.4), ...[0, 1, 2, 3].map((i) => caixa([0, 0.62, -0.62], [0.62, 0.03, 0.42]).rotateZ((i * Math.PI) / 2))]), []);
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), new THREE.Vector3(...alvo).sub(new THREE.Vector3(...pos)).normalize());
	return (
		<group>
			<mesh geometry={g} position={pos} quaternion={q} material={rim('#1b1526', cor, 1, 2)} />
			<mesh position={[pos[0], pos[1] / 2 - 0.2, pos[2]]}><cylinderGeometry args={[0.05, 0.07, pos[1] - 0.4, 10]} /><meshStandardMaterial color="#2a2238" /></mesh>
			<Facho de={pos} ate={alvo} r={1.5} cor={cor} op={op * (0.93 + 0.07 * Math.sin(s * 11))} />
			<Brilho pos={pos} tam={2.2} cor={cor} op={0.6} />
		</group>
	);
};

export const HOLO: V3 = [0, 3.75, -15];
const NP = 6500;
const amostra = (geo: THREE.BufferGeometry, sd: number) => {
	let k = 0;
	const m = new MeshSurfaceSampler(new THREE.Mesh(geo));
	(m as unknown as {setRandomGenerator: (f: () => number) => unknown}).setRandomGenerator(() => rnd(++k, sd));
	m.build();
	const v = new THREE.Vector3(), a = new Float32Array(NP * 3);
	for (let i = 0; i < NP; i++) { m.sample(v); a.set([v.x, v.y, v.z], i * 3); }
	return a;
};
// fone sem fio genérico: cápsula, ponteira e haste
export const foneGeo = () => junta([bola([0, 0.75, 0], 0.72, 0.66, 0.58), osso([-0.45, 0.82, 0.12], [-0.95, 0.98, 0.3], 0.34, 0.27), torno([[0.2, 0], [0.46, 0.05], [0.44, 0.24], [0.26, 0.4], [0.16, 0.4]], 30).rotateZ(1.2).rotateY(-0.5).translate(-0.9, 0.95, 0.28), osso([0.28, 0.5, 0], [0.42, -1.35, 0.06], 0.27, 0.22)]);

const Holograma: React.FC<{s: number; T: D}> = ({s, T}) => {
	const d = useMemo(() => {
		const t = torpedoGeo();
		const torp = amostra(junta([t.corpo.clone(), t.aletas.clone(), t.aletas.clone(), t.helice.clone().translate(0, 0, 4.1)]).rotateY(Math.PI / 2).scale(0.46, 0.46, 0.46), 41);
		const fone = amostra(foneGeo().scale(1.05, 1.05, 1.05), 43);
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NP * 3), 3));
		g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NP * 3), 3));
		return {torp, fone, g};
	}, []);
	const ref = useRef(s);
	ref.current = s;
	useFrame(() => {
		const t = ref.current, p = d.g.attributes.position as THREE.BufferAttribute, c = d.g.attributes.color as THREE.BufferAttribute;
		const nasce = eio((t - T.casa - 0.2) / 1.7), brilha = L((t - T.torpedos) / 0.3), ra = 0.25 + Math.sin(t * 0.8) * 0.45, rb = -0.5 + (t - T.ideia) * 0.55;
		const ca = Math.cos(ra), sa = Math.sin(ra), cb = Math.cos(rb), sb = Math.sin(rb);
		const A = new THREE.Color(TURQ), B = new THREE.Color(ROSA), O = new THREE.Color(OURO);
		for (let i = 0; i < NP; i++) {
			const m = eio((t - T.parente + 0.35 - rnd(i, 3) * 0.55) / 1.0), w = Math.sin(m * Math.PI) * 1.5;
			const ax = d.torp[i * 3], ay = d.torp[i * 3 + 1], az = d.torp[i * 3 + 2], bx = d.fone[i * 3], by = d.fone[i * 3 + 1], bz = d.fone[i * 3 + 2];
			const x1 = ax * ca + az * sa, z1 = -ax * sa + az * ca, x2 = bx * cb + bz * sb, z2 = -bx * sb + bz * cb;
			const e = (1 - nasce) * (1 + rnd(i, 4) * 2);
			p.setXYZ(i, x1 + (x2 - x1) * m + (rnd(i, 5) - 0.5) * (w + e * 2), ay + (by - ay) * m + (rnd(i, 6) - 0.5) * (w + e) - e * 1.4, z1 + (z2 - z1) * m + (rnd(i, 7) - 0.5) * (w + e));
			const varre = Math.exp(-Math.pow((ax - (((t * 1.6) % 5) - 2.5)) / 0.16, 2)) * (1 - m), f = (0.42 + 0.5 * brilha * (1 - m) + 0.55 * m + varre) * nasce;
			const k = A.clone().lerp(rnd(i, 8) > 0.86 ? O : B, m);
			c.setXYZ(i, k.r * f, k.g * f, k.b * f);
		}
		p.needsUpdate = true; c.needsUpdate = true;
	});
	const onda = s > T.ouvido - 0.25;
	return (
		<group position={HOLO}>
			<points geometry={d.g} frustumCulled={false}><pointsMaterial map={brilhoTex()} vertexColors size={0.085} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></points>
			{onda && [0, 1, 2].map((i) => { const u = ((s - T.ouvido + 0.25) * 0.9 + i / 3) % 1; return <mesh key={i} position={[0, 0.3, -0.4]} scale={1.2 + u * 2.4}><torusGeometry args={[1, 0.012, 8, 80]} /><meshBasicMaterial color={luz(ROSA, 2 * (1 - u))} transparent opacity={1 - u} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>; })}
		</group>
	);
};

const Oficina: React.FC<{s: number; T: D}> = ({s, T}) => {
	const planta = useMemo(() => tela(1024, 640, (x) => {
		x.fillStyle = '#0c2a52'; x.fillRect(0, 0, 1024, 640);
		x.strokeStyle = 'rgba(120,220,255,.25)'; x.lineWidth = 1.5;
		for (let i = 0; i < 1024; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 640); x.stroke(); }
		for (let i = 0; i < 640; i += 32) { x.beginPath(); x.moveTo(0, i); x.lineTo(1024, i); x.stroke(); }
		x.strokeStyle = '#c8f6ff'; x.lineWidth = 6;
		x.beginPath(); x.moveTo(180, 200); x.lineTo(760, 200); x.quadraticCurveTo(900, 200, 900, 260); x.quadraticCurveTo(900, 320, 760, 320); x.lineTo(180, 320); x.lineTo(90, 280); x.lineTo(90, 240); x.closePath(); x.stroke();
		x.beginPath(); x.moveTo(150, 212); x.lineTo(70, 150); x.lineTo(70, 370); x.lineTo(150, 308); x.stroke();
		x.lineWidth = 4;
		for (const cx of [330, 520]) { x.beginPath(); x.arc(cx, 260, 36, 0, 7); x.stroke(); x.beginPath(); x.arc(cx, 260, 10, 0, 7); x.stroke(); }
		x.beginPath(); x.moveTo(330, 224); x.lineTo(520, 224); x.stroke();
		x.beginPath(); for (let i = 0; i < 780; i++) x.lineTo(120 + i, 480 + Math.sign(Math.sin(i / 34)) * (18 + 26 * rnd(Math.floor(i / 107), 1))); x.stroke();
	}), []);
	const pern = useMemo(() => junta([osso([-1.7, 0, -0.7], [-1.5, 1.5, -0.3], 0.06, 0.06), osso([1.7, 0, -0.7], [1.5, 1.5, -0.3], 0.06, 0.06), osso([-1.7, 0, 0.8], [-1.5, 1.3, 0.5], 0.06, 0.06), osso([1.7, 0, 0.8], [1.5, 1.3, 0.5], 0.06, 0.06), osso([-1.6, 0.5, 0.05], [1.6, 0.5, 0.05], 0.04, 0.04)]), []);
	const lamp = useMemo(() => junta([osso([0, 0, 0], [0.45, 1.0, 0], 0.035, 0.035), osso([0.45, 1.0, 0], [-0.25, 1.75, 0.1], 0.035, 0.035), torno([[0.08, 0.3], [0.13, 0.22], [0.34, 0]], 26).translate(-0.35, 1.5, 0.12), bola([0, 0, 0], 0.18, 0.06, 0.18)]), []);
	const acende = eo((s - T.casa) / 0.6);
	return (
		<group position={[0, 0, -15]}>
			<mesh geometry={pern} material={rim('#2c1c24', OURO, 0.6, 2)} />
			<group position={[0, 1.6, 0.05]} rotation={[0.5, 0, 0]}>
				<mesh><boxGeometry args={[3.9, 0.1, 2.3]} /><meshStandardMaterial color="#5a3a34" roughness={0.7} /></mesh>
				<mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[3.3, 2.0]} /><meshBasicMaterial map={planta} color={[1.0 * acende, 1.0 * acende, 1.0 * acende]} toneMapped={false} /></mesh>
				<mesh position={[-1.2, 0.15, 0.95]} rotation={[0, 0.1, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 1.1, 14]} /><meshStandardMaterial color="#efe2cc" /></mesh>
			</group>
			<group position={[1.55, 1.75, -0.3]}>
				<mesh geometry={lamp} material={rim('#30243c', OURO, 0.9, 2)} />
				<Brilho pos={[-0.35, 1.5, 0.12]} tam={1.7} cor={OURO} op={0.8 * acende} />
				<Facho de={[-0.35, 1.55, 0.12]} ate={[-1, -0.3, 0.6]} r={1.1} cor={OURO} op={0.35 * acende} />
			</group>
			<Facho de={[0, 1.7, 0]} ate={[0, 4.9, 0]} r={2.1} cor={TURQ} op={0.22 * acende} />
			<Hedy s={s} pos={[-2.15, 0, 0.9]} rot={2.35} cor={TURQ} />
		</group>
	);
};

// 1997: o troféu (estrela genérica) sobe num pedestal ao lado dela e desce antes do último quadro
const Premio: React.FC<{s: number; T: D}> = ({s, T}) => {
	const estrela = useMemo(() => {
		const f = new THREE.Shape();
		for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.22 : 0.5; if (i) f.lineTo(Math.cos(a) * r, Math.sin(a) * r); else f.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
		return new THREE.ExtrudeGeometry(f, {depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.05, bevelSegments: 3}).translate(0, 0, -0.07);
	}, []);
	const pe = useMemo(() => torno([[0.02, 0], [0.34, 0], [0.34, 0.14], [0.22, 0.2], [0.09, 0.34], [0.07, 0.62], [0.13, 0.74], [0.02, 0.78]], 30), []);
	const ped = useMemo(() => torno([[0.02, 0], [0.5, 0], [0.5, 0.12], [0.36, 0.2], [0.33, 1.5], [0.46, 1.6], [0.46, 1.72], [0.02, 1.72]], 36), []);
	const k = eo((s - T.premio + 0.35) / 0.7) * (1 - eio((s - T.cta) / 0.9));
	if (k <= 0) return null;
	return (
		<group position={[-1.15, -2.9 + 2.9 * k, 1.1]}>
			<mesh geometry={ped} material={rim('#2a1838', ROSA, 1.1, 2)} />
			<group position={[0, 1.72, 0]} rotation={[0, s * 1.3, 0]}>
				<mesh geometry={pe}><meshStandardMaterial color="#e0a850" metalness={0.75} roughness={0.28} emissive="#7a4a10" emissiveIntensity={0.6} /></mesh>
				<mesh geometry={estrela} position={[0, 1.2, 0]}><meshStandardMaterial color="#ffce70" metalness={0.7} roughness={0.25} emissive="#a06a18" emissiveIntensity={0.9} /></mesh>
			</group>
			<Brilho pos={[0, 2.9, -0.2]} tam={3.2} cor={OURO} op={0.55 * k} />
		</group>
	);
};

export const Palco: React.FC<{s: number; tt: number; T: D}> = ({s, tt, T}) => {
	const arcos = useMemo(() => [arco(3.3, 2.6), arco(3.65, 2.6), arco(4.2, 2.6)], []);
	const cortina = useMemo(() => {
		const g = new THREE.PlaneGeometry(6, 11, 90, 1), p = g.attributes.position;
		for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 9) * 0.22 + Math.sin(p.getX(i) * 4.3) * 0.1);
		g.computeVertexNormals();
		return g;
	}, []);
	const lamps = useMemo(() => arco(3.92, 2.6, 30).slice(2, -2), []);
	const oficina = s > T.casa - 0.6 && s < T.mil + 0.3;
	return (
		<group>
			<hemisphereLight args={['#8a6ad8', '#1a0a1e', 0.9]} />
			<directionalLight position={[-6, 8, 9]} intensity={1.2} color="#c9a8ff" />
			<pointLight position={[0, 5, -3]} intensity={60} distance={20} color={ROSA} />
			<pointLight position={[1.4, 3.6, -13]} intensity={oficina ? 40 : 0} distance={12} color={OURO} />
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.72, -10]}><planeGeometry args={[70, 70]} /><meshStandardMaterial color="#150c24" roughness={0.35} metalness={0.4} /></mesh>
			{oficina && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -15]}><circleGeometry args={[5.5, 60]} /><meshStandardMaterial color="#1a1030" roughness={0.8} /></mesh>}
			{/* palco em degraus com friso de neon */}
			{[[2.4, -0.12, ROSA], [3.1, -0.36, TURQ], [3.8, -0.6, ROSA]].map(([r, y, c], i) => (
				<group key={i} position={[0, y as number, 0]}>
					<mesh><cylinderGeometry args={[r as number, r as number, 0.24, 72]} /><meshStandardMaterial color="#241536" roughness={0.3} metalness={0.4} /></mesh>
					<mesh position={[0, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r as number, 0.028, 8, 110]} /><meshBasicMaterial color={luz(c as string, 1.7)} toneMapped={false} /></mesh>
				</group>
			))}
			<Hedy s={tt} pos={[0, 0, 0]} />
			<group position={[0, -0.7, -4]}>
				<Fio pts={arcos[0]} cor={ROSA} r={0.055} f={1.9} /><Fio pts={arcos[1]} cor={OURO} r={0.03} f={1.2} /><Fio pts={arcos[2]} cor={TURQ} r={0.05} f={1.5} />
				{lamps.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[0.075, 12, 8]} /><meshBasicMaterial color={luz(OURO, 0.5 + 1.5 * (((i - Math.floor(tt * 9)) % 3 + 3) % 3 === 0 ? 1 : 0.25))} toneMapped={false} /></mesh>)}
				<Letreiro texto="HOLLYWOOD" tam={0.44} pos={[0, 5.12, -0.1]} cor={OURO} forca={1.5} prof={0.3} />
			</group>
			{[-1, 1].map((d) => <mesh key={d} geometry={cortina} position={[d * 7.1, 4, -4.6]}><meshStandardMaterial color="#5c1240" roughness={0.6} side={THREE.DoubleSide} emissive="#3a0826" emissiveIntensity={0.5} /></mesh>)}
			{/* lua de estúdio atrás dela: recorta a silhueta; some quando a câmera atravessa o arco */}
			<Brilho pos={[0, 2.9, -5]} tam={9} cor="#c23a86" op={0.62 * (s < T.casa ? 1 : s > T.noventa - 0.5 ? 1 : L(1 - (s - T.casa) / 0.45))} />
			<CameraCinema s={tt} />
			<Refletor s={tt} pos={[-3.0, 5.6, 1.6]} alvo={[0.1, 1.2, 0]} cor={OURO} op={0.42} />
			<Refletor s={tt + 3} pos={[3.1, 6.2, 0.6]} alvo={[-0.1, 1.2, 0]} cor={ROSA} op={0.42} />
			<Particulas s={tt} n={110} caixa={[[-5, 0, -9], [5, 8, 8]]} cor={OURO} tam={0.06} vel={[0.1, 0.12, 0]} op={0.7} />
			{s > T.noventa - 0.5 && <Premio s={s} T={T} />}
			{oficina && <Oficina s={s} T={T} />}
			{oficina && <Holograma s={s} T={T} />}
			{oficina && <Particulas s={s} n={120} caixa={[[-5, 0, -22], [5, 8, -9]]} cor={TURQ} tam={0.07} vel={[0.1, 0.25, 0]} op={0.7} />}
		</group>
	);
};
export {AMAR};

// melado-1919 · cenários: rua com a onda (gancho e emenda), o tanque, a tinta, o estouro, a armadilha no frio e o tribunal.
import React, {useMemo, useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {Brilho, D, Estrelas, Gente, L, Particulas, V3, eio, eo, lerp, rnd} from '../seca-1877/base';

export const FOG = ['#0d0806', '#0a0a14', '#120906', '#120805', '#060a14', '#0c0912'];
export const AMBAR = '#ffaa33';
export const CIANO = '#5fe3ff';
export const VERM = '#ff4a3a';

const Luzes: React.FC<{f?: number; frio?: string; quente?: string}> = ({f = 3.2, frio = CIANO, quente = '#ffdcae'}) => (
	<>
		<ambientLight intensity={1.0} color="#9a90c4" />
		<hemisphereLight args={['#7fb6ff', '#3a1a08', 0.9]} />
		<directionalLight position={[-8, 12, 10]} intensity={f} color={quente} />
		<directionalLight position={[10, 5, -10]} intensity={1.6} color={frio} />
		<directionalLight position={[2, 6, 14]} intensity={0.9} color="#ffb070" />
	</>
);
const Chao: React.FC<{cor?: string; grade?: string}> = ({cor = '#17100e', grade = '#6a3a18'}) => (
	<>
		<mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[300, 300]} /><meshStandardMaterial color={cor} roughness={0.9} /></mesh>
		<gridHelper args={[160, 64, grade, grade]} position={[0, 0.01, 0]} />
	</>
);
const Caixa: React.FC<{p: V3; t: V3; c: string; r?: V3; e?: string; m?: number; ro?: number}> = ({p, t, c, r, e = '#000', m = 0.1, ro = 0.75}) => (
	<mesh position={p} rotation={r}><boxGeometry args={t} /><meshStandardMaterial color={c} emissive={e} metalness={m} roughness={ro} /></mesh>
);

// casa de tijolos com janelas acesas
const Casa: React.FC<{p: V3; l: number; h: number; k: number; cai?: number}> = ({p, l, h, k, cai = 0}) => {
	const d = k % 2 ? 1 : -1;
	return (
		<group position={[p[0] + cai * 2.2 * d, p[1] - cai * 0.8, p[2] + cai * 5]} rotation={[cai * 0.7, cai * 0.8 * d, cai * 0.5 * d]}>
			<Caixa p={[0, h / 2, 0]} t={[l, h, 2.6]} c={['#6e2f22', '#54301f', '#3f2a3a'][k % 3]} />
			<mesh position={[0, h + 0.45, 0]} rotation={[0, Math.PI / 4, 0]} scale={[l * 0.74, 0.9, 1.9]}><coneGeometry args={[1, 1, 4]} /><meshStandardMaterial color="#231a20" roughness={0.8} /></mesh>
			{Array.from({length: Math.floor(h / 1.1) * 2}).map((_, i) => (
				<mesh key={i} position={[(i % 2 ? 1 : -1) * l * 0.22, 0.8 + Math.floor(i / 2) * 1.05, 1.31]}><planeGeometry args={[l * 0.2, 0.55]} /><meshBasicMaterial color={rnd(i, k) > 0.35 ? [2.4, 1.4, 0.45] : [0.08, 0.07, 0.1]} toneMapped={false} /></mesh>
			))}
		</group>
	);
};
const CASAS = Array.from({length: 18}, (_, i) => ({x: (i % 2 ? 1 : -1) * (4.3 + rnd(i, 1) * 0.9), z: 8 - Math.floor(i / 2) * 3.6, l: 2.6 + rnd(i, 2), h: 2.6 + rnd(i, 3) * 2.8}));
const Rua: React.FC<{frente?: number}> = ({frente = -999}) => (
	<>
		{CASAS.map((c, i) => <Casa key={i} p={[c.x, 0, c.z]} l={c.l} h={c.h} k={i} cai={eo((frente - c.z + 0.5) / 7)} />)}
		{[-2.7, 2.7].flatMap((x) => [6, -2, -10].map((z) => <group key={`${x}${z}`} position={[x, 0, z]}><Caixa p={[0, 1.4, 0]} t={[0.1, 2.8, 0.1]} c="#1c1c24" /><Brilho pos={[0, 2.9, 0]} tam={1.3} cor={AMBAR} /></group>))}
	</>
);

// a onda de melado: superfície que vem de z negativo até "frente"
export const Onda: React.FC<{s: number; frente: number; alt: number; larg?: number; y?: number}> = ({s, frente, alt, larg = 26, y = 0}) => {
	const geo = useMemo(() => {
		const g = new THREE.PlaneGeometry(1, 1, 90, 130);
		g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
		return g;
	}, []);
	const ref = useRef({s, frente, alt});
	ref.current = {s, frente, alt};
	useFrame(() => {
		const {s: t, frente: fr, alt: h} = ref.current;
		const p = geo.attributes.position as THREE.BufferAttribute, uv = geo.attributes.uv as THREE.BufferAttribute;
		for (let i = 0; i < p.count; i++) {
			const u = uv.getX(i), v = uv.getY(i), x = (u - 0.5) * larg;
			const lingua = Math.sin(x * 0.55 + t * 1.3) * 0.8 + Math.sin(x * 1.7 - t * 2.1) * 0.3;
			const d = v * 46; // distância atrás da frente
			const z = fr + lingua - d;
			const bico = Math.sqrt(L(d / 1.6));
			const crista = 1 + 0.45 * Math.exp(-Math.pow((d - 3.2) / 2.4, 2));
			const rug = Math.sin(x * 0.9 + z * 0.6 - t * 3) * 0.28 + Math.sin(x * 2.1 - z * 1.4 + t * 2.2) * 0.12;
			p.setXYZ(i, x, Math.max(0, h * bico * crista * (0.75 - 0.25 * v) + rug * bico), z);
			// veios claros e a crista acesa, para a onda ter volume
			const luz = Math.min(1, Math.exp(-Math.pow((d - 2.6) / 1.1, 2)) + Math.pow(Math.max(0, Math.sin(x * 1.4 + Math.sin(z * 0.8 + t) * 1.6)), 10) * 0.7 + Math.exp(-d * d * 3) * 0.8);
			(geo.attributes.color as THREE.BufferAttribute).setXYZ(i, 0.07 + 0.75 * luz, 0.018 + 0.27 * luz, 0.004 + 0.03 * luz);
		}
		p.needsUpdate = true;
		geo.attributes.color.needsUpdate = true;
		geo.computeVertexNormals();
	});
	return (
		<group position={[0, y, 0]}>
			<mesh geometry={geo} frustumCulled={false}><meshStandardMaterial vertexColors emissive="#220a00" metalness={0.45} roughness={0.16} side={THREE.DoubleSide} /></mesh>
		</group>
	);
};

// o tanque de aço com rebites; "tinta" sobe pintando de marrom
export const Tanque: React.FC<{p: V3; s: number; tinta: number; vaza: number; treme?: number}> = ({p, s, tinta, vaza, treme = 0}) => {
	const R = 3.6, H = 7.2;
	return (
		<group position={[p[0] + Math.sin(s * 47) * treme * 0.06, p[1], p[2]]}>
			<mesh position={[0, H / 2, 0]}><cylinderGeometry args={[R, R, H, 48]} /><meshStandardMaterial color="#7d8899" metalness={0.75} roughness={0.35} /></mesh>
			{tinta > 0.01 && <mesh position={[0, (H * tinta) / 2, 0]}><cylinderGeometry args={[R * 1.004, R * 1.004, H * tinta, 48, 1, true]} /><meshStandardMaterial color="#5b3013" emissive="#1d0d04" roughness={0.55} metalness={0.2} /></mesh>}
			{tinta > 0.01 && tinta < 0.99 && <mesh position={[0, H * tinta, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[R * 1.01, 0.05, 8, 64]} /><meshBasicMaterial color={[3, 1.6, 0.4]} toneMapped={false} /></mesh>}
			<mesh position={[0, H + 0.5, 0]}><coneGeometry args={[R * 1.04, 1, 48]} /><meshStandardMaterial color="#4c5464" metalness={0.7} roughness={0.4} /></mesh>
			{[[R * 1.35, [0.3, 1.8, 2.6]], [R * 1.9, [2.4, 1.1, 0.2]]].map(([r, c]) => <mesh key={r as number} position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r as number, 0.035, 8, 96]} /><meshBasicMaterial color={c as V3} toneMapped={false} /></mesh>)}
			{[1.2, 2.6, 4, 5.4, 6.8].map((y) => (
				<group key={y}>
					<mesh position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[R + 0.02, 0.06, 8, 64]} /><meshStandardMaterial color="#333947" metalness={0.8} /></mesh>
					{Array.from({length: 34}).map((_, i) => { const a = (i / 34) * Math.PI * 2; return <mesh key={i} position={[Math.sin(a) * (R + 0.06), y - 0.2, Math.cos(a) * (R + 0.06)]}><sphereGeometry args={[0.055, 8, 6]} /><meshStandardMaterial color="#c6cede" metalness={0.9} roughness={0.3} /></mesh>; })}
				</group>
			))}
			{vaza > 0.01 && [-0.75, -0.2, 0.35, 0.8].map((a, i) => {
				const y = 2.6 + (i % 3) * 1.35, x = Math.sin(a) * (R + 0.08), z = Math.cos(a) * (R + 0.08), u = (s * 0.8 + rnd(i, 4)) % 1;
				return (
					<group key={a}>
						<mesh position={[x, y - (y * vaza) / 2, z]}><cylinderGeometry args={[0.035, 0.08, y * vaza, 8]} /><meshStandardMaterial color="#6b2c06" emissive="#4a1c00" metalness={0.5} roughness={0.15} /></mesh>
						<mesh position={[x, y * (1 - u * u), z + 0.05]} scale={[1, 1.6, 1]}><sphereGeometry args={[0.13, 12, 10]} /><meshStandardMaterial color="#8a3d08" emissive="#6a2a00" roughness={0.1} metalness={0.4} /></mesh>
						<Brilho pos={[x, y, z + 0.1]} tam={0.8} cor={AMBAR} op={0.7} />
						<mesh position={[x, 0.04, z + 0.3]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.7 * vaza, 24]} /><meshStandardMaterial color="#4a1d06" metalness={0.6} roughness={0.1} /></mesh>
					</group>
				);
			})}
		</group>
	);
};

const Balde: React.FC<{p: V3}> = ({p}) => (
	<mesh position={p}><cylinderGeometry args={[0.24, 0.18, 0.34, 16]} /><meshStandardMaterial color="#aab2c0" metalness={0.8} roughness={0.35} /></mesh>
);
const Elevado: React.FC<{quebra: number; s: number}> = ({quebra, s}) => (
	<group position={[0, 0, -7]}>
		{Array.from({length: 9}).map((_, i) => { const x = -16 + i * 4, q = quebra * (Math.abs(x) < 5 ? 1 : 0); return <group key={i} position={[x, 0, 0]} rotation={[q * 0.5, 0, q * (x < 0 ? -0.35 : 0.35)]}><Caixa p={[0, 2, 0]} t={[0.3, 4, 0.3]} c="#3c4254" m={0.7} ro={0.4} /><Caixa p={[0, 4.15 - q * 1.2, 0]} t={[4, 0.3, 1.8]} c="#4a5268" m={0.7} ro={0.4} /></group>; })}
		<group position={[((s * 3) % 30) - 15, 5 - quebra * 1.6, 0]} rotation={[quebra * 0.4, 0, -quebra * 0.3]}>
			{[0, 1].map((i) => <group key={i} position={[i * -3.4, 0, 0]}><Caixa p={[0, 0, 0]} t={[3.1, 1.3, 1.4]} c="#24503f" e="#0c2019" />{[-1, -0.35, 0.3, 0.95].map((x) => <mesh key={x} position={[x, 0.15, 0.71]}><planeGeometry args={[0.45, 0.45]} /><meshBasicMaterial color={[2.4, 1.6, 0.6]} toneMapped={false} /></mesh>)}</group>)}
		</group>
	</group>
);

// 0 · a rua e a onda chegando (s negativo = emenda do fim: a onda ainda vem de longe)
export const RuaOnda: React.FC<{s: number; T: D}> = ({s}) => {
	const frente = -13 + Math.min(Math.max(s, -0.5), 9) * 2.35;
	return (
		<>
			<Luzes />
			<Estrelas centro={[0, 0, 0]} op={0.6} />
			<Chao />
			<Rua frente={frente} />
			<Onda s={s} frente={frente} alt={3.6} larg={11} />
			{[-3, 2.4].map((x, i) => <Gente key={x} pos={[x, 0, Math.max(frente, -6) + 6.5 + i]} rot={0.2 - i * 0.4} fase={s * 11 + i} tipo={i} cor="#6a3a48" />)}
			<Particulas s={s} n={120} caixa={[[-7, 0, -12], [7, 9, 10]]} cor={AMBAR} tam={0.09} vel={[0.1, 0.3, 0.6]} />
		</>
	);
};

// 1 · o bairro com o tanque gigante; depois o vazamento e os baldes
export const Bairro: React.FC<{s: number; T: D}> = ({s, T}) => {
	const vaza = eo((s - T.vazava + 0.6) / 1.4);
	return (
		<>
			<Luzes />
			<Estrelas centro={[0, 0, 0]} />
			<Chao grade="#23406a" />
			<Tanque p={[0, 0, -3]} s={s} tinta={0} vaza={vaza} treme={s > T.rangia && s < T.vazava ? 1 : 0} />
			{Array.from({length: 14}).map((_, i) => <Casa key={i} p={[(i % 2 ? 1 : -1) * (7 + rnd(i, 1) * 6), 0, -12 + Math.floor(i / 2) * 3]} l={2.4} h={2 + rnd(i, 3) * 2} k={i} />)}
			{s > T.moradores - 0.3 && [[-2.6, 0.3], [2.3, -0.3], [3.5, 0.6]].map(([x, r], i) => <group key={i}><Gente pos={[x, 0, 1.9 + i * 0.2]} rot={Math.PI + r} fase={s * 2 + i} tipo={i} cor="#6a4a78" anda={0.2} /><Balde p={[x * 0.82, 0.18, 1.3]} /></group>)}
			<Particulas s={s} n={90} caixa={[[-10, 0, -10], [10, 12, 8]]} cor="#9fc4ff" tam={0.07} vel={[0.2, 0.15, 0]} />
		</>
	);
};

// 2 · a tinta marrom cobrindo o vazamento
export const Pintura: React.FC<{s: number; T: D}> = ({s, T}) => {
	const tinta = eio((s - T.pintar + 0.1) / (T.ninguem - T.pintar + 0.6));
	const y = 0.3 + 7 * tinta;
	return (
		<>
			<Luzes f={2.6} />
			<Chao />
			<Tanque p={[0, 0, -3]} s={s} tinta={tinta} vaza={1 - eio((s - T.ninguem) / 0.8)} />
			{/* rolo de pintura */}
			<group position={[Math.sin(s * 4.2) * 2.2, y, 1.0]}>
				<mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.28, 0.28, 1.2, 24]} /><meshStandardMaterial color="#7a421c" emissive="#3a1a06" /></mesh>
				<Caixa p={[0, -0.75, 0.3]} t={[0.12, 1.3, 0.12]} c="#d9b07a" r={[0.45, 0, 0]} />
				<Brilho pos={[0, 0, 0.4]} tam={2.2} cor={AMBAR} op={0.5} />
			</group>
			<Particulas s={s} n={80} caixa={[[-6, 0, -4], [6, 9, 4]]} cor={AMBAR} tam={0.07} vel={[0, -0.6, 0]} />
		</>
	);
};

// 3 · o estouro: chapas voando, onda na rua, trem elevado entortando
export const Estouro: React.FC<{s: number; T: D}> = ({s, T}) => {
	const u = Math.max(0, s - T.estourou), antes = s < T.estourou;
	const frente = antes ? -30 : -14 + Math.pow(u, 1.15) * 3.6;
	const quebra = eo((s - T.trem + 0.1) / 0.7);
	return (
		<>
			<Luzes quente="#ffc890" />
			<Chao />
			{u < 1.1 && <Tanque p={[0, 0, -16]} s={s} tinta={1} vaza={1} treme={antes ? L((s - T.dia) / 1.5) * 2 : 3} />}
			{!antes && <Brilho pos={[0, 4, -12]} tam={8 + u * 18} cor={AMBAR} op={Math.max(0, 1 - u / 1.1)} />}
			{!antes && Array.from({length: 46}).map((_, i) => { const a = rnd(i, 1) * 6.283, v = 4 + rnd(i, 2) * 9; const yy = 4 + (rnd(i, 3) * 9 - 1) * u - 4.9 * u * u; return yy < -0.5 ? null : <Caixa key={i} p={[Math.cos(a) * v * u, yy, -16 + Math.abs(Math.sin(a)) * v * u]} t={[0.3 + rnd(i, 4), 0.08, 0.3 + rnd(i, 5) * 0.7]} c="#6a4a30" m={0.8} ro={0.3} r={[u * 5 * rnd(i, 6), u * 4, i]} />; })}
			<Rua frente={frente} />
			<Elevado quebra={quebra} s={s} />
			{!antes && <Onda s={s} frente={frente} alt={3.3} larg={13} />}
			<Particulas s={s} n={160} caixa={[[-10, 0, -16], [10, 10, 10]]} cor={AMBAR} tam={0.1} vel={[0.2, 0.2, antes ? 0.2 : 4]} />
		</>
	);
};

// 4 · a armadilha: melado grosso no frio, neve, coisas presas
export const Armadilha: React.FC<{s: number; T: D}> = ({s, T}) => {
	const u = eio((s - T.quem + 0.3) / 2.4);
	return (
		<>
			<Luzes frio="#8fd4ff" quente="#cfe4ff" />
			<Estrelas centro={[0, 0, 0]} />
			<Onda s={s * 0.12} frente={16} alt={0.7} larg={34} />
			{[[-3.2, -5, 0.5], [3.4, -8, -0.4], [-1.6, -11, 0.2]].map(([x, z, r], i) => <Casa key={i} p={[x * 1.4, -1.4 - i * 0.2, z]} l={2.6} h={3} k={i} cai={0} />)}
			{/* roda de carroça e caixotes afundando */}
			<mesh position={[1.7, 0.75 - u * 0.4, 0.5]} rotation={[0.3, -0.4, s * 0.05]}><torusGeometry args={[0.9, 0.11, 10, 32]} /><meshStandardMaterial color="#8a5a30" emissive="#2a1808" /></mesh>
			{[0, 1, 2, 3].map((i) => <Caixa key={i} p={[1.7, 0.75 - u * 0.4, 0.5]} t={[1.8, 0.09, 0.09]} c="#8a5a30" r={[0.3, -0.4, (i * Math.PI) / 4 + s * 0.05]} />)}
			<Caixa p={[-2, 0.55 - u * 0.3, -0.5]} t={[1, 1, 1]} c="#a06c38" r={[0.3, 0.7, 0.25]} />
			<Gente pos={[-0.1, -0.15 - u * 0.75, -0.6]} rot={0.3} fase={s * 2.2} tipo={1} cor="#8a5a6a" anda={0.3} esc={1.25} />
			<Particulas s={s} n={320} caixa={[[-9, 0, -12], [9, 10, 8]]} cor="#eaf6ff" tam={0.09} vel={[0.3, -0.9, 0]} />
		</>
	);
};

// 5 · o tribunal: balança pendendo, pilhas de papel, martelo
export const Tribunal: React.FC<{s: number; T: D}> = ({s, T}) => {
	const pende = eio((s - T.decisao + 0.2) / 0.9);
	const bate = s > T.culpa - 0.25 ? eio((s - T.culpa + 0.25) / 0.22) : 0;
	const bomba = s > T.bomba - 0.3 && s < T.seis;
	return (
		<>
			<Luzes frio="#a07bff" />
			<Chao cor="#14101e" grade="#3b2a66" />
			{[-7, -4.2, 4.2, 7].map((x) => <group key={x} position={[x, 0, -6]}><mesh position={[0, 3.6, 0]}><cylinderGeometry args={[0.55, 0.65, 7.2, 20]} /><meshStandardMaterial color="#8a84a0" roughness={0.6} /></mesh><Caixa p={[0, 7.4, 0]} t={[1.6, 0.4, 1.6]} c="#8a84a0" /></group>)}
			<Caixa p={[0, 0.8, -2]} t={[6, 1.6, 1.4]} c="#4a2a18" />
			<group position={[0, 1.6, -2]}>
				<mesh position={[0, 1.5, 0]}><cylinderGeometry args={[0.08, 0.14, 3, 16]} /><meshStandardMaterial color="#e0b04a" metalness={0.9} roughness={0.25} /></mesh>
				<group position={[0, 3, 0]} rotation={[0, 0, -pende * 0.33 + Math.sin(s * 2) * 0.03 * (1 - pende)]}>
					<Caixa p={[0, 0, 0]} t={[4.2, 0.12, 0.12]} c="#e0b04a" m={0.9} ro={0.25} />
					{[-2, 2].map((x) => <group key={x} position={[x, 0, 0]} rotation={[0, 0, pende * 0.33]}><Caixa p={[0, -0.6, 0]} t={[0.03, 1.2, 0.03]} c="#e0b04a" /><mesh position={[0, -1.25, 0]}><cylinderGeometry args={[0.75, 0.5, 0.18, 28]} /><meshStandardMaterial color="#e0b04a" metalness={0.9} roughness={0.25} /></mesh></group>)}
					<mesh position={[2, -0.85, 0]}><sphereGeometry args={[0.45, 20, 14]} /><meshStandardMaterial color="#6b2c06" metalness={0.6} roughness={0.15} emissive="#3a1500" /></mesh>
				</group>
			</group>
			{/* bomba desenhada: a desculpa */}
			{bomba && <group position={[-1.7, 2.3, 0]} scale={eo((s - T.bomba + 0.3) / 0.3)}><mesh><sphereGeometry args={[0.55, 24, 18]} /><meshStandardMaterial color="#14141c" metalness={0.7} roughness={0.25} /></mesh><Caixa p={[0.25, 0.6, 0]} t={[0.08, 0.45, 0.08]} c="#b98a4a" r={[0, 0, -0.5]} /><Brilho pos={[0.4, 0.85, 0.1]} tam={1 + 0.4 * Math.sin(s * 30)} cor={AMBAR} /><Brilho pos={[0, 0, 0.7]} tam={2} cor={VERM} op={0.35} /></group>}
			{/* martelo */}
			<group position={[2.1, 2.3, -0.9]} rotation={[0, 0, 0.9 - bate * 1.35]}>
				<Caixa p={[-0.7, 0, 0]} t={[1.4, 0.16, 0.16]} c="#8a5a30" />
				<mesh position={[-1.45, 0, 0]}><cylinderGeometry args={[0.28, 0.28, 0.8, 20]} /><meshStandardMaterial color="#6a3a1c" roughness={0.4} /></mesh>
			</group>
			{bate > 0.9 && <Brilho pos={[0.8, 1.8, -0.8]} tam={5} cor={AMBAR} op={Math.max(0, 1 - (s - T.culpa) * 1.6)} />}
			{Array.from({length: 40}).map((_, i) => <Caixa key={i} p={[(i % 2 ? 1 : -1) * (3.6 + (i % 4) * 0.5), 0.08 + Math.floor(i / 8) * 0.13, -0.4 + (i % 3) * 0.2]} t={[0.7, 0.1, 0.9]} c="#d8d0bc" r={[0, rnd(i, 2) * 0.5, 0]} />)}
			<Particulas s={s} n={80} caixa={[[-6, 0, -6], [6, 8, 3]]} cor="#c9b0ff" tam={0.07} vel={[0.05, 0.2, 0]} />
		</>
	);
};
export const lerpV = lerp;

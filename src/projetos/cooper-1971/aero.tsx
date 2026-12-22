// cooper-1971 · em terra e a bordo: aeroporto à noite (Portland/Seattle), pista de decolagem e a cabine do 727.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Brilho, D, L, Letreiro, V3, eio, eo, lerp, rnd} from '../seca-1877/base';
import {AMBAR, AZUL, Aviao, Boneco, Chuva, Maco, Maleta, Mt, Nuvens, Paraquedas, RUBRO, SENTADO, Saco, VERDE, andar} from './base';

export const XA = 1000, XP = 1500, XC = 2000;
const O = new THREE.Object3D();
const TERNOS = ['#2c3b5a', '#5a3a30', '#3a4a3a', '#6a5a3e', '#4a3558', '#23303c', '#7a4a3a', '#3e5a6a'];
const CABELOS = ['#17120f', '#4a2c18', '#7a5a34', '#2a2020', '#8a8078'];
const PELES = ['#c9956f', '#e0b08a', '#8a5a3e', '#d4a07a'];

// avião parado em diagonal: a porta da frente fica virada para a câmera
const POSA: V3 = [-7, 3.45, -20], ROTA = Math.PI + 0.62;
const doAviao = (x: number, y: number, z: number): V3 => { const c = Math.cos(ROTA), n = Math.sin(ROTA); return [POSA[0] + x * c + z * n, POSA[1] + y, POSA[2] - x * n + z * c]; };
// escada móvel encostada na porta dianteira
const TOPO = doAviao(1.95, -0.85, -14.2), DIR = new THREE.Vector3(Math.cos(ROTA), 0, -Math.sin(ROTA));
const PE_E: V3 = [TOPO[0] + DIR.x * 4.6, 0, TOPO[2] + DIR.z * 4.6];
export const ESCADA = {topo: TOPO, pe: PE_E};
const RUMO = Math.atan2(-DIR.x, -DIR.z); // subindo
const naEscada = (k: number): V3 => [lerp(PE_E[0], TOPO[0], k), Math.floor(L(k) * 11) / 11 * TOPO[1], lerp(PE_E[2], TOPO[2], k)];

const Patio: React.FC<{s: number; nome: string; cor: string; espelho?: boolean; letra?: number}> = ({s, nome, cor, espelho, letra = 1}) => (
	<group>
		<Aviao s={s} pos={POSA} rot={[0, ROTA, 0]} trem jato={0.25} porta={0} />
		<mesh position={doAviao(1.9, 0.15, -14.2)} rotation={[0, ROTA + Math.PI / 2, 0]}><planeGeometry args={[1, 2]} /><meshBasicMaterial color={[1.0, 0.68, 0.32]} toneMapped={false} side={THREE.DoubleSide} /></mesh>
		<group position={[0, 0, 0]}>
			{Array.from({length: 12}).map((_, i) => { const k = i / 11; return <mesh key={i} position={[lerp(PE_E[0], TOPO[0], k), k * TOPO[1] - 0.06, lerp(PE_E[2], TOPO[2], k)]} rotation={[0, RUMO, 0]}><boxGeometry args={[1.5, 0.1, 0.44]} /><Mt c="#c8d2e6" e="#ffc46b" ei={0.12} /></mesh>; })}
			{[-1, 1].map((d) => {
				const len = Math.hypot(4.6, TOPO[1]), lx = Math.cos(RUMO) * 0.78 * d, lz = -Math.sin(RUMO) * 0.78 * d;
				return [0.95, -0.12].map((h) => <mesh key={`${d}${h}`} position={[(PE_E[0] + TOPO[0]) / 2 + lx, TOPO[1] / 2 + h, (PE_E[2] + TOPO[2]) / 2 + lz]} rotation={new THREE.Euler(-Math.atan2(TOPO[1], 4.6), RUMO, 0, 'YXZ')}><boxGeometry args={[0.07, h > 0 ? 0.07 : 0.28, len]} /><Mt c={h > 0 ? '#f2f5fb' : '#d2a23a'} e={h > 0 ? '#ffffff' : '#ffb030'} ei={0.04} /></mesh>);
			})}
			<mesh position={[(PE_E[0] + TOPO[0] * 2) / 3, TOPO[1] * 0.3, (PE_E[2] + TOPO[2] * 2) / 3]} rotation={[0, RUMO, 0]}><boxGeometry args={[1.2, TOPO[1] * 0.6, 1.8]} /><Mt c="#3a455c" /></mesh>
		</group>
		{/* terminal */}
		<group position={[0, 0, -72]}>
			<mesh position={[0, 5, 0]}><boxGeometry args={[130, 10, 12]} /><Mt c="#27304a" /></mesh>
			<mesh position={[0, 10.4, 1.5]}><boxGeometry args={[136, 0.9, 17]} /><Mt c="#48557a" /></mesh>
			{Array.from({length: 34}).map((_, i) => <mesh key={i} position={[(i - 16.5) * 3.7, 5.2, 6.1]}><planeGeometry args={[3.1, 6.2]} /><meshBasicMaterial color={rnd(i, 80) > 0.16 ? [1.15, 0.72, 0.3] : [0.15, 0.2, 0.34]} toneMapped={false} /></mesh>)}
			{!espelho && Array.from({length: 26}).map((_, i) => <mesh key={i} position={[(i - 13) * 4.6 + rnd(i, 81) * 2, 3.1, 6.2]}><capsuleGeometry args={[0.32, 1.1, 4, 8]} /><meshBasicMaterial color="#1a1420" /></mesh>)}
			<Letreiro texto={nome} tam={5} pos={[-2, 13.2, 7]} cor={cor} forca={1.1} prof={0.14} op={letra} />
			<group position={[-17, 0, -4]}>
				<mesh position={[0, 13, 0]}><cylinderGeometry args={[1.7, 2.4, 26, 14]} /><Mt c="#333f5e" /></mesh>
				<mesh position={[0, 27.6, 0]}><cylinderGeometry args={[4.4, 3.1, 3.6, 14]} /><meshBasicMaterial color={[0.5, 1.15, 1.3]} toneMapped={false} /></mesh>
				<mesh position={[0, 29.8, 0]}><cylinderGeometry args={[4.9, 4.9, 0.8, 14]} /><Mt c="#48557a" /></mesh>
				<Brilho pos={[0, 32, 0]} tam={3 + 9 * Math.pow(Math.max(0, Math.sin(s * 3)), 6)} cor="#ff4a5a" op={0.9} />
			</group>
		</group>
		{Array.from({length: 24}).map((_, i) => { const x = (i % 2 ? 1 : -1) * (13 + (i % 3) * 0.2), z = 22 - Math.floor(i / 2) * 7; return <group key={i}><mesh position={[x, 0.2, z]}><sphereGeometry args={[0.16, 10, 8]} /><meshBasicMaterial color={[0.5, 1.2, 3.4]} toneMapped={false} /></mesh><Brilho pos={[x, 0.25, z]} tam={2.4} cor={AZUL} op={0.7} /></group>; })}
		{[-1, 1].map((d) => <group key={d} position={[d * 21, 0, -46]}><mesh position={[0, 8, 0]}><cylinderGeometry args={[0.16, 0.24, 16, 8]} /><Mt c="#4a5878" /></mesh><mesh position={[0, 16, 0.3]}><boxGeometry args={[3.4, 0.8, 0.5]} /><meshBasicMaterial color={[2.4, 2.2, 1.7]} toneMapped={false} /></mesh><Brilho pos={[0, 16, 1]} tam={15} cor="#ffe2b0" op={0.55} /></group>)}
	</group>
);

const Resgate: React.FC<{s: number; T: D}> = ({s, T}) => {
	const N = 100; // 10.000 notas de 20 = 100 maços de 100
	const ms = useMemo(() => Array.from({length: N}, (_, i) => { let c = 0, k = i; const l = [[6, 5], [5, 4], [4, 4], [4, 3], [3, 3], [3, 1]]; while (k >= l[c][0] * l[c][1]) { k -= l[c][0] * l[c][1]; c++; if (c >= l.length) { c = l.length - 1; k = k % 3; break; } } const [a, b] = l[c]; return [((k % a) - (a - 1) / 2) * 0.98, 0.16 + c * 0.32, (Math.floor(k / a) - (b - 1) / 2) * 0.5] as V3; }), []);
	return (
		<group position={[0, 0, 9]}>
			{ms.map((p, i) => { const k = L((s - (T.exige - 0.05 + (i / N) * 1.15)) / 0.3); return k > 0 ? <group key={i} position={[p[0], p[1] + Math.pow(1 - k, 2) * 9, p[2]]} rotation={[0, (rnd(i, 82) - 0.5) * 0.14, (1 - k) * 1.4]} scale={[0.93, 1.85, 1.06]}><Maco pos={[0, 0, 0]} /></group> : null; })}
			<Brilho pos={[0, 1, -1.8]} tam={11} cor={VERDE} op={0.28 * L((s - T.exige) / 1)} />
			{[-1.75, -0.58, 0.58, 1.75].map((x, i) => { const k = L((s - (T.quatro - 0.05 + i * 0.13)) / 0.26), q = Math.max(0, Math.sin(L((s - T.quatro - i * 0.13 - 0.2) / 0.3) * Math.PI)) * 0.12; return k > 0 ? <Paraquedas key={x} pos={[x, 0.62 + Math.pow(1 - k, 2) * 7 - q * 0.3, 2.7]} rot={[-0.16, (x > 0 ? -1 : 1) * 0.12, (1 - k) * 0.8]} esc={1.4} cor={i < 2 ? '#7c8050' : '#4d6a8c'} /> : null; })}
			<spotLight position={[0, 11, 7]} angle={0.55} penumbra={0.6} intensity={210} distance={30} color="#eafff2" target-position={[XA, 0, 9]} />
			<pointLight position={[0, 5, 6]} intensity={60} distance={16} color="#e8fff4" />
		</group>
	);
};

export const Aeroporto: React.FC<{s: number; T: D; seattle: boolean}> = ({s, T, seattle}) => {
	const nome = seattle ? 'SEATTLE' : 'PORTLAND', cor = seattle ? VERDE : AZUL, letra = seattle ? L((s - T.seattle + 0.2) / 0.3) : 1;
	const pt = <Patio s={s} nome={nome} cor={cor} letra={letra} />;
	// Portland: ele atravessa o pátio e sobe a escada
	const ini: V3 = [-2.6, 0, 9], a = L((s - T.nov) / (T.diz + 0.35 - T.nov)), b = L((s - T.diz - 0.35) / (T.voo + 0.1 - T.diz - 0.35));
	const hp: V3 = a < 1 ? [lerp(ini[0], PE_E[0], a), 0, lerp(ini[2], PE_E[2], a)] : naEscada(b * 0.92);
	const virado = a < 1 ? Math.atan2(PE_E[0] - ini[0], PE_E[2] - ini[2]) : RUMO;
	return (
		<group position={[XA, 0, 0]}>
			<hemisphereLight args={['#7f98e6', '#20263a', 1.15]} />
			<directionalLight position={[-24, 30, 34]} intensity={1.8} color="#b4c8ff" />
			<directionalLight position={[0, 14, -60]} intensity={1.6} color={AMBAR} />
			<pointLight position={[TOPO[0] - 1.5, 6, TOPO[2] + 4]} intensity={40} distance={24} color="#ffd9a0" />
			{pt}
			{/* chão molhado: o pátio espelhado por baixo de um piso escuro semitransparente */}
			<group scale={[1, -1, 1]}><Patio s={s} nome={nome} cor={cor} espelho letra={letra} /></group>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}><planeGeometry args={[400, 300]} /><meshStandardMaterial color="#0a0f1e" roughness={0.6} transparent opacity={0.8} /></mesh>
			{[-1, 0, 1].map((d) => <mesh key={d} rotation={[-Math.PI / 2, 0, d * 0.0]} position={[d * 9 - 2, 0.02, -4]}><planeGeometry args={[0.28, 70]} /><meshBasicMaterial color={d ? '#6b5a22' : '#b8942e'} /></mesh>)}
			{!seattle && <group><Boneco pos={hp} rot={[0, virado, 0]} terno="#2a3040" oculos luz={0.3} pose={{...andar(s * 7.6, 0.95), ...(a >= 1 ? {pE: -0.3 - 0.45 * Math.sin(s * 8), jE: 0.7, pD: -0.3 + 0.45 * Math.sin(s * 8), jD: 0.7} : {})}} maoD={<Maleta pos={[0, -0.13, 0]} rot={[Math.PI / 2, 0, Math.PI / 2]} />} /><pointLight position={[hp[0] - 1.5, hp[1] + 3, hp[2] + 2.6]} intensity={16} distance={8} color="#d8e4ff" /></group>}
			{seattle && <Resgate s={s} T={T} />}
			{seattle && s > T.seattle - 0.3 && s < T.solta + 0.5 && (() => { const k = L((s - T.seattle + 0.2) / 2); const p: V3 = k < 0.45 ? [lerp(-1.5, PE_E[0], k / 0.45), 0, lerp(4, PE_E[2], k / 0.45)] : naEscada((k - 0.45) / 0.55); return <Boneco pos={p} rot={[0, k < 0.45 ? Math.atan2(PE_E[0] + 1.5, PE_E[2] - 4) : RUMO, 0]} terno="#c8a03a" calca="#2a3348" gravata={null} pose={{...andar(s * 9), bD: [-0.3, 0, 0.35], cD: -0.9}} maoD={<Saco pos={[0, -0.24, 0.05]} esc={1.15} />} luz={0.2} />; })()}
			{seattle && s > T.solta - 0.6 && Array.from({length: 35}).map((_, i) => {
				const u = (s - T.solta + 0.55) * 3.6 - i * 0.72 + 0.6; // 35 passageiros em fila: descem e atravessam o pátio
				if (u < 0) return null;
				const des = L(u / 4.2), v = Math.max(0, u - 4.2), lado = (rnd(i, 83) - 0.5) * 2.2;
				const p: V3 = des < 1 ? naEscada(1 - des) : [PE_E[0] + DIR.x * v * 0.5 + v * 0.12 + lado * L(v / 3), 0, PE_E[2] + v * 0.95];
				const m = i % 3 === 1;
				return <Boneco key={i} pos={p} rot={[0, des < 1 ? RUMO + Math.PI : -0.2, 0]} terno={TERNOS[i % 8]} calca={TERNOS[(i + 3) % 8]} pele={PELES[i % 4]} cabelo={CABELOS[i % 5]} gravata={m ? null : ['#7a2030', '#20406a', '#6a5a20'][i % 3]} saia={m} pose={andar(s * 8.5 + i * 1.9)} esc={0.94 + rnd(i, 84) * 0.1} luz={0.16} />;
			})}
			<Chuva q={s} n={260} centro={[0, 5, 8]} meia={[11, 6, 14]} vel={[-1.2, -15, 0.5]} op={0.3} comp={0.7} />
			<Nuvens q={s} n={18} caixa={[[-110, 34, -150], [110, 62, -80]]} vel={[1.5, 0, 0]} tam={[24, 50]} cor="#33457a" op={0.6} />
		</group>
	);
};

// decolagem: pista em -z, câmera atrás
export const Pista: React.FC<{s: number; T: D}> = ({s, T}) => {
	const luzes = useMemo(() => {
		const g = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({toneMapped: false}), 240);
		for (let i = 0; i < 240; i++) {
			const f = i % 4, z = 60 - Math.floor(i / 4) * 9;
			O.position.set([-15, 15, -0.01, 0.01][f] * 1, 0.2, z); O.rotation.set(0, 0, 0); O.scale.setScalar(f > 1 ? 0.7 : 1.2); O.updateMatrix(); g.setMatrixAt(i, O.matrix);
			g.setColorAt(i, f > 1 ? new THREE.Color(2.2, 2, 1.5) : new THREE.Color(0.7, 1.4, 3.6));
		}
		g.frustumCulled = false;
		return g;
	}, []);
	const u = s - T.decola, z = -6 - 34 * u - 8 * u * u, h = 3.45 + 9 * Math.pow(Math.max(0, u - 0.35), 1.7);
	return (
		<group position={[XP, 0, 0]}>
			<hemisphereLight args={['#7f98e6', '#20263a', 1.2]} />
			<directionalLight position={[-14, 24, 40]} intensity={2} color="#b4c8ff" />
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -300]}><planeGeometry args={[700, 900]} /><Mt c="#0c1424" r={0.8} /></mesh>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -250]}><planeGeometry args={[34, 700]} /><Mt c="#1a2238" r={0.45} /></mesh>
			{Array.from({length: 34}).map((_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 40 - i * 14]}><planeGeometry args={[0.8, 7]} /><meshBasicMaterial color="#aab4cc" /></mesh>)}
			<primitive object={luzes} />
			{Array.from({length: 60}).map((_, i) => <mesh key={i} position={[(i % 2 ? 1 : -1) * (34 + rnd(i, 85) * 40), 5, 20 - i * 6]}><coneGeometry args={[3.4, 11 + rnd(i, 86) * 7, 7]} /><Mt c="#0f2030" /></mesh>)}
			<Aviao s={s} pos={[0, h, z]} rot={[0.03 + 0.17 * eio((u - 0.1) / 0.6), 0, 0]} trem={u < 0.9} jato={1.5} />
			<Brilho pos={[0, h + 1.5, z + 21]} tam={16} cor="#ff9a5a" op={0.45} />
			<Chuva q={s} n={260} centro={[0, h + 2, z + 34]} meia={[10, 8, 14]} vel={[-1, -14, 26]} op={0.4} />
			<Nuvens q={s} n={46} caixa={[[-120, 26, -330], [120, 70, 0]]} vel={[0, 0, 12]} tam={[26, 60]} cor="#40548c" op={0.75} />
		</group>
	);
};

// ---------------------------------------------------------------- cabine (corredor em -z; quem está sentado olha para +z)
const FIL = 13, ZF = (i: number) => -i * 1.0;
export const COOPER: V3 = [-1.06, 0, ZF(12)];
const Poltrona: React.FC<{pos: V3; cor: string}> = ({pos, cor}) => (
	<group position={pos}>
		<mesh position={[0, 0.42, 0.02]}><boxGeometry args={[0.47, 0.16, 0.5]} /><Mt c={cor} r={0.85} /></mesh>
		<mesh position={[0, 0.82, -0.27]} rotation={[-0.14, 0, 0]}><capsuleGeometry args={[0.2, 0.42, 6, 14]} /><Mt c={cor} r={0.85} /></mesh>
		<mesh position={[0, 0.76, -0.25]} rotation={[-0.14, 0, 0]}><boxGeometry args={[0.45, 0.68, 0.13]} /><Mt c={cor} r={0.85} /></mesh>
		<mesh position={[0, 1.08, -0.225]} rotation={[-0.14, 0, 0]}><boxGeometry args={[0.32, 0.2, 0.13]} /><Mt c="#e9e4d6" /></mesh>
		{[-1, 1].map((d) => <mesh key={d} position={[d * 0.25, 0.62, 0.02]}><boxGeometry args={[0.05, 0.06, 0.44]} /><Mt c="#2a2f3e" /></mesh>)}
		<mesh position={[0, 0.17, 0]}><boxGeometry args={[0.38, 0.34, 0.3]} /><Mt c="#1a1e2a" /></mesh>
	</group>
);
export const Cabine: React.FC<{s: number; T: D; luz: number}> = ({s, T, luz}) => {
	const entrega = eio((s - T.bilhete + 0.75) / 0.45), volta = eio((s - T.bomba + 0.15) / 0.4), abre = eo((s - T.bomba - 0.35) / 0.55), verm = L((s - T.bomba - 0.3) / 0.4);
	const susto = eo((s - T.bomba - 0.1) / 0.3);
	return (
		<group position={[XC, 0, 0]}>
			<hemisphereLight args={['#ffe2b8', '#3a2c34', lerp(0.95, 0.4, verm)]} />
			<pointLight position={[0, 1.95, -3]} intensity={5} distance={8} color="#ffd9a0" />
			<pointLight position={[0.1, 2.0, -10.2]} intensity={lerp(7, 3, verm)} distance={6} color="#ffe0b0" />
			{verm > 0 && <pointLight position={[-1.0, 1.15, -11.35]} intensity={5 * verm * (0.85 + 0.15 * Math.sin(s * 14))} distance={5} color="#ff2038" />}
			<mesh position={[0, 0.95, -6]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1.86, 1.86, 18, 48, 1, true]} /><Mt c="#cfc7b8" r={0.8} lado={THREE.BackSide} /></mesh>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -6]}><planeGeometry args={[3.6, 18]} /><Mt c="#33406a" r={0.95} /></mesh>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -6]}><planeGeometry args={[0.44, 18]} /><Mt c="#7a2436" r={0.95} /></mesh>
			<mesh position={[0, 1.1, -13.1]}><planeGeometry args={[3.7, 3.4]} /><Mt c="#8a7c70" /></mesh>
			<mesh position={[0, 0.95, -13.05]}><planeGeometry args={[0.78, 1.9]} /><Mt c="#5a6a8a" /></mesh>
			<mesh position={[0, 2.12, -13.0]}><planeGeometry args={[0.62, 0.17]} /><meshBasicMaterial color={[2.2, 0.35, 0.3]} toneMapped={false} /></mesh>
			<mesh position={[0, 2.72, -6]}><boxGeometry args={[0.5, 0.03, 18]} /><meshBasicMaterial color={[lerp(1.5, 0.5, verm), lerp(1.15, 0.1, verm), lerp(0.7, 0.1, verm)]} toneMapped={false} /></mesh>
			{[-1, 1].map((d) => (
				<group key={d}>
					<mesh position={[d * 1.32, 1.98, -6]} rotation={[0, 0, d * 0.42]}><boxGeometry args={[0.72, 0.3, 17.6]} /><Mt c="#e6dfd0" r={0.6} /></mesh>
					<mesh position={[d * 1.0, 1.79, -6]}><boxGeometry args={[0.05, 0.03, 17.6]} /><meshBasicMaterial color={[1.3, 0.95, 0.5]} toneMapped={false} /></mesh>
					{Array.from({length: 16}).map((_, i) => <group key={i} position={[d * 1.835, 1.18, 0.6 - i * 0.92]} rotation={[0, -d * Math.PI / 2, 0]}><mesh><planeGeometry args={[0.34, 0.46]} /><Mt c="#f1eadc" /></mesh><mesh position={[0, 0, 0.012]}><planeGeometry args={[0.23, 0.34]} /><meshBasicMaterial color={[0.1 + luz * 1.6, 0.17 + luz * 2, 0.42 + luz * 2.6]} toneMapped={false} /></mesh></group>)}
				</group>
			))}
			{Array.from({length: FIL}).map((_, f) => [-1.55, -1.06, -0.57, 0.57, 1.06, 1.55].map((x, c) => (f === 11 && c < 3) ? null : <Poltrona key={`${f}${c}`} pos={[x, 0, ZF(f)]} cor={c < 3 ? '#9c3a3f' : '#34589a'} />))}
			{Array.from({length: 26}).map((_, i) => { const f = 1 + (i % 9), c = Math.floor(rnd(i, 87) * 6); const x = [-1.55, -1.06, -0.57, 0.57, 1.06, 1.55][(c + i * 2) % 6]; const m = i % 3 === 1; return <Boneco key={i} pos={[x, -0.44, ZF(f) - 0.05]} pose={{...SENTADO, cab: [0, (rnd(i, 88) - 0.5) * 0.9, 0]}} terno={TERNOS[i % 8]} pele={PELES[i % 4]} cabelo={CABELOS[(i + 1) % 5]} gravata={m ? null : '#5a2030'} saia={m} />; })}
			{/* ele, na última fileira */}
			<Boneco pos={[COOPER[0], -0.42, COOPER[2] - 0.03]} terno="#1b1e28" oculos luz={0.12} pose={{...SENTADO, cab: [0, 0.42 * entrega * (1 - volta), 0], bE: [lerp(-0.45, -1.15, entrega * (1 - volta)), 0, lerp(-0.05, 0.6, entrega * (1 - volta))], cE: lerp(-0.95, -0.2, entrega * (1 - volta)), bD: [lerp(-0.45, -1.15, entrega * (1 - volta)), 0, lerp(0.05, 0.62, entrega * (1 - volta))], cD: lerp(-0.95, -0.25, entrega * (1 - volta))}} maoD={entrega * (1 - volta) > 0.05 ? <mesh position={[0, -0.05, 0.03]} rotation={[0.4, 0, 0]}><planeGeometry args={[0.13, 0.09]} /><meshBasicMaterial color={[1.5, 1.45, 1.3]} toneMapped={false} side={THREE.DoubleSide} /></mesh> : null} />
			<Maleta pos={[COOPER[0], 0.6, COOPER[2] + 0.36]} rot={[0.1, 0, 0]} abre={abre} esc={0.95} />
			{verm > 0 && <Brilho pos={[COOPER[0], 0.85, COOPER[2] + 0.4]} tam={2.1} cor={RUBRO} op={0.4 * verm} />}
			{/* comissária */}
			<Boneco pos={[lerp(0.02, 0.14, susto), 0, ZF(11) - 0.35]} rot={[0, -1.75, 0]} terno="#b5203a" calca="#b5203a" pele="#e0b08a" cabelo="#6a3a1c" saia gravata={null} quepe="#b5203a" pose={{tronco: lerp(0.18, -0.1, susto), bE: [lerp(-0.6, -1.5, susto), 0, -0.15], cE: lerp(-0.9, -1.9, susto), bD: [lerp(-0.7 * entrega, -1.5, susto), 0, 0.15], cD: lerp(-0.7, -1.9, susto), cab: [0.25, 0, 0]}} luz={0.12} />
		</group>
	);
};

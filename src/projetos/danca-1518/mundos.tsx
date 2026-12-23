// danca-1518 · cenários: a rua (gancho e chamada), a cidade-maquete, o palco no mercado, a subida ao santuário e a causa.
// A orquestra (danca.tsx) monta só o que está em cena.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Brilho, D, Estrelas, L, Letreiro, Particulas, V3, eio, eo, lerp, rnd} from '../seca-1877/base';
import {Ceu} from '../estrela-belem/kit';
import {COBRE, CAIDO, Calcada, Carroca, Casa, Casas, Catedral, Charamela, Dancarino, Fita, LINHO, Lanceta, Lua, Lugar, Multidao, Nota, PARADO, PINT, Pessoa, Pose, ROUPAS, RUBI, Rosacea, Roupa, Santo, Sapato, Tambor, Tocha, VITRAL, Viela, Xis, danca, geoCenteio, junta, luzMat, mat, mist, pint} from './kit';

export const X1 = 1000, X2 = 2000, X3 = 3000, X4 = 4000;
export const CURA = -30, LUTO = 30; // no mundo 2: o decreto e a fila de sapatos
export const NAVE = 70; // no mundo 3: dentro do santuário
export const ONDA = 14, TRIO = 32.5, FIOS = 54; // no mundo 4
const TROF = ROUPAS[0];
const olha = (x: number, z: number, a: number, b: number) => Math.atan2(a - x, b - z);
const volta = (s: number, per = 2.6) => { const t = s / per, f = Math.floor(t); return (f + eio((t - f - 0.52) / 0.48)) * Math.PI * 2; };
const cor = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const Brasas: React.FC<{s: number; c?: V3; n?: number; cor?: string; op?: number}> = ({s, c = [0, 0, 0], n = 150, cor: k = '#ff8a5a', op = 0.8}) => <Particulas s={s} n={n} caixa={[[c[0] - 9, c[1], c[2] - 12], [c[0] + 9, c[1] + 11, c[2] + 8]]} cor={k} tam={0.09} vel={[0.25, 0.55, 0.1]} op={op} />;

// ================================================================ gancho e chamada: ela dança na rua
const RUA: Casa[] = [
	...[-1, 1].flatMap((d) => [3.4, 0, -3.5, -7, -10.6, -14.2].map((z, i) => ({x: d * (5.9 + (i % 2) * 0.3), z, rot: -d * Math.PI / 2, w: 3.2, h: 5.4 + rnd(i, d + 3) * 1.6, d: 3.4, sd: i * 7 + d * 3 + 20}))),
	...[-8.2, -4.6, 4.8, 8.4].map((x, i) => ({x, z: -19 - (i % 2), rot: 0, w: 3.3, h: 5.6 + rnd(i, 8) * 1.2, d: 3.4, sd: i * 5 + 71})),
];
const MULT0: Lugar[] = Array.from({length: 150}, (_, i) => {
	const f = Math.floor(i / 9), c = i % 9, z = -2.0 - f * 0.85 + (rnd(i, 1) - 0.5) * 0.4, x = (c - 4) * 0.92 + (rnd(i, 2) - 0.5) * 0.4 + (f % 2) * 0.3;
	return {p: [f < 2 && Math.abs(x) < 0.9 ? x + Math.sign(x || 1) * 1.1 : x, 0, z] as V3, rot: (rnd(i, 3) - 0.5) * 1.2};
});
export const Rua: React.FC<{s: number; T: D; volta: boolean}> = ({s, T, volta: vol}) => {
	const cheio = vol ? L((-s - 0.7) / 0.7) : 0;
	const k = (i: number) => vol ? eo(cheio * 2.4 - rnd(i, 7)) : eo((s - T.semanas - 0.15 - (i / 150) * 1.25) / 0.35);
	return (
		<group>
			<Ceu s={s} centro={[0, 0, 0]} topo="#12040e" meio="#380b1c" base="#8a2430" neb={0.3} corNeb="#ff5a50" />
			<Estrelas centro={[0, 0, 0]} op={0.75} />
			<hemisphereLight args={['#d88a98', '#3a1420', 1.0]} />
			<directionalLight position={[-3, 9, -12]} intensity={2.2} color="#ff8a78" />
			<directionalLight position={[4, 7, 10]} intensity={1.25} color="#ffd8c8" />
			<pointLight position={[0, 2.4, 2.4]} intensity={9} distance={9} color="#ffb890" />
			<pointLight position={[-2.6, 2.6, -2]} intensity={14} distance={12} color="#ff8040" /><pointLight position={[2.6, 2.6, -2]} intensity={14} distance={12} color="#ff8040" />
			<Lua pos={[2.6, 25, -95]} r={11} />
			<Calcada raio={34} />
			<Casas l={RUA} />
			<Catedral pos={[-0.6, 0, -34]} esc={1.05} s={s} />
			{[[-3.6, 1.6], [3.6, 1.6], [-3.7, -5], [3.7, -5]].map(([x, z], i) => <Tocha key={i} pos={[x, 0, z]} s={s} i={i} alt={2.3} />)}
			<Multidao lugares={MULT0} s={s} k={k} />
			<Dancarino pos={[0, 0, 0]} rot={volta(s) + Math.sin(s * 1.5) * 0.3} r={TROF} s={s} i={0.3} roda={0.4 * Math.sin(Math.PI * eio(((s / 2.6) % 1 + 1) % 1))} esc={1.05} />
			<Fita s={s} pos={[0, 0, 0]} cor={RUBI} r={0.95} /><Fita s={s} pos={[0, 0, 0]} cor={COBRE} r={1.12} y={0.9} fase={2.6} vel={3.0} larg={0.07} /><Fita s={s} pos={[0, 0, 0]} cor={VITRAL} r={1.05} y={1.6} fase={4.4} vel={3.7} larg={0.05} />
			<Brasas s={s} />
		</group>
	);
};

// ================================================================ 1 · a cidade na maquete
const PRACA = 8.6;
const CID: Casa[] = [[11.4, 24, 1.9], [14.6, 30, 2.0], [17.4, 34, 2.1]].flatMap(([r, n, w], f) => Array.from({length: n}, (_, i) => {
	const a = ((i + f * 0.5) / n) * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r;
	return {x, z, rot: Math.atan2(-x, -z), w, h: 2.6 + rnd(i, f + 2) * 1.5, d: 2, sd: i * 3 + f * 40};
}).filter((c) => !(Math.abs(c.x) < 4.9 && c.z < -7) && !(Math.abs(c.x) < 3 + c.z * 0.3 && c.z > 6)));
const MULT1: Lugar[] = Array.from({length: 400}, (_, i) => { const r = 1.25 + Math.sqrt(i / 400) * (PRACA - 1.6), a = i * 2.39996; return {p: [Math.cos(a) * r, 0, Math.sin(a) * r] as V3, rot: (rnd(i, 3) - 0.5) * 2.4}; });
const geoPenhasco = (() => { const g = new THREE.CylinderGeometry(19.6, 6, 11, 64, 8).translate(0, -5.55, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), q = L(-y / 10); if (y < -0.1) { const e = 1 + q * 0.16 * Math.sin(a * 7 + y) + q * 0.1 * Math.sin(a * 17 + y * 2); p.setX(i, p.getX(i) * e); p.setZ(i, p.getZ(i) * e); } } g.computeVertexNormals(); return g; })();
export const Cidade: React.FC<{s: number; T: D}> = ({s, T}) => {
	const dia = eio((s - T.outro + 0.25) / 0.9), noite2 = eio((s - T.mes) / 1.2), luz = dia * (1 - 0.75 * noite2);
	const cai = eio((s - T.ate - 0.05) / 0.55) * (1 - eio((s - T.recomeca + 0.35) / 0.5));
	const solo = eo((s - T.frau + 0.5) / 0.5);
	const entra = (i: number) => i < 34 ? eo((s - T.poucos - 0.1 - (i / 34) * 1.5) / 0.3) : eo((s - T.mes - 0.25 - ((i - 34) / 366) * 2.1) / 0.35);
	const calou = eo((s - T.sem) / 0.3) * (1 - eio((s - T.ate) / 0.3));
	return (
		<group position={[X1, 0, 0]}>
			<Ceu s={s} centro={[0, 0, 0]} topo={cor('#12040e', '#5a1830', luz)} meio={cor('#380b1c', '#c04a48', luz)} base={cor('#7a1e30', '#ffb088', luz)} neb={0.3 * (1 - luz)} corNeb="#ff5a50" />
			<Estrelas centro={[0, 0, 0]} op={0.75 * (1 - luz)} />
			<hemisphereLight args={['#e09aa4', '#40182a', 1.0 + 0.7 * luz]} />
			<directionalLight position={[-9, 14, 12]} intensity={1.3 + 1.1 * luz} color="#ffd0b8" />
			<directionalLight position={[6, 8, -14]} intensity={1.8} color="#ff7a68" />
			<pointLight position={[0, 4, 3]} intensity={16 * solo} distance={12} color="#ffb890" />
			{/* o sol nasce atrás da catedral quando ela recomeça */}
			<Lua pos={[14, lerp(-14, 34, dia) - noite2 * 6, -110]} r={13} cor="#ffb478" />
			<Calcada raio={19.6} passo={3.2} />
			<mesh geometry={geoPenhasco} material={mat('#4a1e2c', 0.06, 0.95, {flatShading: true})} />
			<mesh position={[0, -0.7, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mat('#1c5a88', 0.35, 0.25)}><ringGeometry args={[18, 25, 90]} /></mesh>
			{[20.6, 22.4, 24.2].map((r, i) => <mesh key={r} position={[0, -0.66, 0]} rotation={[-Math.PI / 2, 0, s * 0.1 * (i + 1)]} material={luzMat(VITRAL, 0.8 - i * 0.2)}><ringGeometry args={[r, r + 0.06, 90, 1, i, 5]} /></mesh>)}
			<Casas l={CID} fino={false} />
			<Catedral pos={[0, 0, -13.5]} esc={0.98} s={s} />
			<mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} material={luzMat(RUBI, 1.3)}><ringGeometry args={[PRACA + 0.1, PRACA + 0.22, 90]} /></mesh>
			{Array.from({length: 8}).map((_, i) => { const a = ((i + 0.5) / 8) * Math.PI * 2; return <Tocha key={i} pos={[Math.cos(a) * 9.4, 0, Math.sin(a) * 9.4]} s={s} i={i} alt={1.6} />; })}
			<Multidao lugares={MULT1} s={s} k={entra} f={0.3} />
			<Dancarino pos={[0, 0, 0]} esc={lerp(1.35, 1.2, noite2)} rot={volta(s) * (cai > 0 ? 0 : 1) + (cai > 0 ? 0.25 : 0)} r={TROF} s={s} i={0.3} d={1 - cai} cai={cai} />
			<Fita s={s} pos={[0, 0, 0]} cor={RUBI} r={1.15} op={1 - cai} /><Fita s={s} pos={[0, 0, 0]} cor={VITRAL} r={1.3} y={1.6} fase={3} larg={0.06} op={1 - cai} />
			{/* sem música: a nota riscada */}
			{calou > 0.01 && <group position={[0, 3.55, 0.6]} scale={calou * 0.95}><Nota pos={[-0.18, -0.28, 0]} esc={1.25} cor={LINHO} i={1} f={1.1} /><Xis pos={[0.05, 0, 0.2]} tam={0.62} k={(s - T.sem - 0.2) / 0.3} /></group>}
			<Brasas s={s} n={110} />
		</group>
	);
};

// ================================================================ 2 · a cura: o palco no mercado
const MERC: Casa[] = [...[-9.2, -5.6, -2, 1.7, 5.3, 9].map((x, i) => ({x, z: -9 - (i % 2) * 0.4, rot: 0, w: 3.4, h: 5.2 + rnd(i, 4) * 1.6, d: 3.2, sd: i * 9 + 130})), ...[-1, 1].flatMap((d) => [-5, -1.2, 2.8].map((z, i) => ({x: d * 9.6, z, rot: -d * Math.PI / 2, w: 3.4, h: 5.4 + rnd(i, 6), d: 3.2, sd: i * 4 + d + 160})))];
const PREF: Casa[] = [-7.4, -3.8, 0, 3.8, 7.4].map((x, i) => ({x, z: -6.5, rot: 0, w: i === 2 ? 4 : 3.4, h: i === 2 ? 7 : 5.4, d: 3, sd: i * 6 + 190}));
const MULT2: Lugar[] = Array.from({length: 150}, (_, i) => { const f = Math.floor(i / 10), x = (i % 10 - 4.5) * 0.95 + (rnd(i, 1) - 0.5) * 0.5, z = 1.4 + f * 0.62 + (rnd(i, 2) - 0.5) * 0.3; return {p: [x + (f % 2) * 0.4, 0, z] as V3, rot: Math.PI + (rnd(i, 3) - 0.5) * 2.6}; });
const CONS: Roupa[] = [{m: false, a: '#3a3a70', b: '#24243e', cab: '#c8b8b0', pele: '#e0a888', chapeu: 'boina'}, {m: false, a: '#6a2038', b: '#3a1424', cab: '#5a4a48', pele: '#d89a78', chapeu: 'boina'}];
const APONTA = (d: number, k: number): Pose => mist(PARADO, {...PARADO, ...(d > 0 ? {be: [-0.3, 0, -2.2] as V3, ce: -0.15} : {bd: [-0.3, 0, 2.2] as V3, cd: 0.15}), cab: [-0.15, -d * 0.5, 0]}, k);
const POSE_VIELA = (s: number): Pose => ({...PARADO, bd: [-1.15, 0, -0.1 + Math.sin(s * 9) * 0.18], cd: -0.9 + Math.sin(s * 9) * 0.25, be: [-1.35, 0, -0.25], ce: 0.35, tor: [0, 0.1 * Math.sin(s * 3), 0.08 * Math.sin(s * 5.9)], cab: [0.1, 0.2, -0.3]});
const POSE_TAMBOR = (s: number): Pose => ({...PARADO, bd: [-0.75 - 0.35 * Math.max(0, Math.sin(s * 11.7)), 0, 0.05], cd: -0.5, be: [-0.75 - 0.35 * Math.max(0, -Math.sin(s * 11.7)), 0, -0.05], ce: 0.5, tor: [0.05, 0, 0.06 * Math.sin(s * 5.9)], cab: [0.1 + 0.1 * Math.sin(s * 11.7), 0, 0]});
const POSE_SOPRO = (s: number): Pose => ({...PARADO, bd: [-1.25, 0, -0.35], cd: -0.75, be: [-1.0, 0, 0.35], ce: 0.7, tor: [-0.08, 0, 0.07 * Math.sin(s * 5.9)], cab: [-0.12, 0.1 * Math.sin(s * 3), 0]});
const geoTabua = junta([pint(new THREE.BoxGeometry(0.62, 0.14, 3.6), '#a05c38'), pint(new THREE.BoxGeometry(0.03, 0.15, 3.61).translate(0.3, 0, 0), '#4a2018')]);
export const Mercado: React.FC<{s: number; T: D}> = ({s, T}) => {
	const pior = eio((s - T.so) / 0.7), dec = eo((s - T.a - 0.25) / 0.6), esc = (t: number) => eo((s - t) / 0.35);
	const tab = (i: number) => eo((s - T.mont + 0.1 - i * 0.055) / 0.3);
	const mus = (i: number) => eo((s - T.pagaram - 0.1 - i * 0.18) / 0.35);
	const luto = eo((s - T.ha - 0.1) / 0.5);
	return (
		<group position={[X2, 0, 0]}>
			<Ceu s={s} centro={[0, 0, 0]} topo="#12040e" meio={cor('#38101c', '#5a0814', pior)} base={cor('#8a3430', '#c81c2c', pior)} neb={0.3} corNeb="#ff5a50" />
			<Estrelas centro={[0, 0, 0]} op={0.7} />
			<hemisphereLight args={['#dc9088', '#401820', 1.05]} />
			<directionalLight position={[-6, 9, 10]} intensity={1.3} color="#ffd4b4" />
			<directionalLight position={[5, 9, -12]} intensity={1.7} color="#ff7058" />
			{/* o decreto */}
			{s < T.mont + 0.7 && <group position={[CURA, 0, 0]}>
				<pointLight position={[0, 3.5, 4]} intensity={26} distance={13} color="#ffc090" />
				<Calcada raio={16} /><Casas l={PREF} />
				<Tocha pos={[-2.9, 0, -1.6]} s={s} i={1} alt={2.6} /><Tocha pos={[2.9, 0, -1.6]} s={s} i={2} alt={2.6} />
				<group position={[0, lerp(6.5, 2.75, dec) + Math.sin(s * 2) * 0.03, -0.55]} rotation={[-0.05, Math.sin(s * 1.2) * 0.06, 0]}>
					<Brilho pos={[0, 0, -0.5]} tam={6} cor={COBRE} op={0.35} />
					<mesh material={mat('#ecc99c', 0.22, 0.9)}><boxGeometry args={[2.3, 2.3, 0.05]} /></mesh>
					{[-1, 1].map((d) => <mesh key={d} position={[0, d * 1.2, 0]} rotation={[0, 0, Math.PI / 2]} material={mat('#8a4a2c', 0.1)}><cylinderGeometry args={[0.1, 0.1, 2.7, 14]} /></mesh>)}
					<Letreiro texto="A CURA" tam={0.3} pos={[0, 0.68, 0.06]} cor="#5a1420" forca={0.7} />
					{[0.38, 0.22].map((y, i) => <mesh key={y} position={[0, y, 0.04]} scale={[eo((s - T.a - 0.7 - i * 0.12) / 0.3) || 0.001, 1, 1]} material={mat('#6a3428', 0.05)}><boxGeometry args={[1.7, 0.045, 0.01]} /></mesh>)}
					<Letreiro texto="DANÇAR" tam={0.31} pos={[0, -0.17, 0.08]} cor={RUBI} forca={0.95} escala={esc(T.dmais - 0.05)} /><Letreiro texto="MAIS" tam={0.42} pos={[0, -0.72, 0.08]} cor={RUBI} forca={0.95} escala={esc(T.dmais + 0.3)} />
					<mesh position={[0.98, -1.02, 0.06]} rotation={[Math.PI / 2, 0, 0]} material={mat('#c01c28', 0.35, 0.4)}><cylinderGeometry args={[0.17, 0.18, 0.07, 22]} /></mesh>
				</group>
				{[-1, 1].map((d, i) => <Pessoa key={d} pos={[d * 1.22, 0, 0.6]} rot={-d * 0.3} r={CONS[i]} p={APONTA(d, esc(T.autor + 0.1))} boca={0.3 + 0.3 * Math.sin(s * 9 + i * 2)} esc={1.06} />)}
			</group>}
			{/* o palco */}
			{s > T.mont - 0.7 && s < T.ha + 0.7 && <group>
				<pointLight position={[0, 4, 1]} intensity={34} distance={16} color={pior > 0.5 ? '#ff5a48' : '#ffb070'} />
				<pointLight position={[0, 3.4, 8]} intensity={16} distance={14} color="#ffb898" />
				<Calcada raio={20} /><Casas l={MERC} />
				{Array.from({length: 13}).map((_, i) => { const k = tab(i); return k > 0.01 && <mesh key={i} geometry={geoTabua} material={PINT} position={[(i - 6) * 0.63, 1.25 + (1 - k) * 4, -2.4]} rotation={[(1 - k) * 0.8, 0, (1 - k) * 0.5]} />; })}
				{[-3.7, -1.25, 1.25, 3.7].flatMap((x) => [-0.8, -4].map((z) => <mesh key={`${x}${z}`} position={[x, 0.6, z]} material={mat('#6a3420', 0.06)}><boxGeometry args={[0.2, 1.2, 0.2]} /></mesh>))}
				{[-1, 1].map((d) => <group key={d} position={[d * 3.7, 0, -4]} scale={[1, tab(12) || 0.001, 1]}><mesh position={[0, 3, 0]} material={mat('#6a3420', 0.06)}><cylinderGeometry args={[0.08, 0.1, 6, 10]} /></mesh></group>)}
				{/* varal de bandeirinhas */}
				{Array.from({length: 15}).map((_, i) => { const x = (i - 7) * 0.5, y = 5.8 - 0.9 * (1 - Math.pow(x / 3.6, 2)), k = tab(12 + i * 0.4); return <mesh key={i} position={[x, y - 0.2, -4]} rotation={[Math.sin(s * 3 + i) * 0.25, 0, Math.PI]} scale={k || 0.001} material={mat([RUBI, '#ffc090', '#3a88c0'][i % 3], 0.35, 0.8, {side: THREE.DoubleSide})}><coneGeometry args={[0.2, 0.48, 3]} /></mesh>; })}
				{[-1, 1].map((d) => <Tocha key={d} pos={[d * 3.3, 1.3, -0.9]} s={s} i={d} alt={1.5} cor={pior > 0.5 ? '#ff4030' : '#ff9040'} />)}
				{mus(0) > 0.01 && <Pessoa pos={[-1.75, 1.32, -1.9]} rot={0.25} r={ROUPAS[1]} p={POSE_VIELA(s)} esc={1.12 * mus(0)} frente={<><Viela pos={[-0.2, 1.36, 0.3]} rot={[-1.0, 0.2, 1.15]} esc={1.1} /><mesh position={[-0.12 + Math.sin(s * 9) * 0.12, 1.42, 0.42]} rotation={[0, 0, 1.2]} material={mat('#f4dcb8', 0.2)}><cylinderGeometry args={[0.009, 0.009, 0.75, 6]} /></mesh></>} />}
				{mus(1) > 0.01 && <Pessoa pos={[0, 1.32, -1.7]} r={ROUPAS[5]} p={POSE_TAMBOR(s)} esc={1.12 * mus(1)} frente={<Tambor pos={[0, 0.98, 0.42]} rot={[0.35, 0, 0]} esc={1.15} />} naD={<mesh position={[0, -0.34, 0.14]} rotation={[1.35, 0, 0]} material={mat('#f4dcb8', 0.2)}><cylinderGeometry args={[0.014, 0.02, 0.42, 8]} /></mesh>} naE={<mesh position={[0, -0.34, 0.14]} rotation={[1.35, 0, 0]} material={mat('#f4dcb8', 0.2)}><cylinderGeometry args={[0.014, 0.02, 0.42, 8]} /></mesh>} />}
				{mus(2) > 0.01 && <Pessoa pos={[1.75, 1.32, -1.9]} rot={-0.25} r={ROUPAS[3]} p={POSE_SOPRO(s)} boca={0.2} esc={1.12 * mus(2)} frente={<Charamela pos={[0, 1.42, 0.4]} rot={[-0.75, 0, 0]} />} />}
				{Array.from({length: 14}).map((_, i) => { const t = ((s - T.pagaram) * 0.55 - i / 14), u = t % 1; return t > 0 && <Nota key={i} pos={[[-1.75, 0, 1.75][i % 3] + Math.sin(s * 2 + i) * 0.35 + (rnd(i, 1) - 0.5) * u * 3, 2.9 + u * 2.6, -1.4 + u * 2]} rot={[0, Math.sin(s + i) * 0.4, Math.sin(s * 2.2 + i) * 0.25]} esc={0.6 * Math.min(1, u * 7, (1 - u) * 6)} cor={pior > 0.5 ? RUBI : i % 2 ? COBRE : VITRAL} i={i} />; })}
				<Multidao lugares={MULT2} s={s} k={(i) => i < 40 ? eo((s - T.pagaram + 0.2 - i * 0.012) / 0.3) : eo((s - T.so - 0.05 - (i - 40) * 0.007) / 0.3)} vel={5.9 + 1.6 * 0} />
				<Brasas s={s} c={[0, 0.5, 0]} />
			</group>}
			{/* os que não voltaram: sapatos vazios e velas que se apagam */}
			{s > T.ha - 0.6 && <group position={[LUTO, 0, 0]}>
				<Calcada raio={18} escuro="#b89098" /><Casas l={PREF} />
				<pointLight position={[0, 2.6, 2.5]} intensity={16} distance={10} color="#ff9a78" />
				<Brilho pos={[0, 3.2, -4.7]} tam={8} cor="#a01424" op={0.6} />
				{Array.from({length: 15}).map((_, i) => {
					const f = Math.floor(i / 3), x = (i % 3 - 1) * (1.15 + f * 0.12) + (rnd(i, 1) - 0.5) * 0.15, z = 1.7 - f * 1.5, ap = 1 - eio((s - T.ninguem - i * 0.07) / 0.4), fl = 1 + 0.14 * Math.sin(s * 11 + i * 2);
					return (
						<group key={i} position={[x, 0, z]} scale={eo((luto * 6 - f) / 1.4) || 0.001}>
							<Sapato pos={[-0.17, 0, 0]} rot={[0, 0.12, 0]} esc={0.56} cor={['#a8603c', '#8a5a6a', '#c08050'][i % 3]} /><Sapato pos={[0.17, 0, 0.05]} rot={[0, -0.2, 0]} esc={0.56} cor={['#a8603c', '#8a5a6a', '#c08050'][i % 3]} />
							<mesh position={[0.48, 0.13, 0.15]} material={mat('#fff0dc', 0.25)}><cylinderGeometry args={[0.05, 0.06, 0.26, 12]} /></mesh>
							{ap > 0.02 ? <><mesh position={[0.48, 0.34, 0.15]} scale={[0.036 * ap, 0.095 * ap * fl, 0.036 * ap]} material={luzMat('#ffa050', 2.4)}><sphereGeometry args={[1, 12, 10]} /></mesh><Brilho pos={[0.48, 0.36, 0.17]} tam={1.1 * ap} cor="#ff9a50" op={0.6} /></> : <Brilho pos={[0.48 + Math.sin(s * 3 + i) * 0.05, 0.4 + ((s * 0.5 + i * 0.2) % 0.6), 0.15]} tam={0.35} cor="#c89aa0" op={0.3} />}
						</group>
					);
				})}
				<Letreiro texto="?" tam={2.1} pos={[0, 2.55, -3.6]} cor={RUBI} forca={1.25} escala={esc(T.ninguem)} rot={[0, Math.sin(s * 1.4) * 0.3, 0]} />
			</group>}
		</group>
	);
};

// ================================================================ 3 · a subida e o santuário
const montAlt = (x: number, z: number) => { const d = Math.hypot((x - 3) / 1.15, z + 34), b = Math.max(0, 1 - d / 27); return 15.5 * Math.pow(b, 1.35) * (1 + 0.12 * Math.sin(x * 0.7) * Math.cos(z * 0.5)) + 0.25 * Math.sin(x * 0.45) * Math.cos(z * 0.6) * L((Math.abs(z) - 2) / 3); };
const geoMonte = (() => { const g = new THREE.PlaneGeometry(130, 100, 170, 130).rotateX(-Math.PI / 2).translate(0, 0, -30), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color('#8a4454'), b = new THREE.Color('#c0626a'), q = new THREE.Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = montAlt(x, z); p.setY(i, y - 0.02); q.copy(a).lerp(b, L(y / 14 + (rnd(i, 1) - 0.5) * 0.15)); if (Math.abs(z) < 1.5) q.set('#d89478').multiplyScalar(0.85 + rnd(i, 2) * 0.25); c.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return g; })();
const TRILHA = Array.from({length: 46}, (_, i) => { const u = i / 45, x = 3 + Math.sin(u * Math.PI * 4.5) * (11 * (1 - u) + 1), z = -10 - u * 22.5; return [x, montAlt(x, z) + 0.15, z] as V3; });
const PINHOS = Array.from({length: 90}, (_, i) => { const x = (rnd(i, 1) - 0.5) * 70, z = i % 6 === 0 ? 3.4 + rnd(i, 2) * 1.2 : -3.5 - rnd(i, 2) * 26; return {x, z, y: montAlt(x, z), e: i % 6 === 0 ? 0.35 : 0.8 + rnd(i, 3) * 0.9}; }).filter((p) => p.y < 9.5);
const geoPinhos = junta(PINHOS.flatMap((p) => [pint(new THREE.CylinderGeometry(0.1, 0.14, 0.7, 6).translate(0, 0.3, 0).scale(p.e, p.e, p.e).translate(p.x, p.y, p.z), '#3a1820'), ...[0, 1, 2].map((k) => pint(new THREE.ConeGeometry(0.85 - k * 0.22, 1.25, 8).translate(0, 1.1 + k * 0.72, 0).scale(p.e, p.e, p.e).translate(p.x, p.y, p.z), ['#2c3a50', '#34465e', '#3e546e'][k]))]));
// beira da estrada: pedras, tufos e os sulcos das rodas
const geoBeira = junta([...Array.from({length: 460}, (_, i) => { const x = -26 + rnd(i, 1) * 48, z = i % 3 ? 1.7 + rnd(i, 2) * 6.5 : -1.7 - rnd(i, 2) * 2, e = 0.07 + Math.pow(rnd(i, 3), 2) * 0.3; return i % 2 ? pint(new THREE.IcosahedronGeometry(e, 0).scale(1.4, 0.8, 1).rotateY(i).translate(x, montAlt(x, z) + e * 0.3, z), ['#a06a70', '#7a4a58'][i % 4 > 1 ? 1 : 0]) : mergeTufo(x, montAlt(x, z), z, e * 2.4, i); }), ...[-0.95, 0.95].map((z) => pint(new THREE.BoxGeometry(60, 0.02, 0.16).translate(-2, 0.01, z), '#7a4440'))]);
function mergeTufo(x: number, y: number, z: number, e: number, i: number) { return junta([-0.5, -0.2, 0.15, 0.5].map((a, k) => pint(new THREE.ConeGeometry(0.12, 1, 4).translate(0, 0.5, 0).rotateZ(a).rotateY(i + k).scale(e, e * 1.2, e).translate(x, y, z), k % 2 ? '#4a5a70' : '#3a4a60'))); }
const geoCapela = junta([pint(new THREE.BoxGeometry(3, 2.6, 4.2).translate(0, 1.3, 0), '#c08078'), pint(new THREE.CylinderGeometry(0.02, 2.35, 1.9, 4).rotateY(Math.PI / 4).scale(1, 1, 1.35).translate(0, 3.5, 0), '#6a2028'), pint(new THREE.BoxGeometry(1.1, 4.6, 1.1).translate(0, 2.3, 2.1), '#b07068'), pint(new THREE.ConeGeometry(0.95, 2.3, 4).rotateY(Math.PI / 4).translate(0, 5.7, 2.1), '#6a2028'), pint(new THREE.BoxGeometry(0.07, 0.7, 0.07).translate(0, 7.1, 2.1), '#ffc070'), pint(new THREE.BoxGeometry(0.36, 0.07, 0.07).translate(0, 7.2, 2.1), '#ffc070')]);
const RV = ROUPAS.map((r) => ({...r, sapato: '#e81828'}));
const CALMO: Pose = {...PARADO, bd: [-0.7, 0, -0.35], cd: -0.75, be: [-0.7, 0, 0.35], ce: 0.75, cab: [0.25, 0, 0]};
const CIRC: [number, number, number][] = [[-1.75, 1.5, 0], [1.75, 1.5, 2], [-2.6, 0.1, 4], [2.6, 0.1, 1], [-1.2, 3.0, 5], [1.2, 3.0, 4], [-3.1, -1.3, 3], [3.1, -1.3, 5]];
export const carroX = (s: number, T: D) => lerp(-12, 4.5, L((s - T.lev + 0.4) / (T.la - T.lev + 0.4)));
export const Santuario: React.FC<{s: number; T: D}> = ({s, T}) => {
	const x = carroX(s, T), proib = (s - T.proib) / 0.3, somem = eio((s - T.lev + 0.1) / 0.4), sap = eo((s - T.la - 0.1) / 0.7), calmo = (i: number) => eio((s - T.aos + 0.35 - i * 0.24) / 0.7);
	const geral = eio((s - T.surto) / 1.0);
	return (
		<group position={[X3, 0, 0]}>
			<Ceu s={s} centro={[0, 0, 0]} topo="#10040f" meio="#3a0d24" base="#a83440" neb={0.45} corNeb="#ff6a60" />
			<Estrelas centro={[0, 0, 0]} op={0.8} />
			<hemisphereLight args={['#d890a0', '#381624', 1.0]} />
			<directionalLight position={[-8, 12, 10]} intensity={1.6} color="#ffd0bc" />
			{s < T.la + 0.6 && <>
				<directionalLight position={[10, 14, -30]} intensity={2} color="#ff8a78" />
				<Lua pos={[-22, 34, -120]} r={12} />
				<mesh geometry={geoMonte} material={PINT} /><mesh geometry={geoPinhos} material={PINT} /><mesh geometry={geoBeira} material={PINT} />
				<group position={[3, montAlt(3, -34) - 0.4, -34]} scale={1.25}><mesh geometry={geoCapela} material={PINT} /><Lanceta pos={[0, 1.2, 2.67]} w={0.6} h={1.9} s={s} f={2} />{[-1.05, 1.05].map((q) => <Lanceta key={q} pos={[q, 0.7, 2.12]} w={0.5} h={1.5} s={s} f={2} />)}<Brilho pos={[0, 2.6, 3.4]} tam={12} cor="#ffb070" op={0.45} /></group>
				{TRILHA.map((p, i) => <mesh key={i} position={p} material={luzMat(i % 2 ? '#ffb060' : '#ff7a50', 1.7)} scale={0.11 * eo((s - T.lev - i * 0.02) / 0.3) || 0.001}><sphereGeometry args={[1, 8, 6]} /></mesh>)}
				{/* música proibida: tambor e viela riscados, some quando a carroça passa */}
				{somem < 0.99 && <group position={[-4, 3.2 + somem * 5, 2.2]} scale={1 - somem * 0.5}><pointLight position={[0, 1, 3]} intensity={14} distance={8} color="#ffc0a0" /><Tambor pos={[-0.35, -0.25, 0]} rot={[0.35, s * 0.4, -0.15]} esc={3.1} /><Viela pos={[0.75, -0.25, 0.5]} rot={[-0.05, -0.3, -0.35]} esc={2.6} /><Xis pos={[0.1, 0, 1.3]} tam={1.2} k={proib} /></group>}
				<pointLight position={[x + 3.6, 3.2, 3.4]} intensity={18} distance={10} color="#ffc098" /><pointLight position={[x + 0.5, 3.8, 4.4]} intensity={26} distance={14} color="#ffc098" />
				<Carroca pos={[x, 0, 0]} s={s}>
					{[[-1.05, -0.3, 0], [-0.3, 0.3, 1], [0.45, -0.3, 2], [1.1, 0.25, 4]].map(([a, b, r], i) => <Dancarino key={i} pos={[a, 0, b]} rot={0.3 + Math.sin(s * 2 + i) * 0.5} r={ROUPAS[r]} s={s} i={i * 1.3} esc={0.95} />)}
				</Carroca>
				<Brasas s={s} c={[x, 0, -2]} n={90} />
			</>}
			{/* dentro do santuário */}
			{s > T.la - 0.6 && <group position={[NAVE, 0, 0]}>
				<Calcada raio={16} passo={4} escuro="#c8a0a8" />
				<pointLight position={[0.5, 5.6, 7.5]} intensity={34} distance={15} color="#ffd4c0" /><pointLight position={[0, 6.5, -3]} intensity={26} distance={16} color="#ff5a58" /><pointLight position={[-4, 3, -1]} intensity={12} distance={9} color={VITRAL} />
				<mesh position={[0, 7, -7]} material={mat('#6a343c', 0.08, 0.95)}><boxGeometry args={[18, 16, 0.6]} /></mesh>
				<Rosacea pos={[0, 7.3, -6.6]} r={2.35} s={s} f={1.25} gira={s * 0.06} />
				{[-3.55, 3.55].map((q) => <Lanceta key={q} pos={[q, 1.6, -6.6]} w={1.25} h={5} s={s} f={1.05} />)}
				{[-1, 1].flatMap((d) => [-4.4, 0, 4.4].map((z) => <group key={`${d}${z}`} position={[d * 4.3, 0, z]}><mesh position={[0, 5, 0]} material={mat('#8a4c50', 0.07, 0.9)}><cylinderGeometry args={[0.34, 0.38, 10, 16]} /></mesh>{[0.2, 6.6].map((y) => <mesh key={y} position={[0, y, 0]} material={mat('#a86460', 0.08)}><cylinderGeometry args={[0.52, 0.52, 0.35, 16]} /></mesh>)}<mesh position={[-d * 1.5, 8.2, 0]} rotation={[0, 0, d * 0.75]} material={mat('#8a4c50', 0.07)}><boxGeometry args={[0.26, 4.6, 0.3]} /></mesh></group>))}
				<mesh position={[0, 0.65, -3.6]} material={mat('#8a4c50', 0.08)}><boxGeometry args={[2.4, 1.3, 1.2]} /></mesh>
				<Santo pos={[0, 1.3, -3.7]} esc={0.98} m={mat('#a8683c', 0.14, 0.7)} f={1.6} />
				{[-0.95, 0.95].map((q, i) => <group key={q} position={[q, 1.3, -3.2]}><mesh position={[0, 0.16, 0]} material={mat('#fff0dc', 0.3)}><cylinderGeometry args={[0.05, 0.06, 0.32, 10]} /></mesh><mesh position={[0, 0.41, 0]} scale={[0.035, 0.1, 0.035]} material={luzMat('#ffa050', 2.4)}><sphereGeometry args={[1, 10, 8]} /></mesh><Brilho pos={[0, 0.42, 0.1]} tam={1.3 + 0.1 * Math.sin(s * 9 + i)} cor="#ff9a50" op={0.55} /></group>)}
				{/* o par de sapatos vermelhos desce no raio de luz e vai para os pés de todos */}
				{sap > 0.01 && geral < 0.99 && s < T.aos + 0.35 && <group position={[0, lerp(5, 2.0, sap) + Math.sin(s * 2) * 0.05, 2.6]} rotation={[0.42, Math.sin(s * 1.1) * 0.35 - 0.35, 0]} scale={(1 - eio((s - T.aos + 0.05) / 0.35)) * 1.25 || 0.001}><Sapato pos={[-0.24, 0, 0]} rot={[0, 0.06, 0]} /><Sapato pos={[0.24, 0, 0.1]} rot={[0, -0.12, 0]} /><Brilho pos={[0, 0.2, -0.9]} tam={3.2} cor={RUBI} op={0.25} /></group>}
				{CIRC.map(([a, b, r], i) => { const c = calmo(i), ph = s * 5.9 + i * 2.1; return <group key={i}><Pessoa pos={[a, 0, b]} rot={olha(a, b, 0, 9) + Math.sin(s * 1.6 + i) * 0.5 * (1 - c)} r={RV[r]} p={mist(danca(ph), CALMO, c)} pulo={Math.abs(Math.cos(ph)) * 0.1 * (1 - c)} roda={0.3 * (1 - c)} boca={0.6 * (1 - c)} /><Fita s={s} pos={[a, 0, b]} cor={RUBI} r={0.75} fase={i} larg={0.06} op={0.8 * (1 - c)} /></group>; })}
				<Pessoa pos={[0, 0, 1.9]} rot={0} r={RV[0]} p={mist(danca(s * 5.9), CALMO, calmo(5))} pulo={Math.abs(Math.cos(s * 5.9)) * 0.1 * (1 - calmo(5))} esc={eo((s - T.aos + 0.1) / 0.4) * 1.08 || 0.001} boca={0.6 * (1 - calmo(5))} />
				<Particulas s={s} n={170} caixa={[[-5, 0, -6], [5, 9, 6]]} cor="#ffc8a0" tam={0.07} vel={[0.1, -0.2, 0.05]} op={0.8} />
			</group>}
		</group>
	);
};

// ================================================================ 4 · a causa
const MULT4: Lugar[] = Array.from({length: 110}, (_, i) => { const r = 1.3 + Math.sqrt(i / 110) * 6.6, a = i * 2.39996; return {p: [Math.cos(a) * r, 0, Math.sin(a) * r] as V3, rot: (rnd(i, 3) - 0.5) * 0.7}; });
const MULTF: Lugar[] = ([[-1.35, 0.4], [1.35, 0.4], [-0.75, -1.5], [0.75, -1.5], [-2.2, -1.2], [2.2, -1.2], [-1.5, -3], [0, -3.2], [1.5, -3], [-3, -2.8], [3, -2.8]] as [number, number][]).map(([x, z], i) => ({p: [x, 0, z] as V3, rot: (rnd(i, 6) - 0.5) * 0.6}));
const Chao: React.FC<{r?: number; cor?: string; c?: string}> = ({r = 9, cor: k = '#4a1c2a', c = RUBI}) => <><mesh position={[0, -0.16, 0]} material={mat(k, 0.08, 0.5)}><cylinderGeometry args={[r, r * 0.92, 0.3, 72]} /></mesh><mesh position={[0, 0.0, 0]} rotation={[Math.PI / 2, 0, 0]} material={luzMat(c, 1.3)}><torusGeometry args={[r, 0.035, 8, 100]} /></mesh></>;
// cabeça para -x e rosto para cima
const DEITADO = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0)));
const geoTigela = new THREE.LatheGeometry([[0, 0], [0.45, 0], [0.5, 0.08], [0.95, 0.42], [1.15, 0.82], [1.07, 0.84], [0.86, 0.45], [0.4, 0.16], [0, 0.13]].map(([a, b]) => new THREE.Vector2(a, b)), 44);
export const Causa: React.FC<{s: number; T: D}> = ({s, T}) => {
	const [trigo, fungo] = useMemo(() => geoCenteio(), []);
	const acende = eo((s - T.fungo) / 0.4), rej = (s - T.rej) / 0.3, cai = eio((s - T.rej - 0.3) / 1.2);
	const t1 = s - T.histeria + 0.35, som = eio((s - T.dan + 0.1) / 0.5), alegre = 1 - som;
	const q = (t: number) => eo((s - t + 0.15) / 0.45);
	const mao = (x: number): V3 => [x * 3.4 * 1.0, 0.4 + 3.42 * 3.4, -8.4];
	return (
		<group position={[X4, 0, 0]}>
			<Ceu s={s} centro={[0, 0, 0]} topo="#0c030b" meio={cor('#2c0a1a', '#4a0612', som)} base={cor('#6a1a2c', '#b81426', som)} neb={0.35} corNeb="#ff5a50" />
			<Estrelas centro={[0, 0, 0]} op={0.5} />
			<hemisphereLight args={['#dc98a4', '#401826', 1.05 - 0.3 * som]} />
			<directionalLight position={[-6, 10, 10]} intensity={1.7 - 0.6 * som} color="#ffd8c4" /><directionalLight position={[7, 8, -10]} intensity={1.8} color="#ff6a60" />
			{/* o centeio e o fungo */}
			{s < T.histeria + 0.2 && <group>
				<pointLight position={[1, 5, 4]} intensity={24} distance={13} color="#ffc890" />
				<Brilho pos={[0, 5, -4]} tam={13} cor={acende > 0.5 ? '#a81430' : '#a0602c'} op={0.5} />
				{[[-2.6, -3.4, 0.7], [2.7, -4, 0.75], [-1.2, -6, 0.8], [1.5, -7, 0.85], [-4.2, -7, 0.9], [4.4, -8, 0.9]].map(([a, b, e], i) => <mesh key={i} geometry={trigo} material={PINT} position={[a, 3.7, b]} rotation={[0, i * 1.3, Math.sin(s * 1.2 + i) * 0.06]} scale={e} />)}
				<group position={[0, 3.6 - cai * 1.6, 0]} rotation={[0, Math.sin(s * 0.7) * 0.4 + 0.3, Math.sin(s * 1.3) * 0.04 + cai * 0.55]}>
					<mesh geometry={trigo} material={PINT} /><mesh geometry={fungo} material={mat('#7a2a9a', 0.5, 0.4)} />
					{acende > 0.02 && [4, 7, 10, 15, 18].map((i) => <Brilho key={i} pos={[Math.cos(i * 1.57) * 0.5, i * 0.17 + 0.5, 0.4]} tam={1.5 * acende * (0.85 + 0.15 * Math.sin(s * 7 + i))} cor={RUBI} op={0.65} />)}
				</group>
				<Xis pos={[0, 5.2, 1.8]} tam={1.55} k={rej} />
				<Particulas s={s} n={130} caixa={[[-5, 0, -6], [5, 10, 5]]} cor={acende > 0.5 ? '#ff5a6a' : '#ffc890'} tam={0.09} vel={[0.3, 0.3, 0.1]} />
			</group>}
			{/* contágio: a dança passa de um para o outro em ondas */}
			{s > T.para - 0.5 && s < T.fome + 0.3 && <group position={[ONDA, 0, 0]}>
				<Chao r={8.8} /><pointLight position={[0, 5, 2]} intensity={34} distance={14} color="#ff9a80" />
				{[0, 1, 2, 3].map((i) => { const u = (t1 - i * 0.55) * 4.2; return u > 0.1 && u < 9 && <mesh key={i} position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} material={luzMat(i % 2 ? COBRE : RUBI, 1.6 * L((9 - u) / 4) + 0.01)}><ringGeometry args={[u, u + 0.13, 80]} /></mesh>; })}
				<Multidao lugares={MULT4} s={s} d={(i) => eio((t1 * 4.2 - Math.hypot(MULT4[i].p[0], MULT4[i].p[2])) / 0.9)} f={0.4} />
				<Dancarino pos={[0, 0, 0]} esc={1.15} r={TROF} s={s} i={0.3} rot={volta(s)} /><Fita s={s} pos={[0, 0, 0]} cor={RUBI} r={1.05} />
			</group>}
			{/* fome, doença e medo */}
			{s > T.um - 0.6 && s < T.ning + 0.5 && <group position={[TRIO, 0, 0]}>
				<group position={[-4.7, 0, 0]} scale={q(T.um + 0.15) || 0.001}>
					<Chao r={2.1} c={COBRE} /><pointLight position={[0, 3, 2.4]} intensity={13} distance={7} color="#ffc090" /><Brilho pos={[0, 1.4, -2]} tam={6} cor="#a04a2c" op={0.45} />
					<mesh position={[0, 0.45, 0]} material={mat('#7a4028', 0.08)}><cylinderGeometry args={[1.35, 1.35, 0.14, 30]} /></mesh><mesh position={[0, 0.2, 0]} material={mat('#5a2c20', 0.06)}><cylinderGeometry args={[0.22, 0.4, 0.45, 12]} /></mesh>
					<group position={[0, 0.52, 0]} rotation={[0.42, s * 0.25, 0]}><mesh geometry={geoTigela} material={mat('#c88050', 0.1, 0.75, {side: THREE.DoubleSide})} /><mesh position={[0.02, 0.17, 0.1]} material={mat('#ffe0b0', 0.3)}><sphereGeometry args={[0.05, 8, 6]} /></mesh><group position={[0.55, 0.75, 0]} rotation={[0, 0, -0.95]}><mesh position={[0, 0.35, 0]} material={mat('#e0a870', 0.12)}><cylinderGeometry args={[0.035, 0.045, 1.3, 10]} /></mesh><mesh position={[0, -0.38, 0]} scale={[0.17, 0.23, 0.07]} material={mat('#e0a870', 0.12)}><sphereGeometry args={[1, 16, 12]} /></mesh></group></group>
				</group>
				<group position={[0, 0, 0]} scale={q(T.doente - 0.05) || 0.001}>
					<Chao r={2.1} c={VITRAL} /><pointLight position={[0, 3.2, 2.2]} intensity={13} distance={7} color="#ffd0c0" /><Brilho pos={[0, 1.4, -2.2]} tam={6} cor="#2c6a9a" op={0.45} />
					{/* cama com o doente coberto e pano na testa */}
					<group rotation={[0, 0.55, 0]}>
						<mesh position={[0, 0.42, 0]} material={mat('#7a4028', 0.08)}><boxGeometry args={[2.7, 0.16, 1.15]} /></mesh>{[-1.25, 1.25].flatMap((a) => [-0.5, 0.5].map((b) => <mesh key={`${a}${b}`} position={[a, a < 0 ? 0.55 : 0.4, b]} material={mat('#5a2c20', 0.06)}><boxGeometry args={[0.12, a < 0 ? 1.1 : 0.8, 0.12]} /></mesh>))}<mesh position={[-1.27, 0.85, 0]} material={mat('#7a4028', 0.08)}><boxGeometry args={[0.08, 0.5, 1.1]} /></mesh>
						<mesh position={[0, 0.56, 0]} material={mat('#e8d0c0', 0.1)}><boxGeometry args={[2.5, 0.14, 1.05]} /></mesh><mesh position={[-0.92, 0.7, 0]} scale={[0.3, 0.12, 0.42]} material={mat('#fff0e6', 0.12)}><sphereGeometry args={[1, 20, 14]} /></mesh>
						<mesh position={[0.32, 0.72 + Math.sin(s * 3) * 0.012, 0]} scale={[0.98, 0.24, 0.5]} material={mat('#3a80b0', 0.14)}><sphereGeometry args={[1, 28, 18]} /></mesh><mesh position={[-0.3, 0.8, 0]} scale={[0.14, 0.17, 0.5]} material={mat('#fff0e6', 0.12)}><sphereGeometry args={[1, 18, 12]} /></mesh>
						<group position={[-0.55, 0.86, 0.02]} rotation={[0, 0, -0.35]}><group quaternion={DEITADO} scale={1.3}><Cabeca /><mesh position={[0, 0.3, 0.12]} rotation={[-0.6, 0, 0]} material={mat('#a8dcff', 0.3)}><boxGeometry args={[0.27, 0.12, 0.07]} /></mesh></group></group>
					</group>
				</group>
				<group position={[5.3, 0, 0]} scale={q(T.doente + 0.3) || 0.001}>
					<Chao r={2.6} /><Brilho pos={[0, 4.6, -4.6]} tam={15} cor="#d01c30" op={0.75} />
					<Santo pos={[0, 0, -3.2]} esc={lerp(1.2, 1.6, eio((s - T.medo) / 1.6))} m={mat('#1a060e', 0.05, 0.95)} aureola="#ff4a4a" f={1.7} />
					<pointLight position={[0, 2.4, 3]} intensity={11} distance={6} color="#ffb8a0" />
					{[-0.75, 0, 0.75].map((a, i) => <Pessoa key={a} pos={[a, 0, 0.7 + (i % 2) * 0.35]} rot={Math.PI - a * 0.6} r={ROUPAS[[1, 2, 5][i]]} esc={0.72} p={{...CAIDO, tor: [0.25, 0, 0], cab: [-0.5, 0, 0], bd: [-1.9, 0, 0.1], be: [-1.9, 0, -0.1], cd: -0.5, ce: 0.5}} cai={0.2 + 0.1 * Math.sin(s * 20 + i)} />)}
				</group>
			</group>}
			{/* ninguém dançava de alegria: os fios aparecem */}
			{s > T.ning - 0.5 && <group position={[FIOS, 0, 0]}>
				<Calcada raio={13} escuro={cor('#ffffff', '#c06a70', som)} />
				<pointLight position={[0, 4, 4]} intensity={26} distance={14} color={cor('#ffd090', '#ff6a5a', som)} />
				<Brilho pos={[0, 9, -14]} tam={30} cor="#d01428" op={0.75 * som} />
				{som > 0.01 && <Santo pos={[0, 0.4 - (1 - som) * 5, -9]} esc={3.4} m={mat('#14040a', 0.04, 0.95)} aureola="#ff3a3a" f={1.8 * Math.round(som * 10) / 10 + 0.01} />}
				<Dancarino pos={[0, 0, 1.7]} esc={1.12} r={TROF} s={s} i={0.3} rot={Math.sin(s * 2) * 0.35} boca={0.7} />
				{MULTF.map((l, i) => <Dancarino key={i} pos={l.p} rot={l.rot} r={ROUPAS[1 + (i % 5)]} s={s} i={i + 1} />)}
				{/* gente fora do quadro final, para a passagem não cruzar um chão vazio */}
				{s < T.dan && [[-4.6, 0.6], [-6.1, -1.2], [-7.4, 1.0], [-8.9, -0.6], [-10.2, 0.9]].map(([a, b], i) => <Dancarino key={a} pos={[a, 0, b]} rot={0.3} r={ROUPAS[1 + (i * 2) % 5]} s={s} i={i + 20} />)}
				{alegre > 0.02 && Array.from({length: 26}).map((_, i) => <mesh key={i} position={[(rnd(i, 1) - 0.5) * 6, ((rnd(i, 2) * 6 - s * 1.6) % 6 + 6) % 6 + 0.3, 2.5 - rnd(i, 3) * 6]} rotation={[s * 3 + i, s * 2 + i, i]} scale={alegre} material={luzMat([COBRE, VITRAL, LINHO][i % 3], 1)}><planeGeometry args={[0.09, 0.15]} /></mesh>)}
				{som > 0.02 && [{p: [0, 0, 1.7] as V3, i: 0.3, e: 1.12}, ...MULTF.map((l, i) => ({p: l.p, i: i + 1, e: 1}))].flatMap(({p, i, e}, n) => [-1, 1].map((d) => {
					const ph = s * 5.9 + i * 2.1, k = 0.5 + 0.5 * Math.tanh(Math.sin(ph) * 1.7) / 0.935, alto = d > 0 ? 1 - k : k; // braço alto ou baixo
					const a: V3 = [p[0] + d * lerp(0.92, 0.36, alto) * e, p[1] + lerp(1.5, 2.05, alto) * e, p[2] + 0.15], b = mao(n % 2 ? d : -d * 0 + (n % 4 < 2 ? 1 : -1)), v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), c = v.length();
					const qt = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize()), u = som;
					return <mesh key={`${n}${d}`} position={[b[0] - (v.x * u) / 2, b[1] - (v.y * u) / 2, b[2] - (v.z * u) / 2]} quaternion={qt} scale={[1, c * u, 1]} material={luzMat(RUBI, 1.5)}><cylinderGeometry args={[0.013, 0.013, 1, 5]} /></mesh>;
				}))}
				<Brasas s={s} c={[0, 0, -1]} cor={som > 0.5 ? '#ff4a4a' : '#ffc890'} />
			</group>}
		</group>
	);
};
const Cabeca: React.FC = () => <group><mesh position={[0, 0.19, 0.01]} scale={[0.15, 0.178, 0.16]} material={mat('#e8b8a0', 0.1)}><sphereGeometry args={[1, 24, 18]} /></mesh><mesh position={[0, 0.21, -0.03]} scale={[0.16, 0.17, 0.155]} material={mat('#5a3620', 0.05)}><sphereGeometry args={[1, 20, 14]} /></mesh>{[-1, 1].map((d) => <mesh key={d} position={[d * 0.056, 0.2, 0.158]} scale={[0.03, 0.007, 0.01]} material={luzMat('#2a1014')}><sphereGeometry args={[1, 10, 8]} /></mesh>)}<mesh position={[0, 0.16, 0.17]} scale={[0.022, 0.028, 0.03]} material={mat('#d8a088', 0.1)}><sphereGeometry args={[1, 10, 8]} /></mesh><mesh position={[0, 0.1, 0.15]} scale={[0.035, 0.01, 0.012]} material={luzMat('#5a1c20')}><sphereGeometry args={[1, 10, 8]} /></mesh></group>;

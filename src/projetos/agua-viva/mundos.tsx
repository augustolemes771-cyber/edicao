// agua-viva · cenários: oceano profundo (gancho e chamada), laboratório italiano dos anos 80, fundo do mar (o ciclo), DNA/células
// e os caçadores. Cada um fica num lugar próprio do eixo x; a orquestra (agua.tsx) monta só o que está em cena.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Brilho, D, L, Letreiro, Particulas, V3, chave, eio, eo, lerp, rnd} from '../seca-1877/base';
import {AGUA, AZUL, AnelVolta, BorboletaLagarta, LIMA, Medusa, Peixe, Polipo, ROSA, ROXO, Raios, Tartaruga, matRim, useRim} from './bichos';

export const XL = 1000, XF = -1000, XD = 2000, XP = -2000;
const O3 = new THREE.Object3D();

// cardume de águas-vivas ao fundo, subindo devagar
const Cardume: React.FC<{s: number; n: number; caixa: [V3, V3]; sd?: number; op?: number; vel?: number}> = ({s, n, caixa, sd = 0, op = 0.8, vel = 0.35}) => (
	<>
		{Array.from({length: n}).map((_, i) => {
			const q = [0, 1, 2].map((e) => { const l = caixa[1][e] - caixa[0][e], v = rnd(i, sd + e) * l + (e === 1 ? s * vel * (0.6 + rnd(i, sd + 5)) : 0); return caixa[0][e] + ((v % l) + l) % l; }) as V3;
			const borda = Math.min(1, (q[1] - caixa[0][1]) / 2, (caixa[1][1] - q[1]) / 2);
			return <Medusa key={i} s={s} pos={q} esc={0.55 + rnd(i, sd + 6) * 0.8} fase={rnd(i, sd + 7)} ritmo={0.7 + rnd(i, sd + 8) * 0.4} rot={[(rnd(i, sd + 9) - 0.5) * 0.7, 0, (rnd(i, sd + 10) - 0.5) * 0.7]} n={26} op={op * L(borda)} cor={[AGUA, ROSA, AZUL][i % 3]} cor2={[ROXO, ROXO, AGUA][i % 3]} />;
		})}
	</>
);

// ================================================================ 1 · oceano profundo
const geoDedo = (() => {
	const g = new THREE.SphereGeometry(1, 60, 48), p = g.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const y = p.getY(i), alto = y > 0 ? y * 4.3 : y * 24, junta = 1 + 0.06 * Math.exp(-Math.pow((alto + 11) / 2.2, 2));
		const r = y > 0 ? 1 : 1 / Math.max(0.35, Math.sqrt(1 - y * y));
		p.setXYZ(i, p.getX(i) * 3.6 * r * junta, alto, p.getZ(i) * 3.0 * r * junta);
	}
	g.computeVertexNormals();
	return g;
})();
const geoUnha = (() => {
	const g = new THREE.PlaneGeometry(1, 1, 24, 30), p = g.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const u = p.getX(i) * 2, v = p.getY(i) * 2, w = 2.55 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(v), v > 0 ? 3.2 : 4))) * 0.98 + 0.02;
		p.setXYZ(i, u * w, v * 3.3, 0.55 * (1 - Math.pow((u * w) / 2.9, 2)) - (v > 0 ? 0.55 : 0.12) * v * v);
	}
	g.computeVertexNormals();
	return g;
})();
const geoLua = (() => { const s = new THREE.Shape(); s.absellipse(0, 0, 1.25, 0.85, 0, Math.PI, false, 0); return new THREE.ShapeGeometry(s, 24); })();
const Dedo: React.FC<{y: number}> = ({y}) => {
	const pele = useRim({base: '#a8563f', rim: '#ff9a7a', pot: 2.4, forca: 0.9}), unha = useRim({base: '#e8a596', rim: '#ffe4dc', pot: 2, forca: 0.6, lados: true, dentro: '#e8a596'}), pele2 = useRim({base: '#7a3a2c', rim: '#ff9a7a', pot: 2, forca: 0.3});
	return (
		<group position={[0, y, -6.2]} rotation={[-0.12, 0, 0]}>
			<mesh geometry={geoDedo} material={pele} />
			<group position={[0, 0, 2.62]}>
				<mesh geometry={geoUnha} material={pele2} scale={[1.09, 1.05, 1]} position={[0, -0.1, -0.12]} />
				<mesh geometry={geoUnha} material={unha} />
				<mesh geometry={geoLua} position={[0, -3.0, 0.46]}><meshBasicMaterial color="#d8a89c" /></mesh>
			</group>
			{[0, 1, 2].map((i) => <mesh key={i} material={pele2} position={[0, -9.6 - i * 0.75, 3.05]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1 - i * 0.15, 0.5]}><capsuleGeometry args={[0.07, 3.6, 4, 10]} /></mesh>)}
		</group>
	);
};
export const Oceano0: React.FC<{s: number; T: D; volta: boolean}> = ({s, T, volta}) => {
	// s negativo na chamada do fim: mesma conta, chega em 0 igual ao primeiro quadro
	const morre = volta ? 0 : eio((s - T.morrer + 0.25) / 0.45) * (1 - eo((s - T.volta) / 0.4)), anel = volta ? 0 : L((s - T.volta) / 0.2) * L((T.menor - 0.15 - s) / 0.35);
	const dedo = volta ? -40 : chave(s, [[T.menor - 0.25, -26], [T.unha - 0.15, -0.6], [T.final + 0.1, -0.6], [T.final + 1.0, -34]]);
	const px = volta ? 60 : lerp(34, -3, eio((s - T.final - 0.35) / 2.2));
	const boca = volta ? 0 : 0.12 + 0.88 * eio((s - T.ponto + 0.35) / 0.6);
	return (
		<group>
			<Raios s={s} pos={[0, 26, -30]} op={0.12} />
			<Brilho pos={[0, 60, -80]} tam={130} cor="#2fb8ff" op={0.3} />
			<Medusa s={s} pos={[0, Math.sin(s * 0.9) * 0.12, 0]} rot={[0.08 + morre * 0.35, s * 0.12, 0.06 + morre * 0.45]} fraca={morre} n={64} tent={2.5} />
			<AnelVolta s={s} pos={[0, -0.5, 0]} raio={lerp(1.2, 2.25, eo((s - T.volta) / 0.4))} op={anel} />
			{dedo > -26 && !volta && <Dedo y={dedo} />}
			{!volta && s > T.final && <Peixe s={s} pos={[px, 1.6, -17]} rot={[0, 0.55, 0]} esc={2} boca={boca} />}
			<Cardume s={s} n={13} sd={33} caixa={[[-13, -13, -30], [13, 15, -7]]} op={0.75} />
			<Particulas s={s} n={330} caixa={[[-16, -16, -34], [16, 18, 10]]} cor="#9fe8ff" tam={0.12} vel={[0.12, -0.35, 0]} op={0.7} />
		</group>
	);
};

// ================================================================ 2 · laboratório
const Estudante: React.FC<{s: number; pos: V3; lado: number; cabelo: string; olha: number; oculos?: boolean; longo?: boolean}> = ({s, pos, lado, cabelo, olha, oculos, longo}) => {
	const pele = <meshStandardMaterial color="#c98a68" roughness={0.75} />, jaleco = <meshStandardMaterial color="#a9bccb" roughness={0.9} />, cab = <meshStandardMaterial color={cabelo} roughness={0.8} />;
	const resp = Math.sin(s * 1.6 + lado) * 0.05;
	return (
		<group position={pos} rotation={[0, -lado * 0.42, 0]}>
			<mesh position={[0, 0.6 + resp, 0]} scale={[1, 1, 0.66]}><capsuleGeometry args={[1.95, 3, 10, 26]} />{jaleco}</mesh>
			{/* gola e camisa */}
			<mesh position={[0, 2.9 + resp, 1.0]} rotation={[-0.5, 0, Math.PI]}><coneGeometry args={[0.75, 1.7, 3]} /><meshStandardMaterial color={lado < 0 ? '#1f8f9c' : '#a8327e'} /></mesh>
			<mesh position={[0, 3.55 + resp, 0]}><cylinderGeometry args={[0.55, 0.7, 1.1, 16]} />{pele}</mesh>
			<group position={[0, 5.15 + resp, 0.15]} rotation={[0.24 + olha * 0.12, -lado * 0.18, lado * 0.05]}>
				<mesh scale={[1.12, 1.36, 1.2]}><sphereGeometry args={[1, 32, 24]} />{pele}</mesh>
				<mesh position={[0, 0.34, -0.2]} scale={[1.24, 1.26, 1.24]}><sphereGeometry args={[1, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.56]} />{cab}</mesh>
				<mesh position={[0, longo ? -0.45 : 0.1, -0.55]} scale={[1.2, longo ? 1.9 : 1.1, 0.85]}><sphereGeometry args={[1, 24, 18]} />{cab}</mesh>
				{[-0.75, -0.25, 0.3, 0.8].map((x, i) => <mesh key={i} position={[x, 0.98, 0.72 - Math.abs(x) * 0.3]} scale={[0.42, 0.34, 0.36]}><sphereGeometry args={[1, 14, 10]} />{cab}</mesh>)}
				{[1, -1].map((d) => (
					<React.Fragment key={d}>
						<mesh position={[d * 1.12, -0.05, 0]} scale={[0.16, 0.3, 0.22]}><sphereGeometry args={[1, 12, 10]} />{pele}</mesh>
						<mesh position={[d * 0.4, 0.02, 1.13]} scale={[0.12, 0.17, 0.07]}><sphereGeometry args={[1, 14, 10]} /><meshBasicMaterial color="#0a0f18" /></mesh>
						<mesh position={[d * 0.4 + 0.04, 0.08, 1.2]} scale={0.035}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#ffffff" /></mesh>
						<mesh position={[d * 0.41, 0.36 + olha * 0.12, 1.1]} rotation={[0, 0, -d * 0.12]}><boxGeometry args={[0.36, 0.07, 0.08]} />{cab}</mesh>
						{oculos && <mesh position={[d * 0.42, 0.02, 1.22]}><torusGeometry args={[0.31, 0.035, 8, 28]} /><meshStandardMaterial color="#10141c" /></mesh>}
					</React.Fragment>
				))}
				{oculos && <mesh position={[0, 0.05, 1.24]}><boxGeometry args={[0.24, 0.05, 0.05]} /><meshStandardMaterial color="#10141c" /></mesh>}
				<mesh position={[0, -0.24, 1.22]} scale={[0.13, 0.2, 0.17]}><sphereGeometry args={[1, 12, 10]} />{pele}</mesh>
				<mesh position={[0, -0.68, 1.03]} scale={[0.2 - olha * 0.05, 0.035 + olha * 0.12, 0.05]}><sphereGeometry args={[1, 14, 8]} /><meshStandardMaterial color="#6a2a2a" /></mesh>
			</group>
			{[1, -1].map((d) => (
				<group key={d} position={[d * 1.95, 1.9, 0.2]} rotation={[-0.12, 0, d * 0.1]}>
					<mesh position={[0, -1.25, 0]}><capsuleGeometry args={[0.52, 1.9, 6, 14]} />{jaleco}</mesh>
					<group position={[0, -2.4, 0]} rotation={[-0.3, 0, -d * 0.06]}><mesh position={[0, -0.75, 0]}><capsuleGeometry args={[0.44, 1.3, 6, 14]} />{jaleco}</mesh><mesh position={[0, -1.8, 0]} scale={[0.4, 0.5, 0.3]}><sphereGeometry args={[1, 14, 10]} />{pele}</mesh></group>
				</group>
			))}
		</group>
	);
};
const Microscopio: React.FC<{pos: V3; rot: number}> = ({pos, rot}) => {
	const m = <meshStandardMaterial color="#e6edf4" roughness={0.4} metalness={0.2} />, e = <meshStandardMaterial color="#1a2230" roughness={0.5} metalness={0.4} />;
	const arco = useMemo(() => new THREE.TorusGeometry(1.5, 0.27, 12, 30, Math.PI * 0.95), []);
	return (
		<group position={pos} rotation={[0, rot, 0]}>
			<mesh position={[0, 0.18, 0]}><boxGeometry args={[2.3, 0.36, 1.7]} />{e}</mesh>
			<mesh geometry={arco} position={[0.15, 2.0, 0]} rotation={[0, 0, -Math.PI / 2]}>{m}</mesh>
			<mesh position={[-0.35, 1.45, 0]}><boxGeometry args={[1.7, 0.14, 1.5]} />{e}</mesh>
			<mesh position={[-0.45, 0.75, 0]}><cylinderGeometry args={[0.3, 0.42, 0.7, 18]} />{m}</mesh>
			<mesh position={[-0.45, 1.54, 0]}><boxGeometry args={[1.1, 0.04, 0.4]} /><meshBasicMaterial color={AGUA} /></mesh>
			<group position={[-0.45, 3.1, 0]} rotation={[0, 0, 0]}>
				<mesh><cylinderGeometry args={[0.36, 0.36, 1.7, 20]} />{m}</mesh>
				<mesh position={[0, -0.95, 0]}><cylinderGeometry args={[0.5, 0.42, 0.24, 20]} />{e}</mesh>
				{[-0.24, 0.24].map((z) => <mesh key={z} position={[0, -1.22, z]}><cylinderGeometry args={[0.13, 0.09, 0.42, 12]} />{m}</mesh>)}
				<mesh position={[-0.22, 1.25, 0]} rotation={[0, 0, 0.45]}><cylinderGeometry args={[0.27, 0.27, 1.1, 18]} />{e}</mesh>
			</group>
			{[1, -1].map((d) => <mesh key={d} position={[1.0, 1.1, d * 0.42]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.34, 0.34, 0.24, 18]} />{e}</mesh>)}
		</group>
	);
};
const Frasco: React.FC<{pos: V3; cor: string; esc?: number}> = ({pos, cor, esc = 1}) => {
	const g = useMemo(() => ({vidro: new THREE.LatheGeometry([[0, 0], [0.95, 0], [1, 0.12], [0.34, 1.7], [0.34, 2.5], [0.42, 2.56]].map(([x, y]) => new THREE.Vector2(x, y)), 28), liq: new THREE.LatheGeometry([[0, 0.05], [0.9, 0.05], [0.93, 0.14], [0.6, 0.95], [0, 0.95]].map(([x, y]) => new THREE.Vector2(x, y)), 28)}), []);
	const v = useRim({base: '#0a1a2a', rim: '#bfeaff', pot: 1.8, forca: 0.8, adit: true, lados: true});
	return <group position={pos} scale={esc}><mesh geometry={g.liq}><meshBasicMaterial color={cor} transparent opacity={0.6} /></mesh><mesh geometry={g.vidro} material={v} /></group>;
};
const POL_LAB = Array.from({length: 15}, (_, i) => { const r = 1.42 * Math.sqrt((i + 0.4) / 15), a = i * 2.4; return {p: [Math.cos(a) * r, 0.22, Math.sin(a) * r] as V3, t: rnd(i, 60)}; });
export const Laboratorio: React.FC<{s: number; T: D}> = ({s, T}) => {
	const vidro = useRim({base: '#06202c', rim: '#8fe4f4', pot: 2.6, forca: 0.6, adit: true, lados: true});
	const novo = eio((s - T.quando) / 0.7), acha = eo((s - T.fundo) / 0.5); // tempo passa; depois eles olham de novo
	const gira = -s * 0.5 - 22 * novo;
	const vieram = L((s - T.vieram + 0.1) / 0.3);
	return (
		<group position={[XL, 0, 0]}>
			<hemisphereLight args={['#5a86d8', '#101828', 0.75]} />
			<directionalLight position={[-8, 14, 12]} intensity={0.75} color="#8fb4ff" />
			<pointLight position={[0, 3, 0.6]} intensity={lerp(34, 48, acha)} distance={22} color="#8fe6f0" />
			<pointLight position={[-6.6, 7, -1]} intensity={55} distance={16} color="#ffb46a" />
			<pointLight position={[7, 10, 4]} intensity={60} distance={22} color="#c06aff" />
			{/* bancada e parede */}
			<mesh position={[0, -0.35, -0.6]}><boxGeometry args={[30, 0.7, 8.4]} /><meshStandardMaterial color="#27415a" roughness={0.45} metalness={0.2} /></mesh>
			<mesh position={[0, -0.02, 3.62]}><boxGeometry args={[30, 0.06, 0.06]} /><meshBasicMaterial color={AGUA} /></mesh>
			<mesh position={[0, -5, 3.4]}><boxGeometry args={[30, 8.6, 0.3]} /><meshStandardMaterial color="#152538" /></mesh>
			<mesh position={[0, 8, -14]}><planeGeometry args={[60, 40]} /><meshStandardMaterial color="#1c3550" roughness={0.95} /></mesh>
			{/* janela com a lua sobre o mar da Riviera */}
			<group position={[0, 13.6, -13.8]}>
				<mesh><planeGeometry args={[8.6, 7.4]} /><meshBasicMaterial color="#0a1c4a" /></mesh>
				<mesh position={[1.7, 1.6, 0.05]}><circleGeometry args={[1.0, 32]} /><meshBasicMaterial color={[1.5, 1.45, 1.2]} toneMapped={false} /></mesh>
				<mesh position={[0, -2.3, 0.06]}><planeGeometry args={[8.6, 2.8]} /><meshBasicMaterial color="#0d3a6a" /></mesh>
				{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[1.7 + Math.sin(s * 2 + i) * 0.15, -1.15 - i * 0.42, 0.08]}><planeGeometry args={[1.5 - i * 0.12, 0.09]} /><meshBasicMaterial color="#cfe8ff" /></mesh>)}
				{[-3.4, -2.4, -1.7].map((x, i) => <mesh key={x} position={[x, -0.9 + i * 0.05, 0.07]}><planeGeometry args={[0.8, 1.3 - i * 0.3]} /><meshBasicMaterial color="#132a4a" /></mesh>)}
				{[-3.5, -3.2, -2.4, -1.7].map((x, i) => <mesh key={x} position={[x, -0.75 - (i % 2) * 0.25, 0.09]}><planeGeometry args={[0.13, 0.18]} /><meshBasicMaterial color="#ffc46a" /></mesh>)}
				{[[0, 3.75, 9.1, 0.35], [0, -3.75, 9.6, 0.4], [0, 0, 0.22, 7.4], [0, 0.3, 8.6, 0.2], [-4.4, 0, 0.35, 7.8], [4.4, 0, 0.35, 7.8]].map(([x, y, w, h], i) => <mesh key={i} position={[x, y, 0.15]}><boxGeometry args={[w, h, 0.3]} /><meshStandardMaterial color="#8a9ab0" /></mesh>)}
			</group>
			{/* prateleiras com vidros */}
			{[1, -1].map((d) => [6.6, 10.4].map((y) => (
				<group key={`${d}${y}`} position={[d * 8.4, y, -12.6]}>
					<mesh><boxGeometry args={[7, 0.25, 2]} /><meshStandardMaterial color="#3a5470" /></mesh>
					{[0, 1, 2, 3].map((i) => <mesh key={i} position={[-2.4 + i * 1.55, 0.95 + rnd(i, y) * 0.3, 0]}><cylinderGeometry args={[0.5, 0.5, 1.5 + rnd(i, y) * 0.6, 16]} /><meshStandardMaterial color={['#1f8f9c', '#7a3a9c', '#2f5aa8', '#a8427e'][(i + Math.round(y)) % 4]} emissive={['#0a5a64', '#4a1a6a', '#123a7a', '#6a1a4a'][(i + Math.round(y)) % 4]} emissiveIntensity={0.9} roughness={0.2} /></mesh>)}
				</group>
			)))}
			{/* relógio de parede: dispara quando o tempo passa */}
			<group position={[-3.4, 9.6, -7.5]} scale={1.15}>
				<mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1.35, 1.35, 0.25, 40]} /><meshStandardMaterial color="#dfe9f2" emissive="#6a8aa8" emissiveIntensity={0.25} /></mesh>
				<mesh><torusGeometry args={[1.38, 0.14, 10, 48]} /><meshStandardMaterial color="#1a2a40" /></mesh>
				{Array.from({length: 12}).map((_, i) => <mesh key={i} position={[Math.sin(i * Math.PI / 6) * 1.08, Math.cos(i * Math.PI / 6) * 1.08, 0.15]} rotation={[0, 0, -i * Math.PI / 6]}><boxGeometry args={[0.06, 0.2, 0.03]} /><meshBasicMaterial color="#1a2a40" /></mesh>)}
				<group rotation={[0, 0, gira]}><mesh position={[0, 0.42, 0.18]}><boxGeometry args={[0.08, 0.95, 0.04]} /><meshBasicMaterial color="#1a2a40" /></mesh></group>
				<group rotation={[0, 0, gira / 6 + 2]}><mesh position={[0, 0.28, 0.2]}><boxGeometry args={[0.11, 0.62, 0.04]} /><meshBasicMaterial color="#d8327e" /></mesh></group>
			</group>
			<Estudante s={s} pos={[-3.6, 0.6, -5.7]} lado={-1} cabelo="#2a1a14" olha={acha} />
			<Estudante s={s} pos={[3.6, 0.3, -5.7]} lado={1} cabelo="#a8482a" olha={acha} oculos />
			<Microscopio pos={[4.3, 0, 0.7]} rot={-0.5} />
			<Frasco pos={[-3.7, 0, 1.2]} cor={ROSA} esc={0.9} /><Frasco pos={[-5.3, 0, 0]} cor={AZUL} esc={1.15} />
			{/* luminária */}
			<group position={[-6.4, 0, -1.5]}><mesh position={[0, 3, 0]}><cylinderGeometry args={[0.1, 0.1, 6, 8]} /><meshStandardMaterial color="#8a9ab0" /></mesh><mesh position={[0.6, 6.2, 0.3]} rotation={[0, 0, 0.5]}><coneGeometry args={[1, 1.1, 24, 1, true]} /><meshStandardMaterial color="#d8327e" side={THREE.DoubleSide} /></mesh><Brilho pos={[0.8, 5.8, 0.4]} tam={5} cor="#ffb46a" op={0.6} /></group>
			{/* o pote */}
			<mesh material={vidro} position={[0, 2.3, 0]}><cylinderGeometry args={[1.8, 1.8, 4.6, 48, 1, true]} /></mesh>
			<mesh position={[0, 4.62, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.82, 0.09, 10, 56]} /><meshBasicMaterial color="#9fdcea" /></mesh>
			<mesh position={[0, 0.1, 0]}><cylinderGeometry args={[1.82, 1.82, 0.2, 48]} /><meshStandardMaterial color="#5ab4c8" roughness={0.3} /></mesh>
			<mesh position={[0, 0.215, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.74, 48]} /><meshStandardMaterial color="#5a4a38" roughness={1} emissive="#0a2a30" /></mesh>
			<mesh position={[0, 4.1 + Math.sin(s * 1.5) * 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.76, 48]} /><meshBasicMaterial color="#5af4ec" transparent opacity={0.22} side={THREE.DoubleSide} depthWrite={false} /></mesh>
			<Brilho pos={[0, 2.2, -1]} tam={9} cor="#1fd8d0" op={0.3} />
			{[0, 1, 2, 3, 4].map((i) => {
				const cai = eio((s - T.quando - i * 0.07) / 0.75), y0 = 1.9 + (i % 3) * 0.72 + Math.sin(s * 0.8 + i * 2) * 0.16;
				return <Medusa key={i} s={s} fase={i * 0.23} pos={[Math.cos(i * 2.4 + s * 0.25) * 0.85, lerp(y0, 0.4, cai), Math.sin(i * 2.4 + s * 0.25) * 0.8]} rot={[0.15, 0, (i - 2) * 0.13]} esc={0.4 * (1 - 0.55 * cai)} morfo={cai} tent={2 * (1 - L(cai * 1.5))} op={1 - L((s - T.fundo - 0.2 - i * 0.1) / 0.3)} n={26} cor={i % 2 ? ROSA : AGUA} />;
			})}
			{POL_LAB.map((q, i) => <Polipo key={i} s={s} i={i} pos={q.p} esc={0.42 + rnd(i, 61) * 0.16} k={eo((s - T.fundo - 0.05 - q.t * 0.9) / 0.4)} />)}
			{/* "das próprias adultas": a adulta aparece em holograma em cima dos pólipos e o anel mostra a volta */}
			{vieram > 0 && <Medusa s={s} pos={[0, 2.75, 0]} esc={0.62 * eo(vieram)} op={0.95 * vieram} n={40} tent={1.3} cor={ROSA} />}
			<AnelVolta s={s} pos={[0, 2.2, 0.9]} raio={1.35} op={vieram * 0.9} cor={AGUA} />
			<Particulas s={s} n={70} caixa={[[-1.4, 0.4, -1.3], [1.4, 4, 1.3]]} cor="#bffff6" tam={0.06} vel={[0, 0.5, 0]} op={0.8} />
			<Particulas s={s} n={60} caixa={[[-9, 1, -8], [9, 14, 8]]} cor="#8fb4ff" tam={0.08} vel={[0.2, 0.1, 0]} op={0.4} />
		</group>
	);
};

// ================================================================ 3 · fundo do mar: a volta
const altChao = (x: number, z: number) => Math.sin(x * 0.21) * 0.5 + Math.cos(z * 0.17 + x * 0.09) * 0.6 + Math.max(0, Math.hypot(x, z + 4) - 13) * 0.14 - 0.3 * Math.exp(-(x * x + z * z) / 30);
const geoPedra = (() => {
	const q = new THREE.IcosahedronGeometry(1, 3), pp = q.attributes.position;
	for (let i = 0; i < pp.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(pp, i), k = 1 + 0.13 * Math.sin(v.x * 6 + 1) * Math.cos(v.z * 5 + v.y * 3) * (1 - v.y * v.y); pp.setXYZ(i, v.x * k, Math.min(v.y * k, 0.97), v.z * k); }
	q.computeVertexNormals();
	return q;
})();
const Relevo: React.FC<{base?: string}> = ({base = '#14304a'}) => {
	const g = useMemo(() => {
		const p0 = new THREE.PlaneGeometry(130, 130, 110, 110).rotateX(-Math.PI / 2), p = p0.attributes.position;
		for (let i = 0; i < p.count; i++) p.setY(i, altChao(p.getX(i), p.getZ(i)) + rnd(i, 3) * 0.16);
		p0.computeVertexNormals();
		return p0;
	}, []);
	const pedras = useMemo(() => {
		const q = new THREE.IcosahedronGeometry(1, 2), pp = q.attributes.position;
		for (let i = 0; i < pp.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(pp, i), k = 1 + 0.17 * Math.sin(v.x * 5 + 1) * Math.cos(v.y * 4 + v.z * 3); pp.setXYZ(i, v.x * k, v.y * k, v.z * k); }
		q.computeVertexNormals();
		const m = new THREE.InstancedMesh(q, matRim({base: '#1c3c58', rim: '#3fa8d8', pot: 2.6, forca: 0.55}), 46);
		for (let i = 0; i < 46; i++) { const a = rnd(i, 1) * 6.28, r = 5.5 + rnd(i, 2) * 24, x = Math.cos(a) * r, z = Math.sin(a) * r - 5; O3.position.set(x, altChao(x, z), z); O3.scale.set(0.5 + rnd(i, 3) * 1.9, 0.4 + rnd(i, 4) * 1.5, 0.5 + rnd(i, 5) * 1.7); if (z > 4) O3.scale.multiplyScalar(0.35); O3.rotation.set(rnd(i, 6), rnd(i, 7) * 6, 0); O3.updateMatrix(); m.setMatrixAt(i, O3.matrix); }
		m.frustumCulled = false;
		return m;
	}, []);
	const mat = useRim({base, rim: '#2f7ab0', pot: 3, forca: 0.35});
	return <><mesh geometry={g} material={mat} /><primitive object={pedras} /></>;
};
// corais em leque e algas que balançam, com pontas acesas
const Corais: React.FC<{s: number}> = ({s}) => {
	const {gs, pts} = useMemo(() => {
		const pts: number[][] = [];
		const gs = [0, 1, 2].map((sd) => {
			const l: THREE.BufferGeometry[] = [], po: number[] = [];
			const ramo = (o: THREE.Vector3, ang: number, c: number, r: number, n: number, id: number) => {
				const f = o.clone().add(new THREE.Vector3(Math.sin(ang) * c, Math.cos(ang) * c, (rnd(id, sd + 4) - 0.5) * 0.4));
				l.push(new THREE.TubeGeometry(new THREE.LineCurve3(o, f), 1, r, 6));
				if (!n) { po.push(f.x, f.y, f.z); return; }
				for (const d of [-1, 1]) ramo(f, ang + d * (0.3 + rnd(id * 2 + d, sd) * 0.3), c * 0.78, r * 0.72, n - 1, id * 2 + (d > 0 ? 1 : 0));
			};
			ramo(new THREE.Vector3(), 0, 1.1, 0.13, 5, 1);
			pts.push(po);
			return mergeGeometries(l);
		});
		return {gs, pts: pts.map((p) => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)))};
	}, []);
	const ms = useMemo(() => [matRim({base: '#7a1f6a', rim: ROSA, pot: 1.5, forca: 0.7}), matRim({base: '#1a5a7a', rim: AGUA, pot: 1.5, forca: 0.7}), matRim({base: '#3a2a9a', rim: ROXO, pot: 1.5, forca: 0.9})], []);
	return (
		<>
			{Array.from({length: 15}).map((_, i) => {
				const lado = i % 2 ? 1 : -1, x = lado * (4.6 + rnd(i, 11) * 11), z = -3 - rnd(i, 12) * 16, j = i % 3;
				return <group key={i} position={[x, altChao(x, z) - 0.15, z]} rotation={[0, rnd(i, 13) - 0.5, Math.sin(s * 0.9 + i) * 0.04]} scale={0.8 + rnd(i, 14) * 0.7}><mesh geometry={gs[j]} material={ms[j]} /><points geometry={pts[j]}><pointsMaterial color={['#ffb0ec', '#a0fff4', '#c8b8ff'][j]} size={0.13} toneMapped={false} /></points></group>;
			})}
		</>
	);
};
export const BORB: V3 = [17, 9, -6];
const COLONIA = Array.from({length: 13}, (_, i) => { const a = i * 2.4 + 0.6, r = i === 0 ? 0 : 0.75 + Math.sqrt(i) * 0.62; return [Math.cos(a) * r, Math.sin(a) * r * 0.8] as [number, number]; });
export const Fundo: React.FC<{s: number; T: D}> = ({s, T}) => {
	const ferida = eio((s - T.ferida) / 0.6), enc = eio((s - T.encolhe + 0.1) / 0.8), perde = eio((s - T.perde) / 1.0), cai = eio((s - T.perde - 0.25) / (T.vira - T.perde - 0.05)), bola = eio((s - T.afunda) / 0.75);
	const yChao = altChao(0, 0) + 0.42;
	const y = lerp(6.2 + Math.sin(s) * 0.12, yChao, cai);
	const cresce = eo((s - T.pol2 + 0.15) / 0.8), cisto = 1 - L((s - T.pol2) / 0.35);
	const dias = L((s - T.poucos) / 0.2) * L((T.pol2 - s) / 0.3), broto = eio((s - T.dali + 0.5) / 0.9);
	const pulso = s > T.vira ? 1 + 0.07 * Math.sin((s - T.vira) * 9) : 1;
	const base = useRim({base: '#234a6a', rim: '#5fd0ff', pot: 2.4, forca: 0.6});
	const k = eio((s - T.voltar + 0.35) / 1.15);
	return (
		<group position={[XF, 0, 0]}>
			<Raios s={s} pos={[0, 30, -24]} op={0.1 + 0.16 * dias * (0.5 + 0.5 * Math.sin(s * 16))} cor="#5fd8ff" />
			<Relevo /><Corais s={s} />
			<mesh material={base} geometry={geoPedra} position={[0, altChao(0, 0) - 0.72, 0]} scale={[2.1, 1.02, 1.8]} />
			{cisto > 0 && <Medusa s={s} pos={[0, y, 0]} rot={[0.12 + ferida * 0.3 * (1 - bola), s * 0.15, ferida * 0.55 * (1 - bola)]} esc={lerp(1, 0.62, enc) * pulso * (0.4 + 0.6 * cisto)} morfo={bola} tent={2.4 * (1 - perde)} abre={lerp(0.55, 0.15, ferida)} fraca={ferida * (1 - bola) * 0.6} n={60} cor2={ROSA} cor={bola > 0.5 ? ROSA : AGUA} op={cisto} />}
			{bola > 0 && cisto > 0 && <Brilho pos={[0, y, 0.3]} tam={2.6 * pulso} cor="#ff9ad8" op={0.6 * bola * cisto} />}
			{/* pedacinhos dos tentáculos que se soltam */}
			{perde > 0.05 && s < T.vira + 1 && Array.from({length: 22}).map((_, i) => { const t = Math.max(0, s - T.perde - rnd(i, 1) * 0.6), a = i * 2.4; return t > 0 ? <Brilho key={i} pos={[Math.cos(a) * (0.7 + t * 0.9), y - 0.8 - rnd(i, 2) * 1.6 + t * 0.3, Math.sin(a) * (0.7 + t * 0.7)]} tam={0.22} cor={AGUA} op={0.9 * L(1 - t / 1.5)} /> : null; })}
			{COLONIA.map(([x, z], i) => <Polipo key={i} s={s} i={i} pos={[x, i === 0 ? altChao(0, 0) + 0.2 : altChao(x, z) + (Math.hypot(x / 2.6, z / 2.1) < 1 ? 0.25 * (1 - Math.hypot(x / 2.6, z / 2.1)) : -0.05), z]} esc={i === 0 ? 1.55 : 0.8 + rnd(i, 71) * 0.45} k={i === 0 ? cresce : eo((s - T.pol2 - 0.5 - i * 0.09) / 0.7)} broto={broto * (1 - 0.9 * eio((s - T.brotam - 0.1 - i * 0.04) / 0.4))} />)}
			{/* novas águas-vivas soltando-se e subindo */}
			{s > T.brotam - 0.1 && Array.from({length: 20}).map((_, i) => {
				const t = Math.max(0, s - T.brotam - rnd(i, 81) * 0.8), [x, z] = COLONIA[i % 13], q = eo(t / 0.7);
				return t > 0 ? <Medusa key={i} s={s} fase={rnd(i, 82)} ritmo={1.4} pos={[x * (1 + t * 0.3) + Math.sin(t * 1.5 + i) * 0.4, 1.5 + t * (2.6 + rnd(i, 83) * 1.6), z * (1 + t * 0.2)]} rot={[Math.sin(t * 2 + i) * 0.2, 0, Math.cos(t * 1.7 + i) * 0.25]} esc={(0.24 + rnd(i, 84) * 0.22) * q} tent={0.9 + t * 0.5} n={22} cor={i % 3 === 0 ? ROSA : AGUA} /> : null;
			})}
			{s > T.como - 0.9 && s < T.dali + 0.5 && <BorboletaLagarta s={s} pos={[BORB[0], BORB[1] + Math.sin(s * 2) * 0.15, BORB[2]]} k={k} esc={1.05} op={eo((s - T.como + 0.8) / 0.5)} />}
			<AnelVolta s={s} pos={[BORB[0], BORB[1], BORB[2] - 1.5]} raio={3.75} op={L((s - T.voltar + 0.2) / 0.25) * L((T.dali + 0.2 - s) / 0.3)} cor={LIMA} />
			<Cardume s={s} n={8} sd={40} caixa={[[-16, 5, -26], [24, 20, -13]]} op={0.55} />
			<Particulas s={s} n={300} caixa={[[-18, 0, -24], [26, 22, 10]]} cor="#8fe4ff" tam={0.12} vel={[0.15, -0.3, 0]} op={0.7} />
		</group>
	);
};

// ================================================================ 4 · DNA e células
const N_DNA = 150, PASSO = 0.62, RD = 3.1;
const helice = (i: number, d: number): V3 => { const a = i * 0.3 + (d > 0 ? 0 : 2.5); return [Math.cos(a) * RD, i * PASSO, Math.sin(a) * RD]; };
const TRECHO: [number, number] = [50, 68];
const fita = (a: number, b: number, d: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length: b - a + 1}, (_, i) => new THREE.Vector3(...helice(a + i, d)))), (b - a) * 5, 0.3, 10);
const PARES: [string, string][] = [[AGUA, ROSA], [ROXO, '#ffcf3a'], [ROSA, AGUA], ['#ffcf3a', ROXO]];
const degraus = (a: number, b: number, sd: number) => {
	const c = new THREE.CylinderGeometry(0.13, 0.13, 1, 8).rotateZ(Math.PI / 2), n = (b - a + 1) * 2;
	const m = new THREE.InstancedMesh(c, new THREE.MeshBasicMaterial({color: '#ffffff'}), n);
	const nos = new THREE.InstancedMesh(new THREE.SphereGeometry(0.42, 16, 12), matRim({base: '#2a5ad0', rim: '#bfe4ff', pot: 1.8, forca: 0.9}), n);
	for (let i = a; i <= b; i++) {
		const p = new THREE.Vector3(...helice(i, 1)), q = new THREE.Vector3(...helice(i, -1)), meio = p.clone().lerp(q, 0.5), par = PARES[Math.floor(rnd(i, sd) * 4)];
		[p, q].forEach((v, j) => {
			const e = (i - a) * 2 + j, centro = v.clone().lerp(meio, 0.52), dir = v.clone().sub(meio);
			O3.position.copy(centro); O3.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir.clone().normalize()); O3.scale.set(dir.length() * 0.92, 1, 1); O3.updateMatrix(); m.setMatrixAt(e, O3.matrix); m.setColorAt(e, new THREE.Color(par[j]).multiplyScalar(0.85));
			O3.position.copy(v); O3.quaternion.identity(); O3.scale.setScalar(1); O3.updateMatrix(); nos.setMatrixAt(e, O3.matrix);
		});
	}
	m.frustumCulled = nos.frustumCulled = false;
	return {m, nos};
};
export const Y_CEL = 74;
const CEL = Array.from({length: 27}, (_, i) => { const a = i * 2.399, r = Math.sqrt(i) * 2.15; return {p: [Math.cos(a) * r * 0.82, Math.sin(a) * r * 1.25, (rnd(i, 90) - 0.5) * 5 - r * 0.25] as V3, t: rnd(i, 91), e: 1.25 + rnd(i, 92) * 0.5}; });
const geoCel = [
	new THREE.SphereGeometry(1, 36, 26),
	(() => { const g = new THREE.SphereGeometry(1, 48, 32), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), a = Math.atan2(v.y, v.x), k = 1 + 0.42 * Math.pow(Math.max(0, Math.cos(a * 5)), 3) * (1 - v.z * v.z); p.setXYZ(i, v.x * k, v.y * k, v.z * 0.75); } g.computeVertexNormals(); return g; })(),
	(() => { const g = new THREE.SphereGeometry(1, 36, 26), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setXYZ(i, p.getX(i) * 0.5 * (1 - y * y * 0.4), y * 1.55, p.getZ(i) * 0.5); } g.computeVertexNormals(); return g; })(),
];
export const Codigo: React.FC<{s: number; T: D}> = ({s, T}) => {
	const g = useMemo(() => ({
		f1: fita(0, N_DNA, 1), f2: fita(0, N_DNA, -1), d: degraus(0, N_DNA, 5), c1: fita(...TRECHO, 1), c2: fita(...TRECHO, -1), cd: degraus(...TRECHO, 5), cd2: degraus(...TRECHO, 5),
	}), []);
	const azul = useRim({base: '#1a4fc0', rim: '#7ac8ff', pot: 1.8, forca: 1.1}), roxo = useRim({base: '#6a2ac8', rim: '#e0a0ff', pot: 1.8, forca: 1.1}), copia = useRim({base: '#4a9a10', rim: '#d8ff8a', pot: 1.6, forca: 1.3});
	const mcel = useMemo(() => ({a: matRim({base: '#0f6a7a', rim: AGUA, pot: 1.7, forca: 1.3, adit: true}), b: matRim({base: '#8a1f6a', rim: ROSA, pot: 1.7, forca: 1.3, adit: true}), c: matRim({base: '#5a7a10', rim: LIMA, pot: 1.7, forca: 1.2, adit: true}), na: matRim({base: '#1fa8b8', rim: '#d0fff8', forca: 0.8}), nb: matRim({base: '#d83a9a', rim: '#ffd0ee', forca: 0.8}), nc: matRim({base: '#8ac81f', rim: '#f0ffd0', forca: 0.8})}), []);
	const copiaK = eo((s - T.copias + 0.1) / 0.7), acende = L((s - T.acharam) / 0.4), conserta = L((s - T.consertam) / 1.0), giro = s * 0.32;
	const yc = ((TRECHO[0] + TRECHO[1]) / 2) * PASSO, quebra = 1 - eo((s - T.consertam - 0.35) / 0.4);
	const some = eio((s - T.misterio) / 1.2);
	const cel = s > T.agora - 0.4;
	return (
		<group position={[XD, 0, 0]}>
			{s < T.outro + 1 && (
				<group position={[0, -130 * eio((s - T.agora) / 1.7), 0]} rotation={[0, giro, 0]}>
					<mesh geometry={g.f1} material={azul} /><mesh geometry={g.f2} material={roxo} /><primitive object={g.d.m} /><primitive object={g.d.nos} />
				</group>
			)}
			{/* o gene acende e ganha cópias extras, uma de cada lado */}
			{acende > 0 && s < T.agora + 0.8 && <Brilho pos={[0, yc, 0]} tam={17} cor={LIMA} op={0.25 * acende} />}
			{copiaK > 0 && s < T.agora + 1 && [1, -1].map((d) => (
				<group key={d} position={[d * 3.9 * copiaK, -yc * 0.45 + yc - 130 * eio((s - T.agora) / 1.7), 1.5 * copiaK]} scale={0.45 * copiaK + 0.02} rotation={[0, 0, d * -0.08]}>
					<group rotation={[0, giro * 1.8 * d, 0]}><group position={[0, -yc + yc * 0.45 / 0.45 * 1, 0]}><mesh geometry={g.c1} material={copia} /><mesh geometry={g.c2} material={copia} /><primitive object={d > 0 ? g.cd.m : g.cd2.m} /></group></group>
				</group>
			))}
			{/* conserto: uma faísca percorre a hélice e fecha a falha */}
			{conserta > 0 && s < T.agora + 0.6 && [0, 1].map((j) => { const u = L((s - T.consertam) / 0.9), a = u * 9 + j * Math.PI + giro; return <Brilho key={j} pos={[Math.cos(a) * 3.6, yc - 6 + u * 13, Math.sin(a) * 3.6 + 0.4]} tam={3.4} cor="#eaff9a" op={0.95 * Math.sin(L(u) * Math.PI)} />; })}
			{s > T.acharam && quebra > 0.02 && s < T.agora && <Brilho pos={[0, yc + 2.5, 3.4]} tam={2 + Math.sin(s * 20) * 0.4} cor="#ff4a4a" op={0.7 * quebra * acende} />}
			{s > T.misterio && <group position={[0, Y_CEL, 0]} rotation={[0, Math.sin((s - T.misterio) * 1.6) * 0.35, 0]}><Letreiro texto="?" tam={6.4} pos={[0, 0.8, 0]} cor="#c86aff" forca={1.5} prof={0.2} escala={eo((s - T.misterio) / 0.5) * (1 + 0.04 * Math.sin(s * 6))} /><Brilho pos={[0, 0, -1.5]} tam={19} cor={ROXO} op={0.45 * eo((s - T.misterio) / 0.6)} /></group>}
			{cel && CEL.map((c, i) => {
				const muda = T.mudando - 0.25 + c.t * 1.1, k = eio((s - muda) / 0.45), alvo = 1 + (i % 2), entra = eo((s - T.agora + 0.3 - c.t * 0.5) / 0.6), ap = 1 - some * (c.t < 0.75 ? 0.92 : 0.2);
				const y = c.p[1] + Math.sin(s * 0.9 + i) * 0.25, antes = [mcel.a, mcel.na] as const, dep = alvo === 1 ? ([mcel.b, mcel.nb] as const) : ([mcel.c, mcel.nc] as const);
				const e = c.e * entra * ap * (1 + 0.3 * Math.sin(k * Math.PI));
				if (e < 0.02) return null;
				return (
					<group key={i} position={[c.p[0], Y_CEL + y, c.p[2]]} rotation={[Math.sin(s * 0.5 + i) * 0.2, Math.sin(s * 0.4 + i) * 0.2, s * 0.15 * (i % 2 ? 1 : -1) + i]} scale={e}>
						{k < 1 && <><mesh geometry={geoCel[0]} material={antes[0]} scale={1 - k * 0.4} /><mesh geometry={geoCel[0]} material={antes[1]} scale={0.36 * (1 - k)} /></>}
						{k > 0 && <><mesh geometry={geoCel[alvo]} material={dep[0]} scale={0.6 * k + 0.4 * k * k} /><mesh geometry={geoCel[0]} material={dep[1]} scale={0.36 * k} /></>}
					</group>
				);
			})}
			<Particulas s={s} n={330} caixa={[[-15, 0, -22], [15, 100, 16]]} cor="#a8b8ff" tam={0.17} vel={[0.2, 1.2, 0]} op={0.75} />
		</group>
	);
};

// ================================================================ 5 · os caçadores
export const Cacadores: React.FC<{s: number; T: D}> = ({s, T}) => {
	// peixe: atravessa da direita e engole em "come"; tartaruga: vem da esquerda e morde em "também"
	const bote = T.come + 0.12, dx = s < bote ? lerp(15, 3.2, Math.pow(L((s - T.peixe + 0.9) / (bote - T.peixe + 0.9)), 1.6)) : 3.2 - (s - bote) * 17;
	const bocaP = s < bote ? eio((s - bote + 0.75) / 0.5) : 1 - eo((s - bote) / 0.12);
	const morde = T.tambem + 0.2, tx = s < morde ? lerp(-19, -3.9, eio((s - T.tart + 1.1) / (morde - T.tart + 1.1))) : -3.9 + (s - morde) * 5;
	const bocaT = s < morde ? eio((s - morde + 0.6) / 0.45) : 1 - eo((s - morde) / 0.12);
	const vivo = s > T.pode - 0.4;
	return (
		<group position={[XP, 0, 0]}>
			<Raios s={s} pos={[0, 30, -26]} op={0.13} cor="#6a8aff" />
			<Brilho pos={[0, 40, -70]} tam={110} cor="#4a5aff" op={0.35} />
			{/* uma sombra passa ao fundo antes do ataque */}
			{s < T.come && <Peixe s={s} pos={[lerp(-17, 20, L((s - T.so) / (T.come - T.so))), 4.6, -20]} rot={[0, Math.PI - 0.25, 0]} esc={1.5} boca={0.35} />}
			{s < bote + 0.03 && <Medusa s={s} pos={[0, 0.3 + Math.sin(s) * 0.15, 0]} rot={[0, 0, -0.1]} esc={1.15} n={56} />}
			{s > T.peixe - 1 && s < bote + 2.4 && <Peixe s={s} pos={[dx, 0, 0]} rot={[0, 0.12, 0]} esc={1.35} boca={bocaP} />}
			{s < morde + 0.03 && s > T.come + 0.3 && <Medusa s={s} pos={[lerp(9, 1.6, eo((s - T.come - 0.3) / 1.1)), -4.4 + Math.sin(s * 1.2) * 0.12, 1.5]} rot={[0, 0, 0.15]} esc={0.85} n={44} cor={ROSA} />}
			{s > T.tart - 1.2 && <Tartaruga s={s} pos={[tx, -4.4 + Math.max(0, s - morde - 0.2) * 2, 1.2]} rot={[0.42, -0.22, 0.06]} esc={1.15} boca={bocaT} />}
			{[[bote, 0.3, 0], [morde, 0.3, -4.2]].map(([t, x, y], j) => s > t && s < t + 0.8 && Array.from({length: 14}).map((_, i) => { const u = s - t, a = i * 2.4 + rnd(i, 31), v = 0.45 + rnd(i, 30) * 0.9; return <Brilho key={`${j}${i}`} pos={[x + Math.cos(a) * u * 3.6 * v, y + Math.sin(a) * u * 3.2 * v + u * 1.5, 1.6]} tam={0.25 + rnd(i, 32) * 0.4} cor={j ? ROSA : AGUA} op={0.95 * L(1 - u / 0.8)} />; }))}
			{/* a que sobrou recomeça, mas a sombra continua rondando */}
			{vivo && <><Medusa s={s} pos={[0, 9 + Math.sin(s) * 0.15, -2]} esc={1.3 * eo((s - T.pode + 0.4) / 0.5)} morfo={chave(s, [[T.recomecar - 0.1, 0], [T.recomecar + 0.35, 0.95], [T.recomecar + 0.8, 0.95], [T.mas + 0.15, 0]])} tent={chave(s, [[T.recomecar - 0.1, 2.3], [T.recomecar + 0.35, 0], [T.recomecar + 0.8, 0], [T.mas + 0.4, 2.3]])} n={56} />
				<AnelVolta s={s} pos={[0, 8.7, -1.5]} raio={2.6} op={L((s - T.recomecar + 0.15) / 0.2) * L((T.escapa - s) / 0.3)} /></>}
			{s > T.mas - 0.6 && <Peixe s={s} pos={[lerp(27, 5.5, eio((s - T.mas + 0.6) / 1.7)), 10.5, -13]} rot={[0, 0.5, -0.05]} esc={1.9} boca={eio((s - T.escapa) / 0.7)} />}
			<Cardume s={s} n={13} sd={70} caixa={[[-13, -13, -30], [13, 20, -9]]} op={0.65} vel={0.7} />
			<Particulas s={s} n={300} caixa={[[-16, -14, -30], [16, 22, 8]]} cor="#a8c8ff" tam={0.12} vel={[-0.5, 0.2, 0]} op={0.7} />
		</group>
	);
};

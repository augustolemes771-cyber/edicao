// lamarr-1942 · capítulo 4: "inventou o Wi-Fi?" (o símbolo quebra), o corredor das ideias anteriores e o Bluetooth de hoje:
// celular e fone ligados por 79 canais de luz, com o sinal pulando de um para o outro.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Brilho, D, L, Letreiro, Particulas, V3, eio, eo, lerp, rnd} from '../seca-1877/base';
import {Fio, OURO, ROSA, RUIM, TURQ, junta, luz, rim} from './kit';
import {foneGeo} from './palco';

export const XB = 4000;
export const ZB = -62;
const N = 79;
const ANOS: [string, number, number, string][] = [['1908', -10, -1.1, TURQ], ['1926', -19, 1.1, OURO], ['1932', -28, -1.1, TURQ], ['1942', -38, 0, ROSA]];
const caixaRed = (w: number, h: number, r: number, d: number) => {
	const f = new THREE.Shape(), x = -w / 2, y = -h / 2;
	f.moveTo(x + r, y); f.lineTo(x + w - r, y); f.quadraticCurveTo(x + w, y, x + w, y + r); f.lineTo(x + w, y + h - r); f.quadraticCurveTo(x + w, y + h, x + w - r, y + h); f.lineTo(x + r, y + h); f.quadraticCurveTo(x, y + h, x, y + h - r); f.lineTo(x, y + r); f.quadraticCurveTo(x, y, x + r, y);
	return new THREE.ExtrudeGeometry(f, {depth: d, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 10});
};

const WiFi: React.FC<{s: number; T: D}> = ({s, T}) => {
	const q = L((s - T.nao2) / 1.3), k = eo((s - T.entao + 0.1) / 0.45), cor = s > T.nao2 ? RUIM : TURQ;
	const arcos = useMemo(() => [1.15, 2.1, 3.05].map((r) => junta([new THREE.TorusGeometry(r, 0.24, 18, 60, Math.PI / 2).rotateZ(Math.PI / 4), ...[1, 3].map((m) => new THREE.SphereGeometry(0.24, 18, 12).translate(Math.cos((m * Math.PI) / 4) * r, Math.sin((m * Math.PI) / 4) * r, 0))])), []);
	const cai = (i: number): {position: V3; rotation: V3} => ({position: [(i % 2 ? 1 : -1) * q * 2.6 * (i ? 1 : 0.3), -q * q * 9 * (0.6 + i * 0.25) + q * 1.2, q * (i - 1) * 1.5], rotation: [q * (1 + i), q * 0.6 * i, (i % 2 ? -1 : 1) * q * 2.4]});
	return (
		<group position={[0, 2.8, 0]} scale={k}>
			{[0, 1, 2].map((i) => { const on = s > T.nao2 ? 1.5 : 0.45 + 1.5 * L(((s * 2.2) % 4) - i); return <group key={i} {...cai(i + 1)}><mesh geometry={arcos[i]}><meshBasicMaterial color={luz(cor, on)} toneMapped={false} /></mesh></group>; })}
			<group {...cai(0)}><mesh><sphereGeometry args={[0.42, 28, 20]} /><meshBasicMaterial color={luz(cor, 1.9)} toneMapped={false} /></mesh></group>
			<Brilho pos={[0, 1.6, -1]} tam={9} cor={cor} op={0.45 * (1 - q)} />
		</group>
	);
};

const Bluetooth: React.FC<{s: number; T: D}> = ({s, T}) => {
	const g = useMemo(() => ({fone: foneGeo(), cel: caixaRed(2.5, 4.6, 0.36, 0.22), tel: caixaRed(2.28, 4.36, 0.28, 0.01)}), []);
	const quadro = useMemo((): V3[] => Array.from({length: 40}, (_, i) => { const a = (i / 40) * Math.PI * 2, e = 0.28, c = Math.cos(a), n = Math.sin(a); return [Math.sign(c) * Math.pow(Math.abs(c), e) * 1.27, Math.sign(n) * Math.pow(Math.abs(n), e) * 2.32, 0.27]; }), []);
	const r = 15, j = Math.floor(s * r), giro = s * 0.35, monta = eio((s - T.mas + 0.2) / 1.0);
	const canal = (i: number): number => Math.floor(rnd(i, 55) * N);
	const P = (i: number, u: number): V3 => { const a = (i / N) * Math.PI * 2 + giro + u * 0.7, R = 0.5 + 2.35 * Math.pow(Math.sin(Math.PI * L(u * 0.94 + 0.03)), 0.6); return [Math.cos(a) * R, 3.1 + u * 5.6, Math.sin(a) * R]; };
	const fios = useMemo(() => {
		const v: number[] = [];
		for (let i = 0; i < N; i++) for (let k = 0; k < 26; k++) for (const u of [k / 26, (k + 1) / 26]) { const a = (i / N) * Math.PI * 2 + u * 0.7, R = 0.5 + 2.35 * Math.pow(Math.sin(Math.PI * L(u * 0.94 + 0.03)), 0.6); v.push(Math.cos(a) * R, 3.1 + u * 5.6, Math.sin(a) * R); }
		const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return b;
	}, []);
	return (
		<group position={[0, 0, ZB]}>
			<group position={[0, 1.5, 0.5]} rotation={[-0.95, 0, 0.1 + Math.sin(s) * 0.03]}>
				<mesh geometry={g.cel} material={rim('#2a2440', TURQ, 1.2, 2)} />
				<mesh geometry={g.tel} position={[0, 0, 0.262]}><meshBasicMaterial color={[0.03, 0.12, 0.2]} /></mesh>
				<Fio pts={quadro} cor={TURQ} r={0.025} f={1.6} fecha />
				{/* tela: ondas de som tocando */}
				{Array.from({length: 13}).map((_, i) => { const h = 0.25 + 1.5 * Math.abs(Math.sin(s * 5 + i * 1.3)) * (1 - Math.abs(i - 6) / 8); return <mesh key={i} position={[(i - 6) * 0.155, 0, 0.32]}><boxGeometry args={[0.085, h, 0.03]} /><meshBasicMaterial color={luz(i % 2 ? ROSA : TURQ, 1.5)} toneMapped={false} /></mesh>; })}
			</group>
			<group position={[0.05, 9.7 + Math.sin(s * 1.5) * 0.08, 0]} rotation={[0.05, -0.35 + Math.sin(s * 0.8) * 0.25, 0.08]} scale={1.45}>
				<mesh geometry={g.fone} material={rim('#cfc4e6', ROSA, 0.9, 2.2)} />
			</group>
			<Brilho pos={[0, 10, -1.5]} tam={7} cor={ROSA} op={0.45} />
			<group rotation={[0, -giro, 0]}><lineSegments geometry={fios}><lineBasicMaterial color={luz('#7a78ff', 1.1)} transparent opacity={0.55 * monta} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></lineSegments></group>
			{/* rastro dos últimos saltos: cada um num canal diferente */}
			{s > T.mas + 0.5 && Array.from({length: 9}).map((_, i) => {
				const n = j - i, c = canal(n), k = 1 - i / 9;
				return <React.Fragment key={n}>{[0, 1, 2, 3, 4].map((m) => { const p = P(c, L((s * r - n) / 9 * 0.8 + m * 0.045)); return <Brilho key={m} pos={p} tam={(0.65 - m * 0.05) * (0.5 + k)} cor={n % 2 ? ROSA : TURQ} op={k} />; })}</React.Fragment>;
			})}
			{[0, 1, 2].map((i) => { const u = (s * 0.8 + i / 3) % 1; return <mesh key={i} position={[0, 9.9, -0.6]} scale={1.5 + u * 2.6}><torusGeometry args={[1, 0.014, 8, 80]} /><meshBasicMaterial color={luz(ROSA, 1.8)} transparent opacity={(1 - u) * 0.8} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>; })}
		</group>
	);
};

export const Heranca: React.FC<{s: number; T: D}> = ({s, T}) => {
	const porta = useMemo((): V3[] => [[-3.4, 0, 0], [-3.4, 5.6, 0], [-2.2, 7.4, 0], [2.2, 7.4, 0], [3.4, 5.6, 0], [3.4, 0, 0]], []);
	return (
		<group position={[XB, 0, 0]}>
			<hemisphereLight args={['#8a80ff', '#1a0c20', 1.1]} />
			<directionalLight position={[4, 9, 10]} intensity={1.6} color="#f0e0ff" />
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, -35]}><planeGeometry args={[90, 130]} /><meshStandardMaterial color="#120c24" roughness={0.3} metalness={0.5} /></mesh>
			<gridHelper args={[120, 60, '#5a2f9a', '#2c1c58']} position={[0, -0.57, -35]} />
			{s < T.nem + 0.6 && <WiFi s={s} T={T} />}
			{ANOS.map(([a, z, x, c], i) => {
				const k = eo((s - T.nem + 0.35 - i * 0.12) / 0.4);
				return <group key={a} position={[0, 0, z]}><Fio pts={porta} cor={c} r={0.05} f={0.5 + 1.3 * k} reta /><Letreiro texto={a} tam={1.25} pos={[x, 4.0, 0]} cor={c} forca={1.7} prof={0.25} escala={k} /></group>;
			})}
			{s > T.nem && <Bluetooth s={s} T={T} />}
			<Particulas s={s} n={420} caixa={[[-9, 0, -72], [9, 13, 8]]} cor="#b090ff" tam={0.09} vel={[0.1, 0.2, 0.5]} op={0.75} />
			<Brilho pos={[0, 5, ZB - 16]} tam={lerp(16, 30, L((s - T.nem) / 2))} cor="#5a2a9a" op={0.5} />
		</group>
	);
};

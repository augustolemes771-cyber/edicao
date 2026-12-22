// lamarr-1942 · capítulo 2: a sala do piano automático (Hedy pensa, Antheil mostra o rolo) e o espaço dos dois rolos, onde o sinal
// pula de uma faixa para outra; as 88 faixas são as 88 teclas do piano.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Brilho, D, L, Particulas, V3, eio, eo, lerp, rnd} from '../seca-1877/base';
import {Anel, Antheil, Facho, Fio, Hedy, Navio, OURO, ROSA, Rolo, TURQ, Torpedo, caixa, junta, luz, rim, torno} from './kit';

export const XP = 2000;
export const XR = 2500;

// 88 teclas a partir do lá: posição (em larguras de tecla branca) e cor
export const TECLAS = (() => {
	let b = 0;
	return Array.from({length: 88}, (_, i) => { const preta = [1, 3, 6, 8, 10].includes((i + 9) % 12); return preta ? {x: b - 0.5, preta} : {x: b++, preta}; });
})();
export const salto = (s: number, ritmo: number) => Math.floor(rnd(Math.floor(s * ritmo), 77) * 88);

// teclado deitado (y para cima, frente em +z)
const Teclado: React.FC<{pos: V3; larg: number; s: number; toca: number}> = ({pos, larg, s, toca}) => {
	const w = larg / 52, k = salto(s, 7), k2 = salto(s + 40, 7);
	return (
		<group position={pos}>
			{TECLAS.map((t, i) => {
				const a = toca * (i === k || i === k2 ? 1 : 0);
				return (
					<mesh key={i} position={[(t.x - 25.5) * w, (t.preta ? 0.05 : 0) - a * 0.035, t.preta ? -0.1 : 0]}>
						<boxGeometry args={[t.preta ? w * 0.58 : w * 0.9, 0.07, t.preta ? 0.32 : 0.52]} />
						<meshStandardMaterial color={t.preta ? '#120c1a' : '#f2e6d8'} roughness={0.35} emissive={i % 2 ? ROSA : TURQ} emissiveIntensity={a * 2.4} />
					</mesh>
				);
			})}
		</group>
	);
};

// pianola de armário: janela com o rolo no meio, teclado, pedais
const Pianola: React.FC<{s: number; T: D}> = ({s, T}) => {
	const g = useMemo(() => ({
		corpo: junta([
			caixa([0, 0.8, -0.25], [3.9, 1.5, 0.9]), caixa([-1.35, 2.35, -0.3], [1.2, 1.65, 0.8]), caixa([1.35, 2.35, -0.3], [1.2, 1.65, 0.8]), caixa([0, 3.08, -0.3], [1.6, 0.2, 0.8]), caixa([0, 1.66, -0.3], [1.6, 0.2, 0.8]), caixa([0, 2.35, -0.6], [1.6, 1.6, 0.2]),
			caixa([0, 3.24, -0.28], [4.15, 0.12, 1.0]), caixa([0, 1.5, 0.45], [3.9, 0.14, 0.75]), caixa([-1.93, 1.62, 0.45], [0.16, 0.36, 0.78]), caixa([1.93, 1.62, 0.45], [0.16, 0.36, 0.78]), caixa([0, 0.07, 0], [4.05, 0.14, 1.1]),
			...[-1.78, 1.78].map((x) => torno([[0.1, 0.1], [0.14, 0.25], [0.08, 0.5], [0.13, 0.95], [0.09, 1.25], [0.15, 1.45]], 20).translate(x, 0, 0.68)),
		]),
		paineis: junta([-1.35, 1.35].flatMap((x) => [caixa([x, 2.35, 0.11], [0.9, 1.3, 0.03])]).concat([caixa([-0.95, 0.85, 0.21], [1.5, 1.0, 0.03]), caixa([0.95, 0.85, 0.21], [1.5, 1.0, 0.03])])),
		pedais: junta([-0.25, 0, 0.25].map((x) => caixa([x, 0.2, 0.42], [0.12, 0.05, 0.42]))),
	}), []);
	const quadro = useMemo((): V3[] => [[-0.78, 1.78, 0.13], [0.78, 1.78, 0.13], [0.78, 2.97, 0.13], [-0.78, 2.97, 0.13]], []);
	const leque = useMemo((): V3[][] => [-1.35, 1.35].map((x) => [[x - 0.38, 1.78, 0.14], [x + 0.38, 1.78, 0.14], [x + 0.38, 2.92, 0.14], [x - 0.38, 2.92, 0.14]] as V3[]), []);
	const toca = eo((s - T.piano + 0.3) / 0.4);
	return (
		<group>
			<mesh geometry={g.corpo} material={rim('#5a2320', OURO, 0.55, 2.4)} />
			<mesh geometry={g.paineis} material={rim('#7a3428', OURO, 0.5, 2)} />
			<mesh geometry={g.pedais}><meshStandardMaterial color="#e0b060" metalness={0.8} roughness={0.3} /></mesh>
			<Fio pts={quadro} cor={ROSA} r={0.022} f={0.6 + 1.6 * toca} fecha reta />
			{leque.map((p, i) => <Fio key={i} pts={p} cor={OURO} r={0.012} f={1.1} fecha reta />)}
			<Rolo pos={[0, 2.37, -0.24]} esc={0.42} larg={2.6} alt={1.9} anda={0.1 + Math.max(0, s - T.com) * 0.16} cor={ROSA} liga={0.25 + 0.75 * toca} />
			<Teclado pos={[0, 1.61, 0.5]} larg={3.6} s={s} toca={toca} />
			{[-1.75, 1.75].map((x) => (
				<group key={x} position={[x, 3.3, -0.2]}>
					<mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.04, 0.09, 0.4, 14]} /><meshStandardMaterial color="#e0b060" metalness={0.8} roughness={0.3} /></mesh>
					<mesh position={[0, 0.52, 0]}><sphereGeometry args={[0.13, 18, 14]} /><meshBasicMaterial color={luz(OURO, 1.8)} toneMapped={false} /></mesh>
					<Brilho pos={[0, 0.52, 0]} tam={1.5} cor={OURO} op={0.55} />
				</group>
			))}
		</group>
	);
};

// o pensamento: sete faixas no ar; a luz fica parada numa delas e depois começa a pular
const Faixas: React.FC<{s: number; T: D}> = ({s, T}) => {
	const k = eo((s - T.pensou) / 0.5), sai = L((T.piano - s) / 0.4), livre = s > T.nunca;
	const r = 7, n = Math.floor(s * r), f = eo((s * r - n) / 0.45), alt = (j: number) => (livre && j / r > T.nunca ? Math.floor(rnd(j, 91) * 7) : 3);
	const y = lerp(alt(n - 1), alt(n), f);
	if (k * sai <= 0) return null;
	return (
		<group position={[-2.25, 4.05, 1.2]}>
			{Array.from({length: 7}).map((_, i) => <mesh key={i} position={[0, i * 0.2, 0]} scale={[k, 1, 1]}><boxGeometry args={[2.5, 0.014, 0.014]} /><meshBasicMaterial color={luz(TURQ, i === Math.round(y) ? 2 : 0.6)} transparent opacity={sai} toneMapped={false} /></mesh>)}
			{Array.from({length: 16}).map((_, i) => { const j = n - i, x = 1.1 - (s * r - j) * 0.15; return x > -1.25 && <mesh key={j} position={[x, alt(j) * 0.2, 0]} scale={k * sai}><boxGeometry args={[0.13, 0.09, 0.05]} /><meshBasicMaterial color={luz(j % 2 ? ROSA : OURO, 2.2 - i * 0.1)} toneMapped={false} /></mesh>; })}
			<Brilho pos={[1.12, y * 0.2, 0.05]} tam={0.8} cor={ROSA} op={k * sai} />
		</group>
	);
};

export const Sala: React.FC<{s: number; T: D}> = ({s, T}) => {
	const raios = useMemo(() => Array.from({length: 13}, (_, i): V3[] => { const a = (Math.PI * (i + 0.5)) / 13; return [[Math.cos(a) * 2.7, 2.6 + Math.sin(a) * 2.7, 0], [Math.cos(a) * 6.2, 2.6 + Math.sin(a) * 6.2, 0]]; }), []);
	const parede = useMemo(() => junta(Array.from({length: 21}, (_, i) => caixa([(i - 10) * 0.9, 5, 0], [0.8, 11, 0.12]))), []);
	return (
		<group position={[XP, 0, 0]}>
			<hemisphereLight args={['#a070e0', '#241018', 1.0]} />
			<directionalLight position={[-4, 7, 8]} intensity={1.5} color="#ffd9c0" />
			<pointLight position={[0, 5, 2.5]} intensity={26} distance={12} color={ROSA} />
			<mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#1c0f26" roughness={0.35} metalness={0.35} /></mesh>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 1.4]}><circleGeometry args={[3.6, 64]} /><meshStandardMaterial color="#4a1236" roughness={0.9} /></mesh>
			{[3.3, 3.55].map((r) => <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 1.4]}><ringGeometry args={[r, r + 0.05, 80]} /><meshBasicMaterial color={luz(OURO, 0.8)} /></mesh>)}
			<mesh geometry={parede} position={[0, 0, -2.2]} material={rim('#24123a', ROSA, 0.35, 2.4)} />
			<group position={[0, 0, -2.05]}>{raios.map((p, i) => <Fio key={i} pts={p} cor={i % 2 ? ROSA : TURQ} r={0.028} f={0.75 + 0.45 * Math.sin(s * 2 + i)} reta />)}</group>
			<Pianola s={s} T={T} />
			<Hedy s={s} pos={[-2.45, 0, 1.5]} rot={0.55} />
			<Antheil s={s} pos={[2.75, 0, 1.0]} rot={Math.PI - 0.35} />
			<Faixas s={s} T={T} />
			<Facho de={[-3.4, 8, 3]} ate={[-2.4, 0, 1.5]} r={1.5} cor={ROSA} op={0.3} />
			<Facho de={[3.6, 8, 3]} ate={[2.7, 0, 1]} r={1.5} cor={TURQ} op={0.3 * eo((s - T.com) / 0.5)} />
			<Particulas s={s} n={120} caixa={[[-5, 0, -2], [5, 7, 7]]} cor={OURO} tam={0.05} vel={[0.1, 0.12, 0]} op={0.6} />
		</group>
	);
};

export const Rolos: React.FC<{s: number; T: D}> = ({s, T}) => {
	const n1 = eio((s - T.navio + 0.25) / 0.6), n2 = eio((s - T.outro + 0.15) / 0.6), anda = 0.1 + (s - T.dois) * 0.2, junto = eo((s - T.girando) / 0.4);
	const nasce = eo((s - T.dois + 0.2) / 0.5), abre = eio((s - T.pula + 0.45) / 0.6), piano = eio((s - T.teclas + 0.5) / 0.6), liga = L((s - T.pula) / 0.2);
	const r = 8, j = Math.floor(s * r), k = salto(s, r), w = 7.6 / 52, X = (i: number) => (TECLAS[i].x - 25.5) * w, u = s * r - j;
	const pul = (d: number) => L(1 - Math.abs(u - d) * 2.4);
	return (
		<group position={[XR, 0, 0]}>
			<hemisphereLight args={['#8a78e0', '#200c22', 1.1]} />
			<directionalLight position={[3, 6, 14]} intensity={1.7} color="#fff0e0" />
			<Rolo pos={[lerp(-1.25, 2.75, n1), lerp(7, 10.75, n1), lerp(5, 0.5, n1)]} esc={lerp(0.9, 0.78, n1) * nasce} anda={anda} cor={ROSA} liga={0.4 + 0.6 * junto} />
			<Rolo pos={[lerp(1.25, 2.75, n2), lerp(7, 3.35, n2), lerp(5, 0.5, n2)]} esc={lerp(0.9, 0.78, n2) * nasce} anda={anda} cor={TURQ} liga={0.4 + 0.6 * junto} />
			{n1 > 0 && <group><Navio pos={[-1.4 - (1 - n1) * 7, 10.0 + Math.sin(s * 1.3) * 0.05, 0]} rot={[0, Math.PI / 2, 0]} esc={0.215} cor={ROSA} base="#3a3050" /></group>}
			{n2 > 0 && <Torpedo s={s} pos={[-1.4 - (1 - n2) * 7, 3.3 + Math.sin(s * 1.6) * 0.06, 0]} rot={[0, Math.PI / 2, 0]} esc={0.6} cor={TURQ} base="#35506a" />}
			{/* as 88 faixas entre o navio e o torpedo: riscos de luz que viram teclas */}
			{abre > 0 && TECLAS.map((t, i) => {
				const a = liga * (i === k ? 1 : i === salto(s - 1 / r, r) ? 0.45 * (1 - u) : i === salto(s - 2 / r, r) ? 0.2 * (1 - u) : 0);
				const h = (t.preta ? 1.9 : 3.1) * abre, larg = lerp(0.018, t.preta ? w * 0.6 : w * 0.88, piano);
				return (
					<mesh key={i} position={[X(i), 8.55 - h / 2, (t.preta ? 0.1 : 0) - a * 0.06]}>
						<boxGeometry args={[Math.max(larg, a > 0.3 ? 0.1 : 0), h, lerp(0.02, 0.16, piano)]} />
						<meshStandardMaterial color={t.preta ? '#140c20' : '#efe2d6'} roughness={0.4} emissive={a > 0 ? (j % 2 ? ROSA : TURQ) : '#6a5ad0'} emissiveIntensity={a * 3.2 + 0.75 * (1 - piano)} />
					</mesh>
				);
			})}
			{liga > 0 && (
				<>
					<Brilho pos={[X(k), 8.6, 0.4]} tam={1.7} cor={ROSA} op={pul(0.15)} /><Brilho pos={[X(k), lerp(8.5, 5.4, L(u)), 0.4]} tam={1.3} cor="#fff0d8" op={0.9} /><Brilho pos={[X(k), 5.4, 0.4]} tam={1.7} cor={TURQ} op={pul(0.85)} />
					<Anel pos={[-0.9, 12.0, 0]} r={0.2 + u * 1.3} cor={ROSA} op={1 - u} />
					<Anel pos={[-1.15, 4.65, 0]} r={0.2 + (1 - u) * 1.0} cor={TURQ} op={u} />
				</>
			)}
			<Particulas s={s} n={320} caixa={[[-10, -4, -14], [10, 18, 9]]} cor="#c9a0ff" tam={0.08} vel={[0.1, 0.35, 0]} op={0.75} />
			{[-1, 1].map((d) => <Brilho key={d} pos={[d * 4, 7 + d * 3, -9]} tam={15} cor={d > 0 ? '#8a2a7a' : '#1a6a78'} op={0.42} />)}
		</group>
	);
};

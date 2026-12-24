// apollo-1968 · cenários: órbita da Lua (gancho, ida, silêncio), lançamento, voo rasante, cabine com janela, nascer da Terra
// e a sala com TV. A orquestra (apollo.tsx) monta só o que está em cena.
import React from 'react';
import * as THREE from 'three';
import {Ceu, Lua} from '../estrela-belem/kit';
import {Brilho, D, Estrelas, L, Particulas, V3, eio, eo, lerp, rnd} from '../seca-1877/base';
import {AMBAR, Astronauta, CIANO, Camera, Foguete, Nave, Planeta, Solo} from './kit';

export const FOG = ['#03050d', '#0a0b1c', '#02030a', '#070a14', '#02030a', '#0b0818'];
const Luzes: React.FC<{sol?: V3; f?: number}> = ({sol = [-12, 9, 8], f = 2.6}) => (
	<>
		<ambientLight intensity={0.35} color="#7f93c8" />
		<directionalLight position={sol} intensity={f} color="#fff2e0" />
		<directionalLight position={[10, -4, -8]} intensity={0.9} color={CIANO} />
	</>
);
const Fundo: React.FC<{s: number; neb?: number}> = ({s, neb = 0.34}) => (
	<>
		<Ceu centro={[0, 0, 0]} topo="#01020a" meio="#050a1c" base="#02040c" neb={neb} corNeb="#3550a8" s={s} />
		<Estrelas centro={[0, 0, 0]} />
	</>
);
const Anel: React.FC<{pos: V3; r: number; op: number; cor: string}> = ({pos, r, op, cor}) => op <= 0.02 ? null : (
	<mesh position={pos}><torusGeometry args={[r, 0.018, 8, 80]} /><meshBasicMaterial color={new THREE.Color(cor).multiplyScalar(2)} transparent opacity={op} toneMapped={false} depthWrite={false} /></mesh>
);

// 0 · a Lua vista de longe: a nave contorna e some atrás dela (s negativo = emenda do fim)
export const Orbita: React.FC<{s: number; T: D}> = ({s, T}) => {
	const ida = s >= T.natal;
	const a = ida ? chaveOrbita(s, T) : 1.5 - eo((s + 1) / 6) * 0.25 + s * -0.04;
	const R = 8.6;
	const pos: V3 = [Math.cos(a) * R, -0.4, Math.sin(a) * R];
	const radio = ida ? L((T.mudo - s) / 0.3) : 0.8;
	return (
		<>
			<Luzes />
			<Fundo s={s} />
			<Lua pos={[0, 0, 0]} r={6} luz={[-0.95, 0.35, 0.15]} giro={s * 0.012} brilho={0.62} />
			<Brilho pos={[-3, 1.5, -9]} tam={30} cor="#4a6cff" op={0.22} />
			<Nave pos={pos} esc={1.15} rot={[0, -a - Math.PI / 2, 0]} s={s} fogo={ida && s < T.passam ? 0.5 : 0} />
			{[0, 1, 2].map((i) => { const u = (s * 0.9 + i / 3 + 9) % 1; return <Anel key={i} pos={pos} r={0.5 + u * 2.6} op={(1 - u) * radio * 0.6} cor={CIANO} />; })}
			<Planeta pos={[-24, 7, -55]} r={2.6} s={s} />
		</>
	);
};
// ângulo da nave na volta do silêncio: chega pela frente e passa para trás da Lua
const chaveOrbita = (s: number, T: D) => lerp(2.5, 1.25, eio((s - T.natal) / (T.passam - T.natal))) - 2.9 * eio((s - T.passam) / (T.mudo - T.passam + 0.6)) - Math.max(0, s - T.mudo) * 0.05;

// 1 · lançamento e saída da Terra
export const Partida: React.FC<{s: number; T: D}> = ({s, T}) => {
	const longe = s >= T.longe0;
	const sobe = s < T.deixa - 0.5 ? 0 : Math.pow(s - T.deixa + 0.5, 2) * 2.2;
	if (longe) {
		const u = s - T.longe0;
		return (
			<>
				<Luzes />
				<Fundo s={s} />
				<Planeta pos={[0, -2 - u * 0.4, -10 - u * 7]} r={7} s={s} />
				<Nave pos={[0.3, -0.6 + u * 0.1, 4 - u * 0.5]} esc={0.9} rot={[0, Math.PI / 2, 0.12]} s={s} fogo={1} />
			</>
		);
	}
	return (
		<>
			<Luzes f={1.8} />
			<Fundo s={s} neb={0.5} />
			<mesh position={[0, -0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[90, 64]} /><meshStandardMaterial color="#141620" roughness={0.9} /></mesh>
			{[5, 9, 15, 24].map((r) => <mesh key={r} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[r, r + 0.07, 96]} /><meshBasicMaterial color={[0.2, 0.9, 1.3]} toneMapped={false} /></mesh>)}
			{/* torre de lançamento */}
			<group position={[-3.4, 0, -0.6]}>
				{[-0.55, 0.55].flatMap((x) => [-0.55, 0.55].map((z) => <mesh key={`${x}${z}`} position={[x, 7.5, z]}><boxGeometry args={[0.12, 15, 0.12]} /><meshStandardMaterial color="#9a3f2a" emissive="#5a1f10" /></mesh>))}
				{Array.from({length: 14}).map((_, i) => <group key={i}><mesh position={[0, i * 1.1 + 0.5, 0.55]} rotation={[0, 0, i % 2 ? 0.78 : -0.78]}><boxGeometry args={[1.55, 0.06, 0.06]} /><meshStandardMaterial color="#9a3f2a" emissive="#5a1f10" /></mesh><mesh position={[0, i * 1.1, 0.55]}><boxGeometry args={[1.2, 0.07, 0.07]} /><meshStandardMaterial color="#9a3f2a" /></mesh><Brilho pos={[0.6, i * 1.1, 0.65]} tam={0.35} cor={AMBAR} /></group>)}
			</group>
			<Foguete pos={[0, sobe, 0]} s={s} fogo={s < T.apollo - 0.3 ? 0.18 : L(0.3 + (s - T.apollo) * 0.8)} />
			{Array.from({length: 46}).map((_, i) => {
				const u = (rnd(i, 1) + s * (0.14 + rnd(i, 2) * 0.1)) % 1, an = rnd(i, 3) * 6.283, abre = L(0.25 + (s - T.apollo) * 0.5);
				return <mesh key={i} position={[Math.cos(an) * (1 + u * 9 * abre), 0.3 + u * u * 2, Math.sin(an) * (1 + u * 6 * abre)]} scale={(0.3 + u * 1.5) * abre}><icosahedronGeometry args={[1, 2]} /><meshStandardMaterial color="#8d8a98" emissive="#ff7a30" emissiveIntensity={(1 - u) * 0.55} transparent opacity={0.34 * (1 - u)} depthWrite={false} /></mesh>;
			})}
		</>
	);
};

// 2 · voo rasante sobre o solo (e a nave passando)
export const Rasante: React.FC<{s: number; T: D}> = ({s, T}) => (
	<>
		<Luzes />
		<Fundo s={s} neb={0.25} />
		<group position={[0, 0, (s - T.missao) * 3.2]}><Solo fog={FOG[2]} /></group>
		<Nave pos={[1.2, 6.2 + Math.sin(s) * 0.15, -3 - (s - T.missao) * 0.35]} esc={1} rot={[0.1, Math.PI / 2 - 0.25, 0]} s={s} />
		{/* mira da câmera sobre o chão */}
		{s > T.fotografar - 0.1 && s < T.cinza && [1.5, 2.3].map((r, i) => <mesh key={r} position={[0, 1.6, -5]} rotation={[-Math.PI / 2, 0, (i ? -1 : 1) * s]}><ringGeometry args={[r, r + 0.04, 4 + i * 60]} /><meshBasicMaterial color={[0.4, 1.8, 2.4]} toneMapped={false} side={THREE.DoubleSide} /></mesh>)}
	</>
);

// 3 · cabine: janela redonda, o astronauta, a câmera
export const Cabine: React.FC<{s: number; T: D}> = ({s, T}) => {
	const vira = eo((s - T.olha + 0.2) / 0.8), pega = eio((s - T.camera + 0.35) / 0.6);
	const sobe = eio((s - (T.ate + 0.4)) / (T.bola - T.ate - 0.4));
	const flash = s > T.dispara ? Math.max(0, 1 - (s - T.dispara) / 0.35) : 0;
	return (
		<>
			<ambientLight intensity={0.28} color="#6f7fb8" />
			<pointLight position={[0, 2.4, -2.4]} intensity={14} color="#8fc4ff" />
			<pointLight position={[-2.6, 0.4, 2.2]} intensity={9} color={AMBAR} />
			<Fundo s={s} />
			<Planeta pos={[1.2 - sobe * 1.1, -6 + sobe * 8.6, -30]} r={2.9} s={s} />
			<group position={[0, -5.4, -26]}><Lua pos={[0, -7, 0]} r={12} luz={[-0.8, 0.5, 0.4]} giro={s * 0.02} /></group>
			{/* parede com a janela */}
			<mesh position={[0, 2.3, -3]}><ringGeometry args={[1.75, 14, 64]} /><meshStandardMaterial color="#1d212e" roughness={0.6} metalness={0.5} side={THREE.DoubleSide} /></mesh>
			{[1.78, 2.05].map((r, i) => <mesh key={r} position={[0, 2.3, -2.98]}><torusGeometry args={[r, i ? 0.05 : 0.13, 16, 80]} /><meshStandardMaterial color="#8b93a6" metalness={0.8} roughness={0.3} emissive="#1a2740" /></mesh>)}
			{Array.from({length: 16}).map((_, i) => <mesh key={i} position={[Math.cos(i * 0.3927) * 1.92, 2.3 + Math.sin(i * 0.3927) * 1.92, -2.9]}><sphereGeometry args={[0.05, 8, 6]} /><meshStandardMaterial color="#c8ccd8" metalness={0.8} /></mesh>)}
			{/* painel de botões */}
			{Array.from({length: 66}).map((_, i) => {
				const l = i % 2 ? 1 : -1, x = l * (2.45 + (Math.floor(i / 2) % 4) * 0.28), y = 0.2 + Math.floor(i / 8) * 0.42, on = rnd(i, 3 + Math.floor(s * 2 + rnd(i, 1) * 5)) > 0.55;
				return <mesh key={i} position={[x, y, -2.85]}><boxGeometry args={[0.11, 0.11, 0.08]} /><meshBasicMaterial color={on ? (i % 3 ? [2.2, 1.3, 0.3] : [0.3, 1.8, 2.2]) : [0.08, 0.1, 0.14]} toneMapped={false} /></mesh>;
			})}
			<pointLight position={[1.2, 3, 3.4]} intensity={10} color="#dfe8ff" />
			<Astronauta pos={[lerp(-1.0, -0.7, vira), -0.3, 1.3]} rot={lerp(0.6, -0.25, vira)} braco={pega} s={s} />
			<Camera pos={[lerp(0.85, 0.3, pega), lerp(0.5, 1.3, pega) + Math.sin(s * 1.9) * 0.06 * (1 - pega), lerp(1.0, 0.9, pega)]} rot={[lerp(0.3, 0, pega), lerp(0.6 + s * 0.4, 1.05, pega), lerp(0.4, 0, pega)]} esc={1} flash={flash} />
			<Particulas s={s} n={90} caixa={[[-3, -1, -2.5], [3, 5, 3]]} cor="#bcd6ff" tam={0.035} vel={[0.1, 0.06, 0.03]} op={0.5} />
		</>
	);
};

// 4 · o nascer da Terra sobre o horizonte lunar
export const Nascer: React.FC<{s: number; T: D}> = ({s, T}) => {
	const u = eo((s - T.bola + 0.3) / 6.5);
	return (
		<>
			<Luzes />
			<Fundo s={s} neb={0.3} />
			<group position={[0, 0, (s - T.bola) * 0.7]}><Solo fog={FOG[4]} /></group>
			<Planeta pos={[0, -16 + u * 34, -92]} r={8.5} s={s} />
			<Brilho pos={[0, -16 + u * 34, -100]} tam={46} cor="#3f7bff" op={0.28} />
		</>
	);
};

// 5 · a transmissão: TV de tubo numa sala escura, mostrando a Lua
export const Sala: React.FC<{s: number; T: D}> = ({s, T}) => {
	const pisca = 0.85 + 0.15 * Math.sin(s * 23) * Math.sin(s * 7);
	const biblia = eo((s - T.leram + 0.2) / 0.7);
	return (
		<>
			<ambientLight intensity={0.25} color="#8e7fc0" />
			<pointLight position={[0, 2.4, 1.4]} intensity={16 * pisca} color="#9fd8ff" />
			<pointLight position={[-4, 3.6, 0]} intensity={12} color={AMBAR} />
			<mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#2a1c22" roughness={0.8} /></mesh>
			<mesh position={[0, 8, -3.4]}><planeGeometry args={[40, 20]} /><meshStandardMaterial color="#1a1630" roughness={0.95} /></mesh>
			<mesh position={[0, 0.55, -0.6]}><boxGeometry args={[4.4, 1.1, 1.4]} /><meshStandardMaterial color="#3a2418" roughness={0.6} /></mesh>
			<mesh position={[0, 2.3, -0.6]}><boxGeometry args={[3.5, 2.5, 1.3]} /><meshStandardMaterial color="#4a2e1d" roughness={0.45} metalness={0.2} /></mesh>
			<mesh position={[-0.35, 2.3, 0.07]}><planeGeometry args={[2.5, 2.05]} /><meshBasicMaterial color={[0.05 * pisca, 0.07 * pisca, 0.11 * pisca]} toneMapped={false} /></mesh>
			<group position={[-0.35, 2.3, 0.1]} scale={[1, 1, 0.05]}>
				<Lua pos={[0, -0.5, 0]} r={0.5} luz={[-0.5, 0.8, 0.6]} giro={s * 0.05} brilho={pisca} />
				<Planeta pos={[0.4, 0.45, 0]} r={0.34} s={s} brilho={pisca} />
			</group>
			{Array.from({length: 18}).map((_, i) => <mesh key={i} position={[-0.35, 1.35 + i * 0.112 + ((s * 0.3) % 0.112), 0.2]}><planeGeometry args={[2.5, 0.012]} /><meshBasicMaterial color="#000" transparent opacity={0.35} /></mesh>)}
			{[2.9, 2.35].map((y) => <mesh key={y} position={[1.35, y, 0.1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.13, 0.13, 0.14, 20]} /><meshStandardMaterial color="#c9a35a" metalness={0.8} roughness={0.3} /></mesh>)}
			{[-1, 1].map((d) => <mesh key={d} position={[d * 0.55, 4.15, -0.6]} rotation={[0, 0, -d * 0.6]}><cylinderGeometry args={[0.015, 0.015, 1.6, 8]} /><meshStandardMaterial color="#b8bcc8" metalness={0.9} /></mesh>)}
			{/* a família de costas */}
			{([[-1.5, 0.95, 2.4], [0.2, 0.55, 2.9], [1.55, 1.05, 2.3]] as V3[]).map(([x, h, z], i) => (
				<group key={i} position={[x, 0, z]}>
					<mesh position={[0, h * 0.62, 0]} scale={[0.46, h * 0.7, 0.34]}><sphereGeometry args={[1, 20, 14]} /><meshStandardMaterial color="#171221" /></mesh>
					<mesh position={[0, h * 1.32 + 0.25, 0]}><sphereGeometry args={[0.27, 20, 14]} /><meshStandardMaterial color="#171221" /></mesh>
				</group>
			))}
			{/* pinheiro com luzes */}
			<group position={[-3.1, 0, -1.6]}>
				{[0, 1, 2].map((i) => <mesh key={i} position={[0, 1.1 + i * 0.9, 0]}><coneGeometry args={[1.15 - i * 0.28, 1.4, 16]} /><meshStandardMaterial color="#123a2c" emissive="#0a2018" /></mesh>)}
				{Array.from({length: 26}).map((_, i) => { const h = 0.6 + rnd(i, 1) * 3, r = lerp(1.1, 0.15, L((h - 0.5) / 3.2)), an = rnd(i, 2) * 3.14; return <Brilho key={i} pos={[Math.cos(an) * r, h, Math.sin(an) * r]} tam={0.24 * (0.7 + 0.5 * Math.sin(s * 4 + i))} cor={[AMBAR, CIANO, '#ff5a7a'][i % 3]} />; })}
			</group>
			{biblia > 0.02 && <Particulas s={s} n={140} caixa={[[-3, 1, -1], [3, 7, 2]]} cor="#ffd98a" tam={0.07 * biblia} vel={[0, 0.35, 0]} op={0.85 * biblia} />}
		</>
	);
};

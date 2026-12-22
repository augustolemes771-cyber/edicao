// cooper-1971 · o céu: o 727 na tempestade, a escada traseira aberta e o salto (gancho, capítulo 3 e a volta no fim).
import React from 'react';
import * as THREE from 'three';
import {Brilho, D, L, V3, eio, eo, lerp} from '../seca-1877/base';
import {ABERTA, Aviao, Boneco, Chuva, Nuvens, NotasVoando, Pose, Raio, VERDE, degrau, tela} from './base';

export const PE = degrau(3.55, ABERTA);
export const RIO_Y = -260;
// posição do homem u segundos depois do salto
export const salto = (u: number): V3 => {
	if (u <= 0) return PE;
	const q = u < 1.1 ? 5 * u * u : 6.05 + 11 * (u - 1.1);
	return [PE[0] + 0.5 * (1 - Math.exp(-u)), PE[1] + 0.9 * u * Math.exp(-u * 2.2) - q, PE[2] + 6 * (1 - Math.exp(-u * 1.1))];
};
const PRONTO: Pose = {tronco: 0.12, pE: -0.25, jE: 0.35, pD: 0.12, jD: 0.12, bE: [0.1, 0, -0.55], cE: -0.7, bD: [0.1, 0, 0.55], cD: -0.7};
const VOANDO: Pose = {tronco: 0.15, pE: 0.45, jE: 0.7, pD: 0.35, jD: 0.9, abre: 0.32, bE: [-0.2, 0, -1.75], cE: -0.8, bD: [-0.2, 0, 1.75], cD: -0.8, cab: [-0.45, 0, 0]};
const mist = (a: Pose, b: Pose, k: number): Pose => {
	const f = (x = 0, y = 0) => lerp(x, y, k), v = (x: V3 = [0, 0, 0], y: V3 = [0, 0, 0]) => x.map((_, i) => lerp(x[i], y[i], k)) as V3;
	return {tronco: f(a.tronco, b.tronco), pE: f(a.pE, b.pE), jE: f(a.jE, b.jE), pD: f(a.pD, b.pD), jD: f(a.jD, b.jD), abre: f(a.abre, b.abre), bE: v(a.bE, b.bE), cE: f(a.cE, b.cE), bD: v(a.bD, b.bD), cD: f(a.cD, b.cD), cab: v(a.cab, b.cab)};
};
const texRio = () => tela('rio', 512, 1024, (c) => {
	c.fillStyle = '#04090f'; c.fillRect(0, 0, 512, 1024);
	for (let i = 0; i < 2600; i++) { const x = (Math.sin(i * 91.7) * 0.5 + 0.5) * 512, y = ((i * 0.38196) % 1) * 1024; c.fillStyle = i % 3 ? '#081a18' : '#0b2420'; c.beginPath(); c.arc(x, y, 3 + (i % 5), 0, 7); c.fill(); }
	const cam = (w: number, cor: string) => { c.strokeStyle = cor; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(60, -20); c.bezierCurveTo(420, 240, 60, 420, 262, 520); c.bezierCurveTo(470, 640, 180, 800, 430, 1050); c.stroke(); };
	cam(74, '#12384e'); cam(60, '#1f5c80'); cam(26, '#2f80ab');
});

export const Ceu: React.FC<{s: number; q: number; pulo: number; escada: number; desce?: number; luz: number; raios: [number, V3][]; notas?: boolean; rio?: number; T: D}> = ({s, q, pulo, escada, desce = 1, luz, raios, notas, rio = 0}) => {
	const u = s - pulo, p = u > 0 ? salto(u) : degrau(lerp(0.5, 3.55, desce), lerp(-0.18, ABERTA, escada)), k = eo(u / 0.45), cai = eio((u - 0.9) / 1.2);
	return (
		<group>
			<hemisphereLight args={['#7e98e0', '#1a2036', 1.0 + luz * 1.2]} />
			<directionalLight position={[-30, 30, 40]} intensity={1.7 + luz * 3} color="#a8bfff" />
			<directionalLight position={[30, -12, 30]} intensity={0.8} color="#7a6bff" />
			<directionalLight position={[10, 10, -60]} intensity={1.4 + luz * 4} color="#8fb4ff" />
			<Aviao s={q} escada={escada} rot={[0.03, 0, Math.sin(q * 0.8) * 0.02]} />
			{desce > 0 && u < 7 && (
				<group>
					<Boneco pos={p} rot={[lerp(0, 1.15, k), Math.sin(u) * 0.5 * cai, lerp(0, Math.sin(u * 1.6) * 0.3, cai)]} terno="#2a3040" oculos mochila saco luz={0.35} pose={u > 0 ? mist(PRONTO, VOANDO, k) : desce < 1 ? mist({pE: -0.4 * Math.sin(q * 7), pD: 0.4 * Math.sin(q * 7), bE: [0, 0, -0.5], bD: [0, 0, 0.5]}, PRONTO, eio(desce)) : PRONTO} />
					<pointLight position={[p[0] + 1.6, p[1] + 2.2, p[2] + 2.4]} intensity={u > 0 ? lerp(24, 1.6, L(u * 1.2)) : 24} distance={9} color="#cfe0ff" />
				</group>
			)}
			{notas && <NotasVoando u={u - 0.25} n={90} de={[p[0], p[1] + 1, p[2]]} vento={[0.2, 1.7, 1.2]} abre={3.4} tam={0.36} />}
			{raios.map(([t, pos], i) => <Raio key={i} pos={pos} sd={i * 7 + 3} op={s >= t && s < t + 0.34 ? (Math.floor((s - t) * 30) % 4 === 2 ? 0.25 : 1 - (s - t) * 1.6) : 0} />)}
			<Nuvens q={q} n={46} caixa={[[-95, -34, -190], [95, 46, 40]]} vel={[0, 0, 34]} vazio={24} tam={[18, 44]} cor="#40548c" clarao={luz} op={0.62} />
			<Nuvens q={q} n={34} caixa={[[-110, -70, -190], [110, -26, 60]]} vel={[0, 0, 30]} tam={[30, 60]} cor="#33457a" clarao={luz * 0.8} op={0.6} sd={9} />
			{u > 1 && <Nuvens q={q} n={52} caixa={[[-46, -190, -20], [46, -44, 70]]} vel={[0, 2, 5]} tam={[16, 34]} vazio={9} cor="#4a62a0" clarao={luz} op={0.62} sd={20} />}
			<Chuva q={q} n={420} centro={u > 0.6 ? [0, p[1], 22] : [0, -3, 16]} meia={[10, 11, 14]} vel={[-1.5, -15, 26]} op={0.42} />
			{rio > 0 && (
				<group position={[0, RIO_Y, 20]}>
					<mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[210, 420]} /><meshBasicMaterial map={texRio()} fog={false} transparent opacity={rio} /></mesh>
					<Brilho pos={[2, 44, -2]} tam={lerp(20, 74, rio) * (1 + 0.12 * Math.sin(s * 9))} cor={VERDE} op={rio} />
					<Brilho pos={[2, 46, -2]} tam={16 * rio} cor="#e8fff2" op={rio} />
				</group>
			)}
		</group>
	);
};
export {L, THREE};

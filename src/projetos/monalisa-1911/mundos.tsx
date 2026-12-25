// monalisa-1911 · cenários: galeria (gancho e emenda), Paris de noite, delegacia e jornais, o baú, Florença e a multidão.
// O quadro é uma pintura estilizada desenhada em código (não é reprodução nem rosto de pessoa real).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Brilho, D, Estrelas, Gente, L, Particulas, V3, eio, eo, lerp, rnd} from '../seca-1877/base';

export const FOG = ['#0b0710', '#050a18', '#090814', '#0d0806', '#0a0916', '#090a12'];
export const OURO = '#ffc14d';
export const CIANO = '#5fe3ff';
export const VERM = '#ff4a5a';
export const ROXO = '#b08cff';

const desenha = () => {
	const c = document.createElement('canvas');
	c.width = 512; c.height = 768;
	const g = c.getContext('2d')!;
	const ceu = g.createLinearGradient(0, 0, 0, 768);
	ceu.addColorStop(0, '#8fae9c'); ceu.addColorStop(0.45, '#7a8a5a'); ceu.addColorStop(1, '#2c2414');
	g.fillStyle = ceu; g.fillRect(0, 0, 512, 768);
	const monte = (y: number, cor: string, f: number) => { g.fillStyle = cor; g.beginPath(); g.moveTo(0, 768); for (let x = 0; x <= 512; x += 8) g.lineTo(x, y + Math.sin(x * f) * 26 + Math.sin(x * f * 2.7) * 9); g.lineTo(512, 768); g.fill(); };
	monte(250, '#5d7358', 0.021); monte(330, '#4a5232', 0.014); monte(420, '#3a3118', 0.018);
	g.strokeStyle = '#9fc0b0'; g.lineWidth = 9; g.beginPath(); g.moveTo(60, 300); g.bezierCurveTo(160, 340, 30, 390, 120, 470); g.stroke();
	const bola = (x: number, y: number, rx: number, ry: number, cor: string) => { g.fillStyle = cor; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
	bola(256, 300, 128, 165, '#1d120a'); // cabelo
	g.fillStyle = '#1b130f'; g.beginPath(); g.moveTo(40, 768); g.quadraticCurveTo(80, 440, 210, 405); g.lineTo(310, 405); g.quadraticCurveTo(440, 450, 476, 768); g.fill();
	bola(256, 430, 74, 56, '#c99a68'); // colo
	bola(256, 292, 80, 108, '#d9ab76'); // rosto
	bola(286, 300, 46, 92, 'rgba(120,80,40,.22)');
	g.strokeStyle = '#5a3418'; g.lineWidth = 7; g.lineCap = 'round';
	for (const x of [224, 288]) { g.beginPath(); g.moveTo(x - 17, 274); g.quadraticCurveTo(x, 266, x + 17, 275); g.stroke(); bola(x, 279, 8, 6, '#3a200e'); }
	g.lineWidth = 5; g.beginPath(); g.moveTo(258, 285); g.quadraticCurveTo(250, 322, 262, 328); g.stroke();
	g.beginPath(); g.moveTo(228, 352); g.quadraticCurveTo(258, 366, 292, 348); g.stroke(); // o sorriso
	bola(236, 660, 92, 34, '#cf9f6c'); bola(300, 636, 80, 28, '#d9ab76'); // mãos
	g.strokeStyle = 'rgba(210,170,90,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(180, 450); g.quadraticCurveTo(256, 500, 335, 450); g.stroke();
	for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${rnd(i, 1) > 0.5 ? '255,220,150' : '30,15,0'},.07)`; g.fillRect(rnd(i, 2) * 512, rnd(i, 3) * 768, 3, 3); }
	return c;
};
let tex: THREE.CanvasTexture | null = null;
const pintura = () => { if (!tex) { tex = new THREE.CanvasTexture(desenha()); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; } return tex; };

// o quadro (2 x 3) com moldura dourada
export const Quadro: React.FC<{p: V3; r?: V3; esc?: number; moldura?: boolean; tela?: boolean; luz?: number}> = ({p, r, esc = 1, moldura = true, tela = true, luz = 1}) => {
	const t = useMemo(pintura, []);
	return (
		<group position={p} rotation={r} scale={esc}>
			{tela && <mesh><planeGeometry args={[2, 3]} /><meshBasicMaterial map={t} color={new THREE.Color(luz, luz, luz)} toneMapped={false} side={THREE.DoubleSide} /></mesh>}
			{moldura && ([[0, 1.62, 2.5, 0.25], [0, -1.62, 2.5, 0.25], [-1.12, 0, 0.25, 3], [1.12, 0, 0.25, 3]] as number[][]).map(([x, y, w, h], i) => <mesh key={i} position={[x, y, 0.05]}><boxGeometry args={[w, h, 0.18]} /><meshStandardMaterial color="#c8952f" metalness={0.85} roughness={0.3} emissive="#3a2400" /></mesh>)}
		</group>
	);
};
const Caixa: React.FC<{p: V3; t: V3; c: string; r?: V3; e?: string; m?: number; ro?: number}> = ({p, t, c, r, e = '#000', m = 0.1, ro = 0.7}) => (
	<mesh position={p} rotation={r}><boxGeometry args={t} /><meshStandardMaterial color={c} emissive={e} metalness={m} roughness={ro} /></mesh>
);
const Luzes: React.FC<{f?: number; frio?: string; quente?: string}> = ({f = 2.6, frio = CIANO, quente = '#ffe2b0'}) => (
	<>
		<ambientLight intensity={0.85} color="#9a90c4" />
		<directionalLight position={[-7, 11, 9]} intensity={f} color={quente} />
		<directionalLight position={[10, 4, -6]} intensity={1.5} color={frio} />
	</>
);
const Chao: React.FC<{cor?: string; grade?: string}> = ({cor = '#140f18', grade = '#4a2a6a'}) => (
	<>
		<mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[300, 300]} /><meshStandardMaterial color={cor} roughness={0.55} metalness={0.3} /></mesh>
		<gridHelper args={[160, 64, grade, grade]} position={[0, 0.01, 0]} />
	</>
);
const Neon: React.FC<{p: V3; t: V3; c: V3}> = ({p, t, c}) => <mesh position={p}><boxGeometry args={t} /><meshBasicMaterial color={c} toneMapped={false} /></mesh>;

// 0 · a galeria: o quadro na parede, o holofote; em "sumiu" sobra a parede vazia com os ganchos
export const Galeria: React.FC<{s: number; T: D}> = ({s, T}) => {
	const some = s < T.sumiu ? 0 : eo((s - T.sumiu) / 0.5);
	return (
		<>
			<Luzes f={1.8} />
			<Chao />
			<Caixa p={[0, 6, -0.45]} t={[22, 14, 0.4]} c="#3a1f34" ro={0.9} />
			{[-7.2, -4.4, 4.4, 7.2].map((x, i) => <group key={x} position={[x, 3.7 + (i % 2) * 0.5, -0.1]} scale={0.8}><Caixa p={[0, 0, 0]} t={[2, 2.6, 0.15]} c="#a87a28" m={0.8} ro={0.35} /><Caixa p={[0, 0, 0.09]} t={[1.6, 2.2, 0.05]} c={['#27443c', '#44283a', '#2a3350', '#4a3a20'][i]} /></group>)}
			{some > 0 && <><Neon p={[0, 3.6 + 1.7, -0.2]} t={[2.6, 0.04, 0.02]} c={[2.6, 0.4, 0.6]} /><Neon p={[0, 3.6 - 1.7, -0.2]} t={[2.6, 0.04, 0.02]} c={[2.6, 0.4, 0.6]} />{[-1.3, 1.3].map((x) => <Neon key={x} p={[x, 3.6, -0.2]} t={[0.04, 3.4, 0.02]} c={[2.6, 0.4, 0.6]} />)}{[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 4.6, -0.1]}><sphereGeometry args={[0.1, 12, 10]} /><meshStandardMaterial color="#d0d4de" metalness={0.9} /></mesh>)}</>}
			{some < 1 && <Quadro p={[some * -7, 3.6 - some * 0.5, 0 + some * 2]} r={[0, some * 1.4, some * 0.5]} esc={1 - some * 0.4} />}
			<Brilho pos={[0, 5.6, 0.4]} tam={4} cor={OURO} op={0.22} />
			<mesh position={[0, 4.6, 1.2]}><coneGeometry args={[2.6, 6, 32, 1, true]} /><meshBasicMaterial color="#ffdca0" transparent opacity={0.045} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh>
			{[-1.9, 1.9].map((x) => <group key={x} position={[x, 0, 1.6]}><mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.06, 0.1, 1.1, 12]} /><meshStandardMaterial color="#d8a93a" metalness={0.9} roughness={0.25} /></mesh><mesh position={[0, 1.15, 0]}><sphereGeometry args={[0.12, 14, 10]} /><meshStandardMaterial color="#d8a93a" metalness={0.9} /></mesh></group>)}
			<Caixa p={[0, 0.98, 1.6]} t={[3.8, 0.09, 0.09]} c="#8a1c30" e="#2a0008" />
			<Particulas s={s} n={90} caixa={[[-5, 0, 0], [5, 9, 6]]} cor="#ffd9a0" tam={0.05} vel={[0.06, 0.12, 0]} />
		</>
	);
};

// 1 · Paris de noite: a fachada do museu e o homem de avental branco levando o embrulho
export const Paris: React.FC<{s: number; T: D}> = ({s, T}) => {
	const u = L((s - T.homem + 0.2) / 5.5);
	const x = lerp(-0.8, 4.2, u);
	return (
		<>
			<Luzes f={1.6} />
			<Estrelas centro={[0, 0, 0]} />
			<Chao cor="#0d1220" grade="#1f3f6a" />
			<Caixa p={[0, 3.6, -9]} t={[30, 7.2, 1]} c="#5a5266" />
			<Caixa p={[0, 7.45, -8.8]} t={[31, 0.5, 1.6]} c="#8a8096" />
			<Caixa p={[0, 8.5, -9]} t={[30, 1.7, 0.8]} c="#2c2c44" />
			{Array.from({length: 17}).map((_, i) => { const cx = -14.4 + i * 1.8; return <group key={i}><mesh position={[cx, 3.6, -8.2]}><cylinderGeometry args={[0.2, 0.24, 6.6, 14]} /><meshStandardMaterial color="#9a90a8" /></mesh>{[2.1, 5].map((y) => <mesh key={y} position={[cx + 0.9, y, -8.45]}><planeGeometry args={[0.85, 1.7]} /><meshBasicMaterial color={rnd(i, y) > 0.62 ? [2.1, 1.35, 0.5] : [0.05, 0.08, 0.16]} toneMapped={false} /></mesh>)}</group>; })}
			<Neon p={[0, 0.08, -7.7]} t={[30, 0.05, 0.05]} c={[0.3, 1.8, 2.4]} />
			{[-5, -1.8, 2.4, 6].map((lx) => <group key={lx} position={[lx, 0, -3]}><Caixa p={[0, 1.7, 0]} t={[0.11, 3.4, 0.11]} c="#22242c" m={0.8} /><Brilho pos={[0, 3.55, 0]} tam={1.8} cor={OURO} /></group>)}
			<group position={[x, 0, 0]}>
				<Gente pos={[0, 0, 0]} rot={Math.PI / 2} fase={s * 6} tipo={2} cor="#e8e6f0" esc={1.45} />
				<Quadro p={[0.15, 1.6, 0.4]} r={[0, 0.2, 0.12]} esc={0.34} moldura={false} luz={0.8} />
				<Brilho pos={[0.15, 1.6, 0.5]} tam={2} cor={OURO} op={0.3} />
			</group>
			<Particulas s={s} n={110} caixa={[[-10, 0, -8], [10, 9, 6]]} cor="#9fc4ff" tam={0.05} vel={[0.2, -0.1, 0]} />
		</>
	);
};

// 2 · a polícia e os jornais: sirenes, suspeitos sob holofote, páginas voando
export const Policia: React.FC<{s: number; T: D}> = ({s, T}) => {
	const jornais = s > T.jornais - 0.3;
	const piscar = Math.sin(s * 9) > 0;
	return (
		<>
			<Luzes f={1.7} frio="#4a6cff" />
			<pointLight position={[-5, 4, 1]} intensity={piscar ? 60 : 8} color={VERM} />
			<pointLight position={[5, 4, 1]} intensity={piscar ? 8 : 60} color="#3a7aff" />
			<Chao />
			<Caixa p={[0, 5, -5]} t={[22, 12, 0.4]} c="#24203a" />
			{Array.from({length: 9}).map((_, i) => <Neon key={i} p={[-8 + i * 2, 4, -4.75]} t={[0.03, 8, 0.02]} c={[0.25, 0.2, 0.5]} />)}
			{!jornais && ([[-1.9, T.poeta, '#c9a0e0'], [1.9, T.picasso, '#9fd0e8']] as [number, number, string][]).map(([x, em, cor], i) => {
				const k = eo((s - em + 0.35) / 0.4);
				return <group key={x} position={[x, 0, 0]}><Gente pos={[0, 0, 0]} rot={i ? -0.3 : 0.3} fase={s * 2 + i} tipo={i * 2} cor={cor} esc={1.55} anda={0.15} />{k > 0.02 && <><mesh position={[0, 3.6, 0]}><coneGeometry args={[1.2, 3.6, 28, 1, true]} /><meshBasicMaterial color="#fff2c8" transparent opacity={0.09 * k} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} /></mesh><mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.05, 1.15, 48]} /><meshBasicMaterial color={[2.6 * k, 1.8 * k, 0.4 * k]} toneMapped={false} /></mesh></>}</group>;
			})}
			{jornais && Array.from({length: 34}).map((_, i) => {
				const t = s - T.jornais + 0.3, h = i === 0;
				const px = h ? 0 : (rnd(i, 1) - 0.5) * 11, py = h ? 3 : ((rnd(i, 2) * 8 + t * (0.6 + rnd(i, 3))) % 8), pz = h ? 1.4 : -3 + rnd(i, 4) * 4;
				const giro = h ? (1 - eo(t / 0.8)) * 9 : 0;
				return <group key={i} position={[px, py, pz]} rotation={[h ? 0 : Math.sin(t + i) * 0.4, h ? 0 : t * (rnd(i, 5) - 0.5), giro + (h ? -0.06 : rnd(i, 6) - 0.5)]} scale={h ? 1.7 * eo(t / 0.8) + 0.05 : 0.8}>
					<mesh><planeGeometry args={[1.5, 2]} /><meshBasicMaterial color={[0.27, 0.245, 0.19]} side={THREE.DoubleSide} toneMapped={false} /></mesh>
					<mesh position={[0, 0.82, 0.01]}><planeGeometry args={[1.3, 0.18]} /><meshBasicMaterial color="#14100c" /></mesh>
					<Quadro p={[0, 0.12, 0.02]} esc={0.36} moldura={false} luz={0.5} />
					{[-0.56, -0.68, -0.8].map((y) => <mesh key={y} position={[0, y, 0.01]}><planeGeometry args={[1.25, 0.05]} /><meshBasicMaterial color="#3a3228" /></mesh>)}
				</group>;
			})}
		</>
	);
};

// 3 · o quartinho em Paris: o baú abre e o quadro brilha; o calendário corre
export const Bau: React.FC<{s: number; T: D}> = ({s, T}) => {
	const abre = eio((s - T.bau + 0.5) / 1.1);
	return (
		<>
			<ambientLight intensity={0.75} color="#b08a70" />
			<pointLight position={[-3, 4, 3]} intensity={32} color="#ffb060" />
			<pointLight position={[4, 2, -1]} intensity={16} color={ROXO} />
			<Chao cor="#241610" grade="#5a3218" />
			<Caixa p={[0, 5, -3.2]} t={[18, 11, 0.3]} c="#3a2430" ro={0.95} />
			<group position={[0, 0, 0]}>
				<Caixa p={[0, 0.12, 0]} t={[3.4, 0.14, 2]} c="#6a3c1c" />
				{[[-1.7, 0], [1.7, 0]].map(([x]) => <Caixa key={x} p={[x, 0.6, 0]} t={[0.14, 1.1, 2]} c="#6a3c1c" />)}
				<Caixa p={[0, 0.6, -1]} t={[3.4, 1.1, 0.14]} c="#5a3216" />
				<Caixa p={[0, 0.6, 1]} t={[3.4, 1.1, 0.14]} c="#7a4620" />
				{[-1.1, 1.1].map((x) => <Caixa key={x} p={[x, 0.6, 1.08]} t={[0.18, 1.12, 0.04]} c="#c8952f" m={0.85} ro={0.3} />)}
				<group position={[0, 1.15, -1]} rotation={[-abre * 1.75, 0, 0]}><Caixa p={[0, 0.08, 1]} t={[3.45, 0.18, 2.05]} c="#7a4620" />{[-1.1, 1.1].map((x) => <Caixa key={x} p={[x, 0.2, 1]} t={[0.18, 0.04, 2.08]} c="#c8952f" m={0.85} ro={0.3} />)}</group>
				<Quadro p={[0, 0.65 + abre * 1.15, 0.15]} r={[-0.25 * abre - 1.2 * (1 - abre), 0, 0]} esc={0.72} moldura={false} />
				<Brilho pos={[0, 1.6, 0.6]} tam={5 * abre + 0.1} cor={OURO} op={0.28} />
			</group>
			{/* vela */}
			<group position={[-3, 0, -0.4]}><Caixa p={[0, 0.7, 0]} t={[1.1, 1.4, 1.1]} c="#4a2a14" /><mesh position={[0, 1.7, 0]}><cylinderGeometry args={[0.1, 0.1, 0.6, 14]} /><meshStandardMaterial color="#e8e0c8" /></mesh><Brilho pos={[0, 2.15, 0]} tam={1 + Math.sin(s * 17) * 0.12} cor="#ffa030" /></group>
			{/* calendário: folhas caindo */}
			{s > T.anos - 0.8 && Array.from({length: 26}).map((_, i) => { const u = (rnd(i, 1) + (s - T.anos) * 0.5) % 1; return <group key={i} position={[(rnd(i, 2) - 0.5) * 6, 6 - u * 6, -1.5 + rnd(i, 3) * 3]} rotation={[u * 5, i, u * 3]}><Caixa p={[0, 0, 0]} t={[0.45, 0.55, 0.01]} c="#e8e0d0" e="#3a3428" /><Caixa p={[0, 0.2, 0.01]} t={[0.45, 0.12, 0.01]} c="#c0283a" e="#40000a" /></group>; })}
			<Particulas s={s} n={110} caixa={[[-4, 0, -2], [4, 6, 3]]} cor="#ffcf90" tam={0.045} vel={[0.04, 0.1, 0]} />
		</>
	);
};

// 4 · Florença: a cúpula ao fundo, a mesa com a carta, a lupa sobre o quadro e, no fim, a cela
export const Florenca: React.FC<{s: number; T: D}> = ({s, T}) => {
	const carta = s < T.comerciante - 0.2, cela = s > T.ficou - 0.3;
	const lupa = eio((s - T.comerciante) / (T.original - T.comerciante + 0.3));
	return (
		<>
			<Luzes f={2.4} frio={ROXO} quente="#ffc48a" />
			<Estrelas centro={[0, 0, 0]} />
			<Chao cor="#1a1020" grade="#6a2a5a" />
			<group position={[-2, 0, -14]}>
				<mesh position={[0, 2.5, 0]}><cylinderGeometry args={[3.2, 3.2, 5, 8]} /><meshStandardMaterial color="#8a6a70" flatShading /></mesh>
				<mesh position={[0, 5, 0]}><sphereGeometry args={[3.3, 8, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#a8442c" flatShading emissive="#2a0c04" /></mesh>
				<mesh position={[0, 8.7, 0]}><cylinderGeometry args={[0.45, 0.5, 1, 8]} /><meshStandardMaterial color="#d8c8b0" /></mesh>
				<Brilho pos={[0, 9.6, 0]} tam={3} cor={OURO} />
				<Caixa p={[6.4, 4.4, 1]} t={[2, 8.8, 2]} c="#b08a80" />
				<mesh position={[6.4, 9.4, 1]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[1.5, 1.4, 4]} /><meshStandardMaterial color="#a8442c" /></mesh>
			</group>
			{Array.from({length: 14}).map((_, i) => <group key={i} position={[(i % 2 ? 1 : -1) * (5 + rnd(i, 1) * 5), 0, -10 + Math.floor(i / 2) * 1.6]}><Caixa p={[0, 1 + rnd(i, 2), 0]} t={[2, 2 + rnd(i, 2) * 2, 1.6]} c={['#8a5a48', '#9a7050', '#70485a'][i % 3]} /><Brilho pos={[0, 1.2, 0.9]} tam={0.7} cor={OURO} /></group>)}
			{!cela && <>
				<Caixa p={[0, 1.1, 0]} t={[5, 0.2, 2.6]} c="#6a3a1c" />
				{[-2.3, 2.3].map((x) => <Caixa key={x} p={[x, 0.5, 0]} t={[0.2, 1, 2.2]} c="#4a2812" />)}
				{carta ? (
					<group position={[0, 1.24, 0.1]} rotation={[0, -0.12, 0]}>
						<Caixa p={[0, 0, 0]} t={[2, 0.02, 1.5]} c="#efe4c8" e="#3a3222" />
						{[-0.4, -0.2, 0, 0.2].map((z, i) => <Caixa key={z} p={[-0.1, 0.02, z]} t={[(1.5 - i * 0.1) * L((s - T.assinou + 1.6 - i * 0.3) / 0.5) + 0.001, 0.01, 0.045]} c="#2a1c14" />)}
						<Caixa p={[0.4, 0.02, 0.5]} t={[0.8 * L((s - T.leonardo + 0.2) / 0.5) + 0.001, 0.012, 0.09]} c="#7a1020" e="#3a0008" />
					</group>
				) : (
					<>
						<Quadro p={[0, 2.55, 0]} r={[-0.15, 0, 0]} esc={0.85} moldura={false} />
						<group position={[lerp(1.4, -0.05, lupa), lerp(1.6, 2.75, lupa), 1]}>
							<mesh><torusGeometry args={[0.55, 0.06, 12, 48]} /><meshStandardMaterial color="#d8a93a" metalness={0.9} roughness={0.25} /></mesh>
							<mesh><circleGeometry args={[0.52, 40]} /><meshBasicMaterial color="#bfe8ff" transparent opacity={0.13} /></mesh>
							<Caixa p={[0.6, -0.6, 0]} t={[0.13, 0.9, 0.13]} c="#4a2812" r={[0, 0, 0.78]} />
						</group>
						{s > T.original && <Brilho pos={[0, 2.6, 0.3]} tam={5} cor="#50ffb0" op={0.3 * Math.max(0, 1 - (s - T.original) / 1.6)} />}
					</>
				)}
			</>}
			{cela && <group position={[0, 0, 0.3]}>
				<Caixa p={[0, 2.6, -1.4]} t={[5.6, 5.2, 0.2]} c="#2c2a3a" />
				<Gente pos={[0, 0, -0.3]} rot={0} fase={s * 1.5} tipo={2} cor="#d8d0e8" esc={1.5} anda={0.1} />
				{Array.from({length: 11}).map((_, i) => <mesh key={i} position={[-2.5 + i * 0.5, lerp(9, 2.6, eo((s - T.ficou + 0.3 - i * 0.02) / 0.4)), 0.8]}><cylinderGeometry args={[0.055, 0.055, 5.2, 10]} /><meshStandardMaterial color="#9aa4b8" metalness={0.9} roughness={0.3} /></mesh>)}
				<Caixa p={[0, 3.6, 0.8]} t={[5.4, 0.12, 0.12]} c="#9aa4b8" m={0.9} ro={0.3} />
			</group>}
		</>
	);
};

// 5 · de volta ao museu: vidro, multidão e flashes
export const Multidao: React.FC<{s: number; T: D}> = ({s, T}) => (
	<>
		<Luzes f={1.6} />
		<Chao />
		<Caixa p={[0, 6, -0.6]} t={[24, 14, 0.4]} c="#24304a" ro={0.9} />
		<Quadro p={[0, 3.8, 0]} />
		<Brilho pos={[0, 4, -0.2]} tam={11} cor={OURO} op={0.2} />
		<mesh position={[0, 3.8, 0.45]}><planeGeometry args={[3.4, 4.3]} /><meshBasicMaterial color="#8fd8ff" transparent opacity={0.06} depthWrite={false} /></mesh>
		{[[-1.72, 3.8, 0.04, 4.34], [1.72, 3.8, 0.04, 4.34], [0, 5.97, 3.48, 0.04], [0, 1.63, 3.48, 0.04]].map(([x, y, w, h], i) => <Neon key={i} p={[x, y, 0.45]} t={[w, h, 0.03]} c={[0.4, 1.8, 2.4]} />)}
		{Array.from({length: 54}).map((_, i) => {
			const col = (i % 9) - 4, lin = Math.floor(i / 9);
			const x = col * 0.95 + (rnd(i, 1) - 0.5) * 0.4 + (lin % 2) * 0.45, z = 2.4 + lin * 0.95;
			const k = eo((s - T.sumiu2 + 0.5 - rnd(i, 7) * 1.4) / 0.6);
			return k < 0.02 ? null : <group key={i}><Gente pos={[x, (k - 1) * 2, z]} rot={Math.PI} fase={s * 3 + i} tipo={i % 4} cor={['#5a4a78', '#3c5474', '#74485a'][i % 3]} esc={0.82 + rnd(i, 2) * 0.2} anda={0.15} />{rnd(i, Math.floor(s * 6)) > 0.93 && <Brilho pos={[x, 1.9, z - 0.2]} tam={1.3} cor="#eaf6ff" />}</group>;
		})}
		<Particulas s={s} n={100} caixa={[[-5, 0, 0], [5, 9, 6]]} cor="#ffd9a0" tam={0.05} vel={[0.05, 0.14, 0]} />
	</>
);
export const lerpV = lerp;

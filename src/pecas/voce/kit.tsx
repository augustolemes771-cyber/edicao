// Kit das jornadas "Você é..." (@lobaoooauauau): peças low-poly para montar maquetes 3D em corte, personagem com rosto.
import React, {useMemo} from 'react';
import * as THREE from 'three';

export type V3 = [number, number, number];
export type Humor = 'feliz' | 'assustada' | 'enjoada' | 'aliviada' | 'tonta';

export const lim01 = (x: number) => Math.max(0, Math.min(1, x));
// 0 antes de a, 1 depois de b.
export const rampa = (s: number, a: number, b: number) => lim01((s - a) / (b - a));
export const suave = (x: number) => x * x * (3 - 2 * x);
// Pseudoaleatório estável (mesmo valor em todo render).
export const rnd = (i: number, k = 1) => {
	const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
	return v - Math.floor(v);
};

const cacheMat = new Map<string, THREE.MeshStandardMaterial>();
// Material chapado, compartilhado. brilho > 0 = emissivo (luz própria); op < 1 = transparente.
export const mat = (cor: string, {brilho = 0, op = 1, rug = 0.75, metal = 0.03}: {brilho?: number; op?: number; rug?: number; metal?: number} = {}) => {
	const k = `${cor}|${brilho}|${op}|${rug}|${metal}`;
	let m = cacheMat.get(k);
	if (!m) {
		m = new THREE.MeshStandardMaterial({color: cor, flatShading: true, roughness: rug, metalness: metal, emissive: brilho ? cor : '#000000', emissiveIntensity: brilho, transparent: op < 1, opacity: op, depthWrite: op >= 1});
		cacheMat.set(k, m);
	}
	return m;
};

type Comum = {p?: V3; r?: V3; c: string; brilho?: number; op?: number; rug?: number; metal?: number};
const geoCaixa = new THREE.BoxGeometry(1, 1, 1);
const geoEsf = new THREE.SphereGeometry(1, 18, 12);
const geoIco = new THREE.IcosahedronGeometry(1, 0);
const cacheGeo = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, f: () => THREE.BufferGeometry) => {
	let g = cacheGeo.get(k);
	if (!g) cacheGeo.set(k, (g = f()));
	return g;
};

export const Caixa: React.FC<Comum & {t: V3}> = ({p = [0, 0, 0], r, t, c, ...o}) => <mesh position={p} rotation={r} scale={t} geometry={geoCaixa} material={mat(c, o)} />;
export const Esf: React.FC<Comum & {raio: number; escala?: V3}> = ({p = [0, 0, 0], r, raio, escala = [1, 1, 1], c, ...o}) => (
	<mesh position={p} rotation={r} scale={[raio * escala[0], raio * escala[1], raio * escala[2]]} geometry={geoEsf} material={mat(c, o)} />
);
export const Pedra: React.FC<Comum & {raio: number}> = ({p = [0, 0, 0], r, raio, c, ...o}) => <mesh position={p} rotation={r} scale={raio} geometry={geoIco} material={mat(c, o)} />;
// Cilindro de pé (eixo Y). topo = raio de cima.
export const Cil: React.FC<Comum & {raio: number; alt: number; topo?: number; lados?: number; aberto?: boolean}> = ({p = [0, 0, 0], r, raio, alt, topo, lados = 16, aberto = false, c, ...o}) => (
	<mesh position={p} rotation={r} geometry={geo(`cil${topo ?? raio}|${raio}|${alt}|${lados}|${aberto}`, () => new THREE.CylinderGeometry(topo ?? raio, raio, alt, lados, 1, aberto))} material={mat(c, o)} />
);
export const Toro: React.FC<Comum & {raio: number; tubo: number; arco?: number}> = ({p = [0, 0, 0], r, raio, tubo, arco = Math.PI * 2, c, ...o}) => (
	<mesh position={p} rotation={r} geometry={geo(`tor${raio}|${tubo}|${arco}`, () => new THREE.TorusGeometry(raio, tubo, 8, 40, arco))} material={mat(c, o)} />
);

// Tubo (cano, cabo, intestino...) passando pelos pontos. op < 1 deixa ver o que passa dentro.
export const Tubo: React.FC<{pts: V3[]; raio: number; c: string; op?: number; brilho?: number}> = ({pts, raio, c, op = 1, brilho = 0}) => {
	const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v)), false, 'catmullrom', 0.2), pts.length * 16, raio, 14, false), [JSON.stringify(pts), raio]);
	return <mesh geometry={g} material={mat(c, {op, brilho})} />;
};
// Bolinhas correndo pelo caminho (mostram o fluxo e o sentido).
export const Fluxo: React.FC<{pts: V3[]; n: number; q: number; vel?: number; raio?: number; c: string; brilho?: number; espalha?: number}> = ({pts, n, q, vel = 0.006, raio = 0.1, c, brilho = 0.6, espalha = 0}) => {
	const curva = useMemo(() => new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v)), false, 'catmullrom', 0.2), [JSON.stringify(pts)]);
	return (
		<>
			{Array.from({length: n}).map((_, i) => {
				const u = (((i / n + q * vel) % 1) + 1) % 1;
				const v = curva.getPointAt(u);
				return <Esf key={i} raio={raio} c={c} brilho={brilho} p={[v.x + (rnd(i, 2) - 0.5) * espalha, v.y + (rnd(i, 3) - 0.5) * espalha, v.z + (rnd(i, 4) - 0.5) * espalha]} />;
			})}
		</>
	);
};

// Bloco de maquete: chão com face da frente cortada (camadas). topo = altura da superfície (y). frente = z da face.
export const Bloco: React.FC<{x: number; larg: number; topo?: number; frente?: number; fundo?: number; prof?: number; cor?: string; camadas?: string[]; pedras?: boolean}> = ({
	x,
	larg,
	topo = 0,
	frente = 4,
	fundo = -12,
	prof = 12,
	cor = '#6cc04a',
	camadas = ['#a0602f', '#8a5028', '#754222', '#5e3520'],
	pedras = true,
}) => {
	const alt = (topo - 0.5 - fundo) / camadas.length;
	return (
		<group>
			<Caixa p={[x, topo - 0.25, frente - prof / 2]} t={[larg, 0.5, prof]} c={cor} />
			{camadas.map((c, i) => (
				<Caixa key={i} p={[x, topo - 0.5 - alt * (i + 0.5), frente - prof / 2]} t={[larg, alt, prof - 0.02]} c={c} />
			))}
			{pedras
				? Array.from({length: Math.round(larg * 1.1)}).map((_, i) => <Pedra key={i} raio={0.1 + rnd(i, x) * 0.22} c={i % 3 ? '#b98a5a' : '#c9b79a'} p={[x - larg / 2 + rnd(i, 5 + x) * larg, topo - 1 - rnd(i, 9 + x) * (topo - 1 - fundo), frente]} />)
				: null}
		</group>
	);
};

export const Arvore: React.FC<{p: V3; e?: number; natal?: boolean; q?: number}> = ({p, e = 1, natal = false, q = 0}) => (
	<group position={p} scale={e}>
		<Cil p={[0, 0.5, 0]} raio={0.18} alt={1} c="#7a4a26" lados={7} />
		{[0, 1, 2].map((i) => (
			<Cil key={i} p={[0, 1.4 + i * 0.65, 0]} raio={1 - i * 0.25} topo={0.02} alt={1.1} c={i % 2 ? '#3f9d4a' : '#348a41'} lados={8} />
		))}
		{natal ? (
			<>
				<Pedra p={[0, 3.4, 0]} raio={0.22} c="#ffcf3a" brilho={0.9} />
				{Array.from({length: 14}).map((_, i) => {
					const a = i * 2.4;
					const h = 1.1 + (i / 14) * 1.9;
					const raio = 0.95 - (i / 14) * 0.7;
					return <Esf key={i} p={[Math.cos(a) * raio, h, Math.sin(a) * raio]} raio={0.09} c={['#e5484d', '#ffcf3a', '#3fb0ff'][i % 3]} brilho={(Math.floor(q / 8) + i) % 2 ? 1 : 0.3} />;
				})}
			</>
		) : null}
	</group>
);

export const Nuvem: React.FC<{p: V3; e?: number}> = ({p, e = 1}) => (
	<group position={p} scale={e}>
		{[
			[0, 0, 0, 1],
			[1, -0.2, 0, 0.7],
			[-1, -0.2, 0, 0.75],
			[0.3, 0.45, 0, 0.7],
		].map(([x, y, z, r], i) => (
			<Pedra key={i} p={[x, y, z]} raio={r} c="#ffffff" brilho={0.35} />
		))}
	</group>
);

// Casa simples; aberta = sem a parede da frente (casa de boneca, mostra o interior).
export const Casa: React.FC<{p: V3; larg?: number; alt?: number; prof?: number; parede?: string; telhado?: string; aberta?: boolean; luz?: boolean}> = ({p, larg = 4, alt = 2.8, prof = 3, parede = '#f2e3c6', telhado = '#c8553a', aberta = false, luz = false}) => (
	<group position={p}>
		<Caixa p={[0, alt / 2, -prof / 2]} t={[larg, alt, 0.2]} c={parede} />
		<Caixa p={[-larg / 2, alt / 2, 0]} t={[0.2, alt, prof]} c={parede} />
		<Caixa p={[larg / 2, alt / 2, 0]} t={[0.2, alt, prof]} c={parede} />
		<Caixa p={[0, 0.08, 0]} t={[larg, 0.16, prof]} c="#a97b50" />
		{aberta ? null : (
			<>
				<Caixa p={[0, alt / 2, prof / 2]} t={[larg, alt, 0.2]} c={parede} />
				<Caixa p={[-larg * 0.18, 0.75, prof / 2 + 0.12]} t={[0.8, 1.5, 0.08]} c="#7a4a26" />
				<Caixa p={[larg * 0.22, alt * 0.55, prof / 2 + 0.12]} t={[1, 0.9, 0.08]} c={luz ? '#ffe27a' : '#8fd0f5'} brilho={luz ? 0.8 : 0.1} />
			</>
		)}
		{[-1, 1].map((l) => (
			<Caixa key={l} p={[l * larg * 0.27, alt + 0.6, aberta ? -prof * 0.3 : 0]} r={[0, 0, -l * 0.5]} t={[larg * 0.66, 0.22, aberta ? prof * 0.5 : prof + 0.5]} c={telhado} />
		))}
	</group>
);

// Boneco low-poly (nunca parecido com pessoa real): sem rosto detalhado, só dois olhos.
export const Pessoa: React.FC<{p: V3; e?: number; roupa?: string; pele?: string; cabelo?: string; bracoD?: number; bracoE?: number; r?: V3}> = ({p, e = 1, roupa = '#3f7fe0', pele = '#e8b48c', cabelo = '#4a2f1d', bracoD = 0.2, bracoE = 0.2, r}) => (
	<group position={p} scale={e} rotation={r}>
		{[-0.18, 0.18].map((x) => (
			<Caixa key={x} p={[x, 0.45, 0]} t={[0.26, 0.9, 0.28]} c="#2f3b55" />
		))}
		<Caixa p={[0, 1.35, 0]} t={[0.75, 0.95, 0.45]} c={roupa} />
		{[
			[-1, bracoE],
			[1, bracoD],
		].map(([l, a]) => (
			<group key={l} position={[l * 0.48, 1.72, 0]} rotation={[0, 0, l * a]}>
				<Caixa p={[0, -0.4, 0]} t={[0.2, 0.85, 0.22]} c={roupa} />
				<Esf p={[0, -0.9, 0]} raio={0.13} c={pele} />
			</group>
		))}
		<Esf p={[0, 2.2, 0]} raio={0.38} c={pele} />
		<Esf p={[0, 2.38, -0.06]} raio={0.4} escala={[1, 0.75, 1]} c={cabelo} />
		{[-0.13, 0.13].map((x) => (
			<Esf key={x} p={[x, 2.2, 0.35]} raio={0.055} c="#1b2233" />
		))}
	</group>
);

// Rosto do personagem-viajante (olhos grandes, sobrancelhas, boca). Fica na superfície z = 0; piscada pelo quadro.
export const Rosto: React.FC<{p?: V3; e?: number; humor: Humor; q: number}> = ({p = [0, 0, 0], e = 1, humor, q}) => {
	const piscando = q % 96 > 90;
	const abertos = humor === 'assustada' ? 1.25 : humor === 'tonta' ? 0.55 : 1;
	const [ang, alt] = {feliz: [0.1, 0.38], assustada: [0.45, 0.5], enjoada: [-0.35, 0.36], aliviada: [0.05, 0.4], tonta: [0.3, 0.38]}[humor];
	return (
		<group position={p} scale={e}>
			{[-1, 1].map((l) => (
				<group key={l} position={[l * 0.3, 0.1, 0]}>
					<Esf raio={1} escala={[0.2, piscando ? 0.03 : 0.25 * abertos, 0.1]} c="#ffffff" brilho={0.25} />
					{piscando ? null : (
						<>
							<Esf p={[l * -0.02, -0.03, 0.08]} raio={1} escala={[0.11, 0.14 * Math.min(1.1, abertos), 0.05]} c="#1b2233" />
							<Esf p={[l * -0.02 - 0.04, 0.04, 0.13]} raio={1} escala={[0.035, 0.04, 0.02]} c="#ffffff" brilho={1} />
						</>
					)}
					<Caixa p={[0, alt, 0.02]} r={[0, 0, l * -ang]} t={[0.3, 0.08, 0.06]} c="#2a1c14" />
					<Esf p={[l * 0.15, -0.27, 0]} raio={1} escala={[0.11, 0.065, 0.03]} c="#ff8fb0" op={0.6} />
				</group>
			))}
			{humor === 'assustada' ? (
				<Esf p={[0, -0.32, 0.03]} raio={1} escala={[0.12, 0.16, 0.05]} c="#3a1f2b" />
			) : humor === 'enjoada' || humor === 'tonta' ? (
				<Toro p={[0.04, -0.3, 0.04]} r={[0, 0, Math.PI + 0.5]} raio={0.15} tubo={0.04} arco={Math.PI * 0.6} c="#3a1f2b" />
			) : (
				<Toro p={[0, -0.22, 0.04]} r={[0, 0, Math.PI]} raio={0.16} tubo={0.045} arco={Math.PI} c="#3a1f2b" />
			)}
		</group>
	);
};

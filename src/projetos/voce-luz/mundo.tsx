// "Você é um raio de sol" (@lobaoooauauau): uma maquete só, do núcleo do Sol à janela de uma casa.
// Sol cortado ao meio com centro em (0,0,0) e face do corte em z = 0 (núcleo 3,6; radiativa até 14; convectiva até 24; superfície 25).
// A luz sobe em y, sai no topo e voa em +x: Mercúrio 20, Vênus 41, avião 64, Terra 104 (chão da cidadezinha em y = G).
import React from 'react';
import * as THREE from 'three';
import {criarPeca, hermite, tempos, type Mundo} from '../../pecas/voce/motor';
import {Arvore, Caixa, Cil, Esf, Nuvem, Pedra, Pessoa, Rosto, Toro, lim01, mat, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	calor: t('E o calor'),
	problema: t('Só tem'),
	preso: t('você está preso'),
	aqui: t('Aqui faz'),
	quinze: t('quinze milhões'),
	atomos: t('Átomos se'),
	viram: t('viram energia'),
	nasce: t('nasce'),
	tenta: t('Você tenta'),
	bate: t('bate numa'),
	muda: t('Muda de'),
	bate2: t('Bate de novo'),
	bate3: t('E de novo'),
	anda: t('Você anda'),
	volta: t('volta'),
	anda2: t('anda', 2),
	volta2: t('volta', 2),
	multidao: t('Como alguém'),
	atravessar: t('Pra atravessar'),
	milhares: t('milhares de anos'),
	algumas: t('Algumas contas'),
	cem: t('cem mil'),
	quando: t('Quando você'),
	talvez: t('talvez nem'),
	piramides: t('as pirâmides'),
	perto: t('Perto da'),
	bolhas: t('bolhas gigantes'),
	repente: t('E de repente'),
	sup: t('a superfície'),
	espaco: t('O espaço'),
	agora: t('Agora nada'),
	trezentos: t('trezentos mil'),
	caminho: t('O caminho'),
	levaria: t('levaria anos'),
	oito: t('oito minutos'),
	ceu: t('Você atravessa'),
	nuvem: t('uma nuvem'),
	desvia: t('desvia de'),
	pousa: t('E pousa'),
	rosto: t('no rosto'),
	verao: t('no começo'),
	reclama: t('A pessoa'),
	fecha: t('fecha a'),
	isso: t('Milhares de anos', 2),
	ai: t('Aí tá'),
	segue: t('E segue'),
	fim: t.total,
};
const G = 26; // chão da Terra
const TX = 104; // centro da Terra
const RT = 13;
const JAN: V3 = [106.2, G + 3.5, -3]; // centro da janela
const PIR: V3 = [0.25, 10.3, 2.2]; // ilha das pirâmides

const mistura = (a: string, b: string, u: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), lim01(u)).getHexString();
const entre = (s: number, a: number, b: number, e = 0.35) => suave(Math.min(rampa(s, a, a + e), 1 - rampa(s, b - e, b)));

// ---------------------------------------------------------------- o zigue-zague na zona radiativa
type N2 = [number, number, number]; // segundo, x, y
const NOS: N2[] = [
	[T.tenta + 0.2, 0, 0.2],
	[T.bate + 0.15, 0.4, 6.0],
	[T.muda + 0.5, -2.3, 5.0],
	[T.bate2 + 0.1, 1.9, 7.2],
	[T.bate3 + 0.1, -1.7, 8.4],
	[T.anda, 0.9, 7.5],
	[T.volta, 2.4, 9.8],
	[T.anda2, 0.3, 8.2],
	[T.volta2, -2.3, 10.2],
	[T.multidao, -0.3, 8.7],
	[T.multidao + 1.2, 1.8, 10.3],
	[T.multidao + 2.2, -1.5, 9.5],
	[T.atravessar + 0.4, 2.0, 11.2],
	[T.atravessar + 1.3, -2.4, 10.5],
	[T.atravessar + 2.2, 0.8, 12.3],
	[T.atravessar + 3.1, 3.2, 11.0],
	[T.atravessar + 4, -1.2, 12.8],
	[T.atravessar + 4.9, 1.6, 11.9],
	[T.quando + 0.2, -1.9, 13.9],
];
const Z = 1;
const zigue: [number, V3][] = NOS.flatMap(([s, x, y], i) => {
	const r: [number, V3][] = [];
	const lerp = (o: N2, u: number): V3 => [x + (o[1] - x) * u, y + (o[2] - y) * u, Z];
	if (i > 0) r.push([s - 0.12, lerp(NOS[i - 1], 0.17)]);
	r.push([s, [x, y, Z]]);
	if (i > 0 && i < NOS.length - 1) r.push([s + 0.12, lerp(NOS[i + 1], 0.17)]);
	return r;
});
// a partícula em que ele bate fica do lado de fora da quina
const BATIDAS = NOS.slice(1, -1).map(([s, x, y], k) => {
	const a = NOS[k];
	const b = NOS[k + 2];
	const u = new THREE.Vector2(x - a[1], y - a[2]).normalize().add(new THREE.Vector2(x - b[1], y - b[2]).normalize());
	if (u.length() < 0.05) u.set(0, 1);
	u.normalize();
	return {s, x: x + u.x * 1.85, y: y + u.y * 1.85, dx: u.x, dy: u.y};
});
const distSeg = (px: number, py: number, a: N2, b: N2) => {
	const dx = b[1] - a[1];
	const dy = b[2] - a[2];
	const u = lim01(((px - a[1]) * dx + (py - a[2]) * dy) / (dx * dx + dy * dy));
	return Math.hypot(px - a[1] - u * dx, py - a[2] - u * dy);
};
// a multidão: longe do caminho dele
const MULTIDAO = Array.from({length: 900})
	.map((_, i) => ({i, a: rnd(i, 1) * Math.PI * 2, r: 4.6 + rnd(i, 2) * 9}))
	.map(({i, a, r}) => ({i, x: Math.cos(a) * r, y: Math.sin(a) * r, raio: 0.24 + rnd(i, 3) * 0.34}))
	.filter((m) => NOS.slice(1).every((n, k) => distSeg(m.x, m.y, NOS[k], n) > 1.5 + m.raio) && BATIDAS.every((b) => Math.hypot(b.x - m.x, b.y - m.y) > 0.9 + m.raio))
	.filter((m, k, l) => l.slice(0, k).every((o) => Math.hypot(o.x - m.x, o.y - m.y) > o.raio + m.raio + 0.12));

// ---------------------------------------------------------------- a faísca de luz
const Faisca: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	const pulso = 1 + Math.sin(q * 0.2) * 0.04;
	const triste = s > T.fecha + 0.4 && s < T.ai ? 0.75 : 1;
	return (
		<group>
			<Esf raio={1.5 * pulso} p={[0, 0, -0.5]} escala={[1, 1, 0.3]} c="#ffd257" brilho={1} op={0.24} />
			<Esf raio={1.95 * pulso} p={[0, 0, -0.9]} escala={[1, 1, 0.2]} c="#ffb52e" brilho={1} op={0.13} />
			<group rotation={[0, 0, q * 0.018]}>
				{Array.from({length: 10}).map((_, i) => {
					const a = (i / 10) * Math.PI * 2;
					const c = (i % 2 ? 1.0 : 1.22) * triste * pulso;
					return (
						<group key={i} rotation={[0, 0, a]}>
							<Cil p={[0, 0.62 + c * 0.32, -0.2]} raio={0.34} topo={0.05} alt={0.72} lados={6} c="#5a1e08" />
							<Cil p={[0, 0.56 + c * 0.32, -0.02]} raio={0.28} topo={0.03} alt={0.68} lados={6} c="#ffc400" brilho={0.55} />
						</group>
					);
				})}
			</group>
			<Esf raio={0.9} p={[0, 0, -0.12]} escala={[1, 1, 0.8]} c="#5a1e08" />
			<Esf raio={0.82} c="#fffbe6" brilho={0.75} />
			<Rosto p={[0, 0.02, 0.8]} e={1.05} humor={humor} q={q} />
		</group>
	);
};

// ---------------------------------------------------------------- peças do cenário
const cacheD = new Map<string, THREE.BufferGeometry>();
const guarda = (k: string, f: () => THREE.BufferGeometry) => {
	if (!cacheD.has(k)) cacheD.set(k, f());
	return cacheD.get(k)!;
};
const Disco: React.FC<{raio: number; z: number; c: string; brilho?: number}> = ({raio, z, c, brilho = 0.35}) => <mesh position={[0, 0, z]} geometry={guarda(`d${raio}`, () => new THREE.CircleGeometry(raio, 140))} material={mat(c, {brilho})} />;
const Anel: React.FC<{raio: number; tubo: number; z?: number; c: string; brilho?: number}> = ({raio, tubo, z = 0, c, brilho = 0.6}) => <mesh position={[0, 0, z]} geometry={guarda(`a${raio}|${tubo}`, () => new THREE.TorusGeometry(raio, tubo, 8, 140))} material={mat(c, {brilho})} />;
const Globo: React.FC<{p: V3; raio: number; c: string; brilho?: number}> = ({p, raio, c, brilho = 0}) => <mesh position={p} scale={raio} geometry={guarda('ico', () => new THREE.IcosahedronGeometry(1, 6))} material={mat(c, {brilho})} />;

// Partícula com olhinhos (a multidão).
const Particula: React.FC<{p: V3; raio: number; c: string; brilho?: number; olhos?: boolean}> = ({p, raio, c, brilho = 0.12, olhos = true}) => (
	<group position={p} scale={raio}>
		<Esf raio={1} c={c} brilho={brilho} />
		{olhos
			? [-0.33, 0.33].map((x) => (
					<group key={x} position={[x, 0.15, 0.88]}>
						<Esf raio={0.22} escala={[1, 1.2, 0.5]} c="#ffffff" brilho={0.3} />
						<Esf p={[0, -0.02, 0.1]} raio={0.11} c="#1b1020" />
					</group>
				))
			: null}
	</group>
);
const CORES = ['#7c2a8c', '#a3214f', '#4b2f9c', '#8a1f2e'];

const Termometro: React.FC<{p: V3; e?: number; nivel: number}> = ({p, e = 1, nivel}) => (
	<group position={p} scale={e}>
		<Cil p={[0, 1.7, 0]} raio={0.42} alt={3} c="#1d1d1d" />
		<Esf raio={0.72} c="#1d1d1d" />
		<Cil p={[0, 1.7, 0.12]} raio={0.34} alt={2.9} c="#ffffff" brilho={0.3} />
		<Esf p={[0, 0, 0.15]} raio={0.62} c="#e5262d" brilho={0.5} />
		<Caixa p={[0, 0.3 + nivel * 1.35, 0.44]} t={[0.3, 0.3 + nivel * 2.7, 0.1]} c="#e5262d" brilho={0.5} />
		{[0, 1, 2, 3, 4].map((i) => (
			<Caixa key={i} p={[0.27, 0.9 + i * 0.5, 0.46]} t={[0.2, 0.06, 0.06]} c="#1d1d1d" />
		))}
	</group>
);

const Relogio: React.FC<{p: V3; e: number; q: number}> = ({p, e, q}) => (
	<group position={p} scale={e}>
		<Cil r={[Math.PI / 2, 0, 0]} raio={2} alt={0.4} lados={40} c="#1d1d1d" />
		<Cil p={[0, 0, 0.08]} r={[Math.PI / 2, 0, 0]} raio={1.75} alt={0.4} lados={40} c="#ffffff" brilho={0.3} />
		{Array.from({length: 12}).map((_, i) => (
			<Caixa key={i} p={[Math.sin((i * Math.PI) / 6) * 1.45, Math.cos((i * Math.PI) / 6) * 1.45, 0.32]} r={[0, 0, (-i * Math.PI) / 6]} t={[0.1, i % 3 ? 0.2 : 0.38, 0.06]} c="#1d1d1d" />
		))}
		<group position={[0, 0, 0.36]} rotation={[0, 0, -q * 0.45]}>
			<Caixa p={[0, 0.6, 0]} t={[0.13, 1.3, 0.06]} c="#e5262d" />
		</group>
		<group position={[0, 0, 0.34]} rotation={[0, 0, -q * 0.06]}>
			<Caixa p={[0, 0.42, 0]} t={[0.2, 0.9, 0.06]} c="#1d1d1d" />
		</group>
		<Esf p={[0, 0, 0.38]} raio={0.16} c="#1d1d1d" />
	</group>
);

// Ilha de areia; as pirâmides se montam andar por andar.
const Piramides: React.FC<{s: number; q: number}> = ({s, q}) => {
	const e = entre(s, T.quando + 0.5, T.bolhas + 0.2, 0.4);
	if (e <= 0) return null;
	const obra = rampa(s, T.talvez + 0.1, T.piramides + 0.5);
	const pir = (x: number, z: number, n: number, k: number) =>
		Array.from({length: n}).map((_, i) => {
			const u = suave(lim01((obra - (i / n) * 0.8 - k * 0.05) / 0.16));
			if (u <= 0) return null;
			const lado = (n - i) * 0.42;
			return <Caixa key={k + '-' + i} p={[x, 0.17 + i * 0.32 + (1 - u) * 1.6, z]} t={[lado, 0.32, lado]} c={i % 2 ? '#f3d58a' : '#dcb45f'} brilho={0.08} />;
		});
	return (
		<group position={[PIR[0], PIR[1] + Math.sin(q * 0.06) * 0.08, PIR[2]]} rotation={[0.12, 0, 0]} scale={e}>
			<Caixa p={[0, -0.12, 0]} t={[5.6, 0.26, 3]} c="#f2cf7e" />
			<Caixa p={[0, -0.5, 0]} t={[5.4, 0.5, 2.8]} c="#c98f45" />
			<Caixa p={[0, -0.9, 0]} t={[4.6, 0.4, 2.3]} c="#9c6a30" />
			{pir(0.7, -0.2, 8, 0)}
			{pir(-1.3, 0, 5, 1)}
			{pir(2.2, 0.6, 3, 2)}
			<Pessoa p={[-2.4, 0, 0.9]} e={0.34} roupa="#ffffff" bracoD={1.8 + Math.sin(q * 0.3) * 0.4} />
			<Pessoa p={[-0.2, 0, 1.2]} e={0.34} roupa="#e8f0ff" bracoE={1.4} />
			<Caixa p={[0.4, 0.16, 1.2]} t={[0.4, 0.32, 0.36]} c="#dcb45f" />
		</group>
	);
};

// Bolha de pensamento: quem vai sentir o calor.
const Pensamento: React.FC<{s: number; q: number}> = ({s, q}) => {
	const e = entre(s, T.calor, T.problema + 0.5);
	if (e <= 0) return null;
	return (
		<group position={[1.15, 2.55, 1.6]} scale={e}>
			<Esf raio={1.12} p={[0, 0, -0.15]} escala={[1.05, 0.95, 0.12]} c="#5a1e08" />
			<Esf raio={1.02} escala={[1.05, 0.95, 0.14]} c="#d8f0ff" brilho={0.4} />
			<Esf p={[-0.95, -1.05, 0]} raio={0.2} c="#d8f0ff" brilho={0.4} />
			<Esf p={[-1.15, -1.4, 0]} raio={0.12} c="#d8f0ff" brilho={0.4} />
			<Pessoa p={[0, -1.12, 0.3]} e={0.52} roupa="#ff7a59" cabelo="#6b3a1e" />
			{[-1, 1].map((l) => (
				<Esf key={l} p={[l * 0.28, 0.25 - ((q * 0.02 + (l > 0 ? 0.3 : 0)) % 0.6), 0.55]} raio={0.06} escala={[1, 1.5, 1]} c="#2f9be8" brilho={0.4} />
			))}
		</group>
	);
};

// Prótons que se chocam no meio e viram a faísca.
const Choque: React.FC<{s: number; q: number}> = ({s, q}) => {
	const vem = rampa(s, T.atomos - 0.4, T.viram);
	const som = rampa(s, T.viram, T.viram + 0.9);
	return (
		<>
			{vem > 0 && vem < 1
				? [-1, 1].map((l) => {
						const d = 2.0 * (1 - vem * vem * vem) + 0.45;
						return (
							<group key={l} position={[l * d, 0.3 + Math.sin(q * 0.3 + l) * 0.12, 1.2]}>
								<Esf raio={0.86} p={[0, 0, -0.35]} c="#3b0a18" />
								<Particula p={[0, 0, 0]} raio={0.8} c={l < 0 ? '#d3203f' : '#3558d8'} />
								<Toro raio={1.15} tubo={0.05} r={[1.1, q * 0.08 * l, 0]} c="#ffffff" brilho={0.8} />
							</group>
						);
					})
				: null}
			{som > 0 && som < 1
				? (
						<>
							{[0, 0.25].map((k) => {
								const u = lim01(som * 1.3 - k);
								return u > 0 && u < 1 ? <group key={k} position={[0, 0.3, 0.7]} scale={0.6 + u * 3.6}><Toro raio={1} tubo={0.09 * (1 - u) + 0.01} c="#ffffff" brilho={1} /></group> : null;
							})}
							{Array.from({length: 22}).map((_, i) => {
								const a = i * 2.4;
								const r = 0.6 + som * (2 + rnd(i, 4) * 2.2);
								return <Pedra key={i} p={[Math.cos(a) * r, 0.3 + Math.sin(a) * r, 1.1]} raio={0.2 * (1 - som)} c={i % 2 ? '#ffffff' : '#e5262d'} brilho={0.8} />;
							})}
						</>
					)
				: null}
		</>
	);
};

const Bolha: React.FC<{p: V3; raio: number; q: number; k: number}> = ({p, raio, q, k}) => (
	<group position={p} scale={[raio * (1 + Math.sin(q * 0.12 + k) * 0.05), raio * (1 - Math.sin(q * 0.12 + k) * 0.05), raio * 0.4]}>
		<Esf raio={1.08} p={[0, 0, -0.3]} c="#8c1f0a" />
		<Esf raio={1} c={k % 3 ? '#ff7f0a' : '#ffa51f'} brilho={0.2} />
		<Esf p={[-0.38, 0.42, 0.8]} raio={0.2} c="#fff3cf" brilho={0.8} />
	</group>
);

const Sol: React.FC<{s: number; q: number; g: V3}> = ({s, q, g}) => {
	const idx = NOS.filter((n) => s >= n[0]).length;
	const dentro = s < T.repente + 1;
	return (
		<group>
			{/* casca de trás e face do corte */}
			<mesh position={[0, 0, -0.6]} scale={[25, 25, 12]} geometry={guarda('meia', () => new THREE.SphereGeometry(1, 60, 24, Math.PI, Math.PI))} material={mat('#f0701c', {brilho: 0.4})} />
			<Disco raio={25} z={-0.4} c="#ffb52e" brilho={0.5} />
			<Disco raio={24.1} z={-0.3} c="#b32406" brilho={0.15} />
			<Disco raio={14} z={-0.2} c="#e25a00" brilho={0.15} />
			<Disco raio={9} z={-0.1} c="#f27600" brilho={0.15} />
			<Disco raio={3.7} z={0} c="#ffa200" brilho={0.15} />
			<Anel raio={24.6} tubo={0.35} z={-0.1} c="#ffe07a" />
			<Anel raio={14} tubo={0.16} c="#ffd25a" />
			<Anel raio={3.7} tubo={0.14} c="#fff2b8" brilho={0.8} />
			{dentro ? (
				<>
					{/* raios da zona radiativa */}
					{Array.from({length: 30}).map((_, i) => {
						const a = (i / 30) * Math.PI * 2;
						return <Caixa key={i} p={[Math.cos(a) * 8.9, Math.sin(a) * 8.9, -0.04]} r={[0, 0, a]} t={[9.6, 0.09, 0.04]} c="#ffb648" brilho={0.35} />;
					})}
					{/* núcleo fervendo: grãos girando */}
					{Array.from({length: 46}).map((_, i) => {
						const r = 0.8 + rnd(i, 1) * 2.6;
						const a = rnd(i, 2) * 6.28 + q * 0.012 * (i % 2 ? 1 : -1);
						return <Pedra key={i} p={[Math.cos(a) * r, Math.sin(a) * r, 0.1]} r={[i, q * 0.05, 0]} raio={0.09 + rnd(i, 3) * 0.17} c={['#ff8a1f', '#fff4c4', '#f2611a'][i % 3]} brilho={0.45} />;
					})}
					{/* multidão */}
					{MULTIDAO.map((m) => (
						<Particula key={m.i} p={[m.x + Math.sin(q * 0.07 + m.i) * 0.08, m.y + Math.cos(q * 0.06 + m.i * 2) * 0.08, 0.5]} raio={m.raio * Math.max(0.001, suave(rampa(Math.hypot(m.x - g[0], m.y - g[1]) - m.raio, 0.8, 1.6)))} c={CORES[m.i % 4]} olhos={m.raio > 0.3} />
					))}
					{BATIDAS.map((b, i) => {
						const d = s - b.s;
						const hit = d > -0.03 && d < 0.45 ? 1 - Math.max(0, d) / 0.45 : 0;
						const vis = suave(Math.min(rampa(s, b.s - 0.9, b.s - 0.5), 1 - rampa(s, b.s + 0.45, b.s + 0.8)));
						if (vis <= 0) return null;
						const x = b.x + b.dx * hit * 0.3;
						const y = b.y + b.dy * hit * 0.3;
						return (
							<group key={i}>
								<Particula p={[x, y, Z]} raio={(0.68 + hit * 0.12) * vis} c={CORES[i % 4]} brilho={0.12 + hit * 0.5} />
								{hit > 0
									? Array.from({length: 7}).map((_, k) => {
											const a = Math.atan2(-b.dy, -b.dx) + (k - 3) * 0.42;
											const r = 0.3 + (1 - hit) * 1.7;
											return <Pedra key={k} p={[b.x - b.dx * 0.8 + Math.cos(a) * r, b.y - b.dy * 0.8 + Math.sin(a) * r, Z + 0.9]} raio={0.15 * hit} c="#ffffff" brilho={1} />;
										})
									: null}
							</group>
						);
					})}
					{/* o caminho já andado */}
					{NOS.slice(0, idx).map((n, i) => {
						const ult = i === idx - 1;
						const fim = ult ? (i === NOS.length - 1 ? [n[1], n[2]] : [g[0], g[1]]) : [NOS[i + 1][1], NOS[i + 1][2]];
						const dx = fim[0] - n[1];
						const dy = fim[1] - n[2];
						const c = Math.hypot(dx, dy);
						return c < 0.05 ? null : <Caixa key={i} p={[n[1] + dx / 2, n[2] + dy / 2, 0.25]} r={[0, 0, Math.atan2(dy, dx)]} t={[c + 0.12, 0.16, 0.05]} c="#fffbe6" brilho={0.9} />;
					})}
				</>
			) : null}
			{/* zona convectiva: bolhas subindo */}
			{Array.from({length: 110}).map((_, i) => {
				const a = i % 5 ? 0.95 + rnd(i, 7) * 1.25 : -0.35 + rnd(i, 7) * 3.85;
				const raio = 0.4 + rnd(i, 8) * 0.95;
				const u = (rnd(i, 9) + q * (0.0022 + rnd(i, 10) * 0.002)) % 1;
				const r = 14.6 + raio + u * (8.6 - raio * 1.6);
				const e = Math.min(1, u * 6, (1 - u) * 8);
				const perto = suave(rampa(Math.hypot(Math.cos(a) * r - g[0], Math.sin(a) * r - g[1]) - raio, 1.6, 2.8));
				if (perto * e < 0.01) return null;
				return <Bolha key={i} p={[Math.cos(a) * r, Math.sin(a) * r, 0.1]} raio={raio * e * perto} q={q} k={i} />;
			})}
			{/* chamas e arcos da superfície */}
			{Array.from({length: 54}).map((_, i) => {
				const a = -0.2 + (i / 54) * 3.55;
				const h = 0.8 + rnd(i, 3) * 1.1 + Math.sin(q * 0.15 + i * 1.7) * 0.35;
				return <group key={i} position={[Math.cos(a) * 24.9, Math.sin(a) * 24.9, -0.9]} rotation={[0, 0, a - Math.PI / 2]} scale={[1, h, 1]}><Cil p={[0, 0.5, 0]} raio={0.75} topo={0.02} alt={1.2} lados={6} c={i % 2 ? '#ff8a1f' : '#ffc23a'} brilho={0.6} /></group>;
			})}
			{[1.3, 1.82, 0.85].map((a, i) => (
				<Toro key={a} p={[Math.cos(a) * 25, Math.sin(a) * 25, -1.5]} r={[0, 0, a - Math.PI / 2]} raio={1.8 + i * 0.4 + Math.sin(q * 0.05 + i) * 0} tubo={0.25} arco={Math.PI} c="#ff6a1f" brilho={0.7} />
			))}
			{/* respingo da saída */}
			{s > T.sup - 0.1 && s < T.sup + 1.8
				? Array.from({length: 30}).map((_, i) => {
						const u = (s - T.sup + 0.1) / 1.9;
						const vx = (rnd(i, 1) - 0.5) * 9;
						return <Pedra key={i} p={[vx * u, 25 + (5 + rnd(i, 2) * 6) * u - 7 * u * u, 0.5 + rnd(i, 3)]} raio={(0.16 + rnd(i, 4) * 0.3) * (1 - u)} c={i % 2 ? '#ffc23a' : '#ff7a1f'} brilho={0.8} />;
					})
				: null}
		</group>
	);
};

const Aviao: React.FC<{p: V3; e?: number; q: number}> = ({p, e = 1, q}) => (
	<group position={p} scale={e} rotation={[0.25, 0, 0.05]}>
		<Cil r={[0, 0, Math.PI / 2]} raio={0.75} alt={5} c="#ffffff" />
		<Esf p={[2.5, 0, 0]} raio={0.75} escala={[1.5, 1, 1]} c="#ffffff" />
		<Cil p={[-3.2, 0.15, 0]} r={[0, 0, Math.PI / 2]} raio={0.75} topo={0.2} alt={1.6} c="#ffffff" />
		<Caixa p={[0.1, -0.2, 2]} r={[0, 0.35, 0]} t={[1.4, 0.15, 3.6]} c="#3f86e8" />
		<Caixa p={[0.1, 0.1, -2]} r={[0, -0.35, 0]} t={[1.4, 0.15, 3.6]} c="#2f6fd6" />
		<Caixa p={[-3.4, 1.1, 0]} r={[0, 0, 0.4]} t={[0.9, 1.8, 0.15]} c="#e5484d" />
		<Caixa p={[0, -0.05, 0.72]} t={[6, 0.14, 0.1]} c="#e5484d" />
		{Array.from({length: 7}).map((_, i) => (
			<Caixa key={i} p={[-1.9 + i * 0.6, 0.25, 0.7]} t={[0.28, 0.28, 0.1]} c="#23406b" />
		))}
		<Caixa p={[3, 0.3, 0.45]} t={[0.5, 0.25, 0.4]} c="#23406b" />
		{[0, 1, 2].map((i) => (
			<Pedra key={i} p={[-4.6 - ((q * 0.03 + i * 0.7) % 2.1), 0, 0]} raio={0.3 - ((q * 0.03 + i * 0.7) % 2.1) * 0.12} c="#dfe7f5" brilho={0.4} />
		))}
	</group>
);

// O avião anda ao lado e vai ficando para trás enquanto a fala cita os anos de viagem.
const aviaoEm = (s: number): V3 => [hermite([[T.caminho, 50], [T.levaria - 0.5, 57], [T.levaria + 0.9, 67], [T.ceu, 70]], s), 28, 0];
const Planetas: React.FC<{q: number; s: number}> = ({q, s}) => (
	<group>
		{/* a rota: pontinhos do Sol à Terra */}
		{Array.from({length: 40}).map((_, i) => (
			<Esf key={i} p={[4 + i * 2.2, 28.2 + i * 0.13, -1.5]} raio={0.13} c="#ffe07a" brilho={1} />
		))}
		{/* Mercúrio */}
		<Globo p={[20, 24, -3]} raio={3} c="#a79c93" />
		{Array.from({length: 9}).map((_, i) => {
			const a = i * 2.4;
			const r = 0.4 + (i / 9) * 2.1;
			return <Esf key={i} p={[20 + Math.cos(a) * r, 24 + Math.sin(a) * r, -3 + Math.sqrt(9 - r * r)]} raio={0.3 + rnd(i, 5) * 0.35} escala={[1, 1, 0.3]} c="#7d736c" />;
		})}
		{/* Vênus */}
		<Globo p={[41, 23.5, -4]} raio={4.6} c="#e9b565" brilho={0.05} />
		{[-2.4, -0.8, 1, 2.6].map((y, i) => (
			<Toro key={y} p={[41, 23.5 + y, -4]} r={[Math.PI / 2 + 0.08, 0.1 * (i % 2 ? 1 : -1), 0]} raio={Math.sqrt(4.6 * 4.6 - y * y) - 0.05} tubo={0.28} c={i % 2 ? '#d1893c' : '#fbdd9c'} />
		))}
		{/* pedrinhas à deriva */}
		{Array.from({length: 34}).map((_, i) => (
			<Pedra key={i} p={[6 + rnd(i, 1) * 78, 15 + rnd(i, 2) * 10, -8 - rnd(i, 3) * 6]} r={[q * 0.02 + i, i, 0]} raio={0.2 + rnd(i, 4) * 0.5} c={i % 2 ? '#7f7aa8' : '#5d5a88'} />
		))}
		<Aviao p={aviaoEm(s)} e={1} q={q} />
		{/* Lua */}
		<Globo p={[83, 22, -8]} raio={2.6} c="#d9d9e2" />
		{[0, 1, 2, 3].map((i) => (
			<Esf key={i} p={[82 + i * 0.7, 21.4 + (i % 2) * 1.4, -5.6]} raio={0.4} escala={[1, 1, 0.3]} c="#b2b2c2" />
		))}
	</group>
);

const Predio: React.FC<{p: V3; larg: number; alt: number; c: string; prof?: number}> = ({p, larg, alt, c, prof = 1.8}) => (
	<group position={p}>
		<Caixa p={[0, alt / 2, 0]} t={[larg, alt, prof]} c={c} />
		<Caixa p={[0, alt + 0.1, 0]} t={[larg + 0.2, 0.25, prof + 0.2]} c="#3c4f7a" />
		{Array.from({length: Math.floor(alt / 0.95)}).flatMap((_, j) =>
			Array.from({length: Math.floor(larg / 0.75)}).map((__, i, l) => <Caixa key={`${j}-${i}`} p={[(i - (l.length - 1) / 2) * 0.68, 0.7 + j * 0.92, prof / 2]} t={[0.4, 0.52, 0.08]} c="#cdeeff" brilho={0.25} />)
		)}
	</group>
);

const Terra: React.FC<{s: number; q: number}> = ({s, q}) => {
	const cy = G - RT;
	const cz = -4;
	const naPele = (lon: number, lat: number, r = RT): V3 => [TX + Math.sin(lon) * Math.cos(lat) * r, cy + Math.sin(lat) * r, cz + Math.cos(lon) * Math.cos(lat) * r];
	const calor = suave(rampa(s, T.rosto, T.reclama + 0.8));
	const fecha = suave(rampa(s, T.fecha, T.fecha + 0.65));
	const reclama = s > T.reclama && s < T.fecha;
	const JW = 3.6;
	const JH = 3.4;
	const zW = -3;
	const parede = '#ffd9b8';
	const painel = 0.4 + fecha * (JW / 2 - 0.4);
	return (
		<group>
			<Globo p={[TX, cy, cz]} raio={RT} c="#2f8fe0" brilho={0.08} />
			{(
				[
					[-0.75, 0.15, 3.6],
					[-0.45, -0.25, 3],
					[0.25, 0.2, 4],
					[0.45, -0.35, 3.2],
					[0.9, 0.1, 3],
					[-1.1, -0.3, 3],
					[-0.1, -0.7, 2.6],
				] as V3[]
			).map(([lon, lat, r], i) => (
				<group key={i} position={naPele(lon, lat, RT - 0.35)} rotation={[-lat, lon, 0, 'YXZ']}>
					<Esf raio={r} escala={[1, 0.75, 0.2]} c="#5fbf52" />
					<Esf p={[r * 0.5, r * 0.4, -0.05]} raio={r * 0.6} escala={[1, 0.8, 0.3]} c="#4fae49" />
				</group>
			))}
			{[-0.6, 0.1, 0.7].map((lon, i) => (
				<Nuvem key={lon} p={naPele(lon + q * 0.0006, 0.05 - i * 0.22, RT + 1)} e={0.75} />
			))}
			{/* o platô da cidadezinha */}
			<Cil p={[TX, G - 0.25, cz]} raio={8.6} topo={8.5} alt={0.5} lados={44} c="#7fd05a" />
			<Cil p={[TX, G - 1.3, cz]} raio={9.1} topo={8.5} alt={1.6} lados={44} c="#a0602f" />
			<Cil p={[TX, G - 3.2, cz]} raio={10} topo={9.1} alt={2.4} lados={44} c="#7d4a26" />
			{Array.from({length: 26}).map((_, i) => {
				const a = -1.4 + (i / 26) * 2.8;
				return <Pedra key={i} p={[TX + Math.sin(a) * 9, G - 0.9 - rnd(i, 3) * 2.2, cz + Math.cos(a) * 9]} raio={0.18 + rnd(i, 2) * 0.25} c={i % 2 ? '#c9b79a' : '#b98a5a'} />;
			})}
			{/* prédios */}
			<Predio p={[98.4, G, -4]} larg={2.5} alt={6.8} c="#5b8def" />
			<Predio p={[100.9, G, -8]} larg={2.2} alt={5} c="#f08a6b" />
			<Predio p={[96.9, G, -6.6]} larg={1.8} alt={4.4} c="#f4c455" />
			<Predio p={[103.6, G, -10]} larg={2.4} alt={7.6} c="#7cc7c0" />
			{/* casa com janela de verdade (o buraco mostra o quarto) */}
			<group>
				{[-1, 1].map((l) => (
					<Caixa key={l} p={[JAN[0] + l * (JW / 2 + 0.85), G + 3.1, zW]} t={[1.7, 6.2, 0.3]} c={parede} />
				))}
				<Caixa p={[JAN[0], G + (JAN[1] - G - JH / 2) / 2, zW]} t={[JW, JAN[1] - G - JH / 2, 0.3]} c={parede} />
				<Caixa p={[JAN[0], (JAN[1] + JH / 2 + G + 6.2) / 2, zW]} t={[JW, G + 6.2 - JAN[1] - JH / 2, 0.3]} c={parede} />
				<Caixa p={[JAN[0], G + 3.1, zW - 3]} t={[7, 6.2, 0.2]} c="#8fc9c2" />
				{[-1, 1].map((l) => (
					<Caixa key={'l' + l} p={[JAN[0] + l * 3.4, G + 3.1, zW - 1.5]} t={[0.2, 6.2, 3]} c={parede} />
				))}
				<Caixa p={[JAN[0] + 1.1, G + 4.4, zW - 2.85]} t={[0.9, 0.7, 0.08]} c="#fff3cf" />
				{/* moldura */}
				{[-1, 1].map((l) => (
					<React.Fragment key={'m' + l}>
						<Caixa p={[JAN[0] + l * (JW / 2 + 0.06), JAN[1], zW + 0.12]} t={[0.24, JH + 0.4, 0.3]} c="#ffffff" />
						<Caixa p={[JAN[0], JAN[1] + l * (JH / 2 + 0.06), zW + 0.12 + (l < 0 ? 0.2 : 0)]} t={[JW + 0.5, 0.24, l < 0 ? 0.8 : 0.3]} c="#ffffff" />
					</React.Fragment>
				))}
				{/* telhado */}
				{[-1, 1].map((l) => (
					<Caixa key={'t' + l} p={[JAN[0] + l * 1.95, G + 7.2, zW - 1.4]} r={[0, 0, -l * 0.5]} t={[4.7, 0.35, 4]} c="#d9503a" />
				))}
				<mesh position={[JAN[0], G + 6.15, zW - 0.05]} geometry={guarda('oitao', () => new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-3.5, 0), new THREE.Vector2(3.5, 0), new THREE.Vector2(0, 1.95)])))} material={mat('#ffe6cf')} />
				{/* pessoa no quarto */}
				<Pessoa p={[JAN[0] + 0.35, G + 0.05 + (reclama ? Math.abs(Math.sin(q * 0.35)) * 0.1 : 0), zW - 1.6]} e={1.65} roupa="#8d5bd6" cabelo="#4a2415" bracoE={s > T.reclama ? 2.5 + Math.sin(q * 0.5) * 0.35 : 0.2} bracoD={s > T.reclama ? 1.9 - Math.sin(q * 0.5) * 0.35 : 0.2} pele={calor > 0.6 ? '#ee9a78' : '#e8b48c'} r={[0, 0, reclama ? Math.sin(q * 0.4) * 0.06 : 0]} />
				{calor > 0.05 ? (
					<group position={[JAN[0] + 0.35, G + 3.7, zW - 0.95]}>
						{[-0.36, 0.36].map((x) => (
							<Esf key={x} p={[x, -0.18, -0.02]} raio={0.15 * calor} escala={[1, 0.7, 0.4]} c="#ff5a4a" brilho={0.3} />
						))}
						{/* boca de reclamação */}
						{s > T.reclama ? <Esf p={[0, -0.32, 0]} raio={0.15} escala={[1, 0.45 + Math.abs(Math.sin(q * 0.45)) * 0.75, 0.4]} c="#5a1a22" /> : <Toro p={[0, -0.2, 0]} r={[0, 0, Math.PI]} raio={0.15} tubo={0.035} arco={Math.PI} c="#5a1a22" />}
						{s > T.reclama
							? [-0.5, 0.42, 0.62].map((x, i) => <Esf key={x} p={[x, 0.45 - ((q * 0.03 + i * 0.35) % 1), 0.05]} raio={0.085} escala={[1, 1.5, 1]} c="#2f9be8" brilho={0.4} />)
							: null}
					</group>
				) : null}
				{/* cortina */}
				<Cil p={[JAN[0], JAN[1] + JH / 2 - 0.12, zW - 0.35]} r={[0, 0, Math.PI / 2]} raio={0.07} alt={JW} c="#7a4a26" />
				{[-1, 1].map((l) =>
					Array.from({length: 6}).map((_, i) => {
						const w = painel / 6;
						return <Caixa key={`${l}${i}`} p={[JAN[0] + l * (JW / 2 - w * (i + 0.5)), JAN[1] - 0.05, zW - 0.35 + (i % 2) * 0.08]} t={[w * 1.05, JH - 0.1, 0.1]} c={i % 2 ? '#e8486a' : '#c9304f'} />;
					})
				)}
			</group>
			{/* quintal de verão */}
			<group position={[102.1, G, 0.4]}>
				<Cil p={[0, 1.5, 0]} raio={0.07} alt={3} c="#ffffff" />
				<Cil p={[0, 3.1, 0]} raio={1.5} topo={0.05} alt={0.8} lados={10} c="#ffcf3a" />
				<Cil p={[0, 3.32, 0]} raio={0.8} topo={0.04} alt={0.5} lados={10} c="#e5484d" />
				<Caixa p={[0.3, 0.45, 0.4]} r={[0, 0, 0.12]} t={[1.9, 0.14, 0.8]} c="#3fb0ff" />
				<Caixa p={[-0.75, 0.8, 0.4]} r={[0, 0, -0.8]} t={[1, 0.14, 0.8]} c="#3fb0ff" />
			</group>
			<group position={[106.6, G, 1.9]}>
				<Cil p={[0, 0.25, 0]} raio={1.6} alt={0.5} lados={26} c="#ff7ab0" />
				<Cil p={[0, 0.3, 0]} raio={1.4} alt={0.46} lados={26} c="#5fd0ff" brilho={0.2} />
				<Toro p={[0.2, 0.6, 0.1]} r={[Math.PI / 2, 0, 0]} raio={0.5} tubo={0.2} c="#e5484d" />
			</group>
			<Esf p={[103.9, G + 0.45, 2.7]} raio={0.45} c="#e5484d" />
			<Toro p={[103.9, G + 0.45, 2.7]} r={[0, 0.6, 0.4]} raio={0.42} tubo={0.08} c="#ffffff" />
			<Termometro p={[109.2, G + 0.7, 0.6]} e={0.95} nivel={0.35 + 0.65 * suave(rampa(s, T.rosto, T.reclama + 1))} />
			<Arvore p={[111, G, -3.4]} e={1.3} />
			<Arvore p={[101.4, G, -4.4]} e={0.9} />
			<Arvore p={[96.4, G, -2.2]} e={0.9} />
			{Array.from({length: 26}).map((_, i) => {
				const x = 97.5 + rnd(i, 1) * 13;
				const z = -0.8 + rnd(i, 2) * 3.6;
				if (Math.hypot(x - TX, z - cz) > 8 || Math.hypot(x - 106.6, z - 1.9) < 1.8) return null;
				return (
					<group key={i} position={[x, G, z]}>
						<Caixa p={[0, 0.15, 0]} t={[0.05, 0.3, 0.05]} c="#3f9d4a" />
						<Pedra p={[0, 0.36, 0]} raio={0.13} c={['#ffffff', '#ffcf3a', '#ff7ab0'][i % 3]} brilho={0.2} />
					</group>
				);
			})}
			{/* céu: nuvens do caminho */}
			<Nuvem p={[93.4, 35, 1.1 - 2.6]} e={1.7} />
			<Nuvem p={[91.6, 33.2, 1]} e={0.9} />
			{s > T.ceu ? (
				<>
					<Nuvem p={[101 + q * 0.002, G + 12, -14]} e={1.5} />
					<Nuvem p={[110 - q * 0.002, G + 10, -13]} e={1.3} />
					<Nuvem p={[88, 26, -8]} e={1.6} />
				</>
			) : null}
		</group>
	);
};

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const g = [0, 1, 2].map((c) => hermite(mundo.trajeto.map(([k, v]) => [k, v[c]] as [number, number]), s)) as V3;
	const cerco = entre(s, T.preso - 0.5, T.aqui + 0.3, 0.6);
	const tempoPassa = entre(s, T.atravessar + 0.4, T.quando + 0.2, 0.4);
	const bolha = entre(s, T.bolhas - 0.5, T.sup, 0.3);
	const voo = suave(rampa(s, T.agora, T.agora + 0.6)) * (1 - suave(rampa(s, T.oito + 0.4, T.ceu)));
	const estrelas = 1 - suave(rampa(s, T.ceu, T.ceu + 1.2));
	return (
		<group>
			{s < T.caminho ? <Sol s={s} q={q} g={g} /> : null}
			<Pensamento s={s} q={q} />
			{/* cercado no centro */}
			{cerco > 0
				? Array.from({length: 9}).map((_, i) => {
						const a = (i / 9) * 6.283 + q * 0.01;
						const r = 4.6 - cerco * 2.1 + Math.sin(q * 0.2 + i) * 0.1;
						return <Particula key={i} p={[Math.cos(a) * r, 0.3 + Math.sin(a) * r, 1]} raio={0.62 * cerco} c={CORES[i % 4]} />;
					})
				: null}
			{s > T.aqui - 0.2 && s < T.atomos ? <Termometro p={[2.1, -0.9, 1.4]} e={0.85 * entre(s, T.aqui - 0.2, T.atomos - 0.1, 0.3)} nivel={suave(rampa(s, T.aqui + 0.2, T.quinze + 0.7))} /> : null}
			<Choque s={s} q={q} />
			{tempoPassa > 0 ? <Relogio p={[-3.9, 15.2, 2]} e={0.95 * tempoPassa} q={q} /> : null}
			<Piramides s={s} q={q} />
			{/* a bolha que carrega */}
			{bolha > 0 ? (
				<>
					<Esf p={[g[0], g[1], g[2] - 1.7]} raio={2.6 * bolha} escala={[1 + Math.sin(q * 0.2) * 0.04, 1 - Math.sin(q * 0.2) * 0.04, 0.3]} c="#8c1f0a" />
					<Esf p={[g[0], g[1], g[2] - 1.4]} raio={2.45 * bolha} escala={[1 + Math.sin(q * 0.2) * 0.04, 1 - Math.sin(q * 0.2) * 0.04, 0.3]} c="#ff7f0a" brilho={0.2} />
					<Esf p={[g[0] - 1.2, g[1] + 1.3, g[2] + 0.5]} raio={0.3 * bolha} c="#fff3cf" brilho={0.8} />
				</>
			) : null}
			{s > T.perto && estrelas > 0
				? Array.from({length: 320}).map((_, i) => <Esf key={i} p={[-24 + rnd(i, 1) * 150, 4 + rnd(i, 2) * 56, -26 - rnd(i, 3) * 14]} raio={(0.09 + rnd(i, 4) * 0.17) * estrelas * (Math.floor(q / 7 + i) % 6 ? 1 : 1.5)} c={i % 5 ? '#ffffff' : '#ffe3a0'} brilho={1.2} />)
				: null}
			{s > T.sup && s < T.nuvem ? <Planetas q={q} s={s} /> : null}
			{/* riscos de velocidade */}
			{voo > 0
				? Array.from({length: 22}).map((_, i) => {
						const u = (rnd(i, 1) + q * (0.03 + rnd(i, 2) * 0.03)) % 1;
						const dy = (rnd(i, 3) - 0.5) * 20;
						if (Math.abs(dy) < 1.8) return null;
						return <Caixa key={i} p={[g[0] + 14 - u * 28, g[1] + dy, -2 + rnd(i, 4) * 2]} t={[(1.5 + rnd(i, 5) * 3) * voo, 0.07, 0.05]} c="#ffffff" brilho={0.9} op={0.5} />;
					})
				: null}
			{/* cauda de luz */}
			{voo > 0
				? [0, 1, 2].map((i) => <Caixa key={i} p={[g[0] - (3.6 + i * 1.2) * voo, g[1] + (i - 1) * 0.75, g[2] - 0.6]} t={[(5.5 - Math.abs(i - 1) * 2) * voo, 0.42, 0.1]} c={i === 1 ? '#fff6c8' : '#ffcf3a'} brilho={0.9} op={0.6} />)
				: null}
			{s > T.caminho ? <Terra s={s} q={q} /> : null}
		</group>
	);
};

const ESP = ['#07081f', '#2b1a4a'];
const AZUL = ['#3f9ff0', '#86c8f5'];
const mundo: Mundo = {
	personagem: Faisca,
	cenario: Cenario,
	ceu: (s) => {
		const u = suave(rampa(s, T.ceu - 0.1, T.ceu + 1.3));
		return [mistura(ESP[0], AZUL[0], u), mistura(ESP[1], AZUL[1], u)];
	},
	trajeto: [
		[0, [0, 0.3, Z]],
		[T.tenta - 0.1, [0, 0.3, Z]],
		...zigue,
		[T.perto, [-1.9, 13.9, Z]],
		[T.bolhas, [-0.3, 15.2, Z + 0.4]],
		[T.repente, [0.5, 22, Z + 0.4]],
		[T.sup + 0.2, [0, 27.6, Z]],
		[T.espaco, [0, 30.4, 0]],
		[T.agora - 0.1, [0, 31, 0]],
		[T.agora + 1.2, [9, 31.6, 0]],
		[T.caminho, [44, 33, 0]],
		[T.levaria, [60, 34, 0]],
		[T.oito - 0.4, [76, 36.5, 0]],
		[T.ceu, [87, 38.5, 0]],
		[T.nuvem + 0.2, [93.2, 35.6, 1.2]],
		[T.desvia + 0.15, [95.7, 31.2, 0]],
		[T.desvia + 0.75, [98.3, 35.2, 0]],
		[T.pousa, [101.5, 33, 0]],
		[T.rosto, [JAN[0] - 0.85, G + 4.0, -3.5]],
		[T.fecha, [JAN[0] - 0.85, G + 4.0, -3.5]],
		[T.fecha + 0.45, [JAN[0] - 0.2, G + 3.7, -1.2]],
		[T.fecha + 0.9, [JAN[0], G + 2.95, -1.4]],
		[T.ai, [JAN[0], G + 2.95, -1.4]],
		[T.ai + 0.6, [JAN[0] - 0.6, G + 3.4, 0.6]],
		[T.fim, [JAN[0] - 0.6, G + 3.4, 0.6]],
	],
	escala: [
		[0, 1.15],
		[T.atomos - 0.5, 1.05],
		[T.atomos + 0.2, 0.28],
		[T.viram, 0.28],
		[T.viram + 0.35, 1.35],
		[T.tenta, 1],
		[T.multidao + 2, 1],
		[T.atravessar + 1, 1.35],
		[T.quando - 0.2, 1.3],
		[T.quando + 0.6, 1.05],
		[T.repente, 1.15],
		[T.agora, 1.6],
		[T.caminho, 1.7],
		[T.ceu, 2],
		[T.nuvem, 1.2],
		[T.desvia, 1],
		[T.pousa, 0.9],
		[T.rosto, 0.52],
		[T.fecha, 0.52],
		[T.fecha + 0.8, 0.85],
		[T.ai, 0.9],
		[T.ai + 0.6, 1.2],
		[T.fim, 1.2],
	],
	humor: [
		[0, 'feliz'],
		[T.problema, 'assustada'],
		[T.quinze, 'enjoada'],
		[T.atomos, 'assustada'],
		[T.viram, 'feliz'],
		[T.bate, 'assustada'],
		[T.muda + 0.4, 'enjoada'],
		[T.bate2, 'assustada'],
		[T.bate3, 'tonta'],
		[T.multidao, 'assustada'],
		[T.atravessar, 'tonta'],
		[T.quando, 'enjoada'],
		[T.piramides, 'assustada'],
		[T.bolhas, 'feliz'],
		[T.repente, 'assustada'],
		[T.espaco, 'aliviada'],
		[T.agora, 'feliz'],
		[T.desvia - 0.2, 'assustada'],
		[T.pousa, 'feliz'],
		[T.reclama + 0.6, 'assustada'],
		[T.fecha + 0.7, 'enjoada'],
		[T.ai, 'feliz'],
	],
	estica: [
		[0, 0],
		[T.tenta, 0],
		[T.tenta + 0.7, 0.3],
		[T.bate, 0.2],
		[T.bate + 0.2, -0.4],
		[T.bate + 0.6, 0],
		[T.repente, 0],
		[T.sup, 0.4],
		[T.sup + 0.8, 0],
		[T.agora, 0],
		[T.agora + 0.4, -0.25],
		[T.ceu, -0.15],
		[T.nuvem, 0],
		[T.fecha, 0],
		[T.fecha + 0.3, -0.4],
		[T.fecha + 0.9, 0],
	],
	camera: [
		[0, [1.0, 0.9, 13], [0, 0.6, 0], 42],
		[T.calor, [-1.2, 1.4, 14], [0.1, 0.9, 0], 42],
		[T.problema, [0.8, 1.4, 15], [0.2, 0.8, 0], 42],
		[T.preso + 0.9, [2, 4, 25], [0, 2.4, 0], 42],
		[T.aqui + 0.2, [-1, 1.4, 16.5], [0.3, 0.5, 0], 42],
		[T.atomos, [1.2, 1, 17.5], [0, 0.4, 0], 42],
		[T.nasce, [-1, 0.8, 14], [0, 0.4, 0], 42],
		[T.tenta + 0.4, [-1, 2.4, 17], [0, 1.6, 0], 42],
		[T.bate, [1.4, 6, 18.5], [0, 5.2, 0], 42],
		[T.bate2, [-1.4, 7, 19], [0, 6, 0], 42],
		[T.anda, [1.2, 9, 19.5], [0, 7.8, 0], 42],
		[T.multidao, [-1.4, 10, 20], [0, 8.6, 0], 42],
		[T.atravessar, [0.5, 11, 25], [0, 9, 0], 42],
		[T.milhares, [2.5, 12, 34], [0, 9.6, 0], 42],
		[T.quando - 0.3, [-2.5, 12.5, 32], [0, 10.2, 0], 42],
		[T.talvez, [1.2, 14.5, 19.5], [-0.1, 11.2, 0], 42],
		[T.perto - 0.2, [-1, 13.6, 18.5], [0, 11.4, 0], 42],
		[T.bolhas + 0.8, [-2.6, -1, 19], [0, 0.2, 0], 42, 'g'],
		[T.repente, [2, 1, 20], [0, 0.4, 0], 42, 'g'],
		[T.sup + 0.5, [1.5, 28.5, 26], [0, 26, 0], 42],
		[T.espaco + 0.6, [-2.5, 32, 32], [0, 27.6, 0], 42],
		[T.agora, [1, 31, 28], [0.8, 28.6, 0], 42],
		[T.agora + 1.3, [-6, 2.5, 27], [2.2, -2, 0], 42, 'g'],
		[T.caminho, [2, 3, 29], [1.6, -2.4, 0], 42, 'g'],
		[T.levaria + 0.3, [-3, 1.5, 28], [1.6, -2.4, 0], 42, 'g'],
		[T.oito, [0, 3, 44], [4.6, -6.5, 0], 42, 'g'],
		[T.ceu, [2, 2, 44], [5.4, -7.5, 0], 42, 'g'],
		[T.nuvem + 0.2, [-2, 1.5, 21], [1.2, -1.6, 0], 42, 'g'],
		[T.desvia + 0.5, [97, 34.5, 22], [98, 31.8, 0], 42],
		[T.rosto, [104.6, 31.4, 15], [JAN[0] - 0.1, G + 3.4, -3], 42],
		[T.reclama, [107.2, 30.8, 9.8], [JAN[0], G + 3.5, -3], 42],
		[T.fecha, [105, 30.8, 10.5], [JAN[0], G + 3.4, -3], 42],
		[T.fecha + 1.1, [107, 30.4, 12], [JAN[0], G + 3.2, -3], 42],
		[T.ai, [104.6, 32, 18], [105.9, G + 3, -2], 42],
		[T.segue - 1, [107.6, 33.5, 24], [105.6, G + 4, -2], 42],
		[T.fim, [103.6, 34.5, 26], [105.4, G + 4, -2], 42],
	],
	pilulas: [
		{texto: 'VOCÊ', de: 0.3, ate: 1.9, ponto: 'voce', cor: '#ff9b33'},
		{texto: 'CENTRO DO SOL', de: T.preso + 0.5, ate: T.aqui, ponto: [0, 3.9, 0.5], cor: '#ff9b33'},
		{texto: '15 MILHÕES °C', de: T.quinze, ate: T.atomos - 0.3, ponto: [1.7, 2.2, 1.4], cor: '#e5262d'},
		{texto: 'FUSÃO', de: T.atomos + 0.2, ate: T.viram + 0.2, ponto: [0, 1.9, 1], cor: '#3558d8'},
		{texto: 'PARTÍCULA', de: T.bate - 0.3, ate: T.bate + 1, ponto: [BATIDAS[0].x, BATIDAS[0].y + 0.8, Z], cor: '#7c2a8c'},
		{texto: 'MULTIDÃO', de: T.multidao + 0.4, ate: T.atravessar, ponto: [0, 12.7, 0.5], cor: '#a3214f'},
		{texto: 'MILHARES DE ANOS', de: T.milhares, ate: T.algumas + 0.3, ponto: [-3.4, 17.3, 2], cor: '#e5262d'},
		{texto: '+100 MIL ANOS', de: T.cem - 0.1, ate: T.quando + 0.2, ponto: [-3.4, 17.3, 2], cor: '#e5262d'},
		{texto: 'BOLHA DE GÁS', de: T.bolhas + 0.5, ate: T.repente, ponto: 'voce', cor: '#ff7a1f'},
		{texto: '300.000 km/s', de: T.trezentos, ate: T.caminho, ponto: 'voce', cor: '#ffcf3a'},
		{texto: 'AVIÃO: ANOS', de: T.levaria - 0.2, ate: T.levaria + 1.3, ponto: [64.5, 30, 0], cor: '#2f6fd6'},
		{texto: '8 min 20 s', de: T.oito, ate: T.ceu + 0.3, ponto: 'voce', cor: '#ffcf3a'},
		{texto: 'CALOR = VOCÊ', de: T.rosto + 0.3, ate: T.reclama, ponto: [JAN[0] - 0.2, G + 5.4, -3], cor: '#e5484d'},
	],
	titulos: [
		{texto: 'VOCÊ É UM\nRAIO DE SOL', de: -1, ate: 4.2},
		{texto: 'PRESO NO SOL', de: T.preso, ate: T.aqui},
		{texto: 'O NÚCLEO', de: T.aqui + 0.2, ate: T.tenta},
		{texto: 'ZONA RADIATIVA', de: T.tenta + 0.3, ate: T.atravessar},
		{texto: 'A TRAVESSIA', de: T.atravessar + 0.2, ate: T.quando},
		{texto: 'ANTES DAS\nPIRÂMIDES?', de: T.quando + 0.2, ate: T.perto},
		{texto: 'ZONA\nCONVECTIVA', de: T.perto + 0.2, ate: T.repente},
		{texto: 'A SUPERFÍCIE', de: T.sup - 0.2, ate: T.espaco},
		{texto: 'O ESPAÇO', de: T.espaco, ate: T.agora},
		{texto: 'VELOCIDADE\nDA LUZ', de: T.agora + 0.1, ate: T.caminho},
		{texto: 'RUMO À TERRA', de: T.caminho + 0.1, ate: T.ceu},
		{texto: 'O CÉU', de: T.ceu + 0.1, ate: T.pousa},
		{texto: 'COMEÇO\nDO VERÃO', de: T.verao - 0.2, ate: T.fecha},
		{texto: 'TUDO ISSO...\nPRA ISSO', de: T.isso, ate: T.ai + 0.2},
	],
	cta: {de: T.segue - 1.2, pergunta: 'Aí tá quanto de calor?\nComenta!'},
};

export const pecaLuz = criarPeca(mundo);

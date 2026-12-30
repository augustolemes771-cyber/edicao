// "Você é a rolha de um espumante" (@lobaoooauauau): mesa de festa, garrafa em corte (gás subindo), o olho na mira
// (x = 11), o olho por dentro (retina) e o jeito certo (garrafa inclinada para o lado de ninguém, pano e balde).
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Caixa, Cil, Esf, Fluxo, Pessoa, Rosto, Toro, Tubo, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	rolha: t('Você é a'), sac: t('e alguém'), gas: t('Atrás de'), arame: t('O arame'), voa: t('Você voa'), rapido: t('Rápido demais'), medicos: t('Médicos'),
	virada: t('A virada'), gelada: t('Garrafa bem'), pano: t('pano por'), incl: t('inclinada'), gira: t('E quem'), quem: t('Quem abre'), manda: t('Manda para'), fim: t.total,
};
const CORTICA = '#d9a35c';
const AMAR = '#ffd23f';
const VIDRO = '#2f9a5a';
const L = 9; // altura do gargalo

const TRAJ: [number, V3][] = [
	[0, [0.6, 9.8, 0]], [0.9, [7.8, 12.6, 0]], [1.7, [0, L, 0]], [T.arame + 0.3, [0, L, 0]], [T.voa, [0.4, L + 0.7, 0]], [T.voa + 1.2, [6, 12.4, 0]],
	[T.rapido + 1.2, [7.4, 13, 0]], [T.medicos + 0.6, [7.4, 13, 0]], [T.virada, [3, 11, 0]], [T.gelada + 0.4, [0, L, 0]], [T.incl, [0, L, 0]],
	[T.incl + 1, [-6.36, 6.36, 0]], [T.quem, [-6.36, 6.36, 0]], [T.fim, [0.6, 9.8, 0]],
];
const inclina = (s: number) => suave(rampa(s, T.incl, T.incl + 1)) * (1 - suave(rampa(s, T.quem, T.fim - 0.4))) * (Math.PI / 4);

const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => (
	<group rotation={[0, 0, inclina(s) - (s > T.voa && s < T.medicos ? 0.9 : 0)]}>
		<Cil p={[0, -0.25, 0]} raio={0.78} alt={1.5} c={CORTICA} lados={18} />
		<Cil p={[0, 0.72, 0]} raio={1.02} topo={0.78} alt={0.55} c="#c98f48" lados={18} />
		<Esf p={[0, 0.98, 0]} raio={0.78} escala={[1, 0.45, 1]} c="#c98f48" />
		<Rosto p={[0, -0.15, 0.8]} e={0.85} humor={humor} q={q} />
	</group>
);

const Olho: React.FC<{p: V3; fecha: number; e?: number}> = ({p, fecha, e = 1}) => (
	<group position={p} scale={e}>
		<Esf p={[2.2, -0.6, -2.6]} raio={5} c="#e8b48c" />
		<Esf p={[2.8, 2.4, -3.2]} raio={4.8} c="#4a2f1d" />
		<Toro p={[1.2, -3.6, 2]} raio={1} tubo={0.2} arco={Math.PI * 0.7} r={[0, 0, Math.PI * 0.15]} c="#8a3a2a" />
		<Esf raio={2.6} c="#f7f3ee" brilho={0.15} />
		<Esf p={[-1.5, 0, 2.05]} raio={1.15} escala={[0.45, 1, 1]} r={[0, -0.95, 0]} c="#3f8fe0" />
		<Esf p={[-1.75, 0, 2.4]} raio={0.55} escala={[0.45, 1, 1]} r={[0, -0.95, 0]} c="#10131c" />
		<Esf p={[0, 2.5 - fecha * 1.5, 0.2]} raio={2.75} escala={[1.02, 0.28 + fecha * 0.55, 1.02]} c="#e8b48c" />
		<Toro p={[0, 3.6, 0.6]} raio={2.1} tubo={0.22} arco={Math.PI * 0.55} r={[0, 0, Math.PI * 0.22]} c="#4a2f1d" />
	</group>
);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const a = inclina(s);
	const balanca = s > T.sac && s < T.arame ? Math.sin(q * 1.3) * 0.07 : 0;
	const corte = s > T.medicos - 0.3 && s < T.virada + 0.3;
	return (
		<group>
			<Caixa p={[2, -0.6, -2]} t={[34, 1, 10]} c="#7a4a2c" />
			<Caixa p={[2, -5, -2]} t={[33, 8, 9.8]} c="#4d2c1a" />
			{/* luzes de festa */}
			{Array.from({length: 70}).map((_, i) => (
				<Esf key={i} raio={0.14 + rnd(i, 1) * 0.16} c={['#ffd23f', '#ff6a8a', '#58c8ff', '#ffffff'][i % 4]} brilho={(Math.floor(q / 9) + i) % 4 ? 1.1 : 0.35} p={[-24 + rnd(i, 2) * 54, 3 + rnd(i, 3) * 24, -10 - rnd(i, 4) * 10]} />
			))}
			{/* a garrafa (vidro transparente, gás subindo) */}
			<group rotation={[0, 0, a + balanca]}>
				<Cil p={[0, 2.7, 0]} raio={2.1} alt={5.2} c={VIDRO} op={0.42} />
				<Cil p={[0, 5.9, 0]} raio={2.1} topo={0.75} alt={1.4} c={VIDRO} op={0.42} />
				<Cil p={[0, 7.4, 0]} raio={0.75} alt={1.8} c={VIDRO} op={0.42} />
				<Cil p={[0, 2.5, 0]} raio={1.95} alt={4.7} c="#f2d36b" op={0.5} brilho={0.35} />
				<Caixa p={[0, 2.8, 2.14]} t={[2.3, 1.7, 0.08]} c="#f4ead2" />
				<Caixa p={[0, 3.2, 2.2]} t={[1.7, 0.18, 0.05]} c="#b8902f" />
				<Fluxo pts={[[0, 0.6, 0], [0.4, 4, 0.2], [0, 6, 0], [0, 8.1, 0]]} n={s > T.sac ? 60 : 24} q={q} vel={s > T.sac ? 0.014 : 0.005} raio={0.12} c="#ffffff" espalha={1.1} />
				{s < T.arame + 0.3 || s > T.gira - 3 ? (
					<group position={[0, L, 0]} visible={s < T.arame + 0.3}>
						{[0, 1, 2].map((i) => <Toro key={i} p={[0, 0.2, 0]} r={[0, (i * Math.PI) / 3, 0]} raio={1.12} tubo={0.05} arco={Math.PI} c="#d8dde6" brilho={0.3} />)}
						<Toro p={[0, -0.7, 0]} r={[Math.PI / 2, 0, 0]} raio={0.84} tubo={0.07} c="#d8dde6" />
					</group>
				) : null}
				{/* pano por cima e a mão que gira */}
				{s > T.pano && s < T.quem + 0.5 ? (
					<group position={[0, L + 0.4 + (1 - suave(rampa(s, T.pano, T.pano + 0.6))) * 4, -0.5]}>
						<Esf p={[0, 0.7, -0.3]} raio={1.5} escala={[1, 0.55, 0.7]} c="#ffffff" />
						<Caixa p={[-1.25, -0.6, -0.3]} r={[0, 0, -0.25]} t={[0.5, 2.2, 0.8]} c="#eef2f7" />
						<Caixa p={[1.25, -0.6, -0.3]} r={[0, 0, 0.25]} t={[0.5, 2.2, 0.8]} c="#eef2f7" />
					</group>
				) : null}
				{s > T.gira ? (
					<group>
						<Toro p={[0, 2, 0]} r={[Math.PI / 2, 0, -s * 3]} raio={2.9} tubo={0.12} arco={Math.PI * 1.5} c={AMAR} brilho={0.9} />
						<Esf p={[2.3, 2, 1]} raio={0.8} escala={[1, 1.3, 0.8]} c="#e8b48c" />
					</group>
				) : null}
			</group>
			{/* balde de gelo */}
			{s > T.gelada && s < T.quem ? (
				<group>
					<Cil p={[0, 1.1, 0]} raio={2.5} topo={3} alt={2.4} c="#c9d4e2" op={0.55} />
					{Array.from({length: 22}).map((_, i) => <Caixa key={i} p={[Math.cos(i * 2.4) * 2.5, 0.6 + rnd(i, 5) * 1.6, Math.sin(i * 2.4) * 2.5]} r={[rnd(i, 6) * 3, rnd(i, 7) * 3, 0]} t={[0.6, 0.6, 0.6]} c="#bfeaff" op={0.8} brilho={0.3} />)}
				</group>
			) : null}
			{/* o pneu de carro, para comparar a pressão */}
			{s > T.gas && s < T.arame + 0.4 ? (
				<group position={[-5.6, 3.2, 0]} scale={suave(rampa(s, T.gas + 1.2, T.gas + 2))}>
					<Toro raio={2} tubo={0.75} c="#2b2f3a" />
					<Toro raio={1.05} tubo={0.25} c="#c9d4e2" />
					{[0, 1, 2, 3, 4].map((i) => <Caixa key={i} r={[0, 0, (i * Math.PI) / 2.5]} p={[0, 0, 0]} t={[0.3, 2.1, 0.2]} c="#c9d4e2" />)}
				</group>
			) : null}
			{/* o olho na mira e quem abre a garrafa */}
			{!corte && s < T.gelada ? (
				<group>
					<Olho p={[11.6, 13.6, -0.4]} fecha={suave(rampa(s, T.voa + 1.1, T.voa + 1.8)) * (1 - suave(rampa(s, T.virada, T.virada + 0.5)))} />
					{s < T.arame + 0.5 || (s > T.virada && s < T.gelada)
						? Array.from({length: 11}).map((_, i) => <Esf key={i} p={[0.8 + i * 0.75, L + 0.7 + i * 0.34, 0]} raio={0.13 + Math.sin(q * 0.4 - i) * 0.04} c="#ff4a4a" brilho={1.2} />)
						: null}
				</group>
			) : null}
			{/* o olho por dentro: a retina soltando */}
			{corte ? (
				<group position={[12.4, 13.2, -0.6]}>
					<Esf raio={3.4} c="#f7f3ee" op={0.28} />
					<Toro raio={2.95} tubo={0.16} arco={Math.PI * 1.3} r={[0, 0, -Math.PI * 0.65]} c="#c9566a" />
					<Tubo pts={[[1.3, 2.4, 0.3], [2.9 - suave(rampa(s, T.medicos + 1.2, T.medicos + 2.4)) * 1.9, 0.4 + Math.sin(q * 0.15) * 0.2, 0.3], [1.3, -2.4, 0.3]]} raio={0.2} c="#ff8a3d" brilho={0.8} />
					<Esf p={[-3, 0, 0]} raio={1} escala={[0.5, 1.2, 1]} c="#9fd8ff" op={0.8} />
				</group>
			) : null}
			{s > T.incl && s < T.fim ? <Pessoa p={[7.5, 0, -1]} e={2} roupa="#e5484d" bracoD={2.5} /> : null}
			{s > T.incl + 0.6 && s < T.fim ? <Pessoa p={[11, 0, -2]} e={1.7} roupa="#3f7fe0" bracoE={2.3} /> : null}
		</group>
	);
};

const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: () => ['#140a2e', '#4a2460'],
	trajeto: TRAJ,
	humor: [[0, 'assustada'], [1.6, 'feliz'], [T.sac, 'tonta'], [T.gas, 'enjoada'], [T.arame, 'assustada'], [T.virada, 'aliviada'], [T.gira, 'tonta'], [T.quem, 'feliz']],
	estica: [[0, 0.3], [1.7, 0], [T.voa, 0], [T.voa + 0.5, 0.2], [T.rapido + 0.5, 0]],
	camera: [
		[0, [-1, 0.5, 17], [1.8, 1, 0], 54, 'g'],
		[T.rolha + 0.6, [1, 1, 13], [0, -0.5, 0], 50, 'g'],
		[T.gas + 1, [-2, 4, 27], [-1.5, 6, 0], 52],
		[T.arame, [0, 10, 14], [0.4, 9.2, 0], 48],
		[T.voa + 1.3, [2, 0, 18], [1.6, -0.3, 0], 54, 'g'],
		[T.medicos + 1, [10, 13.5, 20], [11, 13.6, 0], 50],
		[T.virada + 0.3, [3, 11, 24], [4, 11, 0], 52],
		[T.gelada + 1, [-1, 7, 25], [0, 6.2, 0], 50],
		[T.gira + 0.5, [-3, 6, 28], [-2, 4.6, 0], 52],
		[T.quem, [-1, 6, 30], [0.5, 5, 0], 54],
		[T.fim, [-1, 0.5, 17], [1.8, 1, 0], 54, 'g'],
	],
	pilulas: [
		{texto: 'VOCÊ', de: T.rolha + 0.6, ate: T.gas, ponto: 'voce', cor: CORTICA},
		{texto: '3x UM PNEU DE CARRO', de: T.gas + 1.8, ate: T.arame, ponto: [-4.6, 6, 0], cor: AMAR},
		{texto: '+ DE 50 km/h', de: T.voa + 0.3, ate: T.rapido, ponto: 'voce', cor: '#ff4a4a'},
		{texto: 'RÁPIDO DEMAIS', de: T.rapido + 0.2, ate: T.medicos, ponto: 'voce', cor: '#ff4a4a'},
		{texto: 'RETINA SOLTA', de: T.medicos + 1.6, ate: T.virada, ponto: [12.4, 16.4, 0], cor: '#ff8a3d'},
		{texto: 'BEM GELADA', de: T.gelada + 0.2, ate: T.pano, ponto: [0, 5, 2], cor: '#58c8ff'},
		{texto: 'PANO POR CIMA', de: T.pano + 0.4, ate: T.incl + 0.4, ponto: 'voce', cor: '#ffffff'},
		{texto: 'LONGE DE TODOS', de: T.incl + 1, ate: T.gira, ponto: 'voce', cor: '#3dbd6a'},
		{texto: 'GIRE A GARRAFA', de: T.gira + 0.4, ate: T.quem, ponto: [0, 3, 2], cor: AMAR},
	],
	titulos: [
		{texto: 'UM OLHO NA\nSUA MIRA', de: 0, ate: T.gas},
		{texto: 'A PRESSÃO', de: T.gas, ate: T.arame},
		{texto: 'O DISPARO', de: T.arame, ate: T.virada},
		{texto: 'A VIRADA', de: T.virada, ate: T.quem},
	],
	cta: {de: T.quem + 0.1, pergunta: 'Quem abre o espumante\nna sua casa?'},
};

export const pecaRolha = criarPeca(mundo);

// "Você é um grão de poeira prestes a virar estrela cadente" (@lobaoooauauau): espaço, atmosfera em camadas, quem olha
// lá embaixo (x=0), o asteroide de origem (x=34) e a chuva das Quadrântidas.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Arvore, Casa, Cil, Esf, Fluxo, Pedra, Pessoa, Rosto, Tubo, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	terra: t('E a Terra'), encontram: t('Vocês se'), ar: t('O ar'), brilha: t('e você brilha'), embaixo: t('Lá embaixo'), estrela: t('estrela cadente'),
	virada: t('A virada'), poeira: t('É poeira'), asteroide: t('E a sua'), janeiro: t('Na madrugada'), quad: t('São as'), brasil: t('No Brasil'), qual: t('Qual pedido'), fim: t.total,
};
const GRAO = '#c9a06a';
const FOGO = '#ff8a2a';
const AMAR = '#ffd23f';
const AZUL = '#58a8ff';

const TRAJ: [number, V3][] = [
	[0, [-9, 30, 0]], [T.terra, [-7, 27, 0]], [T.ar, [-3, 17, 0]], [T.brilha + 0.6, [1, 12, 0]], [T.embaixo + 1, [5, 9, 0]], [T.virada, [7, 8, 0]],
	[T.poeira + 0.5, [12, 14, 0]], [T.asteroide + 1.2, [30, 26, 0]], [T.janeiro, [30, 26, 0]], [T.janeiro + 2, [6, 24, 0]], [T.brasil + 1, [1, 18, 0]], [T.qual, [-4, 24, 0]], [T.fim, [-9, 30, 0]],
];

const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	// o primeiro segundo já mostra o que vai acontecer (você em chamas); depois volta ao antes
	const fogo = Math.max(1 - suave(rampa(s, 1.1, 1.6)), suave(rampa(s, T.ar, T.brilha)) * (1 - suave(rampa(s, T.poeira, T.poeira + 0.8))));
	return (
		<group>
			{fogo > 0.05 ? (
				<group>
					<Esf raio={1.35 * fogo + Math.sin(q * 0.6) * 0.08} c={FOGO} brilho={1.2} op={0.4} />
					{[1, 2, 3, 4, 5, 6, 7].map((i) => (
						<Esf key={i} p={[-i * 0.62, i * 0.55 + Math.sin(q * 0.5 + i) * 0.14, -0.3]} raio={fogo * (1.05 - i * 0.12)} c={i < 3 ? AMAR : FOGO} brilho={1.3} op={0.75 - i * 0.08} />
					))}
				</group>
			) : null}
			<Pedra raio={0.95} c={GRAO} />
			<Pedra p={[0.55, 0.45, -0.1]} raio={0.4} c="#b08650" />
			<Pedra p={[-0.6, -0.35, -0.1]} raio={0.45} c="#a87c48" />
			<Rosto p={[0, 0, 0.95]} e={0.9} humor={humor} q={q} />
		</group>
	);
};

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const chuva = s > T.janeiro;
	return (
		<group>
			{Array.from({length: 220}).map((_, i) => (
				<Esf key={i} raio={0.07 + rnd(i, 1) * 0.14} c="#ffffff" brilho={(Math.floor(q / 9) + i) % 5 ? 1.2 : 0.5} p={[-55 + rnd(i, 2) * 130, -2 + rnd(i, 3) * 70, -18 - rnd(i, 4) * 25]} />
			))}
			{/* a Terra: oceano, continentes e as camadas de ar */}
			<Esf p={[0, -66, -10]} raio={65} c="#1f6fc4" />
			{Array.from({length: 30}).map((_, i) => {
				const x = -30 + rnd(i, 5) * 60;
				const z = -8 + rnd(i, 6) * 14;
				const y = -66 + Math.sqrt(Math.max(0, 65 * 65 - x * x - (z + 10) * (z + 10)));
				return <Esf key={i} p={[x, y - 0.5, z]} raio={2 + rnd(i, 7) * 2.5} escala={[1, 0.35, 0.8]} c={i % 3 ? '#3f9d4a' : '#6cc04a'} />;
			})}
			<Esf p={[0, -66, -10]} raio={72} c={AZUL} op={0.14} brilho={0.6} />
			<Esf p={[0, -66, -10]} raio={78} c={AZUL} op={0.08} brilho={0.6} />
			{/* quem olha para o céu */}
			<group position={[0, -1.3, 1]}>
				<Pessoa p={[3.6, 0, 0]} e={1.6} roupa="#e5484d" bracoE={s > T.estrela - 0.4 && s < T.virada + 1 ? 2.7 : 0.2} />
				<Pessoa p={[6, 0, -0.6]} e={1.2} roupa="#3dbd6a" />
				<Casa p={[-4.5, -0.2, -3]} larg={4.4} luz />
				<Arvore p={[-8.5, -0.5, -2]} e={1.3} />
				<Arvore p={[9.5, -0.6, -2]} e={1.5} />
			</group>
			{/* o rastro que a pessoa vê */}
			{s > T.brilha && s < T.poeira + 1 ? <Tubo pts={[[-9, 25, -1], [-2, 15, -1], [5, 9.5, -1]]} raio={0.14} c="#fff1b8" brilho={1.4} op={0.7} /> : null}
			{/* o asteroide de onde a poeira saiu */}
			<group position={[36, 27, -4]} rotation={[0, s * 0.2, s * 0.08]}>
				<Pedra raio={4.6} c="#6d665e" />
				<Pedra p={[3, 1.6, 0.5]} raio={2.4} c="#7b736a" />
				<Pedra p={[-2.8, -1.8, 1]} raio={2} c="#5f5952" />
				{[[1, 1, 4.2], [-1.5, 2, 3.6], [0.5, -2, 3.9]].map(([x, y, z], i) => (
					<Esf key={i} p={[x, y, z]} raio={0.8} escala={[1, 0.8, 0.3]} c="#4a453f" />
				))}
			</group>
			{s > T.asteroide && s < T.janeiro + 1 ? <Fluxo pts={[[33, 27, 0], [22, 24, 0], [10, 14, 0], [2, 11, 0]]} n={30} q={q} vel={0.006} raio={0.2} c={GRAO} espalha={1.4} /> : null}
			{/* a chuva de janeiro */}
			{chuva
				? Array.from({length: 16}).map((_, i) => {
						const u = (rnd(i, 8) + (s - T.janeiro) * (0.35 + rnd(i, 9) * 0.25)) % 1;
						const x = -18 + rnd(i, 10) * 34 + u * 14;
						const y = 42 - rnd(i, 11) * 8 - u * 28;
						return (
							<group key={i} position={[x, y, -6 - rnd(i, 12) * 8]}>
								<Cil p={[-0.9, 1.8, 0]} r={[0, 0, 0.46]} raio={0.03} topo={0.001} alt={4} c="#fff1b8" brilho={1.4} op={0.8} />
								<Esf raio={0.22} c={AMAR} brilho={1.5} />
							</group>
						);
					})
				: null}
		</group>
	);
};

const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: () => ['#050a1f', '#1a2f66'],
	luz: () => 0.85,
	trajeto: TRAJ,
	humor: [[0, 'assustada'], [T.encontram, 'tonta'], [T.brilha, 'assustada'], [T.estrela, 'feliz'], [T.virada, 'aliviada'], [T.asteroide, 'feliz'], [T.janeiro, 'feliz']],
	estica: [[0, 0.1], [T.encontram, 0.2], [T.ar, 0], [T.fim, 0.1]],
	camera: [
		[0, [2, 0, 11], [0.3, 0.7, 0], 48, 'g'],
		[T.terra + 0.8, [3, 6, 18], [1, -2.2, 0], 56, 'g'],
		[T.ar + 0.8, [1, 1, 11], [-0.6, 0.2, 0], 50, 'g'],
		[T.embaixo + 1.2, [1, 3, 25], [3, 4.5, 0], 54],
		[T.virada, [2, 3.5, 23], [3, 4.5, 0], 52],
		[T.poeira + 1, [1, 1, 10], [0, -0.3, 0], 46, 'g'],
		[T.asteroide + 2, [-3, -1, 24], [2.5, -0.5, -2], 52, 'g'],
		[T.janeiro + 2, [2, 1, 30], [0, 1, 0], 58, 'g'],
		[T.brasil + 1.5, [0, -6, 28], [1, -5, 0], 58, 'g'],
		[T.qual + 0.6, [1, 0, 16], [0, 1.4, 0], 50, 'g'],
		[T.fim, [2, 0, 11], [0.3, 0.9, 0], 48, 'g'],
	],
	pilulas: [
		{texto: 'VOCÊ', de: 0.4, ate: T.terra, ponto: 'voce', cor: GRAO},
		{texto: 'CERCA DE 41 km/s', de: T.encontram + 0.8, ate: T.ar, ponto: 'voce', cor: FOGO},
		{texto: 'ESTRELA CADENTE!', de: T.estrela, ate: T.virada, ponto: [3.6, 5.4, 1], cor: AMAR},
		{texto: 'É SÓ POEIRA', de: T.poeira + 0.3, ate: T.asteroide, ponto: 'voce', cor: GRAO},
		{texto: 'ASTEROIDE 2003 EH1', de: T.asteroide + 1.6, ate: T.janeiro, ponto: [36, 31, -4], cor: '#8d857c'},
		{texto: 'PICO: MADRUGADA DE 4/1', de: T.janeiro + 1, ate: T.brasil, ponto: 'voce', cor: AZUL},
		{texto: 'OLHE PARA O NORTE', de: T.brasil + 1, ate: T.qual, ponto: [3.6, 6, 1], cor: AMAR},
	],
	titulos: [
		{texto: 'VOCÊ VAI\nPEGAR FOGO', de: 0, ate: T.ar},
		{texto: 'A ENTRADA', de: T.ar, ate: T.virada},
		{texto: 'A VIRADA', de: T.virada, ate: T.janeiro},
		{texto: 'QUADRÂNTIDAS', de: T.janeiro, ate: T.qual},
	],
	cta: {de: T.qual + 0.1, pergunta: 'Qual pedido\nvocê faria?'},
};

export const pecaMeteoro = criarPeca(mundo);

// "Você é um cachorro no passeio do meio-dia" (@lobaoooauauau): rua em corte (o calor guardado no asfalto) e a sombra no fim.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Arvore, Caixa, Casa, Cil, Esf, Nuvem, Pessoa, Rosto, Toro, Tubo, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	ar: t('O ar'), asfalto: t('Só que o'), pele: t('Nesse calor'), pula: t('Você pula'), coleira: t('E a coleira'), virada: t('A virada'),
	teste: t('Então encoste'), se: t('Se não'), voce: t('Você já'), segue: t('Segue'), fim: t.total,
};
const PELO = '#d98b3a';
const CLARO = '#f3d3a4';
const VERM = '#e5484d';
const AMAR = '#ffd23f';
const VERDE = '#3dbd6a';

const TRAJ: [number, V3][] = [
	[0, [0, 1.05, 1]], [T.ar, [2.5, 1.05, 1]], [T.asfalto, [5, 1.05, 1]], [T.pula, [7, 1.05, 1]], [T.coleira, [7.2, 1.05, 1]], [T.virada, [10, 1.05, 1]],
	[T.teste, [11.5, 1.05, 1]], [T.se, [12.5, 1.05, 1]], [T.voce, [20, 1.05, 1]], [T.fim, [22, 1.05, 1]],
];

const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	const quente = s < T.se + 0.8;
	const vel = s < T.pula ? 0.45 : s < T.virada ? 0.75 : 0.35;
	return (
		<group>
			<Esf p={[0, -0.2, -0.55]} raio={0.75} escala={[0.95, 0.8, 1.15]} c={PELO} />
			<Esf p={[0, -0.3, -0.05]} raio={0.5} escala={[1, 0.9, 0.8]} c={CLARO} />
			{[[-0.45, 0.05, 0], [0.45, 0.05, 1], [-0.45, -1.05, 1], [0.45, -1.05, 0]].map(([x, z, f], i) => {
				const y = Math.max(0, Math.sin(q * vel + f * Math.PI)) * (s < T.voce ? 0.28 : 0.1);
				return (
					<group key={i} position={[x, y, z]}>
						<Cil p={[0, -0.6, 0]} raio={0.17} alt={0.75} c={PELO} />
						<Esf p={[0, -0.93, 0.07]} raio={0.22} escala={[1, 0.65, 1.2]} c={quente ? '#ff6b5a' : CLARO} brilho={quente ? 0.45 : 0} />
					</group>
				);
			})}
			<Tubo pts={[[0, -0.1, -1.3], [0.1, 0.4, -1.65], [Number((Math.sin(q * 0.35) * 0.4).toFixed(2)), 0.95, -1.5]]} raio={0.14} c={PELO} />
			<Esf p={[0, 0.5, 0.28]} raio={0.68} c={PELO} />
			{[-1, 1].map((l) => (
				<Esf key={l} p={[l * 0.7, 0.55 + Math.sin(q * 0.3 + l) * 0.05, 0.25]} r={[0, 0, l * 0.3]} raio={0.3} escala={[0.6, 1.5, 0.5]} c="#9a5a22" />
			))}
			<Rosto p={[0, 0.56, 0.95]} e={0.82} humor={humor} q={q} />
			<Esf p={[0, 0.45, 1.02]} raio={0.1} escala={[1.3, 0.9, 0.8]} c="#2a1c14" />
			{quente && s > T.pele ? <Esf p={[0.08, 0.08, 1.03]} raio={0.11} escala={[0.8, 1.4, 0.4]} c="#ff7d95" /> : null}
			<Toro p={[0, 0, 0.15]} r={[Math.PI / 2 + 0.25, 0, 0]} raio={0.5} tubo={0.09} c={VERM} />
		</group>
	);
};

const Termometro: React.FC<{p: V3; nivel: number; cor: string}> = ({p, nivel, cor}) => (
	<group position={p}>
		<Cil p={[0, 2.4, 0]} raio={0.38} alt={4.2} c="#ffffff" />
		<Cil p={[0, 0.5 + (nivel * 3.6) / 2, 0.25]} raio={0.24} alt={nivel * 3.6 + 0.05} c={cor} brilho={0.6} />
		<Esf p={[0, 0.45, 0.2]} raio={0.65} c={cor} brilho={0.6} />
	</group>
);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const ferve = suave(rampa(s, T.asfalto, T.asfalto + 1.5));
	const x = 0;
	const dono = (() => {
		for (let i = 1; i < TRAJ.length; i++) if (s <= TRAJ[i][0]) return TRAJ[i - 1][1][0] + (TRAJ[i][1][0] - TRAJ[i - 1][1][0]) * rampa(s, TRAJ[i - 1][0], TRAJ[i][0]);
		return TRAJ[TRAJ.length - 1][1][0];
	})() + 3.2;
	const mao = suave(rampa(s, T.teste, T.teste + 1));
	return (
		<group>
			{/* asfalto em corte: camada preta quente, brita e terra */}
			<Caixa p={[x, -0.3, -3]} t={[34, 0.6, 12]} c="#41434c" />
			<Caixa p={[x, -1.5, -3.2]} t={[34, 1.8, 11.6]} c={ferve > 0.5 ? '#9a3b2c' : '#5a4a44'} />
			<Caixa p={[x, -5.4, -3.4]} t={[34, 6, 11.2]} c="#8a5a34" />
			{Array.from({length: 70}).map((_, i) => (
				<Esf key={i} raio={0.18 + rnd(i, 1) * 0.28} c={i % 3 ? '#b7a48a' : '#8d8a86'} p={[-16 + rnd(i, 2) * 32, -3 - rnd(i, 3) * 5, 2.3]} />
			))}
			{Array.from({length: 40}).map((_, i) => (
				<Esf key={i} raio={0.16} c="#ff9a3c" brilho={1.1} op={ferve} p={[-15 + i * 0.8, -1.9 + (((rnd(i, 4) + q * 0.012) % 1) * 1.7), 2.55]} />
			))}
			{Array.from({length: 18}).map((_, i) => (
				<Caixa key={i} p={[-15 + i * 1.9, 0.02, -2.5]} t={[0.9, 0.03, 0.22]} c="#f4e9b0" />
			))}
			{/* fumaça debaixo das patas logo no começo */}
			{s < T.ar
				? Array.from({length: 14}).map((_, i) => {
						const u = (rnd(i, 15) + q * 0.05) % 1;
						return <Esf key={i} raio={0.12 + u * 0.22} c="#ffffff" op={0.6 * (1 - u)} brilho={0.6} p={[s * (2.5 / T.ar) + (rnd(i, 16) - 0.5) * 2.2, 0.1 + u * 0.9, 1.6 + rnd(i, 17)]} />;
					})
				: null}
			{/* ondas de calor subindo */}
			{Array.from({length: 36}).map((_, i) => {
				const y = ((rnd(i, 6) * 2.6 + q * 0.035) % 2.6);
				return <Esf key={i} raio={0.07} c="#ffd08a" op={Math.max(ferve, s < T.ar ? 1 : 0) * (1 - y / 2.6) * 0.9} brilho={0.7} p={[-10 + rnd(i, 7) * 24 + Math.sin(q * 0.12 + i) * 0.15, y, -1.5 - rnd(i, 8) * 3]} />;
			})}
			{/* calçada gramada com sombra */}
			<Caixa p={[24, -0.3, -3]} t={[14, 0.62, 12]} c="#6cc04a" />
			<Caixa p={[24, -4.5, -3.2]} t={[14, 7.8, 11.6]} c="#8a5a34" />
			<Arvore p={[21, 0, -6]} e={2.3} />
			<Arvore p={[27, 0, -6]} e={1.8} />
			{/* rua */}
			{[-12, -6, 2, 9, 16].map((cx, i) => (
				<Casa key={cx} p={[cx, 0, -8]} larg={4.6} alt={3 + (i % 2)} parede={['#f2e3c6', '#bfe0ee', '#f7c7a8', '#d8e8bd', '#f2e3c6'][i]} />
			))}
			<Esf p={[-9, 17, -40]} raio={4 + Math.sin(q * 0.1) * 0.2} c="#ffcf3a" brilho={1.5} />
			<Nuvem p={[16, 16, -45]} e={2} />
			{/* dono de tênis e a guia */}
			<Pessoa p={[dono, 0, -1.4]} e={1.75} roupa="#3f7fe0" bracoE={0.5} />
			<group position={[dono, 0.12, -1.4]}>
				{[-0.31, 0.31].map((dx) => (
					<Caixa key={dx} p={[dx, 0.02, 0.2]} t={[0.55, 0.28, 0.85]} c="#ffffff" />
				))}
			</group>
			{s < T.voce ? <Tubo pts={[[Number((dono - 1.55).toFixed(2)), 2, -1.2], [Number((dono - 2.3).toFixed(2)), 1.1, 0], [Number((dono - 3.2).toFixed(2)), 1.15, 1.2]]} raio={0.06} c={VERM} /> : null}
			{/* termômetros: ar e asfalto */}
			{s > T.ar && s < T.virada ? <Termometro p={[0.8, 0, -2.6]} nivel={0.42} cor="#3fb0ff" /> : null}
			{s > T.asfalto && s < T.virada ? <Termometro p={[3.2, 0, -2.6]} nivel={0.42 + ferve * 0.55} cor={VERM} /> : null}
			{/* a mão do teste: costas da mão no chão */}
			{s > T.teste && s < T.voce - 0.4 ? (
				<group position={[15.2, 0.35 + (1 - mao) * 3.5, 2.2]}>
					<Caixa t={[1.5, 0.55, 1.2]} c="#e8b48c" />
					{[-0.54, -0.18, 0.18, 0.54].map((dx) => (
						<Caixa key={dx} p={[dx, 0, 1]} t={[0.3, 0.42, 0.95]} c="#e8b48c" />
					))}
					<Caixa p={[0.95, 0, 0.15]} r={[0, 0.6, 0]} t={[0.32, 0.42, 0.95]} c="#e8b48c" />
					<Caixa p={[0, 0.3, -1.4]} r={[-0.4, 0, 0]} t={[1.1, 0.7, 1.9]} c="#3f7fe0" />
				</group>
			) : null}
		</group>
	);
};

const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: (s) => (s > T.voce ? ['#5fb8e8', '#e6f6d8'] : ['#f28a3a', '#ffe3a8']),
	trajeto: TRAJ,
	humor: [[0, 'assustada'], [T.ar, 'feliz'], [T.asfalto, 'assustada'], [T.pula, 'enjoada'], [T.coleira, 'tonta'], [T.virada, 'assustada'], [T.se + 1, 'aliviada'], [T.voce, 'feliz']],
	estica: [[0, 0], [0.35, 0.35], [0.7, -0.15], [1.05, 0.3], [1.4, 0], [T.pula, 0], [T.pula + 0.3, 0.45], [T.pula + 0.6, -0.2], [T.pula + 0.9, 0.4], [T.pula + 1.2, 0], [T.fim, 0]],
	camera: [
		[0, [2.2, -0.1, 8], [0, -0.55, 0], 46, 'g'],
		[T.ar, [-2, 1.5, 11], [0.5, 0.5, 0], 48, 'g'],
		[T.asfalto + 1, [1.5, 1.2, 15], [1.6, -0.6, 0], 52, 'g'],
		[T.pele + 1, [-1.5, 0.3, 10], [0.2, -0.8, 0], 48, 'g'],
		[T.pula + 1, [2, 0.8, 9], [0, 0, 0], 48, 'g'],
		[T.virada + 1, [5, 2.5, 14], [1.8, 0.6, -1], 52, 'g'],
		[T.teste + 1.2, [0.5, 3.5, 13], [2.3, -0.2, 0], 50, 'g'],
		[T.se + 0.8, [2, 2.5, 13], [2.2, -0.2, 0], 50, 'g'],
		[T.voce + 0.3, [-2, 2, 12], [0.8, 0.5, 0], 50, 'g'],
		[T.fim, [2.2, -0.1, 8.6], [0, -0.4, 0], 46, 'g'],
	],
	pilulas: [
		{texto: 'VOCÊ', de: 0.4, ate: T.ar, ponto: 'voce', cor: PELO},
		{texto: 'AR: 25 °C', de: T.ar + 0.8, ate: T.asfalto, ponto: [0.8, 5, -2.6], cor: '#3fb0ff'},
		{texto: 'ASFALTO: ATÉ 52 °C', de: T.asfalto + 1.2, ate: T.pele, ponto: [3.2, 5, -2.6], cor: VERM},
		{texto: 'QUEIMA EM 1 MINUTO', de: T.pele + 0.8, ate: T.pula, ponto: 'voce', cor: VERM},
		{texto: 'LAMBER A PATA = ALERTA', de: T.pula + 0.5, ate: T.virada, ponto: 'voce', cor: AMAR},
		{texto: 'TÊNIS PROTEGE', de: T.virada + 1, ate: T.teste, ponto: 'voce', cor: '#3f7fe0'},
		{texto: '7 SEGUNDOS', de: T.teste + 1.2, ate: T.se + 1.5, ponto: [15.2, 2.2, 2.2], cor: AMAR},
		{texto: 'SOMBRA E GRAMA', de: T.se + 2, ate: T.voce, ponto: 'voce', cor: VERDE},
	],
	titulos: [
		{texto: 'VOCÊ É UM\nCACHORRO', de: 0, ate: T.ar},
		{texto: 'PARECE TRANQUILO', de: T.ar, ate: T.asfalto},
		{texto: 'O CHÃO', de: T.asfalto, ate: T.virada},
		{texto: 'A VIRADA', de: T.virada, ate: T.teste},
		{texto: 'FAÇA O TESTE', de: T.teste, ate: T.voce},
	],
	cta: {de: T.voce + 0.2, pergunta: 'Você já testou o chão\nantes do passeio?'},
};

export const pecaPatas = criarPeca(mundo);

// "Você é um balão de festa" (@lobaoooauauau): festa, subida até estourar, queda no mar em corte, robô no fundo e
// tartaruga. Abre com o estouro (futuro) e rebobina até a festa.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Bloco, Caixa, Casa, Cil, Esf, Nuvem, Pedra, Pessoa, Rosto, Toro, Tubo, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	voce: t('Você é um'), sobe: t('Você sobe'), alto: t('Quanto'), gas: t('O gás'), incha: t('Incha', 2), ate: t('Até a'), pop: t.fim('aguentar'), soq: t('Só que'),
	caem: t('Os pedaços'), robos: t('Robôs'), boia: t('Boiando'), tart: t('Para uma'), comida: t('é comida'), cuspir: t('E ela'), fim_: t('Na sua'), fim: t.total,
};
const VERM = '#ff3f56';
const TRAJ: [number, V3][] = [
	[0, [0, 32, 0]], [1.3, [0, 32, 0]], [T.voce, [0, 4.5, 2.5]], [T.sobe, [0, 5, 2.5]], [T.alto + 1, [1, 14, 0]], [T.gas + 1, [0, 22, 0]], [T.pop, [0, 31, 0]], [T.soq + 0.6, [2, 30, 0]],
	[T.caem + 0.4, [8, 20, 0]], [T.robos, [22, -0.2, 0]], [T.robos + 2, [22, -8, 0]], [T.boia + 0.3, [22, -3.5, 0]], [T.comida, [22.6, -3.5, 0]], [T.fim_, [22.6, -3.5, 0]], [T.fim, [0, 4.5, 2.5]],
];
const inteiro = (s: number) => s < T.pop || s > T.fim - 0.35;

const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) =>
	inteiro(s) ? (
		<group>
			<Esf raio={1.15} escala={[1, 1.22, 1]} c={VERM} rug={0.3} brilho={s < 1.3 && Math.floor(q / 3) % 2 ? 0.6 : 0.12} />
			<Esf p={[-0.45, 0.65, 0.95]} raio={0.2} escala={[0.7, 1.4, 0.4]} c="#ffd0d6" brilho={0.6} />
			<Cil p={[0, -1.52, 0]} raio={0.24} topo={0.08} alt={0.3} c={VERM} />
			<Tubo pts={[[0, -1.6, 0], [Math.sin(q * 0.12) * 0.3, -2.4, 0], [-Math.sin(q * 0.12) * 0.3, -3.2, 0], [0, -4, 0]]} raio={0.035} c="#f4f4f4" />
			<Rosto p={[0, -0.1, 1.16]} e={1} humor={humor} q={q} />
		</group>
	) : (
		<group rotation={[0, 0, Math.sin(q * 0.12) * 0.35]}>
			<Esf raio={0.95} escala={[1.15, 0.75, 0.55]} c={VERM} />
			{[0, 1, 2, 3, 4].map((i) => (
				<Tubo key={i} pts={[[-0.7 + i * 0.35, -0.4, 0], [-0.9 + i * 0.45 + Math.sin(q * 0.15 + i) * 0.2, -1.4, 0], [-0.7 + i * 0.35 + Math.sin(q * 0.15 + i + 2) * 0.3, -2.3 - (i % 2) * 0.6, 0]]} raio={0.11} c={VERM} />
			))}
			<Rosto p={[0, 0, 0.58]} e={0.8} humor={humor} q={q} />
		</group>
	);

const Tartaruga: React.FC<{p: V3; q: number; boca: number}> = ({p, q, boca}) => (
	<group position={p}>
		<Esf p={[1.9, 0, -0.4]} raio={2} escala={[1.15, 0.7, 0.9]} c="#4f7d3a" />
		<Esf p={[1.9, -0.35, -0.3]} raio={1.8} escala={[1.15, 0.5, 0.9]} c="#d9c98a" />
		<Esf p={[-0.7, 0.25 + boca * 0.3, 0]} raio={0.85} c="#8fb35c" />
		<Esf p={[-0.8, -0.35 - boca * 0.5, 0]} raio={0.6} escala={[1.1, 0.4, 0.9]} c="#8fb35c" />
		<Esf p={[-1, 0.55 + boca * 0.3, 0.72]} raio={0.16} c="#10131c" />
		{[[0.8, -1.3], [3.2, -1.1]].map(([x, y], i) => (
			<Caixa key={i} p={[x, y, 0.6]} r={[0, 0, -0.5 + Math.sin(q * 0.12 + i * 2) * 0.4]} t={[0.55, 2, 0.2]} c="#6f9a48" />
		))}
	</group>
);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const boom = s < 1.3 ? rampa(s, -0.2, 1.3) : rampa(s, T.pop, T.pop + 1);
	const centro: V3 = s < 1.3 ? [0, 32, 0] : [0, 31, 0];
	const fundo = s > T.caem;
	const chega = suave(rampa(s, T.tart, T.comida + 0.4));
	return (
		<group>
			{/* a festa */}
			<Bloco x={-6} larg={28} fundo={-16} cor="#3f7a45" />
			<Casa p={[-8, 0, -4]} larg={7} alt={5} parede="#f2d9b0" luz />
			<Pessoa p={[-3, 0, 1]} e={1.5} roupa="#ffffff" bracoD={2.6} />
			<Pessoa p={[3.6, 0, 0]} e={1.4} roupa="#e8c24a" bracoE={2.4} />
			<Pessoa p={[5.8, 0, -2]} e={1.5} roupa="#ffffff" />
			{Array.from({length: 26}).map((_, i) => (
				<Esf key={i} raio={0.18} c={['#ffd23f', '#ff6a8a', '#58c8ff', '#ffffff'][i % 4]} brilho={(Math.floor(q / 9) + i) % 3 ? 1.1 : 0.3} p={[-12 + i * 0.75, 7.3 + Math.sin(i * 0.8) * 0.35, -3]} />
			))}
			{/* estrelas e nuvens da subida */}
			{Array.from({length: 120}).map((_, i) => (
				<Esf key={i} raio={0.07 + rnd(i, 1) * 0.1} c="#ffffff" brilho={1} p={[-30 + rnd(i, 2) * 70, 16 + rnd(i, 3) * 34, -14 - rnd(i, 4) * 10]} />
			))}
			{[[-9, 13], [10, 17], [-11, 23], [9, 27], [-7, 34]].map(([x, y], i) => <Nuvem key={i} p={[x + Math.sin(q * 0.01 + i) * 0.8, y, -8]} e={2.2} />)}
			{/* ar ficando fraco: bolinhas do ar rareando com a altura */}
			{Array.from({length: 90}).map((_, i) => {
				const y = 8 + Math.pow(rnd(i, 11), 2.2) * 24;
				return s > T.alto && s < T.pop ? <Esf key={i} raio={0.13} c="#9fd8ff" op={0.65} brilho={0.5} p={[-7 + rnd(i, 12) * 14 + Math.sin(q * 0.07 + i) * 0.3, y, -1 - rnd(i, 13) * 3]} /> : null;
			})}
			{/* o estouro */}
			{boom > 0 && boom < 1
				? Array.from({length: 36}).map((_, i) => {
						const a = i * 2.4;
						const d = 1.2 + suave(boom) * (3 + rnd(i, 14) * 5);
						return <Caixa key={i} p={[centro[0] + Math.cos(a) * d, centro[1] + Math.sin(a) * d, 0.5]} r={[a, a * 2, q * 0.3]} t={[0.55, 0.2, 0.08]} c={i % 3 ? VERM : '#ffd23f'} brilho={0.7} />;
					})
				: null}
			{/* o mar em corte */}
			<group>
				<Caixa p={[26, -8, -6]} t={[36, 16, 0.5]} c="#0c4a74" brilho={0.25} />
				<Caixa p={[26, -0.1, -1]} t={[36, 0.25, 10]} c="#58c8ff" op={0.55} brilho={0.4} />
				{Array.from({length: 24}).map((_, i) => <Esf key={i} p={[9 + i * 1.5, Math.sin(q * 0.1 + i) * 0.15, 1]} raio={0.55} escala={[1.4, 0.35, 1]} c="#8fdcff" op={0.6} />)}
				<Caixa p={[26, -12.5, -2]} t={[36, 1, 10]} c="#c8a96a" />
				<Caixa p={[26, -14.5, -2]} t={[36, 3, 9.9]} c="#8a6f45" />
				{Array.from({length: 30}).map((_, i) => <Pedra key={i} p={[10 + rnd(i, 15) * 30, -12, -4 + rnd(i, 16) * 5]} raio={0.25 + rnd(i, 17) * 0.5} c="#5d6675" />)}
				{fundo ? Array.from({length: 34}).map((_, i) => <Esf key={i} raio={0.08 + rnd(i, 18) * 0.1} c="#bfeaff" op={0.6} p={[14 + rnd(i, 19) * 18, -12 + ((rnd(i, 20) * 11 + q * 0.03) % 11.5), -3 + rnd(i, 21) * 4]} />) : null}
				{/* restos de balão no fundo */}
				{[[17.5, '#3fb0ff'], [20, VERM], [25, '#ffd23f'], [28.5, VERM]].map(([x, c], i) => (
					<group key={i} position={[x as number, -11.7, 0.5]}>
						<Esf raio={0.5} escala={[1.3, 0.35, 0.8]} c={c as string} />
						<Tubo pts={[[0, 0, 0], [0.8, 0.15, 0.4], [1.3, -0.05, 0], [2.1, 0.1, 0.3]]} raio={0.04} c="#f4f4f4" />
					</group>
				))}
				{/* robô de mergulho */}
				{s > T.robos - 0.4 && s < T.boia + 0.6 ? (
					<group position={[17.4 + suave(rampa(s, T.robos, T.robos + 2)) * 1.6, -8.6, 0]}>
						<Caixa t={[2.4, 1.4, 1.4]} c="#ffd23f" />
						<Caixa p={[0, 0.95, 0]} t={[2.6, 0.45, 1.5]} c="#2b2f3a" />
						<Esf p={[1.25, 0, 0.3]} raio={0.45} c="#58c8ff" brilho={0.9} />
						<Cil p={[2.4, -1, 0]} r={[0, 0, 0.9]} raio={1.2} topo={0.1} alt={3.2} c="#fff3b0" op={0.22} brilho={0.8} />
						<Tubo pts={[[0, 1.1, 0], [-1.5, 4, 0], [-0.5, 9, 0]]} raio={0.06} c="#10131c" />
					</group>
				) : null}
				{/* água-vivas de verdade para comparar */}
				{s > T.boia && s < T.fim_ + 1
					? [[17.4, -1.8], [19.2, -6.2], [26.6, -7]].map(([x, y], i) => (
							<group key={i} position={[x, y + Math.sin(q * 0.08 + i * 2) * 0.35, -1]}>
								<Esf raio={0.85} escala={[1, 0.7, 1]} c="#ffb3d9" op={0.55} brilho={0.5} />
								{[0, 1, 2, 3].map((k) => <Tubo key={k} pts={[[-0.45 + k * 0.3, -0.3, 0], [-0.45 + k * 0.3 + Math.sin(q * 0.1 + k) * 0.2, -1.1, 0], [-0.45 + k * 0.3, -1.9, 0]]} raio={0.05} c="#ffb3d9" op={0.6} />)}
							</group>
						))
					: null}
				{s > T.tart - 0.2 && s < T.fim_ + 1.2 ? <Tartaruga p={[31 - chega * 6.2, -3.7, 0]} q={q} boca={s > T.comida - 0.4 ? 0.4 + Math.sin(q * 0.2) * 0.4 : 0} /> : null}
			</group>
		</group>
	);
};

const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: (s) => (s > T.caem + 1.2 && s < T.fim_ + 1 ? ['#1a6fa6', '#052844'] : s > T.alto + 1 && s < T.caem + 1.2 ? ['#05061a', '#1c2a5e'] : ['#171344', '#6a3a6e']),
	trajeto: TRAJ,
	escala: [[0, 1.7], [1.3, 1.7], [T.voce, 1], [T.gas, 1.1], [T.incha, 1.6], [T.pop - 0.1, 2.2], [T.pop + 0.1, 1], [T.fim, 1]],
	humor: [[0, 'assustada'], [T.voce, 'feliz'], [T.alto + 1, 'enjoada'], [T.gas, 'assustada'], [T.soq, 'tonta'], [T.robos, 'enjoada'], [T.tart, 'assustada'], [T.fim_, 'aliviada']],
	estica: [[0, 0], [T.incha, 0], [T.pop, 0]],
	camera: [
		[0, [1, 0, 19], [0, 0, 0], 56, 'g'],
		[1.3, [0, 0, 17], [0, 0, 0], 56, 'g'],
		[T.voce + 0.4, [1, 0.5, 14], [0, 0, 0], 52, 'g'],
		[T.alto + 0.8, [-2, -1, 17], [0, 0.2, 0], 52, 'g'],
		[T.pop - 0.4, [1, 0, 18], [0, 0, 0], 56, 'g'],
		[T.caem + 1, [2, 2, 19], [0, -0.5, 0], 56, 'g'],
		[T.robos + 1.8, [-1, 1, 19], [-1, -0.6, 0], 56, 'g'],
		[T.tart + 0.6, [2, 0.5, 20], [2, -0.5, 0], 52, 'g'],
		[T.cuspir + 1, [1, 0.5, 15], [1, 0, 0], 52, 'g'],
		[T.fim, [1, 0.5, 16], [0, 0, 0], 54, 'g'],
	],
	pilulas: [
		{texto: 'VOCÊ', de: T.voce + 0.2, ate: T.sobe, ponto: 'voce', cor: VERM},
		{texto: 'MENOS AR LÁ FORA', de: T.alto + 1.2, ate: T.gas, ponto: 'voce', cor: '#58c8ff'},
		{texto: 'O GÁS EMPURRA', de: T.gas + 0.3, ate: T.pop - 0.2, ponto: 'voce', cor: '#ffd23f'},
		{texto: 'NÃO SOME', de: T.soq + 0.4, ate: T.robos, ponto: 'voce', cor: VERM},
		{texto: 'RESTOS NO FUNDO', de: T.robos + 1, ate: T.boia, ponto: [22, -10.4, 0], cor: '#ffd23f'},
		{texto: 'PARECE ÁGUA-VIVA', de: T.boia + 0.8, ate: T.tart, ponto: 'voce', cor: '#ffb3d9'},
		{texto: 'NÃO CONSEGUE CUSPIR', de: T.cuspir + 0.2, ate: T.fim_, ponto: 'voce', cor: '#3dbd6a'},
	],
	titulos: [
		{texto: 'O SEU FIM', de: 0, ate: T.voce},
		{texto: 'VOCÊ É UM\nBALÃO DE FESTA', de: T.voce, ate: T.alto},
		{texto: 'INCHANDO', de: T.alto, ate: T.soq},
		{texto: 'A QUEDA', de: T.soq, ate: T.tart},
		{texto: 'O ENGANO', de: T.tart, ate: T.fim_},
	],
	cta: {de: T.fim_, pergunta: 'Na sua festa, balão voa\nou fica amarrado?'},
};

export const peca = criarPeca(mundo);

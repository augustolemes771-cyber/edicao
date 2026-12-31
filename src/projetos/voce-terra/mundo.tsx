// "Você é a Terra no periélio" (@lobaoooauauau): queda na direção do Sol, órbita (exagerada), julho x janeiro,
// neve no norte e o eixo inclinado.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Caixa, Cil, Esf, Pedra, Rosto, Toro, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	agora: t('Agora'), voce: t('Você é a'), todo: t('Todo começo'), em: t('Em2027'), sao: t('São cento'), uns: t('Uns cinco'), corre: t('E você corre'),
	neve: t('Mas lá'), como: t('Como'), nao: t('Não é'), incl: t('É a sua'), metade: t('Uma metade'), outra: t('A outra'), fim_: t('Você achava'), fim: t.total,
};
const TRAJ: [number, V3][] = [
	[0, [22, 3, 0]], [T.agora, [20, 2, 0]], [T.voce + 0.5, [22, 2, 0]], [T.todo + 2, [15, 0, 0]], [T.sao, [14, 0, 0]], [T.corre, [14, 0, 0]], [T.corre + 1, [15.5, 3.5, 0]], [T.neve, [14.5, 0, 0]], [T.fim_, [14.5, 0, 0]], [T.fim, [22, 3, 0]],
];
const inclina = (s: number) => -0.41 * suave(rampa(s, T.incl - 0.2, T.incl + 0.8));

const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => (
	<group rotation={[0, 0, inclina(s)]}>
		<Esf raio={1.5} c="#2f8fe0" rug={0.5} />
		{[
			[-0.9, 0.85, 0.75, 0.55], [0.7, 1.05, 0.55, 0.5], [1.15, -0.15, 0.75, 0.45], [-1.15, -0.45, 0.6, 0.5], [0.45, -1.1, 0.75, 0.55], [-0.3, 1.25, 0.6, 0.4], [-0.2, -0.3, -1.4, 0.7],
		].map(([x, y, z, r], i) => (
			<Pedra key={i} p={[x, y, z]} raio={r} c="#4fb35a" />
		))}
		<Esf p={[0, 1.38, 0]} raio={0.55} escala={[1, 0.45, 1]} c="#ffffff" brilho={0.3} />
		<Esf p={[0, -1.38, 0]} raio={0.5} escala={[1, 0.45, 1]} c="#ffffff" brilho={0.3} />
		{s > T.incl && s < T.fim_ ? <Cil p={[0, 0, -0.2]} raio={0.08} alt={4.8} c="#ffffff" brilho={0.9} /> : null}
		{s > T.incl && s < T.fim_ ? <Toro r={[Math.PI / 2, 0, 0]} raio={1.58} tubo={0.045} c="#ffd23f" brilho={0.8} /> : null}
		<Rosto p={[0, 0, 1.55]} e={1.05} humor={humor} q={q} />
	</group>
);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => (
	<group>
		{Array.from({length: 320}).map((_, i) => (
			<Esf key={i} raio={0.07 + rnd(i, 1) * 0.12} c={i % 7 ? '#ffffff' : '#9fd8ff'} brilho={1} p={[-60 + rnd(i, 2) * 140, -45 + rnd(i, 3) * 90, -18 - rnd(i, 4) * 20]} />
		))}
		{/* o Sol */}
		<group position={[0, 0, -2]}>
			<Esf raio={6} c="#ffb21f" brilho={0.95} />
			<Esf raio={6.7 + Math.sin(q * 0.1) * 0.15} c="#ff8a1f" op={0.28} brilho={0.9} />
			<Esf raio={7.6 + Math.sin(q * 0.07) * 0.25} c="#ff6a1f" op={0.12} brilho={0.9} />
			{Array.from({length: 18}).map((_, i) => {
				const a = (i / 18) * Math.PI * 2 + q * 0.006;
				return <Caixa key={i} p={[Math.cos(a) * 8.6, Math.sin(a) * 8.6, 0]} r={[0, 0, a]} t={[1.2 + (i % 2) * 0.8, 0.28, 0.2]} c="#ffd23f" brilho={1} />;
			})}
		</group>
		{/* órbita (exagerada para dar para ver) */}
		{Array.from({length: 130}).map((_, i) => {
			const a = (i / 130) * Math.PI * 2;
			return <Esf key={i} raio={0.11} c="#8fb8ff" brilho={0.7} p={[-5 + Math.cos(a) * 19.5, Math.sin(a) * 11, -1.5]} />;
		})}
		{/* posição de julho */}
		{s > T.uns - 0.3 && s < T.corre + 0.4 ? (
			<group position={[-24.5, 0, 0]}>
				<Esf raio={1.3} c="#2f8fe0" op={0.6} brilho={0.4} />
				{Array.from({length: 17}).map((_, i) => <Esf key={i} p={[2 + i * 1.05, 0, 0]} raio={0.16} c="#ffffff" brilho={1} />)}
			</group>
		) : null}
		{/* distância agora */}
		{s > T.sao - 0.2 && s < T.corre ? Array.from({length: 9}).map((_, i) => <Esf key={i} p={[6.8 + i * 0.66, 0, 0]} raio={0.17 + Math.sin(q * 0.3 - i) * 0.04} c="#ffd23f" brilho={1.2} />) : null}
		{/* linhas de velocidade */}
		{s < T.voce || (s > T.corre && s < T.neve)
			? Array.from({length: 14}).map((_, i) => {
					const u = (rnd(i, 5) + q * 0.035) % 1;
					return <Caixa key={i} p={[8 + rnd(i, 6) * 26 + u * 8, -5 + rnd(i, 7) * 14 + u * 2, -1.5]} r={[0, 0, 0.28]} t={[2.2, 0.08, 0.08]} c="#bfeaff" op={0.6} brilho={0.9} />;
				})
			: null}
		{/* neve no norte, sol forte no sul */}
		{s > T.neve && s < T.incl
			? Array.from({length: 60}).map((_, i) => <Esf key={i} raio={0.09} c="#ffffff" brilho={1} p={[14.5 - 2.6 + rnd(i, 8) * 5.2 + Math.sin(q * 0.08 + i) * 0.2, 1.1 + ((rnd(i, 9) * 2.1 - q * 0.03 + 210) % 2.1), 0.5 + rnd(i, 10) * 1.6]} />)
			: null}
		{s > T.metade - 0.2 && s < T.fim_
			? [-2.6, -1.6, -0.6].map((y, i) => (
					<group key={i}>
						{[0, 1, 2, 3].map((k) => {
							const u = (k / 4 + q * 0.02) % 1;
							return <Caixa key={k} p={[8 + u * 4.4, y, 0.8]} t={[0.7, 0.14, 0.14]} c="#ffd23f" brilho={1.2} />;
						})}
					</group>
				))
			: null}
	</group>
);

const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: () => ['#05061a', '#171a4a'],
	trajeto: TRAJ,
	escala: [[0, 1], [T.neve, 1], [T.neve + 0.8, 1.1]],
	humor: [[0, 'assustada'], [T.voce, 'feliz'], [T.corre, 'tonta'], [T.neve, 'enjoada'], [T.nao, 'assustada'], [T.incl + 0.8, 'aliviada'], [T.fim_, 'feliz']],
	camera: [
		[0, [40, 5, 14], [8, 1, -4], 56],
		[T.agora, [34, 4, 13], [8, 0.5, -3], 56],
		[T.voce + 0.6, [3, 1, 17], [-2, 0, 0], 54, 'g'],
		[T.todo + 2.4, [-9, 2, 46], [-10, 0, 0], 52, 'g'],
		[T.sao + 1, [-10, 1, 42], [-10, 0, 0], 52, 'g'],
		[T.uns + 1, [-18.5, 3, 76], [-18.5, 0, 0], 56, 'g'],
		[T.corre + 1, [-3, 1, 25], [-2, 0, 0], 54, 'g'],
		[T.neve + 0.8, [0, 1, 14], [-0.3, 0.2, 0], 50, 'g'],
		[T.incl + 0.4, [-1.5, 0.5, 18], [-1.4, -0.2, 0], 52, 'g'],
		[T.outra + 1, [-4, 0, 21], [-3, 0, 0], 52, 'g'],
		[T.fim_ + 0.3, [-2, 2, 24], [-3, 0, 0], 54, 'g'],
		[T.fim, [40, 5, 14], [8, 1, -4], 56],
	],
	pilulas: [
		{texto: 'VOCÊ', de: T.voce + 0.2, ate: T.todo + 0.8, ponto: 'voce', cor: '#2f8fe0'},
		{texto: '2 DE JANEIRO, À NOITE', de: T.em + 0.6, ate: T.sao, ponto: 'voce', cor: '#ff4a4a'},
		{texto: '147 MILHÕES DE km', de: T.sao + 0.6, ate: T.uns, ponto: [9.4, 1, 0], cor: '#ffd23f'},
		{texto: 'EM JULHO', de: T.uns + 1.2, ate: T.corre, ponto: [-24.5, 2.4, 0], cor: '#58c8ff'},
		{texto: 'MAIS RÁPIDO', de: T.corre + 0.5, ate: T.neve, ponto: 'voce', cor: '#ffffff'},
		{texto: 'NEVE NO NORTE', de: T.neve + 0.5, ate: T.nao, ponto: 'voce', cor: '#bfeaff'},
		{texto: 'EIXO INCLINADO', de: T.incl + 0.5, ate: T.metade, ponto: 'voce', cor: '#ffd23f'},
		{texto: 'SUL: VERÃO', de: T.metade + 0.6, ate: T.fim_, ponto: [14.5, -3.6, 1], cor: '#ff8a1f'},
		{texto: 'NORTE: INVERNO', de: T.outra + 0.1, ate: T.fim_, ponto: 'voce', cor: '#58c8ff'},
	],
	titulos: [
		{texto: 'CAINDO\nPARA O SOL', de: 0, ate: T.todo},
		{texto: 'O PONTO MAIS\nPERTO DO ANO', de: T.todo, ate: T.neve},
		{texto: 'MAS ESTÁ\nNEVANDO?', de: T.neve, ate: T.nao},
		{texto: 'O SEGREDO', de: T.nao, ate: T.fim_},
	],
	cta: {de: T.fim_, pergunta: 'Você achava que verão\nera estar perto do Sol?'},
};

export const peca = criarPeca(mundo);

// "Você é um gole de espumante" (@lobaoooauauau): o fígado esperando, estômago, intestino, sangue, enzimas e a fila.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Caixa, Cil, Esf, Fluxo, Pedra, Rosto, Toro, Tubo, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	ele: t('E ele'), voce: t('Você é um'), estomago: t('Você passa'), intestino: t('No intestino'), figado: t('E cai'), la: t('Lá uma'), acet: t('em acetaldeído'), toxico: t('Agora você'),
	outra: t('Outra enzima'), vira: t('Você vira'), depois: t('Depois'), fila: t('Mas tem'), ritmo: t('O fígado'), media: t('Em média'), quantos: t('Quantos'), fim: t.total,
};
const FIG = -34;
const TRAJ: [number, V3][] = [
	[0, [-1.5, FIG + 1, 0]], [T.ele + 0.6, [-0.8, FIG + 0.8, 0]], [T.voce - 0.5, [0, 0.8, 0]], [T.estomago, [0, 0.4, 0]], [T.estomago + 0.9, [0, -10, 0]], [T.intestino, [0, -10.5, 0]], [T.intestino + 0.8, [2.2, -18, 0]], [T.intestino + 1.5, [-2, -20, 0]], [T.figado, [0, -24, 0]], [T.figado + 1, [-1.5, FIG, 0]], [T.la + 0.6, [0, FIG, 0]], [T.fila, [0, FIG, 0]], [T.fila + 0.9, [1.5, FIG - 6, 0]], [T.fim, [1.5, FIG - 6, 0]],
];
const cor = (s: number) => (s < T.acet ? '#ffcf4a' : s < T.vira ? '#8fdc3a' : s < T.depois + 0.4 ? '#58b8ff' : '#bfeaff');

const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => (
	<group>
		<Esf p={[0, -0.15, 0]} raio={0.95} c={cor(s)} rug={0.2} brilho={0.18} />
		<Cil p={[0, 0.85, 0]} raio={0.68} topo={0.02} alt={0.95} c={cor(s)} rug={0.2} brilho={0.18} />
		<Rosto p={[0, -0.1, 0.92]} e={0.95} humor={humor} q={q} />
	</group>
);

const Tesoura: React.FC<{p: V3; q: number; c: string; vira?: boolean}> = ({p, q, c, vira = false}) => {
	const a = 0.25 + Math.abs(Math.sin(q * 0.25)) * 0.45;
	return (
		<group position={p} scale={[vira ? -1 : 1, 1, 1]}>
			{[-1, 1].map((l) => (
				<group key={l} rotation={[0, 0, l * a]}>
					<Caixa p={[0.9, l * 0.12, 0]} t={[1.9, 0.26, 0.2]} c="#e9eef5" metal={0.5} />
					<Toro p={[-0.55, l * 0.12, 0]} raio={0.38} tubo={0.13} c={c} />
				</group>
			))}
			<Esf raio={0.18} c="#1d1d1d" />
		</group>
	);
};

const Figado: React.FC<{q: number}> = ({q}) => (
	<group position={[0, FIG, -4]} scale={1 + Math.sin(q * 0.09) * 0.015}>
		<Esf p={[-1.4, 0.4, 0]} raio={4.6} escala={[1.15, 0.85, 0.45]} c="#8f2f28" />
		<Esf p={[3, -0.4, 0]} raio={3} escala={[1.2, 0.75, 0.45]} c="#a33a30" />
		<Esf p={[-2.6, -1.8, 0.4]} raio={2.4} escala={[1, 0.7, 0.5]} c="#7d2721" />
		{Array.from({length: 40}).map((_, i) => <Esf key={i} raio={0.16} c="#c9584a" p={[-5 + rnd(i, 1) * 10, -2.4 + rnd(i, 2) * 5, 1.9]} />)}
	</group>
);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => (
	<group>
		{Array.from({length: 150}).map((_, i) => (
			<Esf key={i} raio={0.25 + rnd(i, 1) * 0.5} c={i % 3 ? '#6d2238' : '#8c3048'} p={[-24 + rnd(i, 2) * 48, 14 - rnd(i, 3) * 66, -12 - rnd(i, 4) * 10]} />
		))}
		{/* taça da virada */}
		<group position={[0, 0, 0]}>
			<Cil p={[0, 0.4, -0.2]} raio={1.5} topo={2.5} alt={4} aberto c="#dff3ff" op={0.22} />
			<Toro p={[0, 2.4, -0.2]} r={[Math.PI / 2, 0, 0]} raio={2.5} tubo={0.09} c="#ffffff" brilho={0.5} />
			<Cil p={[0, -1.6, -0.2]} raio={1.5} alt={0.15} c="#dff3ff" op={0.6} />
			<Cil p={[0, -3.4, -0.2]} raio={0.18} alt={3.6} c="#dff3ff" op={0.7} />
			<Cil p={[0, -5.2, -0.2]} raio={1.6} alt={0.2} c="#dff3ff" op={0.7} />
			<Cil p={[0, -0.5, -0.4]} raio={1.6} topo={2.05} alt={2} c="#ffcf4a" op={0.35} />
			{s < T.estomago + 1 ? <Fluxo pts={[[-0.9, -1.4, 0.2], [-1.2, 0.4, 0.4], [-0.8, 2.2, 0.2]]} n={8} q={q} vel={0.014} raio={0.13} c="#ffffff" /> : null}
			{s < T.estomago + 1 ? <Fluxo pts={[[1.1, -1.4, 0.2], [0.9, 0.2, 0.4], [1.4, 2.2, 0.2]]} n={7} q={q} vel={0.011} raio={0.1} c="#ffffff" /> : null}
		</group>
		{/* estômago */}
		<group position={[0, -10, -2]}>
			<Esf raio={2.9} escala={[1.15, 0.95, 0.35]} c="#e06a7e" />
			<Esf p={[-1.6, -1.1, 0]} raio={1.8} escala={[1, 0.8, 0.4]} c="#d85b70" />
			<Esf p={[0, -0.3, 0.9]} raio={2} escala={[1.15, 0.7, 0.1]} c="#a8344f" />
			<Tubo pts={[[0, 8, 0], [0.4, 5, 0], [0.2, 2.4, 0]]} raio={0.55} c="#e06a7e" />
		</group>
		{/* intestino */}
		<Tubo pts={[[-0.6, -12, -1.4], [3, -15, -1.4], [3.4, -17.4, -1.4], [-3.4, -18.4, -1.4], [-3.4, -20.6, -1.4], [3.2, -21.4, -1.4], [1, -23.6, -1.4]]} raio={0.95} c="#f08a96" />
		{/* sangue */}
		<Tubo pts={[[0.8, -23.6, -1.4], [-0.4, -26, -1.8], [-1.4, -29, -2.4], [-1.6, -32, -2.4]]} raio={0.9} c="#d2262f" op={0.75} />
		<Fluxo pts={[[0.8, -23.6, -0.6], [-0.4, -26, -0.9], [-1.4, -29, -1.4], [-1.6, -32, -1.4]]} n={18} q={q} vel={0.012} raio={0.2} c="#ff5a5a" brilho={0.4} espalha={0.5} />
		<Figado q={q} />
		{/* enzimas */}
		{s < T.voce - 0.5 || (s > T.la - 0.2 && s < T.outra) ? <Tesoura p={[2.4 - (s < T.voce ? rampa(s, 0, T.voce - 0.6) * 0.8 : rampa(s, T.la, T.acet) * 1.1), FIG + 0.4, 0.4]} q={q} c="#7b4fe0" vira /> : null}
		{s > T.outra - 0.2 && s < T.fila ? <Tesoura p={[-3.4 + rampa(s, T.outra, T.vira) * 1.5, FIG, 0.4]} q={q} c="#2fa84f" /> : null}
		{/* acetaldeído: alerta */}
		{s > T.toxico && s < T.vira
			? Array.from({length: 10}).map((_, i) => {
					const a = (i / 10) * Math.PI * 2 + q * 0.04;
					return <Pedra key={i} raio={0.17} c="#c6ff4a" brilho={1} p={[Math.cos(a) * 1.9, FIG + Math.sin(a) * 1.9, 0]} r={[q * 0.1, i, 0]} />;
				})
			: null}
		{/* água e gás carbônico */}
		{s > T.depois && s < T.fila + 0.6
			? Array.from({length: 14}).map((_, i) => {
					const u = ((s - T.depois) * 0.5 + rnd(i, 5)) % 1;
					return <Esf key={i} raio={i % 2 ? 0.2 : 0.14} c={i % 2 ? '#7fd0ff' : '#e9eef5'} brilho={0.6} p={[(rnd(i, 6) - 0.5) * 5, FIG + (i % 2 ? -u * 4 : u * 4.5), 0.5]} />;
				})
			: null}
		{/* fila de goles e relógio */}
		{s > T.fila - 0.3
			? Array.from({length: 9}).map((_, i) => (
					<group key={i} position={[-0.6 - i * 0.15 + Math.sin(i * 1.7) * 1.2, FIG - 9.2 - i * 1.6, -0.4 + Math.sin(q * 0.15 + i) * 0.1]} scale={0.6}>
						<Esf raio={0.95} c="#ffcf4a" brilho={0.25} />
						<Cil p={[0, 1, 0]} raio={0.68} topo={0.02} alt={0.95} c="#ffcf4a" brilho={0.25} />
						{[-0.3, 0.3].map((x) => <Esf key={x} p={[x, 0.1, 0.92]} raio={0.13} c="#1b2233" />)}
					</group>
				))
			: null}
		{s > T.media - 0.2 && s < T.quantos ? (
			<group position={[-2.6, FIG - 4.2, 0]}>
				<Esf raio={1.35} escala={[1, 1, 0.15]} c="#ffffff" brilho={0.3} />
				<Toro raio={1.35} tubo={0.13} c="#1d1d1d" />
				<group rotation={[0, 0, -(s - T.media) * 2.6]}><Caixa p={[0, 0.5, 0.25]} t={[0.14, 1, 0.05]} c="#e5484d" /></group>
			</group>
		) : null}
	</group>
);

const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: () => ['#3a0f22', '#1c0813'],
	trajeto: TRAJ,
	humor: [[0, 'assustada'], [T.voce, 'feliz'], [T.estomago, 'tonta'], [T.figado, 'assustada'], [T.toxico, 'enjoada'], [T.vira, 'aliviada'], [T.fila, 'assustada']],
	camera: [
		[0, [2, FIG + 1.5, 14], [0, FIG + 0.4, 0], 54],
		[T.ele + 0.5, [-1, FIG + 1, 13], [0, FIG + 0.5, 0], 52],
		[T.voce, [1.5, 2, 15], [0, 0, 0], 52],
		[T.estomago, [-1.5, 1.5, 13], [0, 0.2, 0], 50],
		[T.estomago + 1.2, [1, 1, 15], [0, 0.4, 0], 54, 'g'],
		[T.intestino + 1.4, [0.5, 1, 16], [0.6, -0.2, 0], 54, 'g'],
		[T.figado + 1.2, [1, 2, 17], [0.4, 0.6, 0], 54, 'g'],
		[T.toxico + 0.4, [-1, 1, 13], [0, 0.3, 0], 52, 'g'],
		[T.vira + 0.4, [1.5, 1, 15], [-0.3, 0.2, 0], 52, 'g'],
		[T.fila, [0, 1, 17], [0, -0.4, 0], 54, 'g'],
		[T.media, [-1, -1, 21], [-1, -2.4, 0], 56, 'g'],
		[T.fim, [1.5, -1, 24], [-1, -3.4, 0], 56, 'g'],
	],
	pilulas: [
		{texto: 'O FÍGADO', de: 0.2, ate: T.voce - 0.6, ponto: [-2, FIG + 3.6, 0], cor: '#ff8a5a'},
		{texto: 'VOCÊ', de: T.voce + 0.2, ate: T.estomago, ponto: 'voce', cor: '#ffd23f'},
		{texto: 'ESTÔMAGO', de: T.estomago + 0.7, ate: T.intestino + 0.2, ponto: [0, -7.4, 0], cor: '#ff8fa0'},
		{texto: 'SANGUE', de: T.intestino + 1, ate: T.figado + 0.5, ponto: 'voce', cor: '#ff4a4a'},
		{texto: 'ENZIMA', de: T.la + 0.3, ate: T.toxico, ponto: [2.6, FIG + 1.4, 0], cor: '#7b4fe0'},
		{texto: 'ACETALDEÍDO', de: T.toxico + 0.1, ate: T.outra, ponto: 'voce', cor: '#8fdc3a'},
		{texto: 'ACETATO', de: T.vira + 0.3, ate: T.depois, ponto: 'voce', cor: '#58b8ff'},
		{texto: 'ÁGUA + GÁS CARBÔNICO', de: T.depois + 0.3, ate: T.fila, ponto: 'voce', cor: '#bfeaff'},
		{texto: 'NA FILA', de: T.ritmo + 0.2, ate: T.media, ponto: [1.4, FIG - 8, 0], cor: '#ffd23f'},
		{texto: 'EM MÉDIA 1 DOSE/HORA', de: T.media + 0.3, ate: T.quantos, ponto: [-2.6, FIG - 2.4, 0], cor: '#ffd23f'},
	],
	titulos: [
		{texto: 'ELE ESTÁ\nTE ESPERANDO', de: 0, ate: T.voce},
		{texto: 'A VIAGEM\nDO BRINDE', de: T.voce, ate: T.figado},
		{texto: 'DESMONTADO', de: T.figado, ate: T.fila},
		{texto: 'TEM FILA', de: T.fila, ate: T.quantos},
	],
	cta: {de: T.quantos, pergunta: 'Como está a sua cabeça\nneste 1º de janeiro?'},
};

export const peca = criarPeca(mundo);

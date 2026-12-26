// "Você é uma gota de suor" (@lobaoooauauau): pele em corte (glândula embaixo, rua quente em cima) e o cérebro ao lado.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Arvore, Caixa, Cil, Esf, Fluxo, Nuvem, Pedra, Pessoa, Rosto, Toro, Tubo, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	fora: t('Lá fora'), dentro: t('Dentro do'), cerebro: t('No cérebro'), ordem: t('E dá a ordem'), sobe: t('Você sobe'), sair: t('Mas sair'), evaporar: t('Você precisa'), vapor: t('Quando vira'),
	quente: t('Se o ar'), umido: t('Só que hoje'), fica: t('Você não consegue'), enxuga: t('Alguém enxuga'), insol: t('Numa insolação'), confusa: t('A pessoa'), virada: t('Aqui vem'),
	enquanto: t('Enquanto o'), antes: t('E antes'), graus: t('Quantos graus'), fim: t.total,
};
const AGUA = '#4cc3f5';
const AMAR = '#ffd23f';
const VERM = '#e5484d';
const CANO: V3[] = [[0, -8, 1], [1.4, -6.8, 1], [-1, -5.6, 1], [0.8, -4, 1], [0, -2, 1], [0, 0.8, 1]];

const TRAJ: [number, V3][] = [
	[0, [0, -8, 2]], [T.sobe, [0, -8, 2]], [T.sobe + 0.7, [0.8, -4, 2]], [T.sobe + 1.6, [0, -2, 2]], [T.sair, [0, 1.2, 2]], [T.vapor, [0, 1.2, 2]], [T.vapor + 2.2, [0, 5.5, 2]], [T.quente + 2.5, [0, 6.5, 2]],
	[T.umido + 1, [0, 1.2, 2]], [T.enxuga, [0.3, 1.2, 2]], [T.insol, [6, 1.4, 3]], [T.virada, [8, 1.4, 3]], [T.enquanto + 2.5, [13, 1.4, 3]], [T.antes + 1.5, [20, 1.4, 3]], [T.fim, [20, 1.4, 3]],
];

const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	const vapor = suave(rampa(s, T.vapor, T.vapor + 1)) * (1 - suave(rampa(s, T.umido, T.umido + 1)));
	return (
		<group>
			<Esf raio={0.85} c={vapor > 0.5 ? '#dff4ff' : AGUA} rug={0.2} op={vapor > 0.5 ? 0.75 : 1} brilho={0.15} />
			<Cil p={[0, 0.95, 0]} raio={0.55} topo={0.02} alt={0.8} c={vapor > 0.5 ? '#dff4ff' : AGUA} />
			<Rosto p={[0, -0.02, 0.9]} e={0.95} humor={humor} q={q} />
			{vapor > 0.3 ? [0, 1, 2, 3, 4].map((i) => <Esf key={i} raio={0.28} c="#ffffff" op={0.5} p={[Math.sin(i * 2 + q * 0.1) * 1.3, -0.9 - i * 0.45, 0]} />) : null}
		</group>
	);
};

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const calor = suave(rampa(s, T.insol, T.insol + 3));
	const esfria = suave(rampa(s, T.enquanto + 1, T.enquanto + 4));
	const temp = 0.25 + suave(rampa(s, T.dentro, T.cerebro + 1)) * 0.25 + calor * 0.45 - esfria * 0.35;
	return (
		<group>
			{/* pele em corte */}
			<Caixa p={[8, -0.3, -4]} t={[60, 0.6, 10]} c="#e8b48c" />
			<Caixa p={[8, -2.4, -4.4]} t={[60, 3.6, 9]} c="#f29a8a" />
			<Caixa p={[8, -8.4, -4.8]} t={[60, 8.4, 8]} c="#f7cf7a" />
			{Array.from({length: 60}).map((_, i) => (
				<Esf key={i} raio={0.35 + rnd(i, 1) * 0.5} c="#ffdf96" p={[-18 + rnd(i, 2) * 52, -10.5 + rnd(i, 3) * 5.6, -0.6]} />
			))}
			{[-9, -5, 4.5, 8.5].map((x) => (
				<Tubo key={x} pts={[[x, 1.8, -0.3], [x - 0.3, -1, -0.3], [x, -4, -0.3]]} raio={0.12} c="#5a3a28" />
			))}
			<Tubo pts={[[-18, -4.6, -0.2], [-6, -4, -0.2], [6, -4.8, -0.2], [30, -4.2, -0.2]]} raio={0.4} c="#d6424a" />
			{/* glândula: novelo e canal */}
			<Tubo pts={CANO} raio={0.75} c="#ffe0d2" op={0.4} />
			<Toro p={[0, -8, 1]} r={[0.4, 0, 0]} raio={1.7} tubo={0.35} c="#ff8f9a" />
			<Toro p={[0.3, -8.4, 0.6]} r={[-0.3, 0.3, 0]} raio={1.3} tubo={0.3} c="#ff7885" />
			<Fluxo pts={CANO} n={18} q={q} vel={s > T.ordem ? 0.012 : 0.002} raio={0.16} c={AGUA} />
			<Toro p={[0, 0.02, 1]} r={[Math.PI / 2, 0, 0]} raio={1.2} tubo={0.2} c="#c97f60" />
			{/* cérebro com termostato */}
			<group position={[-14, -6, 1]}>
				{Array.from({length: 26}).map((_, i) => (
					<Esf key={i} raio={1 + rnd(i, 5) * 0.5} c={i % 2 ? '#ff9fb4' : '#f6869f'} p={[Math.cos(i * 2.4) * (0.6 + rnd(i, 6) * 2), Math.sin(i * 2.4) * (0.4 + rnd(i, 7) * 1.4), -rnd(i, 8)]} />
				))}
				<Cil p={[0, 0, 1.9]} raio={0.3} alt={2.8} c="#ffffff" />
				<Cil p={[0, -1.4 + temp * 1.4, 2]} raio={0.22} alt={temp * 2.8 + 0.05} c={VERM} brilho={0.7} />
				<Esf p={[0, -1.6, 2]} raio={0.5} c={VERM} brilho={0.7} />
				{s > T.ordem ? <Fluxo pts={[[2, 0, 1], [7, 1.5, 1], [12, -1, 0.5], [13.5, -2, 0]]} n={10} q={q} vel={0.015} raio={0.22} c={AMAR} brilho={1.2} /> : null}
			</group>
			{/* sol forte e asfalto */}
			<Esf p={[-10, 22, -45]} raio={4.6 + Math.sin(q * 0.1) * 0.2} c="#ffcf3a" brilho={1.4} />
			<Caixa p={[6, 0.05, -7]} t={[60, 0.08, 4]} c="#4d4f58" />
			{Array.from({length: 26}).map((_, i) => (
				<Esf key={i} raio={0.1} c="#ffb066" op={0.6} p={[-14 + i * 1.6, 0.4 + (((rnd(i, 9) * 4 + q * 0.04) % 4) + 4) % 4, -5]} />
			))}
			{/* ar úmido: cheio de gotinhas */}
			{s > T.umido && s < T.enxuga + 2
				? Array.from({length: 110}).map((_, i) => (
						<Esf key={i} raio={0.1 + rnd(i, 11) * 0.14} c={AGUA} op={0.75} p={[-7 + rnd(i, 12) * 14, 1 + rnd(i, 13) * 9 + Math.sin(q * 0.05 + i) * 0.3, -2 - rnd(i, 14) * 3]} />
					))
				: null}
			{/* quem enxuga a testa e a insolação */}
			<Pessoa p={[5.5, 0, -2.4]} e={1.8} roupa="#ff7a2a" bracoD={s > T.enxuga && s < T.insol ? 2.5 : 0.2} r={[0, 0, s > T.confusa && s < T.enquanto ? Math.sin(q * 0.12) * 0.18 : 0]} />
			<group position={[10, 0, -1.5]}>
				<Cil p={[0, 3.2, 0]} raio={0.45} alt={5.6} c="#ffffff" />
				<Cil p={[0, 0.5 + (temp * 5) / 2, 0.3]} raio={0.3} alt={temp * 5 + 0.05} c={VERM} brilho={0.6} />
				<Esf p={[0, 0.4, 0.2]} raio={0.85} c={VERM} brilho={0.6} />
			</group>
			{/* socorro: ambulância 192 */}
			{s > T.virada ? (
				<group position={[16.5 + (1 - suave(rampa(s, T.virada, T.virada + 1.6))) * 14, 1.4, -2]}>
					<Caixa t={[4, 2.2, 2]} c="#ffffff" />
					<Caixa p={[-2.5, -0.35, 0]} t={[1.2, 1.5, 2]} c="#ffffff" />
					<Caixa p={[0.2, 0, 1.05]} t={[0.4, 1.3, 0.1]} c={VERM} />
					<Caixa p={[0.2, 0, 1.05]} t={[1.3, 0.4, 0.1]} c={VERM} />
					<Esf p={[0, 1.35, 0]} raio={0.3} c={Math.floor(q / 6) % 2 ? VERM : '#3fb0ff'} brilho={1.3} />
					{[-1.8, 1.2].map((x) => (
						<Cil key={x} p={[x, -1.1, 1]} r={[Math.PI / 2, 0, 0]} raio={0.55} alt={0.3} c="#1d1d1d" />
					))}
				</group>
			) : null}
			{/* sombra e água */}
			<Arvore p={[21.5, 0, -3]} e={2} />
			<Arvore p={[24.5, 0, -4]} e={1.6} />
			<Pessoa p={[18.6, 0, -0.6]} e={1.2} roupa="#3dbd6a" bracoD={2} />
			<group position={[22.6, 0, 1]}>
				<Cil p={[0, 1.1, 0]} raio={0.6} alt={2.2} c="#bfe6ff" op={0.5} />
				<Cil p={[0, 0.85, 0]} raio={0.52} alt={1.6} c={AGUA} />
				<Cil p={[0, 2.4, 0]} raio={0.28} alt={0.4} c="#2f6fd0" />
			</group>
			<Nuvem p={[14, 18, -50]} e={2} />
			<Pedra p={[-22, 1, -8]} raio={1.4} c="#b9a58a" />
		</group>
	);
};

const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: (s) => (s > T.umido && s < T.enxuga ? ['#7d9ab5', '#d7dde0'] : ['#f28a3a', '#ffe3a8']),
	trajeto: TRAJ,
	humor: [[0, 'feliz'], [T.fora, 'assustada'], [T.ordem, 'feliz'], [T.sair, 'enjoada'], [T.vapor, 'aliviada'], [T.umido, 'assustada'], [T.fica, 'enjoada'], [T.insol, 'tonta'], [T.virada, 'assustada'], [T.enquanto, 'aliviada'], [T.antes, 'feliz']],
	camera: [
		[0, [1, 1, 10], [0, 0, 0], 46, 'g'],
		[T.fora + 1.2, [2, -1, 25], [1, -3, 0], 52],
		[T.dentro + 1, [0, -5, 16], [-1, -7, 0], 50],
		[T.cerebro + 1.2, [-13, -4.5, 16], [-14, -6, 0], 46],
		[T.ordem + 1.5, [-7, -4, 24], [-7, -6, 0], 52],
		[T.sobe + 0.6, [1.5, 0.5, 11], [0, 0, 0], 48, 'g'],
		[T.sair + 1, [-2, 3, 10], [0, -0.3, 0], 46, 'g'],
		[T.evaporar + 1, [1, 2, 9], [0, 0, 0], 46, 'g'],
		[T.vapor + 2, [2, -1, 13], [0, -0.5, 0], 50, 'g'],
		[T.quente + 2, [-4, 0, 15], [0, -1.5, 0], 52, 'g'],
		[T.umido + 1.5, [0, 4, 14], [0, 1.2, 0], 52, 'g'],
		[T.fica + 2, [-3, 2, 10], [0, 0.2, 0], 46, 'g'],
		[T.enxuga + 1.2, [1, 4, 16], [3, 1.6, -1], 52],
		[T.insol + 1.6, [8, 5, 17], [8, 2.6, -1], 52],
		[T.confusa + 1.5, [3, 4, 14], [6, 2.4, -1], 50],
		[T.virada + 1.6, [0, 4, 16], [4, 1.4, -2], 54, 'g'],
		[T.enquanto + 3, [3, 5, 17], [4, 1.2, -2], 54, 'g'],
		[T.antes + 2, [1.5, 3, 14], [1.4, 1.6, -1], 52, 'g'],
		[T.graus + 0.6, [-2, 3, 12], [0, 0.6, 0], 48, 'g'],
		[T.fim, [1, 1, 10], [0, 0, 0], 46, 'g'],
	],
	pilulas: [
		{texto: 'VOCÊ', de: 0.4, ate: T.fora, ponto: 'voce', cor: AGUA},
		{texto: 'CALOR EXTREMO', de: T.fora + 1, ate: T.dentro, ponto: [2, 0.5, 2], cor: VERM},
		{texto: 'TERMOSTATO DO CÉREBRO', de: T.cerebro + 1, ate: T.sobe, ponto: [-14, -3, 3], cor: AMAR},
		{texto: 'PORO', de: T.sair - 0.6, ate: T.sair + 1.4, ponto: [1.2, 0.2, 2], cor: '#c97f60'},
		{texto: 'EVAPORAR = ESFRIAR', de: T.vapor + 0.8, ate: T.quente, ponto: 'voce', cor: '#8fd0f5'},
		{texto: 'AR ÚMIDO', de: T.umido + 0.8, ate: T.fica, ponto: 'voce', cor: AGUA},
		{texto: 'NÃO EVAPORA', de: T.fica + 0.6, ate: T.enxuga, ponto: 'voce', cor: VERM},
		{texto: 'INSOLAÇÃO', de: T.insol + 0.6, ate: T.confusa, ponto: [10, 6.4, -1.5], cor: VERM},
		{texto: 'CONFUSÃO OU DESMAIO', de: T.confusa + 0.5, ate: T.virada, ponto: [5.5, 5.4, -2.4], cor: VERM},
		{texto: 'LIGUE 192 (SAMU)', de: T.virada + 1.2, ate: T.enquanto, ponto: 'voce', cor: VERM},
		{texto: 'SOMBRA + ESFRIAR', de: T.enquanto + 1.4, ate: T.antes, ponto: 'voce', cor: '#3dbd6a'},
		{texto: 'ÁGUA O DIA TODO', de: T.antes + 1, ate: T.graus, ponto: 'voce', cor: AGUA},
	],
	titulos: [
		{texto: 'VOCÊ É UMA\nGOTA DE SUOR', de: 0, ate: T.dentro},
		{texto: 'A ORDEM', de: T.dentro, ate: T.sair},
		{texto: 'O SEGREDO', de: T.sair, ate: T.umido},
		{texto: 'HOJE NÃO', de: T.umido, ate: T.insol},
		{texto: 'PERIGO', de: T.insol, ate: T.virada},
		{texto: 'EMERGÊNCIA', de: T.virada, ate: T.antes},
		{texto: 'ANTES QUE\nACONTEÇA', de: T.antes, ate: T.graus},
	],
	cta: {de: T.graus + 0.3, pergunta: 'Quantos graus fez\nna sua cidade?'},
};

export const pecaSuor = criarPeca(mundo);

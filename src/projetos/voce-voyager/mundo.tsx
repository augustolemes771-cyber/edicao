// "Você é a Voyager 1" (@lobaoooauauau): da Terra a Júpiter, Saturno, um dia-luz, o apagão de 14/11 e o disco dourado.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Caixa, Cil, Esf, Fluxo, Pedra, Rosto, Toro, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	voce: t('Você é a'), saiu: t('Saiu'), visitar: t('para visitar'), missao: t('A missão'), naoparou: t('Você não'), hoje: t('Hoje'),
	nov: t('Em novembro'), sinal: t('Seu sinal'), errado: t('E bem'), dia14: t('No dia'), vazio: t('Sobrou'), terra: t('Na Terra'),
	comando: t('Um comando'), resposta: t('A resposta'), eng: t('Os engenheiros'), prim: t('Primeiro'), depois: t('Depois'), voltou: t('Você voltou'),
	mas: t('Mas o'), disco: t('Um disco'), linguas: t('sons da'), pt: t('Uma delas'), paz: t('Paz'), fim: t.total,
};
const FIM_X = 96;
// silêncio: no 1º segundo (aperitivo) e de 14/11 até os dados voltarem
const mudo = (s: number) => (s > 0.9 && s < T.voce) || (s > T.dia14 + 0.7 && s < T.prim + 0.6);

const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q}) => (
	<group>
		{/* antena grande com rosto */}
		<Cil p={[0, 0.25, 0]} r={[Math.PI / 2, 0, 0]} raio={1.35} topo={1.5} alt={0.35} c="#eef1f6" lados={28} />
		<Toro p={[0, 0.25, 0.2]} raio={1.45} tubo={0.09} c="#9aa3b5" />
		<Rosto p={[0, 0.25, 0.4]} e={1.15} humor={humor} q={q} />
		<Caixa p={[0, -1.45, -0.2]} t={[1.2, 0.7, 0.8]} c="#c9a24a" metal={0.4} />
		<Caixa p={[-2.1, -1.5, -0.3]} r={[0, 0, 0.2]} t={[2.8, 0.14, 0.14]} c="#9aa3b5" />
		<Caixa p={[-3.5, -1.8, -0.3]} r={[0, 0, 0.2]} t={[0.9, 0.5, 0.5]} c="#4b5266" />
		<Caixa p={[2.1, -1.35, -0.3]} r={[0, 0, 0.1]} t={[2.6, 0.12, 0.12]} c="#9aa3b5" />
		<Esf p={[3.4, -1.2, -0.3]} raio={0.28} c="#2a2f40" />
		<Caixa p={[0.4, 2.4, -0.4]} r={[0, 0, -0.18]} t={[0.07, 2.2, 0.07]} c="#c9ced6" />
	</group>
);

const Planeta: React.FC<{p: V3; raio: number; cor: string; faixas?: string[]; anel?: boolean; q: number}> = ({p, raio, cor, faixas, anel, q}) => (
	<group position={p} rotation={[0.18, 0, anel ? 0.3 : 0]}>
		<Esf raio={raio} c={cor} />
		{faixas?.map((f, i) => (
			<Toro key={i} p={[0, (i - 1) * raio * 0.42, 0]} r={[Math.PI / 2, 0, q * 0.004]} raio={raio * Math.sqrt(1 - ((i - 1) * 0.42) ** 2)} tubo={raio * 0.07} c={f} />
		))}
		{anel ? [1.55, 1.85, 2.1].map((k, i) => <Toro key={k} r={[Math.PI / 2 - 0.25, 0, 0]} raio={raio * k} tubo={0.14} c={i % 2 ? '#c9b287' : '#f0dfb0'} />) : null}
	</group>
);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const voy: V3 = [FIM_X - 1.6, 0.2, -0.5];
	const casa: V3 = [3, 0, -0.5];
	const semSinal = mudo(s);
	return (
		<group>
			{Array.from({length: 700}).map((_, i) => (
				<Esf key={i} raio={0.07 + rnd(i, 1) * 0.12} c={i % 8 ? '#ffffff' : '#9fd8ff'} brilho={1} p={[-70 + rnd(i, 2) * 240, -60 + rnd(i, 3) * 120, -20 - rnd(i, 4) * 24]} />
			))}
			{/* Sol ao longe e Terra */}
			<group position={[-16, 3, -6]}>
				<Esf raio={3.4} c="#ffb21f" brilho={1} />
				<Esf raio={4.2 + Math.sin(q * 0.08) * 0.2} c="#ff8a1f" op={0.22} brilho={1} />
			</group>
			<group position={[0, 0, -1]}>
				<Esf raio={2.4} c="#2f8fe0" rug={0.5} />
				{[[-0.8, 1, 1.9, 0.8], [1, -0.4, 1.9, 0.7], [-0.4, -1.4, 1.6, 0.6]].map(([x, y, z, r], i) => <Pedra key={i} p={[x, y, z]} raio={r} c="#4fb35a" />)}
			</group>
			<Planeta p={[24, -3, -5]} raio={3.6} cor="#d9a66f" faixas={['#b5744a', '#f0d3a8', '#a8643f']} q={q} />
			<Planeta p={[42, 3, -6]} raio={2.8} cor="#e6c77a" faixas={['#cfa75a', '#f5e0a8', '#cfa75a']} anel q={q} />
			{/* caminho percorrido */}
			{Array.from({length: 74}).map((_, i) => <Esf key={i} p={[4 + i * 1.22, -0.2 + Math.sin(i * 0.22) * 0.5, -2.2]} raio={0.09} c="#8fb8ff" brilho={0.7} />)}
			{/* sinal voltando para casa */}
			{!semSinal && s < T.disco ? <Fluxo pts={[voy, [60, 1.6, 0], [30, -0.4, 0], casa]} n={60} q={-q} vel={-0.004} raio={0.2} c="#7dffb0" brilho={1.2} /> : null}
			{/* sinal vazio: só a portadora */}
			{s > T.vazio && s < T.prim ? <Fluxo pts={[voy, casa]} n={150} q={q} vel={0.0025} raio={0.07} c="#8a8f9e" brilho={0.5} /> : null}
			{/* comando da Terra */}
			{s > T.comando - 0.2 && s < T.resposta + 0.4 ? (
				<group>
					<Esf p={[3 + (FIM_X - 6) * suave(rampa(s, T.comando, T.resposta)), 0.4, 0.4]} raio={1.5 + Math.sin(q * 0.4) * 0.25} c="#ffd23f" brilho={1.3} />
					{[1, 2, 3, 4].map((i) => <Esf key={i} p={[3 + (FIM_X - 6) * suave(rampa(s - i * 0.09, T.comando, T.resposta)), 0.4, 0.4]} raio={0.55 - i * 0.1} c="#ffd23f" op={0.5} brilho={1} />)}
				</group>
			) : null}
			{/* computador reiniciando */}
			{s > T.eng && s < T.depois
				? [0, 1].map((i) => <Toro key={i} p={[FIM_X, -1.4, 0.4]} r={[0, 0, q * (i ? -0.12 : 0.12)]} raio={0.9 + i * 0.45} tubo={0.09} arco={Math.PI * 1.4} c={i ? '#58c8ff' : '#7dffb0'} brilho={1.2} />)
				: null}
			{/* disco dourado */}
			{s > T.mas - 0.2 ? (
				<group position={[FIM_X + 0.6, -5.2, 0]} scale={suave(rampa(s, T.mas, T.disco + 0.4))}>
					<group rotation={[0, Math.sin(q * 0.03) * 0.35, q * 0.02]}>
						<Cil r={[Math.PI / 2, 0, 0]} raio={2.3} alt={0.2} c="#f2c14e" metal={0.55} rug={0.3} brilho={0.25} lados={40} />
						{[0.8, 1.3, 1.8].map((k) => <Toro key={k} p={[0, 0, 0.14]} raio={k} tubo={0.035} c="#a87a1f" />)}
						<Esf p={[0, 0, 0.15]} raio={0.3} c="#7a5410" />
						<Caixa p={[1.4, 0, 0.16]} t={[1, 0.08, 0.04]} c="#fff1b8" brilho={1} />
					</group>
				</group>
			) : null}
			{/* saudações saindo do disco */}
			{s > T.linguas
				? Array.from({length: 18}).map((_, i) => {
						const u = (i / 18 + q * 0.006) % 1;
						const a = i * 2.4;
						return <Esf key={i} p={[FIM_X + 0.6 + Math.cos(a) * (2.4 + u * 3), -5.2 + Math.sin(a) * (2.4 + u * 3), 0.3]} raio={0.24 * (1 - u * 0.5)} c={['#ff8fb0', '#7dffb0', '#58c8ff', '#ffd23f'][i % 4]} brilho={1} />;
					})
				: null}
		</group>
	);
};

const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: () => ['#04050f', '#141a45'],
	trajeto: [
		[0, [FIM_X, 0, 0]], [T.voce + 0.5, [FIM_X, 0, 0]], [T.saiu, [5.5, 0, 0]], [T.visitar, [9, 0.4, 0]], [T.visitar + 0.9, [20, 0.6, 0]], [T.missao, [38, -1, 0]], [T.naoparou, [46, 0, 0]], [T.hoje + 2, [78, 0.6, 0]], [T.nov + 1.5, [FIM_X, 0, 0]], [T.fim, [FIM_X, 0, 0]],
	],
	escala: [[0, 1.15], [T.fim, 1.15]],
	humor: [[0, 'assustada'], [T.voce, 'feliz'], [T.errado, 'assustada'], [T.dia14, 'tonta'], [T.terra, 'enjoada'], [T.eng, 'tonta'], [T.prim + 0.6, 'aliviada'], [T.voltou, 'feliz']],
	camera: [
		// no 1º segundo a câmera recua depressa e o sinal corta
		[0, [-1.5, 0.5, 14], [-0.4, 0.4, 0], 52, 'g'],
		[1.6, [-9, 2, 24], [-6, 0.6, 0], 54, 'g'],
		[T.voce + 0.5, [-1, 0.6, 15], [0, 0.4, 0], 52, 'g'],
		[T.saiu, [0.5, 1, 22], [-1.5, 0.5, 0], 54, 'g'],
		[T.visitar + 0.9, [-1, 1, 24], [1, 0, 0], 54, 'g'],
		[T.missao + 0.4, [2, 1, 25], [2, 0.4, 0], 54, 'g'],
		[T.naoparou + 1, [4, 1, 16], [0, 0.6, 0], 52, 'g'],
		[T.hoje + 2, [-6, 3, 28], [-3, 0, 0], 54, 'g'],
		[T.nov + 1.8, [-1, 0.6, 14], [0, 0.4, 0], 50, 'g'],
		[T.sinal + 2.4, [-9, 3, 46], [-8, 0, 0], 56, 'g'],
		[T.errado + 1, [-2, 1, 17], [-1, 0.4, 0], 52, 'g'],
		[T.vazio + 0.5, [-9, 2, 25], [-6, 0.4, 0], 54, 'g'],
		[T.terra + 0.8, [-FIM_X + 2, 2, 24], [-FIM_X + 1, 0.4, 0], 54, 'g'],
		[T.comando + 1.4, [-22, 3, 52], [-20, 0, 0], 56, 'g'],
		[T.resposta + 1.2, [-3, 1, 18], [-2, 0.2, 0], 52, 'g'],
		[T.eng + 1.6, [1.5, -0.6, 11], [0, -0.4, 0], 50, 'g'],
		[T.prim + 1.2, [-6, 1, 20], [-4, 0.2, 0], 54, 'g'],
		[T.voltou + 0.6, [1, 1.5, 15], [0, 0.4, 0], 52, 'g'],
		[T.disco + 0.8, [1.5, -1.5, 21], [0.4, -2.2, 0], 52, 'g'],
		[T.pt + 0.8, [-1, -2.5, 19], [0.4, -2.6, 0], 52, 'g'],
		[T.paz + 0.6, [2, -1, 22], [0.4, -2, 0], 52, 'g'],
		[T.fim, [-1.5, 0.5, 14], [-0.4, 0.4, 0], 52, 'g'],
	],
	pilulas: [
		{texto: 'VOCÊ', de: T.voce + 0.3, ate: T.saiu, ponto: 'voce', cor: '#ffd23f'},
		{texto: 'SAÍDA: 1977', de: T.saiu + 0.2, ate: T.visitar, ponto: [0, 3, 0], cor: '#2f8fe0'},
		{texto: 'JÚPITER', de: T.visitar + 0.3, ate: T.missao, ponto: [24, 1.4, -5], cor: '#d9a66f'},
		{texto: 'MISSÃO: 5 ANOS', de: T.missao + 0.6, ate: T.naoparou, ponto: 'voce', cor: '#ffffff'},
		{texto: '25 BILHÕES DE km', de: T.hoje + 1.4, ate: T.nov, ponto: 'voce', cor: '#ffd23f'},
		{texto: '1 DIA-LUZ DE CASA', de: T.nov + 1.4, ate: T.errado, ponto: 'voce', cor: '#7dffb0'},
		{texto: '14 DE NOVEMBRO', de: T.dia14 + 0.3, ate: T.terra, ponto: 'voce', cor: '#ff4a4a'},
		{texto: '1 DIA PARA IR', de: T.comando + 0.6, ate: T.resposta, ponto: [48, 2, 0], cor: '#ffd23f'},
		{texto: '+1 DIA PARA VOLTAR', de: T.resposta + 0.4, ate: T.eng, ponto: 'voce', cor: '#7dffb0'},
		{texto: 'REINICIANDO', de: T.eng + 0.8, ate: T.prim, ponto: 'voce', cor: '#58c8ff'},
		{texto: 'DADOS DA NAVE', de: T.prim + 0.5, ate: T.depois, ponto: 'voce', cor: '#7dffb0'},
		{texto: '19 DE DEZEMBRO: CIÊNCIA', de: T.depois + 0.6, ate: T.mas, ponto: 'voce', cor: '#7dffb0'},
		{texto: 'DISCO DOURADO', de: T.disco + 0.5, ate: T.linguas + 1, ponto: [FIM_X + 0.6, -2.8, 0], cor: '#f2c14e'},
		{texto: '55 LÍNGUAS', de: T.linguas + 1.2, ate: T.pt, ponto: [FIM_X + 0.6, -2.8, 0], cor: '#ff8fb0'},
		{texto: '“PAZ E FELICIDADE A TODOS”', de: T.paz - 0.1, ate: T.fim - 3.4, ponto: [FIM_X + 0.6, -2.8, 0], cor: '#7dffb0'},
	],
	titulos: [
		{texto: 'VOCÊ FICOU\nSEM VOZ', de: 0, ate: T.saiu},
		{texto: 'A MÁQUINA MAIS\nDISTANTE', de: T.saiu, ate: T.errado},
		{texto: 'O APAGÃO', de: T.errado, ate: T.eng},
		{texto: 'O CONSERTO', de: T.eng, ate: T.mas},
		{texto: 'O QUE VOCÊ\nLEVA', de: T.mas, ate: T.fim - 3.4},
	],
	cta: {de: T.fim - 3.2, pergunta: 'Que som da Terra você\ncolocaria nesse disco?'},
};

export const peca = criarPeca(mundo);

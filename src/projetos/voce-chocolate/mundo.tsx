// "Você é um chocolate num carro fechado" (@lobaoooauauau): carro em corte, sol entrando pelo vidro, termômetro subindo.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Caixa, Cil, Esf, Pedra, Pessoa, Rosto, Toro, lim01, rampa, rnd, suave, type Humor} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	voce: t('Você é um'), fora: t('Lá fora'), dentro: t('Aqui dentro'), luz: t('A luz'), dez: t('Em dez'), perto: t('Perto de'),
	janela: t('Janela'), hora: t('Em uma hora'), vira: t('E você vira'), agora: t('Agora troque'), ou: t('Ou um'), fim: t.total,
};
// 0 = barra inteira, 1 = poça. No 1º segundo mostra o fim e rebobina.
const derrete = (s: number) =>
	s < 1.1 ? 0.75 : s < T.voce + 0.3 ? 0.75 * (1 - suave(rampa(s, 1.1, T.voce + 0.3))) : 0.18 * rampa(s, T.perto, T.janela) + 0.22 * rampa(s, T.janela, T.vira) + 0.55 * suave(rampa(s, T.vira, T.vira + 1.2));
const calor = (s: number) => (s < T.voce ? 0.8 : 0.15 + 0.35 * rampa(s, T.dez, T.perto + 2) + 0.5 * rampa(s, T.hora, T.vira));

const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	const d = derrete(s);
	const alt = 2.4 * (1 - d * 0.62);
	const y0 = -1.2;
	return (
		<group>
			<Caixa p={[0, y0 + alt / 2, 0]} t={[1.9 * (1 + d * 0.45), alt, 0.55]} c="#6b3a1f" rug={0.45} />
			{[-0.47, 0.47].map((x) =>
				[0.22, 0.78].map((k) => <Caixa key={`${x}${k}`} p={[x * (1 + d * 0.4), y0 + alt * k, 0.3]} t={[0.78, alt * 0.38, 0.08]} c="#83492a" />),
			)}
			<Rosto p={[0, y0 + alt * 0.6, 0.5]} e={1.05} humor={humor} q={q} />
			<Esf p={[0, y0, 0.1]} raio={1} escala={[1 + d * 1.8, 0.12 + d * 0.22, 0.8 + d * 0.5]} c="#5a2f18" rug={0.3} />
			{d > 0.08
				? [0, 1, 2, 3].map((i) => {
						const u = (q * 0.03 + i * 0.27) % 1;
						return <Esf key={i} p={[(i % 2 ? 1 : -1) * (0.75 + i * 0.1) * (1 + d * 0.4), y0 + alt * (1 - u), 0.35]} raio={0.13} c="#6b3a1f" />;
					})
				: null}
		</group>
	);
};

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const h = calor(s);
	const janela = s > T.janela - 0.3 ? 0.5 * suave(rampa(s, T.janela - 0.1, T.janela + 0.6)) : 0;
	return (
		<group>
			{/* rua */}
			<Caixa p={[0, -6.6, -3]} t={[90, 1, 16]} c="#4a4d55" />
			{Array.from({length: 9}).map((_, i) => <Caixa key={i} p={[-32 + i * 8, -6.05, 3.2]} t={[3, 0.12, 0.6]} c="#ffd23f" />)}
			{/* sol */}
			<group position={[11, 13, -8]}>
				<Esf raio={3} c="#ffd23f" brilho={1} />
				<Esf raio={3.8 + Math.sin(q * 0.1) * 0.25} c="#ff9a1f" op={0.25} brilho={0.9} />
				{Array.from({length: 12}).map((_, i) => {
					const a = (i / 12) * Math.PI * 2 + q * 0.01;
					return <Caixa key={i} p={[Math.cos(a) * 5, Math.sin(a) * 5, 0]} r={[0, 0, a]} t={[1.3, 0.28, 0.2]} c="#ffd23f" brilho={1} />;
				})}
			</group>
			{/* carro em corte: fundo, colunas, teto */}
			<Caixa p={[0, -2.2, -2.4]} t={[15, 4.6, 0.4]} c="#c8453a" />
			<Caixa p={[0, -4.3, -0.6]} t={[15, 0.5, 4]} c="#33363e" />
			{[-7.6, 7.6].map((x) => <Caixa key={x} p={[x, -3, -0.6]} t={[0.8, 3.2, 4]} c="#c8453a" />)}
			<Caixa p={[-1.2, 6, -1.2]} t={[10, 0.6, 3]} c="#c8453a" />
			<Caixa p={[-6.4, 2.9, -2]} r={[0, 0, -0.35]} t={[0.5, 6.6, 0.6]} c="#a8362d" />
			<Caixa p={[5.6, 2.9, -2]} r={[0, 0, 0.6]} t={[0.5, 7.4, 0.6]} c="#a8362d" />
			<Caixa p={[-1, 2.9, -2.2]} t={[0.4, 5.8, 0.4]} c="#a8362d" />
			<Caixa p={[-0.8, 2.9, -2.6]} t={[11, 5.6, 0.1]} c="#9fd8ff" op={0.3} />
			{[-5, 5.4].map((x) => (
				<group key={x} position={[x, -5, 0.8]}>
					<Cil r={[Math.PI / 2, 0, 0]} raio={1.4} alt={1} c="#1b1d22" lados={18} />
					<Cil p={[0, 0, 0.55]} r={[Math.PI / 2, 0, 0]} raio={0.6} alt={0.1} c="#c9ced6" />
				</group>
			))}
			{/* bancos */}
			{[-4.2, -1.2].map((x) => (
				<group key={x}>
					<Caixa p={[x, -2.7, -1]} t={[2, 0.8, 1.8]} c="#4b4f5c" />
					<Caixa p={[x - 0.9, -0.9, -1.2]} r={[0, 0, 0.18]} t={[0.7, 3, 1.6]} c="#5a5f6e" />
				</group>
			))}
			{/* painel */}
			<Caixa p={[3.6, -0.5, -0.4]} t={[4.2, 0.6, 2.6]} c="#25272e" />
			<Caixa p={[4.6, -2.2, -0.6]} t={[2.4, 3, 2]} c="#2f323b" />
			<Toro p={[1.4, -1.2, 0.2]} r={[0, 1.2, 0]} raio={1} tubo={0.16} c="#15161a" />
			{/* termômetro */}
			<group position={[-2.8, 2.4, 0]}>
				<Caixa t={[1, 4.2, 0.2]} c="#ffffff" />
				<Cil p={[0, -1.7 + (3.4 * h) / 2, 0.2]} raio={0.2} alt={3.4 * h} c="#ff3b30" brilho={0.7} />
				<Esf p={[0, -1.8, 0.2]} raio={0.46} c="#ff3b30" brilho={0.7} />
			</group>
			{/* raios de sol entrando pelo vidro */}
			{s > T.luz - 0.4
				? [0, 1, 2, 3].map((i) => {
						const u = (q * 0.02 + i * 0.25) % 1;
						return <Caixa key={i} p={[8.5 - u * 5.5 - i * 0.5, 8 - u * 8 + i * 0.3, 0.3]} r={[0, 0, 0.9]} t={[1.6, 0.16, 0.1]} c="#ffe27a" brilho={1.2} />;
					})
				: null}
			{/* calor preso quicando */}
			{Array.from({length: Math.round(28 * lim01(h * 1.2))}).map((_, i) => {
				const u = (rnd(i, 1) + q * (0.006 + rnd(i, 2) * 0.008)) % 1;
				return <Esf key={i} raio={0.1 + rnd(i, 3) * 0.08} c="#ff6a2f" op={0.75} brilho={1} p={[-5.5 + rnd(i, 4) * 10 + Math.sin(q * 0.06 + i) * 0.4, -2 + u * 7, -0.6 + rnd(i, 5)]} />;
			})}
			{/* vidro entreaberto */}
			{janela > 0 ? (
				<group>
					<Caixa p={[-4, 5.1 - janela, -1.9]} t={[3.4, 0.2, 0.2]} c="#e8f6ff" brilho={0.6} />
					{[0, 1, 2].map((i) => {
						const u = (q * 0.025 + i * 0.33) % 1;
						return <Esf key={i} p={[-4 - u * 1.2, 5.3 + u * 2.4, -1.5]} raio={0.16} c="#ff8a4a" brilho={1} op={0.8} />;
					})}
				</group>
			) : null}
			{/* criança e cachorro no banco de trás */}
			{s > T.agora + 0.6 ? (
				<group>
					<Pessoa p={[-4.2, -2.6, 0.2]} e={1.15} roupa="#3fb0ff" bracoD={0.4} bracoE={0.4} />
					<Toro p={[-4.2, -0.4, -0.5]} raio={2 + Math.sin(q * 0.25) * 0.2} tubo={0.1} c="#ff3b30" brilho={1} />
				</group>
			) : null}
			{s > T.ou - 0.1 ? (
				<group position={[-0.9, -1.6, 0.4]}>
					<Esf raio={0.7} escala={[1, 0.9, 0.8]} c="#d9a05b" />
					<Esf p={[0.2, 0.85, 0.2]} raio={0.52} c="#d9a05b" />
					{[-0.35, 0.65].map((x) => <Esf key={x} p={[x, 1.1, 0.2]} raio={0.2} escala={[0.8, 1.6, 0.6]} c="#a86f35" />)}
					{[0.05, 0.4].map((x) => <Esf key={x} p={[x, 0.95, 0.72]} raio={0.07} c="#1b2233" />)}
					<Esf p={[0.24, 0.72, 0.74]} raio={0.09} c="#1b2233" />
					<Esf p={[0.24, 0.45, 0.7]} raio={0.1} escala={[1, 1.8, 0.5]} c="#ff7a90" />
				</group>
			) : null}
			{[-22, 20].map((x, i) => <Pedra key={x} p={[x, -3, -14]} raio={4 + i} c="#3f8d4a" />)}
		</group>
	);
};

const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: (s) => (s < T.hora ? ['#3aa8f0', '#ffe3a8'] : ['#ff7a2f', '#ffd08a']),
	trajeto: [[0, [2.9, 1, 0]], [T.fim, [2.9, 1, 0]]],
	humor: [[0, 'assustada'], [T.voce, 'feliz'], [T.dentro, 'assustada'], [T.perto, 'enjoada'], [T.vira, 'tonta'], [T.agora, 'assustada']],
	camera: [
		[0, [3.4, 1.8, 11], [2.6, 1.4, 0], 52],
		[1.4, [2, 2.4, 15], [2, 1.2, 0], 52],
		[T.voce + 0.6, [2.8, 2, 12], [2.6, 1.6, 0], 50],
		[T.fora + 0.6, [1, 6, 43], [1, 2, 0], 52],
		[T.dentro + 0.4, [0.5, 3, 27], [0, 1.4, 0], 52],
		[T.luz + 1.5, [4, 3.5, 22], [2, 2.4, 0], 52],
		[T.dez + 1.2, [-2, 3, 16], [-1.2, 2.2, 0], 50],
		[T.perto + 1.6, [3, 2.6, 13], [2.6, 1.4, 0], 50],
		[T.janela + 1, [-3.5, 4.5, 17], [-2.6, 3.4, 0], 52],
		[T.hora + 1.6, [4.5, 5, 16], [2.6, 0.6, 0], 52],
		[T.vira + 1, [3, 3.5, 12], [2.9, 0.8, 0], 50],
		[T.agora + 0.4, [-1.5, 2, 25], [-0.8, 0.6, 0], 52],
		[T.ou + 0.5, [-2.4, 1.6, 22], [-1.4, 0.6, 0], 52],
		[T.fim, [3.4, 1.8, 11], [2.6, 1.4, 0], 52],
	],
	pilulas: [
		{texto: 'VOCÊ', de: T.voce + 0.2, ate: T.fora, ponto: 'voce', cor: '#6b3a1f'},
		{texto: 'O CALOR FICA PRESO', de: T.luz + 1, ate: T.dez, ponto: [0, 4, 0], cor: '#ff6a2f'},
		{texto: '+11 °C EM 10 MIN', de: T.dez + 1, ate: T.perto, ponto: [-2.8, 4.8, 0], cor: '#ff3b30'},
		{texto: 'A 34 °C: DERRETE', de: T.perto + 0.5, ate: T.janela, ponto: 'voce', cor: '#ffd23f'},
		{texto: 'FRESTA NÃO RESOLVE', de: T.janela + 0.6, ate: T.hora, ponto: [-4, 5.2, -1.9], cor: '#58c8ff'},
		{texto: 'PAINEL: QUASE 70 °C', de: T.hora + 1, ate: T.vira, ponto: [4.6, 0, 1], cor: '#ff3b30'},
	],
	titulos: [
		{texto: 'VOCÊ VAI\nDERRETER', de: 0, ate: T.fora},
		{texto: 'CARRO FECHADO\nNO SOL', de: T.fora, ate: T.perto},
		{texto: 'E A\nJANELINHA?', de: T.janela, ate: T.hora},
		{texto: 'NÃO É SÓ\nCHOCOLATE', de: T.agora, ate: T.fim - 3.6},
	],
	cta: {de: T.fim - 3.4, pergunta: 'O que já derreteu\ndentro do seu carro?'},
};

export const peca = criarPeca(mundo);

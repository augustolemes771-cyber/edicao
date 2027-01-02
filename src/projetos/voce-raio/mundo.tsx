// "Você é um raio" (@lobaoooauauau): nuvem, descida em saltos, faísca que sobe, clarão de baixo para cima e trovão.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Arvore, Bloco, Caixa, Casa, Esf, Pedra, Pessoa, Rosto, Toro, lim01, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	voce: t('Você é um'), dentro: t('Dentro da'), desce: t('Aí você'), saltos: t('em saltos'), zig: t('fazendo'), baixo: t('Lá embaixo'),
	arvore: t('uma árvore'), solta: t('solta uma'), encontro: t('Vocês se'), clarao: t('E o clarão'), dispara: t('dispara'), ar: t('O ar', 2),
	sol: t('cinco vezes'), expande: t('Ele se'), trovao: t('É o trovão'), quem: t('Quem ouve'), fim: t.total,
};
// o canal do raio, de cima para baixo
const CANAL: V3[] = [[0, 30, 0], [2.2, 26.5, 0], [-0.8, 23.5, 0], [1.6, 20, 0], [-1.8, 17, 0], [0.6, 14, 0], [-1.4, 11, 0], [-0.4, 8.6, 0]];
const ENCONTRO = CANAL[CANAL.length - 1];
// descida em saltos: anda depressa e para, um salto por trecho
const ini = T.desce + 0.2;
const passo = (T.encontro - ini) / (CANAL.length - 2);
const DESCIDA: [number, V3][] = [];
CANAL.slice(1, -1).forEach((p, i) => {
	DESCIDA.push([ini + i * passo, p]);
	DESCIDA.push([ini + i * passo + passo * 0.6, p]);
});

const Trecho: React.FC<{a: V3; b: V3; w: number; c: string; op?: number; brilho?: number}> = ({a, b, w, c, op = 1, brilho = 1.2}) => {
	const dx = b[0] - a[0];
	const dy = b[1] - a[1];
	return <Caixa p={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2] - 0.6]} r={[0, 0, Math.atan2(dy, dx)]} t={[Math.hypot(dx, dy) + w * 0.6, w, w]} c={c} op={op} brilho={brilho} />;
};

const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q}) => (
	<group>
		<Esf raio={1.15} c="#bfe4ff" brilho={0.55} />
		<Esf raio={1.5 + Math.sin(q * 0.5) * 0.08} c="#7db8ff" op={0.3} brilho={1} />
		{Array.from({length: 8}).map((_, i) => {
			const a = (i / 8) * Math.PI * 2 + Math.floor(q / 4) * 0.5;
			return <Caixa key={i} p={[Math.cos(a) * 1.75, Math.sin(a) * 1.75, -0.2]} r={[0, 0, a + (i % 2 ? 0.6 : -0.6)]} t={[0.8, 0.14, 0.14]} c="#fff4a8" brilho={1.4} />;
		})}
		<Rosto p={[0, 0, 1.2]} e={1.05} humor={humor} q={q} />
	</group>
);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const aperitivo = s < 1.1;
	// quantos trechos do líder já apareceram
	const desceu = s < ini ? 0 : Math.min(CANAL.length - 1, Math.floor((s - ini) / passo) + 1);
	const sobe = suave(rampa(s, T.dispara - 0.1, T.dispara + 0.5));
	const aceso = aperitivo ? 1 : sobe;
	const apaga = 1 - rampa(s, T.trovao + 0.8, T.quem + 0.5);
	const faisca = suave(rampa(s, T.solta, T.encontro));
	return (
		<group>
			<Bloco x={0} larg={90} topo={0} />
			{/* nuvem de tempestade */}
			{Array.from({length: 46}).map((_, i) => (
				<Pedra key={i} p={[-17 + rnd(i, 1) * 34 + Math.sin(q * 0.02 + i) * 0.4, 31 + rnd(i, 2) * 6 - Math.abs(rnd(i, 1) - 0.5) * 4, -10 + rnd(i, 3) * 3]} raio={2 + rnd(i, 4) * 2.2} c={i % 3 ? '#3b4260' : '#4b5374'} />
			))}
			{/* cargas se acumulando na nuvem */}
			{s > T.dentro - 0.2 && s < T.desce + 1
				? Array.from({length: Math.round(34 * lim01(rampa(s, T.dentro, T.desce)) + 6)}).map((_, i) => (
						<group key={i} position={[-5 + rnd(i, 5) * 10 + Math.sin(q * 0.09 + i) * 0.5, 28.6 + rnd(i, 6) * 2.6 + Math.cos(q * 0.07 + i) * 0.4, 0.5]}>
							<Caixa t={[0.55, 0.16, 0.16]} c="#58c8ff" brilho={1.4} />
						</group>
					))
				: null}
			{/* chuva */}
			{Array.from({length: 150}).map((_, i) => {
				const u = (rnd(i, 7) + q * (0.012 + rnd(i, 8) * 0.01)) % 1;
				return <Caixa key={i} p={[-22 + rnd(i, 9) * 44 - u * 2, 30 - u * 30, -3 + rnd(i, 10) * 5]} r={[0, 0, -0.08]} t={[0.05, 0.9, 0.05]} c="#9fc4ff" op={0.5} brilho={0.5} />;
			})}
			{/* líder: fraco, trecho por trecho */}
			{CANAL.slice(1).map((p, i) => (i < desceu && aceso <= 0 ? <Trecho key={i} a={CANAL[i]} b={p} w={0.22} c="#9a8cff" op={0.75} brilho={0.8} /> : null))}
			{/* ramos */}
			{[[1, 6, 24], [3, -5, 17.5], [5, 5, 11.5]].map(([i, x, y]) => (i < desceu && apaga > 0.3 ? <Trecho key={i} a={CANAL[i]} b={[x, y, 0]} w={aceso > 0.6 ? 0.2 : 0.1} c="#b9a8ff" op={0.7} /> : null))}
			{/* clarão: acende de baixo para cima */}
			{apaga > 0
				? CANAL.slice(1).map((p, i) => {
						const doChao = CANAL.length - 2 - i;
						if (aceso * (CANAL.length - 1) <= doChao) return null;
						return (
							<group key={i}>
								<Trecho a={CANAL[i]} b={p} w={(0.55 + Math.sin(q * 1.3 + i) * 0.08) * apaga} c="#ffffff" brilho={1.6} />
								<Trecho a={[CANAL[i][0], CANAL[i][1], -0.3]} b={[p[0], p[1], -0.3]} w={1.7 * apaga} c="#8fc0ff" op={0.25} />
							</group>
						);
					})
				: null}
			{/* faísca que sobe da árvore */}
			{faisca > 0 && apaga > 0
				? [[-2.2, 6.2, 0], [-1, 7, 0], [-1.6, 7.8, 0], ENCONTRO].slice(1).map((p, i, l) => {
						const a: V3 = i === 0 ? [-2.2, 6.2, 0] : (l[i - 1] as V3);
						return faisca * l.length > i ? <Trecho key={i} a={a} b={p as V3} w={aceso > 0.1 ? 0.55 * apaga : 0.24} c="#ffe27a" brilho={1.5} /> : null;
					})
				: null}
			<Arvore p={[-2.2, 0, -0.6]} e={1.6} />
			{/* poste e pessoa */}
			<Caixa p={[-8.5, 3.5, -1]} t={[0.35, 7, 0.35]} c="#7a5a3a" />
			<Caixa p={[-8.5, 6.7, -1]} t={[2.2, 0.22, 0.22]} c="#7a5a3a" />
			{/* anéis do trovão */}
			{(s > T.expande && s < T.quem + 2) || aperitivo
				? [0, 1, 2, 3].map((i) => {
						const u = (i / 4 + q * 0.022) % 1;
						return <Toro key={i} p={[0, 14, -0.8]} raio={1.5 + u * 13} tubo={0.22 * (1 - u)} c="#ffd9a0" brilho={1} />;
					})
				: null}
			{/* ar quente em volta do canal */}
			{s > T.ar && s < T.expande
				? Array.from({length: 40}).map((_, i) => {
						const k = i % (CANAL.length - 1);
						const u = rnd(i, 11);
						const a = i * 2.4 + q * 0.08;
						return <Esf key={i} p={[CANAL[k][0] + (CANAL[k + 1][0] - CANAL[k][0]) * u + Math.cos(a) * 1.3, CANAL[k][1] + (CANAL[k + 1][1] - CANAL[k][1]) * u, Math.sin(a) * 0.8]} raio={0.2} c={i % 2 ? '#ff7a2f' : '#ffd23f'} brilho={1.4} />;
					})
				: null}
			{/* casa aberta: abrigo */}
			<Casa p={[9, 0, 0]} larg={5} alt={3.4} aberta />
			<Pessoa p={[s < T.quem ? 5.4 : 5.4 + 3.6 * suave(rampa(s, T.quem + 0.3, T.quem + 2)), 0, 0.4]} e={1.1} bracoD={Math.sin(q * 0.3) * 0.4} />
			{[-18, 20].map((x) => <Arvore key={x} p={[x, 0, -6]} e={1.8} />)}
		</group>
	);
};

const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: (s) => (s > T.dispara && s < T.dispara + 0.7 ? ['#8fa8e0', '#dce8ff'] : ['#141a33', '#4a5578']),
	trajeto: [
		[0, [ENCONTRO[0], ENCONTRO[1] + 0.4, 0]], [0.9, [ENCONTRO[0], ENCONTRO[1] + 0.4, 0]], [T.voce, [0, 30, 0]], [ini - 0.1, [0, 30, 0]],
		...DESCIDA,
		[T.encontro, ENCONTRO], [T.dispara, ENCONTRO], [T.dispara + 0.5, [0.6, 14, 0]], [T.ar + 1, [-1.8, 17, 0]], [T.trovao + 1, [0.6, 14, 0]], [T.quem + 1.5, [1.5, 10, 0]], [T.fim, [ENCONTRO[0], ENCONTRO[1] + 0.4, 0]],
	],
	humor: [[0, 'assustada'], [T.voce, 'feliz'], [T.desce, 'tonta'], [T.solta, 'assustada'], [T.encontro, 'feliz'], [T.ar, 'tonta'], [T.trovao, 'assustada'], [T.quem, 'aliviada']],
	camera: [
		[0, [2, 9, 30], [0, 13, 0], 58],
		[1.1, [1, 10, 24], [0, 11, 0], 56],
		[1.7, [0, 0.6, 20], [0, 1.2, 0], 54, 'g'],
		[T.voce + 0.6, [0, 0.6, 16], [0, 0.4, 0], 52, 'g'],
		[T.dentro + 1.4, [3, -2, 26], [0, 0, 0], 54, 'g'],
		[T.desce + 1, [1.5, 0, 17], [0, -0.6, 0], 52, 'g'],
		[T.zig + 1, [-2, 1, 24], [0, -2, 0], 54, 'g'],
		[T.baixo + 0.6, [-1.6, 6, 26], [-1.4, 6, 0], 54],
		[T.encontro + 0.4, [-1.5, 7.5, 17], [-1, 7.4, 0], 52],
		[T.dispara + 0.8, [1, 14, 42], [0, 15, 0], 56],
		[T.ar + 1.4, [2, 1, 18], [0.4, 0.4, 0], 52, 'g'],
		[T.trovao + 0.8, [0, 13, 40], [0, 13, 0], 56],
		[T.quem + 1.4, [5, 6, 24], [3.6, 4.5, 0], 54],
		[T.fim - 0.3, [3, 9, 30], [1, 10, 0], 56],
	],
	pilulas: [
		{texto: 'VOCÊ', de: T.voce + 0.2, ate: T.dentro + 1, ponto: 'voce', cor: '#7db8ff'},
		{texto: 'CARGA ACUMULANDO', de: T.dentro + 1.1, ate: T.desce, ponto: 'voce', cor: '#58c8ff'},
		{texto: 'SALTOS DE UNS 50 m', de: T.saltos + 0.2, ate: T.baixo, ponto: 'voce', cor: '#9a8cff'},
		{texto: 'FAÍSCA SUBINDO', de: T.solta + 0.1, ate: T.clarao, ponto: [-1.8, 7.4, 0], cor: '#ffd23f'},
		{texto: 'DE BAIXO PARA CIMA', de: T.dispara + 0.3, ate: T.ar, ponto: [-1.4, 11, 0], cor: '#ffffff'},
		{texto: 'UNS 28.000 °C', de: T.ar + 1.2, ate: T.expande, ponto: 'voce', cor: '#ff7a2f'},
		{texto: 'TROVÃO', de: T.trovao, ate: T.quem, ponto: 'voce', cor: '#ffd9a0'},
		{texto: 'OUVIU? ENTRE', de: T.quem + 0.8, ate: T.fim, ponto: [9, 4.6, 0], cor: '#3fd06a'},
	],
	titulos: [
		{texto: 'VOCÊ VAI\nEXPLODIR O AR', de: 0, ate: T.dentro},
		{texto: 'A DESCIDA', de: T.desce, ate: T.clarao},
		{texto: 'O CLARÃO\nSOBE', de: T.clarao, ate: T.ar},
		{texto: 'MAIS QUENTE\nQUE O SOL?', de: T.ar, ate: T.quem},
	],
	cta: {de: T.quem + 0.4, pergunta: 'Você tem medo de\nraio ou de trovão?'},
};

export const peca = criarPeca(mundo);

// "Você é um filhote de cecília" (@lobaoooauauau): terra desabando, túnel em corte, museu, ninho e a pele da mãe.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Arvore, Bloco, Caixa, Casa, Cil, Esf, Fluxo, Nuvem, Pedra, Rosto, Toro, Tubo, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	e: t('E você acabou'), voce: t('Você é um'), cobra: t('Parece cobra'), minhoca: t('Parece minhoca'), anfibio: t('É um anfíbio'), familia: t('E a sua'),
	dez: t('No fim'), ela: t('Ela ficou'), fome: t('Agora você'), mae: t('Sua mãe'), comida: t('E a comida'), prima: t('Numa prima'), dentes: t('os filhotes têm'), raspam: t('Eles raspam'),
	sete: t('A refeição'), dias: t('Depois vêm'), pele: t('e a mãe fabrica'), estudo: t('E um estudo'), leite: t('Quase um'), cresce: t('Quando você'), cabeca: t('com a cabeça'), quintal: t('Você toparia'), fim: t.total,
};
const NINHO = 40;
const Y = -8;
const TRAJ: [number, V3][] = [
	[0, [0, Y, 0]], [T.voce + 0.8, [0, Y, 0]], [T.cobra, [9, Y, 0]], [T.anfibio, [9, Y, 0]], [T.anfibio + 1.2, [15, Y, 0]], [T.familia, [15, Y, 0]], [T.familia + 1.6, [26, Y, 0]], [T.ela, [26, Y, 0]], [T.fome - 0.2, [28, Y, 0]], [T.fome + 1.4, [NINHO, Y - 0.6, 0]], [T.comida, [NINHO, Y - 0.6, 0]], [T.comida + 0.8, [NINHO + 0.7, Y - 0.3, 0]], [T.sete, [NINHO + 0.7, Y - 0.3, 0]], [T.dias, [NINHO, Y - 0.6, 0]], [T.cresce, [NINHO, Y - 0.6, 0]], [T.cresce + 2, [52, Y, 0]], [T.quintal, [56, Y, 0]], [T.quintal + 1, [58, -3.6, 0]], [T.fim - 1.4, [58, -3.6, 0]], [T.fim, [0, Y, 0]],
];

const corpo = (i: number, q: number): V3 => [Math.sin(i * 0.75 + q * 0.12) * 0.55 * Math.min(1, i / 2), 0.35 - i * 0.22, -0.12 * i * 0.25];
const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => (
	<group>
		{Array.from({length: 9}).map((_, i) => (
			<Esf key={i} p={corpo(i + 1, q)} raio={0.62 - i * 0.045} c={i % 2 ? '#7c8fd0' : '#6a7cc0'} rug={0.35} />
		))}
		<Esf p={[0, 0.5, 0]} raio={0.82} c="#8396da" rug={0.35} />
		{s > T.cabeca ? <Esf p={[0, 1.02, 0.05]} raio={0.72} escala={[1, 0.55, 1]} c="#c8b27a" metal={0.3} /> : null}
		<Rosto p={[0, 0.45, 0.82]} e={0.95} humor={humor} q={q} />
	</group>
);

// bicho comprido (cobra, minhoca, cecília adulta): bolinhas em onda
const Comprido: React.FC<{p: V3; c: string; c2: string; q: number; n?: number; raio?: number; anel?: boolean; olhos?: boolean}> = ({p, c, c2, q, n = 16, raio = 0.45, olhos = true}) => (
	<group position={p}>
		{Array.from({length: n}).map((_, i) => (
			<Esf key={i} p={[-i * raio * 0.62, Math.sin(i * 0.7 - q * 0.12) * 0.35, 0]} raio={raio * (1 - (i / n) * 0.5)} c={i % 2 ? c : c2} />
		))}
		{olhos ? [0, 1].map((k) => <Esf key={k} p={[0.12 + k * 0.22, 0.18, raio]} raio={0.08} c="#14141c" />) : null}
	</group>
);

// a mãe enrolada em volta do ninho
const Mae: React.FC<{q: number; s: number}> = ({q, s}) => {
	const nova = rampa(s, T.pele, T.pele + 1);
	return (
		<group position={[NINHO, Y - 0.9, 0]}>
			{Array.from({length: 46}).map((_, i) => {
				const a = Math.PI * 0.78 + (i / 46) * Math.PI * 1.55;
				const r = 3.1 + Math.sin(i * 0.4) * 0.12;
				return <Esf key={i} p={[Math.cos(a) * r, Math.sin(a) * r * 0.82 + Math.sin(q * 0.07 + i * 0.3) * 0.05, -0.5]} raio={0.72 - (i / 46) * 0.2} c={nova > 0.5 ? (i % 2 ? '#b9a6ff' : '#a690f5') : i % 2 ? '#5b5f9e' : '#4d518c'} brilho={nova > 0.5 ? 0.18 : 0} rug={0.35} />;
			})}
			<group position={[-2.5, 2.1, 0.1]}>
				<Esf raio={1.05} c={nova > 0.5 ? '#a690f5' : '#585c9c'} />
				{[-0.35, 0.35].map((x) => <Esf key={x} p={[x, 0.15, 0.95]} raio={0.13} c="#14141c" />)}
				<Toro p={[0, -0.25, 0.98]} r={[0, 0, Math.PI]} raio={0.24} tubo={0.05} arco={Math.PI} c="#2a1c30" />
			</group>
		</group>
	);
};

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const raspando = s > T.comida && s < T.dias;
	return (
		<group>
			<Bloco x={28} larg={84} topo={0} frente={-1.8} fundo={-26} prof={8} camadas={['#8a5a36', '#754a2c', '#623c24', '#50301c', '#402616']} />
			{/* túnel e câmaras em corte */}
			<Caixa p={[28, Y, -1.74]} t={[66, 3.6, 0.04]} c="#2b1a10" />
			{[0, 9, 15, 26, NINHO, 52].map((x) => <Esf key={x} p={[x, Y, -1.75]} raio={1} escala={[x === NINHO ? 6 : 4.2, x === NINHO ? 5.2 : 3.9, 0.06]} c="#2b1a10" />)}
			<Caixa p={[58, -4.4, -1.73]} t={[3, 8.6, 0.04]} c="#2b1a10" />
			{/* desabamento no começo */}
			{s < T.voce + 0.3
				? Array.from({length: 34}).map((_, i) => {
						const u = (rnd(i, 1) + s * (0.55 + rnd(i, 2) * 0.4)) % 1;
						const x = -4.5 + rnd(i, 3) * 9;
						return <Pedra key={i} raio={0.22 + rnd(i, 4) * 0.42} c={i % 2 ? '#8a5a36' : '#b98a5a'} p={[x, Y + 7 - u * 10, Math.abs(x) < 1.5 ? -1.2 : rnd(i, 5) * 1.4 - 0.4]} r={[u * 5, u * 3, i]} />;
					})
				: null}
			{s < T.voce + 0.3 ? [[-2.8, 0], [2.7, 1], [0.4, 2]].map(([x, k]) => <Pedra key={k} p={[x, Y + 3.9 - s * 0.55, -0.6]} raio={1.1} c="#6b4326" r={[s * 0.6 + k, k, s * 0.4]} />) : null}
			{/* cobra, minhoca, sapo */}
			{s > T.cobra - 0.8 && s < T.anfibio + 0.8 ? <Comprido p={[11.4, Y + 2.5, -0.6]} c="#7bbf4a" c2="#4f8f2f" q={q} /> : null}
			{s > T.minhoca - 0.2 && s < T.anfibio + 0.8 ? <Comprido p={[11, Y - 2.6, -0.4]} c="#ff9a9a" c2="#e77c80" q={q} n={13} raio={0.4} olhos={false} /> : null}
			<group position={[17.4, Y - 1.1, -0.4]}>
				<Esf raio={1.15} escala={[1.2, 0.85, 1]} c="#4fb35a" />
				{[-0.55, 0.55].map((x) => (
					<group key={x} position={[x, 0.95, 0.3]}>
						<Esf raio={0.42} c="#63c96c" />
						<Esf p={[0, 0, 0.36]} raio={0.17} c="#14141c" />
					</group>
				))}
				<Toro p={[0, 0.1, 1.08]} r={[0, 0, Math.PI]} raio={0.55} tubo={0.06} arco={Math.PI} c="#1d3a20" />
				{[-1.2, 1.2].map((x) => <Esf key={x} p={[x, -0.75, 0.3]} raio={0.5} escala={[1, 0.45, 1]} c="#3d9648" />)}
			</group>
			{/* museu: vidro antigo e o mapa do Rio */}
			<group position={[28.9, Y + 0.1, -0.8]}>
				<Cil p={[0, 0, 0]} raio={1.05} alt={2.9} c="#cfeaff" op={0.35} />
				<Cil p={[0, 1.6, 0]} raio={1.15} alt={0.35} c="#b98a3a" metal={0.4} />
				<Caixa p={[0, -1.75, 0]} t={[2.6, 0.4, 1.4]} c="#7a4a26" />
				<Comprido p={[0.5, -0.1, 0]} c="#9aa0b8" c2="#858ba4" q={0} n={7} raio={0.32} />
				<Caixa p={[0, -0.9, 1.1]} t={[1.4, 0.55, 0.05]} c="#f2e3c6" />
			</group>
			<group position={[26, Y + 3.2, -1.5]}>
				{[[-2.4, 1.3], [-1.2, 2.2], [0, 1.6], [1.1, 2.5], [2.3, 1.4]].map(([x, h], i) => <Cil key={i} p={[x, h / 2 - 0.6, 0]} raio={0.75} topo={0.12} alt={h} c={i % 2 ? '#3f9d4a' : '#2f7d3c'} lados={7} />)}
				{s > T.dez ? <Pedra p={[1.1, 2.5 + Math.sin(q * 0.15) * 0.15, 0.4]} raio={0.28} c="#ff4a4a" brilho={0.9} /> : null}
			</group>
			{/* ninho */}
			<Mae q={q} s={s} />
			{[[-1.9, -1.4], [2.1, -1.2], [-0.4, -2.3]].map(([x, y], i) => (
				<group key={i} position={[NINHO + x, Y + y, 0.2]} scale={0.55}>
					<Voce humor="feliz" q={q + i * 31} s={0} />
				</group>
			))}
			{/* dentinhos em colher (lupa) */}
			{s > T.dentes - 0.2 && s < T.sete ? (
				<group position={[NINHO + 1.4, Y + 3.9, 0.6]}>
					<Toro raio={1.55} tubo={0.14} c="#ffd23f" brilho={0.7} />
					<Esf p={[0, 0, -0.3]} raio={1.5} escala={[1, 1, 0.08]} c="#3a1f2b" />
					{Array.from({length: 5}).map((_, i) => (
						<group key={i} position={[-1 + i * 0.5, Math.abs(i - 2) * 0.12, 0]}>
							<Cil p={[0, 0.25, 0]} raio={0.07} alt={0.6} c="#ffffff" brilho={0.3} />
							<Esf p={[0, -0.16, 0]} raio={0.19} escala={[1, 1.25, 0.5]} c="#ffffff" brilho={0.3} />
						</group>
					))}
				</group>
			) : null}
			{raspando
				? Array.from({length: 16}).map((_, i) => {
						const u = (rnd(i, 7) + q * 0.018) % 1;
						return <Caixa key={i} p={[NINHO + 1.6 + (rnd(i, 8) - 0.5) * 2.6 - u, Y + 1.4 - u * 2.4, 0.9]} r={[u * 6, i, u * 4]} t={[0.3, 0.2, 0.04]} c="#cbbcff" brilho={0.5} />;
					})
				: null}
			{/* relógio dos 7 minutos */}
			{s > T.sete - 0.2 && s < T.dias ? (
				<group position={[NINHO + 1.6, Y + 4.1, 0.4]}>
					<Esf raio={1.2} escala={[1, 1, 0.15]} c="#ffffff" brilho={0.3} />
					<Toro raio={1.2} tubo={0.12} c="#1d1d1d" />
					<group rotation={[0, 0, -rampa(s, T.sete, T.dias) * Math.PI * 1.9]}><Caixa p={[0, 0.45, 0.22]} t={[0.14, 0.9, 0.05]} c="#e5484d" /></group>
				</group>
			) : null}
			{/* três dias */}
			{s > T.dias && s < T.estudo ? [0, 1, 2].map((i) => (s > T.dias + i * 0.45 ? <Esf key={i} p={[NINHO - 2 + i * 2, Y + 4.4, 0]} raio={0.6 + Math.sin(q * 0.15 + i) * 0.04} c="#ffd23f" brilho={1.1} /> : null)) : null}
			{s > T.estudo && s < T.cresce ? <Fluxo pts={[[NINHO - 2.6, Y + 1.6, 0.6], [NINHO - 1.2, Y + 0.7, 0.8], [NINHO + 0.4, Y + 0.1, 1.2]]} n={9} q={q} vel={0.012} raio={0.2} c="#ffffff" brilho={0.9} /> : null}
			{/* túneis */}
			<Tubo pts={[[44, Y, -1.6], [48, Y + 1.4, -1.6], [52, Y - 0.6, -1.6], [56, Y + 0.4, -1.6], [58, -4, -1.6], [58, 0.2, -1.6]]} raio={0.7} c="#1c100a" />
			{s > T.cresce && s < T.quintal ? Array.from({length: 14}).map((_, i) => <Pedra key={i} raio={0.16} c="#b98a5a" p={[53 + rnd(i, 11) * 5 - ((q * 0.05 + rnd(i, 12)) % 1) * 2, Y + (rnd(i, 13) - 0.5) * 2.6, 0.5]} />) : null}
			{/* superfície */}
			<Casa p={[63, 0, -4]} larg={5} luz />
			<Arvore p={[52.5, 0, -3]} e={1.2} />
			{[-2, 10, 21, 34, 45].map((x, i) => <Arvore key={x} p={[x, 0, -4]} e={0.9 + (i % 2) * 0.3} />)}
			<Nuvem p={[8, 9, -20]} e={2} />
			<Nuvem p={[50, 7, -20]} e={2.4} />
		</group>
	);
};

const perto = (de: number, dy = 0.9, z = 15): [number, V3, V3, number, 'g'] => [de, [1, dy, z], [0, 0.5, 0], 52, 'g'];
const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: () => ['#7cc6f5', '#dff3ff'],
	trajeto: TRAJ,
	escala: [[0, 1], [T.cresce, 1], [T.cresce + 1.6, 1.45], [T.fim - 1.4, 1.45], [T.fim, 1]],
	humor: [[0, 'assustada'], [T.voce, 'feliz'], [T.cobra, 'enjoada'], [T.anfibio, 'feliz'], [T.fome, 'assustada'], [T.comida, 'feliz'], [T.dias, 'aliviada'], [T.cresce, 'feliz']],
	camera: [
		[0, [2.5, -6.2, 13], [0, Y + 1, 0], 56],
		[T.voce, [-2, -7, 12], [0, Y + 0.6, 0], 52],
		[T.cobra + 0.4, [1.5, 1, 18], [0.8, 0.4, 0], 54, 'g'],
		[T.anfibio + 1.4, [0.5, 1, 15], [1.2, 0.3, 0], 52, 'g'],
		[T.familia + 1.8, [2, 2.4, 19], [1.4, 1.8, 0], 54, 'g'],
		[T.ela + 1.4, [-1, 0.8, 14], [1.4, 0.8, 0], 52, 'g'],
		[T.fome + 1.6, [2, 1.5, 19], [0, 0.9, 0], 54, 'g'],
		[T.comida + 0.8, [1, 1.4, 16], [0, 1.2, 0], 52, 'g'],
		[T.sete + 0.8, [-2, 1.8, 19], [0, 1.6, 0], 54, 'g'],
		[T.dias + 1, [2, 1.5, 20], [-0.4, 1.4, 0], 54, 'g'],
		[T.estudo + 1.2, [-3, 1, 16], [-0.6, 0.8, 0], 52, 'g'],
		perto(T.cresce + 2.2),
		[T.quintal, [-2, 0.5, 16], [0, 0.4, 0], 52, 'g'],
		[T.quintal + 1.8, [-2, 3, 22], [1.5, 2, 0], 54, 'g'],
		[T.fim - 1.4, [3, 3.4, 22], [1.5, 2, 0], 54, 'g'],
		[T.fim, [2.5, -6.2, 13], [0, Y + 1, 0], 56],
	],
	pilulas: [
		{texto: 'VOCÊ', de: T.voce + 0.2, ate: T.cobra, ponto: 'voce', cor: '#7c8fd0'},
		{texto: 'NÃO É COBRA', de: T.cobra + 0.3, ate: T.anfibio, ponto: [11, Y + 3.4, 0], cor: '#ff4a4a'},
		{texto: 'NEM MINHOCA', de: T.minhoca + 0.3, ate: T.anfibio, ponto: [10, Y - 1.8, 0], cor: '#ff4a4a'},
		{texto: 'PARENTE DO SAPO', de: T.anfibio + 1.6, ate: T.familia, ponto: [17, Y + 0.8, 0], cor: '#4fb35a'},
		{texto: 'Siphonops maria', de: T.dez + 1, ate: T.ela, ponto: [26.5, Y + 6.4, 0], cor: '#ff4a4a'},
		{texto: 'VIDRO DE MUSEU', de: T.ela + 0.4, ate: T.fome, ponto: [28.9, Y + 2.2, 0], cor: '#58c8ff'},
		{texto: 'SUA MÃE', de: T.mae + 0.2, ate: T.comida, ponto: [NINHO - 2.5, Y + 2.6, 0], cor: '#a690f5'},
		{texto: 'A PELE DELA', de: T.comida + 0.5, ate: T.prima, ponto: [NINHO + 2.6, Y + 1, 0], cor: '#cbbcff'},
		{texto: 'Siphonops annulatus', de: T.prima + 0.6, ate: T.dentes, ponto: [NINHO - 2.5, Y + 2.6, 0], cor: '#a690f5'},
		{texto: 'DENTES DE COLHER', de: T.dentes + 0.4, ate: T.sete, ponto: [NINHO + 1.4, Y + 5.4, 0.6], cor: '#ffd23f'},
		{texto: 'UNS 7 MINUTOS', de: T.sete + 0.4, ate: T.dias, ponto: [NINHO + 1.6, Y + 5.4, 0.4], cor: '#ffd23f'},
		{texto: '3 DIAS', de: T.dias + 0.5, ate: T.pele, ponto: [NINHO, Y + 5.2, 0], cor: '#ffd23f'},
		{texto: 'PELE NOVA', de: T.pele + 0.6, ate: T.estudo, ponto: [NINHO - 2.5, Y + 2.8, 0], cor: '#a690f5'},
		{texto: 'UM "LEITE"', de: T.leite + 0.1, ate: T.cresce, ponto: [NINHO - 1.4, Y + 1.8, 0.8], cor: '#ffffff'},
		{texto: 'CABEÇA DE CAPACETE', de: T.cabeca + 0.2, ate: T.quintal, ponto: 'voce', cor: '#c8b27a'},
	],
	titulos: [
		{texto: 'A TERRA\nDESABOU', de: 0, ate: T.cobra},
		{texto: 'COBRA?\nMINHOCA?', de: T.cobra, ate: T.familia},
		{texto: 'ESPÉCIE NOVA\nNO RIO', de: T.familia, ate: T.fome},
		{texto: 'A COMIDA\nÉ A MÃE', de: T.fome, ate: T.prima},
		{texto: 'COMO ELES\nCOMEM', de: T.prima, ate: T.estudo},
		{texto: 'E TEM\nLEITE', de: T.estudo, ate: T.cresce},
		{texto: 'HORA DE\nCAVAR', de: T.cresce, ate: T.quintal},
	],
	cta: {de: T.quintal, pergunta: 'Você dividiria o quintal\ncom uma família dessas?'},
};

export const peca = criarPeca(mundo);

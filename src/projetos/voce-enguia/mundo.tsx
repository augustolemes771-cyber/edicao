// "Você é uma enguia" (@lobaoooauauau): rio de outono na Europa, mar em corte (dia fundo, noite raso), Mar dos
// Sargaços, navio pescando larvas. Abre no escuro do destino e rebobina até o rio.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Arvore, Caixa, Cil, Esf, Pedra, Rosto, Toro, Tubo, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	voce: t('Você é uma'), passa: t('Passa anos'), outono: t('num outono'), prata: t('Você fica'), olhos: t('Seus olhos'), intest: t('Seu intestino'), gordura: t('Só resta'),
	noite: t('À noite'), mar: t('cai no'), nada: t('Nada por'), dia: t('De dia'), sobe: t('De noite'), destino: t('O destino'), estranha: t('E aqui'), ha: t('Há cerca'),
	desde: t('Desde então'), nunca: t('Mas ninguém'), ovo: t('Nem um'), navio: t('Em abril'), depois: t('Depois os'), novo: t('E tudo'), sera: t('Será que'), fim: t.total,
};
const DEST = 100;
const TRAJ: [number, V3][] = [
	[0, [DEST - 3, -9, 0]], [2.4, [DEST, -9, 0]], [T.voce, [-36, -2.5, 0]], [T.prata, [-30, -2.5, 0]], [T.noite, [-28, -2.5, 0]], [T.mar + 0.4, [4, -3, 0]], [T.nada + 1.8, [30, -5, 0]],
	[T.dia + 1.4, [42, -16, 0]], [T.sobe + 1.4, [56, -3, 0]], [T.destino + 1.6, [84, -6, 0]], [T.estranha, [DEST, -7, 0]], [T.navio, [DEST + 2, -8, 0]], [T.depois, [DEST + 2, -8, 0]],
	[T.depois + 1.6, [DEST + 3, -3, 0]], [T.novo + 1.2, [DEST - 14, -3, 0]], [T.sera, [DEST - 6, -8, 0]], [T.fim, [DEST - 3, -9, 0]],
];

const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	const p = s < 2.4 || s > T.prata + 0.3 ? 1 : 0;
	const cor = p ? '#b9c6d6' : '#8a7a3a';
	const barriga = p ? '#eef4fb' : '#d8c268';
	const olho = s < 2.4 ? 1.25 : 1 + suave(rampa(s, T.olhos, T.olhos + 0.8)) * 0.35;
	return (
		<group>
			{Array.from({length: 20}).map((_, i) => {
				const x = -0.3 - i * 0.26;
				const y = Math.sin(q * 0.3 - i * 0.55) * 0.3 * (i / 14);
				const r = 0.68 * (1 - i / 24);
				return (
					<group key={i} position={[x, y, -0.15]}>
						<Esf raio={r} c={cor} rug={p ? 0.3 : 0.8} metal={p ? 0.35 : 0.03} />
						<Esf p={[0, -r * 0.45, 0.1]} raio={r * 0.75} c={barriga} />
						{i > 3 ? <Caixa p={[0, r, 0]} t={[0.3, 0.2, 0.06]} c={cor} /> : null}
					</group>
				);
			})}
			<Esf raio={0.95} escala={[1.15, 0.95, 0.95]} c={cor} rug={p ? 0.3 : 0.8} metal={p ? 0.35 : 0.03} />
			<Rosto p={[0.2, 0.05, 0.92]} e={olho} humor={humor} q={q} />
			{/* o intestino encolhendo */}
			{s > T.intest && s < T.gordura + 1.5 ? (
				<group position={[-1.8, 0, 0.75]} scale={1 - 0.65 * suave(rampa(s, T.intest + 0.3, T.intest + 1.5))}>
					<Tubo pts={[[-0.9, 0.2, 0], [-0.5, -0.25, 0], [-0.1, 0.25, 0], [0.3, -0.25, 0], [0.7, 0.2, 0]]} raio={0.12} c="#ff8a9a" brilho={0.6} />
				</group>
			) : null}
			{s > T.gordura && s < T.noite ? <Esf p={[-1.6, -0.15, 0.6]} raio={0.45 + Math.sin(q * 0.15) * 0.04} c="#ffd23f" brilho={0.8} /> : null}
		</group>
	);
};

const Larva: React.FC<{p: V3; q: number; i: number; e?: number}> = ({p, q, i, e = 1}) => (
	<group position={[p[0], p[1] + Math.sin(q * 0.08 + i) * 0.25, p[2]]} rotation={[0, 0, Math.sin(q * 0.1 + i * 2) * 0.3]} scale={e}>
		<Esf raio={0.9} escala={[1, 0.35, 0.12]} c="#e8fbff" op={0.6} brilho={0.6} />
		<Esf p={[0.75, 0.05, 0.14]} raio={0.09} c="#10131c" />
	</group>
);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => (
	<group>
		{/* rio: margens, leito e outono */}
		<Caixa p={[-30, -7.5, -3]} t={[54, 2, 12]} c="#7a5c34" />
		<Caixa p={[-30, -11, -3]} t={[54, 5, 11.9]} c="#5a4022" />
		<Caixa p={[-30, 1.5, -8]} t={[54, 1.2, 4]} c="#5c8a3a" />
		{Array.from({length: 16}).map((_, i) => (
			<group key={i} position={[-55 + i * 3.3, 2, -8 - (i % 3)]}>
				<Cil p={[0, 0.8, 0]} raio={0.25} alt={1.6} c="#6a4224" />
				<Esf p={[0, 2.4 + rnd(i, 1), 0]} raio={1.2 + rnd(i, 2) * 0.6} c={s > T.outono - 0.3 || s < 2.4 ? ['#e8862a', '#d4521f', '#e8b43a'][i % 3] : '#4f9a3f'} />
			</group>
		))}
		{s > T.outono
			? Array.from({length: 40}).map((_, i) => <Caixa key={i} p={[-42 + rnd(i, 3) * 28 + Math.sin(q * 0.06 + i), 1.3 + ((rnd(i, 4) * 8 - q * 0.04 + 800) % 8), -2 - rnd(i, 5) * 4]} r={[q * 0.05 + i, i, 0]} t={[0.4, 0.3, 0.05]} c={i % 2 ? '#e8862a' : '#e8b43a'} />)
			: null}
		{Array.from({length: 46}).map((_, i) => {
			const x = -56 + i * 1.15;
			return <Tubo key={i} pts={[[x, -6.6, -2 - (i % 4)], [x + Math.sin(q * 0.07 + i) * 0.35, -5.2, -2 - (i % 4)], [x - Math.sin(q * 0.07 + i) * 0.25, -4.2 + rnd(i, 6), -2 - (i % 4)]]} raio={0.12} c="#3f8a4a" />;
		})}
		{Array.from({length: 30}).map((_, i) => <Pedra key={i} p={[-55 + rnd(i, 7) * 52, -6.4, -3 + rnd(i, 8) * 5]} raio={0.3 + rnd(i, 9) * 0.5} c="#8a8a7a" />)}
		{/* superfície */}
		<Caixa p={[40, 1.4, -3]} t={[200, 0.2, 12]} c="#8fe0ff" op={0.4} brilho={0.4} />
		{/* fundo do oceano */}
		<Caixa p={[74, -27, -4]} t={[140, 2, 14]} c="#2a2f45" />
		{Array.from({length: 60}).map((_, i) => <Pedra key={i} p={[5 + rnd(i, 10) * 130, -26, -8 + rnd(i, 11) * 8]} raio={0.6 + rnd(i, 12) * 1.6} c="#394064" />)}
		{/* plâncton: dá a sensação de viagem */}
		{Array.from({length: 320}).map((_, i) => <Esf key={i} raio={0.05 + rnd(i, 13) * 0.08} c={i % 5 ? '#bfeaff' : '#7affd0'} brilho={0.9} op={0.7} p={[-55 + rnd(i, 14) * 185, -25 + rnd(i, 15) * 25 + Math.sin(q * 0.04 + i) * 0.3, -9 + rnd(i, 16) * 8]} />)}
		{/* marcadores de distância */}
		{s > T.nada && s < T.destino
			? Array.from({length: 24}).map((_, i) => <Toro key={i} p={[12 + i * 3.2, -8 + Math.sin(i * 0.5) * 4, -6]} raio={0.4} tubo={0.09} c="#ffd23f" brilho={0.9} />)
			: null}
		{/* Mar dos Sargaços: algas boiando e os filhotes */}
		{Array.from({length: 130}).map((_, i) => <Pedra key={i} p={[DEST - 18 + rnd(i, 17) * 40, 1.2 + Math.sin(q * 0.08 + i) * 0.15, -6 + rnd(i, 18) * 7]} raio={0.3 + rnd(i, 19) * 0.55} c={i % 2 ? '#c99a2a' : '#a87a1c'} />)}
		{(s > T.ha && s < T.navio + 1) || s < 2.4 || s > T.sera
			? [0, 1, 2, 3, 4, 5, 6].map((i) => <Larva key={i} q={q} i={i} e={0.8} p={[DEST - 5 + i * 1.8, -4.4 - rnd(i, 20) * 1.2 - (i % 2) * 6.5, -1]} />)
			: null}
		{s > T.depois - 0.2 && s < T.sera ? [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <Larva key={i} q={q} i={i} p={[DEST + 7 - suave(rampa(s, T.depois, T.sera)) * 22 + i * 1.6 - 6, -2.2 - (i % 3) * 1.3, -0.5]} />) : null}
		{/* a busca: luzes e interrogações */}
		{(s > T.desde && s < T.navio) || s < 2.4 || s > T.sera
			? [-5.5, 6].map((dx, i) => (
					<group key={i} position={[DEST + dx, -5.2 + Math.sin(q * 0.07 + i * 3) * 0.6, -2]}>
						<Toro p={[0, 0.5, 0]} raio={0.6} tubo={0.17} arco={Math.PI * 1.35} r={[0, 0, -Math.PI * 0.3]} c="#ffd23f" brilho={0.9} />
						<Caixa p={[0, -0.35, 0]} t={[0.28, 0.55, 0.28]} c="#ffd23f" brilho={0.9} />
						<Esf p={[0, -1.05, 0]} raio={0.19} c="#ffd23f" brilho={0.9} />
					</group>
				))
			: null}
		{s > T.ovo - 0.2 && s < T.navio ? <Toro p={[DEST - 2, -11.5, 0]} raio={1} tubo={0.1} c="#ffffff" brilho={0.7} /> : null}
		{/* abertura: holofotes varrendo o escuro atrás de você */}
		{s < 2.4
			? [-1, 1].map((l) => (
					<group key={l} position={[DEST - 2 + l * 4, 1.4, -0.5]} rotation={[0, 0, Math.sin(s * 3.2 + l * 2) * 0.5]}>
						<Cil p={[0, -6.5, 0]} raio={3} topo={0.2} alt={13} c="#fff3b0" op={0.2} brilho={0.9} aberto />
						<Esf raio={0.45} c="#fff3b0" brilho={1.2} />
					</group>
				))
			: null}
		{/* navio com rede */}
		{s > T.navio - 0.5 && s < T.depois + 0.6 ? (
			<group position={[DEST - 6 + suave(rampa(s, T.navio, T.depois)) * 6, 2.6, -2]}>
				<Caixa t={[9, 1.8, 3]} c="#c8413a" />
				<Caixa p={[-1.5, 1.7, 0]} t={[3.4, 1.6, 2.4]} c="#f2f4f8" />
				<Cil p={[2.5, 2, 0]} raio={0.15} alt={2.6} c="#2b2f3a" />
				<Tubo pts={[[3.5, -0.5, 1.5], [3, -4, 2], [1.5, -8, 2]]} raio={0.07} c="#f4f4f4" />
				<Cil p={[0.4, -9, 2]} r={[0, 0, -1.2]} raio={1.5} topo={0.15} alt={3.6} c="#f4f4f4" op={0.3} aberto />
				{[0, 1, 2].map((i) => <Larva key={i} q={q} i={i} e={0.5} p={[0 + i * 0.5, -9 + i * 0.4, 2]} />)}
			</group>
		) : null}
	</group>
);

const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: (s) =>
		s < 2.4 ? ['#06284a', '#020b1c'] : s < T.mar ? (s > T.noite ? ['#123a5a', '#0a2a2a'] : ['#4fa6a0', '#1f5a4a']) : s > T.dia + 0.6 && s < T.sobe ? ['#0a3560', '#010712'] : s > T.sobe && s < T.destino + 1 ? ['#1a3a7a', '#06102e'] : s > T.estranha ? ['#1672a8', '#04203c'] : ['#1f8ac0', '#063058'],
	luz: (s) => (s < 2.4 || (s > T.noite && s < T.mar) || (s > T.sobe && s < T.destino) ? 0.7 : 1),
	trajeto: TRAJ,
	humor: [[0, 'assustada'], [T.voce, 'feliz'], [T.prata, 'assustada'], [T.intest, 'enjoada'], [T.noite, 'feliz'], [T.dia, 'tonta'], [T.destino, 'aliviada'], [T.nunca, 'feliz'], [T.navio, 'assustada'], [T.depois, 'aliviada']],
	camera: [
		[0, [2, 1, 21], [-1.5, 0.5, 0], 56, 'g'],
		[2.4, [1, 0.5, 17], [-1.5, 0, 0], 56, 'g'],
		[T.voce + 0.5, [1, 1.5, 17], [-1.5, 1, 0], 52, 'g'],
		[T.outono + 0.8, [3, 3, 25], [-1.5, 3, 0], 54, 'g'],
		[T.prata + 0.8, [1, 0.5, 11], [-0.6, 0, 0], 50, 'g'],
		[T.gordura + 0.5, [-2, 0.5, 13], [-1.8, 0, 0], 50, 'g'],
		[T.mar + 0.8, [-4, 1, 17], [-1, 0, 0], 56, 'g'],
		[T.dia + 1.2, [3, 4, 19], [-1.5, 0.5, 0], 56, 'g'],
		[T.sobe + 1.6, [2, -2, 19], [-1.5, 0.5, 0], 54, 'g'],
		[T.estranha + 0.5, [0, 1, 21], [-1, 0, 0], 54, 'g'],
		[T.nunca + 1, [-3, 2, 24], [0, -1, 0], 54, 'g'],
		[T.navio + 1, [2, 3, 30], [-2, 2.5, 0], 56, 'g'],
		[T.depois + 1.6, [-1, 0.5, 23], [-1.5, -0.5, 0], 54, 'g'],
		[T.sera + 0.5, [0, 0.5, 21], [-1.5, 0, 0], 54, 'g'],
		[T.fim, [2, 1, 21], [-1.5, 0.5, 0], 56, 'g'],
	],
	pilulas: [
		{texto: 'VOCÊ', de: T.voce + 0.2, ate: T.passa + 1, ponto: 'voce', cor: '#c99a2a'},
		{texto: 'CORPO PRATEADO', de: T.prata + 0.4, ate: T.olhos, ponto: 'voce', cor: '#b9c6d6'},
		{texto: 'OLHOS MAIORES', de: T.olhos + 0.2, ate: T.intest, ponto: 'voce', cor: '#58c8ff'},
		{texto: 'SEM COMER', de: T.intest + 0.4, ate: T.gordura, ponto: 'voce', cor: '#ff4a4a'},
		{texto: 'RESERVA DE GORDURA', de: T.gordura + 0.3, ate: T.noite, ponto: 'voce', cor: '#ffd23f'},
		{texto: '5.000 km OU MAIS', de: T.nada + 0.8, ate: T.dia, ponto: 'voce', cor: '#ffd23f'},
		{texto: 'DE DIA, NO FUNDO', de: T.dia + 0.8, ate: T.sobe, ponto: 'voce', cor: '#2f8fe0'},
		{texto: 'DE NOITE, SOBE', de: T.sobe + 0.4, ate: T.destino, ponto: 'voce', cor: '#ffffff'},
		{texto: 'MAR DOS SARGAÇOS', de: T.destino + 1, ate: T.estranha, ponto: 'voce', cor: '#c99a2a'},
		{texto: 'FILHOTES MINÚSCULOS', de: T.ha + 1.6, ate: T.desde, ponto: 'voce', cor: '#e8fbff'},
		{texto: 'NENHUM OVO', de: T.ovo + 0.1, ate: T.navio, ponto: 'voce', cor: '#ff4a4a'},
		{texto: 'ABRIL DE 2026', de: T.navio + 0.3, ate: T.depois, ponto: [DEST - 2, 5.4, -2], cor: '#c8413a'},
		{texto: 'FOLHAS DE VIDRO', de: T.depois + 1.4, ate: T.novo, ponto: 'voce', cor: '#e8fbff'},
	],
	titulos: [
		{texto: 'NINGUÉM VIU\nVOCÊ CHEGAR', de: 0, ate: T.voce},
		{texto: 'VOCÊ É UMA\nENGUIA', de: T.voce, ate: T.outono},
		{texto: 'A TRANSFORMAÇÃO', de: T.outono, ate: T.noite},
		{texto: 'A TRAVESSIA', de: T.noite, ate: T.estranha},
		{texto: 'O MISTÉRIO', de: T.estranha, ate: T.depois},
		{texto: 'A VOLTA', de: T.depois, ate: T.sera},
	],
	cta: {de: T.sera, pergunta: 'Um dia vão filmar\nesse momento?'},
};

export const peca = criarPeca(mundo);

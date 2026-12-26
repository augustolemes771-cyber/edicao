// "Você é uma bolinha da Mega da Virada" (@lobaoooauauau): estúdio-maquete. x: caixa lacrada → globo → parede de jogos → calendário.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Caixa, Cil, Esf, Pedra, Pessoa, Rosto, Toro, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	todo: t('Pelo menos'), caixa: t('Você dorme'), borracha: t('Você é de borracha'), vantagem: t('Nenhuma pode'), lacres: t('Abrem os'), globo: t('Você cai'), gira: t('O globo gira'),
	torcem: t('Milhões de'), seis: t('Só seis'), jogos: t('Quantos jogos'), seg: t('Imagine'), acertar: t('Acertar'), virada: t('E aqui vem'), saiu: t('Não importa'), chance: t('No próximo'),
	surpresa: t('Neste ano'), primeiro: t('É no dia'), ninguem: t('E se ninguém'), faria: t('O que você faria'), fim: t.total,
};
const AMAR = '#ffd23f';
const VERDE = '#1f9d63';
const CORES = ['#e5484d', '#ffcf3a', '#3fb0ff', '#3dbd6a', '#ff7ac8', '#ff9b3a', '#a78bfa', '#ffffff', '#8a5a3a', '#38d0c0'];
const G: V3 = [18, 6, 0];

const TRAJ: [number, V3][] = [
	[0, [0, 2.6, 0]], [T.lacres + 0.6, [0, 2.6, 0]], [T.globo + 0.4, [8, 11, 0]], [T.globo + 1.6, [18, 5, 1]], [T.gira + 1, [20, 8, 1]], [T.gira + 2.4, [16, 4, 2]], [T.torcem + 1, [19, 7.5, 1.5]],
	[T.seis, [17, 4.5, 2]], [T.jogos + 1, [32, 2, 3]], [T.virada, [34, 2, 3]], [T.surpresa, [34, 2, 3]], [T.surpresa + 2, [50, 1.6, 2]], [T.ninguem, [51, 1.6, 2]], [T.ninguem + 2.5, [64, 1.6, 2]], [T.fim, [64, 1.6, 2]],
];

const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	const gira = s > T.gira && s < T.seis;
	return (
		<group>
			<group rotation={[0, 0, gira ? q * 0.12 : 0]}>
				<Esf raio={1} c="#1f9d63" rug={0.4} />
				<Toro raio={0.98} tubo={0.08} r={[Math.PI / 2 - 0.5, 0, 0]} c="#ffffff" />
			</group>
			<Rosto p={[0, 0, 1.0]} e={0.95} humor={humor} q={q} />
		</group>
	);
};

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const abre = suave(rampa(s, T.lacres, T.lacres + 0.8));
	const roda = s > T.gira && s < T.seis + 2 ? 1 : 0.15;
	const acende = suave(rampa(s, T.jogos + 0.4, T.seg + 1));
	return (
		<group>
			{/* piso do estúdio */}
			<Caixa p={[32, -1, -4]} t={[100, 2, 18]} c="#1b2a55" />
			{Array.from({length: 40}).map((_, i) => (
				<Esf key={i} p={[-14 + i * 2.4, 0.15, 4.5]} raio={0.16} c={AMAR} brilho={(Math.floor(q / 9) + i) % 2 ? 1 : 0.25} />
			))}
			<Caixa p={[32, 9, -13]} t={[110, 24, 0.5]} c="#16224a" />
			{Array.from({length: 90}).map((_, i) => (
				<Pedra key={i} p={[-18 + rnd(i, 1) * 100, rnd(i, 2) * 19, -12.4]} raio={0.1 + rnd(i, 3) * 0.14} c={i % 3 ? '#ffe9a8' : '#8fb8ff'} brilho={0.9} />
			))}
			{/* caixa lacrada com as outras 59 */}
			<group position={[0, 0, 0]}>
				<Caixa p={[0, 0.3, 0]} t={[11, 0.6, 5]} c="#6b4a2f" />
				<Caixa p={[0, 1.6, -2.4]} t={[11, 2.2, 0.3]} c="#8a5f3a" />
				{[-5.5, 5.5].map((x) => (
					<Caixa key={x} p={[x, 1.4, 0]} t={[0.3, 2, 5]} c="#8a5f3a" />
				))}
				{Array.from({length: 59}).map((_, i) => (
					<Esf key={i} raio={0.42} c={CORES[i % 10]} p={[-4.8 + (i % 12) * 0.87, 1.0 + (i % 3) * 0.04, -1.9 + Math.floor(i / 12) * 0.88 - (Math.floor(i / 12) === 2 && Math.abs((i % 12) - 5.5) < 1.6 ? 0.5 : 0)]} />
				))}
				<group position={[0, 2.7, -2.4]} rotation={[-abre * 2.2, 0, 0]}>
					<Caixa p={[0, 0, 2.5]} t={[11.2, 0.15, 5]} c="#bfe6ff" op={0.18} />
					<Caixa p={[0, 0.12, 5]} t={[11.2, 0.3, 0.3]} c="#c9d2dd" />
				</group>
				{s < T.lacres + 0.2 ? [-3, 3].map((x) => <Caixa key={x} p={[x, 2.0, 2.6]} t={[0.9, 1.4, 0.15]} c="#e5484d" />) : null}
				<Pessoa p={[-7, 0, 0]} e={1.3} roupa="#3b4a6b" bracoD={abre * 1.8} />
				<Pessoa p={[7, 0, 0]} e={1.3} roupa="#6b3b5a" />
			</group>
			{/* globo */}
			<group position={G}>
				<Esf raio={5} c="#cfe9ff" op={0.12} />
				{[0, 1, 2, 3].map((i) => (
					<Toro key={i} r={[0, (i * Math.PI) / 4 + (roda > 0.5 ? q * 0.01 : 0), 0]} raio={5} tubo={0.07} c="#dfe7f2" />
				))}
				<Toro r={[Math.PI / 2, 0, 0]} raio={5} tubo={0.12} c={AMAR} />
				<Cil p={[0, -5.6, 0]} raio={2.4} topo={1} alt={1.8} c={AMAR} />
				{Array.from({length: 59}).map((_, i) => {
					const a = i * 2.39 + q * 0.09 * roda;
					const r = 1.2 + rnd(i, 4) * 3.1;
					const y = roda > 0.5 ? Math.sin(a * 1.3 + i) * 3.2 : -3.4 + rnd(i, 5) * 1.6;
					const rr = Math.min(r, Math.sqrt(Math.max(1, 20 - y * y)));
					return <Esf key={i} raio={0.42} c={CORES[i % 10]} p={[Math.cos(a) * rr, y, Math.sin(a) * rr * 0.7 - 0.6]} />;
				})}
				{/* as seis que saem */}
				{s > T.seis
					? [0, 1, 2, 3, 4, 5].map((i) => {
							const e = suave(rampa(s, T.seis + i * 0.18, T.seis + i * 0.18 + 0.4));
							return e > 0 ? <Esf key={i} raio={0.55 * e} c={CORES[i]} brilho={0.3} p={[-3.4 + i * 1.36, -7.2, 2]} /> : null;
						})
					: null}
			</group>
			{[9, 27].map((x, i) => (
				<group key={x}>
					{[0, 1, 2, 3].map((k) => (
						<Pessoa key={k} p={[x + k * 1.2 - 1.8, 0, -5 - (k % 2)]} roupa={CORES[(i * 4 + k) % 7]} bracoD={s > T.torcem ? 2.4 + Math.sin(q * 0.3 + k) * 0.4 : 0.2} bracoE={s > T.torcem ? 2.4 : 0.2} />
					))}
				</group>
			))}
			{/* parede de combinações: um único ponto dourado no meio de muitos */}
			<group position={[34, 0, -5]}>
				{Array.from({length: 28 * 20}).map((_, i) => {
					const x = (i % 28) * 0.62 - 8.4;
					const y = Math.floor(i / 28) * 0.62 + 0.6;
					const ligado = rnd(i, 7) < acende;
					return <Caixa key={i} p={[x, y, 0]} t={[0.45, 0.45, 0.3]} c={ligado ? '#5f86d8' : '#27366b'} brilho={ligado ? 0.35 : 0} />;
				})}
				{s > T.acertar ? <Pedra p={[1.4, 7, 0.6]} raio={0.55 + Math.sin(q * 0.3) * 0.1} c={AMAR} brilho={1.2} /> : null}
				{s > T.acertar ? <Toro p={[1.4, 7, 0.6]} raio={1.1 + ((q * 0.02) % 0.6)} tubo={0.07} c={AMAR} brilho={1} /> : null}
			</group>
			{/* sem memória: seis alturas iguais */}
			{s > T.saiu && s < T.surpresa
				? [0, 1, 2, 3, 4, 5].map((i) => {
						const e = suave(rampa(s, T.saiu + i * 0.2, T.saiu + i * 0.2 + 0.5));
						return (
							<group key={i} position={[30.6 + i * 1.36, 3.6, 2]}>
								<Caixa p={[0, e * 1.1, 0]} t={[0.8, e * 2.2 + 0.01, 0.5]} c={AMAR} />
								<Esf p={[0, e * 2.2 + 0.6, 0]} raio={0.45} c={CORES[i]} />
							</group>
						);
					})
				: null}
			{/* calendário e relógio: 1º de janeiro, 11 h */}
			<group position={[50, 0, -2]}>
				<Caixa p={[-3.2, 4, 0]} t={[4.2, 4.6, 0.4]} c="#ffffff" />
				<Caixa p={[-3.2, 6, 0.25]} t={[4.2, 0.9, 0.2]} c="#e5484d" />
				<Caixa p={[-3.2, 3.6, 0.35]} t={[0.55, 2.6, 0.15]} c="#1d1d1d" />
				<Caixa p={[-3.6, 4.5, 0.35]} r={[0, 0, 0.7]} t={[0.9, 0.45, 0.15]} c="#1d1d1d" />
				<group position={[3.2, 4.4, 0]}>
					<Cil r={[Math.PI / 2, 0, 0]} raio={2.5} alt={0.4} c="#ffffff" lados={32} />
					<Toro p={[0, 0, 0.25]} raio={2.5} tubo={0.18} c={AMAR} />
					<group rotation={[0, 0, Math.PI / 6]}>
						<Caixa p={[0, 0.65, 0.3]} t={[0.22, 1.3, 0.1]} c="#1d1d1d" />
					</group>
					<Caixa p={[0, 0.95, 0.35]} t={[0.14, 1.9, 0.1]} c="#e5484d" />
				</group>
			</group>
			{/* prêmio: monte de moedas que vai para a quina */}
			<group position={[64, 0, -2]}>
				{Array.from({length: 120}).map((_, i) => {
					const cai = suave(rampa(s, T.ninguem + rnd(i, 9) * 3, T.ninguem + rnd(i, 9) * 3 + 0.8));
					const col = i % 15;
					return <Cil key={i} raio={0.55} alt={0.2} c={AMAR} brilho={0.25} p={[(col % 5) * 1.3 - 2.6 + (col >= 10 ? 0.6 : 0), 0.15 + Math.floor(i / 15) * 0.23 + (1 - cai) * 12, -Math.floor(col / 5) * 1.1]} />;
				})}
				<Pessoa p={[-4.6, 0, 1]} e={1.2} roupa={VERDE} bracoD={2.6} bracoE={2.6} />
				<Pessoa p={[4.6, 0, 1]} e={1.2} roupa="#3fb0ff" bracoD={2.6} bracoE={2.6} />
			</group>
			{/* confete */}
			{Array.from({length: 70}).map((_, i) => {
				const u = (((rnd(i, 11) + q * 0.004) % 1) + 1) % 1;
				return <Caixa key={i} p={[-8 + rnd(i, 12) * 80, 18 * (1 - u), -7 + rnd(i, 13) * 4]} r={[q * 0.1 + i, i, 0]} t={[0.22, 0.12, 0.04]} c={CORES[i % 10]} brilho={0.4} />;
			})}
		</group>
	);
};

const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: () => ['#0d1636', '#2b3f82'],
	trajeto: TRAJ,
	humor: [[0, 'feliz'], [T.lacres, 'assustada'], [T.gira, 'tonta'], [T.torcem, 'assustada'], [T.seis, 'enjoada'], [T.jogos, 'feliz'], [T.acertar, 'assustada'], [T.virada, 'feliz'], [T.faria, 'aliviada']],
	camera: [
		[0, [1, 2.5, 10], [0, 0, 0], 46, 'g'],
		[T.todo + 1, [-2, 4, 12], [0, 0, 0], 48, 'g'],
		[T.caixa + 1.5, [0, 8, 13], [0, -0.5, -1], 50, 'g'],
		[T.borracha + 1, [2, 1.5, 8], [0, 0, 0], 44, 'g'],
		[T.vantagem + 1.5, [-3, 6, 12], [0, 0, -1], 50, 'g'],
		[T.globo + 1.8, [18, 8, 22], [18, 5, 0], 50],
		[T.gira + 2, [-3, 1, 9], [0, 0, 0], 50, 'g'],
		[T.torcem + 1, [13, 7, 24], [18, 4, 0], 52],
		[T.seis + 1.4, [18, 2, 24], [18, 2, 0], 52],
		[T.jogos + 1.4, [-1, 4, 14], [0, 1.5, 0], 50, 'g'],
		[T.seg + 1.5, [34, 7, 22], [34, 5, -3], 54],
		[T.acertar + 1.6, [36, 7, 14], [35, 6, -4], 50],
		[T.virada + 1, [1, 2, 9], [0, 0.2, 0], 46, 'g'],
		[T.saiu + 1.8, [0, 3, 15], [0, 2, 0], 52, 'g'],
		[T.chance + 1.5, [-3, 3, 14], [0, 1.8, 0], 52, 'g'],
		[T.surpresa + 2.2, [0, 4, 14], [0, 1.6, 0], 52, 'g'],
		[T.primeiro + 1.5, [2.5, 3, 15], [1.5, 2.2, -2], 54, 'g'],
		[T.ninguem + 2.8, [0, 5, 14], [0, 1, -1], 52, 'g'],
		[T.faria + 0.5, [-2, 3, 12], [0, 0.6, 0], 48, 'g'],
		[T.fim, [1, 2.5, 10], [0, 0, 0], 46, 'g'],
	],
	pilulas: [
		{texto: 'VOCÊ', de: 0.4, ate: T.caixa, ponto: 'voce', cor: VERDE},
		{texto: 'CAIXA LACRADA', de: T.caixa + 0.6, ate: T.borracha, ponto: 'voce', cor: '#e5484d'},
		{texto: 'BORRACHA MACIÇA', de: T.borracha + 0.5, ate: T.vantagem, ponto: 'voce', cor: VERDE},
		{texto: 'MESMO PESO E TAMANHO', de: T.vantagem, ate: T.lacres, ponto: 'voce', cor: AMAR},
		{texto: '60 BOLINHAS', de: T.gira + 1, ate: T.torcem, ponto: 'voce', cor: AMAR},
		{texto: 'SÓ 6 SAEM', de: T.seis + 0.2, ate: T.jogos, ponto: [18, -0.4, 2], cor: '#e5484d'},
		{texto: '50.063.860 JOGOS', de: T.jogos + 2, ate: T.seg, ponto: 'voce', cor: '#5f86d8'},
		{texto: '≈ 579 DIAS', de: T.seg + 2.2, ate: T.acertar, ponto: 'voce', cor: '#5f86d8'},
		{texto: '1 SEGUNDO CERTO', de: T.acertar + 2, ate: T.virada, ponto: [35.4, 7.8, -4.4], cor: AMAR},
		{texto: 'SEM MEMÓRIA', de: T.virada + 0.6, ate: T.saiu, ponto: 'voce', cor: '#e5484d'},
		{texto: 'CHANCE IGUAL', de: T.chance + 1, ate: T.surpresa, ponto: 'voce', cor: AMAR},
		{texto: '1º DE JANEIRO, 11 H', de: T.primeiro + 0.4, ate: T.ninguem, ponto: [50, 7.6, -2], cor: '#e5484d'},
		{texto: 'NÃO ACUMULA', de: T.ninguem + 2.4, ate: T.faria, ponto: 'voce', cor: VERDE},
	],
	titulos: [
		{texto: 'VOCÊ É UMA\nBOLINHA', de: 0, ate: T.caixa},
		{texto: 'MEGA DA\nVIRADA', de: T.caixa, ate: T.lacres},
		{texto: 'O SORTEIO', de: T.lacres, ate: T.jogos},
		{texto: 'A SUA\nCHANCE', de: T.jogos, ate: T.virada},
		{texto: 'A VIRADA', de: T.virada, ate: T.surpresa},
		{texto: 'DATA NOVA', de: T.surpresa, ate: T.faria},
	],
	cta: {de: T.faria + 0.3, pergunta: 'O que você faria\ncom esse dinheiro?'},
};

export const pecaMega = criarPeca(mundo);

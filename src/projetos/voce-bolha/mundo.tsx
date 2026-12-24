// "Você é uma bolha de champanhe" (@lobaoooauauau): uma mesa de réveillon em corte. A garrafa gigante em x=0, a taça
// em x=16 (líquido de y=0 a y=16, fibra no fundo) e, acima dela, o nariz e o brinde.
import React from 'react';
import {criarPeca, hermite, tempos, type Mundo} from '../../pecas/voce/motor';
import {Bloco, Caixa, Cil, Esf, Fluxo, Pessoa, Rosto, Toro, Tubo, lim01, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	vida: t('E a sua vida'),
	antes: t('Mas antes'),
	diss: t('Dissolvido'),
	garrafa: t('dentro de uma garrafa'),
	pressao: t('A pressão aqui'),
	pneu: t('Mais que o dobro'),
	meia: t('Meia-noite'),
	rolha: t('A rolha voa'),
	despenca: t('A pressão despenca'),
	sair: t('Você quer sair'),
	sozinho: t('Mas não consegue'),
	precisa: t('Precisa de um'),
	fibra: t('uma fibra'),
	ar: t('Dentro dela'),
	gas: t('O gás entra'),
	nasce: t('e nasce você'),
	trinta: t('Um ponto desses'),
	sobe: t('Agora você sobe'),
	engorda: t('você engorda'),
	maior: t('Maior'),
	cheiro: t('Junto'),
	milhao: t('Uma taça pode'),
	cima: t('Lá em cima'),
	estoura: t('você estoura'),
	trabalho: t('E esse é'),
	gotas: t('Você joga'),
	aroma: t('o aroma chega'),
	brinde: t('Ou seja'),
	qual: t('Qual vai'),
	segue: t('E segue'),
	fim: t.total,
};

const AMAR = '#ffd23f';
const LIQ = '#f0b93a';
const VIDRO = '#cfeaff';
const VERDE = '#1f5b3a';
const CHEIRO = '#ff7ac8';
const SUP = 16; // superfície da taça

const TRAJ: [number, V3][] = [
	[0, [0, 6, 0.5]],
	[T.antes, [0, 6, 0.5]],
	[T.diss + 0.8, [-0.6, 4, 0]],
	[T.pressao, [0.6, 4.6, 0]],
	[T.meia, [0, 5, 0]],
	[T.sair, [0, 9.4, 0]],
	[T.sozinho + 0.4, [0.3, 12.4, 0.5]],
	[T.precisa + 1.4, [16.8, 6, 0.5]],
	[T.fibra + 1, [16.2, 1.9, 0.5]],
	[T.nasce, [16, 1.7, 0.5]],
	[T.trinta + 1.5, [16, 2.4, 0.5]],
	[T.sobe, [16, 3, 0.5]],
	[T.maior, [16.3, 6.5, 0.5]],
	[T.cheiro + 1, [15.8, 9.4, 0.5]],
	[T.milhao + 1.5, [16.2, 11.8, 0.5]],
	[T.cima, [16, 13.5, 0.5]],
	[T.estoura, [16, SUP, 0.5]],
	[T.fim, [16, SUP, 0.5]],
];

const Bolha: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q}) => (
	<group>
		<Esf raio={0.95} c="#fff6c8" op={0.6} brilho={0.85} />
		<Toro raio={0.97} tubo={0.07} c="#ffffff" brilho={0.8} />
		<Esf p={[-0.45, 0.5, 0.7]} raio={0.18} escala={[1, 0.7, 0.4]} c="#ffffff" brilho={1.2} />
		<Rosto p={[0, 0, 0.96]} e={1} humor={humor} q={q} />
	</group>
);

// Pontinhos de gás dissolvido tremendo dentro de um retângulo.
const Gas: React.FC<{x: number; y0: number; y1: number; meia: number; n: number; q: number; k: number}> = ({x, y0, y1, meia, n, q, k}) => (
	<>
		{Array.from({length: n}).map((_, i) => (
			<Esf key={i} p={[x + (rnd(i, k) - 0.5) * meia * 2 + Math.sin(q * 0.05 + i) * 0.15, y0 + rnd(i, k + 1) * (y1 - y0) + Math.cos(q * 0.04 + i * 2) * 0.15, -0.5 - rnd(i, k + 2) * 0.6]} raio={0.06 + rnd(i, k + 3) * 0.05} c="#fff6c8" brilho={0.8} />
		))}
	</>
);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const voo = lim01((s - T.rolha) / 1.4);
	const estourou = s >= T.estoura + 0.1;
	const u = s - (T.estoura + 0.1);
	const brinde = suave(rampa(s, T.brinde, T.brinde + 1.2));
	return (
		<group>
			{/* mesa e fundo de festa */}
			<Bloco x={16} larg={80} topo={-3} frente={3} fundo={-16} cor="#7a2f4a" camadas={['#5e2339', '#4a1c2e', '#3a1624']} pedras={false} />
			{Array.from({length: 130}).map((_, i) => (
				<Esf key={i} p={[-18 + rnd(i, 1) * 68, -2 + rnd(i, 2) * 30, -12 - rnd(i, 3) * 5]} raio={(0.08 + rnd(i, 4) * 0.18) * (Math.floor(q / 11 + i) % 5 ? 1 : 1.5)} c={i % 3 ? '#ffe27a' : '#8fd0f5'} brilho={1.2} />
			))}
			{/* garrafa em corte: fundo escuro, líquido e contorno */}
			<Caixa p={[0, 2.5, -1.8]} t={[7, 11, 0.3]} c={VERDE} />
			<Caixa p={[0, 9.5, -1.8]} t={[2.2, 3.4, 0.3]} c={VERDE} />
			<Caixa p={[0, 2.5, -0.9]} t={[6.8, 10.8, 1.2]} c={LIQ} op={0.3} />
			<Caixa p={[0, 9, -0.9]} t={[2, 2.6, 1.2]} c={LIQ} op={0.3} />
			{[-3.5, 3.5].map((x) => (
				<Cil key={x} p={[x, 2.5, -0.6]} raio={0.22} alt={11} c={VERDE} />
			))}
			<Caixa p={[0, -3, -0.6]} t={[7.4, 0.4, 2]} c={VERDE} />
			{[-1, 1].map((l) => (
				<group key={l}>
					<Caixa p={[l * 2.35, 8.2, -0.6]} r={[0, 0, l * 0.72]} t={[3.4, 0.4, 1.2]} c={VERDE} />
					<Cil p={[l * 1.2, 10, -0.6]} raio={0.18} alt={2.4} c={VERDE} />
				</group>
			))}
			<Caixa p={[0, 1, -1.6]} t={[5, 3, 0.1]} c="#f4e6c0" />
			<Caixa p={[0, 1.6, -1.52]} t={[3.4, 0.35, 0.05]} c="#8a6a2c" />
			<Caixa p={[0, 0.6, -1.52]} t={[2.4, 0.2, 0.05]} c="#8a6a2c" />
			<Gas x={0} y0={-2.4} y1={8} meia={3} n={s > T.despenca ? 50 : 90} q={q} k={3} />
			{/* rolha voando */}
			<group position={[voo * 5, 11.6 + voo * 14 - voo * voo * 3, -0.6]} rotation={[0, 0, -voo * 7]}>
				<Cil raio={0.95} topo={1.15} alt={1.4} c="#c99a63" lados={14} />
				<Toro p={[0, 0.3, 0]} r={[Math.PI / 2, 0, 0]} raio={1.15} tubo={0.07} c="#c9c9d4" />
			</group>
			{s > T.rolha && s < T.sair + 1
				? Array.from({length: 36}).map((_, i) => {
						const v = lim01((s - T.rolha) / 2);
						return <Esf key={i} p={[(rnd(i, 7) - 0.5) * 7 * v, 11 + rnd(i, 8) * 5 * v - v * v * 2, -0.4 + rnd(i, 9)]} raio={0.22 * (1 - v) + 0.04} c={i % 3 ? '#fff6c8' : '#ffffff'} brilho={1} />;
					})
				: null}
			{/* medidor de pressão */}
			<group position={[3.4, 7, 0.6]}>
				<Cil r={[Math.PI / 2, 0, 0]} raio={1.1} alt={0.3} c="#ffffff" lados={28} />
				<Toro raio={1.1} tubo={0.12} c="#2b3650" />
				<group rotation={[0, 0, 2 - suave(rampa(s, T.pressao, T.pressao + 1)) * 3.6 + suave(rampa(s, T.despenca, T.despenca + 0.5)) * 3.4 + Math.sin(q * 0.4) * 0.04]}>
					<Caixa p={[0, 0.42, 0.25]} t={[0.14, 0.85, 0.08]} c="#e5484d" />
				</group>
			</group>
			{/* pneu para comparar */}
			{s > T.pneu - 0.2 && s < T.meia ? (
				<group position={[-2.6, 1.6, 2]} scale={suave(rampa(s, T.pneu - 0.2, T.pneu + 0.3))} rotation={[0, 0, -q * 0.03]}>
					<Toro raio={1.2} tubo={0.5} c="#1d1d1d" />
					<Cil r={[Math.PI / 2, 0, 0]} raio={0.7} alt={0.5} c="#b9c0ca" lados={10} />
					{[0, 1, 2].map((i) => (
						<Caixa key={i} r={[0, 0, (i * Math.PI) / 3]} p={[0, 0, 0.3]} t={[1.3, 0.18, 0.05]} c="#6b7488" />
					))}
				</group>
			) : null}
			{/* o fio servido até a taça */}
			{s > T.sozinho && s < T.fibra + 1 ? (
				<>
					<Tubo pts={[[0.3, 11.4, -0.6], [6, 15, -0.6], [12, 14, -0.6], [15.5, 9, -0.6]]} raio={0.3} c={LIQ} op={0.6} />
					<Fluxo pts={[[0.3, 11.4, -0.3], [6, 15, -0.3], [12, 14, -0.3], [15.5, 9, -0.3]]} n={26} q={q} raio={0.14} c="#fff6c8" espalha={0.3} />
				</>
			) : null}

			{/* taça em corte */}
			<Caixa p={[16, 8, -2.2]} t={[7.6, 16.4, 0.2]} c="#a9701a" />
			<Caixa p={[16, 8, -1]} t={[7.4, 16, 1.4]} c={LIQ} op={0.35} />
			<Caixa p={[16, SUP, -0.6]} t={[7.6, 0.14, 1.8]} c="#fff6c8" brilho={0.6} />
			{[-3.8, 3.8].map((x) => (
				<Cil key={x} p={[16 + x, 9, -0.4]} raio={0.14} alt={18.4} c={VIDRO} op={0.8} brilho={0.3} />
			))}
			<Caixa p={[16, -0.2, -0.4]} t={[7.8, 0.3, 2]} c={VIDRO} />
			<Cil p={[16, -1.6, -0.6]} raio={0.25} alt={2.6} c={VIDRO} />
			<Cil p={[16, -2.85, -0.6]} raio={2.2} alt={0.25} c={VIDRO} lados={24} />
			<Gas x={16} y0={0.6} y1={15.4} meia={3.4} n={90} q={q} k={11} />
			{/* a fibra oca com o restinho de ar */}
			<Tubo pts={[[13.6, 0.4, 0], [15, 0.9, 0.2], [16, 0.7, 0.4], [17.4, 1.2, 0.2], [18.6, 0.8, 0]]} raio={0.3} c="#f4f1e6" op={0.6} brilho={0.2} />
			<Esf p={[16, 0.72 + suave(rampa(s, T.gas, T.nasce)) * 0.3, 0.6]} raio={0.22 + suave(rampa(s, T.gas, T.nasce)) * 0.25 + Math.sin(q * 0.2) * 0.03} c="#ffffff" brilho={0.9} op={0.8} />
			{s > T.gas - 0.2 && s < T.nasce + 0.5
				? Array.from({length: 14}).map((_, i) => {
						const v = (((q * 0.02 + i / 14) % 1) + 1) % 1;
						const a = i * 2.4;
						return <Esf key={i} p={[16 + Math.cos(a) * 2.4 * (1 - v), 1 + Math.abs(Math.sin(a)) * 2 * (1 - v), 0.7]} raio={0.1} c={AMAR} brilho={1.2} />;
					})
				: null}
			{/* o trem de bolhas saindo da fibra */}
			{s > T.nasce ? <Fluxo pts={[[17.2, 1.3, 0], [17.5, 6, 0], [17.3, 11, 0], [17.6, SUP, 0]]} n={24} q={q} vel={0.008} raio={0.2} c="#fff6c8" /> : null}
			{/* o cheiro subindo junto */}
			{s > T.cheiro && s < T.estoura
				? [0, 1, 2, 3, 4, 5].map((i) => {
						const m = [0, 1, 2].map((c) => hermite(TRAJ.map(([a, v]) => [a, v[c]]), s - 0.1 - i * 0.12)) as V3;
						return <Esf key={i} p={[m[0] + Math.sin(q * 0.2 + i * 2) * 0.8, m[1] - 0.9 - i * 0.1, 0.8]} raio={0.16} c={CHEIRO} brilho={1.2} />;
					})
				: null}
			{/* um milhão de irmãs */}
			{s > T.milhao && s < T.brinde
				? Array.from({length: 150}).map((_, i) => {
						const v = (((rnd(i, 21) + (s - T.milhao) * (0.08 + rnd(i, 22) * 0.1)) % 1) + 1) % 1;
						const aparece = suave(rampa(s, T.milhao + rnd(i, 23) * 1.4, T.milhao + rnd(i, 23) * 1.4 + 0.4));
						const x = 12.6 + rnd(i, 24) * 6.8;
						return <Esf key={i} p={[x, 0.6 + v * 15.2, -0.8 + rnd(i, 25) * 0.6]} raio={(0.09 + v * 0.17) * aparece + 0.001} c="#ffffff" brilho={0.7} op={0.85} />;
					})
				: null}
			{/* estouro: gotinhas e aroma até o nariz */}
			{estourou
				? Array.from({length: 46}).map((_, i) => {
						const v = (((u * 0.45 + rnd(i, 31)) % 1) + 1) % 1;
						const abre = lim01(u / 0.8);
						return <Esf key={i} p={[16 + (rnd(i, 32) - 0.5) * 6 * v * abre, SUP + v * 5.2 * abre - v * v * 1.2, 0.4 + (rnd(i, 33) - 0.5)]} raio={0.15 * (1 - v) + 0.04} c={s > T.aroma && i % 2 ? CHEIRO : '#ffe9a0'} brilho={1.2} />;
					})
				: null}
			{estourou && u < 0.8 ? <Toro p={[16, SUP + 0.1, 0.4]} r={[Math.PI / 2, 0, 0]} raio={0.6 + u * 3.5} tubo={0.12 * (1 - u)} c="#ffffff" brilho={1.2} /> : null}
			{/* o nariz (um rosto de boneco cheirando) */}
			{s > T.gotas - 0.5 ? (
				<group position={[20.4, 20.6, -0.3]} scale={suave(rampa(s, T.gotas - 0.5, T.gotas + 0.2))}>
					<Esf raio={2} c="#e8b48c" />
					<Esf p={[0, 0.9, -0.3]} raio={2} escala={[1, 0.75, 1]} c="#4a2f1d" />
					<Esf p={[-1.35, -0.45, 1.6]} raio={0.55} escala={[0.8, 0.75, 1]} c="#e2a57c" />
					{[-0.7, 0.4].map((x) => (
						<Toro key={x} p={[x, 0.2, 1.95]} raio={0.25} tubo={0.06} arco={Math.PI} c="#1b2233" />
					))}
					<Toro p={[-0.2, -0.9, 1.85]} r={[0, 0, Math.PI]} raio={0.4} tubo={0.08} arco={Math.PI} c="#3a1f2b" />
				</group>
			) : null}
			{/* o brinde */}
			{s > T.brinde - 0.3 ? (
				<group position={[16, 24.5, -3]}>
					{[-1, 1].map((l) => (
						<group key={l} position={[l * (3.6 - brinde * 2.4), 0, 0]} rotation={[0, 0, l * 0.3]}>
							<Cil p={[0, 1, 0]} raio={0.7} topo={1} alt={2} c={VIDRO} op={0.45} brilho={0.3} />
							<Cil p={[0, 0.7, 0]} raio={0.65} topo={0.85} alt={1.3} c={LIQ} brilho={0.4} />
							<Cil p={[0, -0.8, 0]} raio={0.12} alt={1.6} c={VIDRO} />
							<Cil p={[0, -1.65, 0]} raio={0.8} alt={0.15} c={VIDRO} />
						</group>
					))}
					{brinde > 0.9
						? Array.from({length: 24}).map((_, i) => {
								const a = i * 2.4;
								const r = 1 + (((q * 0.03 + i / 24) % 1) + 1) % 1 * 3;
								return <Esf key={i} p={[Math.cos(a) * r, 2 + Math.sin(a) * r, 0]} raio={0.15} c={i % 2 ? AMAR : '#ffffff'} brilho={1.4} />;
							})
						: null}
				</group>
			) : null}
			<Pessoa p={[9, -3, -5]} e={2} roupa="#ffffff" bracoD={2.2} />
			<Pessoa p={[24, -3, -5]} e={2} roupa="#f4f1e6" cabelo="#1d1d1d" bracoE={2.2} />
		</group>
	);
};

const mundo: Mundo = {
	personagem: Bolha,
	cenario: Cenario,
	ceu: () => ['#0b0f2e', '#3a2a6a'],
	luz: () => 0.92,
	trajeto: TRAJ,
	escala: [
		[0, 1.1],
		[T.antes, 1.1],
		[T.diss + 0.8, 0.95],
		[T.precisa, 0.8],
		[T.fibra + 1, 0.3],
		[T.ar, 0.001],
		[T.nasce - 0.2, 0.001],
		[T.nasce + 0.5, 0.6],
		[T.sobe, 0.65],
		[T.maior + 1, 1.2],
		[T.estoura, 1.45],
		[T.estoura + 0.15, 0.001],
		[T.fim, 0.001],
	],
	humor: [
		[0, 'feliz'],
		[T.vida, 'assustada'],
		[T.diss, 'tonta'],
		[T.pressao, 'enjoada'],
		[T.rolha, 'assustada'],
		[T.sozinho, 'enjoada'],
		[T.nasce, 'feliz'],
		[T.cima, 'assustada'],
	],
	camera: [
		[0, [1.5, 0.8, 10], [0, 0, 0], 46, 'g'],
		[T.antes + 0.5, [-2, 1, 14], [0, 0, 0], 46, 'g'],
		[T.garrafa + 0.8, [1, 4, 27], [0, 4, 0], 48],
		[T.pressao + 1, [3, 6, 22], [1, 5, 0], 48],
		[T.pneu + 1, [-4, 4, 22], [-1, 3.5, 0], 48],
		[T.meia + 0.8, [2, 9, 24], [0, 9, 0], 48],
		[T.despenca + 1, [-2, 11, 22], [0, 10, 0], 50],
		[T.sozinho + 0.8, [6, 11, 32], [7, 9, 0], 52],
		[T.fibra + 1.2, [1.5, 1, 11], [0, 0, 0], 46, 'g'],
		[T.ar + 0.8, [-1.2, 1, 7], [0, -0.6, 0], 44, 'g'],
		[T.gas + 0.8, [1, 0.6, 6.4], [0, -0.6, 0], 44, 'g'],
		[T.nasce + 0.4, [0.6, 0.8, 8], [0, -0.2, 0], 46, 'g'],
		[T.trinta + 2, [-2.5, 1.5, 14], [0.6, 0.8, 0], 46, 'g'],
		[T.sobe + 1, [1, -2, 10], [0, 0.4, 0], 46, 'g'],
		[T.maior + 0.6, [-2, -0.5, 13], [0, 0, 0], 48, 'g'],
		[T.cheiro + 1.2, [2, -1, 11], [0, -0.4, 0], 46, 'g'],
		[T.milhao + 1.6, [16, 9, 34], [16, 8.5, 0], 50],
		[T.cima + 0.8, [1.5, 1.8, 11], [0, 0.3, 0], 46, 'g'],
		[T.estoura + 0.4, [16, 19, 17], [16, 17.5, 0], 48],
		[T.gotas + 1.2, [14, 20, 22], [17.4, 19, 0], 48],
		[T.aroma + 1, [18, 21, 17], [18.4, 19.8, 0], 46],
		[T.brinde + 1.2, [16, 23, 23], [16, 23.5, -2], 50],
		[T.qual + 0.6, [12, 18, 32], [16, 18, -1], 52],
		[T.fim, [18, 14, 40], [15, 14, -1], 52],
	],
	pilulas: [
		{texto: 'VOCÊ', de: 0.4, ate: T.antes, ponto: 'voce', cor: LIQ},
		{texto: 'GÁS DISSOLVIDO', de: T.diss, ate: T.pressao, ponto: 'voce', cor: LIQ},
		{texto: 'PRESSÃO: ≈ 5 ATM', de: T.pressao + 0.6, ate: T.pneu, ponto: [3.4, 8.3, 0.6], cor: '#e5484d'},
		{texto: '2× O PNEU DE UM CARRO', de: T.pneu + 0.3, ate: T.meia, ponto: [-2.4, 3.4, 2], cor: '#1d1d1d'},
		{texto: 'ROLHA: +50 km/h', de: T.rolha + 0.5, ate: T.sair, ponto: [2, 15, 0], cor: '#c99a63'},
		{texto: 'FIBRA NA TAÇA', de: T.fibra + 0.8, ate: T.ar, ponto: [17.6, 1.6, 0.4], cor: '#b9a77a'},
		{texto: 'AR PRESO', de: T.ar + 0.6, ate: T.nasce, ponto: [16, 1.4, 0.6], cor: '#8fd0f5'},
		{texto: 'NASCEU!', de: T.nasce + 0.2, ate: T.trinta, ponto: 'voce', cor: '#3dbd6a'},
		{texto: 'ATÉ ≈ 30 POR SEGUNDO', de: T.trinta + 0.6, ate: T.sobe, ponto: [17.4, 4.6, 0], cor: LIQ},
		{texto: 'CRESCENDO', de: T.engorda, ate: T.maior, ponto: 'voce', cor: '#3dbd6a'},
		{texto: 'AROMA', de: T.cheiro + 0.6, ate: T.milhao, ponto: 'voce', cor: CHEIRO},
		{texto: '≈ 1 MILHÃO DE BOLHAS', de: T.milhao + 1.2, ate: T.cima, ponto: [16, 7, 0], cor: LIQ},
		{texto: 'POP!', de: T.estoura + 0.2, ate: T.gotas, ponto: [16, 18.4, 0], cor: '#e5484d'},
		{texto: 'GOTINHAS COM AROMA', de: T.gotas + 0.8, ate: T.brinde, ponto: [14.6, 20, 0.5], cor: CHEIRO},
	],
	titulos: [
		{texto: 'VOCÊ É UMA BOLHA\nDE CHAMPANHE', de: 0, ate: 4.4},
		{texto: 'PRESA NA GARRAFA', de: T.diss, ate: T.meia},
		{texto: 'MEIA-NOITE', de: T.meia, ate: T.sair},
		{texto: 'O NASCIMENTO', de: T.precisa, ate: T.sobe},
		{texto: 'A SUBIDA', de: T.sobe, ate: T.cima},
		{texto: 'O ÚLTIMO\nTRABALHO', de: T.trabalho, ate: T.brinde},
		{texto: 'O BRINDE COMEÇA\nEM VOCÊ', de: T.brinde, ate: T.qual},
	],
	cta: {de: T.qual + 0.3, pergunta: 'Qual vai ser o seu\npedido na virada?'},
};

export const pecaBolha = criarPeca(mundo);

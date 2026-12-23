// "Você é um fogo de Réveillon" (@lobaoooauauau): uma maquete só. A balsa com os tubos em x=0 (mar em corte), o céu
// logo acima até y=34 e a praia com a multidão e os prédios a partir de x=16.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Bloco, Caixa, Cil, Esf, Nuvem, Pedra, Pessoa, Rosto, Toro, lim01, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);

const T = {
	fora: t('Por fora'),
	dentro: t('Por dentro'),
	cada: t('Cada estrela'),
	metal: t('um metal'),
	tubo: t('Colocam'),
	mar: t('no meio do mar'),
	meia: t('Meia-noite'),
	explode: t('explode'),
	pavio: t('um pavio'),
	relogio: t('É o seu relógio'),
	sobe: t('Você sobe'),
	centro: t('Quando o fogo'),
	abre: t('você se abre'),
	voam: t('As estrelas voam'),
	segredo: t('E o segredo'),
	estroncio: t('Quem tem'),
	bario: t('Bário'),
	sodio: t('Sódio'),
	cobre: t('E cobre'),
	calor: t('O calor'),
	devolvem: t('Quando eles devolvem'),
	embaixo: t('Lá embaixo'),
	primeiro: t('primeiro ela vê'),
	luz: t('A luz chega'),
	som: t('O som vem'),
	estrondo: t('Quando o seu estrondo'),
	existe: t('já não existe'),
	qual: t('Qual cor'),
	segue: t('E segue'),
	fim: t.total,
};

const ALTO: V3 = [6, 30, 0];
const VERM = '#ff3b4d';
const VERDE = '#3dff8a';
const AMAR = '#ffd23f';
const AZUL = '#3f8bff';

// A bomba: casca de papelão com uma janela em corte mostrando as estrelas, e o pavio em cima.
const Bomba: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	const corte = suave(rampa(s, T.dentro - 0.2, T.dentro + 0.5)) * (1 - suave(rampa(s, T.tubo - 0.4, T.tubo)));
	const queima = lim01((s - T.explode) / (T.abre - T.explode));
	return (
		<group>
			<Esf raio={0.95} c="#c99a63" op={corte > 0.3 ? 0.32 : 1} />
			<Toro r={[Math.PI / 2, 0, 0]} raio={0.96} tubo={0.06} c="#8a5a2c" />
			{corte > 0.3
				? Array.from({length: 22}).map((_, i) => {
						const a = i * 2.4;
						const r = 0.25 + (i % 3) * 0.2;
						return <Esf key={i} p={[Math.cos(a) * r, Math.sin(a) * r - 0.1, 0.25 + rnd(i, 2) * 0.3]} raio={0.13} c="#2b2b33" brilho={s > T.metal ? 0.1 : 0} />;
					})
				: null}
			<Rosto p={[0, corte > 0.3 ? 0.25 : 0.05, 0.95]} e={0.95} humor={humor} q={q} />
			{/* pavio de retardo: vai encurtando */}
			<Cil p={[0, 0.95 + 0.4 * (1 - queima * 0.8), 0]} raio={0.09} alt={0.8 * (1 - queima * 0.8)} c="#f4e6c0" lados={7} />
			{s > T.explode && s < T.abre ? (
				<>
					<Pedra p={[0, 0.98 + 0.8 * (1 - queima * 0.8), 0]} raio={0.2 + Math.sin(q * 1.4) * 0.07} c="#ffb52e" brilho={1.6} />
					{[0, 1, 2, 3, 4].map((i) => (
						<Esf key={i} p={[Math.sin(q * 0.9 + i * 2) * 0.4, 1.1 + 0.8 * (1 - queima * 0.8) + Math.cos(q * 0.7 + i) * 0.3, 0]} raio={0.06} c="#fff3b0" brilho={1.6} />
					))}
				</>
			) : null}
		</group>
	);
};

// Esfera de estrelas de uma cor, abrindo a partir do centro.
const Estouro: React.FC<{centro: V3; raio: number; n: number; cor: string; s: number; de: number; ate: number; q: number; g?: number; k: number}> = ({centro, raio, n, cor, s, de, ate, q, g = 0.35, k}) => {
	if (s < de || s > ate) return null;
	const u = s - de;
	const abre = 1 - Math.exp(-u * 2.6);
	const some = 1 - rampa(s, ate - 0.8, ate);
	return (
		<group>
			{Array.from({length: n}).map((_, i) => {
				const y = 1 - (2 * (i + 0.5)) / n;
				const r = Math.sqrt(1 - y * y);
				const a = i * 2.39996 + k;
				const f = raio * abre * (0.75 + rnd(i, k) * 0.3);
				const pos: V3 = [centro[0] + Math.cos(a) * r * f, centro[1] + y * f - g * u * u * 0.25, centro[2] + Math.sin(a) * r * f * 0.5];
				const pisca = (Math.floor(q / 3) + i) % 7 ? 1 : 0.5;
				return (
					<group key={i}>
						<Esf p={pos} raio={0.19 * some * pisca + 0.001} c={cor} brilho={1.3} />
						<Esf p={[centro[0] + (pos[0] - centro[0]) * 0.82, centro[1] + (pos[1] - centro[1]) * 0.82, pos[2] * 0.82]} raio={0.09 * some + 0.001} c={cor} brilho={1} />
					</group>
				);
			})}
		</group>
	);
};

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const atomo = s > T.calor - 0.2 && s < T.embaixo;
	const salta = (Math.sin((s - T.calor) * 3.2) + 1) / 2;
	const onda = lim01((s - T.som) / (T.estrondo + 0.4 - T.som));
	const flash = s > T.abre && s < T.abre + 0.35;
	return (
		<group>
			{/* mar em corte */}
			<Bloco x={-12} larg={52} topo={-6} frente={4} fundo={-14} cor="#d9b56c" camadas={['#c79f58', '#a98445']} />
			<Caixa p={[-12, -3.2, -6]} t={[52, 5.6, 0.4]} c="#0f3f68" />
			<Caixa p={[-12, -3, -1]} t={[52, 5.6, 9]} c="#1f7fb0" op={0.3} />
			{Array.from({length: 33}).map((_, i) => (
				<Caixa key={i} p={[-37 + i * 1.6, -0.2 + Math.sin(q * 0.08 + i * 0.8) * 0.16, 3.4]} t={[1.5, 0.2, 0.5]} c={i % 2 ? '#bfe9fb' : '#5fb8dc'} brilho={0.3} />
			))}
			{/* balsa e tubos */}
			<Caixa p={[0, 0.15, 0]} t={[9, 0.7, 4]} c="#4a5266" />
			<Caixa p={[0, 0.55, 0]} t={[9.2, 0.15, 4.2]} c="#ffcf3a" />
			{[-2.8, -1.4, 1.4, 2.8].map((x) => (
				<Cil key={x} p={[x, 1.5, -0.6]} raio={0.55} alt={2} c="#2b3650" lados={12} />
			))}
			{/* o seu tubo, em corte na frente */}
			<Cil p={[0, 1.9, 0]} raio={1.15} alt={2.6} c="#8fa0c8" op={s > T.tubo - 0.5 ? 0.28 : 0.001} />
			<Toro p={[0, 3.2, 0]} r={[Math.PI / 2, 0, 0]} raio={1.15} tubo={0.09} c="#2b3650" />
			{/* carga de lançamento */}
			<Cil p={[0, 0.85, 0]} raio={0.8} alt={0.45} c="#3c3c44" />
			{s > T.explode - 0.1 && s < T.explode + 1.3
				? Array.from({length: 26}).map((_, i) => {
						const v = lim01((s - T.explode + 0.1) / 1.1);
						return <Pedra key={i} raio={(0.45 - v * 0.35) * (0.5 + rnd(i, 1))} c={i % 3 ? '#ffb52e' : '#b9c0ca'} brilho={i % 3 ? 1.3 : 0.2} p={[(rnd(i, 2) - 0.5) * 4 * v, 1.4 + rnd(i, 3) * 4 * v, (rnd(i, 4) - 0.5) * 2 * v]} />;
					})
				: null}
			<Pessoa p={[-3.9, 0.6, 1]} e={0.95} roupa="#ff9b33" bracoD={s > T.meia && s < T.explode + 1 ? 1.7 : 0.3} />
			<Caixa p={[-3.1, 1, 1.3]} t={[0.7, 0.8, 0.5]} c="#20242e" />
			<Esf p={[-3.1, 1.48, 1.3]} raio={0.18} c={VERM} brilho={s > T.meia ? 1.5 : 0.2} />

			{/* rastro da subida */}
			{s > T.explode && s < T.abre
				? Array.from({length: 34}).map((_, i) => {
						const u = suave(rampa(s, T.explode, T.abre));
						const k = u - i * 0.016;
						if (k < 0.04) return null;
						return <Esf key={i} p={[ALTO[0] * k + (rnd(i, q % 7) - 0.5) * 0.3, 2 + (ALTO[1] - 2) * k - 1.1, -0.2]} raio={0.22 * (1 - i / 36)} c={i % 3 ? '#ffb52e' : '#fff3b0'} brilho={1.3} />;
					})
				: null}
			{/* régua de altura */}
			{s > T.sobe - 0.3 && s < T.abre + 0.5
				? [5, 9, 13, 17, 21, 25, 29].map((y) => <Caixa key={y} p={[1.5, y, -5]} t={[y % 2 ? 2 : 1, 0.1, 0.1]} c="#8fa0c8" brilho={0.7} />)
				: null}

			{/* o estouro: branco primeiro, depois cada metal com a sua cor */}
			{flash ? <Esf p={[ALTO[0], ALTO[1], -1]} raio={3 * (1 - (s - T.abre) / 0.35) + 0.01} c="#ffffff" brilho={1.5} /> : null}
			<Estouro k={1} centro={ALTO} raio={5.5} n={90} cor="#fff3d0" s={s} de={T.abre} ate={T.estroncio + 0.4} q={q} />
			<Estouro k={2} centro={[3.4, 33, 0]} raio={2.6} n={55} cor={VERM} s={s} de={T.estroncio} ate={T.calor + 0.3} q={q} g={0.12} />
			<Estouro k={3} centro={[8.8, 33, -0.5]} raio={2.6} n={55} cor={VERDE} s={s} de={T.bario} ate={T.calor + 0.3} q={q} g={0.12} />
			<Estouro k={4} centro={[3.4, 27.2, 0.5]} raio={2.6} n={55} cor={AMAR} s={s} de={T.sodio} ate={T.calor + 0.3} q={q} g={0.12} />
			<Estouro k={5} centro={[8.8, 27.2, 0]} raio={2.6} n={55} cor={AZUL} s={s} de={T.cobre} ate={T.calor + 0.3} q={q} g={0.12} />

			{/* átomo: ganha energia e devolve em luz */}
			{atomo ? (
				<group position={[6, 30, 0]}>
					<Pedra raio={0.9} c="#ff9b33" brilho={0.6} r={[q * 0.03, q * 0.04, 0]} />
					<Toro raio={2} tubo={0.05} c="#8fa0c8" brilho={0.8} />
					<Toro raio={3.2} tubo={0.05} c="#8fa0c8" brilho={0.8} />
					<Esf p={[Math.cos(q * 0.14) * (2 + salta * 1.2), Math.sin(q * 0.14) * (2 + salta * 1.2), 0.2]} raio={0.38} c={AZUL} brilho={1.4} />
					{s > T.devolvem
						? [0, 1, 2].map((i) => {
								const u = ((q * 0.03 + i / 3) % 1 + 1) % 1;
								return <Toro key={i} p={[0, 0, 0.3]} raio={0.5 + u * 3.8} tubo={0.09 * (1 - u) + 0.01} c={[VERM, AMAR, VERDE][i]} brilho={1.3} />;
							})
						: null}
				</group>
			) : null}
			{/* para a multidão: o mesmo estouro, visto de longe, repetindo */}
			<Estouro k={6} centro={ALTO} raio={6} n={80} cor={VERM} s={s} de={T.embaixo + 0.3} ate={T.luz + 0.3} q={q} />
			<Estouro k={7} centro={ALTO} raio={6} n={80} cor={AZUL} s={s} de={T.luz} ate={T.estrondo + 0.6} q={q} />
			<Estouro k={8} centro={[0, 24, -3]} raio={5} n={60} cor={VERDE} s={s} de={T.qual} ate={T.fim + 1} q={q} />
			<Estouro k={9} centro={[13, 27, -5]} raio={4.5} n={60} cor={AMAR} s={s} de={T.qual + 0.7} ate={T.fim + 1} q={q} />
			<Estouro k={10} centro={[20, 20, -6]} raio={4} n={50} cor={VERM} s={s} de={T.segue - 0.5} ate={T.fim + 1} q={q} />
			{/* as últimas brasas, quando você já não existe */}
			{s > T.estrondo && s < T.qual + 1
				? Array.from({length: 70}).map((_, i) => {
						const u = s - T.estrondo;
						return <Esf key={i} p={[ALTO[0] + (rnd(i, 1) - 0.5) * 12, ALTO[1] + 6 - rnd(i, 2) * 9 - u * (0.6 + rnd(i, 3)), (rnd(i, 4) - 0.5) * 4]} raio={0.14 * (1 - rampa(s, T.existe, T.qual + 1) * 0.75) * ((Math.floor(q / 4) + i) % 5 ? 1 : 0.4)} c={i % 3 ? '#ffb52e' : '#fff3b0'} brilho={1.2} />;
					})
				: null}
			{/* a onda do som descendo devagar até a praia */}
			{onda > 0 && onda < 1
				? [0, 1, 2].map((i) => {
						const u = onda - i * 0.08;
						if (u <= 0) return null;
						return <Toro key={i} p={[ALTO[0], ALTO[1], -0.5]} raio={u * 33} tubo={0.16} c="#ffffff" brilho={0.9} op={0.75} />;
					})
				: null}

			{/* praia, multidão e prédios */}
			<Bloco x={44} larg={56} topo={0.2} frente={4} fundo={-14} cor="#f0d494" camadas={['#e8c781', '#d9b56c', '#c79f58', '#a98445']} />
			{Array.from({length: 44}).map((_, i) => {
				const pulo = s > T.estrondo + 0.3 ? Math.abs(Math.sin(q * 0.25 + i)) * 0.35 : 0;
				return <Pessoa key={i} p={[17 + (i % 11) * 1.15 + rnd(i, 1) * 0.4, 0.2 + pulo, 2.2 - Math.floor(i / 11) * 1.5]} e={0.8} roupa={['#ffffff', '#ffffff', '#f4f1e6', AMAR, '#dfefff'][i % 5]} cabelo={['#4a2f1d', '#1d1d1d', '#a0602f'][i % 3]} bracoD={s > T.embaixo ? 2.4 + Math.sin(q * 0.15 + i) * 0.3 : 0.3} bracoE={s > T.estrondo ? 2.4 : 0.3} />;
			})}
			{Array.from({length: 9}).map((_, i) => {
				const h = 6 + rnd(i, 4) * 6;
				return (
					<group key={i} position={[18 + i * 4.2, 0, -10]}>
						<Caixa p={[0, h / 2, 0]} t={[3.4, h, 2]} c={['#39436e', '#2f3a63', '#465080'][i % 3]} />
						{Array.from({length: Math.floor(h) * 2}).map((_, j) => (
							<Caixa key={j} p={[-0.7 + (j % 2) * 1.4, 0.8 + Math.floor(j / 2) * 0.9, 1.05]} t={[0.6, 0.4, 0.05]} c={rnd(j, i) > 0.45 ? '#ffe27a' : '#1d2745'} brilho={0.6} />
						))}
					</group>
				);
			})}
			{Array.from({length: 190}).map((_, i) => (
				<Esf key={i} p={[-40 + rnd(i, 1) * 100, 5 + rnd(i, 2) * 46, -20 - rnd(i, 3) * 6]} raio={(0.05 + rnd(i, 4) * 0.08) * (Math.floor(q / 9 + i) % 6 ? 1 : 1.6)} c="#ffffff" brilho={1.4} />
			))}
			{[-16, 14, 34].map((x, i) => (
				<Nuvem key={x} p={[x + Math.sin(q * 0.004 + i) * 2, 15 + i * 3, -19]} e={0.8} />
			))}
		</group>
	);
};

const mundo: Mundo = {
	personagem: Bomba,
	cenario: Cenario,
	ceu: (s) => (s > T.abre && s < T.abre + 1 ? ['#1a2350', '#4a5590'] : ['#050a20', '#1c2f66']),
	luz: (s) => (s > T.abre && s < T.abre + 1 ? 1 : 0.8),
	trajeto: [
		[0, [0, 4.6, 1]],
		[T.tubo - 0.4, [0, 4.6, 1]],
		[T.tubo + 1, [0, 2.1, 0]],
		[T.explode, [0, 2.1, 0]],
		[T.pavio - 0.2, [0.9, 7.5, 0]],
		[T.sobe, [2, 12, 0]],
		[T.centro, [4.8, 25, 0]],
		[T.abre, [ALTO[0], ALTO[1], 0]],
		[T.fim, [ALTO[0], ALTO[1], 0]],
	],
	escala: [
		[0, 1],
		[T.abre, 1],
		[T.abre + 0.15, 0.001],
		[T.fim, 0.001],
	],
	humor: [
		[0, 'feliz'],
		[T.cada, 'aliviada'],
		[T.tubo, 'assustada'],
		[T.meia, 'feliz'],
		[T.explode, 'assustada'],
		[T.sobe, 'tonta'],
		[T.centro, 'assustada'],
	],
	estica: [
		[0, 0],
		[T.explode, 0],
		[T.explode + 0.3, 0.55],
		[T.sobe, 0.25],
		[T.abre - 0.2, 0],
	],
	camera: [
		[0, [1.8, 5.6, 12], [0, 4.6, 0], 42],
		[T.fora + 0.6, [-1.6, 5.2, 10], [0, 4.6, 0], 42],
		[T.dentro + 1, [0.8, 5, 8], [0, 4.5, 0], 42],
		[T.metal + 0.6, [-1, 4.8, 9], [0, 4.5, 0], 42],
		[T.tubo + 1.2, [3, 5, 17], [0, 1.8, 0], 46],
		[T.mar + 0.6, [-5, 7, 24], [0, 0.5, 0], 48],
		[T.meia + 0.8, [-3, 3.6, 16], [-0.8, 2.4, 0], 46],
		[T.explode, [1.5, 3, 15], [0, 2.8, 0], 46],
		[T.pavio + 0.4, [1.5, 0.5, 11], [0, 0.5, 0], 46, 'g'],
		[T.relogio + 0.6, [-2, 1.5, 9], [0, 0.4, 0], 44, 'g'],
		[T.sobe + 0.6, [3, -3, 15], [0, -0.5, 0], 48, 'g'],
		[T.centro + 0.6, [-2, 0, 14], [0, 0.3, 0], 46, 'g'],
		[T.abre, [6, 30, 20], [6, 30, 0], 46],
		[T.voam + 1.2, [5, 29, 27], [6, 30, 0], 48],
		[T.estroncio + 0.8, [5, 31.5, 26], [5.2, 31, 0], 48],
		[T.cobre + 0.8, [7, 29, 31], [6, 30, 0], 48],
		[T.calor + 0.8, [5, 30.5, 19], [6, 30, 0], 46],
		[T.devolvem + 1.5, [7.5, 29.5, 17], [6, 30, 0], 46],
		[T.embaixo + 1.4, [23, 6, 22], [23, 4, 0], 48],
		[T.primeiro + 0.6, [19, 7, 34], [13, 14, -2], 52],
		[T.som + 1, [20, 9, 46], [11, 16, -2], 52],
		[T.estrondo + 1, [25, 5, 24], [22, 5, -1], 48],
		[T.existe + 0.6, [8, 27, 24], [6, 28, 0], 48],
		[T.qual + 0.8, [15, 8, 40], [9, 14, -3], 52],
		[T.fim, [19, 9, 46], [10, 15, -3], 52],
	],
	pilulas: [
		{texto: 'VOCÊ', de: 0.4, ate: T.fora, ponto: 'voce', cor: VERM},
		{texto: 'CASCA DE PAPELÃO', de: T.fora + 0.6, ate: T.dentro, ponto: 'voce', cor: '#c99a63'},
		{texto: 'ESTRELAS', de: T.dentro + 0.8, ate: T.cada + 1.2, ponto: 'voce', cor: '#2b2b33'},
		{texto: 'BALSA NO MAR', de: T.mar, ate: T.meia, ponto: [3, 0.8, 2], cor: '#3fb0ff'},
		{texto: 'CARGA DE LANÇAMENTO', de: T.meia + 0.8, ate: T.pavio, ponto: [0, 0.9, 1], cor: '#ffb52e'},
		{texto: 'PAVIO DE RETARDO', de: T.pavio, ate: T.sobe, ponto: 'voce', cor: '#ff9b33'},
		{texto: 'CENTENAS DE METROS', de: T.sobe + 0.6, ate: T.abre, ponto: 'voce', cor: '#8fa0c8'},
		{texto: 'ESTRÔNCIO', de: T.estroncio + 0.4, ate: T.calor, ponto: [3.4, 34, 0], cor: VERM},
		{texto: 'BÁRIO', de: T.bario + 0.3, ate: T.calor, ponto: [8.8, 34, -0.5], cor: VERDE},
		{texto: 'SÓDIO', de: T.sodio + 0.3, ate: T.calor, ponto: [3.4, 27.6, 0.5], cor: AMAR},
		{texto: 'COBRE', de: T.cobre + 0.3, ate: T.calor, ponto: [8.8, 27.6, 0], cor: AZUL},
		{texto: 'ÁTOMO COM ENERGIA', de: T.calor + 0.4, ate: T.devolvem, ponto: [6, 32.6, 0], cor: '#ff9b33'},
		{texto: 'DEVOLVE EM LUZ', de: T.devolvem + 0.4, ate: T.embaixo, ponto: [6, 32.6, 0], cor: VERDE},
		{texto: 'A LUZ: NA HORA', de: T.luz, ate: T.som, ponto: ALTO, cor: AZUL},
		{texto: 'O SOM: 340 m/s', de: T.som + 0.4, ate: T.estrondo + 0.4, ponto: [10, 18, 0], cor: '#3c4352'},
		{texto: 'BOOM!', de: T.estrondo + 0.7, ate: T.existe + 0.4, ponto: [22, 4, 2], cor: VERM},
	],
	titulos: [
		{texto: 'VOCÊ É UM FOGO\nDE RÉVEILLON', de: 0, ate: 4},
		{texto: 'POR DENTRO', de: T.dentro, ate: T.tubo},
		{texto: 'MEIA-NOITE', de: T.meia, ate: T.pavio},
		{texto: 'A SUBIDA', de: T.sobe, ate: T.abre},
		{texto: 'O SEGREDO\nDAS CORES', de: T.segredo, ate: T.embaixo},
		{texto: 'VER ANTES\nDE OUVIR', de: T.embaixo, ate: T.qual},
	],
	cta: {de: T.segue - 1.4, pergunta: 'Qual cor você quer\nver na virada?'},
};

export const pecaFogo = criarPeca(mundo);

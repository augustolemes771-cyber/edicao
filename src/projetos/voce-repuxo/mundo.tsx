// "Você é um banhista" (@lobaoooauauau): uma praia-maquete vista em corte. x = ao longo da praia, z negativo = mar
// aberto. Canal fundo em x=0 entre dois bancos de areia; guarda-vidas em x=14.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Caixa, Cil, Esf, Fluxo, Nuvem, Pedra, Pessoa, Rosto, Toro, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	armadilha: t('É a armadilha'),
	embaixo: t('Embaixo de você'),
	ondas: t('As ondas empurram'),
	voltar: t('E essa água'),
	falha: t('Ela encontra'),
	retorno: t('Isso é'),
	pe: t('Você tenta'),
	percebe: t('Quando percebe'),
	chegar: t('Ela pode chegar'),
	instinto: t('E o seu instinto'),
	contra: t('Nadar contra'),
	virada: t('Aqui vem'),
	fundo: t('Ela não te puxa'),
	pare: t('Então pare'),
	braco: t('Levante o braço'),
	lado: t('Se souber'),
	canal: t('até sair'),
	depois: t('Depois'),
	empurram: t('Elas te empurram'),
	melhor: t('E o melhor'),
	sentiu: t('Você já sentiu'),
	fim: t.total,
};

const AGUA = '#2bb3dc';
const AREIA = '#e9cf8f';
const AMAR = '#ffd23f';
const VERM = '#e5484d';
const VERDE = '#3dbd6a';

const TRAJ: [number, V3][] = [
	[0, [0, 0.4, -5]],
	[T.armadilha, [0, 0.4, -5.4]],
	[T.retorno, [0, 0.4, -6]],
	[T.pe + 1, [0, 0.4, -7]],
	[T.percebe + 1.5, [0, 0.4, -12]],
	[T.instinto, [0, 0.4, -20]],
	[T.instinto + 1.8, [0, 0.4, -18.5]],
	[T.contra + 2.5, [0, 0.4, -21]],
	[T.pare, [0, 0.4, -25]],
	[T.lado + 0.8, [0, 0.4, -25]],
	[T.canal + 1, [10, 0.4, -24]],
	[T.depois + 0.4, [11, 0.4, -20]],
	[T.melhor, [11, 0.4, -3]],
	[T.fim, [11, 0.4, -2]],
];

const Banhista: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	const acena = s > T.braco && s < T.lado;
	const nada = (s > T.instinto && s < T.virada) || (s > T.lado + 0.8 && s < T.melhor);
	const rema = nada ? q * 0.35 : Math.sin(q * 0.1) * 0.3;
	return (
		<group>
			{/* cabeça grande */}
			<Esf p={[0, 0.55, 0]} raio={0.72} c="#e8b48c" />
			<Esf p={[0, 0.98, -0.12]} raio={0.72} escala={[1.02, 0.6, 1]} c="#4a2f1d" />
			<Rosto p={[0, 0.48, 0.7]} e={0.82} humor={humor} q={q} />
			<Cil p={[0, -0.55, 0]} raio={0.5} topo={0.42} alt={0.95} c="#ff7a2a" />
			{[-1, 1].map((l) => {
				const levanta = acena && l > 0;
				const ang = levanta ? l * (2.7 + Math.sin(q * 0.35) * 0.3) : l * (1.5 + (nada ? Math.sin(rema + (l > 0 ? Math.PI : 0)) * 0.9 : Math.sin(q * 0.1) * 0.15));
				return (
					<group key={l} position={[l * 0.48, -0.2, 0]} rotation={[0, 0, ang]}>
						<Cil p={[0, -0.55, 0]} raio={0.14} alt={1.1} c="#e8b48c" />
						<Esf p={[0, -1.15, 0]} raio={0.19} c="#e8b48c" />
					</group>
				);
			})}
			{[-1, 1].map((l) => (
				<group key={l} position={[l * 0.22, -1, 0]} rotation={[Math.sin(q * (nada ? 0.5 : 0.16) + l * 1.5) * 0.5, 0, l * 0.12]}>
					<Cil p={[0, -0.45, 0]} raio={0.15} alt={0.95} c="#2f3b8a" />
				</group>
			))}
			{/* anel de espuma na linha d'água */}
			<Toro p={[0, -0.4, 0]} r={[Math.PI / 2, 0, 0]} raio={1.05 + Math.sin(q * 0.15) * 0.08} tubo={0.06} c="#ffffff" op={0.8} brilho={0.6} />
		</group>
	);
};

// Setinha deitada apontando para a direção dada (ângulo no chão).
const Seta: React.FC<{p: V3; a: number; c: string; e?: number}> = ({p, a, c, e = 1}) => (
	<group position={p} rotation={[0, a, 0]} scale={e}>
		<Cil r={[Math.PI / 2, 0, 0]} raio={0.55} topo={0.02} alt={1.1} c={c} brilho={0.8} lados={4} />
		<Caixa p={[0, 0, -0.85]} t={[0.3, 0.2, 0.8]} c={c} brilho={0.8} />
	</group>
);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const mostra = suave(rampa(s, T.ondas - 0.3, T.ondas + 0.6));
	const nome = suave(rampa(s, T.retorno, T.retorno + 0.8));
	return (
		<group>
			{/* praia */}
			<Caixa p={[0, -2, 8]} t={[90, 4.6, 16]} c={AREIA} />
			<Caixa p={[0, -5, 8.05]} t={[90, 1.4, 16]} c="#c9a45f" />
			{Array.from({length: 90}).map((_, i) => (
				<Pedra key={i} p={[-30 + rnd(i, 1) * 60, 0.35, 1.2 + rnd(i, 2) * 8]} raio={0.08 + rnd(i, 3) * 0.14} c={i % 3 ? '#f6e3b0' : '#c9a45f'} />
			))}
			{[-9, -3, 6, 20].map((x, i) => (
				<group key={x} position={[x, 0.3, 4 + (i % 2) * 2]}>
					<Cil p={[0, 1.3, 0]} raio={0.1} alt={2.6} c="#ffffff" />
					<Cil p={[0, 2.8, 0]} raio={1.8} topo={0.05} alt={0.8} c={i % 2 ? '#3fb0ff' : '#ff7ac8'} lados={8} />
					<Pessoa p={[1.6, 0, 0.4]} e={0.8} roupa={i % 2 ? '#3dbd6a' : '#ffcf3a'} />
				</group>
			))}
			{/* torre do guarda-vidas com bandeira */}
			<group position={[14.6, 0.3, 1.8]}>
				{[-1, 1].map((l) => (
					<Caixa key={l} p={[l * 0.9, 1.4, 0]} r={[0, 0, l * 0.14]} t={[0.25, 3, 0.25]} c="#c8553a" />
				))}
				<Caixa p={[0, 2.9, 0]} t={[2.8, 0.25, 1.8]} c="#ffffff" />
				<Pessoa p={[0, 3, 0]} e={1.2} roupa={VERM} bracoE={s > T.braco + 1 && s < T.depois ? 2.6 : 0.2} />
				<Cil p={[1.5, 4.5, 0]} raio={0.08} alt={3.4} c="#ffffff" />
				<Caixa p={[2.1, 5.7, 0]} r={[0, Math.sin(q * 0.2) * 0.3, 0]} t={[1.2, 0.8, 0.06]} c={VERM} />
			</group>
			{/* fundo do mar: canal fundo no meio, bancos de areia dos lados */}
			<Caixa p={[0, -4.6, -30]} t={[90, 1.2, 60]} c="#b8975a" />
			{[-1, 1].map((l) => (
				<group key={l}>
					<Caixa p={[l * 25, -2.5, -10]} t={[43, 3.2, 10]} c={AREIA} />
					<Caixa p={[l * 3.9, -2.9, -10]} r={[0, 0, l * 0.55]} t={[2, 2.6, 9.9]} c="#d9bd7c" />
				</group>
			))}
			{Array.from({length: 70}).map((_, i) => (
				<Pedra key={i} p={[-9 + rnd(i, 11) * 18, -3.9, -1 - rnd(i, 12) * 30]} raio={0.12 + rnd(i, 13) * 0.3} c="#8a7446" />
			))}
			{/* peixes */}
			{Array.from({length: 7}).map((_, i) => {
				const x = -6 + (((rnd(i, 15) * 12 + q * 0.02) % 12) + 12) % 12;
				return (
					<group key={i} position={[x, -2.4 - rnd(i, 16), -6 - rnd(i, 17) * 18]}>
						<Esf raio={0.3} escala={[1.6, 0.8, 0.6]} c="#ff9b3a" />
						<Cil p={[-0.6, 0, 0]} r={[0, 0, -Math.PI / 2]} raio={0.25} topo={0.02} alt={0.35} c="#ff9b3a" />
					</group>
				);
			})}
			{/* água */}
			<Caixa p={[0, -0.05, -35]} t={[90, 0.1, 70]} c={AGUA} op={0.42} />
			<Caixa p={[0, 0.03, -20]} t={[6.4, 0.06, 38]} c="#08486f" op={0.42} />
			<Caixa p={[0, -2, -90]} t={[200, 3.9, 40]} c="#1b86b4" />
			{/* ondas quebrando só sobre os bancos */}
			{[-1, 1].map((l) =>
				[0, 1, 2, 3].map((k) => {
					const u = (((q * 0.006 + k / 4 + (l > 0 ? 0.1 : 0)) % 1) + 1) % 1;
					const z = -18 + u * 13;
					return (
						<group key={`${l}${k}`} position={[0, 0.15, z]}>
							<Caixa p={[l * 16, 0, 0]} t={[23, 0.18 + Math.sin(u * Math.PI) * 0.5, 0.45]} c="#ffffff" op={0.85} brilho={0.5} />
							{Array.from({length: 12}).map((_, i) => (
								<Esf key={i} p={[l * (4.8 + i * 1.3), 0.2, rnd(i, k) * 0.6]} raio={0.2 + rnd(i, k + 3) * 0.2} c="#ffffff" brilho={0.6} />
							))}
						</group>
					);
				}),
			)}
			{/* o caminho da água: entra pelos bancos, corre pela beira e sai pelo canal */}
			{mostra > 0
				? [-1, 1].map((l) => {
						const pts: V3[] = [
							[l * 8, 0.3, -15],
							[l * 8, 0.3, -5],
							[l * 6, 0.3, -1.6],
							[l * 2.4, 0.3, -2],
							[l * 1.6, 0.3, -7],
							[l * 1.8, 0.3, -16],
							[l * 2.2, 0.3, -30],
						];
						return <Fluxo key={l} pts={pts} n={Math.round(30 * mostra)} q={q} vel={0.005} raio={0.2} c={s > T.retorno ? AMAR : '#ffffff'} brilho={1} />;
					})
				: null}
			{nome > 0 && s < T.pare
				? [-10, -16, -28].map((z, i) => <Seta key={z} p={[0, -1.3, z - ((q * 0.04) % 3)]} a={Math.PI} c={i % 2 ? AMAR : VERM} e={nome} />)
				: null}
			{/* saída: de lado, e depois de volta com as ondas */}
			{s > T.lado && s < T.sentiu
				? [2.5, 5, 7.5].map((x, i) => <Seta key={x} p={[x, 0.45, -22.4]} a={Math.PI / 2} c={VERDE} e={suave(rampa(s, T.lado + i * 0.3, T.lado + i * 0.3 + 0.4))} />)
				: null}
			{s > T.depois && s < T.sentiu
				? [-17, -13, -9, -5].map((z, i) => <Seta key={z} p={[13.4, 0.5, z]} a={0} c={VERDE} e={suave(rampa(s, T.depois + i * 0.3, T.depois + i * 0.3 + 0.4))} />)
				: null}
			{/* sol, nuvens, ilhas */}
			<Esf p={[-18, 20, -75]} raio={4} c="#fff3b0" brilho={1.3} />
			<Nuvem p={[10 + Math.sin(q * 0.004) * 3, 16, -65]} e={2.4} />
			<Nuvem p={[-6, 22, -70]} e={1.8} />
			<Esf p={[22, -0.5, -68]} raio={7} escala={[1.6, 0.6, 1]} c="#3f9d4a" />
		</group>
	);
};

const mundo: Mundo = {
	personagem: Banhista,
	cenario: Cenario,
	ceu: () => ['#4fb0f0', '#dff4ff'],
	trajeto: TRAJ,
	escala: [[0, 1], [T.fim, 1]],
	humor: [
		[0, 'feliz'],
		[T.armadilha, 'assustada'],
		[T.pe, 'assustada'],
		[T.contra, 'tonta'],
		[T.fundo, 'assustada'],
		[T.pare, 'aliviada'],
		[T.depois, 'feliz'],
	],
	camera: [
		[0, [1, 3, 10], [0, 0, 0], 46, 'g'],
		[T.armadilha, [-1.5, 4.5, 13], [0, -0.2, -1], 46, 'g'],
		[T.embaixo + 0.8, [2, 3, 11], [0, -1.8, 0], 48, 'g'],
		[T.ondas + 1.2, [0, 25, 16], [0, -2, -10], 52],
		[T.falha + 1, [5, 22, 10], [0, -2, -9], 50],
		[T.retorno + 0.8, [0, 20, 14], [0, -1, -12], 50],
		[T.pe + 1, [-2, 4, 10], [0, -0.6, 0], 46, 'g'],
		[T.pe + 2.4, [-9, 7, 4], [0, 0, 0], 50, 'g'],
		[T.percebe, [-8, 7, -8], [0, 0.2, 3], 50, 'g'],
		[T.percebe + 1.7, [1, 6, -13], [0, 0.4, 6], 50, 'g'],
		[T.chegar + 1.5, [9, 9, 9], [0, 0, -1], 50, 'g'],
		[T.instinto + 1, [-1, 5, 11], [0, 0, 0], 46, 'g'],
		[T.contra + 2, [3, 4, 10], [0, 0, 0], 46, 'g'],
		[T.virada + 0.8, [-2, 2.5, 9], [0, -0.3, 0], 44, 'g'],
		[T.fundo + 1.5, [0, 16, 18], [0, -1, -2], 50, 'g'],
		[T.pare + 0.8, [1, 3, 9.5], [0, 0, 0], 46, 'g'],
		[T.braco + 1, [-1.5, 4, 11], [0, 0.3, 0], 46, 'g'],
		[T.canal, [-1, 17, 15], [1, -1, -1], 52, 'g'],
		[T.depois + 1.2, [-5, 12, 14], [0, -1, 1], 50, 'g'],
		[T.empurram + 0.8, [-6, 6, 10], [0, 0, 0], 48, 'g'],
		[T.melhor + 1.5, [-6, 9, -17], [1.4, 3.4, 3], 52, 'g'],
		[T.sentiu - 0.6, [-11, 8, -8], [0.6, 1.4, 1], 52, 'g'],
		[T.sentiu + 0.6, [-10, 5, 3], [0, 0.4, 0], 48, 'g'],
		[T.sentiu + 1.8, [1, 3, 10], [0, 0, 0], 46, 'g'],
		[T.fim, [-1, 3.2, 10.5], [0, 0, 0], 46, 'g'],
	],
	pilulas: [
		{texto: 'VOCÊ', de: 0.4, ate: T.armadilha, ponto: 'voce', cor: '#ff7a2a'},
		{texto: 'ÁGUA LISA E ESCURA', de: 4.4, ate: T.armadilha, ponto: [1.8, 0.2, -3], cor: '#08486f'},
		{texto: 'ARMADILHA', de: T.armadilha + 0.2, ate: T.embaixo, ponto: 'voce', cor: VERM},
		{texto: 'AS ONDAS TRAZEM ÁGUA', de: T.ondas + 1.2, ate: T.voltar, ponto: [-6, 0.6, -9], cor: AGUA},
		{texto: 'BANCO DE AREIA', de: T.falha + 0.5, ate: T.retorno, ponto: [6, -0.5, -10], cor: '#c9a45f'},
		{texto: 'CANAL FUNDO', de: T.falha + 1.4, ate: T.retorno, ponto: [0, -0.5, -15], cor: '#08486f'},
		{texto: 'CORRENTE DE RETORNO', de: T.retorno + 0.4, ate: T.pe, ponto: [0, 0.5, -12], cor: VERM},
		{texto: 'CADÊ O CHÃO?', de: T.pe + 1.5, ate: T.percebe, ponto: 'voce', cor: VERM},
		{texto: 'ATÉ ≈ 2,5 m/s', de: T.chegar + 0.8, ate: T.instinto, ponto: 'voce', cor: VERM},
		{texto: 'CONTRA ELA: CANSAÇO', de: T.contra + 0.6, ate: T.virada, ponto: 'voce', cor: VERM},
		{texto: 'NÃO PUXA PARA O FUNDO', de: T.fundo + 0.6, ate: T.pare, ponto: 'voce', cor: AGUA},
		{texto: '1. BOIE', de: T.pare + 0.9, ate: T.braco, ponto: 'voce', cor: VERDE},
		{texto: '2. PEÇA SOCORRO', de: T.braco + 0.4, ate: T.lado, ponto: 'voce', cor: VERDE},
		{texto: '3. NADE DE LADO', de: T.lado + 1.2, ate: T.depois, ponto: 'voce', cor: VERDE},
		{texto: 'VOLTE PELAS ONDAS', de: T.depois + 1, ate: T.melhor, ponto: 'voce', cor: VERDE},
		{texto: 'GUARDA-VIDAS', de: T.melhor + 1, ate: T.melhor + 2.8, ponto: [14.6, 6.4, 1.8], cor: VERM},
	],
	titulos: [
		{texto: 'VOCÊ É UM\nBANHISTA', de: 0, ate: 4.2},
		{texto: 'O PEDAÇO\nMAIS CALMO', de: 4.2, ate: T.embaixo},
		{texto: 'O SEGREDO\nDA PRAIA', de: T.embaixo, ate: T.pe},
		{texto: 'PUXADO', de: T.pe, ate: T.virada},
		{texto: 'A VIRADA', de: T.virada, ate: T.pare},
		{texto: 'COMO SAIR', de: T.pare, ate: T.melhor},
		{texto: 'ANTES DE ENTRAR', de: T.melhor, ate: T.sentiu},
	],
	cta: {de: T.sentiu + 0.3, pergunta: 'Você já sentiu o mar\nte puxar?'},
};

export const pecaRepuxo = criarPeca(mundo);

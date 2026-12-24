// "Você é uma mala despachada" (@lobaoooauauau): um aeroporto em corte, da esquerda para a direita. Balcão (x=0),
// parede (x=5), labirinto de esteiras com leitores (8 a 26), raio x (31), contêiner e carrinho (40 a 50), avião (58),
// conexão (104), quadro das 200 malas (118) e a esteira de chegada (132).
import React from 'react';
import {criarPeca, hermite, tempos, type Mundo} from '../../pecas/voce/motor';
import {Bloco, Caixa, Cil, Esf, Nuvem, Pessoa, Rosto, Toro, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	nunca: t('pode nunca'),
	balcao: t('No balcão'),
	doc: t('É o seu documento'),
	esteira: t('A esteira'),
	parede: t('some atrás'),
	dentro: t('Lá dentro'),
	leitores: t('Leitores'),
	raio: t('Agora vem'),
	estranho: t('Se algo'),
	abrem: t('te abrem'),
	passou: t('Passou'),
	leva: t('leva uns'),
	grande: t('Em avião grande'),
	carrinho: t('Um carrinho'),
	plat: t('Uma plataforma'),
	truque: t('E tem um truque'),
	pousa: t('O avião pousa'),
	conexao: t('Mas o maior'),
	trocar: t('Você precisa'),
	tempo: t('E nem sempre'),
	dados: t('Em dois mil'),
	causa: t('A conexão foi'),
	certo: t('Desta vez'),
	esteira2: t('Você aparece'),
	dono: t('O seu dono respira'),
	sumiram: t('Já sumiram'),
	segue: t('E segue'),
	fim: t.total,
};

const AMAR = '#ffd23f';
const VERM = '#e5484d';
const METAL = '#8b97ab';
const ESC = '#2b3650';

// Onde a mala está em cada segundo.
const TRAJ: [number, V3][] = [
	[0, [0, 1.9, 1]],
	[T.esteira, [0, 1.9, 1]],
	[T.parede + 0.6, [6, 1.9, 0]],
	[T.dentro + 1.6, [11, 1.9, 0]],
	[T.leitores + 0.4, [15, 4.4, 0]],
	[T.raio - 0.2, [24, 1.9, 0]],
	[T.raio + 1.4, [31, 1.9, 0]],
	[T.passou - 0.1, [31, 1.9, 0]],
	[T.leva + 1.4, [37, 1.9, 0]],
	[T.grande + 1.4, [41, 1.9, 0]],
	[T.carrinho + 0.3, [42, 2.1, 0]],
	[T.plat - 0.1, [53, 2.1, 0]],
	[T.plat + 1.6, [56, 4.15, 1.5]],
	[T.truque + 1, [58, 4.15, 1.5]],
	[T.pousa - 0.4, [58, 4.15, 1.5]],
	[T.pousa + 0.9, [88, 12, 1.5]],
	[T.conexao + 0.6, [99, 3, 0]],
	[T.trocar, [101, 2.1, 0]],
	[T.tempo + 1.2, [108, 2.1, 0]],
	[T.dados + 0.8, [118, 3, 3]],
	[T.certo, [121, 3, 3]],
	[T.esteira2 + 0.4, [131, 1.9, 0]],
	[T.fim, [134, 1.9, 0]],
];
const onde = (s: number): V3 => [0, 1, 2].map((c) => hermite(TRAJ.map(([a, v]) => [a, v[c]]), s)) as V3;

const Mala: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	const raiox = s > T.estranho - 0.6 && s < T.passou;
	const aberta = suave(rampa(s, T.abrem, T.abrem + 0.5)) * (1 - suave(rampa(s, T.passou - 0.4, T.passou)));
	return (
		<group>
			{/* corpo */}
			<Caixa t={[1.9, 1.6, 0.8]} c="#e8553f" op={raiox ? 0.35 : 1} />
			{[-0.62, 0.62].map((x) => (
				<Caixa key={x} p={[x, 0, 0.02]} t={[0.14, 1.64, 0.82]} c="#b83b2b" op={raiox ? 0.35 : 1} />
			))}
			{/* alça e rodinhas */}
			<Toro p={[0, 0.82, 0]} raio={0.38} tubo={0.08} arco={Math.PI} c={ESC} />
			{[-0.65, 0.65].map((x) => (
				<Cil key={x} p={[x, -0.9, 0]} r={[Math.PI / 2, 0, 0]} raio={0.18} alt={0.5} c={ESC} lados={10} />
			))}
			{/* etiqueta */}
			{s > T.balcao + 1 ? (
				<group position={[1.12, 0.35 + Math.sin(q * 0.15) * 0.05, 0.2]} rotation={[0, 0, -0.25]}>
					<Caixa t={[0.42, 0.85, 0.05]} c="#ffffff" brilho={0.3} />
					{[0, 1, 2, 3, 4, 5, 6].map((i) => (
						<Caixa key={i} p={[0, 0.25 - i * 0.08, 0.04]} t={[0.3, i % 2 ? 0.02 : 0.045, 0.02]} c="#1b2233" />
					))}
				</group>
			) : null}
			{/* o que tem dentro (visto no raio x) */}
			{raiox ? (
				<group position={[0, 0, 0.1]}>
					<Caixa p={[-0.45, -0.3, 0]} t={[0.7, 0.45, 0.2]} c="#3fb0ff" brilho={0.8} />
					<Cil p={[0.45, -0.25, 0]} raio={0.16} alt={0.8} c="#3dff8a" brilho={0.8} />
					<Toro p={[0.1, -0.55, 0.1]} raio={0.2} tubo={0.06} c={AMAR} brilho={0.9} />
				</group>
			) : null}
			{/* tampa abrindo */}
			{aberta > 0.05
				? [0, 1, 2, 3].map((i) => <Caixa key={i} p={[-0.6 + i * 0.4, 0.8 + aberta * (0.8 + rnd(i, 2) * 0.6), 0]} r={[0, 0, (i - 1.5) * 0.5 * aberta]} t={[0.35, 0.3, 0.3]} c={['#3fb0ff', AMAR, '#ffffff', '#3dff8a'][i]} />)
				: null}
			<Rosto p={[0, 0.1, 0.46]} e={1.05} humor={humor} q={q} />
		</group>
	);
};

// Esteira: correia, roletes andando e pés.
const Esteira: React.FC<{de: number; ate: number; y: number; q: number; z?: number}> = ({de, ate, y, q, z = 0}) => {
	const larg = ate - de;
	const n = Math.floor(larg / 0.7);
	return (
		<group position={[0, y, z]}>
			<Caixa p={[(de + ate) / 2, 0, 0]} t={[larg, 0.3, 1.8]} c="#3c4352" />
			<Caixa p={[(de + ate) / 2, -0.2, 0.92]} t={[larg, 0.18, 0.1]} c={AMAR} />
			{Array.from({length: n}).map((_, i) => (
				<Caixa key={i} p={[de + (((i * 0.7 + q * 0.05) % (n * 0.7)) + 0.2), 0.17, 0]} t={[0.1, 0.05, 1.7]} c="#6b7488" />
			))}
			{Array.from({length: Math.max(2, Math.floor(larg / 3))}).map((_, i) => (
				<Caixa key={i} p={[de + 0.5 + i * 3, -y / 2 - 0.1, -0.6]} t={[0.25, y, 0.25]} c={METAL} />
			))}
		</group>
	);
};

const Leitor: React.FC<{x: number; y: number; q: number; on: boolean}> = ({x, y, q, on}) => (
	<group position={[x, y, 0]}>
		<Caixa p={[0, 1.4, -1.2]} t={[0.35, 3, 0.35]} c={ESC} />
		<Caixa p={[0, 2.9, -0.4]} t={[0.7, 0.4, 2]} c={ESC} />
		{on ? <Caixa p={[Math.sin(q * 0.3 + x) * 0.25, 1.5, -0.7]} t={[0.07, 2.6, 0.07]} c={VERM} brilho={1.6} /> : null}
		<Esf p={[0, 2.9, 0.7]} raio={0.16} c={on ? '#3dff8a' : '#55607a'} brilho={on ? 1.2 : 0} />
	</group>
);

const Aviao: React.FC<{p: V3; q: number}> = ({p, q}) => (
	<group position={p}>
		<Cil p={[0, 0, -1.6]} r={[0, 0, Math.PI / 2]} raio={2.4} alt={11} c="#e9eef7" lados={18} />
		<Esf p={[5.5, 0, -1.6]} raio={2.4} c="#e9eef7" />
		<Cil p={[-6.6, 0.3, -1.6]} r={[0, 0, Math.PI / 2]} raio={0.9} topo={2.4} alt={2.2} c="#e9eef7" lados={18} />
		<Caixa p={[-7.2, 2.6, -1.6]} r={[0, 0, 0.5]} t={[1.3, 3.6, 0.25]} c={VERM} />
		<Caixa p={[-0.8, -1.4, -3.4]} r={[0, -0.4, 0]} t={[2.6, 0.25, 7]} c={METAL} />
		{/* porão em corte */}
		<Caixa p={[0, -0.4, 0.55]} t={[9, 2.8, 0.1]} c="#1d2745" />
		<Caixa p={[0, -1.85, 0.8]} t={[9, 0.2, 1]} c={METAL} />
		{[-4, -2.6, 2.6, 4].map((x, i) => (
			<group key={x} position={[x, -1.25, 0.9]}>
				<Caixa t={[1.1, 0.9 + (i % 2) * 0.2, 0.5]} c={['#3fb0ff', '#7a5ad6', '#3dbd6a', '#c99a63'][i]} />
				{i > 1 ? <Caixa p={[0.3, 0.2, 0.3]} t={[0.25, 0.4, 0.05]} c={AMAR} brilho={0.7} /> : null}
			</group>
		))}
		{[-3.6, -1.8, 0, 1.8, 3.6].map((x) => (
			<Esf key={x} p={[x, 1.5, 0.35]} raio={0.3} escala={[1, 1.2, 0.4]} c={Math.floor(q / 20 + x) % 2 ? '#8fd0f5' : '#ffe27a'} brilho={0.6} />
		))}
	</group>
);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	// o avião espera em x=58 e depois voa junto com a mala
	const m = onde(s);
	const voando = s > T.pousa - 0.4 && s < T.conexao + 0.8;
	const aviao: V3 = voando ? [m[0], m[1] + 1.25, 0] : s >= T.conexao + 0.8 ? [97, 5.4, -6] : [58, 5.4, 0];
	const sobe = suave(rampa(s, T.plat, T.plat + 1.6));
	const corre = suave(rampa(s, T.trocar, T.tempo + 1.4));
	const relogio = -rampa(s, T.trocar, T.tempo + 1) * Math.PI * 1.9;
	const carro = hermite([[0, 45], [T.carrinho + 0.3, 45], [T.plat - 0.1, 56]], s);
	return (
		<group>
			<Bloco x={70} larg={180} topo={0} frente={3} fundo={-13} cor="#9aa3b5" camadas={['#6b7488', '#565e70', '#454c5c']} pedras={false} />
			{/* balcão do check-in */}
			<Caixa p={[0, 0.5, 0.4]} t={[4.2, 1, 1.8]} c="#2f6fd0" />
			<Caixa p={[0, 1.04, 0.4]} t={[4.4, 0.12, 2]} c="#e9eef7" />
			<Pessoa p={[-2, 0, -1.2]} e={1.25} roupa="#1d4f9c" bracoD={s > T.balcao && s < T.esteira ? 1.3 + Math.sin(q * 0.2) * 0.2 : 0.3} />
			<Caixa p={[0, 6.4, -3]} t={[7, 1.3, 0.3]} c={ESC} />
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<Caixa key={i} p={[-2.5 + i, 6.4, -2.8]} t={[0.7, 0.3, 0.05]} c={(i + Math.floor(q / 20)) % 3 ? AMAR : '#3dff8a'} brilho={1} />
			))}
			{/* parede com a passagem de tiras */}
			<Caixa p={[5, 5, -1]} t={[0.5, 4, 4]} c="#e9d9b8" />
			{[-0.7, -0.2, 0.3, 0.8].map((z) => (
				<Caixa key={z} p={[5, 2.2, z]} r={[0, 0, Math.sin(q * 0.1 + z) * 0.06]} t={[0.12, 1.7, 0.4]} c="#2b2b33" op={0.8} />
			))}
			{/* fundo dos bastidores */}
			<Caixa p={[20, 4, -5]} t={[30, 9, 0.3]} c="#3a4260" />
			<Esteira de={1.8} ate={12} y={0.75} q={q} />
			<Esteira de={12.5} ate={21} y={3.25} q={q} />
			<Esteira de={21.5} ate={38} y={0.75} q={q} />
			{[0, 1, 2].map((i) => (
				<Esteira key={i} de={9 + i * 2} ate={24 + i * 2} y={5.4 + i * 1.5} q={q + i * 40} z={-3.6} />
			))}
			{/* outras malas andando ao fundo */}
			{Array.from({length: 12}).map((_, i) => (
				<Caixa key={i} p={[9 + (i % 3) * 2 + ((i * 3.7 + q * 0.05) % 14), 6.15 + (i % 3) * 1.5, -3.6]} t={[1, 0.8, 0.6]} c={['#3fb0ff', '#7a5ad6', '#3dbd6a', '#c99a63'][i % 4]} />
			))}
			<Leitor x={13.5} y={3.4} q={q} on={s > T.leitores - 0.2} />
			<Leitor x={17} y={3.4} q={q} on={s > T.leitores + 0.6} />
			<Leitor x={20} y={3.4} q={q} on={s > T.leitores + 1.2} />
			{/* raio x: túnel em corte e o operador */}
			<Caixa p={[31, 2.4, -1.4]} t={[4.6, 3.4, 0.4]} c={ESC} />
			<Caixa p={[31, 4.3, -0.2]} t={[4.6, 0.6, 2.4]} c="#3dbd6a" />
			{[29, 33].map((x) => (
				<Caixa key={x} p={[x, 2.5, -0.6]} t={[0.4, 3.4, 1.4]} c="#3dbd6a" />
			))}
			{s > T.raio && s < T.passou ? <Caixa p={[31 + Math.sin(q * 0.12) * 1.6, 2.2, 0.7]} t={[0.08, 2.8, 0.08]} c="#3dff8a" brilho={1.6} /> : null}
			<Pessoa p={[34.4, 0, 1.2]} e={0.95} roupa="#2b3650" bracoE={s > T.abrem && s < T.passou ? 1.8 : 0.4} />
			<Caixa p={[34.2, 3, -0.8]} t={[1.6, 1.1, 0.2]} c="#10182b" />
			<Caixa p={[34.2, 3, -0.66]} t={[1.3, 0.8, 0.05]} c={s > T.estranho ? '#ff9b33' : '#3fb0ff'} brilho={0.7} />
			{/* relógio de Guarulhos */}
			<group position={[38, 5.4, -1.5]}>
				<Cil r={[Math.PI / 2, 0, 0]} raio={1.3} alt={0.3} c="#ffffff" lados={28} />
				<Toro raio={1.3} tubo={0.12} c={ESC} />
				<group rotation={[0, 0, -rampa(s, T.leva - 1, T.grande) * Math.PI * 1.25]}>
					<Caixa p={[0, 0.5, 0.25]} t={[0.12, 1, 0.08]} c={VERM} />
				</group>
			</group>
			{/* contêiner e carrinho */}
			{s < T.plat + 0.1 ? (
				<group position={[s > T.carrinho ? m[0] : 42, 0, 0]}>
					<Caixa p={[0, 0.7, 0]} t={[3.4, 0.3, 1.8]} c={AMAR} />
					<Caixa p={[0, 2.2, -0.8]} t={[3.2, 2.6, 0.2]} c={METAL} />
					{[-1.6, 1.6].map((x) => (
						<Caixa key={x} p={[x, 2.2, 0]} t={[0.14, 2.6, 1.7]} c={METAL} />
					))}
					<Caixa p={[0, 3.55, 0]} t={[3.4, 0.14, 1.7]} c={METAL} />
					{[-1.2, 1.2].map((x) => (
						<Cil key={x} p={[x, 0.35, 0.8]} r={[Math.PI / 2, 0, 0]} raio={0.35} alt={0.3} c="#1d1d1d" lados={12} />
					))}
				</group>
			) : null}
			<group position={[s > T.carrinho ? carro : 45.6, 0, 0]}>
				<Caixa p={[0, 0.9, 0]} t={[1.8, 0.9, 1.6]} c="#ff9b33" />
				<Pessoa p={[0.1, 0.7, 0]} e={0.7} roupa="#ffe27a" />
				{[-0.6, 0.6].map((x) => (
					<Cil key={x} p={[x, 0.4, 0.85]} r={[Math.PI / 2, 0, 0]} raio={0.4} alt={0.3} c="#1d1d1d" lados={12} />
				))}
			</group>
			{/* plataforma que levanta */}
			<Caixa p={[56, 0.4 + sobe * 3, 0.6]} t={[4, 0.3, 2]} c={AMAR} />
			{[-1, 1].map((l) => (
				<Caixa key={l} p={[56 + l * 1.4, (0.4 + sobe * 3) / 2, 0.6]} t={[0.3, 0.4 + sobe * 3, 0.3]} c={METAL} />
			))}
			<Aviao p={aviao} q={q} />
			{[52, 68, 76, 84, 92, 106].map((x, i) => (
				<Nuvem key={x} p={[x + Math.sin(q * 0.01 + i) * 1, 10 + (i % 3) * 3, -9]} e={1.3} />
			))}
			{/* conexão: o outro avião, o relógio e o carrinho */}
			<group position={[113 + suave(rampa(s, T.tempo + 0.6, T.dados + 1.5)) * 14, 4.6 + suave(rampa(s, T.tempo + 0.8, T.dados + 1.5)) * 9, -7]} scale={0.8}>
				<Aviao p={[0, 0, 0]} q={q} />
			</group>
			{s > T.trocar - 0.6 && s < T.dados + 1 ? (
				<>
					<group position={[104, 6.6, -2]}>
						<Cil r={[Math.PI / 2, 0, 0]} raio={1.2} alt={0.3} c="#ffffff" lados={28} />
						<Toro raio={1.2} tubo={0.14} c={VERM} />
						<group rotation={[0, 0, relogio]}>
							<Caixa p={[0, 0.45, 0.25]} t={[0.14, 0.9, 0.08]} c="#1d1d1d" />
						</group>
					</group>
					<group position={[101 + corre * 7, 0, 0]}>
						<Caixa p={[0, 0.8, 0]} t={[3, 0.3, 1.8]} c="#ff9b33" />
						{[-1, 1].map((x) => (
							<Cil key={x} p={[x, 0.4, 0.85]} r={[Math.PI / 2, 0, 0]} raio={0.4} alt={0.3} c="#1d1d1d" lados={12} />
						))}
					</group>
				</>
			) : null}
			{/* quadro: 200 malas, uma vermelha (5 em cada 1000 = 1 em 200) */}
			<Caixa p={[119, 6, -4.4]} t={[12, 12, 0.3]} c="#10182b" />
			{Array.from({length: 200}).map((_, i) => {
				const ruim = i === 87;
				const aparece = s > T.dados + (i / 200) * 1.5;
				if (!aparece) return null;
				return (
					<Caixa key={i} p={[114.2 + (i % 14) * 0.73, 10.8 - Math.floor(i / 14) * 0.66, -4]} t={ruim ? [0.62, 0.55, 0.5] : [0.48, 0.4, 0.2]} c={ruim ? VERM : '#8fd0f5'} brilho={ruim ? 1.2 + Math.sin(q * 0.3) * 0.4 : 0.25} />
				);
			})}
			{/* chegada: a esteira oval e o dono */}
			<Esteira de={126} ate={142} y={0.75} q={q} />
			<Caixa p={[134, 4, -4]} t={[18, 9, 0.3]} c="#2f6fd0" />
			{Array.from({length: 5}).map((_, i) => (
				<Caixa key={i} p={[127 + i * 3.4, 1.6, -1.2]} t={[1.2, 1, 0.6]} c={['#3fb0ff', '#7a5ad6', '#3dbd6a', '#c99a63', '#465080'][i]} />
			))}
			<Pessoa p={[136.4, 0, 1.6]} e={1.2} roupa="#3dbd6a" bracoE={s > T.dono ? 2.5 + Math.sin(q * 0.25) * 0.3 : 0.3} bracoD={s > T.dono ? 2.5 : 0.3} />
			<Pessoa p={[128.5, 0, -2]} e={1.1} roupa="#ff9b33" />
		</group>
	);
};

const mundo: Mundo = {
	personagem: Mala,
	cenario: Cenario,
	ceu: (s) => (s > T.pousa - 0.4 && s < T.trocar ? ['#4fa6ee', '#cfeaff'] : ['#5b6c99', '#b9c6e4']),
	luz: (s) => (s > T.parede && s < T.passou ? 0.82 : 1),
	trajeto: TRAJ,
	humor: [
		[0, 'feliz'],
		[T.nunca, 'assustada'],
		[T.balcao, 'feliz'],
		[T.parede, 'assustada'],
		[T.leitores, 'tonta'],
		[T.raio, 'assustada'],
		[T.passou, 'aliviada'],
		[T.grande, 'feliz'],
		[T.pousa, 'tonta'],
		[T.conexao, 'assustada'],
		[T.certo, 'aliviada'],
		[T.esteira2, 'feliz'],
	],
	camera: [
		[0, [2, 1.4, 10], [0, 0.4, 0], 46, 'g'],
		[T.balcao + 0.4, [-3, 2, 12], [-0.6, 0.5, 0], 46, 'g'],
		[T.doc + 0.6, [2.5, 0.8, 8.5], [0.4, 0.3, 0], 44, 'g'],
		[T.esteira + 1, [-3, 2.5, 13], [0.8, 0.4, 0], 46, 'g'],
		[T.dentro + 1.6, [4, 4, 19], [1.5, 1, 0], 48, 'g'],
		[T.leitores + 1.6, [-3, 2, 14], [0.5, 0.4, 0], 48, 'g'],
		[T.raio + 1.6, [0.5, 1.2, 12], [0.6, 0.5, 0], 46, 'g'],
		[T.abrem + 0.6, [2.4, 1.6, 10.5], [0.8, 0.8, 0], 46, 'g'],
		[T.leva + 0.8, [-2, 2, 14], [0.8, 1.2, 0], 48, 'g'],
		[T.carrinho + 1, [3, 3, 15], [0.6, 0.6, 0], 48, 'g'],
		[T.plat + 1.6, [-3, 0.5, 17], [1, 0, 0], 48, 'g'],
		[T.truque + 1.8, [2, 1.5, 19], [0, 0, 0], 48, 'g'],
		[T.pousa + 1, [-6, 3, 24], [0, 0, 0], 50, 'g'],
		[T.conexao + 1, [3, 3, 18], [1, 1, 0], 48, 'g'],
		[T.tempo + 0.8, [-3, 3, 17], [2, 2, 0], 50, 'g'],
		[T.dados + 1.4, [0.5, 2, 18], [0.5, 2.6, -2], 50, 'g'],
		[T.certo - 0.2, [-1.5, 1.5, 15], [0, 2.4, -2], 48, 'g'],
		[T.esteira2 + 0.8, [-2, 2, 13], [1, 0.4, 0], 46, 'g'],
		[T.sumiram + 0.5, [1.5, 2.5, 14], [1.2, 0.7, 0], 48, 'g'],
		[T.fim, [-1, 3, 17], [0.6, 1, 0], 48, 'g'],
	],
	pilulas: [
		{texto: 'VOCÊ', de: 0.4, ate: T.balcao, ponto: 'voce', cor: VERM},
		{texto: 'ETIQUETA: 10 NÚMEROS', de: T.balcao + 1.2, ate: T.esteira, ponto: 'voce', cor: '#1d1d1d'},
		{texto: 'BASTIDORES', de: T.parede + 0.4, ate: T.leitores, ponto: 'voce', cor: ESC},
		{texto: 'LEITOR DE ETIQUETA', de: T.leitores + 0.2, ate: T.raio, ponto: [17, 5.3, 0], cor: VERM},
		{texto: 'RAIO X', de: T.raio + 0.6, ate: T.estranho + 0.6, ponto: [31, 4.8, 0], cor: '#3dbd6a'},
		{texto: 'UMA PESSOA CONFERE', de: T.estranho + 1, ate: T.abrem, ponto: [34.2, 3.8, -0.6], cor: '#ff9b33'},
		{texto: 'ABERTA NA SUA FRENTE', de: T.abrem + 0.2, ate: T.passou, ponto: [31, 4.9, 0], cor: VERM},
		{texto: '≈ 2 MIN 30 s EM GRU', de: T.leva - 0.4, ate: T.grande, ponto: 'voce', cor: VERM},
		{texto: 'CONTÊINER', de: T.grande + 1, ate: T.plat, ponto: 'voce', cor: METAL},
		{texto: 'PORÃO', de: T.plat + 1.4, ate: T.truque, ponto: 'voce', cor: ESC},
		{texto: 'PRIORITÁRIA: ENTRA POR ÚLTIMO', de: T.truque + 1, ate: T.pousa, ponto: [61.6, 4.6, 1], cor: AMAR},
		{texto: 'TROCA DE AVIÃO', de: T.trocar + 0.4, ate: T.tempo + 0.6, ponto: 'voce', cor: VERM},
		{texto: '≈ 5 EM CADA 1.000', de: T.dados + 1.4, ate: T.causa, ponto: 'voce', cor: VERM},
		{texto: 'CAUSA Nº 1: CONEXÃO', de: T.causa + 0.2, ate: T.certo, ponto: 'voce', cor: '#ff9b33'},
		{texto: 'SEU DONO', de: T.dono, ate: T.sumiram + 0.8, ponto: [136.4, 3.4, 1.6], cor: '#3dbd6a'},
	],
	titulos: [
		{texto: 'VOCÊ É UMA MALA\nDESPACHADA', de: 0, ate: 4.4},
		{texto: 'CHECK-IN', de: T.balcao, ate: T.esteira},
		{texto: 'ATRÁS DA PAREDE', de: T.dentro, ate: T.raio},
		{texto: 'O RAIO X', de: T.raio, ate: T.passou},
		{texto: 'RUMO AO PORÃO', de: T.grande, ate: T.pousa},
		{texto: 'O PERIGO:\nCONEXÃO', de: T.conexao, ate: T.dados},
		{texto: 'EM 2025', de: T.dados, ate: T.certo},
		{texto: 'CHEGOU!', de: T.esteira2, ate: T.sumiram},
	],
	cta: {de: T.sumiram + 0.4, pergunta: 'Já sumiram com\na sua mala?'},
};

export const pecaMala = criarPeca(mundo);

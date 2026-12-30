// "Você é uma formiga com um fungo no corpo" (@lobaoooauauau): chão da floresta com a trilha, a planta que você sobe,
// a folha da mordida (y = 9), a haste, os esporos caindo na trilha e o "cemitério" de Bornéu (x = 16 a 28).
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Arvore, Caixa, Cil, Esf, Fluxo, Pedra, Pessoa, Rosto, Toro, Tubo, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	formiga: t('Você é uma'), esporo: t('Há poucos'), furou: t('Ele furou'), fora: t('Por fora'), sai: t('Até que'), nao: t('Não é você'), alt: t('A uns'),
	ordem: t('Aí vem'), crava: t('Você crava'), boca: t('Os músculos'), haste: t('Depois'), solta: t('E solta'), virada: t('A virada'), estudo: t('Um estudo'),
	dez: t('Dez meses'), sera: t('Se ainda'), filme: t('Em The'), real: t('Na vida'), qual: t('Se um fungo'), fim: t.total,
};
const FUNGO = '#c8f25a';
const AMAR = '#ffd23f';
const PELE = '#8a3a22';
const VERDE = '#3f9d4a';

const TRAJ: [number, V3][] = [
	[0, [-10, 1.2, 0]], [T.formiga, [-8.5, 1.2, 0]], [T.fora, [-5.5, 1.2, 0]], [T.sai, [-1, 1.2, 0]], [T.nao, [2.6, 2.4, 0]], [T.alt + 1.5, [3, 5.6, 0]],
	[T.crava, [4.4, 8.3, 0]], [T.qual, [4.4, 8.3, 0]], [T.fim, [4.4, 8.3, 0]],
];

const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({q, s, humor}) => {
	const dentro = suave(rampa(s, T.furou, T.fora));
	const haste = Math.max(suave(rampa(s, T.haste, T.haste + 2.2)), 1 - suave(rampa(s, 0.9, 1.6)));
	const andando = s > T.formiga && s < T.crava ? 1 : 0;
	return (
		<group>
			<Esf p={[-2.15, -0.1, -0.5]} raio={1} escala={[1.15, 0.85, 0.8]} c={PELE} />
			<Esf p={[-0.95, -0.25, -0.35]} raio={0.55} c="#73301c" />
			{Array.from({length: 9}).map((_, i) =>
				i / 9 < dentro ? <Esf key={i} p={[-2.6 + rnd(i, 1) * 1.6, -0.35 + rnd(i, 2) * 0.6, 0.32]} raio={0.09 + rnd(i, 3) * 0.08 + Math.sin(q * 0.3 + i) * 0.02} c={FUNGO} brilho={1.2} /> : null,
			)}
			{[-1.6, -0.9, -0.2].map((x, i) =>
				[-0.9, 0.55].map((z) => <Tubo key={`${x}${z}`} pts={[[x, -0.4, -0.3], [x + (i - 1) * 0.35 + Math.sin(q * 0.5 + i + z) * 0.18 * andando, -0.55, z], [x + (i - 1) * 0.6 + Math.sin(q * 0.5 + i + z) * 0.3 * andando, -1.35, z]]} raio={0.09} c="#3d1a10" />),
			)}
			<Esf raio={0.95} c={PELE} />
			{[-1, 1].map((l) => (
				<group key={l}>
					<Tubo pts={[[l * 0.4, 0.75, 0.2], [l * 0.9, 1.45, 0.3], [l * 1.35 + Math.sin(q * 0.2 + l) * 0.12, 1.3, 0.6]]} raio={0.07} c="#3d1a10" />
					<Cil p={[l * 0.28, -0.62, 0.75]} r={[0, 0, l * (s > T.crava ? 0.35 : 1)]} raio={0.02} topo={0.13} alt={0.55} c="#2a1208" lados={6} />
				</group>
			))}
			<Rosto p={[0, 0.05, 0.93]} e={0.82} humor={humor} q={q} />
			{s > T.esporo + 0.6 && s < T.fora ? <Esf p={[-1.7, 0.75, 0.3]} raio={0.2 + Math.sin(q * 0.4) * 0.04} c={FUNGO} brilho={1.4} /> : null}
			{haste > 0.03 ? (
				<group>
					<Tubo pts={[[0, 0.85, -0.2], [0.15, 0.85 + haste * 1.1, -0.2], [-0.15, 0.95 + haste * 2.2, -0.2]]} raio={0.11} c="#d9e8a0" />
					<Esf p={[-0.15, 0.95 + haste * 2.2, -0.2]} raio={0.34 * haste} c={FUNGO} brilho={1.1} />
				</group>
			) : null}
		</group>
	);
};

const FormigaMorta: React.FC<{p: V3; e?: number}> = ({p, e = 0.55}) => (
	<group position={p} scale={e}>
		<Esf p={[0, -1.2, 0]} raio={2} escala={[1.5, 0.18, 0.7]} c="#4fae45" />
		<Esf raio={0.7} c="#5c2a1a" />
		<Esf p={[-1.3, -0.1, 0]} raio={0.85} escala={[1.2, 0.9, 0.9]} c="#5c2a1a" />
		<Tubo pts={[[0, 0.5, 0], [0.2, 1.4, 0], [0, 2.2, 0]]} raio={0.1} c="#d9e8a0" />
		<Esf p={[0, 2.2, 0]} raio={0.3} c={FUNGO} brilho={1} />
	</group>
);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => (
	<group>
		{/* chão e trilha */}
		<Caixa p={[5, -0.55, -3]} t={[70, 0.6, 12]} c="#4a3420" />
		<Caixa p={[5, -3.4, -3]} t={[70, 5.2, 11.9]} c="#352313" />
		<Caixa p={[-4, -0.2, 0]} t={[24, 0.14, 2.2]} c="#8a6a45" />
		{Array.from({length: 40}).map((_, i) => (
			<Pedra key={i} p={[-18 + rnd(i, 1) * 44, -0.15, -5 + rnd(i, 2) * 4]} raio={0.15 + rnd(i, 3) * 0.5} c={i % 3 ? '#2f7a39' : '#6b4a2a'} />
		))}
		{Array.from({length: 16}).map((_, i) => (
			<Arvore key={i} p={[-30 + i * 4.6 + rnd(i, 4) * 2, -0.5, -11 - rnd(i, 5) * 8]} e={2.2 + rnd(i, 6) * 2} />
		))}
		{/* companheiras na trilha */}
		{[0, 1, 2, 3].map((i) => {
			const x = -14 + ((i * 5 + s * 1.3) % 20);
			return (
				<group key={i} position={[x, 0.15, 0.9 + (i % 2) * 0.3]} scale={0.42}>
					<Esf raio={0.7} c="#6e2d1c" />
					<Esf p={[-1.1, 0, 0]} raio={0.8} escala={[1.2, 0.85, 0.9]} c="#6e2d1c" />
					<Esf p={[0.2, 0.2, 0.62]} raio={0.14} c="#ffffff" brilho={0.6} />
				</group>
			);
		})}
		{/* a planta que você sobe */}
		<Tubo pts={[[2.6, -0.3, -1.4], [2.2, 3, -1.3], [3, 6, -1.2], [2.8, 12, -1.4]]} raio={0.28} c="#4f7d2c" />
		<Esf p={[3.4, 6.95, -0.4]} raio={3.2} escala={[1.35, 0.12, 0.55]} c={VERDE} />
		<Tubo pts={[[0, 7.15, 0.2], [3.6, 7.3, 0.3], [7.4, 7.1, 0.1]]} raio={0.1} c="#bfe38a" />
		<Esf p={[0.2, 4, -1.6]} raio={2} escala={[1.3, 0.14, 0.6]} c="#348a41" />
		<Esf p={[5.6, 11, -1.8]} raio={2.6} escala={[1.3, 0.14, 0.6]} c="#348a41" />
		{/* régua de altura */}
		{s > T.alt && s < T.ordem + 0.6 ? (
			<group position={[7.6, 0, 0]}>
				<Caixa p={[0, 3.6, 0]} t={[0.14, 7.6, 0.14]} c="#ffffff" brilho={0.5} />
				{[0, 1, 2, 3, 4, 5].map((i) => <Caixa key={i} p={[0, i * 1.45 + 0.1, 0]} t={[0.7, 0.1, 0.1]} c={AMAR} brilho={0.7} />)}
				<Fluxo pts={[[-3, 4, 0], [-5, 6, 0], [-2, 9, 0]]} n={22} q={q} vel={0.004} raio={0.1} c="#9fd8ff" espalha={3} />
			</group>
		) : null}
		{/* esporos caindo na trilha */}
		{(s > T.solta && s < T.virada + 1) || s < 1.4
			? Array.from({length: 46}).map((_, i) => {
					const u = (rnd(i, 8) + s * (0.16 + rnd(i, 9) * 0.14)) % 1;
					return <Esf key={i} raio={0.1} c={FUNGO} brilho={1.4} p={[4.2 + (rnd(i, 10) - 0.5) * 9 * u, 10.6 - u * 10.4, 0.2 + (rnd(i, 11) - 0.5) * 2]} />;
				})
			: null}
		{/* o cemitério de Bornéu */}
		{s > T.virada - 0.5
			? [[10, 6.2, -1], [13.5, 9.4, -2], [12, 3.8, 0], [16, 7, -1.5], [15, 11.5, -3], [10.5, 11, -3]].map(([x, y, z], i) => (
					<group key={i}>
						<Cil p={[x - 1.3, y / 2 - 1, z - 0.8]} raio={0.12} alt={y} c="#4f7d2c" lados={7} />
						<FormigaMorta p={[x, y, z]} />
					</group>
				))
			: null}
		{/* o filme: gente fica de fora */}
		{s > T.filme - 1 ? (
			<group position={[-3.6, 0, -1]}>
				<Pessoa p={[0, -0.2, 0]} e={2.1} roupa="#3f7fe0" bracoD={s > T.real ? 2.4 : 0.2} />
				{s > T.real ? <Toro p={[0, 3, 1.2]} raio={2.6} tubo={0.09} c="#3dd66a" brilho={0.9} /> : null}
			</group>
		) : null}
	</group>
);

const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: (s) => (s > T.virada && s < T.filme ? ['#101a2c', '#27445a'] : ['#1f5a54', '#a9dc9a']),
	luz: (s) => (s > T.virada && s < T.filme ? 0.8 : 1),
	trajeto: TRAJ,
	humor: [[0, 'assustada'], [T.formiga, 'feliz'], [T.esporo + 0.6, 'assustada'], [T.fora, 'feliz'], [T.sai, 'tonta'], [T.nao, 'assustada'], [T.ordem, 'tonta'], [T.boca, 'enjoada'], [T.virada, 'tonta'], [T.qual, 'assustada']],
	estica: [[0, 0], [T.fim, 0]],
	camera: [
		[0, [2, 1.5, 12], [-0.7, 1.4, 0], 50, 'g'],
		[T.formiga + 1, [3, 3, 16], [-0.5, 1, 0], 54, 'g'],
		[T.furou + 1, [-1.5, 0.8, 8.5], [-1.6, 0.3, 0], 46, 'g'],
		[T.fora + 1.5, [3, 3, 17], [0, 1.2, 0], 56, 'g'],
		[T.nao + 0.5, [2, 1, 13], [-0.6, 0.9, 0], 52, 'g'],
		[T.alt + 2, [3, 0, 22], [2.4, -1.2, 0], 58, 'g'],
		[T.crava + 0.6, [1, 0.6, 10], [-0.6, 0.2, 0], 46, 'g'],
		[T.haste + 1.6, [0, 2, 13], [-0.6, 1.6, 0], 50, 'g'],
		[T.solta + 1.6, [3, -0.5, 24], [-0.5, -3, 0], 56, 'g'],
		[T.estudo + 1, [6, 2, 24], [6, 0.5, -1], 56, 'g'],
		[T.sera, [4, 2, 20], [5.5, 0.5, -1], 54, 'g'],
		[T.filme + 1, [-4, -1, 24], [-4, -3, 0], 56, 'g'],
		[T.qual, [-1, 0.5, 15], [-1.6, 0, 0], 52, 'g'],
		[T.fim, [2, 1.5, 12], [-0.7, 1.4, 0], 50, 'g'],
	],
	pilulas: [
		{texto: 'VOCÊ', de: T.formiga, ate: T.esporo, ponto: 'voce', cor: PELE},
		{texto: 'ESPORO DE FUNGO', de: T.esporo + 0.8, ate: T.furou, ponto: 'voce', cor: FUNGO},
		{texto: 'O FUNGO SE ESPALHA', de: T.furou + 1, ate: T.fora, ponto: 'voce', cor: FUNGO},
		{texto: 'CERCA DE 25 cm', de: T.alt + 0.8, ate: T.ordem, ponto: [7.6, 7.4, 0], cor: AMAR},
		{texto: 'A MORDIDA DA MORTE', de: T.crava + 0.5, ate: T.haste, ponto: 'voce', cor: '#e5484d'},
		{texto: 'A TRILHA', de: T.solta + 1.6, ate: T.virada, ponto: [1, 0.8, 0.5], cor: '#8a6a45'},
		{texto: '10 MESES DEPOIS', de: T.dez, ate: T.sera, ponto: [11.5, 7.4, -1], cor: FUNGO},
		{texto: 'AINDA SOLTA ESPORO? ?', de: T.sera + 0.2, ate: T.filme, ponto: [11.5, 7.4, -1], cor: '#8d857c'},
		{texto: 'ESPECIALISTA EM FORMIGA', de: T.real + 0.2, ate: T.qual, ponto: 'voce', cor: FUNGO},
	],
	titulos: [
		{texto: 'QUEM MANDA\nEM VOCÊ?', de: 0, ate: T.furou},
		{texto: 'POR DENTRO', de: T.furou, ate: T.sai},
		{texto: 'A SUBIDA', de: T.sai, ate: T.ordem},
		{texto: 'A ORDEM', de: T.ordem, ate: T.virada},
		{texto: 'A VIRADA', de: T.virada, ate: T.filme},
		{texto: 'E EM GENTE?', de: T.filme, ate: T.qual},
	],
	cta: {de: T.qual + 0.1, pergunta: 'Para onde o fungo\nte levaria?'},
};

export const pecaZumbi = criarPeca(mundo);

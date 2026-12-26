// "Você é a meia-noite do Ano Novo" (@lobaoooauauau): uma volta ao mundo em maquete, para oeste (−x), ilha a ilha.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Arvore, Caixa, Cil, Esf, Pedra, Pessoa, Rosto, Toro, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	dia: t('E vai levar'), ilha: t('Sua primeira'), primeiro: t('Lá o ano'), oeste: t('Você corre'), sydney: t('Às dez'), japao: t('Ao meio-dia'), almoco: t('E o Brasil'), asia: t('Você atravessa'),
	londres: t('Às nove'), brasil: t('Então chega'), noronha: t('Fernando'), acre: t('O Acre'), ny: t('Você passa'), virada: t('Aqui vem'), dif: t('E comemoram'), dobra: t('Dá para'), ultima: t('Sua última'),
	quando: t('Quando você chega'), onde: t('Onde você'), fim: t.total,
};
const AMAR = '#ffd23f';
const X = {kir: 0, syd: -28, jap: -52, asia: -70, afr: -82, lon: -96, nor: -118, bsb: -132, acre: -146, ny: -164, sam: -188, baker: -210};

const TRAJ: [number, V3][] = [
	[0, [6, 6, 2]], [T.ilha, [4, 6, 2]], [T.primeiro, [X.kir, 5, 2]], [T.oeste, [X.kir, 5, 2]], [T.sydney + 1, [X.syd, 7, 2]], [T.japao, [X.syd, 7, 2]], [T.japao + 1.4, [X.jap, 6, 2]], [T.asia, [X.jap - 2, 6, 2]],
	[T.asia + 1.2, [X.asia, 6, 2]], [T.asia + 2.2, [X.afr, 6, 2]], [T.londres + 0.8, [X.lon, 7, 2]], [T.brasil, [X.lon, 7, 2]], [T.noronha + 0.4, [X.nor, 6, 2]], [T.noronha + 1.8, [X.bsb, 6, 2]], [T.acre + 1, [X.acre, 6, 2]],
	[T.ny + 0.8, [X.ny, 8, 2]], [T.virada, [X.ny, 8, 2]], [T.virada + 2.4, [X.sam + 3, 6, 2]], [T.dobra, [X.sam + 3, 6, 2]], [T.dobra + 3, [X.sam - 3, 6, 2]], [T.ultima + 2, [X.baker, 4.5, 2]], [T.fim, [X.baker, 4.5, 2]],
];

const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q}) => (
	<group>
		<Cil r={[Math.PI / 2, 0, 0]} raio={1.05} alt={0.5} c={AMAR} lados={32} brilho={0.35} />
		<Toro p={[0, 0, 0.26]} raio={1.05} tubo={0.13} c="#ff9b3a" />
		{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
			<Esf key={i} raio={0.14} c="#ffffff" brilho={1} p={[Math.cos(i * 0.785 + q * 0.04) * 1.55, Math.sin(i * 0.785 + q * 0.04) * 1.55, -0.2]} />
		))}
		<Caixa p={[0, 1.0, 0.3]} t={[0.1, 0.34, 0.06]} c="#1d1d1d" />
		<Rosto p={[0, 0, 0.3]} e={0.95} humor={humor} q={q} />
	</group>
);

const Fogos: React.FC<{x: number; de: number; s: number; y?: number}> = ({x, de, s, y = 11}) => {
	if (s < de) return null;
	return (
		<group>
			{[0, 1, 2].map((k) => {
				const u = (((s - de) * 0.6 + k / 3) % 1 + 1) % 1;
				const c = ['#ff5d8f', '#3fd0ff', '#ffd23f'][k];
				return Array.from({length: 22}).map((_, i) => {
					const a = (i / 22) * Math.PI * 2;
					const r = 0.3 + u * (3 + (i % 2));
					return <Esf key={`${k}-${i}`} raio={0.2 * (1 - u) + 0.03} c={c} brilho={1.4} p={[x + (k - 1) * 4 + Math.cos(a) * r, y + k * 1.2 + Math.sin(a) * r - u * u * 1.5, -6]} />;
				});
			})}
		</group>
	);
};

const Ilha: React.FC<{x: number; raio?: number; c?: string; children?: React.ReactNode}> = ({x, raio = 5, c = '#5fae4f', children}) => (
	<group position={[x, 0, -3]}>
		<Cil p={[0, -0.6, 0]} raio={raio + 0.8} topo={raio} alt={1.6} c="#e9cf8f" lados={14} />
		<Cil p={[0, 0.35, 0]} raio={raio - 0.8} topo={raio - 1.2} alt={0.5} c={c} lados={14} />
		{children}
	</group>
);
const Predio: React.FC<{p: V3; h: number; l?: number; c?: string}> = ({p, h, l = 1.6, c = '#5b6b8c'}) => (
	<group position={p}>
		<Caixa p={[0, h / 2, 0]} t={[l, h, l]} c={c} />
		{Array.from({length: Math.floor(h / 1.1)}).map((_, i) => (
			<Caixa key={i} p={[0, 0.8 + i * 1.05, l / 2 + 0.03]} t={[l * 0.7, 0.35, 0.05]} c="#ffe27a" brilho={(i * 7) % 3 ? 0.9 : 0.2} />
		))}
	</group>
);
const Palmeira: React.FC<{p: V3}> = ({p}) => (
	<group position={p}>
		<Cil p={[0, 1.6, 0]} r={[0, 0, 0.12]} raio={0.22} topo={0.14} alt={3.2} c="#8a5a3a" />
		{[0, 1, 2, 3, 4].map((i) => (
			<Esf key={i} raio={1.2} escala={[1, 0.14, 0.4]} r={[0, i * 1.26, -0.3]} c="#3f9d4a" p={[-0.2 + Math.cos(i * 1.26) * 0.9, 3.1, -Math.sin(i * 1.26) * 0.9]} />
		))}
	</group>
);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => (
	<group>
		{/* oceano */}
		<Caixa p={[-105, -2.2, -14]} t={[290, 2.4, 44]} c="#12386b" />
		{Array.from({length: 190}).map((_, i) => (
			<Caixa key={i} p={[20 - rnd(i, 1) * 250, -0.95 + Math.sin(q * 0.08 + i) * 0.06, -28 + rnd(i, 2) * 34]} t={[1.2, 0.08, 0.18]} c="#3f7ac2" brilho={0.4} />
		))}
		{Array.from({length: 260}).map((_, i) => (
			<Pedra key={i} p={[30 - rnd(i, 3) * 270, 5 + rnd(i, 4) * 32, -30]} raio={0.07 + rnd(i, 5) * 0.12} c="#ffffff" brilho={1} />
		))}
		<Ilha x={X.kir}>
			<Palmeira p={[-2.6, 0.5, 0]} />
			<Palmeira p={[2.8, 0.5, -1]} />
			<Pessoa p={[0.6, 0.55, 1.4]} roupa="#ff7ac8" bracoD={2.5} bracoE={2.5} />
		</Ilha>
		<Ilha x={X.syd} raio={7} c="#7ba05a">
			<Toro p={[0, 0.5, -1]} raio={5} tubo={0.28} arco={Math.PI} c="#c9d2dd" />
			<Caixa p={[0, 1.9, -1]} t={[12, 0.3, 1.2]} c="#8d98b3" />
			{[-3.5, -1.8, 0, 1.8, 3.5].map((x) => (
				<Caixa key={x} p={[x, 3.2, -1]} t={[0.14, 2.6, 0.14]} c="#c9d2dd" />
			))}
			{[0, 1, 2].map((i) => (
				<Cil key={i} p={[2.6 + i * 1.1, 1.4, 2 - i * 0.3]} r={[0, 0, -0.35]} raio={0.9 - i * 0.15} topo={0.02} alt={2 - i * 0.3} c="#ffffff" lados={5} />
			))}
		</Ilha>
		<Ilha x={X.jap} raio={6}>
			<Cil p={[-1.5, 3.4, -2.5]} raio={4.2} topo={1} alt={5.8} c="#5a6fa8" lados={12} />
			<Cil p={[-1.5, 6.6, -2.5]} raio={1.2} topo={0.4} alt={1} c="#ffffff" lados={12} />
			{[-1, 1].map((l) => (
				<Caixa key={l} p={[2.4 + l * 1.2, 1.8, 1]} t={[0.32, 3, 0.32]} c="#e5484d" />
			))}
			<Caixa p={[2.4, 3.4, 1]} t={[3.8, 0.34, 0.4]} c="#e5484d" />
			<Caixa p={[2.4, 2.6, 1]} t={[3, 0.24, 0.3]} c="#e5484d" />
		</Ilha>
		<Ilha x={X.asia} raio={5.5}>
			{[0, 1, 2, 3].map((i) => (
				<group key={i}>
					<Caixa p={[0, 1 + i * 1.3, 0]} t={[2.4 - i * 0.4, 0.9, 2.4 - i * 0.4]} c="#f2e3c6" />
					<Cil p={[0, 1.6 + i * 1.3, 0]} raio={2.1 - i * 0.35} topo={0.8} alt={0.4} c="#c8553a" lados={4} />
				</group>
			))}
		</Ilha>
		<Ilha x={X.afr} raio={5} c="#d9b46a">
			<Cil p={[-1, 2.6, -1]} raio={3.4} topo={0.02} alt={4} c="#e0bd72" lados={4} />
			<Cil p={[2.4, 1.8, 0]} raio={2} topo={0.02} alt={2.4} c="#cfa95e" lados={4} />
		</Ilha>
		<Ilha x={X.lon} raio={6} c="#6f8f5a">
			<Caixa p={[0, 4, -1]} t={[1.8, 7, 1.8]} c="#c9a45f" />
			<Cil p={[0, 8.4, -1]} raio={1.4} topo={0.02} alt={1.8} c="#5a6fa8" lados={4} />
			<Cil p={[0, 6.4, 0]} r={[Math.PI / 2, 0, 0]} raio={0.75} alt={0.15} c="#ffffff" lados={24} />
			<Predio p={[-2.8, 0.4, 0]} h={2.6} c="#a85b4a" />
			<Predio p={[2.8, 0.4, 0]} h={3.2} c="#a85b4a" />
		</Ilha>
		<Ilha x={X.nor} raio={4}>
			<Cil p={[-1.4, 2.8, -1]} raio={1.6} topo={0.3} alt={5} c="#4f6b55" lados={7} />
			<Palmeira p={[1.8, 0.5, 0]} />
		</Ilha>
		<Ilha x={X.bsb} raio={5.5}>
			{[-0.5, 0.5].map((x) => (
				<Caixa key={x} p={[x, 3.2, -1]} t={[0.7, 5.4, 0.8]} c="#ffffff" />
			))}
			<Esf p={[-2.8, 0.7, 0]} raio={1.5} escala={[1, 0.55, 1]} c="#ffffff" />
			<Toro p={[2.8, 1.5, 0]} r={[Math.PI / 2, 0, 0]} raio={1} tubo={0.4} c="#ffffff" />
			<Pessoa p={[1.5, 0.55, 2]} roupa="#3dbd6a" bracoD={2.5} bracoE={2.5} />
			<Pessoa p={[-1.5, 0.55, 2]} roupa="#ffcf3a" bracoD={2.5} bracoE={2.5} />
		</Ilha>
		<Ilha x={X.acre} raio={5.5} c="#3f8a45">
			{[-3, -1.2, 0.8, 2.8].map((x, i) => (
				<Arvore key={x} p={[x, 0.5, -1 - (i % 2)]} e={1.2 + (i % 2) * 0.4} />
			))}
		</Ilha>
		<Ilha x={X.ny} raio={7} c="#6f7a8c">
			{[-4.4, -2.4, -0.4, 1.6].map((x, i) => (
				<Predio key={x} p={[x, 0.5, -2 - (i % 2)]} h={[5, 8, 6, 9][i]} />
			))}
			<Caixa p={[4.6, 1.4, 1]} t={[1.2, 1.8, 1.2]} c="#c9b79a" />
			<Cil p={[4.6, 3.6, 1]} raio={0.6} topo={0.25} alt={2.6} c="#63b59b" />
			<Esf p={[4.6, 5.2, 1]} raio={0.35} c="#63b59b" />
			<Pedra p={[5.2, 6.4, 1]} raio={0.3} c={AMAR} brilho={1.3} />
		</Ilha>
		{[-1, 1].map((l) => (
			<Ilha key={l} x={X.sam + l * 5} raio={3.6}>
				<Palmeira p={[l * 1.2, 0.5, -0.6]} />
				<Pessoa p={[-l * 0.8, 0.55, 1.2]} roupa={l > 0 ? '#3fb0ff' : '#ff9b3a'} bracoD={2.4} />
			</Ilha>
		))}
		<Ilha x={X.baker} raio={3} c="#c9b96a">
			<Pedra p={[1.6, 0.8, 0]} raio={0.5} c="#8a7446" />
		</Ilha>
		<Fogos x={X.kir} de={T.primeiro} s={s} />
		<Fogos x={X.syd} de={T.sydney + 0.6} s={s} />
		<Fogos x={X.jap} de={T.japao + 1.2} s={s} y={12} />
		<Fogos x={X.asia} de={T.asia + 1} s={s} />
		<Fogos x={X.afr} de={T.asia + 2} s={s} />
		<Fogos x={X.lon} de={T.londres + 0.8} s={s} y={13} />
		<Fogos x={X.nor} de={T.noronha + 0.4} s={s} />
		<Fogos x={X.bsb} de={T.noronha + 1.8} s={s} />
		<Fogos x={X.acre} de={T.acre + 0.8} s={s} />
		<Fogos x={X.ny} de={T.ny + 0.8} s={s} y={13} />
		<Fogos x={X.sam} de={T.virada + 2.4} s={s} />
		<Fogos x={X.baker} de={T.quando + 0.4} s={s} y={10} />
		<Esf p={[12, 24, -29]} raio={2.6} c="#fdf6d8" brilho={1.2} />
	</group>
);

const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: () => ['#070d26', '#2a3d78'],
	luz: () => 0.95,
	trajeto: TRAJ,
	humor: [[0, 'feliz'], [T.oeste, 'assustada'], [T.sydney + 1, 'feliz'], [T.asia, 'tonta'], [T.londres, 'feliz'], [T.virada, 'assustada'], [T.dobra, 'feliz'], [T.quando, 'aliviada']],
	camera: [
		[0, [1, 1, 11], [0, 0, 0], 46, 'g'],
		[T.dia + 1.4, [8, 10, 30], [-12, 2, -3], 52],
		[T.ilha + 2, [2, 2, 17], [0, -0.6, -2], 50, 'g'],
		[T.primeiro + 2, [-3, 1, 19], [0, 0, -3], 52, 'g'],
		[T.oeste + 0.6, [7, 3, 15], [-3, 0, -1], 54, 'g'],
		[T.sydney + 1.6, [1, 0, 23], [0, -0.6, -3], 52, 'g'],
		[T.japao + 2, [-3, 1, 21], [0, -0.6, -3], 52, 'g'],
		[T.almoco + 1.2, [2, 2, 18], [0, -0.6, -3], 52, 'g'],
		[T.asia + 1.4, [8, 3, 19], [-3, -1, -3], 56, 'g'],
		[T.londres + 1.4, [-2, 1, 22], [0, -0.4, -3], 52, 'g'],
		[T.brasil + 1.5, [6, 6, 20], [-8, -1, -3], 56, 'g'],
		[T.noronha + 1.4, [3, 2, 19], [0, -1, -3], 52, 'g'],
		[T.acre + 1.6, [-3, 3, 19], [0, -1, -3], 52, 'g'],
		[T.ny + 1.8, [1, 0, 25], [0, -0.8, -3], 52, 'g'],
		[T.virada + 3, [-3, 5, 22], [-3, -2, -3], 54, 'g'],
		[T.dif + 1.5, [-3, 9, 21], [-3, -3, -3], 54, 'g'],
		[T.dobra + 3, [3, 5, 21], [3, -1.6, -3], 54, 'g'],
		[T.ultima + 2.6, [2, 3, 15], [0, -0.8, -2], 50, 'g'],
		[T.quando + 1.8, [-3, 4, 20], [0, 0.6, -3], 54, 'g'],
		[T.onde + 0.6, [-1, 2, 13], [0, 0, 0], 48, 'g'],
		[T.fim, [1, 1, 11], [0, 0, 0], 46, 'g'],
	],
	pilulas: [
		{texto: 'VOCÊ: 00:00', de: 0.4, ate: T.ilha, ponto: 'voce', cor: AMAR},
		{texto: 'KIRITIMATI', de: T.ilha + 1.4, ate: T.oeste, ponto: [X.kir, 2.6, 0], cor: '#3dbd6a'},
		{texto: '07:00 EM BRASÍLIA', de: T.primeiro + 1.4, ate: T.oeste, ponto: 'voce', cor: AMAR},
		{texto: 'SYDNEY • 10:00 BR', de: T.sydney + 1, ate: T.japao, ponto: 'voce', cor: '#3fb0ff'},
		{texto: 'JAPÃO • 12:00 BR', de: T.japao + 1.4, ate: T.asia, ponto: 'voce', cor: '#e5484d'},
		{texto: 'LONDRES • 21:00 BR', de: T.londres + 1.2, ate: T.brasil, ponto: 'voce', cor: '#a78bfa'},
		{texto: 'NORONHA • 23:00', de: T.noronha + 0.4, ate: T.noronha + 1.8, ponto: 'voce', cor: '#3dbd6a'},
		{texto: 'BRASÍLIA • 00:00', de: T.noronha + 1.9, ate: T.acre, ponto: 'voce', cor: AMAR},
		{texto: 'ACRE • 02:00 BR', de: T.acre + 0.9, ate: T.ny, ponto: 'voce', cor: '#3f8a45'},
		{texto: 'NOVA YORK • 02:00 BR', de: T.ny + 0.9, ate: T.virada, ponto: 'voce', cor: '#63b59b'},
		{texto: 'SAMOA', de: T.virada + 2.6, ate: T.ultima, ponto: [X.sam - 5, 3.4, -1], cor: '#ff9b3a'},
		{texto: 'SAMOA AMERICANA', de: T.virada + 3, ate: T.ultima, ponto: [X.sam + 5, 6, -1], cor: '#3fb0ff'},
		{texto: '1 DIA DE DIFERENÇA', de: T.dif + 0.6, ate: T.dobra, ponto: 'voce', cor: '#e5484d'},
		{texto: 'ILHA BAKER', de: T.ultima + 2, ate: T.quando, ponto: [X.baker, 2.4, -1], cor: '#c9b96a'},
		{texto: '26 HORAS DEPOIS', de: T.quando + 1, ate: T.onde, ponto: 'voce', cor: AMAR},
	],
	titulos: [
		{texto: 'VOCÊ É A\nMEIA-NOITE', de: 0, ate: T.ilha},
		{texto: 'ONDE TUDO\nCOMEÇA', de: T.ilha, ate: T.oeste},
		{texto: 'RUMO AO\nOESTE', de: T.oeste, ate: T.brasil},
		{texto: 'CHEGOU A\nSUA VEZ', de: T.brasil, ate: T.ny},
		{texto: 'A VIRADA', de: T.virada, ate: T.ultima},
		{texto: 'A ÚLTIMA\nPARADA', de: T.ultima, ate: T.onde},
	],
	cta: {de: T.onde + 0.3, pergunta: 'Onde você vai estar\nna virada?'},
};

export const pecaMeianoite = criarPeca(mundo);

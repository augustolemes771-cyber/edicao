// "Você é um dente de mamute" (@lobaoooauauau): praia de hoje (x=0), a boca do gigante (x=-60), a lama em corte (x=-35),
// as terras que o mar engoliu (x=-18) e a casa (x=16).
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Arvore, Caixa, Casa, Cil, Esf, Nuvem, Pedra, Pessoa, Rosto, Tubo, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	volte: t('Volte comigo'), boca: t('Você está na'), moer: t('Seu trabalho'), seis: t('E você não'), novo: t('O dente novo'), cai: t('Um dia o'), corpo: t('O corpo'),
	lama: t('A lama'), eras: t('Eras de'), mar: t('Onde hoje'), derrete: t('O gelo derrete'), praia: t('Até que um'), menina: t('Uma menina de'), listras: t('Mas as listras'),
	casa: t('E ela te'), cient: t('Cientistas'), virada: t('A virada'), voce: t('E você o'), segue: t('E segue'), fim: t.total,
};
const DENTE = '#d9b98a';
const PELO = '#7a4a2a';
const AGUA = '#3fa9e0';
const AREIA = '#e9cf93';
const AMAR = '#ffd23f';
const VERM = '#e5484d';

const TRAJ: [number, V3][] = [
	[0, [0.9, 4, 1]], [0.7, [3.4, 5.6, 0]], [1.4, [0.9, 3.8, 1]], [2.1, [3.2, 5.4, 0]], [T.volte, [1, 4, 1]],
	[T.volte + 1.6, [-56, 5, 2]], [T.cai, [-56, 5, 2]], [T.cai + 1.4, [-55, 1.2, 3]], [T.lama, [-36, 1.1, 2]], [T.lama + 3, [-36, -4.4, 2]], [T.mar, [-36, -4.4, 2]],
	[T.mar + 1.5, [-18, -4.4, 2]], [T.praia, [-18, -4.4, 2]], [T.praia + 1.2, [0, 1, 2]], [T.menina + 0.8, [0, 1, 2]], [T.menina + 1.8, [0.9, 3.8, 1]],
	[T.casa, [0.9, 3.8, 1]], [T.casa + 1.8, [16, 3, 1]], [T.virada, [16, 3, 1]], [T.voce, [15, 3.6, 2]], [T.fim, [15, 3.6, 2]],
];

const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q}) => (
	<group>
		<Caixa p={[0, 0.15, 0]} t={[1.6, 1.15, 0.95]} c={DENTE} />
		<Esf p={[0, 0.15, -0.05]} raio={0.82} escala={[1.05, 0.8, 0.6]} c={DENTE} />
		{[-0.62, -0.31, 0, 0.31, 0.62].map((x) => (
			<Caixa key={x} p={[x, 0.82, 0]} t={[0.17, 0.3, 0.97]} c="#8a6238" />
		))}
		{[-0.45, 0.45].map((x) => (
			<Cil key={x} p={[x, -0.72, -0.05]} r={[0, 0, x * 0.35]} raio={0.04} topo={0.3} alt={0.8} c="#b9925f" />
		))}
		<Rosto p={[0, 0.1, 0.55]} e={1} humor={humor} q={q} />
	</group>
);

const Mamute: React.FC<{p: V3; q: number; deitado: number}> = ({p, q, deitado}) => (
	<group position={[p[0], p[1] - deitado * 3.2, p[2]]} rotation={[0, 0, -deitado * 0.35]}>
		<Esf p={[-6.5, 7.2, -3]} raio={4} escala={[1.25, 1, 0.85]} c={PELO} />
		<Esf p={[-5, 10, -3]} raio={2.4} c="#6b3f22" />
		{[[-9.5, -4], [-7.5, -1], [-4, -4.4], [-2.4, -1.4]].map(([x, z]) => (
			<Cil key={x} p={[x, 2.4, z]} raio={0.95} alt={4.8} c="#6b3f22" />
		))}
		<Esf p={[0, 8.4, -2]} raio={3.1} c={PELO} />
		<Esf p={[-1.6, 8.4, -0.4]} r={[0, 0, 0.2]} raio={1.8} escala={[0.8, 1.2, 0.25]} c="#8d5a34" />
		<Esf p={[1.8, 9.4, 0.6]} raio={0.38} c="#1b1208" />
		{/* boca aberta em corte */}
		<Esf p={[3, 4.9 + Math.sin(q * 0.2) * 0.12, -0.6]} raio={2.6} escala={[1.15, 0.75, 0.25]} c="#7a2430" />
		<Esf p={[2.8, 2.6 - Math.sin(q * 0.2) * 0.2, -1]} raio={2.2} escala={[1.2, 0.45, 0.6]} c={PELO} />
		<Tubo pts={[[2.4, 8, -1.5], [5.6, 7, -2], [6.6, 3.4, -2], [5.8, 0.8, -2], [6.8, 0.6, -2]]} raio={0.85} c="#6b3f22" />
		{[-3.6, -0.4].map((z) => (
			<Tubo key={z} pts={[[1.4, 5.6, z], [4.2, 2.2, z + 0.4], [7.8, 2, z + 0.6], [9.4, 4.4, z + 0.4]]} raio={0.36} c="#f6ecd6" />
		))}
	</group>
);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const deitado = suave(rampa(s, T.cai, T.cai + 1.3));
	const some = suave(rampa(s, T.corpo, T.corpo + 1.5));
	const sobe = suave(rampa(s, T.derrete, T.derrete + 3.5));
	const gelo = suave(rampa(s, T.eras, T.eras + 0.8)) * (0.6 + 0.4 * Math.sin((s - T.eras) * 3));
	const conveio = rampa(s, T.seis, T.novo + 3);
	const mao = s < T.volte + 1;
	const xm = s < 2.1 ? 2 + Math.sin(s * 4.4) * 1.1 : 0.9;
	return (
		<group>
			{/* praia de hoje */}
			<Caixa p={[2, -0.5, -1]} t={[24, 1, 10]} c={AREIA} />
			<Caixa p={[2, -5, -1.2]} t={[24, 8, 9.6]} c="#a9713f" />
			<Caixa p={[2, -0.2, -26]} t={[50, 0.6, 40]} c={AGUA} />
			{Array.from({length: 22}).map((_, i) => (
				<Esf key={i} raio={0.5} escala={[1.6, 0.35, 0.7]} c="#dff4ff" p={[-10 + rnd(i, 1) * 26, 0.1 + Math.sin(q * 0.08 + i) * 0.18, -7 - rnd(i, 2) * 12]} />
			))}
			{Array.from({length: 40}).map((_, i) => (
				<Pedra key={i} raio={0.12 + rnd(i, 3) * 0.25} c={i % 2 ? '#c9b79a' : '#a99a86'} p={[-9 + rnd(i, 4) * 21, 0.05, -4 + rnd(i, 5) * 7]} />
			))}
			{/* a menina (desenho) segurando o dente */}
			{s < T.casa + 1 ? (
				<group position={[-1.7, 0, -0.6]}>
					<Pessoa p={[0, 0, 0]} e={1.9} roupa="#e06aa8" cabelo="#a5541f" bracoD={(mao || s > T.menina + 1 ? 1.9 + (s < 2.1 ? Math.sin(s * 4.4) * 0.6 : 0) : 0.2)} />
					{mao && s < 2.3 ? <Esf p={[xm, 3.4, 0.4]} raio={0.1} c="#ffffff" op={0.5} /> : null}
				</group>
			) : null}
			{/* o gigante e o capim */}
			<Caixa p={[-62, -0.5, -3]} t={[38, 1, 14]} c="#79b84a" />
			<Caixa p={[-62, -5, -3.2]} t={[38, 8, 13.6]} c="#8a5a34" />
			{some < 1 ? (
				<group scale={[1, 1 - some * 0.75, 1]}>
					<Mamute p={[-60, 0, 0]} q={q} deitado={deitado} />
				</group>
			) : null}
			{Array.from({length: 90}).map((_, i) => (
				<Cil key={i} p={[-78 + rnd(i, 7) * 34, 0.5, -7 + rnd(i, 8) * 10]} r={[0, 0, Math.sin(q * 0.07 + i) * 0.2]} raio={0.09} topo={0.01} alt={0.9 + rnd(i, 9)} c={i % 2 ? '#c9b14a' : '#9fc24a'} />
			))}
			{/* capim sendo moído */}
			{s > T.moer && s < T.seis
				? Array.from({length: 16}).map((_, i) => <Caixa key={i} p={[-56 + Math.cos(q * 0.3 + i) * (0.8 + rnd(i, 2)), 3.9 + rnd(i, 3) * 0.8, 2 + Math.sin(q * 0.3 + i) * 0.5]} r={[0, 0, i]} t={[0.5, 0.09, 0.09]} c="#c9b14a" />)
				: null}
			{/* seis jogos: os dentes novos vêm de trás e empurram os velhos */}
			{s > T.seis && s < T.cai
				? [0, 1, 2, 3, 4, 5].map((i) => {
						const x = -62.5 + i * 1.9 + conveio * 3.6;
						return (
							<group key={i} position={[x, 7.6, 2]}>
								<Caixa t={[1.2, 0.85, 0.5]} c={x > -53.5 ? '#9a8062' : DENTE} />
								{[-0.35, 0, 0.35].map((dx) => (
									<Caixa key={dx} p={[dx, 0.5, 0]} t={[0.15, 0.2, 0.52]} c="#8a6238" />
								))}
							</group>
						);
					})
				: null}
			<Arvore p={[-76, 0, -8]} e={1.8} />
			{/* lama em camadas, em corte */}
			<Caixa p={[-35, -1, -3]} t={[16, 1.9, 9]} c="#8a6a48" />
			<Caixa p={[-35, -3, -3.2]} t={[16, 2, 8.8]} c="#75553a" />
			<Caixa p={[-35, -5.5, -3.4]} t={[16, 3, 8.6]} c="#5e422e" />
			<Caixa p={[-35, -9, -3.6]} t={[16, 4, 8.4]} c="#493222" />
			{s > T.lama
				? Array.from({length: 40}).map((_, i) => (
						<Pedra key={i} raio={0.2 + rnd(i, 11) * 0.25} c="#9a7a54" p={[-40 + rnd(i, 12) * 10, 6 - (((rnd(i, 13) * 11 + q * 0.08) % 11)), 1 + rnd(i, 14) * 1.5]} op={s < T.eras ? 1 : 0} />
					))
				: null}
			{/* gelo que vem e vai */}
			{s > T.eras && s < T.mar + 1 ? (
				<group position={[-36, 0, -2]}>
					{[0, 1, 2, 3, 4, 5, 6].map((i) => (
						<Pedra key={i} p={[-6 + i * 2, gelo * 1.4 - 1.2, -1 - (i % 3)]} raio={0.6 + gelo * (1.2 + (i % 2))} c="#e8f6ff" brilho={0.25} />
					))}
				</group>
			) : null}
			{/* a terra que ligava a Inglaterra à Europa, e o mar subindo */}
			<Caixa p={[-18, -5.6, -9]} t={[18, 9, 6]} c="#5e422e" />
			<Caixa p={[-18, -0.7, -10]} t={[18, 1, 9]} c="#6cc04a" />
			{[-24, -20.5, -16, -12.5].map((x, i) => (
				<Arvore key={x} p={[x, -0.2, -9 - (i % 2) * 3]} e={1.1 + (i % 2) * 0.4} />
			))}
			{s > T.mar && s < T.praia + 1 ? <Caixa p={[-18, -2.4 + sobe * 3.4, -6]} t={[18.2, 2.6 + sobe * 1.2, 14]} c={AGUA} op={0.5} /> : null}
			{/* casa e cientistas */}
			<Caixa p={[22, -0.5, -2]} t={[18, 1, 10]} c="#79b84a" />
			<Caixa p={[22, -5, -2.2]} t={[18, 8, 9.6]} c="#8a5a34" />
			<Casa p={[16, 0, -3]} larg={8} alt={6} prof={4} aberta />
			{s > T.cient - 0.6 ? (
				<group>
					<Caixa p={[16, 1.4, 0]} t={[4.4, 0.25, 1.6]} c="#a97b50" />
					<Pessoa p={[12.6, 0, -0.4]} e={1.8} roupa="#ffffff" bracoD={1.5} />
					<Pessoa p={[19.4, 0, -0.4]} e={1.8} roupa="#ffffff" cabelo="#1d1d1d" bracoE={1.5} />
					<group position={[18, 3.9, 2.4]}>
						<Cil r={[Math.PI / 2, 0, 0]} raio={0.8} alt={0.08} c="#bfe6ff" op={0.3} />
						<Cil p={[0.9, -0.9, 0]} r={[0, 0, 0.8]} raio={0.13} alt={1.1} c="#2a1c14" />
					</group>
				</group>
			) : null}
			<Nuvem p={[-30, 20, -50]} e={2.4} />
			<Nuvem p={[14, 17, -45]} e={1.8} />
			<Esf p={[-50, 26, -55]} raio={4} c="#fff1b8" brilho={1.3} />
		</group>
	);
};

const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: (s) => (s > T.lama && s < T.praia ? ['#3a4b66', '#9fb6cc'] : s > T.boca && s < T.cai ? ['#f29a4a', '#ffe3a8'] : ['#5fa8e0', '#dff0f8']),
	trajeto: TRAJ,
	humor: [[0, 'assustada'], [T.volte, 'feliz'], [T.moer, 'tonta'], [T.seis, 'feliz'], [T.cai, 'assustada'], [T.lama, 'enjoada'], [T.mar, 'assustada'], [T.praia, 'aliviada'], [T.menina, 'assustada'], [T.listras, 'aliviada'], [T.cient, 'feliz'], [T.virada, 'assustada'], [T.voce, 'feliz']],
	camera: [
		[0, [-0.6, 0.4, 14], [-1.5, -0.5, 0], 48, 'g'],
		[T.volte, [1, 1.4, 14], [-0.8, -0.4, 0], 50, 'g'],
		[T.volte + 2.4, [-2, 2, 22], [-2.5, 0.6, 0], 52, 'g'],
		[T.boca + 2.5, [1, 1.6, 27], [-3.5, 1.2, 0], 52, 'g'],
		[T.moer + 1.4, [1, 0.6, 11], [0, 0, 0], 48, 'g'],
		[T.seis + 1.2, [-1, 1.8, 17], [-0.8, 1.2, 0], 50, 'g'],
		[T.cai + 1, [-2, 4, 22], [-3, 2.2, 0], 54, 'g'],
		[T.lama + 2.5, [1, 2.5, 15], [0, 0.6, 0], 50, 'g'],
		[T.eras + 1.5, [-2, 6, 19], [0, 2.4, 0], 52, 'g'],
		[T.mar + 2, [0, 8, 26], [0, 2.4, -4], 54, 'g'],
		[T.derrete + 3, [3, 6, 23], [0, 2.4, -4], 54, 'g'],
		[T.praia + 1.6, [2, 3, 13], [0, 0.6, 0], 50, 'g'],
		[T.menina + 2, [1, 0.8, 13], [-1.2, -0.4, 0], 50, 'g'],
		[T.listras + 1.2, [0.6, 0.6, 7.5], [-0.2, 0, 0], 46, 'g'],
		[T.casa + 2.4, [0, 2.5, 18], [0.4, 0, -1], 52, 'g'],
		[T.cient + 2, [2.5, 1.5, 13], [0.3, -0.2, 0], 50, 'g'],
		[T.virada + 2.5, [-1.5, 0.8, 9], [0, 0, 0], 46, 'g'],
		[T.fim, [-0.6, 0.6, 14], [-1.5, -0.2, 0], 48, 'g'],
	],
	pilulas: [
		{texto: 'VOCÊ', de: 0.4, ate: T.volte, ponto: 'voce', cor: DENTE},
		{texto: 'MAMUTE: CERCA DE 4 m', de: T.boca + 1.4, ate: T.moer, ponto: [-62, 12.5, 0], cor: PELO},
		{texto: 'RALADOR DE CAPIM', de: T.moer + 2.4, ate: T.seis, ponto: 'voce', cor: '#9fc24a'},
		{texto: 'ATÉ 6 JOGOS DE DENTES', de: T.seis + 0.8, ate: T.cai, ponto: [-56, 8.6, 2], cor: AMAR},
		{texto: 'CAMADAS DE LAMA', de: T.lama + 1.6, ate: T.eras, ponto: 'voce', cor: '#8a6a48'},
		{texto: 'ERAS DE GELO', de: T.eras + 0.3, ate: T.mar, ponto: [-36, 3.5, -2], cor: '#8fd0f5'},
		{texto: 'INGLATERRA + EUROPA', de: T.mar + 2.2, ate: T.derrete, ponto: [-18, 3.5, -8], cor: '#3dbd6a'},
		{texto: 'DOGGERLAND SOB O MAR', de: T.derrete + 2, ate: T.praia, ponto: [-18, 4, -8], cor: AGUA},
		{texto: 'COVEHITHE, INGLATERRA', de: T.praia + 1.3, ate: T.menina, ponto: 'voce', cor: VERM},
		{texto: 'QUASE FOI PRO MAR', de: T.menina + 2, ate: T.listras, ponto: 'voce', cor: AGUA},
		{texto: 'AS LISTRAS', de: T.listras + 0.5, ate: T.casa, ponto: 'voce', cor: '#8a6238'},
		{texto: 'MAMUTE-DA-ESTEPE', de: T.cient + 1.6, ate: T.cient + 3.6, ponto: 'voce', cor: PELO},
		{texto: '≈ 700 MIL ANOS', de: T.cient + 3.7, ate: T.virada, ponto: 'voce', cor: VERM},
		{texto: 'NOSSA ESPÉCIE: ≈ 300 MIL', de: T.virada + 2.4, ate: T.voce, ponto: 'voce', cor: AMAR},
	],
	titulos: [
		{texto: 'VOCÊ É UM\nDENTE DE MAMUTE', de: 0, ate: T.boca},
		{texto: 'O GIGANTE', de: T.boca, ate: T.cai},
		{texto: 'O FIM DELE', de: T.cai, ate: T.lama},
		{texto: 'A ESPERA', de: T.lama, ate: T.mar},
		{texto: 'O MAR SOBE', de: T.mar, ate: T.praia},
		{texto: 'HOJE', de: T.praia, ate: T.casa},
		{texto: 'A DESCOBERTA', de: T.casa, ate: T.virada},
		{texto: 'A VIRADA', de: T.virada, ate: T.voce},
	],
	cta: {de: T.voce + 0.2, pergunta: 'O que você já achou\nna areia?'},
};

export const pecaDente = criarPeca(mundo);

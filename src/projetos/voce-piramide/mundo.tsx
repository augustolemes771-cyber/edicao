// "Você é quem entra na pirâmide de Sahuré" (@lobaoooauauau): pirâmide em corte, corredor, granito, antessala e o quarto real.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Caixa, Cil, Esf, Pedra, Rosto, Toro, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	voce: t('Você é quem'), abusir: t('Você está em'), piramide: t('É a pirâmide'), fora: t('Por fora'), teve: t('Já teve'), entrada: t('Você acha a'), desce: t('Desce por'), granito: t('Passa por'), sala: t('Lá dentro'),
	muita: t('Muita gente'), naofoi: t('Mas não foi'), ante: t('Era só'), oeste: t('O quarto de'), abre: t('Você abre'), pedra: t('Pedra por'), chao: t('No chão'), volta: t('Em volta'), tampa: t('A tampa'), ladroes: t('Porque os'), anuncio: t('O anúncio'), milhares: t('Milhares de'), oque: t('O que você acha'), fim: t.total,
};
const TRAJ: [number, V3][] = [
	[0, [13, -4, 0]], [T.voce, [13, -4, 0]], [T.fora, [-19, 1, 0]], [T.entrada, [-19, 1, 0]], [T.entrada + 1.2, [-14.5, 1, 0]], [T.desce, [-14, 0.6, 0]], [T.granito, [-8.5, -3.4, 0]], [T.granito + 1.4, [-6, -4, 0]], [T.sala, [-4, -4, 0]], [T.sala + 0.8, [0, -4, 0]], [T.oeste, [0.5, -4, 0]], [T.abre, [4.5, -4, 0]], [T.chao - 0.4, [8, -4, 0]], [T.chao + 0.6, [12, -4, 0]], [T.tampa, [13.5, -3.6, 0]], [T.fim, [13.5, -3.6, 0]],
];

const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q}) => (
	<group>
		<Caixa p={[0, -0.55, 0]} t={[0.95, 0.9, 0.6]} c="#c9a15a" />
		{[-0.25, 0.25].map((x) => <Caixa key={x} p={[x, -1.25, 0]} t={[0.32, 0.6, 0.4]} c="#5a4630" />)}
		<Esf p={[0, 0.35, 0]} raio={0.68} c="#e8b48c" />
		<Cil p={[0, 0.9, 0]} raio={0.95} alt={0.14} c="#8a6a3a" />
		<Cil p={[0, 1.18, 0]} raio={0.6} topo={0.48} alt={0.5} c="#9c7a46" />
		<Rosto p={[0, 0.28, 0.68]} e={0.78} humor={humor} q={q} />
		<group position={[0.78, -0.5, 0.3]}>
			<Cil p={[0, 0, 0]} raio={0.09} alt={0.7} c="#3a2a1a" />
			<Esf p={[0, 0.5, 0]} raio={0.2 + Math.sin(q * 0.4) * 0.03} c="#ffb21f" brilho={1.4} />
		</group>
	</group>
);

const escuro = '#2a1a0e';
// vão aberto no corte: retângulo escuro com o chão embaixo
const Vao: React.FC<{x: number; y: number; w: number; h: number; r?: number}> = ({x, y, w, h, r = 0}) => (
	<group position={[x, y, -1.15]} rotation={[0, 0, r]}>
		<Caixa t={[w, h, 0.1]} c={escuro} />
		<Caixa p={[0, -h / 2, 0.3]} t={[w, 0.22, 0.7]} c="#8c6a40" />
	</group>
);

const Piramide: React.FC = () => (
	<group>
		{Array.from({length: 24}).map((_, i) => {
			const y = -6.4 + i * 1.1;
			const meia = 24 - i * 0.92;
			const topo = i > 18;
			const n = Math.max(1, Math.round((meia * 2) / 3.2));
			return Array.from({length: n}).map((__, k) => {
				if (topo && rnd(i * 31 + k, 3) > 0.62) return null;
				const w = (meia * 2) / n;
				return <Caixa key={`${i}-${k}`} p={[-meia + w * (k + 0.5), y + (topo ? rnd(k, i) * 0.3 : 0), -4.2]} t={[w - 0.08, 1.04, 5.9 + rnd(i, k) * 0.15]} c={['#d9b677', '#cfa862', '#c49c58'][(i + k * 2) % 3]} />;
			});
		})}
	</group>
);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const abre = (k: number) => suave(rampa(s, T.abre + k * 0.22, T.abre + k * 0.22 + 0.9));
	return (
		<group>
			<Caixa p={[0, -10.5, -4]} t={[120, 7, 10]} c="#b98f52" />
			{Array.from({length: 70}).map((_, i) => <Pedra key={i} raio={0.25 + rnd(i, 1) * 0.6} c="#caa468" p={[-45 + rnd(i, 2) * 90, -6.9 - rnd(i, 3) * 0.3, Math.abs(rnd(i, 2) - 0.5) > 0.3 ? -1 : -9]} />)}
			<Piramide />
			{/* entrada norte, corredor, antessala, quarto */}
			<Vao x={-15} y={1} w={3.4} h={2.6} />
			<Vao x={-10.5} y={-1.6} w={9} h={2.6} r={-0.62} />
			<Vao x={-5.6} y={-4} w={4} h={2.8} />
			<Vao x={0} y={-3.6} w={7.4} h={4.6} />
			<Vao x={6} y={-4} w={5} h={2.6} />
			<Vao x={13.2} y={-3.4} w={9.6} h={5} />
			{/* teto em duas águas das salas */}
			{[[0, -1.1, 7.4], [13.2, -0.7, 9.6]].map(([x, y, w]) => [-1, 1].map((l) => <Caixa key={`${x}${l}`} p={[x + (l * w) / 4, y + 0.5, -0.9]} r={[0, 0, -l * 0.28]} t={[w / 2 + 0.3, 0.5, 0.5]} c="#eadfc4" />))}
			{/* granito rosa levantado */}
			<Caixa p={[-6.3, -2.2 - (s > T.granito + 0.9 ? 0 : 1.5), -0.7]} t={[0.8, 1.6, 0.5]} c="#d98a86" />
			{/* poeira e pedras caindo no começo */}
			{s < T.abusir
				? Array.from({length: 26}).map((_, i) => {
						const u = (rnd(i, 4) + s * (0.5 + rnd(i, 5) * 0.4)) % 1;
						const x = 13 + (i % 2 ? 1 : -1) * (1.2 + rnd(i, 6) * 2.8);
						return <Pedra key={i} raio={0.16 + rnd(i, 7) * 0.36} c={i % 2 ? '#d9b677' : '#a98448'} p={[x, -0.9 - u * 5, -0.3 + rnd(i, 8) * 1.2]} r={[u * 6, u * 4, i]} />;
					})
				: null}
			{s < T.voce ? <Pedra p={[11.2, -0.8 - Math.min(1, s * 0.6) * 3.6, 0.4]} raio={1.1} c="#b8925a" r={[s * 2, s, 0]} /> : null}
			{/* escombros que saem do caminho */}
			{Array.from({length: 22}).map((_, i) => {
				const k = abre(i * 0.4);
				const x = 4 + rnd(i, 9) * 4;
				const y = -5 + rnd(i, 10) * 2.2;
				return <Pedra key={i} raio={0.42 + rnd(i, 11) * 0.4} c={i % 2 ? '#c49c58' : '#a98448'} p={[x + k * (rnd(i, 12) - 0.5) * 2, y - k * (y + 5), -0.5 - k * 0.5]} r={[i + k * 3, i * 2, k]} />;
			})}
			{/* buraco do baú canópico */}
			<group position={[11, -5.55, -0.2]}>
				<Caixa t={[1.4, 0.25, 1.4]} c="#120a05" />
				{s > T.chao + 0.3 && s < T.volta ? <Toro r={[Math.PI / 2, 0, 0]} raio={1} tubo={0.08} c="#ffd23f" brilho={1.2} /> : null}
			</group>
			{/* basalto: pedaços da caixa e da tampa */}
			{[[9.5, -5.2, 0.5], [15, -5.1, 0.6], [16.2, -4.7, -0.4], [14.4, -5.3, 1.1], [16.8, -5.25, 0.5]].map(([x, y, z], i) => (
				<Pedra key={i} p={[x, y, z]} raio={0.45 + (i % 2) * 0.2} c="#34343c" metal={0.35} r={[i, i * 2, i * 0.7]} />
			))}
			<group position={[15.4, -4.2, -0.6]} rotation={[0, 0, 0.25]}>
				<Caixa t={[2.6, 0.5, 1]} c="#2b2b33" metal={0.35} />
				<Caixa p={[-1.6, -0.5, 0]} r={[0, 0, 0.7]} t={[0.9, 0.5, 1]} c="#2b2b33" metal={0.35} />
			</group>
			{s > T.volta && s < T.ladroes ? <Toro p={[15.4, -4.4, 0.6]} raio={2.1 + Math.sin(q * 0.2) * 0.1} tubo={0.06} c="#ffd23f" brilho={1} /> : null}
			{/* ladrões (sombras) */}
			{s > T.ladroes - 0.2 && s < T.anuncio
				? [0, 1].map((i) => (
						<group key={i} position={[17.5 - (s - T.ladroes) * 0.5 + i * 1.6, -4.4 + Math.abs(Math.sin(q * 0.2 + i)) * 0.15, 0.2]}>
							<Caixa p={[0, 0, 0]} t={[0.8, 1.3, 0.4]} c="#15101a" />
							<Esf p={[0, 1.05, 0]} raio={0.45} c="#15101a" />
							<Esf p={[0.35, -0.2, 0.3]} raio={0.4} c="#6a4a26" />
							{[-0.14, 0.14].map((x) => <Esf key={x} p={[x - 0.1, 1.1, 0.44]} raio={0.07} c="#ffe27a" brilho={1.5} />)}
						</group>
					))
				: null}
			{/* calendário do anúncio */}
			{s > T.anuncio && s < T.oque ? (
				<group position={[13.5, 1, 0]}>
					<Caixa t={[2.6, 2.4, 0.2]} c="#ffffff" />
					<Caixa p={[0, 0.9, 0.12]} t={[2.6, 0.6, 0.1]} c="#e5484d" />
					{Array.from({length: 12}).map((_, i) => <Caixa key={i} p={[-0.9 + (i % 4) * 0.6, 0.25 - Math.floor(i / 4) * 0.55, 0.12]} t={[0.3, 0.3, 0.06]} c={i === 6 ? '#ffd23f' : '#9aa6b8'} />)}
				</group>
			) : null}
			{/* altura */}
			{s > T.teve - 0.2 && s < T.entrada ? (
				<group position={[9, 0, 0.2]}>
					<Caixa p={[0, 7, 0]} t={[0.22, 27, 0.1]} c="#ffffff" brilho={1} />
					{[-6.5, 20.5].map((y) => <Caixa key={y} p={[0, y, 0]} t={[2, 0.22, 0.1]} c="#ffffff" brilho={1} />)}
				</group>
			) : null}
			<Esf p={[-34, 30, -40]} raio={5} c="#ffd56a" brilho={1} />
		</group>
	);
};

const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: () => ['#f0a24a', '#ffe3ad'],
	trajeto: TRAJ,
	humor: [[0, 'assustada'], [T.voce, 'feliz'], [T.desce, 'assustada'], [T.sala, 'feliz'], [T.naofoi, 'assustada'], [T.abre, 'tonta'], [T.chao, 'feliz'], [T.ladroes, 'assustada'], [T.anuncio, 'aliviada'], [T.oque, 'feliz']],
	camera: [
		[0, [14, -2.6, 12], [13, -3.4, 0], 54],
		[T.voce, [12, -2.4, 14], [13, -3.2, 0], 52],
		[T.piramide, [2, 8, 70], [0, 3, 0], 56],
		[T.teve + 1, [-3, 12, 86], [0, 7, 0], 56],
		[T.entrada + 0.6, [-1.5, 1.4, 18], [0, 0.4, 0], 52, 'g'],
		[T.desce + 1, [1.5, 1.2, 15], [0.4, -0.1, 0], 52, 'g'],
		[T.granito + 1.2, [-1, 1, 14], [0, 0.2, 0], 50, 'g'],
		[T.sala + 1.2, [1, 1.2, 17], [0, 0.4, 0], 54, 'g'],
		[T.naofoi + 0.5, [-1.5, 1, 15], [0, 0.3, 0], 52, 'g'],
		[T.oeste + 1, [3, 1.2, 21], [3, 0.4, 0], 56, 'g'],
		[T.pedra, [-1, 1, 16], [0.5, 0.2, 0], 52, 'g'],
		[T.chao + 0.9, [0, 2.2, 14], [-0.4, -0.2, 0], 52, 'g'],
		[T.volta + 1, [1, 1.5, 18], [0.8, 0.2, 0], 54, 'g'],
		[T.ladroes + 1, [0, 1.5, 19], [1.4, 0.4, 0], 54, 'g'],
		[T.anuncio + 1, [-1, 2, 19], [0, 1.8, 0], 54, 'g'],
		[T.milhares + 1.5, [1, 1.5, 17], [0, 1.4, 0], 52, 'g'],
		[T.fim, [-6, 12, 80], [0, 7, 0], 56],
	],
	pilulas: [
		{texto: 'VOCÊ', de: T.voce + 0.2, ate: T.abusir, ponto: 'voce', cor: '#c9a15a'},
		{texto: 'ABUSIR, EGITO', de: T.abusir + 0.5, ate: T.piramide, ponto: 'voce', cor: '#ff4a4a'},
		{texto: 'FARAÓ SAHURÉ', de: T.piramide + 0.6, ate: T.fora + 0.4, ponto: [0, 20, 0], cor: '#ffd23f'},
		{texto: 'QUASE 50 m', de: T.teve + 0.4, ate: T.entrada, ponto: [9, 12, 0], cor: '#ffffff'},
		{texto: 'ENTRADA NORTE', de: T.entrada + 1, ate: T.desce + 0.3, ponto: [-15, 3.2, 0], cor: '#58c8ff'},
		{texto: 'GRANITO ROSA', de: T.granito + 0.4, ate: T.sala, ponto: [-6.3, -1, 0], cor: '#d98a86'},
		{texto: 'O REI AQUI?', de: T.muita + 0.5, ate: T.naofoi, ponto: 'voce', cor: '#ffd23f'},
		{texto: 'ANTESSALA', de: T.ante + 0.2, ate: T.oeste + 0.5, ponto: [0, -0.4, 0], cor: '#ff4a4a'},
		{texto: 'ESCOMBROS', de: T.oeste + 1.6, ate: T.pedra + 0.6, ponto: [6, -2.6, 0], cor: '#c49c58'},
		{texto: 'BAÚ DOS ÓRGÃOS', de: T.chao + 0.9, ate: T.volta, ponto: [11, -3.2, 0], cor: '#ffd23f'},
		{texto: 'SARCÓFAGO DE BASALTO', de: T.volta + 1, ate: T.ladroes, ponto: [15.4, -2.4, 0], cor: '#6a6a78'},
		{texto: 'LADRÕES ANTIGOS', de: T.ladroes + 0.5, ate: T.anuncio, ponto: [17, -2.2, 0], cor: '#ff4a4a'},
		{texto: '11 DE DEZEMBRO DE 2026', de: T.anuncio + 0.6, ate: T.milhares, ponto: [13.5, 2.6, 0], cor: '#ff4a4a'},
		{texto: 'O QUARTO DO REI', de: T.milhares + 0.8, ate: T.oque, ponto: [13.5, -0.6, 0], cor: '#ffd23f'},
	],
	titulos: [
		{texto: 'O TETO\nRUIU', de: 0, ate: T.voce},
		{texto: 'DENTRO DA\nPIRÂMIDE', de: T.voce, ate: T.entrada},
		{texto: 'A ENTRADA', de: T.entrada, ate: T.sala},
		{texto: 'SALA\nERRADA', de: T.sala, ate: T.oeste},
		{texto: 'O QUARTO\nESCONDIDO', de: T.oeste, ate: T.ladroes},
		{texto: 'CHEGARAM\nANTES', de: T.ladroes, ate: T.anuncio},
	],
	cta: {de: T.oque, pergunta: 'O que ainda está escondido\ndebaixo da areia?'},
};

export const peca = criarPeca(mundo);

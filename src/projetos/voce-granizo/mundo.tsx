// "Você é uma pedra de granizo" (@lobaoooauauau): cidade-maquete embaixo e uma nuvem de tempestade em corte por cima.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Arvore, Bloco, Caixa, Casa, Cil, Esf, Fluxo, Nuvem, Pedra, Pessoa, Rosto, Toro, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	gelo: t('Ninguém imagina'), sobe: t('Mas o ar'), nuvens: t('Você passa'), gigante: t('e entra num'), frio: t('Lá em cima'), abaixo: t('É água abaixo'),
	bate: t('Você bate'), cair: t('Agora você'), joga: t('Ele joga'), rapido: t('Quando congela rápido'), devagar: t('Quando congela devagar'),
	camadas: t('Por isso'), golfe: t('Para segurar'), pesada: t('Até que'), virada: t('E aqui vem'), chao: t('No chão'), agua: t('Em minutos'),
	cai: t('Se cair'), viu: t('Você já viu'), fim: t.total,
};
const AMAR = '#ffd23f';
const GELO = '#e8f7ff';

const TRAJ: [number, V3][] = [
	[0, [0, 1.4, 0]], [T.sobe, [0, 1.4, 0]], [T.nuvens + 1, [0, 12, 0]], [T.gigante + 1, [0, 22, 0]], [T.frio + 1, [1, 34, 0]], [T.abaixo + 2, [0, 40, 0]],
	[T.bate + 0.8, [0, 42, 0]], [T.cair + 1.2, [-1, 37, 0]], [T.joga + 1.6, [2, 47, 0]], [T.rapido, [3, 45, 0]], [T.devagar, [-1, 39, 0]], [T.camadas + 1.5, [-3, 44, 0]],
	[T.golfe + 2, [0, 46, 0]], [T.virada, [0, 45, 0]], [T.virada + 2.2, [4, 18, 0]], [T.chao + 0.6, [6, 1, 1]], [T.fim, [6, 1, 1]],
];

const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	const gelo = suave(rampa(s, T.bate + 0.5, T.bate + 1.3)) * (1 - suave(rampa(s, T.agua, T.agua + 1.4)));
	const cresce = 1 + rampa(s, T.joga, T.pesada) * 0.35 - rampa(s, T.chao, T.agua + 1) * 0.35;
	return (
		<group scale={cresce}>
			{gelo < 0.5 ? (
				<group>
					<Esf raio={0.85} c="#38a8ee" rug={0.2} />
					<Cil p={[0, 0.95, 0]} raio={0.55} topo={0.02} alt={0.8} c="#38a8ee" rug={0.2} />
				</group>
			) : (
				<group>
					<Pedra raio={1.05} c={GELO} rug={0.25} brilho={0.15} />
					<Toro r={[0.5, 0.4, 0]} raio={1.0} tubo={0.07} c="#bfe6ff" />
					{Array.from({length: 8}).map((_, i) => (
						<Pedra key={i} raio={0.2} c="#ffffff" p={[Math.cos(i * 0.8) * 0.9, Math.sin(i * 0.8) * 0.9, -0.2]} />
					))}
				</group>
			)}
			<Rosto p={[0, 0, 1.02]} e={0.95} humor={humor} q={q} />
		</group>
	);
};

// Corte da pedra: anéis brancos e transparentes, como cebola.
const Cebola: React.FC<{p: V3; e: number}> = ({p, e}) => (
	<group position={p} scale={e}>
		{[2.2, 1.75, 1.3, 0.85, 0.4].map((r, i) => (
			<Cil key={r} p={[0, 0, i * 0.12]} r={[Math.PI / 2, 0, 0]} raio={r} alt={0.12} lados={28} c={i % 2 ? '#9fd8fb' : '#ffffff'} brilho={0.25} />
		))}
	</group>
);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => (
	<group>
		<Bloco x={3} larg={46} topo={0} frente={4} fundo={-12} cor="#7fae55" />
		<Caixa p={[3, 0.04, 2]} t={[46, 0.06, 2.6]} c="#565b66" />
		{[-12, -6, 12.5].map((x, i) => (
			<Casa key={x} p={[x, 0, -3]} parede={i % 2 ? '#bfe0ff' : '#f2e3c6'} />
		))}
		<Arvore p={[-3, 0, -2]} e={1.1} />
		<Arvore p={[16, 0, 0]} e={1.3} />
		<Pessoa p={[-4.5, 0.05, 1]} roupa="#ff7a2a" />
		{/* janela segura: pessoa dentro de casa aberta */}
		<Casa p={[10, 0, -1]} aberta />
		<Pessoa p={[10, 0.15, -1.4]} e={0.9} roupa="#3dbd6a" />
		{/* ar quente subindo */}
		{s > T.sobe - 0.3 && s < T.nuvens + 4 ? <Fluxo pts={[[-1, 0, -1], [1, 8, -1], [-1, 16, -1], [0, 26, -1]]} n={36} q={q} vel={0.008} raio={0.16} c="#ff9b3a" espalha={2.6} /> : null}
		{/* nuvens baixas */}
		<Nuvem p={[-7, 12, -5]} e={1.8} />
		<Nuvem p={[8, 14, -6]} e={2} />
		{/* a nuvem gigante, atrás do personagem */}
		{Array.from({length: 130}).map((_, i) => {
			const y = 24 + rnd(i, 1) * 32;
			const meia = y > 47 ? 24 : 15 + rnd(i, 4) * 6;
			const lado = (rnd(i, 2) - 0.5) * 2 * meia;
			return <Pedra key={i} raio={2 + rnd(i, 3) * 2.4} p={[lado + Math.sin(q * 0.01 + i) * 0.3, y, -18 - rnd(i, 5) * 10]} c={y < 30 ? '#4f5874' : y < 44 ? '#66729a' : '#93a0c4'} />;
		})}
		{/* vento que sobe dentro da nuvem */}
		{s > T.cair - 0.5 && s < T.virada
			? [-4, 4].map((x) => <Fluxo key={x} pts={[[x, 30, -1], [x * 0.6, 40, -1], [x, 52, -1]]} n={22} q={q} vel={0.012} raio={0.13} c="#ffffff" espalha={1.2} />)
			: null}
		{/* gotinhas superfrias e grãozinhos de gelo */}
		{Array.from({length: 60}).map((_, i) => (
			<Esf key={i} raio={0.14 + rnd(i, 8) * 0.12} c={i % 4 ? '#4ab8f0' : GELO} brilho={0.5} p={[-7 + rnd(i, 6) * 14, 33 + rnd(i, 7) * 17 + Math.sin(q * 0.04 + i) * 0.4, -2.5 - rnd(i, 9) * 3]} />
		))}
		{s > T.abaixo + 0.5 && s < T.bate + 0.7 ? <Pedra p={[5 - suave(rampa(s, T.abaixo + 1, T.bate + 0.6)) * 4, 42, 0]} raio={0.6} c={GELO} brilho={0.6} /> : null}
		{s > T.camadas && s < T.golfe ? <Cebola p={[-2.6, 40.6, 0]} e={suave(rampa(s, T.camadas, T.camadas + 0.6)) * 0.75} /> : null}
		{/* bola de golfe para comparar */}
		{s > T.golfe && s < T.pesada ? (
			<group position={[2.4, 46, 0]}>
				<Esf raio={0.95} c="#ffffff" brilho={0.2} />
				{Array.from({length: 26}).map((_, i) => (
					<Esf key={i} raio={0.09} c="#c9d2dd" p={[Math.cos(i * 2.4) * 0.8 * Math.sin(0.3 + i * 0.1), Math.cos(0.3 + i * 0.1) * 0.8, 0.55 + 0.3 * Math.sin(i * 2.4)]} />
				))}
			</group>
		) : null}
		{/* outras pedras caindo junto */}
		{s > T.virada
			? Array.from({length: 46}).map((_, i) => {
					const u = (((rnd(i, 21) + q * 0.018) % 1) + 1) % 1;
					return <Pedra key={i} raio={0.14 + rnd(i, 22) * 0.2} c={GELO} brilho={0.4} p={[-10 + rnd(i, 23) * 30, 30 * (1 - u) + 0.2, -6 + rnd(i, 24) * 8]} />;
				})
			: null}
		{/* carro para comparar a velocidade */}
		{s > T.virada && s < T.chao + 1 ? (
			<group position={[-6 + suave(rampa(s, T.virada, T.chao + 1)) * 8, 0.6, 2.2]}>
				<Caixa t={[2.6, 0.7, 1.4]} c="#e5484d" />
				<Caixa p={[-0.2, 0.65, 0]} t={[1.4, 0.6, 1.3]} c="#bfe6ff" />
				{[-0.8, 0.8].map((x) => (
					<Cil key={x} p={[x, -0.4, 0.75]} r={[Math.PI / 2, 0, 0]} raio={0.36} alt={0.2} c="#1d1d1d" />
				))}
			</group>
		) : null}
		{/* poça quando derrete */}
		{s > T.agua ? <Cil p={[6, 0.1, 1]} raio={1.6 * suave(rampa(s, T.agua, T.agua + 2)) + 0.01} alt={0.08} c="#38a8ee" lados={28} /> : null}
		<Esf p={[-18, 20, -60]} raio={3.4} c="#fff3b0" brilho={1.3} />
		<Toro p={[6, 0.15, 1]} r={[Math.PI / 2, 0, 0]} raio={s > T.chao && s < T.agua ? 1.5 + ((q * 0.03) % 1) : 0.01} tubo={0.05} c={AMAR} brilho={1} />
	</group>
);

const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: (s) => (s > T.gigante && s < T.virada + 1.2 ? ['#27365e', '#6f86b5'] : ['#4fb0f0', '#ffe9c2']),
	luz: (s) => (s > T.gigante && s < T.virada + 1 ? 0.85 : 1),
	trajeto: TRAJ,
	humor: [[0, 'feliz'], [T.sobe, 'assustada'], [T.frio, 'enjoada'], [T.cair, 'assustada'], [T.joga, 'tonta'], [T.golfe, 'enjoada'], [T.virada, 'assustada'], [T.agua, 'aliviada'], [T.viu, 'feliz']],
	camera: [
		[0, [1, 2.5, 10], [0, 0, 0], 46, 'g'],
		[T.gelo, [-4, 4, 14], [0, 0, -1], 50, 'g'],
		[T.sobe + 1, [2, -2, 12], [0, 1, 0], 50, 'g'],
		[T.nuvens + 1.5, [0, -4, 13], [0, 2, 0], 52, 'g'],
		[T.gigante + 1.6, [-3, -5, 22], [0, 5, -4], 56, 'g'],
		[T.frio + 2, [2, 2, 13], [0, 0, 0], 50, 'g'],
		[T.bate, [-1.5, 1, 11], [1, 0, 0], 48, 'g'],
		[T.bate + 2, [1, 1, 8], [0, 0, 0], 46, 'g'],
		[T.cair + 1.5, [0, 4, 15], [0, 0, 0], 52, 'g'],
		[T.joga + 1.5, [-2, -3, 13], [0, 0, 0], 52, 'g'],
		[T.devagar + 1, [2, 1, 10], [0, 0, 0], 46, 'g'],
		[T.camadas + 1.4, [1.5, 0, 13], [1.2, -2, 0], 48, 'g'],
		[T.golfe + 1.5, [1.2, 1, 11], [1.2, -0.3, 0], 48, 'g'],
		[T.pesada + 1, [0, 3, 10], [0, -0.5, 0], 48, 'g'],
		[T.virada + 1.4, [1, 6, 14], [0, -2, 0], 56, 'g'],
		[T.chao + 1, [-3, 4, 12], [0, 0, 0], 48, 'g'],
		[T.agua + 1, [1, 6, 9], [0, -0.3, 0], 46, 'g'],
		[T.cai + 1.5, [3, 5, 16], [2.6, 1, -1], 50, 'g'],
		[T.viu, [-2, 3, 12], [0, 0.4, 0], 48, 'g'],
		[T.fim, [1, 2.5, 10], [0, 0, 0], 46, 'g'],
	],
	pilulas: [
		{texto: 'VOCÊ', de: 0.4, ate: T.gelo, ponto: 'voce', cor: '#38a8ee'},
		{texto: 'AR QUENTE SOBE', de: T.sobe + 0.6, ate: T.nuvens + 1.5, ponto: 'voce', cor: '#ff9b3a'},
		{texto: 'NUVEM DE TEMPESTADE', de: T.gigante + 0.8, ate: T.frio, ponto: 'voce', cor: '#8d98b3'},
		{texto: 'LÍQUIDA ABAIXO DE 0 °C', de: T.abaixo, ate: T.bate, ponto: 'voce', cor: '#4ab8f0'},
		{texto: 'CONGELOU', de: T.bate + 1.2, ate: T.cair, ponto: 'voce', cor: '#4ab8f0'},
		{texto: 'O VENTO SEGURA', de: T.cair + 1.4, ate: T.rapido, ponto: 'voce', cor: AMAR},
		{texto: 'RÁPIDO: BRANCA', de: T.rapido + 0.6, ate: T.devagar, ponto: 'voce', cor: '#ffffff'},
		{texto: 'DEVAGAR: TRANSPARENTE', de: T.devagar + 0.5, ate: T.camadas, ponto: 'voce', cor: '#9fd8fb'},
		{texto: 'CAMADAS', de: T.camadas + 0.8, ate: T.golfe, ponto: 'voce', cor: '#9fd8fb'},
		{texto: 'VENTO ≈ 100 km/h', de: T.golfe + 1.5, ate: T.pesada, ponto: 'voce', cor: '#e5484d'},
		{texto: 'PESADA DEMAIS', de: T.pesada + 0.4, ate: T.virada, ponto: 'voce', cor: '#e5484d'},
		{texto: 'DERRETENDO', de: T.agua + 0.4, ate: T.cai, ponto: 'voce', cor: '#38a8ee'},
		{texto: 'DENTRO DE CASA', de: T.cai + 0.6, ate: T.viu, ponto: [10, 3.6, -1], cor: '#3dbd6a'},
	],
	titulos: [
		{texto: 'VOCÊ É UMA\nGOTA DE ÁGUA', de: 0, ate: 3},
		{texto: 'VAI VIRAR\nPEDRA', de: 3, ate: T.nuvens},
		{texto: 'O GIGANTE', de: T.nuvens, ate: T.bate},
		{texto: 'PRESA NO\nVENTO', de: T.bate, ate: T.camadas},
		{texto: 'COMO UMA\nCEBOLA', de: T.camadas, ate: T.virada},
		{texto: 'A QUEDA', de: T.virada, ate: T.cai},
		{texto: 'SE CAIR\nGRANIZO', de: T.cai, ate: T.viu},
	],
	cta: {de: T.viu + 0.3, pergunta: 'Você já viu\nchover gelo?'},
};

export const pecaGranizo = criarPeca(mundo);

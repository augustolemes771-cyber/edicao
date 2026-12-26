// "Você é um ovo do Aedes" (@lobaoooauauau): quintal-maquete com o balde em corte; o personagem muda de fase.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Arvore, Bloco, Caixa, Casa, Cil, Esf, Fluxo, Nuvem, Pedra, Pessoa, Rosto, Toro, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	balde: t('Alguém deixou'), mae: t('A sua mãe'), secou: t('Depois a água'), outro: t('Qualquer outro'), ano: t('Você pode'), chuva: t('Até que'), sobe: t('A água sobe'), larva: t('Vira uma'), pupa: t('Depois vira'),
	asas: t('Em cerca'), macho: t('Se nasceu'), femea: t('Mas você'), voa: t('Você não voa'), quem: t('Ou seja'), dia: t('Você prefere'), virada: t('E aqui vem'), basta: t('Não basta'),
	cabeca: t('Ou guardar'), tem: t('Tem algum'), fim: t.total,
};
const AGUA = '#4cc3f5';
const AMAR = '#ffd23f';
const VERM = '#e5484d';

const TRAJ: [number, V3][] = [
	[0, [0, 6, -1.6]], [T.sobe, [0, 6, -1.6]], [T.larva, [0, 5.2, 0]], [T.larva + 1.4, [-1.6, 3.4, 0]], [T.pupa, [1.4, 4.6, 0]], [T.asas, [0, 6.6, 0]], [T.asas + 1.6, [0, 10, 1]], [T.macho + 1.4, [5, 9, 1]],
	[T.femea + 2, [8, 7, 1]], [T.voa + 2.5, [14, 8, 1]], [T.quem + 1.5, [20, 5.5, 1]], [T.dia + 2, [21, 4.5, 2]], [T.virada + 1.2, [4, 9, 1]], [T.basta, [2, 9, 2]], [T.tem, [1, 9.5, 2]], [T.fim, [0, 9, 2]],
];

const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	if (s < T.larva)
		return (
			<group>
				<Esf raio={0.85} escala={[0.85, 1.25, 0.8]} c="#3a3a46" rug={0.4} />
				<Rosto p={[0, 0, 0.7]} e={0.9} humor={humor} q={q} />
			</group>
		);
	if (s < T.pupa)
		return (
			<group>
				{[1, 2, 3, 4, 5].map((i) => (
					<Esf key={i} raio={0.55 - i * 0.07} c="#d9c79a" p={[Math.sin(q * 0.3 + i) * 0.3, -0.45 - i * 0.45, 0]} />
				))}
				<Esf raio={0.75} c="#e8d9ae" />
				<Rosto p={[0, 0, 0.73]} e={0.75} humor={humor} q={q} />
			</group>
		);
	if (s < T.asas)
		return (
			<group rotation={[0, 0, Math.sin(q * 0.2) * 0.3]}>
				<Esf raio={0.95} c="#8a6f4a" />
				<Toro p={[0.3, -0.8, 0]} r={[0, 0, Math.PI]} raio={0.6} tubo={0.28} arco={Math.PI} c="#8a6f4a" />
				<Rosto p={[0, 0, 0.93]} e={0.85} humor={humor} q={q} />
			</group>
		);
	const bate = Math.sin(q * 1.7) * 0.5;
	return (
		<group scale={0.95}>
			<Esf raio={0.7} c="#23232c" />
			{[1, 2, 3].map((i) => (
				<group key={i}>
					<Esf raio={0.5 - i * 0.08} c="#23232c" p={[0, -0.45 - i * 0.38, -0.25 * i]} />
					<Toro raio={0.47 - i * 0.08} tubo={0.05} r={[Math.PI / 2 - 0.5, 0, 0]} p={[0, -0.45 - i * 0.38, -0.25 * i]} c="#ffffff" />
				</group>
			))}
			{[-1, 1].map((l) => (
				<group key={l}>
					<group position={[l * 0.4, 0.2, -0.3]} rotation={[0, 0, l * (0.5 + bate)]}>
						<Esf p={[l * 1.1, 0.2, 0]} raio={1.1} escala={[1, 0.38, 0.06]} c="#dff4ff" op={0.6} brilho={0.4} />
					</group>
					{[0, 1, 2].map((k) => (
						<Cil key={k} p={[l * (0.65 + k * 0.1), -0.7 - k * 0.2, -k * 0.2]} r={[0, 0, l * (0.8 - k * 0.2)]} raio={0.05} alt={1.3} c="#23232c" />
					))}
				</group>
			))}
			<Rosto p={[0, 0.02, 0.68]} e={0.78} humor={humor} q={q} />
			{s > T.femea ? <Cil p={[0, -0.6, 0.75]} r={[0.7, 0, 0]} raio={0.02} topo={0.07} alt={0.9} c="#23232c" /> : null}
		</group>
	);
};

const Balde: React.FC<{virado: number}> = ({virado}) => (
	<group position={[0, 4 + virado * 0.2, -0.5]} rotation={[0, 0, virado * Math.PI]}>
		<Cil raio={3.2} topo={4} alt={8} c="#2f7fd8" aberto lados={32} op={0.3} />
		<group position={[0, 0, -0.05]}>
			<mesh position={[0, 0, -3.4]}>
				<boxGeometry args={[6.6, 7.9, 0.25]} />
				<meshStandardMaterial color="#2a6fc0" />
			</mesh>
		</group>
		<Cil p={[0, -3.95, 0]} raio={3.2} alt={0.25} c="#23609f" lados={32} />
		<Toro p={[0, 4, 0]} r={[Math.PI / 2, 0, 0]} raio={4} tubo={0.22} c="#1d4f86" />
	</group>
);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const nivel = s < T.secou ? 5 : s < T.chuva ? 5 - suave(rampa(s, T.secou, T.secou + 1.4)) * 4.9 : 0.1 + suave(rampa(s, T.chuva, T.sobe + 1.4)) * 5.6;
	const seco = suave(rampa(s, T.virada + 0.4, T.virada + 1.6));
	const virado = suave(rampa(s, T.cabeca, T.cabeca + 1.2));
	return (
		<group>
			<Bloco x={8} larg={60} topo={0} frente={4} fundo={-10} cor="#79b356" />
			<Balde virado={virado} />
			{virado < 0.1 && seco < 1 ? <Cil p={[0, nivel / 2 + 0.1, -0.5]} raio={3.2} topo={3.2 + nivel * 0.09} alt={Math.max(0.05, nivel * (1 - seco))} c={AGUA} op={0.42} lados={32} /> : null}
			{/* outros ovos colados na parede */}
			{virado < 0.1
				? Array.from({length: 40}).map((_, i) => <Esf key={i} raio={0.14} escala={[0.8, 1.4, 0.8]} c="#2b2b34" p={[-3 + rnd(i, 1) * 6, 5.7 + rnd(i, 2) * 0.7, -3.6]} />)
				: null}
			{/* bucha esfregando */}
			{s > T.basta + 2 && s < T.cabeca ? (
				<group position={[Math.sin(q * 0.3) * 2.4, 6, -2.8]}>
					<Caixa t={[2, 1.2, 0.8]} c={AMAR} />
					<Caixa p={[0, 0, 0.45]} t={[2, 1.2, 0.15]} c="#3dbd6a" />
					<Pedra p={[1.4, 0.4, 0.4]} raio={0.35} c="#ffffff" />
					<Pedra p={[-1.3, -0.3, 0.4]} raio={0.25} c="#ffffff" />
				</group>
			) : null}
			{/* sol seco */}
			{s > T.secou && s < T.chuva ? <Esf p={[-10, 18, -30]} raio={3.4} c="#ffb03a" brilho={1.4} /> : null}
			{/* calendário passando */}
			{s > T.ano && s < T.chuva
				? [0, 1, 2, 3, 4, 5].map((i) => {
						const e = suave(rampa(s, T.ano + i * 0.35, T.ano + i * 0.35 + 0.3));
						return e > 0 ? (
							<group key={i} position={[-3.4 + i * 1.36, 10.4, -2]} scale={e}>
								<Caixa t={[1.1, 1.3, 0.15]} c="#ffffff" />
								<Caixa p={[0, 0.5, 0.1]} t={[1.1, 0.32, 0.1]} c={VERM} />
							</group>
						) : null;
					})
				: null}
			{/* chuva de verão */}
			{s > T.chuva && s < T.larva + 1
				? Array.from({length: 90}).map((_, i) => {
						const u = (((rnd(i, 4) + q * 0.025) % 1) + 1) % 1;
						return <Caixa key={i} p={[-9 + rnd(i, 5) * 18, 17 * (1 - u), -4 + rnd(i, 6) * 6]} t={[0.07, 0.7, 0.07]} c="#bfe6ff" brilho={0.5} />;
					})
				: null}
			{s > T.chuva - 1 && s < T.larva + 2 ? [-5, 1, 7].map((x) => <Nuvem key={x} p={[x, 18, -6]} e={2.2} />) : <Nuvem p={[10, 20, -35]} e={2} />}
			{/* flores para o macho */}
			{[5, 6.4, 7.6].map((x, i) => (
				<group key={x} position={[x + 1, 0, -1 - i]}>
					<Cil p={[0, 3, 0]} raio={0.12} alt={6} c="#3f9d4a" />
					{[0, 1, 2, 3, 4].map((k) => (
						<Esf key={k} raio={0.5} c={i % 2 ? '#ff7ac8' : '#ff9b3a'} p={[Math.cos(k * 1.26) * 0.6, 6.2 + Math.sin(k * 1.26) * 0.6, 0]} />
					))}
					<Esf p={[0, 6.2, 0.3]} raio={0.38} c={AMAR} />
				</group>
			))}
			{/* quarteirão: casas em corte */}
			{[13, 21, 29, 37].map((x, i) => (
				<Casa key={x} p={[x, 0, -3]} larg={5.6} alt={4} aberta={i === 1} parede={['#f2e3c6', '#bfe0ff', '#ffd9c2', '#d9f2c6'][i]} />
			))}
			<Pessoa p={[22.4, 0.15, -2.6]} e={1.5} roupa="#a78bfa" bracoD={s > T.dia ? 1.2 + Math.sin(q * 0.3) * 0.4 : 0.2} />
			<Pessoa p={[19.6, 0.15, -3]} e={1} roupa="#ff9b3a" />
			<Caixa p={[20, 0.03, 2]} t={[34, 0.05, 2]} c="#565b66" />
			{s > T.voa && s < T.dia ? <Toro p={[10, 0.2, 0]} r={[Math.PI / 2, 0, 0]} raio={14 * suave(rampa(s, T.voa, T.voa + 2)) + 0.1} tubo={0.14} c={VERM} brilho={1} /> : null}
			{s > T.dia && s < T.virada ? <Esf p={[14, 17, -30]} raio={3} c="#fff3b0" brilho={1.4} /> : null}
			{/* sangue sendo procurado */}
			{s > T.femea + 1 && s < T.voa ? <Fluxo pts={[[22, 4, -2], [16, 7, -1], [9, 7, 1]]} n={14} q={q} vel={0.01} raio={0.14} c={VERM} /> : null}
			<Arvore p={[-8, 0, -4]} e={2} />
			<Arvore p={[-11, 0, -1]} e={1.3} />
			<Casa p={[-16, 0, -5]} larg={6} alt={4.4} />
		</group>
	);
};

const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: (s) => (s > T.chuva && s < T.larva + 1 ? ['#44557a', '#8fa3c4'] : ['#5fb8f0', '#e8f7e0']),
	luz: (s) => (s > T.chuva && s < T.larva ? 0.8 : 1),
	trajeto: TRAJ,
	humor: [[0, 'feliz'], [T.secou, 'assustada'], [T.ano, 'enjoada'], [T.sobe, 'feliz'], [T.macho, 'feliz'], [T.femea, 'assustada'], [T.voa, 'feliz'], [T.virada, 'aliviada'], [T.basta, 'assustada']],
	camera: [
		[0, [1, 1, 9], [0, 0, 0], 46, 'g'],
		[T.balde + 1.4, [6, 10, 20], [0, 4, 0], 50],
		[T.mae + 1.6, [-2, 1, 11], [0, -0.4, 0], 48, 'g'],
		[T.secou + 1.6, [0, 9, 19], [0, 3.6, 0], 50],
		[T.ano + 1.6, [0, 9, 21], [0, 7.4, 0], 52],
		[T.chuva + 1.2, [-5, 10, 20], [0, 5, 0], 54],
		[T.sobe + 1, [1, 1.5, 10], [0, 0, 0], 46, 'g'],
		[T.larva + 1.6, [-2, 1, 11], [0, -0.6, 0], 48, 'g'],
		[T.pupa + 1.6, [2, 1, 10], [0, -0.3, 0], 46, 'g'],
		[T.asas + 1.8, [-3, -1, 12], [0, -0.5, 0], 50, 'g'],
		[T.macho + 1.8, [0, 0, 14], [0.6, -1.6, -1], 52, 'g'],
		[T.femea + 1.6, [-1.5, 1, 9], [0, 0, 0], 46, 'g'],
		[T.voa + 2, [13, 26, 34], [13, 2, -2], 52],
		[T.quem + 2, [0, 3, 16], [0.6, -1, -1], 52, 'g'],
		[T.dia + 2.4, [-4, 1, 12], [0.6, 0, -1], 50, 'g'],
		[T.virada + 1.6, [3, 12, 19], [0, 5, 0], 50],
		[T.basta + 2.4, [-2, 12, 17], [0, 6, -1], 50],
		[T.cabeca + 1.6, [4, 8, 21], [0, 5.5, 0], 52],
		[T.tem + 0.8, [-2, 3, 13], [0, -0.8, 0], 50, 'g'],
		[T.fim, [1, 1, 10], [0, 0, 0], 46, 'g'],
	],
	pilulas: [
		{texto: 'VOCÊ', de: 0.4, ate: T.balde, ponto: 'voce', cor: '#3a3a46'},
		{texto: 'ACIMA DA ÁGUA', de: T.mae + 1.2, ate: T.secou, ponto: 'voce', cor: AGUA},
		{texto: 'SECOU', de: T.secou + 1, ate: T.ano, ponto: [0, 2, 1], cor: '#ff9b3a'},
		{texto: 'MAIS DE 1 ANO SECO', de: T.ano + 1.2, ate: T.chuva, ponto: [0, 10.6, -2], cor: VERM},
		{texto: 'ACORDOU', de: T.sobe + 1.4, ate: T.larva, ponto: 'voce', cor: AGUA},
		{texto: 'LARVA', de: T.larva + 0.3, ate: T.pupa, ponto: 'voce', cor: '#d9c79a'},
		{texto: 'PUPA', de: T.pupa + 0.3, ate: T.asas, ponto: 'voce', cor: '#8a6f4a'},
		{texto: '≈ 1 SEMANA', de: T.asas + 0.5, ate: T.macho, ponto: 'voce', cor: AMAR},
		{texto: 'MACHO: NÉCTAR', de: T.macho + 0.8, ate: T.femea, ponto: [7.4, 7.6, -2], cor: '#ff7ac8'},
		{texto: 'FÊMEA: SANGUE', de: T.femea + 0.8, ate: T.voa, ponto: 'voce', cor: VERM},
		{texto: 'POUCOS QUARTEIRÕES', de: T.voa + 1.2, ate: T.quem, ponto: 'voce', cor: VERM},
		{texto: 'PERTO DE CASA', de: T.quem + 1.4, ate: T.dia, ponto: 'voce', cor: AMAR},
		{texto: 'DE DIA', de: T.dia + 0.8, ate: T.virada, ponto: 'voce', cor: AMAR},
		{texto: 'OVOS NA PAREDE', de: T.virada + 1.6, ate: T.basta, ponto: [1.6, 6.1, -3.4], cor: VERM},
		{texto: 'ESFREGUE COM BUCHA', de: T.basta + 2, ate: T.cabeca, ponto: [0, 7.4, -2], cor: '#3dbd6a'},
		{texto: 'DE CABEÇA PARA BAIXO', de: T.cabeca + 1, ate: T.tem, ponto: [0, 8.8, 0], cor: '#3dbd6a'},
	],
	titulos: [
		{texto: 'VOCÊ É UM\nOVO', de: 0, ate: T.mae},
		{texto: 'DO MOSQUITO\nDA DENGUE', de: T.mae, ate: T.secou},
		{texto: 'A ESPERA', de: T.secou, ate: T.chuva},
		{texto: 'A CHUVA', de: T.chuva, ate: T.macho},
		{texto: 'CAÇADA', de: T.macho, ate: T.virada},
		{texto: 'A VIRADA', de: T.virada, ate: T.tem},
	],
	cta: {de: T.tem + 0.3, pergunta: 'Tem algum balde\nesquecido aí?'},
};

export const pecaMosquito = criarPeca(mundo);

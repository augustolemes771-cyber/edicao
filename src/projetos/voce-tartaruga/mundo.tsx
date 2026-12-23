// "Você é uma tartaruga recém-nascida" (@lobaoooauauau): uma maquete só. Em x=0 o ninho em corte debaixo da areia,
// a praia segue para a direita (poste em 13, caranguejos em 21) e o mar em corte começa em x=28.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Bloco, Caixa, Cil, Esf, Fluxo, Nuvem, Pedra, Pessoa, Rosto, Toro, lim01, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);

const T = {
	mil: t('De cada mil'),
	debaixo: t('Você está debaixo'),
	ovo: t('Ficou no ovo'),
	temp: t('a temperatura'),
	quente: t('Mais quente'),
	fresca: t('Mais fresca'),
	irmaos: t('Agora seus irmãos'),
	cai: t('A areia cai'),
	cima: t('Lá em cima'),
	mapa: t('Não existe mapa'),
	horizonte: t('Você segue'),
	armadilha: t('Mas tem uma armadilha'),
	poste: t('Um poste'),
	errado: t('pro lado errado'),
	escapar: t('Se escapar'),
	peixe: t('o peixe'),
	nada: t('Você bate'),
	passam: t('Passam'),
	femea: t('e for fêmea'),
	volta: t('Você volta'),
	cavar: t('Pra cavar'),
	brasil: t('E no Brasil'),
	achou: t('Achou um ninho'),
	apague: t('apague a luz'),
	viu: t('Você já viu'),
	segue: t('E segue'),
	fim: t.total,
};

const PELE = '#6fbf73';
const Tartaruga: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	const nada = (s > T.nada - 1 && s < T.brasil) || (s > T.irmaos && s < T.cima + 1);
	const bate = Math.sin(q * (nada ? 0.45 : 0.22)) * 0.5;
	return (
		<group>
			{/* casco atrás, cabeça (rosto) na frente */}
			<Esf p={[0, -0.25, -0.5]} raio={1} escala={[0.95, 0.85, 0.55]} c="#3e6b3a" />
			{[[-0.45, 0.2], [0.45, 0.2], [0, -0.55], [-0.5, -0.45], [0.5, -0.45]].map(([x, y], i) => (
				<Pedra key={i} p={[x, y - 0.1, -0.08]} raio={0.2} c="#557f46" />
			))}
			<Esf p={[0, 0.25, 0.05]} raio={0.72} escala={[1, 0.92, 0.75]} c={PELE} />
			<Rosto p={[0, 0.3, 0.62]} e={0.92} humor={humor} q={q} />
			{[-1, 1].map((l) => (
				<group key={l}>
					<group position={[l * 0.8, -0.2, -0.1]} rotation={[0, 0, l * (-0.3 + bate * 0.8)]}>
						<Esf p={[l * 0.45, 0, 0]} raio={1} escala={[0.55, 0.2, 0.28]} c={PELE} />
					</group>
					<Esf p={[l * 0.5, -0.95, -0.2]} r={[0, 0, l * (0.5 - bate * 0.4)]} raio={1} escala={[0.34, 0.17, 0.3]} c={PELE} />
				</group>
			))}
		</group>
	);
};

const Filhote: React.FC<{p: V3; e?: number; q: number; i: number; r?: V3}> = ({p, e = 0.42, q, i, r}) => (
	<group position={p} scale={e} rotation={r}>
		<Esf raio={1} escala={[0.8, 0.55, 1]} c="#33452f" />
		<Esf p={[0, 0.1, 1.05]} raio={0.42} c="#4c6b45" />
		{[-1, 1].map((l) => (
			<Esf key={l} p={[l * 0.9, -0.1, 0.3]} r={[0, l * Math.sin(q * 0.5 + i) * 0.6, 0]} raio={1} escala={[0.55, 0.12, 0.25]} c="#4c6b45" />
		))}
	</group>
);

const Ovo: React.FC<{p: V3; i: number}> = ({p, i}) => (
	<group position={p} rotation={[0, 0, rnd(i, 7) - 0.5]}>
		<Cil p={[0, -0.12, 0]} raio={0.42} topo={0.34} alt={0.3} c="#f3ead6" lados={10} aberto />
		<Esf p={[0, -0.25, 0]} raio={0.4} escala={[1, 0.6, 1]} c="#f3ead6" />
	</group>
);

const Caranguejo: React.FC<{p: V3; q: number; i: number}> = ({p, q, i}) => (
	<group position={[p[0] + Math.sin(q * 0.08 + i * 2) * 0.6, p[1], p[2]]}>
		<Esf p={[0, 0.5, 0]} raio={1} escala={[0.7, 0.38, 0.45]} c="#e8643a" />
		{[-1, 1].map((l) => (
			<group key={l}>
				<Cil p={[l * 0.25, 1, 0]} raio={0.06} alt={0.45} c="#e8643a" />
				<Esf p={[l * 0.25, 1.28, 0]} raio={0.14} c="#111111" />
				<Pedra p={[l * 0.95, 0.75 + Math.sin(q * 0.4 + i) * 0.15, 0.2]} raio={0.3} c="#ff7a4a" />
				{[0, 1, 2].map((j) => (
					<Caixa key={j} p={[l * (0.6 + j * 0.14), 0.18, -0.2 + j * 0.2]} r={[0, 0, l * 0.7]} t={[0.1, 0.55, 0.1]} c="#c94f2c" />
				))}
			</group>
		))}
	</group>
);

const Peixe: React.FC<{p: V3; e?: number; c: string; q: number; dir?: number}> = ({p, e = 1, c, q, dir = -1}) => (
	<group position={p} scale={[e * dir, e, e]}>
		<Esf raio={1} escala={[1, 0.55, 0.35]} c={c} />
		<Cil p={[-1.15, 0, 0]} r={[0, 0, -Math.PI / 2 + Math.sin(q * 0.4) * 0.25]} raio={0.45} topo={0.02} alt={0.7} c={c} lados={4} />
		<Esf p={[0.6, 0.15, 0.32]} raio={0.14} c="#ffffff" />
		<Esf p={[0.64, 0.15, 0.44]} raio={0.07} c="#111111" />
	</group>
);

const AREIA = '#e8c781';
const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const sobe = suave(rampa(s, T.cai, T.cima + 0.6));
	const luzPoste = s > T.apague + 0.2 ? 0 : 1;
	const perigo = suave(rampa(s, T.armadilha, T.poste + 0.5)) * (1 - rampa(s, T.escapar + 1, T.escapar + 2));
	return (
		<group>
			{/* areia em volta do ninho (corte) */}
			<Bloco x={-12} larg={18} topo={0} frente={3} fundo={-16} cor="#f0d494" camadas={[AREIA, '#d9b56c', '#c79f58', '#a98445']} />
			<Bloco x={15.5} larg={25} topo={0} frente={3} fundo={-16} cor="#f0d494" camadas={[AREIA, '#d9b56c', '#c79f58', '#a98445']} />
			<Caixa p={[0, -11.5, -3]} t={[6.2, 9, 12]} c="#c79f58" />
			<Caixa p={[0, -3.5, -4.5]} t={[6.2, 7.2, 1]} c="#8a6a38" />
			{/* tampa de areia que desce quando os filhotes sobem */}
			{Array.from({length: 46}).map((_, i) => {
				const cai = lim01(sobe * 1.8 - rnd(i, 3) * 0.8);
				const x = -2.9 + (i % 9) * 0.72;
				const y = -0.4 - Math.floor(i / 9) * 0.42;
				const sai = Math.abs(x) < 1.7;
				return <Pedra key={i} raio={0.46} c={i % 2 ? AREIA : '#d9b56c'} p={[x, y - (sai ? cai * (6 + rnd(i, 2)) : 0), -0.4 - rnd(i, 4)]} />;
			})}
			{/* ovos e irmãos no ninho */}
			{Array.from({length: 12}).map((_, i) => (
				<Ovo key={i} i={i} p={[-2.2 + (i % 6) * 0.9 + rnd(i, 1) * 0.3, -5.6 - Math.floor(i / 6) * 0.7, -1 + rnd(i, 5)]} />
			))}
			{Array.from({length: 9}).map((_, i) => {
				const y0 = -4.8 + rnd(i, 2) * 1.6;
				const u = suave(rampa(s, T.irmaos + rnd(i, 6), T.cima + 1.2 + rnd(i, 8)));
				const anda = Math.max(0, s - T.horizonte - rnd(i, 4) * 2);
				const x = -2.1 + rnd(i, 1) * 4.2 + Math.min(26, anda * 1.5);
				const y = y0 + (0.35 - y0) * u + (u > 0 && u < 1 ? Math.sin(q * 0.5 + i) * 0.12 : 0);
				return s < T.passam ? <Filhote key={i} i={i} q={q} p={[x, y, -0.6 - rnd(i, 3) * 1.6]} r={[u > 0 && u < 1 ? -1.2 : 0, u >= 1 ? Math.PI / 2 : 0, 0]} /> : null;
			})}
			{/* termômetro e ícones de fêmea/macho */}
			{s > T.temp && s < T.irmaos + 0.3 ? (
				<group position={[2.1, -2.4, 0.8]}>
					<Caixa t={[0.55, 2.6, 0.15]} c="#ffffff" />
					{(() => {
						const h = 1.2 + 0.9 * suave(rampa(s, T.quente - 0.3, T.quente + 0.6)) - 1.5 * suave(rampa(s, T.fresca - 0.3, T.fresca + 0.6));
						const cor = s > T.fresca ? '#3fb0ff' : '#e5484d';
						return (
							<>
								<Caixa p={[0, -1.1 + h / 2, 0.12]} t={[0.22, h, 0.05]} c={cor} brilho={0.4} />
								<Esf p={[0, -1.25, 0.1]} raio={0.32} c={cor} brilho={0.4} />
							</>
						);
					})()}
				</group>
			) : null}

			{/* praia: coqueiros, poste, caranguejos, casa e pessoa */}
			{[-9, -5.4, 7, 18].map((x, i) => (
				<group key={x} position={[x, 0, -6 - (i % 2)]}>
					<Cil p={[0.3, 2.4, 0]} r={[0, 0, -0.14]} raio={0.3} topo={0.2} alt={5} c="#8a5a2c" lados={7} />
					{[0, 1, 2, 3, 4].map((j) => (
						<Esf key={j} p={[0.65 + Math.cos(j * 1.26) * 1.3, 4.9 + Math.sin(q * 0.02 + j) * 0.12, Math.sin(j * 1.26) * 1.3]} r={[Math.sin(j * 1.26) * 0.4, -j * 1.26, -Math.cos(j * 1.26) * 0.4]} raio={1} escala={[1.5, 0.12, 0.5]} c="#3f9d4a" />
					))}
				</group>
			))}
			<group position={[12.5, 0, -2.6]}>
				<Cil p={[0, 3, 0]} raio={0.18} alt={6} c="#4a5266" />
				<Caixa p={[0, 6.2, 0.3]} t={[1.4, 0.45, 1]} c="#4a5266" />
				<Esf p={[0, 5.85, 0.4]} raio={0.5} c={luzPoste ? '#fff3a0' : '#555a66'} brilho={luzPoste * (1 + perigo)} />
				{luzPoste ? <Cil p={[0, 3, 0.4]} raio={2.6} topo={0.4} alt={5.6} c="#fff3a0" brilho={0.7} op={0.06 + perigo * 0.16} aberto /> : null}
			</group>
			{[20, 23, 25.6].map((x, i) => (
				<Caranguejo key={x} i={i} q={q} p={[x, 0, -1.2 + (i % 2) * 1.4]} />
			))}
			<Caixa p={[13.5, 1.2, -7]} t={[4, 2.4, 2]} c="#f2e3c6" />
			<Caixa p={[13.5, 1.3, -5.95]} t={[1, 0.9, 0.05]} c={luzPoste ? '#ffe27a' : '#3a4668'} brilho={luzPoste * 0.8} />

			{/* mar em corte: fundo e água */}
			<Bloco x={63} larg={70} topo={-9} frente={3} fundo={-16} cor="#d9b56c" camadas={['#c79f58', '#a98445']} />
			<Caixa p={[63, -4.8, -7]} t={[70, 8.6, 0.4]} c="#155a8a" />
			<Caixa p={[63, -4.6, -2]} t={[70, 8.6, 9]} c="#2fa6d6" op={0.22} />
			{Array.from({length: 44}).map((_, i) => (
				<Caixa key={i} p={[28.6 + i * 1.6, -0.25 + Math.sin(q * 0.08 + i * 0.8) * 0.18, 2.2]} t={[1.5, 0.22, 0.6]} c={i % 2 ? '#e9fbff' : '#8fdcf2'} brilho={0.4} />
			))}
			{Array.from({length: 26}).map((_, i) => (
				<Esf key={i} p={[29 + i * 2.2, -8.6 + rnd(i, 3) * 0.8, -4 + rnd(i, 5) * 5]} raio={1} escala={[0.25, 0.8 + rnd(i, 2) * 1.4, 0.25]} c={['#2f8f5a', '#e0677a', '#3f9d4a', '#d98a3a'][i % 4]} />
			))}
			<Peixe p={[35.5 - suave(rampa(s, T.peixe - 0.6, T.peixe + 0.8)) * 1.2, -4.2 + Math.sin(q * 0.09) * 0.3, -1.4]} e={1.6} c="#8b93a3" q={q} />
			{[40, 47, 55, 61].map((x, i) => (
				<Peixe key={x} p={[x + Math.sin(q * 0.03 + i) * 2, -2.5 - (i % 3) * 2, -4]} e={0.7} c={['#ff9b33', '#ffcf3a', '#e5484d', '#8d5bd6'][i]} q={q} dir={Math.cos(q * 0.03 + i) > 0 ? 1 : -1} />
			))}
			<Fluxo pts={[[33, -8.5, 0], [36, -4, 0], [34, -0.6, 0]]} n={10} q={q} raio={0.1} c="#e9fbff" espalha={1.2} />

			{/* lua e estrelas sobre o mar */}
			<Esf p={[46, 14, -14]} raio={2.2} c="#fff6d0" brilho={1} />
			{Array.from({length: 160}).map((_, i) => (
				<Esf key={i} p={[-18 + rnd(i, 1) * 90, 3 + rnd(i, 2) * 22, -16 - rnd(i, 3) * 6]} raio={(0.05 + rnd(i, 4) * 0.08) * (Math.floor(q / 9 + i) % 6 ? 1 : 1.6)} c="#ffffff" brilho={1.5} />
			))}
			{/* brilho do céu no horizonte */}
			{s > T.horizonte && s < T.escapar + 2
				? [0, 1, 2, 3].map((i) => <Caixa key={i} p={[44, 0.5 + i * 0.7, -15]} t={[34 - i * 6, 0.6, 0.1]} c="#bfe0ff" brilho={1} op={0.35 - i * 0.07} />)
				: null}

			{/* volta: ninho novo, placa e quem protege */}
			{s > T.cavar - 0.2
				? Array.from({length: 22}).map((_, i) => {
						const a = (i / 22) * Math.PI * 2;
						return <Pedra key={i} p={[8 + Math.cos(a) * 1.7, 0.1, 0.4 + Math.sin(a) * 0.9]} raio={0.28} c="#d9b56c" />;
					})
				: null}
			{s > T.cavar + 0.6 ? [0, 1, 2, 3, 4].map((i) => <Esf key={i} p={[7.3 + i * 0.36, 0.2, 1.1]} raio={0.2} c="#fdfaf0" />) : null}
			{s > T.achou - 0.3 ? (
				<>
					<group position={[5.2, 0, 0]}>
						<Caixa p={[0, 0.8, 0]} t={[0.16, 1.6, 0.16]} c="#8a5a2c" />
						<Caixa p={[0, 1.9, 0]} t={[1.7, 1, 0.15]} c="#ffcf3a" />
						<Esf p={[0, 1.9, 0.12]} raio={1} escala={[0.4, 0.27, 0.05]} c="#3e6b3a" />
						<Esf p={[0.45, 2, 0.12]} raio={0.13} c="#3e6b3a" />
					</group>
					<Pessoa p={[10.6, 0, -1]} e={1.25} roupa="#2f8fe0" bracoE={s > T.apague ? 1.7 : 0.3} />
				</>
			) : null}
			{[-6, 16, 34, 58].map((x, i) => (
				<Nuvem key={x} p={[x + Math.sin(q * 0.004 + i) * 2, 16 + (i % 3), -18]} e={1} />
			))}
		</group>
	);
};

const mundo: Mundo = {
	personagem: Tartaruga,
	cenario: Cenario,
	ceu: (s) => (s > T.viu - 1 ? ['#3a4a8c', '#f5b183'] : ['#070d26', '#25437a']),
	luz: (s) => (s > T.viu - 1 ? 0.9 : 0.72),
	trajeto: [
		[0, [0, -3.6, 0.8]],
		[T.irmaos, [0, -3.6, 0.8]],
		[T.cai + 0.5, [0, -3.0, 1]],
		[T.cima + 0.6, [0, 0.9, 1.2]],
		[T.mapa, [0.4, 0.9, 1.2]],
		[T.armadilha, [7, 0.9, 1.2]],
		[T.errado, [10.5, 0.9, 0.6]],
		[T.escapar, [13, 0.9, 1]],
		[T.peixe - 0.4, [23, 0.9, 2]],
		[T.peixe + 1, [30, -2.6, 1]],
		[T.nada + 1.2, [38, -3.6, 0.5]],
		[T.passam + 1, [50, -4.6, 0.5]],
		[T.femea, [50, -3.6, 0.5]],
		[T.volta + 1.4, [30, -1.5, 1]],
		[T.cavar, [8, 0.8, 0.6]],
		[T.fim, [8, 0.8, 0.6]],
	],
	escala: [
		[0, 1],
		[T.passam, 0.8],
		[T.femea - 0.3, 1.8],
		[T.fim, 1.7],
	],
	humor: [
		[0, 'feliz'],
		[T.mil, 'assustada'],
		[T.ovo, 'feliz'],
		[T.irmaos, 'aliviada'],
		[T.cima, 'feliz'],
		[T.poste, 'tonta'],
		[T.escapar, 'assustada'],
		[T.nada, 'feliz'],
		[T.passam, 'aliviada'],
		[T.volta, 'feliz'],
		[T.cavar, 'aliviada'],
		[T.viu, 'feliz'],
	],
	estica: [
		[0, 0],
		[T.cima + 0.3, 0],
		[T.cima + 0.6, 0.35],
		[T.cima + 0.9, -0.2],
		[T.cima + 1.2, 0],
		[T.cavar, 0],
		[T.cavar + 0.3, -0.3],
		[T.cavar + 0.8, 0],
	],
	camera: [
		[0, [1.6, -2.6, 12], [0, -3.4, 0], 42],
		[T.mil + 1.4, [-1.8, -3, 14], [0, -3.4, 0], 44],
		[T.debaixo + 1.5, [1, -0.5, 18], [0, -2.8, 0], 46],
		[T.temp + 0.8, [-1.5, -2, 14], [0.6, -3, 0], 44],
		[T.fresca + 0.8, [2, -3, 13], [0.6, -3.2, 0], 44],
		[T.cai, [-2, -1, 17], [0, -2.2, 0], 46],
		[T.cima + 1, [1.5, 3.5, 14], [0, 0.8, 0], 44],
		[T.horizonte + 0.8, [-7, 3.6, 11], [2.6, 1, 0], 48, 'g'],
		[T.armadilha + 0.3, [-5, 3, 14], [1.5, 1.6, -1], 46, 'g'],
		[T.errado, [-1, 3, 17], [1.2, 2, -1], 46, 'g'],
		[T.escapar + 1.6, [-3, 3.5, 14], [2.6, 0.4, 0], 46, 'g'],
		[T.peixe + 0.8, [-2, 1.5, 17], [2, -0.6, 0], 46, 'g'],
		[T.nada + 1.4, [-4, 1.2, 13], [1, 0.2, 0], 44, 'g'],
		[T.passam + 1.4, [2, 1.5, 19], [0, 0, 0], 46, 'g'],
		[T.femea + 0.6, [-1.5, 1, 13], [0, 0, 0], 44, 'g'],
		[T.volta + 0.4, [1, 2, 18], [0, 0.3, 0], 48, 'g'],
		[T.volta + 1.6, [2.5, 3, 18], [-0.4, 0.3, 0], 48, 'g'],
		[T.cavar + 0.6, [9.5, 4, 14], [8, 0.9, 0], 42],
		[T.achou + 1.5, [6.5, 4.5, 17], [8, 1.2, 0], 44],
		[T.viu + 0.5, [10, 6, 22], [8.5, 2, -2], 46],
		[T.fim, [12, 7, 25], [9, 2, -2], 46],
	],
	pilulas: [
		{texto: 'VOCÊ', de: 0.4, ate: T.mil, ponto: 'voce', cor: '#6fbf73'},
		{texto: '1 OU 2 EM CADA 1.000', de: T.mil + 0.4, ate: T.debaixo + 0.6, ponto: 'voce', cor: '#e5484d'},
		{texto: '45 A 60 DIAS NO OVO', de: T.ovo + 0.6, ate: T.temp, ponto: [0, -5, 0], cor: '#ff9b33'},
		{texto: 'MAIS QUENTE: FÊMEA', de: T.quente, ate: T.fresca - 0.1, ponto: [2.1, -0.9, 0.8], cor: '#e5484d'},
		{texto: 'MAIS FRESCA: MACHO', de: T.fresca, ate: T.irmaos, ponto: [2.1, -0.9, 0.8], cor: '#3fb0ff'},
		{texto: 'O BRILHO DO MAR', de: T.horizonte + 1.2, ate: T.armadilha, ponto: [30, 3, -10], cor: '#3fb0ff'},
		{texto: 'LUZ ARTIFICIAL', de: T.poste, ate: T.escapar, ponto: [12.5, 6.8, -2.6], cor: '#ffcf3a'},
		{texto: 'CARANGUEJO', de: T.escapar + 0.8, ate: T.peixe, ponto: [20, 1.6, -1.2], cor: '#e8643a'},
		{texto: 'PEIXE', de: T.peixe, ate: T.nada + 0.4, ponto: [34.5, -2.8, -1.4], cor: '#8b93a3'},
		{texto: '20 A 30 ANOS DEPOIS', de: T.passam, ate: T.femea, ponto: 'voce', cor: '#8d5bd6'},
		{texto: 'SEU PRÓPRIO NINHO', de: T.cavar + 0.5, ate: T.brasil, ponto: [8, -1.4, 3], cor: '#ff9b33'},
		{texto: 'NÃO MEXA', de: T.achou + 0.7, ate: T.apague, ponto: [5.2, 2.6, 0], cor: '#e5484d'},
		{texto: 'APAGUE A LUZ', de: T.apague, ate: T.viu, ponto: [12.5, 6.8, -2.6], cor: '#ffcf3a'},
	],
	titulos: [
		{texto: 'VOCÊ É UMA\nTARTARUGA', de: 0, ate: T.debaixo},
		{texto: 'O NINHO\nESCONDIDO', de: T.debaixo, ate: T.irmaos},
		{texto: 'A SUBIDA', de: T.irmaos, ate: T.mapa},
		{texto: 'A CORRIDA\nPRO MAR', de: T.mapa, ate: T.nada},
		{texto: 'A VOLTA\nPRA CASA', de: T.femea, ate: T.brasil},
		{texto: 'É TEMPORADA\nNO BRASIL', de: T.brasil, ate: T.viu},
	],
	cta: {de: T.segue - 1.4, pergunta: 'Já viu uma tartaruga\nde perto? Comenta!'},
};

export const pecaTartaruga = criarPeca(mundo);

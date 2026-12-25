// "Você é o arroz que sobrou da ceia" (@lobaoooauauau): maquete em linha. x=-22 arrozal com a terra em corte,
// x=-11 panela, x=0 mesa da ceia, x=15 geladeira aberta, x=28 frigideira, x=39 lixeira.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Bloco, Caixa, Cil, Esf, Pedra, Pessoa, Rosto, Toro, lim01, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	dentro: t('Mas dentro'),
	esporo: t('É um esporo'),
	terra: t('Ela vive'),
	panela: t('A panela'),
	nao: t('O esporo, não'),
	ceia: t('Agora a ceia'),
	acorda: t('O esporo acorda'),
	divide: t('E começa'),
	graus: t('Entre quatro'),
	uma: t('Uma vira'),
	horas: t('Em poucas'),
	toxina: t('E elas podem'),
	cheiro: t('Sem cheiro'),
	regra: t('Por isso'),
	calor: t('No calor'),
	depois: t('Depois disso'),
	almoco: t('No almoço'),
	virada: t('Aqui vem'),
	mata: t('O calor mata'),
	resiste: t('mas essa toxina'),
	requentar: t('Requentar'),
	cedo: t('Na geladeira desde'),
	madrugada: t('Passou a madrugada'),
	lixo: t('Lixo'),
	casa: t('Na sua casa'),
	comenta: t('Comenta'),
	fim: t.total,
};

const ARROZ = '#fff8e6';
const ESPORO = '#5fd068';
const TOX = '#b657e8';
const MESA: V3 = [0, 1.6, 0.6];

const TRAJ: [number, V3][] = [
	[0, MESA],
	[T.esporo, MESA],
	[T.terra + 1, [-22, 4.2, 0.8]],
	[T.panela - 0.3, [-22, 4.2, 0.8]],
	[T.panela + 1.2, [-11, 2.6, 0.8]],
	[T.nao + 0.4, [-11, 3, 0.8]],
	[T.ceia + 1.3, MESA],
	[T.depois, MESA],
	[T.depois + 1.8, [15, 3.5, 0.8]],
	[T.almoco - 0.2, [15, 3.5, 0.8]],
	[T.almoco + 1.6, [28, 2.2, 0.8]],
	[T.cedo - 0.3, [28, 2.2, 0.8]],
	[T.cedo + 1.4, [15, 3.5, 0.8]],
	[T.madrugada, [15, 3.5, 0.8]],
	[T.lixo + 0.3, [15, 3.5, 0.8]],
	[T.casa + 1.6, MESA],
	[T.fim, MESA],
];

const Bacteria: React.FC<{p: V3; e: number; a: number; c?: string}> = ({p, e, a, c = ESPORO}) => (
	<group position={p} rotation={[0, 0, a]} scale={e}>
		<Cil raio={0.22} alt={0.5} c={c} brilho={0.45} />
		<Esf p={[0, 0.25, 0]} raio={0.22} c={c} brilho={0.45} />
		<Esf p={[0, -0.25, 0]} raio={0.22} c={c} brilho={0.45} />
		{[-0.08, 0.08].map((x) => (
			<Esf key={x} p={[x, 0.1, 0.23]} raio={0.045} c="#102a14" />
		))}
	</group>
);

const Arroz: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	const dorme = s < T.acorda;
	return (
		<group>
			<Esf raio={1} escala={[0.82, 1.25, 0.7]} c={ARROZ} brilho={0.28} />
			<Rosto p={[0, 0.3, 0.72]} e={0.9} humor={humor} q={q} />
			{/* o esporo lá dentro, visto pela janelinha em corte */}
			{s >= T.dentro - 0.2 ? (
				<group position={[0, -0.62, 0.62]} scale={suave(rampa(s, T.dentro - 0.2, T.dentro + 0.5))}>
					<Toro raio={0.36} tubo={0.05} c="#c9a86a" />
					<Esf raio={0.3 + (dorme ? Math.sin(q * 0.12) * 0.025 : 0.05)} escala={[1, 1, 0.5]} c={dorme ? '#4a8f57' : ESPORO} brilho={dorme ? 0.3 : 0.9} />
					{[-0.1, 0.1].map((x) => (
						<Caixa key={x} p={[x, 0.02, 0.19]} t={[0.1, dorme ? 0.025 : 0.11, 0.04]} c="#102a14" />
					))}
				</group>
			) : null}
		</group>
	);
};

const Graos: React.FC<{x: number; y: number; n: number; larg: number; k: number; z?: number}> = ({x, y, n, larg, k, z = -0.6}) => (
	<>
		{Array.from({length: n}).map((_, i) => {
			const u = rnd(i, k) - 0.5;
			return <Esf key={i} p={[x + u * larg, y + rnd(i, k + 1) * (1 - Math.abs(u) * 2) * 0.9, z - rnd(i, k + 2) * 0.9]} r={[0, 0, rnd(i, k + 3) * 3]} raio={0.28} escala={[0.65, 1.1, 0.65]} c={ARROZ} brilho={0.12} />;
		})}
	</>
);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	// população na mesa: dobra a cada instante depois de acordar
	const n = s < T.divide ? 0 : s < T.uma ? 1 : s < T.horas ? Math.min(4, 2 + Math.floor((s - T.uma) / 1.2) * 2) : Math.min(44, Math.round(4 + (s - T.horas) * 26));
	const naMesa = n > 0 && s < T.depois + 0.6;
	const tox = suave(rampa(s, T.toxina + 0.5, T.cheiro + 1));
	const morrem = 1 - suave(rampa(s, T.mata + 0.3, T.mata + 1.4));
	const noite = rampa(s, T.ceia, T.toxina);
	return (
		<group>
			{/* fundo de festa */}
			{Array.from({length: 120}).map((_, i) => (
				<Esf key={i} p={[-30 + rnd(i, 1) * 80, 3 + rnd(i, 2) * 26, -12 - rnd(i, 3) * 6]} raio={(0.07 + rnd(i, 4) * 0.14) * (Math.floor(q / 11 + i) % 5 ? 1 : 1.6)} c={i % 3 ? '#ffe27a' : '#8fd0f5'} brilho={1.1} />
			))}
			{/* arrozal com a terra em corte */}
			<Bloco x={-24} larg={14} topo={0} frente={3} fundo={-12} cor="#6cc04a" />
			{Array.from({length: 42}).map((_, i) => {
				const x = -29 + rnd(i, 41) * 14;
				const z = -5 + rnd(i, 42) * 4;
				const b = Math.sin(q * 0.05 + i) * 0.08;
				return (
					<group key={i} position={[x, 0, z]} rotation={[0, 0, b]}>
						<Cil p={[0, 1.4, 0]} raio={0.07} alt={2.8} c="#7fae3f" lados={6} />
						{[0, 1, 2, 3].map((j) => (
							<Esf key={j} p={[(j % 2 ? 0.18 : -0.18), 2.4 + j * 0.18, 0]} raio={0.13} escala={[0.7, 1.3, 0.7]} c="#e8c85a" />
						))}
					</group>
				);
			})}
			{Array.from({length: 16}).map((_, i) => (
				<Bacteria key={i} p={[-27 + rnd(i, 51) * 10 + Math.sin(q * 0.04 + i) * 0.2, -1.2 - rnd(i, 52) * 4.5, 3.3]} e={0.9} a={rnd(i, 53) * 3} />
			))}
			{/* panela em corte */}
			<Bloco x={-11} larg={11} topo={-0.6} frente={3} fundo={-12} cor="#9aa3b2" camadas={['#5d4a3a', '#4c3c2f', '#3d3026']} pedras={false} />
			<Caixa p={[-11, 2.4, -1.8]} t={[5.6, 4.4, 0.2]} c="#6b7488" />
			{[-2.9, 2.9].map((x) => (
				<Cil key={x} p={[-11 + x, 2.4, -0.4]} raio={0.25} alt={4.6} c="#b9c0ca" />
			))}
			<Caixa p={[-11, 0.1, -0.4]} t={[6.1, 0.4, 2.6]} c="#b9c0ca" />
			<Caixa p={[-11, 2, -0.6]} t={[5.5, 3.6, 1.6]} c="#8fd0f5" op={0.28} />
			{[0, 1, 2, 3, 4].map((i) => (
				<Cil key={i} p={[-13 + i, -0.35, 0.6]} raio={0.3} topo={0.02} alt={0.7 + Math.sin(q * 0.5 + i * 2) * 0.2} c={i % 2 ? '#ffcf3a' : '#ff7a2a'} brilho={1} />
			))}
			{Array.from({length: 34}).map((_, i) => {
				const v = (((rnd(i, 61) + q * 0.012) % 1) + 1) % 1;
				return <Esf key={i} p={[-13.4 + rnd(i, 62) * 4.8, 0.5 + v * 3.6, -0.3 - rnd(i, 63)]} raio={0.08 + v * 0.14} c="#ffffff" op={0.7} brilho={0.6} />;
			})}
			<Graos x={-11} y={0.6} n={45} larg={5} k={71} />

			{/* mesa da ceia */}
			<Bloco x={2} larg={12} topo={-0.3} frente={3} fundo={-12} cor="#b03a48" camadas={['#8a5028', '#754222', '#5e3520']} pedras={false} />
			<Cil p={[0, 0, 0]} raio={2.6} alt={0.2} c="#f4f1ea" lados={36} />
			<Graos x={0} y={0.25} n={70} larg={4.6} k={81} />
			{/* peru, panetone e vela */}
			<group position={[-3.6, 0.7, -2.4]}>
				<Esf raio={1.1} escala={[1.3, 0.9, 1]} c="#b4651f" />
				{[-1, 1].map((l) => (
					<Cil key={l} p={[l * 1.2, 0.6, 0.3]} r={[0, 0, -l * 0.8]} raio={0.18} alt={1} c="#a1561a" />
				))}
			</group>
			<group position={[3.6, 0.8, -2.4]}>
				<Cil raio={0.9} alt={1.5} c="#d9933f" />
				<Esf p={[0, 0.75, 0]} raio={0.95} escala={[1, 0.6, 1]} c="#b86a2a" />
				{[0, 1, 2, 3, 4].map((i) => (
					<Pedra key={i} p={[Math.cos(i * 1.7) * 0.7, 0.2 + (i % 3) * 0.35, 0.75]} raio={0.1} c={i % 2 ? '#c8333a' : '#3f9d4a'} />
				))}
			</group>
			<group position={[1.9, 1.2, -3]}>
				<Cil raio={0.18} alt={2.2} c="#ffffff" />
				<Pedra p={[0, 1.4 + Math.sin(q * 0.3) * 0.05, 0]} raio={0.22} c="#ffcf3a" brilho={1.3} />
			</group>
			{/* janela: a lua atravessa a noite */}
			<group position={[0, 7.5, -7]}>
				<Caixa t={[7, 5, 0.3]} c={noite > 0.5 ? '#0d1438' : '#2a3a78'} />
				{[-3.5, 0, 3.5].map((x) => (
					<Caixa key={x} p={[x, 0, 0.3]} t={[0.2, 5.2, 0.2]} c="#e8dcc0" />
				))}
				<Esf p={[-2.6 + noite * 5.2, 0.3 + Math.sin(noite * Math.PI) * 1.4, 0.4]} raio={0.55} c="#fff3b0" brilho={1.1} />
			</group>
			{/* termômetro da zona de perigo */}
			{s > T.graus - 0.3 && s < T.toxina ? (
				<group position={[2.6, 2.6, 0.2]} scale={suave(rampa(s, T.graus - 0.3, T.graus + 0.3))}>
					<Cil raio={0.28} alt={3.2} c="#ffffff" />
					<Cil p={[0, -1.7, 0]} raio={0.48} alt={0.5} c="#e5484d" brilho={0.5} />
					<Cil p={[0, -1.5 + suave(rampa(s, T.graus, T.graus + 2)) * 1.1, 0.12]} raio={0.2} alt={0.3 + suave(rampa(s, T.graus, T.graus + 2)) * 2.2} c="#e5484d" brilho={0.6} />
				</group>
			) : null}
			{/* a população se multiplica em volta */}
			{naMesa
				? Array.from({length: n}).map((_, i) => {
						const a = i * 2.39996;
						const r = 1.45 + rnd(i, 91) * 1.3;
						return <Bacteria key={i} p={[Math.cos(a) * r * 0.85 + Math.sin(q * 0.08 + i) * 0.12, 1.6 + Math.sin(a) * r * 1.25, i < 4 ? 0.8 : -0.2 + rnd(i, 92) * 0.8]} e={0.85} a={rnd(i, 93) * 3 + Math.sin(q * 0.05 + i) * 0.3} />;
					})
				: null}
			{/* a toxina se espalha */}
			{tox > 0 && s < T.depois + 0.6
				? Array.from({length: Math.round(tox * 34)}).map((_, i) => (
						<Pedra key={i} p={[(rnd(i, 95) - 0.5) * 4.6, 0.3 + rnd(i, 96) * 3.6 + Math.sin(q * 0.07 + i) * 0.2, -0.2 + rnd(i, 97) * 0.7]} r={[q * 0.03 + i, i, 0]} raio={0.13} c={TOX} brilho={0.9} />
					))
				: null}
			{/* relógio das duas horas */}
			{s > T.regra - 0.2 && s < T.depois ? (
				<group position={[0, 6.3, -0.5]} scale={suave(rampa(s, T.regra - 0.2, T.regra + 0.3))}>
					<Cil r={[Math.PI / 2, 0, 0]} raio={1.3} alt={0.25} c="#ffffff" lados={30} />
					<Toro raio={1.3} tubo={0.13} c={s > T.calor ? '#e5484d' : '#2b3650'} />
					<group rotation={[0, 0, -(s < T.calor ? suave(rampa(s, T.regra, T.regra + 1.6)) * (Math.PI / 3) : Math.PI / 3 - suave(rampa(s, T.calor, T.calor + 0.8)) * (Math.PI / 6))]}>
						<Caixa p={[0, 0.45, 0.2]} t={[0.12, 0.9, 0.08]} c="#e5484d" />
					</group>
					<Caixa p={[0, 0.3, 0.2]} t={[0.14, 0.6, 0.08]} c="#2b3650" />
				</group>
			) : null}

			{/* geladeira aberta */}
			<Bloco x={15} larg={11} topo={-2} frente={3} fundo={-13} cor="#8a5028" camadas={['#754222', '#5e3520']} pedras={false} />
			<Caixa p={[15, 3.5, -2]} t={[6.4, 11, 0.3]} c="#dff3ff" brilho={0.25} />
			{[-3.3, 3.3].map((x) => (
				<Caixa key={x} p={[15 + x, 3.5, -0.6]} t={[0.4, 11.2, 3]} c="#f4f7fb" />
			))}
			<Caixa p={[15, 9, -0.6]} t={[7, 0.4, 3]} c="#f4f7fb" />
			{[-0.2, 1.8, 5.8].map((y) => (
				<Caixa key={y} p={[15, y, -0.6]} t={[6.2, 0.16, 2.6]} c="#8fd0f5" op={0.6} />
			))}
			<Esf p={[15, 8.5, -0.5]} raio={0.35} c="#ffffff" brilho={1.4} />
			{/* pote raso e tampado */}
			<Caixa p={[15, 2.2, -0.3]} t={[3.6, 0.5, 1.8]} c="#7fc6ee" op={0.7} />
			<Graos x={15} y={2.35} n={30} larg={3} k={101} />
			<Caixa p={[15, 1.9 + (1 - suave(rampa(s, T.depois + 2, T.depois + 3))) * 3 + 2.75, -0.3]} t={[3.8, 0.2, 2]} c="#3dbd6a" />
			{Array.from({length: 3}).map((_, i) => (
				<Cil key={i} p={[13 + i * 1.9, 6.6, -1]} raio={0.45} alt={1.4} c={['#e5484d', '#ffcf3a', '#3fb0ff'][i]} />
			))}
			{Array.from({length: 26}).map((_, i) => (
				<Pedra key={i} p={[12.4 + rnd(i, 111) * 5.2, -0.1 + (((rnd(i, 112) - q * 0.004) % 1) + 1) % 1 * 8.8, 0.3 + rnd(i, 113) * 0.6]} raio={0.07} c="#ffffff" brilho={1} />
			))}

			{/* frigideira no fogo */}
			<Bloco x={28} larg={11} topo={-0.6} frente={3} fundo={-13} cor="#c9ced8" camadas={['#8a5028', '#754222', '#5e3520']} pedras={false} />
			<Cil p={[28, 0.3, -0.3]} raio={2.8} alt={0.5} c="#2b2f38" lados={34} />
			<Caixa p={[31.8, 0.3, -0.3]} t={[2.6, 0.3, 0.6]} c="#7a4a26" />
			{Array.from({length: 7}).map((_, i) => (
				<Cil key={i} p={[25.9 + i * 0.7, -0.25, 1.6]} raio={0.25} topo={0.02} alt={0.55 + Math.sin(q * 0.55 + i * 2) * 0.2} c={i % 2 ? '#ffcf3a' : '#ff7a2a'} brilho={1.1} />
			))}
			<Graos x={28} y={0.65} n={45} larg={4.4} k={121} />
			{s > T.almoco && s < T.cedo
				? Array.from({length: 12}).map((_, i) => {
						const a = i * 2.39996;
						const r = 1.6 + rnd(i, 131) * 0.9;
						const vivo = i < 12 ? morrem : 0;
						return <Bacteria key={i} p={[28 + Math.cos(a) * r, 2.4 + Math.sin(a) * r + (1 - vivo) * 0.8, 0.4]} e={0.85 * vivo + 0.001} a={rnd(i, 132) * 3 + q * 0.1 * (1 - vivo)} />;
					})
				: null}
			{s > T.almoco && s < T.cedo
				? Array.from({length: 20}).map((_, i) => {
						const a = i * 2.39996 + q * 0.012;
						const r = 1.5 + rnd(i, 141) * 1.1 - suave(rampa(s, T.resiste, T.resiste + 1)) * 0.15;
						return <Pedra key={i} p={[28 + Math.cos(a) * r, 2.3 + Math.sin(a) * r, 0.2]} r={[q * 0.04 + i, i, 0]} raio={0.15 + suave(rampa(s, T.resiste, T.resiste + 0.5)) * 0.07} c={TOX} brilho={1} />;
					})
				: null}
			{s > T.almoco ? <Pessoa p={[33.4, -3.4, -3]} e={2} roupa="#3fb0ff" bracoE={1.6} /> : null}

			{/* lixeira ao lado da geladeira */}
			{s > T.madrugada - 0.3 && s < T.casa + 1 ? (
				<group position={[18.4, 0.2, 1.6]} scale={suave(rampa(s, T.madrugada - 0.3, T.madrugada + 0.3))}>
					<Cil p={[0, 0.4, 0]} raio={0.75} topo={0.95} alt={2} c="#6b7488" />
					<Cil p={[0, 1.45 + suave(rampa(s, T.lixo, T.lixo + 0.3)) * 0.8, 0]} r={[0, 0, suave(rampa(s, T.lixo, T.lixo + 0.3)) * 0.6]} raio={1} alt={0.2} c="#4a5266" />
					{s > T.lixo ? Array.from({length: 10}).map((_, i) => <Esf key={i} p={[(rnd(i, 151) - 0.5) * 1.4, 1.6 + lim01((s - T.lixo) * 1.2) * rnd(i, 152) * 1.4, 0.3]} raio={0.14} c={TOX} brilho={0.8} />) : null}
				</group>
			) : null}
		</group>
	);
};

const mundo: Mundo = {
	personagem: Arroz,
	cenario: Cenario,
	ceu: (s) => (s > T.terra && s < T.panela ? ['#6fc4f2', '#d9f2ff'] : ['#1a1038', '#6a2f55']),
	luz: (s) => (s > T.terra && s < T.panela ? 1 : 0.88),
	trajeto: TRAJ,
	escala: [[0, 1], [T.fim, 1]],
	humor: [
		[0, 'feliz'],
		[T.dentro, 'assustada'],
		[T.panela, 'tonta'],
		[T.ceia, 'aliviada'],
		[T.acorda, 'assustada'],
		[T.toxina, 'enjoada'],
		[T.depois + 1.5, 'aliviada'],
		[T.almoco + 1.5, 'assustada'],
		[T.requentar, 'enjoada'],
		[T.cedo, 'aliviada'],
		[T.madrugada, 'assustada'],
		[T.casa + 1, 'feliz'],
	],
	camera: [
		[0, [1.5, 0.9, 10], [0, 0, 0], 46, 'g'],
		[T.dentro + 0.8, [-0.8, -0.2, 7], [0, -0.3, 0], 44, 'g'],
		[T.esporo + 0.6, [0.6, 0, 6.4], [0, -0.3, 0], 44, 'g'],
		[T.terra + 1, [0, -0.2, 24], [0, -3.7, 0], 50, 'g'],
		[T.panela - 0.3, [2, -2.2, 22], [0, -4.7, 0], 50, 'g'],
		[T.panela + 1.6, [1, 2, 12], [0, 0, 0], 48, 'g'],
		[T.nao + 0.6, [-1, 0.4, 8], [0, -0.3, 0], 46, 'g'],
		[T.ceia + 1.6, [0, 4, 19], [0, 3, 0], 50],
		[T.acorda + 0.4, [0.8, -0.1, 7], [0, -0.3, 0], 44, 'g'],
		[T.graus + 1, [-1.5, 1.4, 14], [0.6, 0.3, 0], 48, 'g'],
		[T.uma + 0.5, [0.5, 0.8, 11], [0, 0, 0], 46, 'g'],
		[T.horas + 1.5, [1.5, 1.5, 17], [0, 0.2, 0], 48, 'g'],
		[T.toxina + 1.2, [-2, 0.6, 11], [0, 0, 0], 46, 'g'],
		[T.cheiro + 1.5, [1.6, 0.4, 9], [0, 0, 0], 46, 'g'],
		[T.regra + 1, [0, 3, 18], [0, 2, 0], 48, 'g'],
		[T.depois + 2, [-2, 1.6, 19], [0, 0.2, 0], 48, 'g'],
		[T.almoco - 0.3, [1.5, 0.8, 16], [0, 0, 0], 48, 'g'],
		[T.almoco + 2, [1.5, 3, 16], [0.6, 0.8, 0], 48, 'g'],
		[T.virada + 1, [-1, 0.8, 9.5], [0, 0, 0], 46, 'g'],
		[T.resiste + 1, [1.4, 1.2, 12], [0, 0, 0], 46, 'g'],
		[T.cedo + 1.6, [-1.5, 1.2, 15], [0, 0, 0], 48, 'g'],
		[T.madrugada + 1, [2, 0.4, 18], [1.4, -0.6, 0], 48, 'g'],
		[T.casa + 2, [-3, 3, 19], [0, 1.2, 0], 50, 'g'],
		[T.fim, [1.5, 0.9, 10], [0, 0, 0], 46, 'g'],
	],
	pilulas: [
		{texto: 'VOCÊ', de: 0.4, ate: T.dentro, ponto: 'voce', cor: '#c9a86a'},
		{texto: 'ESPORO DORMINDO', de: T.esporo, ate: T.terra, ponto: [0, 0.1, 1.3], cor: ESPORO},
		{texto: 'VIVE NA TERRA', de: T.terra + 1, ate: T.panela, ponto: [-22, -1.6, 3.4], cor: ESPORO},
		{texto: '100 °C: QUASE TUDO MORRE', de: T.panela + 1, ate: T.nao, ponto: [-11, 5.2, 0], cor: '#e5484d'},
		{texto: 'O ESPORO SOBREVIVE', de: T.nao, ate: T.ceia, ponto: 'voce', cor: ESPORO},
		{texto: 'ACORDOU', de: T.acorda + 0.3, ate: T.graus, ponto: 'voce', cor: '#e5484d'},
		{texto: '4 °C A 60 °C', de: T.graus + 0.4, ate: T.uma, ponto: [2.6, 4.4, 0.2], cor: '#e5484d'},
		{texto: 'DOBRA ATÉ A CADA 20 MIN', de: T.uma, ate: T.toxina, ponto: [0, 4.6, 0], cor: ESPORO},
		{texto: 'TOXINA', de: T.toxina + 1, ate: T.regra, ponto: [1.6, 3.2, 0.5], cor: TOX},
		{texto: 'NO MÁXIMO 2 HORAS', de: T.regra + 0.8, ate: T.calor, ponto: [0, 8.1, 0], cor: '#2b3650'},
		{texto: 'CALOR FORTE: 1 HORA', de: T.calor + 0.3, ate: T.depois, ponto: [0, 8.1, 0], cor: '#e5484d'},
		{texto: 'POTE RASO E TAMPADO', de: T.depois + 2, ate: T.almoco, ponto: [15, 1.6, 0.8], cor: '#3dbd6a'},
		{texto: 'CALOR MATA A BACTÉRIA', de: T.mata + 0.4, ate: T.resiste, ponto: [28, 5, 0], cor: '#e5484d'},
		{texto: 'A TOXINA PODE FICAR', de: T.resiste + 0.3, ate: T.cedo, ponto: [28, 5, 0], cor: TOX},
		{texto: 'ATÉ 3 DIAS', de: T.cedo + 1.2, ate: T.madrugada, ponto: [15, 6, 0], cor: '#3dbd6a'},
		{texto: 'PASSOU A NOITE FORA: LIXO', de: T.madrugada + 0.5, ate: T.casa, ponto: [17.6, 2.8, 1.6], cor: '#e5484d'},
	],
	titulos: [
		{texto: 'VOCÊ É O ARROZ\nDA CEIA', de: 0, ate: 4.4},
		{texto: 'TEM ALGUÉM\nAÍ DENTRO', de: T.dentro, ate: T.panela},
		{texto: 'A PANELA', de: T.panela, ate: T.ceia},
		{texto: 'A NOITE NA MESA', de: T.ceia, ate: T.regra},
		{texto: 'A REGRA', de: T.regra, ate: T.almoco},
		{texto: 'O ALMOÇO\nDE HOJE', de: T.almoco, ate: T.virada},
		{texto: 'A VIRADA', de: T.virada, ate: T.cedo},
	],
	cta: {de: T.casa + 0.3, pergunta: 'Na sua casa, a ceia\npassou a noite na mesa?'},
};

export const pecaArroz = criarPeca(mundo);

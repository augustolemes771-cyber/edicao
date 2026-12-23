// "Você é um Pix" (@lobaoooauauau): uma maquete só, do celular de quem paga ao celular de quem recebe.
// Estações em x: 0 celular, 13 banco (porta), 26 catálogo de chaves (DICT), 34-64 corte no chão com o túnel e o SPI,
// 74 o trânsito do recorde, 90 a casa que recebe.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Arvore, Bloco, Caixa, Casa, Cil, Esf, Fluxo, Nuvem, Pedra, Pessoa, Rosto, Toro, Tubo, lim01, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const VERDE = '#32bcad';

const T = {
	digitou: t('Alguém digitou'),
	confirmar: t('confirmar'),
	nascer: t('Você acaba de nascer'),
	recado: t('um recado'),
	banco: t('Primeiro'),
	senha: t('Senha'),
	porta: t('a porta abre'),
	duvida: t('Você sai'),
	dict: t('Quem responde'),
	nome: t('Ele aponta'),
	mergulha: t('Agora você mergulha'),
	embaralhado: t('viaja embaralhado'),
	spi: t('No fim'),
	natal: t('até no Natal'),
	tira: t('Ela tira'),
	hora: t('Na hora'),
	olha: t('E olha'),
	dezoito: t('No dia dezoito'),
	passaram: t('passaram'),
	recorde: t('Recorde'),
	outro: t('Do outro lado'),
	chegou: t('Você chegou'),
	mae: t('E o recado'),
	seu: t('E o seu último'),
	segue: t('E segue'),
	fim: t.total,
};

const Moeda: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => (
	<group>
		<Caixa r={[0, 0, Math.PI / 4]} t={[1.45, 1.45, 0.55]} c={VERDE} brilho={0.18} />
		<Caixa r={[0, 0, Math.PI / 4]} p={[0, 0, -0.05]} t={[1.62, 1.62, 0.35]} c="#ffffff" />
		<Rosto p={[0, 0.02, 0.34]} e={0.95} humor={humor} q={q} />
		{s > T.recado - 0.2 ? (
			<group position={[0.82, -0.62, 0.45]} rotation={[0, 0, -0.2]}>
				<Caixa t={[0.66, 0.44, 0.08]} c="#fff3c4" />
				{[-1, 1].map((l) => (
					<Caixa key={l} p={[l * 0.15, 0.07, 0.05]} r={[0, 0, l * 0.55]} t={[0.38, 0.04, 0.02]} c="#c99a2e" />
				))}
			</group>
		) : null}
	</group>
);

const Celular: React.FC<{p: V3; e?: number; children?: React.ReactNode}> = ({p, e = 1, children}) => (
	<group position={p} scale={e}>
		<Caixa t={[3.4, 6, 0.35]} c="#20242e" />
		<Caixa p={[0, 0, 0.19]} t={[3.05, 5.5, 0.04]} c="#eef4f7" brilho={0.15} />
		<Caixa p={[0, 2.45, 0.23]} t={[1, 0.16, 0.04]} c="#20242e" />
		{children}
	</group>
);

const Banco: React.FC<{p: V3; cor: string; larg?: number}> = ({p, cor, larg = 4}) => (
	<group position={p}>
		<Caixa p={[0, 0.25, 0]} t={[larg + 0.6, 0.5, 2.2]} c="#cfd5df" />
		<Caixa p={[0, 2.6, -0.8]} t={[larg, 4.4, 0.4]} c={cor} />
		{[-1, -0.45, 0.45, 1].map((x) => (
			<Cil key={x} p={[x * (larg / 2 - 0.3), 2.5, 0.4]} raio={0.2} alt={4} c="#ffffff" lados={10} />
		))}
		<Caixa p={[0, 4.75, 0]} t={[larg + 0.4, 0.5, 2]} c="#e9edf3" />
		<Cil p={[0, 5.6, 0]} r={[0, Math.PI / 4, 0]} raio={larg * 0.7} topo={0.05} alt={1.3} lados={4} c={cor} />
	</group>
);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const apertou = suave(rampa(s, T.confirmar - 0.2, T.confirmar));
	const porta = suave(rampa(s, T.porta, T.porta + 0.7));
	const gaveta = suave(rampa(s, T.dict + 0.3, T.dict + 1));
	const transfer = suave(rampa(s, T.tira, T.hora + 0.3));
	const vibra = s > T.outro + 0.8 && s < T.mae ? Math.sin(q * 2.3) * 0.12 : 0;
	const enxurrada = lim01((s - T.olha) / 1.2);
	return (
		<group>
			<Bloco x={6} larg={56} topo={-0.02} frente={5} cor="#8fce63" />
			<Bloco x={49} larg={30} topo={-7} frente={5} fundo={-16} cor="#3a4668" camadas={['#2b3454', '#242c47', '#1c233a']} pedras={false} />
			<Bloco x={97} larg={66} topo={-0.02} frente={5} cor="#8fce63" />
			<Caixa p={[49, -4, -8]} t={[31, 9, 0.5]} c="#1d2745" />

			{/* 0: o celular de quem paga */}
			<Celular p={[0, 4, -1.8]} e={1.15}>
				<Caixa p={[0, 1.5, 0.24]} t={[2.4, 0.7, 0.04]} c="#ffffff" />
				{[0, 1, 2, 3].map((i) => (
					<Caixa key={i} p={[-0.7 + i * 0.45, 1.5, 0.28]} t={[0.3, 0.36, 0.02]} c={s > T.digitou + i * 0.25 ? '#1d1d1d' : '#d7dde6'} />
				))}
				<Caixa p={[0, -1.75, 0.26]} t={[2.4, 0.7, 0.14 - apertou * 0.08]} c={VERDE} brilho={apertou * 0.6} />
				<Caixa p={[0, -1.75, 0.36]} t={[1.1, 0.12, 0.02]} c="#ffffff" />
			</Celular>
			<group position={[1.5 - apertou * 0.5, 1.4 + apertou * 0.5, 0.2 - apertou * 0.6]} rotation={[0, 0, 0.6]}>
				<Caixa t={[0.45, 1.5, 0.45]} c="#e8b48c" />
				<Caixa p={[0, -1, 0]} t={[0.8, 0.8, 0.6]} c="#3f7fe0" />
			</group>
			{s > T.confirmar && s < T.banco
				? Array.from({length: 24}).map((_, i) => {
						const v = lim01((s - T.confirmar) / 1.2);
						const a = i * 0.7;
						return <Esf key={i} p={[Math.cos(a) * 3 * v, 2.6 + Math.sin(a) * 3 * v, 0.5]} raio={0.12 * (1 - v) + 0.02} c={i % 2 ? VERDE : '#ffcf3a'} brilho={1} />;
					})
				: null}

			{/* 13: o banco confere se é o dono */}
			<group position={[13, 0, -1.2]}>
				<Caixa p={[-2.6, 3, 0]} t={[2.4, 6, 0.6]} c="#3a5a9a" />
				<Caixa p={[2.6, 3, 0]} t={[2.4, 6, 0.6]} c="#3a5a9a" />
				<Caixa p={[0, 5.4, 0]} t={[2.8, 1.4, 0.6]} c="#2b4478" />
				<Caixa p={[0, 2.3 + porta * 3.4, -0.1]} t={[2.8, 4.6, 0.3]} c="#c9ced8" metal={0.3} />
				<Esf p={[0, 5.4, 0.4]} raio={0.3} c={porta > 0 ? '#3dff8a' : '#ff3b4d'} brilho={1.2} />
				<group position={[-2.3, 2.6, 0.45]}>
					<Caixa t={[1.4, 1.8, 0.2]} c="#20242e" />
					{[0.15, 0.3, 0.45].map((r) => (
						<Toro key={r} p={[0, 0, 0.14]} raio={r} tubo={0.04} c={s > T.senha ? '#3dff8a' : '#8fa0c8'} brilho={s > T.senha ? 1 : 0.2} />
					))}
					{s > T.senha && s < T.porta ? <Caixa p={[0, Math.sin(q * 0.3) * 0.6, 0.2]} t={[1.3, 0.05, 0.02]} c="#3dff8a" brilho={1.5} /> : null}
				</group>
				<Arvore p={[-5.4, 0, -1]} e={1.1} q={q} />
			</group>

			{/* 26: o catálogo de chaves (DICT) */}
			<group position={[26, 0, -2]}>
				<Caixa p={[0, 3.2, -0.6]} t={[6.6, 6.4, 1]} c="#7a4a26" />
				{Array.from({length: 20}).map((_, i) => {
					const x = -2.4 + (i % 4) * 1.6;
					const y = 0.9 + Math.floor(i / 4) * 1.22;
					const certa = i === 9;
					return (
						<group key={i} position={[x, y, certa ? gaveta * 1.1 : 0]}>
							<Caixa t={[1.4, 1.05, 0.35]} c={certa && gaveta > 0 ? '#ffcf3a' : '#b5854f'} brilho={certa ? gaveta * 0.4 : 0} />
							<Caixa p={[0, 0.1, 0.2]} t={[0.7, 0.28, 0.04]} c="#fff" />
							<Esf p={[0, -0.25, 0.22]} raio={0.09} c="#3c4352" />
						</group>
					);
				})}
				{s > T.nome ? (
					<group position={[-0.8 + 0.3, 5.6 + Math.sin(q * 0.1) * 0.15, 1.6]}>
						<Caixa t={[2.6, 1.5, 0.1]} c="#ffffff" />
						<Esf p={[-0.8, 0.1, 0.12]} raio={0.3} c="#8d5bd6" />
						<Caixa p={[0.35, 0.25, 0.08]} t={[1.2, 0.2, 0.02]} c="#1d1d1d" />
						<Caixa p={[0.2, -0.2, 0.08]} t={[0.9, 0.16, 0.02]} c={VERDE} />
					</group>
				) : null}
			</group>

			{/* 34→64: corte no chão, túnel trancado e a central */}
			<Tubo pts={[[32, 2.2, 0], [36, 0.6, 0], [39, -3, 0], [44, -4.5, 0], [50, -4.5, 0]]} raio={1.35} c="#7fe4d8" op={0.22} />
			<Tubo pts={[[54, -4.5, 0], [60, -4.5, 0], [63, -2.5, 0], [66, 1, 0], [68, 2.4, 0]]} raio={1.35} c="#7fe4d8" op={0.22} />
			{[36.5, 39.5, 42.5, 45.5].map((x, i) => (
				<Toro key={x} p={[x, [0.1, -3.2, -4.3, -4.5][i], 0]} r={[0, Math.PI / 2, 0]} raio={1.42} tubo={0.1} c={VERDE} brilho={0.8} />
			))}
			{Array.from({length: 34}).map((_, i) => {
				const u = (((i / 34 + q * 0.004) % 1) + 1) % 1;
				const x = 39 + u * 11;
				return <Caixa key={i} p={[x, -4.5 + (rnd(i, 2) - 0.5) * 2, -0.4 - rnd(i, 3)]} r={[q * 0.08 + i, q * 0.05, 0]} t={[0.2, 0.2, 0.2]} c={['#ffffff', '#ffcf3a', VERDE][i % 3]} brilho={0.7} />;
			})}
			{/* cadeado */}
			<group position={[41, -1.4, 1.6]} scale={s > T.embaralhado - 0.6 && s < T.spi ? 1 : 0.001}>
				<Caixa t={[1, 0.8, 0.35]} c="#ffcf3a" brilho={0.3} />
				<Toro p={[0, 0.4, 0]} raio={0.3} tubo={0.1} arco={Math.PI} c="#c9ced8" />
			</group>
			{/* a central: prédio do Banco Central em cima, cofre e servidores embaixo */}
			<group position={[52, 0, 0]}>
				<Caixa p={[0, -0.3, -3]} t={[9, 0.6, 5]} c="#cfd5df" />
				<Banco p={[0, 0, -3.4]} cor="#2f4f86" larg={5} />
				{[-3.4, 3.4].map((x) => (
					<group key={x} position={[x, -5.6, -2.4]}>
						<Caixa t={[1.8, 4.6, 1]} c="#20242e" />
						{Array.from({length: 24}).map((_, i) => (
							<Esf key={i} p={[-0.5 + (i % 3) * 0.5, -1.8 + Math.floor(i / 3) * 0.5, 0.55]} raio={0.08} c={i % 2 ? '#3dff8a' : VERDE} brilho={(Math.floor(q / 6) + i) % 3 ? 1.2 : 0.2} />
						))}
					</group>
				))}
				<Toro p={[0, -4.5, -1.6]} raio={1.9} tubo={0.3} c="#c9ced8" metal={0.4} />
				<group position={[0, -4.5, -1.7]} rotation={[0, 0, q * 0.02]}>
					<Caixa t={[3.4, 0.22, 0.2]} c="#8b93a3" />
					<Caixa t={[0.22, 3.4, 0.2]} c="#8b93a3" />
				</group>
				{/* dois bancos pequenos e o valor passando de um para o outro */}
				<group position={[-1.9, -6.6, 0.4]} scale={0.45}><Banco p={[0, 0, 0]} cor="#e5484d" larg={2.4} /></group>
				<group position={[1.9, -6.6, 0.4]} scale={0.45}><Banco p={[0, 0, 0]} cor="#3f7fe0" larg={2.4} /></group>
				{s > T.tira - 0.2 && s < T.olha
					? [0, 1, 2].map((i) => {
							const u = lim01(transfer * 1.3 - i * 0.15);
							return <Cil key={i} p={[-1.9 + 3.8 * u, -2 - Math.abs(u - 0.5) * 0.4 + Math.sin(u * Math.PI) * 0.7 + i * 0.1, 2]} r={[Math.PI / 2, 0, 0]} raio={0.32} alt={0.12} c="#ffcf3a" brilho={0.6} />;
						})
					: null}
				{s > T.natal && s < T.tira ? <Arvore p={[0, -7, -1]} e={0.9} natal q={q} /> : null}
			</group>

			{/* 74: o trânsito do recorde */}
			<group position={[77, 0, 0]}>
				<Caixa p={[0, 0.06, 0]} t={[18, 0.08, 6]} c="#565c68" />
				{enxurrada > 0
					? Array.from({length: 130}).map((_, i) => {
							const u = (((rnd(i, 1) + q * (0.004 + rnd(i, 2) * 0.004)) % 1) + 1) % 1;
							return <Caixa key={i} p={[-9 + u * 18, 0.7 + rnd(i, 3) * 7 * enxurrada, -5 + rnd(i, 4) * 4]} r={[0, 0, Math.PI / 4]} t={[0.45, 0.45, 0.16]} c={i % 5 ? VERDE : '#ffcf3a'} brilho={0.45} />;
						})
					: null}
				{/* barras do recorde */}
				{[1.8, 2.6, 3.2, 3.6, 5.6].map((h, i) => {
					const sobe = suave(rampa(s, T.passaram + i * 0.25, T.passaram + 0.8 + i * 0.25));
					return <Caixa key={i} p={[-3 + i * 1.5, (h * sobe) / 2 + 0.1, -2.4]} t={[1, Math.max(0.05, h * sobe), 0.8]} c={i === 4 ? '#ffcf3a' : '#2f8fe0'} brilho={i === 4 ? 0.4 : 0.1} />;
				})}
			</group>

			{/* 90: quem recebe */}
			<Casa p={[93, 0, -5]} larg={8} alt={6.2} prof={2.4} parede="#f6c7b5" telhado="#8a3b2a" aberta />
			<Caixa p={[91.4, 1, -3.4]} t={[2.6, 0.3, 1.4]} c="#a97b50" />
			<Pessoa p={[94.6, 0, -2.6]} e={1.5} roupa="#8d5bd6" cabelo="#c9c4c0" bracoE={s > T.chegou ? 1.8 : 0.3} />
			<group position={[vibra, 0, 0]}>
				<Celular p={[90.4, 3.4, -1.9]} e={0.82}>
					{s > T.chegou ? (
						<>
							<Caixa p={[0, 1.2, 0.24]} t={[2.7, 1.3, 0.05]} c="#ffffff" />
							<Caixa p={[-0.85, 1.2, 0.3]} r={[0, 0, Math.PI / 4]} t={[0.5, 0.5, 0.04]} c={VERDE} />
							<Caixa p={[0.35, 1.4, 0.29]} t={[1.4, 0.2, 0.02]} c="#1d1d1d" />
							<Caixa p={[0.2, 0.95, 0.29]} t={[1.1, 0.16, 0.02]} c="#8b93a3" />
						</>
					) : null}
					{s > T.mae + 0.5 ? (
						<>
							<Caixa p={[0, -0.6, 0.24]} t={[2.6, 1.6, 0.05]} c="#fff3c4" />
							{[-0.15, -0.55, -0.95].map((y, i) => (
								<Caixa key={y} p={[-0.1 * i, y, 0.29]} t={[2 - i * 0.3, 0.14, 0.02]} c="#8a6a1c" />
							))}
						</>
					) : null}
				</Celular>
			</group>
			<Arvore p={[97.4, 0, -2]} e={1.3} natal q={q} />
			<Arvore p={[86.6, 0, -3]} e={1.1} natal q={q} />
			{[-4, 20, 34, 70, 86, 100].map((x, i) => (
				<Nuvem key={x} p={[x + Math.sin(q * 0.004 + i) * 2, 12 + (i % 3), -14]} e={1.2} />
			))}
		</group>
	);
};

const mundo: Mundo = {
	personagem: Moeda,
	cenario: Cenario,
	ceu: (s) => (s > T.olha && s < T.outro ? ['#2a2f6b', '#8a6fd1'] : s > T.outro ? ['#f08a4b', '#ffe3b0'] : ['#3f95dd', '#d9f3f0']),
	trajeto: [
		[0, [0, 3.3, 0]],
		[T.confirmar, [0, 3.3, 0]],
		[T.nascer + 0.6, [0.4, 3.0, 1]],
		[T.banco - 0.3, [1, 3, 1]],
		[T.banco + 1.4, [12.6, 2.4, 0.8]],
		[T.porta + 0.3, [12.8, 2.4, 0.8]],
		[T.duvida + 0.3, [15, 2.6, 0.8]],
		[T.dict + 0.6, [24.2, 2.8, 1]],
		[T.nome + 1.6, [24.8, 2.8, 1]],
		[T.mergulha, [32, 2.2, 0]],
		[T.mergulha + 1.2, [38.2, -2.2, 0]],
		[T.embaralhado, [43.5, -4.5, 0]],
		[T.spi, [47, -4.5, 0]],
		[T.spi + 2, [50.2, -2.6, 2]],
		[T.tira, [50.2, -2.6, 2]],
		[T.hora + 0.4, [54, -3, 2]],
		[T.olha - 0.2, [60, -4.5, 0]],
		[T.olha + 1.4, [71, 3, 0.5]],
		[T.recorde + 2.5, [80, 3.4, 0.5]],
		[T.chegou, [92.2, 2.2, 0.6]],
		[T.fim, [92.4, 2.2, 0.6]],
	],
	humor: [
		[0, 'feliz'],
		[T.banco, 'assustada'],
		[T.porta, 'feliz'],
		[T.duvida, 'enjoada'],
		[T.nome, 'aliviada'],
		[T.mergulha, 'assustada'],
		[T.spi, 'feliz'],
		[T.olha + 1, 'tonta'],
		[T.recorde, 'assustada'],
		[T.outro, 'feliz'],
		[T.mae, 'aliviada'],
		[T.seu, 'feliz'],
	],
	estica: [
		[0, 0],
		[T.confirmar, 0],
		[T.confirmar + 0.3, 0.45],
		[T.confirmar + 0.7, -0.2],
		[T.confirmar + 1.1, 0],
		[T.mergulha, 0],
		[T.mergulha + 0.6, 0.45],
		[T.embaralhado, 0],
		[T.hora, 0],
		[T.hora + 0.25, 0.4],
		[T.hora + 0.6, 0],
		[T.chegou, 0],
		[T.chegou + 0.25, -0.35],
		[T.chegou + 0.6, 0],
	],
	camera: [
		[0, [1.8, 4.2, 12], [0, 3.6, 0], 42],
		[T.confirmar, [-1.8, 4.8, 13], [0, 3.3, 0], 42],
		[T.recado + 0.6, [1.5, 3.8, 9.5], [0.4, 2.8, 0], 42],
		[T.banco + 1.4, [-3, 2.4, 13], [0.3, 0.8, 0], 44, 'g'],
		[T.porta, [1.8, 2, 14], [0, 0.8, 0], 46, 'g'],
		[T.duvida + 0.8, [-4, 3, 13], [1, 0.6, 0], 46, 'g'],
		[T.dict + 1, [1.5, 2.5, 16], [1.2, 0.8, -1], 46, 'g'],
		[T.nome + 1.4, [-2, 3, 14], [0.8, 1.2, -1], 44, 'g'],
		[T.mergulha + 0.6, [-2, 5, 14], [0.8, -0.8, 0], 46, 'g'],
		[T.embaralhado, [-5, 2, 12], [1.2, 0.2, 0], 46, 'g'],
		[T.spi + 0.3, [0, 3, 15], [2.5, 0, 0], 46, 'g'],
		[T.spi + 2.4, [53, -0.5, 20], [52, -2.6, -1], 46],
		[T.tira + 0.6, [50, -2, 17], [52, -4, 0], 46],
		[T.hora + 0.8, [54, -1.5, 18], [52.6, -4, 0], 44],
		[T.olha + 1.4, [-3, 3, 17], [2, 1, -1], 48, 'g'],
		[T.passaram + 1, [77, 6, 22], [77, 3.2, -2], 48],
		[T.recorde + 2.2, [80, 4.5, 20], [78, 3.4, -2], 46],
		[T.chegou + 0.4, [91, 4.5, 15], [91.6, 3.2, -1], 44],
		[T.mae + 1.5, [89.4, 3.8, 11], [90.8, 3, -1], 42],
		[T.seu + 0.8, [93, 7, 21], [92, 3, -2], 46],
		[T.fim, [96, 8, 24], [92, 3, -2], 46],
	],
	pilulas: [
		{texto: 'VOCÊ', de: T.nascer, ate: T.nascer + 1.6, ponto: 'voce', cor: VERDE},
		{texto: 'R$ 50 + RECADO', de: T.recado - 0.2, ate: T.banco, ponto: [0.4, 1.8, 1], cor: '#ffcf3a'},
		{texto: 'É O DONO MESMO?', de: T.senha, ate: T.porta + 0.6, ponto: [11, 3.8, -0.8], cor: '#3dbb6a'},
		{texto: 'CHAVE: DE QUEM É?', de: T.duvida + 0.8, ate: T.dict + 0.4, ponto: 'voce', cor: '#8d5bd6'},
		{texto: 'CATÁLOGO DE CHAVES', de: T.dict + 1, ate: T.mergulha, ponto: [26, 7, -1], cor: '#ff9b33'},
		{texto: 'CRIPTOGRAFADO', de: T.embaralhado, ate: T.spi, ponto: [41, -0.6, 1.6], cor: '#ffcf3a'},
		{texto: 'BANCO CENTRAL', de: T.spi + 2, ate: T.tira, ponto: [52, 0.6, -2], cor: '#2f4f86'},
		{texto: 'BANCO A → BANCO B', de: T.tira + 0.4, ate: T.olha, ponto: [52, -0.9, 2], cor: '#e5484d'},
		{texto: '18 DE DEZEMBRO', de: T.dezoito, ate: T.passaram + 0.6, ponto: [77, 6, -2], cor: '#2f8fe0'},
		{texto: '331,3 MILHÕES EM 1 DIA', de: T.passaram + 0.8, ate: T.recorde, ponto: [80, 6.6, -2], cor: '#ffcf3a'},
		{texto: 'R$ 220,7 BILHÕES', de: T.recorde + 0.8, ate: T.outro, ponto: [80, 6.6, -2], cor: '#3dbb6a'},
		{texto: 'CHEGOU!', de: T.chegou, ate: T.mae, ponto: [90.4, 6.2, -1.8], cor: VERDE},
		{texto: '"A CEIA É POR MINHA CONTA"', de: T.mae + 1, ate: T.seu, ponto: [90.4, 6, -1.8], cor: '#ffcf3a'},
	],
	titulos: [
		{texto: 'VOCÊ É\nUM PIX', de: 0, ate: 3.6},
		{texto: 'O PORTEIRO\nDO BANCO', de: T.banco, ate: T.duvida},
		{texto: 'QUEM É\nA CHAVE?', de: T.dict, ate: T.mergulha - 0.2},
		{texto: 'A CENTRAL QUE\nNÃO DORME', de: T.spi, ate: T.hora + 0.6},
		{texto: 'RECORDE\nDO PIX', de: T.olha, ate: T.outro},
	],
	cta: {de: T.segue - 1.4, pergunta: 'O seu último Pix\nfoi pra quem?'},
};

export const pecaPix = criarPeca(mundo);

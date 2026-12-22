// "Você é um presente de Natal" (@lobaoooauauau): uma maquete só, do galpão à porta de casa.
// Estações em x: 0 estoque, 14 embalagem, 28 portal de leitura, 42 rampas, 56 caminhão, 72 estrada (noite),
// 92 unidade local, 108 rua, 124 casa.
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Arvore, Bloco, Caixa, Casa, Cil, Esf, Fluxo, Nuvem, Pedra, Pessoa, Rosto, Toro, Tubo, lim01, rampa, rnd, suave, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);

// ---------------------------------------------------------------- o presente
const Presente: React.FC<{humor: 'feliz' | 'assustada' | 'enjoada' | 'aliviada' | 'tonta'; q: number; s: number}> = ({humor, q, s}) => {
	const caixa = lim01((s - t('te fecha')) / 0.4);
	const aberto = suave(rampa(s, t('A caixa rasga'), t('A caixa rasga') + 0.7));
	const papelao = caixa > 0.5;
	return (
		<group>
			<Caixa t={[1.6, 1.5, 1.2]} c={papelao ? '#c99a63' : '#e5484d'} />
			{papelao ? (
				<>
					<Caixa p={[0, 0, 0]} t={[0.24, 1.53, 1.23]} c="#a87a46" />
					{s > t('cola uma etiqueta') ? (
						<group position={[0.45, -0.45, 0.62]}>
							<Caixa t={[0.6, 0.4, 0.03]} c="#ffffff" />
							{Array.from({length: 9}).map((_, i) => (
								<Caixa key={i} p={[-0.22 + i * 0.055, 0, 0.03]} t={[i % 3 ? 0.018 : 0.035, 0.26, 0.01]} c="#111111" />
							))}
						</group>
					) : null}
				</>
			) : (
				<>
					<Caixa t={[0.28, 1.53, 1.23]} c="#ffcf3a" />
					{[-1, 1].map((l) => (
						<Toro key={l} p={[l * 0.28, 0.95, 0]} r={[0, 0, l * 0.5]} raio={0.24} tubo={0.09} c="#ffcf3a" />
					))}
				</>
			)}
			<Rosto p={[0, 0.12, 0.64]} humor={humor} q={q} />
			{[-1, 1].map((l) => (
				<Caixa key={l} p={[l * 0.45, -0.95, 0.1]} t={[0.25, 0.45, 0.3]} c="#6b4a2f" />
			))}
			{/* tampa abrindo e porta-retrato saindo */}
			{aberto > 0 ? (
				<>
					<group position={[0, 0.75, -0.6]} rotation={[-aberto * 2.2, 0, 0]}>
						<Caixa p={[0, 0, 0.6]} t={[1.62, 0.08, 1.2]} c="#c99a63" />
					</group>
					<group position={[0, 0.4 + aberto * 1.5, 0.2]} scale={0.3 + aberto * 0.9}>
						<Caixa t={[1.5, 1.2, 0.12]} c="#8a5a2c" />
						<Caixa p={[0, 0, 0.07]} t={[1.26, 0.96, 0.02]} c="#e9d9b8" />
						{/* foto antiga: avó e criança em silhueta */}
						<Esf p={[-0.22, 0.14, 0.1]} raio={0.2} c="#8c6c48" />
						<Caixa p={[-0.22, -0.24, 0.1]} t={[0.48, 0.42, 0.03]} c="#8c6c48" />
						<Esf p={[0.3, -0.02, 0.1]} raio={0.15} c="#a3825a" />
						<Caixa p={[0.3, -0.3, 0.1]} t={[0.32, 0.3, 0.03]} c="#a3825a" />
					</group>
				</>
			) : null}
		</group>
	);
};

// ---------------------------------------------------------------- peças do cenário
const CaixinhaSolta: React.FC<{p: V3; i: number}> = ({p, i}) => (
	<group position={p} rotation={[0, (rnd(i, 3) - 0.5) * 0.8, 0]}>
		<Caixa t={[1.1, 0.9, 0.9]} c={i % 4 === 0 ? '#b5854f' : '#c99a63'} />
		<Caixa t={[0.18, 0.92, 0.92]} c={['#a87a46', '#e5484d', '#3f7fe0'][i % 3]} />
	</group>
);

const Prateleira: React.FC<{x: number; z: number; q: number}> = ({x, z, q}) => (
	<group position={[x, 0, z]}>
		{[-2.6, 2.6].map((px) => (
			<Caixa key={px} p={[px, 3.2, 0]} t={[0.25, 6.4, 0.9]} c="#3a5a9a" />
		))}
		{[0.6, 2.6, 4.6].map((h, a) => (
			<group key={h}>
				<Caixa p={[0, h, 0]} t={[5.4, 0.18, 1.1]} c="#ff9b33" />
				{[-1.7, -0.3, 1.2].map((px, b) => (
					<Caixa key={px} p={[px + rnd(a * 3 + b, x) * 0.3, h + 0.55, 0]} t={[0.9 + rnd(b, a + x) * 0.3, 0.7 + rnd(a, b + x) * 0.4, 0.8]} c={['#c99a63', '#b5854f', '#d8ad75'][(a + b) % 3]} />
				))}
			</group>
		))}
	</group>
);

// Esteira com listras andando.
const Esteira: React.FC<{x0: number; x1: number; y: number; q: number}> = ({x0, x1, y, q}) => {
	const larg = x1 - x0;
	const n = Math.round(larg / 0.9);
	return (
		<group>
			<Caixa p={[(x0 + x1) / 2, y - 0.2, 0]} t={[larg, 0.4, 2.2]} c="#3c4352" />
			{Array.from({length: n}).map((_, i) => (
				<Caixa key={i} p={[x0 + ((i * (larg / n) + q * 0.09) % larg), y + 0.02, 0]} t={[0.14, 0.04, 2]} c="#69748a" />
			))}
			{[-1.2, 1.2].map((z) => (
				<Caixa key={z} p={[(x0 + x1) / 2, y - 0.05, z]} t={[larg, 0.3, 0.2]} c="#ffcf3a" />
			))}
			{Array.from({length: Math.floor(larg / 3)}).map((_, i) => (
				<Caixa key={'p' + i} p={[x0 + 1 + i * 3, (y - 0.4) / 2, 0]} t={[0.3, y - 0.4, 1.6]} c="#8b93a3" />
			))}
		</group>
	);
};

const Galpao: React.FC<{x: number; larg: number; parede?: string; alt?: number}> = ({x, larg, parede = '#dfe5ee', alt = 9}) => (
	<group>
		<Caixa p={[x, alt / 2, -5.4]} t={[larg, alt, 0.4]} c={parede} />
		<Caixa p={[x, alt, -5]} t={[larg + 0.6, 0.5, 1.4]} c="#c8553a" />
		{Array.from({length: Math.floor(larg / 4)}).map((_, i) => (
			<Caixa key={i} p={[x - larg / 2 + 2.5 + i * 4, alt - 1.6, -5.15]} t={[1.8, 1.1, 0.1]} c="#8fd0f5" brilho={0.35} />
		))}
	</group>
);

const Caminhao: React.FC<{p: V3; q: number; aberto?: boolean; farol?: boolean; roda?: boolean}> = ({p, q, aberto = false, farol = false, roda = false}) => (
	<group position={p}>
		{/* baú (aberto = sem a parede da frente) */}
		<Caixa p={[-0.8, 1.2, 0]} t={[6.4, 0.3, 2.6]} c="#2f6fd6" />
		<Caixa p={[-0.8, 2.7, -1.3]} t={[6.4, 2.9, 0.15]} c="#3f86e8" />
		<Caixa p={[-0.8, 4.2, -0.2]} t={[6.4, 0.2, 2.2]} c="#2f6fd6" />
		<Caixa p={[-4, 2.7, 0]} t={[0.2, 2.9, 2.6]} c="#2f6fd6" />
		{aberto ? null : <Caixa p={[-0.8, 2.7, 1.3]} t={[6.4, 2.9, 0.15]} c="#3f86e8" />}
		<Caixa p={[3.6, 2, 0]} t={[1.8, 2.3, 2.5]} c="#e5484d" />
		<Caixa p={[4.52, 2.5, 0]} t={[0.08, 0.9, 2]} c="#bfe6ff" brilho={0.2} />
		{farol ? (
			<>
				<Esf p={[4.6, 1.3, 1]} raio={0.22} c="#fff3b0" brilho={1.4} />
				<Caixa p={[6.3, 1.2, 1]} r={[0, 0, -0.08]} t={[3.2, 0.5, 0.3]} c="#fff3b0" brilho={0.8} op={0.28} />
			</>
		) : null}
		{[-3, -1.6, 3.6].map((x) => (
			<group key={x} position={[x, 0.75, 1.35]} rotation={[0, 0, roda ? -q * 0.35 : 0]}>
				<Cil r={[Math.PI / 2, 0, 0]} raio={0.75} alt={0.35} c="#23262b" />
				<Caixa p={[0, 0, 0.2]} t={[0.9, 0.14, 0.05]} c="#b9c0ca" />
				<Caixa p={[0, 0, 0.2]} t={[0.14, 0.9, 0.05]} c="#b9c0ca" />
			</group>
		))}
	</group>
);

const Cachorro: React.FC<{p: V3; q: number}> = ({p, q}) => {
	const late = Math.max(0, Math.sin(q * 0.5));
	return (
		<group position={p}>
			<Caixa p={[0, 0.8, 0]} t={[1.5, 0.7, 0.6]} c="#a8712f" />
			<group position={[-0.8, 1.3 + late * 0.12, 0]} rotation={[0, 0, -late * 0.2]}>
				<Caixa t={[0.7, 0.65, 0.6]} c="#a8712f" />
				<Caixa p={[-0.45, -0.1, 0]} t={[0.35, 0.3, 0.4]} c="#8a5a24" />
				<Caixa p={[-0.62, -0.02, 0]} t={[0.08, 0.14, 0.2]} c="#111111" />
				<Caixa p={[0.1, 0.45, 0.2]} t={[0.2, 0.35, 0.15]} c="#5e3d18" />
				<Esf p={[-0.2, 0.12, 0.31]} raio={0.08} c="#111111" />
			</group>
			{[-0.55, 0.55].map((x) => (
				<Caixa key={x} p={[x, 0.25, 0]} t={[0.22, 0.55, 0.5]} c="#8a5a24" />
			))}
			<Caixa p={[0.85, 1.2, 0]} r={[0, 0, -0.6 + Math.sin(q * 0.8) * 0.3]} t={[0.16, 0.7, 0.16]} c="#a8712f" />
		</group>
	);
};

const T = {
	clicar: t('clicar em comprar'),
	luz: t('uma luz acende'),
	mao: t('Uma mão'),
	esteira: t('Agora você dispara'),
	portal: t('Um portal'),
	lados: t('cinco lados'),
	braco: t('um braço'),
	cep: t('Quem decide'),
	montanha: t('Lá embaixo'),
	dhl: t('Só a DHL'),
	viaja: t('Você viaja'),
	amanhece: t('Amanhece'),
	separado: t('Lá você é separado'),
	falta: t('Falta o pior'),
	transito: t('Trânsito'),
	portao: t('portão trancado'),
	cachorro: t('cachorro bravo'),
	campainha: t('A campainha'),
	ninguem: t('Ninguém atende'),
	quase: t('Você quase volta'),
	porta: t('a porta abre'),
	rasga: t('A caixa rasga'),
	retrato: t('Tem um porta-retrato'),
	avo: t('Foi a avó'),
	seu: t('E o seu presente'),
	segue: t('E segue'),
	fim: t.total,
};

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const noite = suave(rampa(s, T.viaja - 0.3, T.viaja + 0.6)) * (1 - suave(rampa(s, T.amanhece - 0.2, T.amanhece + 1)));
	return (
		<group>
			<Bloco x={64} larg={164} topo={-0.02} frente={5} cor="#8fce63" />
			{/* 0: estoque */}
			<Galpao x={21} larg={58} />
			<Caixa p={[21, 0.03, -0.5]} t={[58, 0.06, 10]} c="#c6ccd6" />
			<Prateleira x={-4.6} z={-3} q={q} />
			<Prateleira x={1.4} z={-3} q={q} />
			<Prateleira x={7.4} z={-3} q={q} />
			{/* a prateleira do presente */}
			<Caixa p={[0, 1.6, 0]} t={[3, 0.3, 1.8]} c="#ff9b33" />
			{[-1.3, 1.3].map((x) => (
				<Caixa key={x} p={[x, 0.75, 0]} t={[0.2, 1.5, 1.4]} c="#3a5a9a" />
			))}
			{s > T.luz - 0.1 ? (
				<>
					<Esf p={[0, 6.4, 0]} raio={0.45} c="#fff3b0" brilho={(Math.floor(q / 4) % 2 ? 1.5 : 0.7)} />
					<Cil p={[0, 4.1, -0.6]} raio={1.7} topo={0.35} alt={4.4} c="#fff3b0" brilho={0.7} op={0.16} aberto />
				</>
			) : null}
			{/* 14: embalagem */}
			<Caixa p={[14, 1, 0]} t={[6, 0.35, 2.4]} c="#a97b50" />
			{[11.4, 16.6].map((x) => (
				<Caixa key={x} p={[x, 0.5, 0]} t={[0.3, 1, 2]} c="#7a4a26" />
			))}
			<Pessoa p={[17.6, 0, -0.6]} e={1.35} roupa="#ff9b33" bracoE={s > T.mao && s < T.esteira ? 1.9 + Math.sin(q * 0.3) * 0.4 : 0.3} />
			<CaixinhaSolta p={[11.6, 1.65, -0.4]} i={5} />
			<CaixinhaSolta p={[14.5, 0.5, -3]} i={9} />
			{/* esteira do 19 ao 46 */}
			<Esteira x0={18.5} x1={46} y={1.2} q={q} />
			{[0, 1, 2, 3].map((i) => {
				const x = 19 + ((i * 7.3 + q * 0.09 + 3.5) % 26);
				return <CaixinhaSolta key={i} p={[x, 1.7, -0.3]} i={i} />;
			})}
			{/* 28: portal de leitura */}
			<group position={[30, 0, 0]}>
				<Caixa p={[0, 2.8, -1.8]} t={[0.5, 5.6, 0.4]} c="#2b3650" />
				<Caixa p={[0, 2.8, 1.6]} t={[0.18, 5.6, 0.18]} c="#8fa0c8" op={0.45} />
				<Caixa p={[0, 5.7, 0]} t={[0.9, 0.5, 3.8]} c="#2b3650" />
				{s > T.portal - 0.3 && s < T.braco ? (
					<>
						<Caixa p={[Math.sin(q * 0.35) * 0.5, 3.2, 0]} t={[0.05, 3.8, 3]} c="#ff3b4d" brilho={1.2} op={0.35} />
						<Caixa p={[0, 2.4 + Math.sin(q * 0.3) * 1.1, 0]} t={[2.6, 0.05, 3]} c="#3dff8a" brilho={1.2} op={0.35} />
					</>
				) : null}
				{[-1.2, 1.2].map((x) => (
					<Esf key={x} p={[x * 0.35, 5.3, 1.5]} raio={0.18} c="#ff3b4d" brilho={1} />
				))}
			</group>
			{/* 42: braço que empurra e rampas */}
			<group position={[40.5, 2.0, -1.9]}>
				<Caixa p={[0, -0.2, -0.4]} t={[1, 1.6, 0.6]} c="#3a5a9a" />
				<Caixa p={[0, 0, -0.2 + suave(rampa(s, T.braco, T.braco + 0.25)) * (1 - suave(rampa(s, T.braco + 0.5, T.braco + 0.9))) * 1.8]} t={[1.3, 0.8, 0.5]} c="#e5484d" />
			</group>
			{[39, 42.6, 46.2].map((x, i) => (
				<group key={x}>
					<Caixa p={[x, 0.9, 2.3]} r={[0.5, 0, 0]} t={[2.2, 0.15, 2.6]} c={['#3f7fe0', '#e5484d', '#3dbb6a'][i]} />
					{[0, 1, 2, 3, 4].map((j) => (
						<CaixinhaSolta key={j} p={[x - 0.6 + (j % 3) * 0.6, 0.45 + Math.floor(j / 3) * 0.8, 3.7]} i={i * 5 + j} />
					))}
				</group>
			))}
			{/* 56: doca com montanha de caixas e caminhão */}
			{Array.from({length: 26}).map((_, i) => (
				<CaixinhaSolta key={i} p={[47.5 + (i % 7) * 1.15, 0.5 + Math.floor(i / 7) * 0.92, -2.6 - (i % 2) * 0.5]} i={i} />
			))}
			{/* 56→84: estrada; o caminhão vai junto com você */}
			<Caixa p={[82, 0.06, 0.6]} t={[56, 0.08, 5]} c="#565c68" />
			{Array.from({length: 20}).map((_, i) => (
				<Caixa key={i} p={[55 + i * 2.8, 0.12, 0.6]} t={[1.2, 0.02, 0.18]} c="#f4f4f4" />
			))}
			{(() => {
				const x = 56 + 30 * suave(rampa(s, T.viaja - 0.2, T.amanhece + 0.6));
				return <Caminhao p={[x, 0, 0]} q={q} aberto farol={noite > 0.3} roda={s > T.viaja && s < T.amanhece + 0.6} />;
			})()}
			{Array.from({length: 14}).map((_, i) => (
				<Arvore key={i} p={[62 + i * 2.3, 0, -4.5 - rnd(i, 2) * 3]} e={0.9 + rnd(i, 4) * 0.7} q={q} />
			))}
			{/* lua e estrelas */}
			{noite > 0.05 ? (
				<group>
					<Esf p={[84, 13, -12]} raio={1.4 * noite} c="#fff6d0" brilho={1} />
					{Array.from({length: 90}).map((_, i) => (
						<Esf key={i} p={[52 + rnd(i, 1) * 50, 5 + rnd(i, 2) * 18, -14 - rnd(i, 3) * 6]} raio={(0.05 + rnd(i, 4) * 0.09) * noite * (Math.floor(q / 7 + i) % 5 ? 1 : 1.6)} c="#ffffff" brilho={1.5} />
					))}
				</group>
			) : null}
			{/* 92: unidade local */}
			<Galpao x={94} larg={11} parede="#f4d9a8" alt={7} />
			<Esteira x0={89} x1={99} y={1.2} q={q} />
			{[0, 1, 2].map((i) => (
				<group key={i}>
					<Caixa p={[90.5 + i * 3.4, 4.6, -4.8]} t={[2.6, 1.2, 0.2]} c={['#3f7fe0', '#e5484d', '#3dbb6a'][i]} />
					<CaixinhaSolta p={[90 + i * 3.4, 0.5, 2.6]} i={i + 30} />
				</group>
			))}
			<Pessoa p={[99.8, 0, -1.6]} e={1.2} roupa="#3f7fe0" bracoE={1.4 + Math.sin(q * 0.2) * 0.5} />
			{/* 108: rua */}
			<Caixa p={[115, 0.06, 0.6]} t={[30, 0.08, 4.4]} c="#565c68" />
			{[101, 105, 109, 113, 117].map((x, i) => (
				<Casa key={x} p={[x, 0, -5.6]} larg={3.2} alt={2.4 + (i % 2) * 0.6} parede={['#f2e3c6', '#bfe0f0', '#f6c7b5', '#d5efc4', '#f2e3c6'][i]} telhado={i % 2 ? '#3f7fe0' : '#c8553a'} luz={s > T.ninguem} />
			))}
			{/* carros no trânsito */}
			{[0, 1, 2, 3].map((i) => (
				<group key={i} position={[103 + i * 3.1 + Math.sin(q * 0.06 + i) * 0.25, 0.1, -1.1]}>
					<Caixa p={[0, 0.6, 0]} t={[2.2, 0.7, 1.3]} c={['#e5484d', '#ffcf3a', '#3f7fe0', '#ffffff'][i]} />
					<Caixa p={[-0.1, 1.15, 0]} t={[1.2, 0.5, 1.2]} c="#bfe6ff" />
					{[-0.7, 0.7].map((x) => (
						<Cil key={x} p={[x, 0.25, 0.65]} r={[Math.PI / 2, 0, 0]} raio={0.3} alt={0.2} c="#23262b" />
					))}
				</group>
			))}
			{/* portão e cachorro */}
			<group position={[117.2, 0, 0.4]}>
				{Array.from({length: 9}).map((_, i) => (
					<Caixa key={i} p={[0, 1.4, -2.2 + i * 0.5]} t={[0.14, 2.8, 0.14]} c="#3c4352" />
				))}
				<Caixa p={[0, 2.5, -0.2]} t={[0.2, 0.16, 4.2]} c="#3c4352" />
				<Caixa p={[0.15, 1.4, 1.2]} t={[0.2, 0.45, 0.45]} c="#ffcf3a" />
			</group>
			{s < T.campainha + 1 ? <Cachorro p={[119.6, 0, 1.2]} q={q} /> : null}
			{/* 124: a casa */}
			<Casa p={[126, 0, -3.6]} larg={7} alt={5} prof={2.4} parede="#f6c7b5" telhado="#8a3b2a" />
			<group position={[124.7, 0, -2.25]}>
				<group position={[-0.7, 0, 0]} rotation={[0, -suave(rampa(s, T.porta, T.porta + 0.6)) * 1.8, 0]}>
					<Caixa p={[0.7, 1.6, 0]} t={[1.4, 3.2, 0.12]} c="#7a4a26" />
					<Esf p={[1.2, 1.5, 0.1]} raio={0.1} c="#ffcf3a" />
				</group>
				<Caixa p={[0, 1.6, -0.2]} t={[1.4, 3.2, 0.05]} c="#ffe9a8" brilho={0.7} />
			</group>
			{s > T.porta + 0.3 ? <Pessoa p={[123.2, 0, -1.2]} e={1.35} roupa="#8d5bd6" cabelo="#d9d9de" bracoD={1.1} bracoE={1.1} /> : null}
			{/* campainha */}
			<Caixa p={[127.4, 2, -2.3]} t={[0.4, 0.6, 0.1]} c="#e9ecf1" />
			<Esf p={[127.4, 2, -2.2]} raio={0.14} c="#e5484d" brilho={s > T.campainha && s < T.campainha + 1.2 ? 1.5 : 0.2} />
			{s > T.campainha && s < T.campainha + 1.4
				? [0, 1, 2].map((i) => <Toro key={i} p={[127.4, 2, -2.1]} raio={0.3 + ((q * 0.04 + i * 0.3) % 0.9)} tubo={0.04} c="#ffcf3a" brilho={1} />)
				: null}
			<Arvore p={[130.6, 0, -1.4]} e={1.5} natal q={q} />
			<Arvore p={[121, 0, -4.8]} e={1.2} natal q={q} />
			{/* confete da abertura */}
			{s > T.rasga && s < T.seu + 1
				? Array.from({length: 46}).map((_, i) => {
						const v = lim01((s - T.rasga) / 1.6);
						return <Caixa key={i} p={[124.6 + (rnd(i, 1) - 0.5) * 7 * v, 3.4 + (rnd(i, 2) - 0.2) * 4 * v - Math.max(0, s - T.rasga - 1.6) * (0.5 + rnd(i, 5)), 0.8 + (rnd(i, 3) - 0.5) * 2]} r={[q * 0.1 + i, i, 0]} t={[0.16, 0.16, 0.03]} c={['#e5484d', '#ffcf3a', '#3f7fe0', '#3dbb6a'][i % 4]} brilho={0.3} />;
					})
				: null}
			{[-6, 24, 50, 80, 108, 130].map((x, i) => (
				<Nuvem key={x} p={[x + Math.sin(q * 0.004 + i) * 2, 12 + (i % 3), -14]} e={1.2} />
			))}
		</group>
	);
};

const mundo: Mundo = {
	personagem: Presente,
	cenario: Cenario,
	ceu: (s) => (s > T.viaja && s < T.amanhece + 0.4 ? ['#0c1533', '#2c3f74'] : s > T.falta ? ['#f08a4b', '#ffe3b0'] : ['#4f9fe6', '#dff0fb']),
	luz: (s) => 1 - 0.55 * suave(rampa(s, T.viaja - 0.3, T.viaja + 0.6)) * (1 - suave(rampa(s, T.amanhece - 0.2, T.amanhece + 1))),
	trajeto: [
		[0, [0, 2.7, 0]],
		[T.mao + 0.4, [0, 2.7, 0]],
		[T.mao + 1.3, [14, 2.3, 0]],
		[T.esteira, [14.4, 2.3, 0]],
		[T.esteira + 1, [21, 2.45, 0]],
		[T.lados - 0.3, [30, 2.45, 0]],
		[T.lados + 2.2, [30.4, 2.45, 0]],
		[T.braco, [40.3, 2.45, 0]],
		[T.braco + 0.5, [42.6, 2.2, 1.6]],
		[T.cep + 0.8, [42.6, 1.4, 3.2]],
		[T.montanha, [43.5, 1.4, 3.6]],
		[T.dhl, [52.6, 2.6, 0.9]],
		[T.viaja - 0.4, [55, 2.3, 0.6]],
		[T.viaja + 0.4, [58, 2.3, 0.6]],
		[T.amanhece + 0.6, [86, 2.3, 0.6]],
		[T.separado, [93, 2.2, 0]],
		[T.falta, [97.5, 2.2, 0]],
		[T.transito, [103, 2.4, 1.4]],
		[T.portao, [115.4, 1.4, 1.2]],
		[T.cachorro + 0.8, [115.8, 1.4, 1.6]],
		[T.campainha, [124.6, 1.4, -0.3]],
		[T.quase, [124.6, 1.4, -0.3]],
		[T.quase + 1, [123, 1.4, 1]],
		[T.porta + 0.6, [124.6, 1.5, 0.6]],
		[T.fim, [124.6, 1.5, 0.6]],
	],
	escala: [
		[0, 1],
		[T.fim, 1],
	],
	humor: [
		[0, 'feliz'],
		[T.luz, 'assustada'],
		[T.esteira - 0.5, 'feliz'],
		[T.esteira, 'assustada'],
		[T.lados + 1.5, 'feliz'],
		[T.braco, 'tonta'],
		[T.montanha, 'assustada'],
		[T.viaja, 'enjoada'],
		[T.amanhece, 'feliz'],
		[T.falta, 'assustada'],
		[T.campainha, 'feliz'],
		[T.ninguem, 'enjoada'],
		[T.porta, 'aliviada'],
		[T.retrato, 'feliz'],
		[T.avo + 1, 'aliviada'],
		[T.seu, 'feliz'],
	],
	estica: [
		[0, 0],
		[T.mao, 0],
		[T.mao + 0.4, 0.4],
		[T.mao + 1.2, -0.3],
		[T.mao + 1.6, 0],
		[T.braco, 0],
		[T.braco + 0.3, 0.4],
		[T.cep, -0.3],
		[T.cep + 0.4, 0],
		[T.porta, 0],
		[T.porta + 0.3, 0.35],
		[T.porta + 0.6, 0],
	],
	camera: [
		// abertura: close no presente na prateleira
		[0, [2.4, 3.6, 12], [0, 3.0, 0], 42],
		[T.clicar, [-2.2, 4.6, 14.5], [0, 3.2, 0], 42],
		[T.luz + 0.8, [1.0, 7.5, 18], [0, 3.6, 0], 46],
		[T.mao + 1.4, [-2.5, 5, 14], [1.2, 2.2, 0], 42, 'g'],
		[T.esteira, [1.5, 3.5, 13], [0.3, 0.6, 0], 42, 'g'],
		[T.esteira + 1.2, [-6, 4, 12], [1.6, 0.4, 0], 46, 'g'],
		// portal
		[T.portal + 0.4, [-4.5, 3.2, 15], [0.5, 1, 0], 44, 'g'],
		[T.lados + 0.6, [1.5, 5.5, 14], [-0.2, 1.2, 0], 40, 'g'],
		[T.braco - 0.4, [-2, 6, 15], [1, 0.4, 0], 44, 'g'],
		[T.cep + 0.3, [3.5, 8, 17], [0, 0, -1], 46, 'g'],
		// montanha
		[T.montanha + 1, [48, 7, 24], [49.5, 2, 0], 46],
		[T.dhl + 2.6, [57, 6, 23], [52.5, 2, -1], 46],
		// estrada
		[T.viaja + 0.8, [5, 3.2, 17], [1.5, 0.8, 0], 44, 'g'],
		[T.viaja + 2, [-6, 7, 17], [1, 1, 0], 46, 'g'],
		[T.amanhece + 0.6, [3, 5, 18], [1, 1, 0], 46, 'g'],
		// unidade local
		[T.separado + 0.8, [-3, 5, 17], [0.4, 0.8, 0], 44, 'g'],
		[T.falta, [2.5, 5.5, 18], [1, 0.8, 0], 46, 'g'],
		// última milha
		[T.transito + 0.8, [-5, 6, 16], [2.5, 0.2, -0.5], 46, 'g'],
		[T.portao, [-4, 4, 16], [2, 0.8, 0], 44, 'g'],
		[T.cachorro + 0.8, [-1, 3, 15], [2.4, 0.6, 0], 42, 'g'],
		// a casa
		[T.campainha + 0.4, [126.5, 4, 17], [125.6, 2.2, -1], 44],
		[T.quase + 0.6, [121, 4.5, 18], [124.6, 2, -0.5], 44],
		[T.porta + 0.5, [125.5, 3.6, 14], [124.4, 2.3, 0], 42],
		[T.rasga + 0.6, [124.6, 4.2, 12.5], [124.6, 3, 0], 44],
		[T.retrato + 1.2, [123.4, 4, 9.5], [124.6, 3.3, 0], 40],
		[T.avo + 1.5, [126, 4, 13], [124, 2.6, -0.5], 42],
		[T.seu + 0.8, [124, 8, 24], [125, 3, -2], 46],
		[T.fim, [127.5, 9, 27], [125, 3.2, -2], 46],
	],
	pilulas: [
		{texto: 'VOCÊ', de: 0.3, ate: 2.0, ponto: 'voce', cor: '#e5484d'},
		{texto: 'SUA PRATELEIRA', de: T.luz + 0.2, ate: T.mao, ponto: [0, 1.5, 1], cor: '#ff9b33'},
		{texto: 'CÓDIGO DE BARRAS', de: t('Esse código'), ate: T.esteira, ponto: 'voce', cor: '#111'},
		{texto: '5 LADOS LIDOS', de: T.lados, ate: T.lados + 2.2, ponto: [30, 6, 0], cor: '#ff3b4d'},
		{texto: 'RAMPA DO SEU CEP', de: T.cep, ate: T.montanha, ponto: [42.6, 0.6, 3.8], cor: '#e5484d'},
		{texto: 'CAMINHÃO', de: T.montanha + 1.4, ate: T.dhl + 1, ponto: [55, 4.6, 0], cor: '#2f6fd6'},
		{texto: '37 MILHÕES (DHL)', de: t('trinta e sete'), ate: T.viaja, ponto: [50.5, 5, -2.6], cor: '#ffcf3a'},
		{texto: 'UNIDADE LOCAL', de: T.amanhece + 0.8, ate: T.separado + 1.8, ponto: [94, 6.4, -4.8], cor: '#ff9b33'},
		{texto: 'PORTÃO', de: T.portao, ate: T.cachorro, ponto: [117.2, 3, 0.4], cor: '#3c4352'},
		{texto: 'CAMPAINHA', de: T.campainha, ate: T.ninguem + 0.4, ponto: [127.4, 2.5, -2.3], cor: '#e5484d'},
	],
	titulos: [
		{texto: 'VOCÊ É UM\nPRESENTE', de: 0, ate: 3.9},
		{texto: 'CENTRO DE\nDISTRIBUIÇÃO', de: T.luz - 1, ate: T.mao + 0.3},
		{texto: 'TRIAGEM', de: T.portal, ate: T.cep},
		{texto: 'A NOITE\nNA ESTRADA', de: T.viaja, ate: T.amanhece},
		{texto: 'ÚLTIMA MILHA', de: t('a última milha'), ate: T.campainha},
	],
	cta: {de: T.segue - 1.2, pergunta: 'O seu presente\njá chegou? Comenta!'},
};

export const pecaPresente = criarPeca(mundo);
export const T_PRESENTE = T;

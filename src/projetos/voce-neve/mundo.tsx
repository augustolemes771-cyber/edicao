// "Você é um floco de neve na Antártida" (@lobaoooauauau): um paredão de gelo em corte (superfície y = 0, fundo y = -46),
// a bolha que fecha em y = -20, a broca, o cilindro de gelo e as duas colunas de CO2 na superfície (x = 9).
import React from 'react';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Caixa, Cil, Esf, Fluxo, Pedra, Pessoa, Rosto, Toro, Tubo, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	floco: t('Você é um'), aqui: t('Aqui neva'), pousa: t('Você pousa'), cima: t('Em cima'), peso: t('O peso'), graos: t('Entre os'), fecham: t('Até que a'),
	bolha: t('Um pouco'), seculos: t('Os séculos'), la: t('Lá em cima'), cidades: t('Surgem cidades'), broca: t('Até que uma'), puxam: t('Cientistas'),
	amostra: t('E a sua'), virada: t('A virada'), nunca: t('nunca passou'), hoje: t('Hoje'), velho: t('E já'), qual: t('Que dia'), comenta: t('Comenta'), fim: t.total,
};
const AMAR = '#ffd23f';
const GELO = '#bfeaff';

const TRAJ: [number, V3][] = [
	[0, [0, 9, 0]], [1.1, [0, -26, 0]], [1.5, [0, -26, 0]], [2.9, [-2, 12, 0]], [T.aqui + 1, [0, 9, 0]], [T.pousa + 0.6, [0, 0.9, 0]], [T.cima, [0, 0.9, 0]],
	[T.peso, [0, -3, 0]], [T.graos, [0, -9, 0]], [T.fecham + 2.4, [0, -19, 0]], [T.seculos, [0, -22, 0]], [T.la, [0, -34, 0]], [T.broca, [0, -34, 0]],
	[T.puxam, [0, -34, 0]], [T.amostra, [0, 2.6, 0]], [T.velho, [0, 2.6, 0]], [T.velho + 2, [0, 3.6, 0]], [T.fim, [0, 9, 0]],
];

const Voce: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	const bolha = suave(rampa(s, T.bolha, T.bolha + 0.8));
	const dura = suave(rampa(s, T.peso, T.graos));
	const floco = Math.max(1 - dura, suave(rampa(s, T.qual, T.fim - 0.3)));
	return (
		<group>
			{Array.from({length: 6}).map((_, i) => (
				<group key={i} rotation={[0, 0, (i * Math.PI) / 3 + (s < T.pousa ? q * 0.02 : 0)]}>
					<Caixa p={[0, 0.5 + 0.75 * floco, -0.15]} t={[0.18, 0.2 + 1.5 * floco, 0.18]} c="#ffffff" brilho={0.5} />
					{floco > 0.6 ? [-1, 1].map((l) => <Caixa key={l} p={[l * 0.22, 1.5, -0.15]} r={[0, 0, l * -0.8]} t={[0.12, 0.55, 0.12]} c="#ffffff" brilho={0.5} />) : null}
				</group>
			))}
			<Esf raio={0.92} c="#e8f7ff" brilho={0.2} />
			<Rosto p={[0, -0.02, 0.9]} e={0.85} humor={humor} q={q} />
			{bolha > 0.03 ? (
				<group position={[1.35, 0.7, 0.2]} scale={bolha}>
					<Esf raio={0.62 + Math.sin(q * 0.12) * 0.03} c="#ffffff" op={0.35} brilho={0.5} />
					<Esf p={[-0.18, 0.2, 0.5]} raio={0.12} c="#ffffff" brilho={1.3} />
					{[0, 1, 2, 3].map((i) => <Esf key={i} p={[Math.sin(q * 0.07 + i * 1.7) * 0.3, Math.cos(q * 0.09 + i * 2.3) * 0.3, 0]} raio={0.07} c={AMAR} brilho={1.2} />)}
				</group>
			) : null}
		</group>
	);
};

const CAMADAS = ['#e8f6ff', '#d3ecfb', '#b9def5', '#9fcfee', '#82bde4', '#66a8d8', '#5092c8', '#3d7bb4', '#2f669d', '#255384', '#1c426c', '#153357'];

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const enterro = suave(rampa(s, T.cima, T.peso)) * (1 - suave(rampa(s, T.peso, T.graos)));
	const sobe = suave(rampa(s, T.puxam, T.amostra));
	const broca = suave(rampa(s, T.broca, T.puxam));
	return (
		<group>
			{/* o paredão de gelo em corte */}
			{CAMADAS.map((c, i) => (
				<Caixa key={i} p={[2, -2 - i * 4, -6]} t={[60, 4.02, 9]} c={c} />
			))}
			{Array.from({length: 150}).map((_, i) => (
				<Esf key={i} raio={0.08 + rnd(i, 1) * 0.16} c="#ffffff" op={0.7} brilho={0.4} p={[-16 + rnd(i, 2) * 34, -1 - rnd(i, 3) * 45, -1.4]} />
			))}
			{Array.from({length: 30}).map((_, i) => (
				<Pedra key={i} p={[-24 + i * 1.8, -0.15, -3 - rnd(i, 4) * 5]} raio={0.5 + rnd(i, 5) * 1.3} c="#f4fbff" />
			))}
			{/* neve caindo */}
			{Array.from({length: 90}).map((_, i) => {
				const u = (rnd(i, 6) + s * (0.05 + rnd(i, 7) * 0.08)) % 1;
				return <Esf key={i} raio={0.09} c="#ffffff" brilho={0.8} p={[-18 + rnd(i, 8) * 38 + Math.sin(s + i) * 0.4, 24 - u * 24, -5 + rnd(i, 9) * 7]} />;
			})}
			{enterro > 0.02
				? Array.from({length: 26}).map((_, i) => <Pedra key={i} raio={(0.45 + rnd(i, 11) * 0.7) * enterro} c="#f4fbff" brilho={0.3} p={[-4 + rnd(i, 12) * 8, 1.9 + rnd(i, 13) * 2.4 + (1 - enterro) * 5, -1.2 + rnd(i, 14) * 0.6]} />)
				: null}
			{/* o ar passando entre os grãos */}
			{s > T.graos && s < T.bolha ? <Fluxo pts={[[-3, -3, 0], [1.4, -8, 0], [-1.4, -13, 0], [1.6, -19, 0]]} n={30} q={q} vel={0.006} raio={0.13} c={AMAR} espalha={1.6} /> : null}
			{/* a linha onde as passagens fecham */}
			{s > T.fecham && s < T.seculos + 2 ? <Caixa p={[0, -20.4, -1.3]} t={[18 * suave(rampa(s, T.fecham, T.fecham + 1.4)), 0.14, 0.1]} c={AMAR} brilho={1} /> : null}
			{/* o mundo lá em cima */}
			{s > T.la && s < T.puxam + 1.5 ? (
				<group>
					<Pessoa p={[-7, -0.1, -2]} e={1.7} roupa="#c8553a" />
					<Pessoa p={[-5, -0.1, -3]} e={1.4} roupa="#3f7fe0" />
					{Array.from({length: 6}).map((_, i) => {
						const h = (2 + rnd(i, 10) * 4) * suave(rampa(s, T.cidades + i * 0.12, T.cidades + 0.8 + i * 0.12));
						return (
							<group key={i} position={[2 + i * 1.7, h / 2, -4]}>
								<Caixa t={[1.3, h, 1.3]} c="#3a4a72" />
								{h > 1.5 ? [0, 1, 2].map((k) => <Caixa key={k} p={[0, h / 2 - 0.6 - k * 0.8, 0.68]} t={[0.8, 0.3, 0.05]} c={AMAR} brilho={1} />) : null}
							</group>
						);
					})}
					{s > T.cidades + 0.9 ? (
						<group position={[-8 + (s - T.cidades) * 4, 9, -3]}>
							<Caixa t={[3, 0.6, 0.6]} c="#ffffff" />
							<Caixa p={[0, 0, 0]} t={[0.8, 0.15, 3.2]} c="#e5484d" />
							<Caixa p={[-1.3, 0.55, 0]} t={[0.45, 0.9, 0.15]} c="#e5484d" />
						</group>
					) : null}
				</group>
			) : null}
			{/* a broca e o cilindro de gelo */}
			{s > T.broca && s < T.virada ? (
				<group position={[0, -34 + (1 - broca) * 36 + sobe * 36.6, 0]}>
					<Cil p={[0, 0, -0.3]} raio={2.1} alt={5} c={GELO} op={0.22} aberto />
					<Toro p={[0, -2.5, -0.3]} r={[Math.PI / 2, 0, 0]} raio={2.1} tubo={0.18} c="#8b96a8" />
					<Toro p={[0, 2.5, -0.3]} r={[Math.PI / 2, 0, 0]} raio={2.1} tubo={0.18} c="#8b96a8" />
					<Cil p={[0, 24, -0.6]} raio={0.16} alt={43} c="#8b96a8" lados={8} />
				</group>
			) : null}
			{/* o ar: máximo em 800 mil anos x hoje */}
			{s > T.virada ? (
				<group position={[2.8, 0, -1]}>
					<Caixa p={[0, (4.5 * suave(rampa(s, T.nunca, T.nunca + 1))) / 2, 0]} t={[1.5, 0.05 + 4.5 * suave(rampa(s, T.nunca, T.nunca + 1)), 1.2]} c="#58a8ff" brilho={0.4} />
					<Caixa p={[2.3, (6.4 * suave(rampa(s, T.hoje, T.hoje + 1.4))) / 2, 0]} t={[1.5, 0.05 + 6.4 * suave(rampa(s, T.hoje, T.hoje + 1.4)), 1.2]} c="#ff5a4a" brilho={0.5} />
					<Caixa p={[1.2, 4.5, 0.7]} t={[4.6, 0.09, 0.09]} c="#ffffff" brilho={1} />
				</group>
			) : null}
			{/* o gelo mais velho, no fundo */}
			{s > T.velho ? (
				<group position={[-5.5, 2.8, -0.5]}>
					<Cil r={[0, 0, 0.12]} raio={1} alt={5.6} c="#2f669d" brilho={0.35} />
					{[0, 1, 2, 3, 4].map((i) => <Toro key={i} p={[0, -2 + i, 0]} r={[Math.PI / 2, 0.12, 0]} raio={1.02} tubo={0.05} c="#e8f6ff" brilho={0.5} />)}
				</group>
			) : null}
			{s < 1.6 ? <Tubo pts={[[0, 9, -1], [0, -8, -1], [0, -26, -1]]} raio={0.16} c="#ffffff" op={0.5} brilho={1} /> : null}
		</group>
	);
};

const mundo: Mundo = {
	personagem: Voce,
	cenario: Cenario,
	ceu: (s) => (s > T.qual ? ['#0b1d4a', '#7fb2e8'] : ['#10285c', '#8fc4ee']),
	luz: (s) => {
		const fundo = Math.max(suave(rampa(s, 0.3, 1.1)) * (1 - suave(rampa(s, 1.6, 2.6))), suave(rampa(s, T.seculos, T.la)) * (1 - suave(rampa(s, T.puxam, T.amostra))));
		return 1 - 0.5 * fundo;
	},
	trajeto: TRAJ,
	humor: [[0, 'assustada'], [2.6, 'feliz'], [T.cima, 'assustada'], [T.peso, 'enjoada'], [T.graos, 'tonta'], [T.bolha, 'feliz'], [T.seculos, 'tonta'], [T.broca, 'assustada'], [T.amostra, 'aliviada'], [T.nunca, 'feliz'], [T.hoje, 'assustada'], [T.qual, 'feliz']],
	estica: [[0, 0.25], [1.5, 0], [T.peso, 0], [T.peso + 0.8, -0.3], [T.graos + 0.5, -0.1], [T.fecham + 1, 0]],
	camera: [
		[0, [1, 2, 13], [0, -0.4, 0], 52, 'g'],
		[2.9, [2, 1, 14], [0, -0.3, 0], 52, 'g'],
		[T.pousa + 1, [3, 3, 15], [0, 0.6, 0], 52, 'g'],
		[T.peso + 0.5, [1, 1, 12], [0, 0.4, 0], 50, 'g'],
		[T.graos + 1, [-2, 1, 16], [0, 0, 0], 52, 'g'],
		[T.bolha + 0.8, [1, 0.5, 10], [0.6, 0.3, 0], 48, 'g'],
		[T.seculos + 1.5, [2, 3, 20], [0, 1, 0], 56, 'g'],
		[T.la + 1.5, [2, -14, 52], [0, -15, 0], 56],
		[T.broca, [2, -15, 50], [0, -16, 0], 56],
		[T.puxam + 1, [1, 1, 18], [0, 0.8, 0], 52, 'g'],
		[T.amostra + 1, [-1, 1, 14], [0.4, 0.6, 0], 50, 'g'],
		[T.nunca + 0.5, [2, 3, 25], [2.2, 0.8, 0], 52, 'g'],
		[T.velho + 1.5, [0, 3, 31], [0, 0.6, 0], 54, 'g'],
		[T.fim, [1, 2, 13], [0, -0.4, 0], 52, 'g'],
	],
	pilulas: [
		{texto: 'VOCÊ', de: T.floco + 0.4, ate: T.cima, ponto: 'voce', cor: GELO},
		{texto: 'NEVE DURA (FIRN)', de: T.peso + 1.4, ate: T.graos, ponto: 'voce', cor: GELO},
		{texto: 'O AR AINDA PASSA', de: T.graos + 0.5, ate: T.fecham, ponto: 'voce', cor: AMAR},
		{texto: 'QUASE 100 m', de: T.fecham + 1, ate: T.bolha + 0.6, ponto: [-4, -20.4, 0], cor: AMAR},
		{texto: 'AR PRESO NA BOLHA', de: T.bolha + 1.2, ate: T.seculos, ponto: 'voce', cor: AMAR},
		{texto: 'VOCÊ, AQUI EMBAIXO', de: T.la + 1.6, ate: T.broca, ponto: 'voce', cor: GELO},
		{texto: 'CILINDRO DE GELO', de: T.puxam + 1.4, ate: T.virada, ponto: 'voce', cor: '#8b96a8'},
		{texto: 'MÁX. 300', de: T.nunca + 0.9, ate: T.velho, ponto: [2.8, 5.4, 0], cor: '#58a8ff'},
		{texto: 'HOJE +420', de: T.hoje + 1, ate: T.velho, ponto: [5.1, 7.6, 0], cor: '#ff5a4a'},
		{texto: '1,2 MILHÃO DE ANOS', de: T.velho + 1.4, ate: T.qual, ponto: [-5.5, 6.4, 0], cor: '#2f669d'},
	],
	titulos: [
		{texto: '800 MIL ANOS\nNO ESCURO', de: 0, ate: T.peso},
		{texto: 'O PESO', de: T.peso, ate: T.fecham},
		{texto: 'A BOLHA', de: T.fecham, ate: T.broca},
		{texto: 'A BROCA', de: T.broca, ate: T.virada},
		{texto: 'A VIRADA', de: T.virada, ate: T.qual},
	],
	cta: {de: T.qual + 0.1, pergunta: 'Que dia você guardaria\nnuma bolha?'},
};

export const pecaNeve = criarPeca(mundo);

// Micro-ondas Mondial MO-01-21 (21 L): "a esposa e a pipoca". Sem foto oficial: ilustração vetorial com o aviso na tela.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import type {Pecas} from '../../pecas/peca';
import {Balao, Cena2D, Chamada, Coracoes, Cozinha, Estrelas, Filme, Fumaca, Mesa, Onomato, Pessoa, Plano, Proibido, Sala, TRACO, Visual, Vitrine, tempoDe} from '../../pecas/venda2d/base';
import {poppins} from '../../motor/tema';
import transcricao from './transcricao.json';

const t = tempoDe(transcricao);
const EU: Visual = {pele: '#a86b45', cabelo: '#2a1b14', estilo: 'careca', roupa: '#e4572e', detalhe: '#ffe1b0', barba: true};
const ELA: Visual = {pele: '#7d4a2e', cabelo: '#1c1210', estilo: 'blackpower', roupa: '#1f9e9a', detalhe: '#ffe7a8', brinco: true};
const VIZ: Visual = {pele: '#f3c4a4', cabelo: '#d9d4cf', estilo: 'topete', roupa: '#6a7fa8', detalhe: '#fff', oculos: true};
const PALCO: [string, string] = ['#1d3f8f', '#3a7bd5'];

const Fundo: React.FC = () => <Cozinha parede="#f39a5b" azulejo="#ffe0b5" armario="#2f7f7a" noite />;
const Balcao: React.FC<{y?: number}> = ({y}) => <Mesa y={y} cor="#b4533f" borda="#ffdcae" />;
const Estar: React.FC = () => <Sala parede="#d9704f" sofa="#7c4a8c" />;

const Pipoca: React.FC<{x: number; y: number; e?: number}> = ({x, y, e = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${e})`} stroke={TRACO} strokeWidth={8}>
		{[[-90, -150], [-30, -185], [35, -165], [95, -148], [-55, -135], [20, -140], [70, -120]].map(([px, py], i) => <circle key={i} cx={px} cy={py} r={42} fill={i % 2 ? '#fff6cf' : '#ffe79a'} />)}
		<path d="M-135 -130 H135 L105 90 H-105z" fill="#fff" />
		{[-85, -15, 55].map((px) => <path key={px} d={`M${px} -126 h34 l-6 212 h-24z`} fill="#e32636" strokeWidth={0} />)}
		<path d="M-135 -130 H135 L105 90 H-105z" fill="none" />
	</g>
);
const Panela: React.FC<{x: number; y: number; e?: number}> = ({x, y, e = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${e})`} stroke={TRACO} strokeWidth={10}>
		<path d="M-170 -130 H170 V20 q0 50 -60 50 H-110 q-60 0 -60 -50z" fill="#8b93a3" />
		<path d="M-170 -80 h-70 M170 -80 h70" strokeWidth={40} strokeLinecap="round" />
		<ellipse cy={-135} rx={180} ry={36} fill="#aab2c0" />
	</g>
);

// Desenho do forno (não é foto): caixa preta, porta com visor e painel com teclas do manual.
const Forno: React.FC<{aceso?: boolean}> = ({aceso}) => {
	const q = useCurrentFrame();
	const tecla = (y: number, nome: string) => (
		<g key={nome}>
			<rect x={668} y={y} width={190} height={48} rx={12} fill="#3b3b44" stroke="#aaa" strokeWidth={4} />
			<text x={763} y={y + 34} textAnchor="middle" fontFamily={poppins} fontWeight={700} fontSize={28} fill="#fff">{nome}</text>
		</g>
	);
	return (
		<svg viewBox="0 0 900 544" width="100%" height="100%">
			<rect x={40} y={506} width={90} height={32} fill="#111" />
			<rect x={770} y={506} width={90} height={32} fill="#111" />
			<rect x={8} y={8} width={884} height={502} rx={34} fill="#1b1b21" stroke="#000" strokeWidth={12} />
			<rect x={34} y={38} width={600} height={442} rx={22} fill="#2c2c34" />
			<rect x={74} y={82} width={500} height={354} rx={20} fill={aceso ? '#ffcf5a' : '#4b5866'} stroke="#000" strokeWidth={8} />
			<ellipse cx={324} cy={390} rx={200} ry={30} fill="#dfe8ee" opacity={0.75} />
			{aceso && <g transform={`translate(324 ${360 - Math.abs(Math.sin(q / 3)) * 8}) scale(0.85)`}><Pipoca x={0} y={-40} /></g>}
			<path d="M96 110 L250 100 L110 290z" fill="#fff" opacity={0.18} />
			<rect x={592} y={70} width={28} height={380} rx={14} fill="#c9ced6" />
			<rect x={668} y={50} width={190} height={70} rx={10} fill="#0b2b2b" />
			<text x={763} y={98} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={42} fill="#5cffd0">12:00</text>
			{['Pipoca', 'Arroz', 'Bebidas', 'Feijão', 'Tira Odor', 'Iniciar'].map((n, i) => tecla(140 + i * 57, n))}
			<text x={340} y={470} textAnchor="middle" fontFamily={poppins} fontWeight={700} fontSize={30} fill="#d8d8de">MONDIAL</text>
		</svg>
	);
};
const RAZAO = 900 / 544;
const NaBancada: React.FC<{aceso?: boolean; x?: number; y?: number; w?: number}> = ({aceso, x = 440, y = 1120, w = 560}) => (
	<svg x={x} y={y} width={w} height={w / RAZAO} viewBox="0 0 900 544"><Forno aceso={aceso} /></svg>
);

const t0 = {motivo: t('O motivo'), predio: t('O prédio'), noite: t('Era noite'), deixa: t('deixa comigo'), botei: t('Botei a'), escolhe: t('Escolhe daqui'), esqueci: t('esqueci a'), fumaca: t('A fumaça'), vizinho: t('O vizinho'), ela: t('Ela abriu'), olhou: t('me olhou'), deHoje: t('de hoje'), virar: t('Aí eu'), micro: t('Micro-ondas Mondial'), tecla: t('Tem tecla'), watts: t('São mil'), odor: t('Tem função'), outra: t('Na outra'), apertei: t('apertei a'), segui: t('segui o'), provou: t('Ela provou'), agora: t('Agora sim'), voltou: t('A pipoca voltou'), quer: t('Quer ver'), confere: t('Confere a')};

const BALOES: Balao[] = [
	{de: t0.micro, texto: 'Mondial 21 litros', sub: 'MO-01-21'},
	{de: t0.tecla, texto: 'Tecla pipoca', sub: 'arroz, bebidas e feijão', alvo: [0.85, 0.3]},
	{de: t0.watts, texto: '1200 watts'},
	{de: t0.odor, texto: 'Tira odor', sub: '+ bloqueio do painel', alvo: [0.85, 0.72]},
];

const planos: Plano[] = [
	{de: 0, el: () => <Cena2D><Fundo /><Pessoa v={ELA} x={780} y={1180} cara="bravo" e="aponta" /><Pessoa v={EU} x={270} y={1190} cara="vergonha" suor /><Balcao /><Pipoca x={430} y={1360} /><Proibido x={430} y={1310} /></Cena2D>},
	{de: t0.motivo, zoom: [1.1, 1.22], foco: [50, 52], el: () => <Cena2D><Fundo /><Pessoa v={EU} x={540} y={1200} esc={1.45} cara="vergonha" e="cabeca" d="cabeca" suor /></Cena2D>},
	{de: t0.predio, el: () => <Cena2D><rect width={1080} height={1920} fill="#26325c" /><rect x={240} y={620} width={600} height={1400} fill="#c96a52" stroke={TRACO} strokeWidth={12} />{Array.from({length: 24}).map((_, i) => <rect key={i} x={300 + (i % 3) * 180} y={690 + Math.floor(i / 3) * 150} width={120} height={100} rx={10} fill={i % 5 === 0 ? '#8d8791' : '#ffe27a'} stroke={TRACO} strokeWidth={8} />)}<Fumaca x={360} y={1180} n={14} esc={1.3} /><Onomato x={760} y={590} t="OOOPA!" rot={10} /></Cena2D>},
	{de: t0.noite, el: () => <Cena2D><Estar /><Pessoa v={ELA} x={760} y={1150} cara="feliz" /><Pessoa v={EU} x={320} y={1140} cara="orgulho" d="cima" /><Balcao y={1560} /><Onomato x={540} y={640} t="NOITE DE FILME" tam={80} cor="#fff" rot={-4} /></Cena2D>},
	{de: t0.deixa, zoom: [1.08, 1.18], foco: [50, 55], el: () => <Cena2D><Estar /><Pessoa v={EU} x={540} y={1200} esc={1.35} cara="riso" d="cima" /></Cena2D>},
	{de: t0.botei, el: () => <Cena2D><Fundo /><Pessoa v={EU} x={320} y={1150} cara="feliz" d="oferece" /><Balcao /><Panela x={720} y={1380} /><g transform="translate(720 1470)">{[-80, 0, 80].map((x) => <path key={x} transform={`translate(${x} 0)`} d="M0 30 Q-40 0 0 -50 Q40 0 0 30z" fill="#ff9b1a" stroke={TRACO} strokeWidth={6} />)}</g></Cena2D>},
	{de: t0.escolhe, el: (s) => <Cena2D><Estar /><g stroke={TRACO} strokeWidth={10}><rect x={140} y={560} width={800} height={430} rx={20} fill="#10131c" />{[0, 1, 2].map((i) => <rect key={i} x={185 + i * 250} y={620} width={210} height={310} rx={12} fill={['#e4572e', '#1f9e9a', '#ffcf3a'][i]} stroke={Math.floor(s * 2.5) % 3 === i ? '#fff' : TRACO} strokeWidth={Math.floor(s * 2.5) % 3 === i ? 20 : 8} />)}</g><Pessoa v={EU} x={540} y={1330} cara="neutro" d="aponta" /><Balcao y={1640} /></Cena2D>},
	{de: t0.esqueci, zoom: [1, 1.15], foco: [50, 70], el: () => <Cena2D><Fundo /><Balcao y={1350} /><Panela x={540} y={1290} e={1.5} /><Fumaca x={540} y={1100} n={14} /><Onomato x={540} y={790} t="ESQUECI" tam={130} cor="#ff3b4e" /></Cena2D>},
	{de: t0.fumaca, el: () => <Cena2D><Estar /><Pessoa v={ELA} x={770} y={1180} cara="susto" e="cabeca" /><Pessoa v={EU} x={290} y={1180} cara="susto" suor /><Fumaca x={150} y={1500} n={14} esc={1.7} /><Fumaca x={930} y={1500} n={14} esc={1.7} /><Fumaca x={540} y={1600} n={12} esc={1.4} /></Cena2D>},
	{de: t0.vizinho, el: (s) => <Cena2D><rect width={1080} height={1920} fill="#8d6a9f" /><g stroke={TRACO} strokeWidth={12}><rect x={560} y={520} width={430} height={1500} fill="#8a5a3c" /><circle cx={620} cy={1180} r={28} fill="#ffcf3a" /></g><Pessoa v={VIZ} x={330} y={1100} cara="fala" d="aponta" />{s < 1.2 && <Onomato x={760} y={800} t="TOC TOC" rot={10} />}{s >= 1.2 && <Onomato x={540} y={720} t="É INCÊNDIO?" tam={100} cor="#ff3b4e" rot={-4} />}</Cena2D>},
	{de: t0.ela, el: () => <Cena2D><Fundo /><g stroke={TRACO} strokeWidth={10} fill="#bfe8ff"><path d="M90 500 l-80 40 v300 l80 -40z M420 500 l80 40 v300 l-80 -40z" /></g><Pessoa v={ELA} x={480} y={1150} cara="neutro" e="oferece" /><Balcao /><Fumaca x={350} y={900} n={8} esc={0.8} /></Cena2D>},
	{de: t0.olhou, zoom: [1.15, 1.3], foco: [50, 50], el: () => <Cena2D><Fundo /><Pessoa v={ELA} x={540} y={1200} esc={1.45} cara="bravo" e="cruzado" d="cruzado" /></Cena2D>},
	{de: t0.deHoje, el: () => <Cena2D><Estar /><Pessoa v={ELA} x={760} y={1120} cara="fala" e="aponta" /><Pessoa v={EU} x={270} y={1220} cara="vergonha" suor /><Balcao y={1560} /><g opacity={0.95}><ellipse cx={240} cy={700} rx={190} ry={140} fill="#fff" stroke={TRACO} strokeWidth={9} /><circle cx={300} cy={870} r={28} fill="#fff" stroke={TRACO} strokeWidth={8} /><Pipoca x={240} y={720} e={0.65} /></g></Cena2D>},
	{de: t0.virar, el: (s) => <Vitrine s={s} t={t0.virar + s} arte={<Forno />} razao={RAZAO} cores={PALCO} ilustrativa />},
	{de: t0.micro, zoom: [1, 1.03], el: (s, tt) => <Vitrine s={s + 1} t={tt} arte={<Forno />} razao={RAZAO} baloes={BALOES} cores={PALCO} ilustrativa />},
	{de: t0.outra, el: () => <Cena2D><Fundo /><Pessoa v={EU} x={270} y={1100} cara="feliz" d="oferece" /><Balcao /><NaBancada /></Cena2D>},
	{de: t0.apertei, zoom: [1.05, 1.15], foco: [70, 62], el: () => <Cena2D><Fundo /><Balcao y={1400} /><NaBancada aceso x={90} y={840} w={920} /><g stroke={TRACO} strokeWidth={9} fill="#a86b45"><path d="M1100 1500 L880 1140 q-20 -55 20 -55 q30 0 50 45 L1100 1280z" /></g></Cena2D>},
	{de: t0.segui, el: () => <Cena2D><Fundo /><Pessoa v={EU} x={270} y={1100} cara="neutro" d="aponta" /><Balcao /><NaBancada aceso /><Onomato x={300} y={640} t="DE OLHO!" tam={100} /></Cena2D>},
	{de: t0.provou, zoom: [1.08, 1.18], foco: [50, 55], el: (s) => <Cena2D><Estar /><Pessoa v={ELA} x={540} y={1190} esc={1.35} cara={s < 0.8 ? 'mastiga' : 'amor'} d="segura" /><Pipoca x={620} y={1540} /></Cena2D>},
	{de: t0.agora, el: () => <Cena2D><Estar /><Pessoa v={EU} x={290} y={1170} cara="riso" e="cima" /><Pessoa v={ELA} x={790} y={1180} cara="riso" d="cima" /><Balcao y={1500} /><Pipoca x={540} y={1430} e={1.3} /><Coracoes x={540} y={900} /></Cena2D>},
	{de: t0.voltou, el: () => <Cena2D><Estar /><Pessoa v={ELA} x={750} y={1170} cara="feliz" /><Pessoa v={EU} x={330} y={1170} cara="orgulho" /><Balcao y={1500} /><Pipoca x={540} y={1430} e={1.3} /><Estrelas n={14} /></Cena2D>},
	{de: t0.quer, el: (s, tt) => <><Vitrine s={s} t={tt} arte={<Forno />} razao={RAZAO} cores={['#a3262e', '#e0562f']} ilustrativa /><Chamada s={tt - t0.confere + 0.5} /></>},
];

const CHAVES: Record<string, 'v' | 'a'> = {proibiu: 'v', pipoca: 'a', predio: 'v', sabendo: 'v', comigo: 'a', panela: 'a', esqueci: 'v', fumaca: 'v', incendio: 'v', serio: 'v', imaginacao: 'v', virar: 'a', mondial: 'a', litros: 'a', feijao: 'a', watts: 'a', odor: 'a', bloqueio: 'a', embalagem: 'a', sorriu: 'a', sim: 'a', casa: 'a', sacolinha: 'a', voltagem: 'a'};

export const pecas: Pecas = {vendaMicroondas: () => <Filme planos={planos} tr={transcricao} chaves={CHAVES} />};

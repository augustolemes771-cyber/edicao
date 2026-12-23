// Liquidificador Electrolux EBL1000: "a sogra e a vitamina". Personagens e roteiro originais.
import React from 'react';
import type {Pecas} from '../../pecas/peca';
import {Balao, Cena2D, Chamada, Coracoes, Cozinha, Estrelas, Filme, Mesa, Onomato, Pessoa, Plano, Proibido, Sala, TRACO, Visual, Vitrine, tempoDe} from '../../pecas/venda2d/base';
import transcricao from './transcricao.json';

const t = tempoDe(transcricao);
const EU: Visual = {pele: '#c98a5e', cabelo: '#33201a', estilo: 'cacho', roupa: '#2f9e6e', detalhe: '#ffe1b0'};
const SOGRA: Visual = {pele: '#f0c29e', cabelo: '#b9b3bd', estilo: 'coque', roupa: '#8e5bb5', detalhe: '#f6d0ee', oculos: true, brinco: true};
const TIO: Visual = {pele: '#8d5a3c', cabelo: '#201512', estilo: 'careca', roupa: '#d9772b', detalhe: '#fff', barba: true};
const FOTO = 'projetos/venda-liquidificador/produto.png';
const PALCO: [string, string] = ['#7a2e8e', '#c14aa0'];

const Fundo: React.FC = () => <Cozinha parede="#ffb95e" azulejo="#ffdca6" armario="#c8553a" />;
const Toalha: React.FC<{y?: number}> = ({y}) => <Mesa y={y} cor="#e9573f" borda="#fff1d6" />;

const Banana: React.FC<{x: number; y: number; e?: number; r?: number}> = ({x, y, e = 1, r = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${r}) scale(${e})`} stroke={TRACO} strokeWidth={9} strokeLinejoin="round">
		<path d="M-90 -30 Q-40 70 80 40 L95 60 Q-40 140 -110 -20z" fill="#ffd83a" />
		<path d="M80 40 L95 60" strokeWidth={22} />
	</g>
);

const Velho: React.FC<{x: number; y: number; treme?: number; q?: number; e?: number}> = ({x, y, treme = 0, q = 0, e = 1}) => (
	<g transform={`translate(${x + Math.sin(q * 41) * treme} ${y - Math.abs(Math.sin(q * 23)) * treme * 2}) scale(${e}) rotate(${Math.sin(q * 31) * treme * 0.25})`} stroke={TRACO} strokeWidth={10} strokeLinejoin="round">
		<path d="M-120 -430 H120 L90 -140 H-90z" fill="#d8ecf2" />
		<path d="M-105 -300 H105 L90 -140 H-90z" fill="#f3d98b" />
		<rect x={-130} y={-480} width={260} height={52} rx={18} fill="#6d6259" />
		<path d="M-130 -140 H130 L150 70 H-150z" fill="#cdbfa3" />
		<circle cy={-30} r={38} fill="#8a7a66" />
		<path d="M-120 30 L-40 -90 M-105 -80 L-55 20" stroke="#9aa1a8" strokeWidth={30} />
	</g>
);

const Copo: React.FC<{x: number; y: number; e?: number; banana?: boolean}> = ({x, y, e = 1, banana}) => (
	<g transform={`translate(${x} ${y}) scale(${e})`}>
		<path d="M-70 -200 H70 L52 0 H-52z" fill="#dff4fb" stroke={TRACO} strokeWidth={10} />
		<path d="M-62 -130 H62 L52 -8 H-52z" fill="#f7dc8f" />
		{banana && <Banana x={0} y={-90} e={0.55} r={-35} />}
	</g>
);

const t0 = {motivo: t('E o motivo'), domingo: t('Era domingo'), velho: t('Peguei o'), ligou: t('Ele ligou'), copo: t('O copo'), servi: t('Servi todo'), gole: t('Ela deu'), mast: t('Mastigou Tinha'), banana: t('Tinha meia'), falou: t('Aí ela'), salada: t('é salada'), decidi: t('Naquele dia'), achei: t('Olha o'), liq: t('Liquidificador Electrolux'), vel: t('Cinco velocidades'), lam: t('Quatro lâminas'), jarra: t('Jarra de'), dom2: t('No domingo'), provou: t('Ela provou'), pediu: t('pediu mais'), agora: t('Agora sim'), genro: t('Voltei a'), quer: t('Quer ver'), confere: t('Confere a')};

const BALOES: Balao[] = [
	{de: t0.liq, texto: '1000 watts', sub: 'Electrolux EBL1000', alvo: [0.5, 0.8]},
	{de: t0.vel, texto: '5 velocidades', sub: '+ função pulsar', alvo: [0.54, 0.77]},
	{de: t0.lam, texto: '4 lâminas de inox', alvo: [0.5, 0.57]},
	{de: t0.jarra, texto: 'Jarra de 2,7 L', sub: 'livre de bisfenol A', alvo: [0.5, 0.3]},
];

const planos: Plano[] = [
	{de: 0, el: (s) => <Cena2D><Fundo /><Pessoa v={EU} x={270} y={1180} cara="vergonha" suor /><Pessoa v={SOGRA} x={780} y={1170} cara="bravo" e="aponta" /><Toalha /><Velho x={420} y={1440} e={0.75} /><Proibido x={420} y={1270} /></Cena2D>},
	{de: t0.motivo, zoom: [1.12, 1.22], foco: [50, 52], el: () => <Cena2D><Fundo /><Pessoa v={EU} x={540} y={1200} esc={1.45} cara="vergonha" e="cabeca" d="cabeca" suor /></Cena2D>},
	{de: t0.domingo, el: () => <Cena2D><Fundo /><Pessoa v={SOGRA} x={790} y={1180} cara="neutro" e="cruzado" d="cruzado" /><Pessoa v={EU} x={300} y={1170} cara="feliz" d="oferece" /><Toalha /><Banana x={600} y={1400} /><Banana x={680} y={1420} r={25} /><Onomato x={300} y={640} t="DOMINGO" tam={82} cor="#fff" /></Cena2D>},
	{de: t0.velho, el: (s) => <Cena2D><Fundo /><Pessoa v={EU} x={250} y={1150} cara="orgulho" d="oferece" /><Toalha /><Velho x={700} y={1430} e={1.25} /></Cena2D>},
	{de: t0.ligou, zoom: [1, 1.1], el: (s) => <Cena2D><Fundo /><Toalha /><Velho x={540} y={1430} e={1.45} treme={16} q={s * 30} /><Onomato x={320} y={700} t="VRUUUM!" tam={100} /><Onomato x={770} y={880} t="POF POF" rot={12} cor="#ff3b4e" tam={90} />{[0, 1].map((i) => <circle key={i} cx={840 + i * 90} cy={1320 - i * 60 - (s * 80) % 60} r={55 + i * 25} fill="#7d7480" opacity={0.7} />)}</Cena2D>},
	{de: t0.copo, el: (s) => <Cena2D><Fundo /><Pessoa v={EU} x={330} y={1130} cara="susto" d="oferece" e="cabeca" suor /><Toalha /><Velho x={700} y={1430 - Math.abs(Math.sin(s * 9)) * 190} e={1.1} treme={14} q={s * 30} /><path d="M520 1500 q180 -60 360 0" fill="none" stroke="#dff4fb" strokeWidth={24} /></Cena2D>},
	{de: t0.servi, el: () => <Cena2D><Fundo /><Pessoa v={EU} x={280} y={1170} cara="orgulho" d="oferece" /><Pessoa v={SOGRA} x={800} y={1180} cara="neutro" /><Toalha /><Copo x={560} y={1420} e={1.2} /><Estrelas n={8} y0={900} alt={400} /></Cena2D>},
	{de: t0.gole, zoom: [1.05, 1.15], el: () => <Cena2D><Fundo /><Pessoa v={SOGRA} x={540} y={1180} esc={1.3} cara="neutro" d="segura" /><Copo x={580} y={1510} e={1.2} /><Toalha y={1600} /></Cena2D>},
	{de: t0.mast - 0.6, zoom: [1.2, 1.35], foco: [50, 52], el: () => <Cena2D><Fundo /><Pessoa v={SOGRA} x={540} y={1210} esc={1.55} cara="mastiga" /><Onomato x={800} y={1500} t="NHAC" rot={10} /></Cena2D>},
	{de: t0.banana, el: (s) => <Cena2D><rect width={1080} height={1920} fill="#3b2440" /><Copo x={540} y={1550} e={4.6} /><Banana x={540} y={1150 + Math.sin(s * 5) * 25} e={3} r={-30} /><Onomato x={790} y={700} t="INTEIRA!" cor="#ff3b4e" rot={10} /></Cena2D>},
	{de: t0.falou, el: (s) => <Cena2D><Fundo /><Pessoa v={TIO} x={900} y={900} esc={0.7} cara="susto" /><Pessoa v={EU} x={200} y={1330} esc={0.85} cara="vergonha" suor /><Pessoa v={SOGRA} x={600} y={1120} cara="fala" d="cima" e="aponta" /><Toalha /><Copo x={860} y={1430} /></Cena2D>},
	{de: t0.salada, el: (s) => <Cena2D><Fundo /><Pessoa v={SOGRA} x={790} y={1150} cara="bravo" e="aponta" /><Pessoa v={EU} x={270} y={1200} cara="susto" /><Toalha /><g stroke={TRACO} strokeWidth={10}><path d="M250 1420 Q540 1720 830 1420z" fill="#dff4fb" /><circle cx={400} cy={1400} r={60} fill="#ff4d6d" /><circle cx={680} cy={1395} r={70} fill="#ff9b33" /><circle cx={590} cy={1430} r={50} fill="#8fd14f" /></g><Banana x={520} y={1385} e={1.1} /></Cena2D>},
	{de: t0.decidi, el: () => <Cena2D><Sala parede="#e8875a" sofa="#3c9d8f" /><Velho x={540} y={1400} e={1.3} /><g fill="none" stroke={TRACO} strokeWidth={14}><circle cx={485} cy={1020} r={48} /><circle cx={595} cy={1020} r={48} /><path d="M533 1020 h14" /><path d="M800 1450 V1100 q0 -70 -70 -50" stroke="#7a4a2a" strokeWidth={30} /></g><Onomato x={540} y={650} t="APOSENTADO" cor="#ff3b4e" rot={-8} tam={120} /><Mesa y={1500} cor="#8a5a3c" borda="#b5854f" /></Cena2D>},
	{de: t0.achei, el: (s) => <Vitrine s={s} t={t0.achei + s} foto={FOTO} razao={0.62} cores={PALCO} />},
	{de: t0.liq, zoom: [1, 1.03], el: (s, tt) => <Vitrine s={s + 1} t={tt} foto={FOTO} razao={0.62} baloes={BALOES} cores={PALCO} />},
	{de: t0.dom2, el: () => <Cena2D><Fundo /><Pessoa v={EU} x={300} y={1170} cara="feliz" d="oferece" /><Pessoa v={SOGRA} x={790} y={1180} cara="neutro" e="cruzado" d="cruzado" /><Toalha /><Copo x={560} y={1420} /></Cena2D>},
	{de: t0.provou, zoom: [1.08, 1.18], el: (s) => <Cena2D><Fundo /><Pessoa v={SOGRA} x={540} y={1180} esc={1.3} cara={s < 1 ? 'mastiga' : 'amor'} d="segura" /><Copo x={590} y={1500} e={1.2} /><Toalha y={1600} /></Cena2D>},
	{de: t0.pediu, el: () => <Cena2D><Fundo /><Pessoa v={EU} x={280} y={1170} cara="susto" /><Pessoa v={SOGRA} x={780} y={1160} cara="feliz" e="oferece" /><Toalha /><Copo x={470} y={1210} e={1.1} /><Onomato x={760} y={650} t="MAIS UM!" rot={8} /></Cena2D>},
	{de: t0.agora, el: () => <Cena2D><Fundo /><Pessoa v={EU} x={290} y={1170} cara="riso" e="cima" d="cima" /><Pessoa v={SOGRA} x={790} y={1180} cara="riso" d="cima" /><Toalha /><Copo x={450} y={1420} /><Copo x={650} y={1420} /><Coracoes x={540} y={900} /></Cena2D>},
	{de: t0.genro, el: () => <Cena2D><Fundo /><Pessoa v={EU} x={540} y={1180} esc={1.25} cara="orgulho" e="cruzado" d="cruzado" /><g transform="translate(540 735)" stroke={TRACO} strokeWidth={10}><path d="M-120 40 L-140 -90 L-60 -30 L0 -120 L60 -30 L140 -90 L120 40z" fill="#ffd829" /></g><Toalha y={1600} /><Estrelas n={12} /></Cena2D>},
	{de: t0.quer, el: (s, tt) => <><Vitrine s={s} t={tt} foto={FOTO} razao={0.62} alt={860} cores={['#a3262e', '#e0562f']} /><Chamada s={tt - t0.confere + 0.5} /></>},
];

const CHAVES: Record<string, 'v' | 'a'> = {proibiu: 'v', humilhante: 'v', domingo: 'a', velho: 'v', escapamento: 'v', pulava: 'v', orgulhoso: 'a', mastigou: 'v', banana: 'a', salada: 'v', aposenta: 'v', achei: 'a', electrolux: 'a', watts: 'a', velocidades: 'a', pulsar: 'a', inox: 'a', setecentos: 'a', bisfenol: 'a', copo: 'a', sim: 'a', genro: 'a', vitamina: 'a', sacolinha: 'a', voltagem: 'a'};

export const pecas: Pecas = {vendaLiquidificador: () => <Filme planos={planos} tr={transcricao} chaves={CHAVES} />};

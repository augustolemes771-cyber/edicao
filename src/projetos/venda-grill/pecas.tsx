// Grill Arno Compact Uno (GPTO): "a irmã e o misto quente". Personagens e roteiro originais.
import React from 'react';
import type {Pecas} from '../../pecas/peca';
import {Balao, Cena2D, Chamada, Coracoes, Cozinha, Estrelas, Filme, Fumaca, Mesa, Onomato, Pessoa, Plano, Proibido, TRACO, Visual, Vitrine, lim, tempoDe} from '../../pecas/venda2d/base';
import transcricao from './transcricao.json';

const t = tempoDe(transcricao);
const EU: Visual = {pele: '#f0b98d', cabelo: '#7a3b1e', estilo: 'topete', roupa: '#f2a93b', detalhe: '#fff4d6'};
const MANA: Visual = {pele: '#e2a075', cabelo: '#2a1a2e', estilo: 'rabo', roupa: '#4f7fd9', detalhe: '#cfe0ff', listras: true};
const FOTO = 'projetos/venda-grill/produto.png';
const ABERTO = 'projetos/venda-grill/aberto.png';
const PALCO: [string, string] = ['#12636b', '#1fa0a0'];

const Fundo: React.FC = () => <Cozinha parede="#b0586e" azulejo="#f7c9a8" armario="#7c4a8c" noite />;
const Bancada: React.FC<{y?: number}> = ({y}) => <Mesa y={y} cor="#9a5b3a" borda="#e8b57a" />;

const Pao: React.FC<{x: number; y: number; e?: number; queimado?: boolean; gelo?: boolean}> = ({x, y, e = 1, queimado, gelo}) => (
	<g transform={`translate(${x} ${y}) scale(${e})`} stroke={TRACO} strokeWidth={8} strokeLinejoin="round">
		<path d="M-130 20 h260 l-20 40 h-220z" fill={queimado ? '#241a17' : '#e0a458'} />
		<path d="M-140 0 h280 v24 h-280z" fill={gelo ? '#ffe58a' : '#ffc93a'} />
		<path d="M-130 0 q10 -70 130 -68 q120 -2 130 68z" fill={queimado ? '#33241f' : '#eab368'} />
	</g>
);
const Frigideira: React.FC<{x: number; y: number; e?: number}> = ({x, y, e = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${e})`} stroke={TRACO} strokeWidth={10}>
		<path d="M170 0 L370 -40" strokeWidth={52} strokeLinecap="round" />
		<path d="M-200 -20 Q-190 80 0 80 Q190 80 200 -20z" fill="#4a4a55" />
		<ellipse cy={-20} rx={200} ry={42} fill="#6a6a76" />
	</g>
);
const Colher: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y}) rotate(35)`} stroke={TRACO} strokeWidth={9} fill="#d9dde3">
		<rect x={-16} y={-230} width={32} height={210} rx={14} />
		<ellipse cy={10} rx={62} ry={44} />
	</g>
);

const t0 = {causa: t('Tudo por'), tarde: t('Era tarde'), apertei: t('Apertei o'), virei1: t('Virei uma'), virei2: t('Virei duas'), quando: t('Quando vi'), preto: t('O pão ficou'), gelado: t('e o queijo'), mana: t('Minha irmã apareceu'), como: t('como você'), sem: t('Eu não tive'), reforco: t('Então fui'), grill: t('Grill Arno'), placas: t('Placas antiaderentes'), tampa: t('A tampa'), alca: t('A alça'), trava: t('e tem trava'), luz: t('E a luzinha'), noite: t('Na noite'), sentou: t('Ela sentou'), faz: t('faz o meu'), agora: t('Agora sim'), voltei: t('Voltei pra'), quer: t('Quer ver'), confere: t('Confere a')};

const BALOES: Balao[] = [
	{de: t0.grill, texto: 'Grill Arno', sub: 'Compact Uno'},
	{de: t0.placas, texto: 'Placas antiaderentes', sub: 'formato de grelha', alvo: [0.55, 0.72]},
	{de: t0.tampa, texto: 'Tampa ajustável', sub: 'à altura do lanche', alvo: [0.3, 0.3]},
	{de: t0.alca, texto: 'Alça permanece fria', alvo: [0.5, 0.82]},
	{de: t0.trava, texto: 'Trava na lateral', alvo: [0.94, 0.6]},
	{de: t0.luz, texto: 'Luz vermelha', sub: 'ligado e quente', alvo: [0.5, 0.17]},
];

const planos: Plano[] = [
	{de: 0, el: () => <Cena2D><Fundo /><Pessoa v={MANA} x={790} y={1170} cara="bravo" e="aponta" /><Pessoa v={EU} x={270} y={1210} cara="susto" suor /><Bancada /><Frigideira x={420} y={1420} e={0.8} /><Proibido x={430} y={1330} /></Cena2D>},
	{de: t0.causa, zoom: [1, 1.14], foco: [50, 75], el: () => <Cena2D><rect width={1080} height={1920} fill="#5a2d4a" /><Pao x={540} y={1150} e={2.9} queimado /><Fumaca x={540} y={900} esc={0.8} /><Onomato x={540} y={1560} t="MISTO QUENTE" tam={100} rot={-5} /></Cena2D>},
	{de: t0.tarde, el: () => <Cena2D><Fundo /><Pessoa v={EU} x={540} y={1180} esc={1.2} cara="neutro" e="segura" d="segura" /><Bancada y={1580} /><Onomato x={780} y={800} t="RONC!" rot={12} /></Cena2D>},
	{de: t0.apertei, el: (s) => <Cena2D><Fundo /><Pessoa v={EU} x={330} y={1150} cara="orgulho" d="oferece" /><Bancada /><Frigideira x={620} y={1420} /><Pao x={620} y={1375 + Math.abs(Math.sin(s * 7)) * 22} /><Colher x={640} y={1270 + Math.abs(Math.sin(s * 7)) * 30} /></Cena2D>},
	{de: t0.virei1, el: (s) => <Cena2D><Fundo /><Pessoa v={EU} x={300} y={1150} cara="feliz" d="cima" /><Bancada /><Frigideira x={650} y={1420} /><g transform={`rotate(${lim(s / 0.8) * 360} 650 ${1340 - Math.sin(lim(s / 0.8) * Math.PI) * 420})`}><Pao x={650} y={1340 - Math.sin(lim(s / 0.8) * Math.PI) * 420} /></g><Onomato x={780} y={700} t="1!" tam={190} /></Cena2D>},
	{de: t0.virei2, el: (s) => <Cena2D><Fundo /><Pessoa v={EU} x={300} y={1150} cara="riso" d="cima" /><Bancada /><Frigideira x={650} y={1420} /><g transform={`rotate(${lim(s / 0.8) * -360} 650 ${1340 - Math.sin(lim(s / 0.8) * Math.PI) * 420})`}><Pao x={650} y={1340 - Math.sin(lim(s / 0.8) * Math.PI) * 420} queimado /></g><Onomato x={780} y={700} t="2!" tam={190} cor="#ff3b4e" rot={10} /></Cena2D>},
	{de: t0.quando, el: (s) => <Cena2D><Fundo /><Pessoa v={EU} x={540} y={1170} cara="susto" e="cabeca" d="cabeca" suor /><Bancada /><Fumaca x={180} y={1450} n={14} esc={1.5} /><Fumaca x={880} y={1450} n={14} esc={1.6} /><Fumaca x={540} y={1500} n={10} />{s > 0.9 && <Onomato x={540} y={640} t="SHOW!" tam={140} cor="#ff4fd8" />}</Cena2D>},
	{de: t0.preto, zoom: [1.05, 1.15], foco: [50, 70], el: () => <Cena2D><rect width={1080} height={1920} fill="#5a2d4a" /><Pao x={540} y={1150} e={2.9} queimado /><Fumaca x={540} y={900} esc={0.7} /><Onomato x={540} y={1500} t="PRETO POR FORA" tam={84} cor="#fff" rot={-4} /></Cena2D>},
	{de: t0.gelado, el: () => <Cena2D><rect width={1080} height={1920} fill="#2f5d8c" /><Pao x={540} y={1150} e={2.9} queimado gelo />{[[250, 900], [820, 940], [330, 1420], [760, 1400]].map(([x, y]) => <path key={x} transform={`translate(${x} ${y})`} d="M0 -60 V60 M-52 -30 L52 30 M-52 30 L52 -30" stroke="#dff6ff" strokeWidth={16} strokeLinecap="round" />)}<Onomato x={540} y={1560} t="GELADO" tam={130} cor="#9fe4ff" /></Cena2D>},
	{de: t0.mana, el: () => <Cena2D><Fundo /><Pessoa v={MANA} x={740} y={1160} esc={1.1} cara="neutro" e="cruzado" d="cruzado" /><Pessoa v={EU} x={230} y={1280} esc={0.85} cara="vergonha" suor /><Bancada /><Onomato x={880} y={720} t="?!" tam={180} rot={14} /></Cena2D>},
	{de: t0.como, zoom: [1.1, 1.22], foco: [50, 52], el: () => <Cena2D><Fundo /><Pessoa v={MANA} x={540} y={1200} esc={1.45} cara="fala" d="cima" e="cima" /></Cena2D>},
	{de: t0.sem, el: () => <Cena2D><Fundo /><Pessoa v={EU} x={540} y={1180} esc={1.3} cara="vergonha" suor /><Bancada y={1600} /><Onomato x={820} y={720} t="..." tam={200} cor="#fff" rot={0} /></Cena2D>},
	{de: t0.reforco, el: (s) => <Vitrine s={s} t={t0.reforco + s} foto={FOTO} razao={1.53} cores={PALCO} />},
	{de: t0.grill, zoom: [1, 1.03], el: (s, tt) => <Vitrine s={s} t={tt} foto={FOTO} razao={1.53} baloes={BALOES.slice(0, 1)} cores={PALCO} />},
	{de: t0.placas, zoom: [1, 1.03], el: (s, tt) => <Vitrine s={s} t={tt} foto={ABERTO} razao={1.0} baloes={BALOES.slice(1, 3)} cores={PALCO} />},
	{de: t0.alca, zoom: [1, 1.03], el: (s, tt) => <Vitrine s={s} t={tt} foto={FOTO} razao={1.53} baloes={BALOES.slice(3)} cores={PALCO} />},
	{de: t0.noite, el: () => <Cena2D><Fundo /><Pessoa v={EU} x={340} y={1150} cara="orgulho" d="oferece" /><Bancada /><Pao x={720} y={1420} /><Estrelas n={10} y0={900} alt={500} /></Cena2D>},
	{de: t0.sentou, el: (s) => <Cena2D><Fundo /><Pessoa v={EU} x={300} y={1160} cara="feliz" d="segura" /><Pessoa v={MANA} x={1200 - Math.min(1, s / 0.6) * 400} y={1180} cara={s < 1.2 ? 'neutro' : 'amor'} /><Bancada /><Pao x={400} y={1420} e={0.8} /></Cena2D>},
	{de: t0.faz, zoom: [1.08, 1.18], foco: [55, 55], el: () => <Cena2D><Fundo /><Pessoa v={MANA} x={540} y={1190} esc={1.35} cara="feliz" d="oferece" /><Bancada y={1600} /><Onomato x={800} y={660} t="O MEU!" rot={10} tam={100} /></Cena2D>},
	{de: t0.agora, el: () => <Cena2D><Fundo /><Pessoa v={EU} x={290} y={1170} cara="riso" e="cima" d="cima" /><Pessoa v={MANA} x={790} y={1180} cara="riso" e="cima" /><Bancada /><Pao x={350} y={1420} e={0.9} /><Pao x={740} y={1420} e={0.9} /><Coracoes x={540} y={900} /></Cena2D>},
	{de: t0.voltei, el: () => <Cena2D><Fundo /><Pessoa v={EU} x={540} y={1180} esc={1.25} cara="orgulho" e="cruzado" d="cruzado" /><Bancada y={1600} /><Estrelas n={14} /></Cena2D>},
	{de: t0.quer, el: (s, tt) => <><Vitrine s={s} t={tt} foto={FOTO} razao={1.53} cores={['#a3262e', '#e0562f']} /><Chamada s={tt - t0.confere + 0.5} /></>},
];

const CHAVES: Record<string, 'v' | 'a'> = {expulsou: 'v', misto: 'a', quente: 'a', fome: 'a', profissional: 'a', fumaca: 'v', preto: 'v', geladinho: 'v', queimar: 'v', frio: 'v', resposta: 'v', reforco: 'a', arno: 'a', antiaderentes: 'a', grelha: 'a', tampa: 'a', fria: 'a', trava: 'a', vermelha: 'v', quente_: 'a', tambem: 'a', sim: 'a', cozinha: 'a', sacolinha: 'a', voltagem: 'a'};

export const pecas: Pecas = {vendaGrill: () => <Filme planos={planos} tr={transcricao} chaves={CHAVES} />};

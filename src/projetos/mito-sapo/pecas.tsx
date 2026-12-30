// "O sapo na panela" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Folha, LivroAberto, Placa, Sala, Tique, Txt, mix, rnd, serie, L, eo} from '../../pecas/mito';

const Sapo: React.FC<{x: number; y: number; s?: number; t: number; rot?: number; olhos?: 'aberto' | 'x' | 'calmo'; salta?: boolean}> = ({x, y, s = 1, t, rot = 0, olhos = 'aberto', salta}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		{[-1, 1].map((l) => <path key={l} d={salta ? `M${l * 70} 50 L${l * 190} 110 L${l * 150} 210 l${l * 70} 24` : `M${l * 80} 40 Q${l * 200} 30 ${l * 170} 110 h${l * 60}`} stroke="#2f8f4a" strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
		<ellipse rx={130} ry={100} fill="#4fbf5a" />
		<ellipse cy={34} rx={84} ry={58} fill="#c9ee8a" />
		{[-1, 1].map((l) => <g key={l}><circle cx={l * 64} cy={-88} r={46} fill="#4fbf5a" />{olhos === 'x' ? <path d={`M${l * 64 - 20} -108 l40 40 m0 -40 l-40 40`} stroke={COR.tinta} strokeWidth={10} /> : olhos === 'calmo' ? <path d={`M${l * 64 - 22} -88 h44`} stroke={COR.tinta} strokeWidth={10} strokeLinecap="round" /> : <><circle cx={l * 64} cy={-90} r={27} fill="#fff" /><circle cx={l * 64 + Math.sin(t * 3) * 5} cy={-90} r={13} fill={COR.tinta} /></>}</g>)}
		<path d="M-60 -20 Q0 20 60 -20" stroke={COR.tinta} strokeWidth={9} fill="none" strokeLinecap="round" />
	</g>
);
// Panela no fogo. quente 0..1 = tamanho da chama e quantidade de bolhas.
const Panela: React.FC<{t: number; quente: number; x?: number; y?: number; s?: number; children?: React.ReactNode}> = ({t, quente, x = 540, y = 1080, s = 1, children}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		{[-150, -75, 0, 75, 150].map((fx, i) => { const h = 40 + quente * 90 + Math.sin(t * 14 + i * 2) * 18; return <path key={fx} d={`M${fx - 34} 240 Q${fx - 20} ${240 - h * 0.6} ${fx} ${240 - h} Q${fx + 24} ${240 - h * 0.55} ${fx + 34} 240Z`} fill={i % 2 ? COR.ouro : '#ff7a2a'} />; })}
		<rect x={-270} y={236} width={540} height={34} rx={14} fill={COR.tinta} />
		<ellipse cy={-120} rx={300} ry={70} fill="#8fd0ee" />
		{children}
		<path d="M-300 -120 Q0 -30 300 -120 L270 130 Q260 180 200 180 H-200 Q-260 180 -270 130Z" fill="#9aa6c4" />
		<path d="M-300 -120 Q0 -30 300 -120" stroke="#dbe4f6" strokeWidth={22} fill="none" />
		{[-1, 1].map((l) => <rect key={l} x={l > 0 ? 286 : -386} y={-86} width={100} height={46} rx={20} fill={COR.tinta} />)}
		{Array.from({length: Math.round(quente * 14)}, (_, i) => { const k = (t * 0.9 + rnd(i)) % 1; return <circle key={i} cx={-200 + rnd(i + 4) * 400} cy={-110 - k * 150} r={10 + rnd(i + 7) * 20} fill="#fff" opacity={0.7 * (1 - k)} />; })}
	</g>
);
const Term: React.FC<{v: number; x?: number}> = ({v, x = 860}) => (
	<g transform={`translate(${x} 800)`}><rect x={-30} y={-160} width={60} height={320} rx={30} fill={COR.creme} /><circle cy={180} r={56} fill={COR.creme} /><circle cy={180} r={36} fill={COR.vermelho} /><rect x={-13} y={140 - 270 * L(v)} width={26} height={270 * L(v) + 20} rx={12} fill={COR.vermelho} /></g>
);
const Pulo: React.FC<{t: number; ate?: number; quente?: number; vel?: number}> = ({t, quente = 0.5, vel = 0.75}) => {
	const k = (t * vel + 0.28) % 1;
	return <><Panela t={t} quente={quente} x={440} y={1070} s={0.85} /><Sapo x={mix(440, 800, k)} y={960 - Math.sin(k * Math.PI) * 280 + k * 240} s={0.75} t={t} rot={mix(-20, 30, k)} salta /></>;
};

export const pecas = serie('msap', [
	{ceu: 'vermelho', fase: '', raios: COR.ouro, titulo: [['O SAPO', -1, undefined, 160], ['PULA FORA', -1, COR.tinta, 190]], art: ({t}) => (<Camada><Pulo t={t} /></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['É O CONTRÁRIO', 0.05, undefined, 140], ['DO QUE CONTARAM', 'm0', COR.vermelho, 120]], art: ({t}) => (<Camada><g transform={`translate(540 950) rotate(${eo(t / 1.2) * 360})`}><path d="M-220 0 A220 220 0 0 1 180 -126" stroke={COR.ouro} strokeWidth={60} fill="none" strokeLinecap="round" /><path d="M220 0 A220 220 0 0 1 -180 126" stroke={COR.creme} strokeWidth={60} fill="none" strokeLinecap="round" /></g><Sapo x={540} y={970} t={t} s={0.8} /></Camada>)},
	{ceu: 'papel', fase: '', claro: true, titulo: [['A HISTÓRIA', 0.05, COR.tinta, 150], ['FAMOSA', 'm0', COR.vermelho, 170]], art: ({t}) => (<Camada><LivroAberto x={540} y={1080 + Math.sin(t * 2) * 10} s={0.95} /><Sapo x={540} y={800} s={0.7} t={t} /></Camada>)},
	{ceu: 'vermelho', fase: '', titulo: [['NA ÁGUA FERVENDO', 0.05, undefined, 115], ['ELE SALTA', 'm0', COR.tinta, 170]], art: ({t}) => (<Camada><Pulo t={t} quente={1} vel={0.9} /></Camada>)},
	{ceu: 'entardecer', fase: '', tremor: 'm0', titulo: [['NO FOGO BAIXO', 0.05, undefined, 135], ['MORRE COZIDO?', 'm0', COR.vermelho, 135]], art: ({t, m}) => (<Camada><Panela t={t} quente={L(t / 3) * 0.8}><Sapo x={0} y={-130} s={0.75} t={t} olhos={t < m(0) ? 'calmo' : 'x'} /></Panela><Term v={t / 3} /></Camada>)},
	{ceu: 'oficina', fase: '', titulo: [['VIROU LIÇÃO', 0.05, undefined, 155], ['DE TUDO', 'm0', COR.ouro2, 170]], art: ({t, mola, m}) => (<Camada>{[['EMPRESA', 540, 740, 0.1], ['NAMORO', 320, 960, m(0)], ['ANO-NOVO', 730, 1140, m(1)]].map(([r, x, y, e], i) => <Placa key={String(r)} x={Number(x)} y={Number(y) + Math.sin(t * 3 + i * 2) * 14} texto={String(r)} p={mola(Number(e))} />)}</Camada>)},
	{ceu: 'verde', fase: '', titulo: [['O QUE DIZEM', 0.05, undefined, 150], ['OS BIÓLOGOS', 'm0', COR.tinta, 160]], art: ({t}) => (<Camada><Boneco x={300} y={1360} s={0.85} t={t} roupa="casaco" cor="#f4f7ff" cor2="#3f5aa0" oculos expressao="sorriso" fala /><Sapo x={720} y={1150} t={t} s={0.85} /></Camada>)},
	{ceu: 'frio', fase: '', tremor: 'm0', titulo: [['UM PROFESSOR DE HARVARD:', 0.05, undefined, 80], ['ELE NÃO PULA', 'm0', COR.vermelho, 150]], art: ({t}) => (<Camada><Panela t={t} quente={1}><Sapo x={0} y={-130} s={0.75} t={t} /></Panela><Placa x={250} y={700} texto="FERVENDO" /></Camada>)},
	{ceu: 'noite', fase: '', tremor: 'm0', titulo: [['ELE MORRE', 'm0', COR.vermelho, 200]], art: ({t}) => (<Camada><Panela t={t} quente={1}><Sapo x={0} y={-130} s={0.75} t={t} olhos="x" /></Panela></Camada>)},
	{ceu: 'dia', fase: '', titulo: [['NA ÁGUA FRIA', 0.05, undefined, 145], ['ELE VAI EMBORA', 'm0', COR.tinta, 128]], art: ({t}) => (<Camada><Pulo t={t} quente={0} vel={0.6} /><Placa x={220} y={720} texto="FRIA" cor="#bfe6ff" /></Camada>)},
	{ceu: 'aurora', fase: '', etiqueta: {nome: 'VICTOR HUTCHISON', sub: 'ZOÓLOGO'}, art: ({t}) => (<Camada><Boneco x={400} y={1360} s={0.95} t={t} roupa="sueter" cor="#8a5636" corCabelo="#d8d8e8" cabelo="lado" oculos expressao="sorriso" /><Term v={0.4 + Math.sin(t * 1.5) * 0.3} x={800} /></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['A ÁGUA ESQUENTA,', 0.05, undefined, 115], ['ELE SE AGITA', 'm0', COR.vermelho, 155]], art: ({t}) => (<Camada><Panela t={t} quente={L(0.2 + t / 4)}><Sapo x={Math.sin(t * 9) * 70 * L(t / 2)} y={-140} s={0.75} t={t} rot={Math.sin(t * 9) * 12} /></Panela><Term v={0.2 + t / 4} /></Camada>)},
	{ceu: 'dia', fase: '', raios: COR.creme, titulo: [['E SALTA FORA', 0.05, undefined, 150], ['SE DER', 'm0', COR.verde, 180]], art: ({t}) => (<Camada><Pulo t={t} quente={0.7} /></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['DE ONDE VEIO', 0.05, undefined, 140], ['O MITO?', 'm0', COR.ouro2, 180]], art: ({t}) => (<Camada><g transform={`translate(${400 + Math.sin(t * 1.8) * 200} 940)`}><circle r={190} fill="#bfe6ff" opacity={0.3} stroke={COR.creme} strokeWidth={30} /><path d="M136 136 L280 280" stroke={COR.creme} strokeWidth={50} strokeLinecap="round" /></g><Sapo x={540} y={1100} t={t} s={0.7} /></Camada>)},
	{ceu: 'oficina', fase: '', titulo: [['EXPERIÊNCIAS', 0.05, undefined, 140], ['DE MAIS DE 100 ANOS', 'm0', COR.tinta, 100]], art: ({t}) => (<Camada><Sala parede="#6a3f34" padrao="tabua" />{[220, 540, 860].map((x, i) => <g key={x} transform={`translate(${x} ${1100 + Math.sin(t * 2 + i) * 8})`}><path d="M-40 -180 H40 V-90 L110 100 Q120 140 80 140 H-80 Q-120 140 -110 100 L-40 -90Z" fill="#cfe4f2" opacity={0.9} /><path d="M-80 30 H80 L106 100 Q114 132 78 132 H-78 Q-114 132 -106 100Z" fill={['#5fe0c0', '#ffb347', '#a05cc0'][i]} /></g>)}</Camada>)},
	{ceu: 'papel', fase: '', claro: true, numero: {valor: '1869', rotulo: 'UM ALEMÃO', sub: 'NOTOU UM DETALHE', y: 280, tam: 260}, art: ({t}) => (<Camada><Boneco x={540} y={1360} s={0.75} t={t} roupa="terno" cor="#4a3d68" barba="cheia" cabelo="lado" expressao="desconfiado" /></Camada>)},
	{ceu: 'vermelho', fase: '', tremor: 'm0', titulo: [['O QUE FICAVA PARADO', 0.05, undefined, 100], ['ESTAVA SEM CÉREBRO', 'm0', COR.tinta, 108]], art: ({t}) => (<Camada><Panela t={t} quente={0.6}><Sapo x={0} y={-130} s={0.75} t={t} olhos="calmo" /></Panela></Camada>)},
	{ceu: 'verde', fase: '', titulo: [['O SAPO INTEIRO', 0.05, undefined, 135], ['TENTAVA FUGIR', 'm0', COR.vermelho, 140]], art: ({t}) => (<Camada><Pulo t={t} quente={0.6} vel={1} /></Camada>)},
	{ceu: 'oficina', fase: '', numero: {valor: '1872', rotulo: 'OUTRO PESQUISADOR', sub: 'CALOR BEM LENTO', y: 280, tam: 260}, art: ({t}) => (<Camada><Panela t={t} quente={0.2} y={1100} s={0.8}><Sapo x={0} y={-130} s={0.75} t={t} olhos="calmo" /></Panela></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['ESSA VERSÃO', 0.05, undefined, 150], ['PEGOU', 'm0', COR.tinta, 200]], art: ({t, mola}) => (<Camada>{[[240, 800], [800, 760], [330, 1100], [750, 1090]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y + Math.sin(t * 3 + i) * 14}) scale(${mola(i * 0.18)})`}><Folha x={0} y={0} w={280} h={240} rot={i % 2 ? 6 : -6}><Txt x={0} y={20} tam={66}>SAPO</Txt></Folha></g>)}</Camada>)},
	{ceu: 'frio', fase: '', tremor: 'm0', titulo: [['ZOÓLOGOS DE HOJE', 0.05, undefined, 118]], carimbo: {texto: 'REJEITADO', em: 'm0', y: 640, s: 0.75}, art: ({t}) => (<Camada><Panela t={t} quente={0.3}><Sapo x={0} y={-130} s={0.75} t={t} /></Panela></Camada>)},
	{ceu: 'dia', fase: '', titulo: [['ELE PERCEBE', 0.05, undefined, 155], ['O PERIGO', 'm0', COR.vermelho, 180]], art: ({t}) => (<Camada><Pulo t={t} quente={0.8} /></Camada>)},
	{ceu: 'noite', fase: '', tremor: 'm0', titulo: [['QUEM FICA NA PANELA', 0.05, undefined, 100], ['SOMOS NÓS', 'm0', COR.vermelho, 170]], art: ({t}) => (<Camada><Panela t={t} quente={0.7}><g transform="translate(0 200) scale(0.62)"><Boneco x={0} y={0} s={1} t={t} roupa="camisa" cor={COR.azul} expressao="triste" sombra={false} /></g></Panela></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['O QUE VOCÊ AGUENTA', 0.05, undefined, 105], ['HÁ TEMPO DEMAIS?', 'm0', COR.tinta, 118]], art: ({t, mola}) => (<Camada><Boneco x={540} y={1360} s={0.8} t={t} roupa="sueter" cor={COR.verde} expressao="desconfiado" />{[['EMPREGO?', 250, 740], ['ROTINA?', 800, 790], ['RELAÇÃO?', 790, 1080]].map(([r, x, y], i) => <Placa key={String(r)} x={Number(x)} y={Number(y) + Math.sin(t * 3 + i) * 14} texto={String(r)} p={mola(0.3 + i * 0.3)} />)}</Camada>)},
	{ceu: 'vermelho', fase: '', cta: true, linha: 'ANTES DE VIRAR O ANO', raios: COR.ouro, art: ({t}) => (<Camada><Sapo x={540} y={1100 - Math.abs(Math.sin(t * 4)) * 70} s={0.8} t={t} salta /><Tique x={820} y={880} s={1} p={L(t - 1.4)} /></Camada>)},
]);

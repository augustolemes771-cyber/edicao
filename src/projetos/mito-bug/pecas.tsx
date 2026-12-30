// "O bug do milênio foi mentira?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Colina, Estrelas, Fogos, Folha, Placa, Predios, Tique, Txt, eo, mix, rnd, serie} from '../../pecas/mito';

const Usina: React.FC<{t: number; alarme?: boolean}> = ({t, alarme}) => (
	<g>
		{[250, 520].map((x, i) => <g key={x}><path d={`M${x - 130} 1320 C${x - 60} 1120 ${x - 60} 1020 ${x - 95} 860 H${x + 95} C${x + 60} 1020 ${x + 60} 1120 ${x + 130} 1320Z`} fill={i ? '#aab8da' : '#c9d3ea'} />{[0, 1, 2].map((j) => { const k = (t * 0.45 + j / 3 + i * 0.2) % 1; return <circle key={j} cx={x + k * 90} cy={840 - k * 210} r={40 + k * 60} fill="#fff" opacity={0.6 * (1 - k)} />; })}</g>)}
		<rect x={640} y={1090} width={300} height={230} rx={20} fill="#4a5aa8" />
		<circle cx={790} cy={1040} r={52} fill={alarme && Math.sin(t * 14) > 0 ? COR.vermelho : '#7a2a3a'} />
		{alarme && [0, 1, 2].map((j) => { const k = (t * 1.2 + j / 3) % 1; return <circle key={j} cx={790} cy={1040} r={60 + k * 190} fill="none" stroke={COR.vermelho} strokeWidth={14} opacity={1 - k} />; })}
		<Txt x={790} y={1230} tam={60} cor={COR.creme}>RADIAÇÃO</Txt>
	</g>
);
const Pc: React.FC<{x?: number; y?: number; s?: number; t: number; tela: string; cor?: string; fundo?: string}> = ({x = 540, y = 900, s = 1, t, tela, cor = '#7dffb0', fundo = '#0f2a24'}) => (
	<g transform={`translate(${x} ${y + Math.sin(t * 2.3) * 9}) scale(${s})`}>
		<rect x={-330} y={-250} width={660} height={460} rx={46} fill="#e8dcc0" />
		<rect x={-285} y={-205} width={570} height={360} rx={20} fill={fundo} />
		<Txt x={0} y={30} tam={tela.length > 6 ? 130 : 210} cor={cor}>{tela}</Txt>
		<rect x={-70} y={210} width={140} height={70} fill="#c9b994" />
		<rect x={-200} y={275} width={400} height={50} rx={22} fill="#e8dcc0" />
	</g>
);
const Aviao: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<path d="M-60 0 L-200 190 H-110 L90 10Z" fill="#b9c8e6" />
		<path d="M-330 -10 L-420 -170 H-350 L-250 -40Z" fill={COR.vermelho} />
		<path d="M-360 -46 H260 Q400 -30 400 10 Q390 56 260 56 H-300 Q-370 40 -360 -46Z" fill="#f4f7ff" />
		{Array.from({length: 8}, (_, i) => <circle key={i} cx={-220 + i * 58} cy={0} r={15} fill="#3c69a8" />)}
	</g>
);
const Sat: React.FC<{x: number; y: number; s?: number; t: number; off?: boolean}> = ({x, y, s = 1, t, off}) => (
	<g transform={`translate(${x} ${y + Math.sin(t * 2 + x) * 16}) rotate(${-14 + Math.sin(t + x) * 4}) scale(${s})`}>
		{[-1, 1].map((l) => <g key={l}><rect x={l > 0 ? 80 : -300} y={-60} width={220} height={120} fill="#3f6ac0" />{[1, 2, 3].map((i) => <rect key={i} x={(l > 0 ? 80 : -300) + i * 55} y={-60} width={6} height={120} fill="#9fc0ff" />)}</g>)}
		<rect x={-80} y={-90} width={160} height={180} rx={24} fill={COR.creme} />
		<circle r={34} cy={10} fill={off ? '#555' : '#5fe0c0'} />
		<path d="M0 -90 V-150" stroke={COR.creme} strokeWidth={10} /><circle cy={-156} r={16} fill={COR.vermelho} />
	</g>
);
const Moedas: React.FC<{t: number}> = ({t}) => (
	<g>{Array.from({length: 18}, (_, i) => { const k = (t * 0.55 + rnd(i)) % 1; return <g key={i} transform={`translate(${140 + rnd(i + 3) * 800} ${650 + k * 650})`} opacity={1 - k * k}><ellipse rx={46 * Math.abs(Math.cos(t * 4 + i)) + 8} ry={46} fill={COR.ouro} /><Txt x={0} y={22} tam={56} cor={COR.ouro2}>$</Txt></g>; })}</g>
);
const Gente: React.FC<{t: number; n: number; mola: (e: number) => number}> = ({t, n, mola}) => (
	<g>{Array.from({length: n}, (_, i) => <g key={i} transform={`translate(${155 + (i % 14) * 59} ${760 + Math.floor(i / 14) * 46 + Math.sin(t * 3 + i) * 3}) scale(${mola(rnd(i) * 0.6)})`}><circle r={13} cy={-14} fill={COR.tinta} /><rect x={-15} y={-2} width={30} height={24} rx={11} fill={COR.vermelho} /></g>)}</g>
);

export const pecas = serie('mbug', [
	{ceu: 'noite', fase: '', titulo: [['VIROU O ANO 2000', -1, undefined, 112], ['E O ALARME FALHOU', -1, COR.vermelho, 108]], art: ({t}) => (<Camada><Estrelas t={t} /><Fogos t={t} n={4} /><Usina t={t} alarme /></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['BUG DO MILÊNIO', 0.05, undefined, 140], ['FOI MENTIRA?', 'm0', COR.tinta, 160]], art: ({t}) => (<Camada><Pc t={t} tela="BUG?" cor={COR.ouro} /><Boneco x={840} y={1360} s={0.62} t={t} roupa="sueter" cor={COR.verde} expressao="desconfiado" /></Camada>)},
	{ceu: 'papel', fase: '', claro: true, titulo: [['A VERSÃO', 0.05, COR.tinta, 150], ['QUE CONTAM', 'm0', COR.vermelho, 150]], art: ({t}) => (<Camada><Folha x={540} y={960} w={620} h={620} rot={Math.sin(t * 2) * 3} linhas={6}><Txt x={0} y={-190} tam={110}>ANO 2000</Txt><Txt x={0} y={10} tam={150} cor={COR.vermelho}>O FIM?</Txt></Folha></Camada>)},
	{ceu: 'vermelho', fase: '', titulo: [['AVIÕES CAINDO', 0.05, undefined, 140], ['DINHEIRO SUMINDO', 'm0', COR.tinta, 110]], art: ({t}) => (<Camada><Aviao x={mix(380, 640, t / 4)} y={mix(720, 900, t / 4)} rot={24} s={0.85} /><Moedas t={t} /></Camada>)},
	{ceu: 'aurora', fase: '', titulo: [['MEIA-NOITE...', 0.05, undefined, 145], ['TUDO DE PÉ', 'm0', COR.verde, 165]], art: ({t}) => (<Camada><Fogos t={t} n={6} /><Predios y={1330} cor="#1c2a55" t={t} /><Txt x={540} y={900} tam={190} cor={COR.creme}>00:00</Txt></Camada>)},
	{ceu: 'frio', fase: '', tremor: 'm0', titulo: [['CONCLUSÃO:', 0.05, undefined, 150]], carimbo: {texto: 'ALARME FALSO', em: 'm0', y: 850, s: 0.72}, art: ({t}) => (<Camada><Boneco x={540} y={1360} s={0.75} t={t} roupa="terno" cor="#2c3f78" expressao="convencido" /></Camada>)},
	{ceu: 'oficina', fase: '', titulo: [['SÓ QUE O PROBLEMA', 0.05, undefined, 108], ['ERA REAL', 'm0', COR.vermelho, 190]], art: ({t}) => (<Camada><Pc t={t} tela="ERRO" cor="#ff6a6a" fundo="#2a0f16" /></Camada>)},
	{ceu: 'verde', fase: '', titulo: [['PARA POUPAR MEMÓRIA', 0.05, undefined, 100], ['ANO COM 2 NÚMEROS', 'm0', COR.tinta, 108]], art: ({t, mola}) => (<Camada><Txt x={540} y={820} tam={170} cor={COR.creme}>1999</Txt><g transform={`translate(540 1030) scale(${mola(0.6)})`}><rect x={-260} y={-110} width={520} height={220} rx={36} fill={COR.creme} /><Txt x={0} y={70} tam={200}>99</Txt></g><path d={`M250 ${740 + Math.sin(t * 4) * 8} l180 130`} stroke={COR.vermelho} strokeWidth={22} strokeLinecap="round" /></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['DEPOIS DO 99', 0.05, undefined, 145], ['VEM O 00', 'm0', COR.vermelho, 180]], art: ({t, m}) => (<Camada><Estrelas t={t} /><Pc t={t} tela={t < m(0) ? '99' : '00'} cor={COR.ouro} /></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['E A MÁQUINA', 0.05, undefined, 145], ['VOLTAVA A 1900?', 'm0', COR.tinta, 125]], art: ({t, m}) => (<Camada><Pc t={t} tela={String(Math.round(mix(2000, 1900, eo((t - 0.3) / Math.max(0.6, m(0))))))} /><Placa x={540} y={1190} texto="PODIA CONFUNDIR" /></Camada>)},
	{ceu: 'verde', fase: '', raios: COR.ouro, numero: {valor: '300', rotulo: 'ESTIMATIVA', sub: 'BILHÕES DE DÓLARES', y: 280, tam: 310}, art: ({t}) => (<Camada><Moedas t={t} /></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['MESMO ASSIM,', 0.05, undefined, 145], ['FALHAS ESCAPARAM', 'm0', COR.vermelho, 115]], art: ({t}) => (<Camada>{[[300, 800, 0], [760, 900, 1], [460, 1100, 2]].map(([x, y, i]) => <Pc key={i} x={x} y={y} s={0.42} t={t + i} tela="!" cor="#ff6a6a" fundo="#2a0f16" />)}</Camada>)},
	{ceu: 'noite', fase: '', titulo: [['NO JAPÃO:', 0.05, undefined, 155], ['MONITOR PAROU', 'm0', COR.vermelho, 135]], art: ({t, mola, m}) => (<Camada><Usina t={t} alarme={t < m(1)} /><Placa x={540} y={720} texto="SEM RISCO AO PÚBLICO" w={780} cor={COR.verde} tinta="#fff" p={mola(m(1))} /></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['NOS EUA:', 0.05, undefined, 155], ['SATÉLITES ESPIÕES', 'm0', COR.tinta, 112]], art: ({t, m}) => (<Camada><Estrelas t={t} ate={1300} /><Sat x={420} y={760} t={t} off={t > m(0)} /><Sat x={700} y={1110} s={0.65} t={t} off={t > m(0)} /><Txt x={330} y={1190} tam={64} cor={COR.creme}>SEM DADOS</Txt></Camada>)},
	{ceu: 'vermelho', fase: '', tremor: 'm0', titulo: [['NA INGLATERRA', 0.05, undefined, 135], ['VEIO A PIOR', 'm0', COR.tinta, 165]], art: ({t}) => (<Camada><Colina y={1280} cor="#7a2432" semente={4} /><g transform={`translate(540 ${980 + Math.sin(t * 2) * 8})`}><rect x={-230} y={-240} width={460} height={540} rx={30} fill={COR.creme} /><rect x={-40} y={-190} width={80} height={220} fill={COR.vermelho} /><rect x={-110} y={-120} width={220} height={80} fill={COR.vermelho} />{[-150, 30].map((x) => <rect key={x} x={x} y={90} width={120} height={110} rx={12} fill="#3c69a8" />)}</g></Camada>)},
	{ceu: 'frio', fase: '', titulo: [['ERROU A IDADE', 0.05, undefined, 135], ['DE GRÁVIDAS', 'm0', COR.vermelho, 155]], art: ({t}) => (<Camada><Pc y={880} t={t} tela="IDADE ?" cor="#ff6a6a" fundo="#2a0f16" /><Placa x={540} y={1190} texto="EXAME DE SÍNDROME DE DOWN" w={840} /></Camada>)},
	{ceu: 'dia', fase: '', tremor: 'm0', numero: {valor: '154', rotulo: 'RESULTADO ERRADO', sub: 'MULHERES', y: 270, tam: 250}, art: ({t, mola}) => (<Camada><Gente t={t} n={154} mola={mola} /></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['ENTÃO FOI', 0.05, undefined, 160], ['EXAGERO?', 'm0', COR.vermelho, 190]], art: ({t}) => (<Camada><Boneco x={540} y={1360} s={0.95} t={t} roupa="sueter" cor={COR.ouro2} expressao="desconfiado" />{[0, 1, 2].map((i) => <Txt key={i} x={200 + i * 340} y={760 + Math.sin(t * 3 + i * 2) * 36} tam={150} cor={COR.ouro}>?</Txt>)}</Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['TEVE PÂNICO', 0.05, undefined, 150], ['E GASTO DISCUTIDO', 'm0', COR.tinta, 108]], art: ({t}) => (<Camada><Moedas t={t} /><Boneco x={540} y={1360} s={0.8} t={t} roupa="casaco" cor="#3f5aa0" expressao="surpreso" bracoE={[120, 40]} bracoD={[120, 40]} /></Camada>)},
	{ceu: 'vermelho', fase: '', tremor: 'm0', raios: COR.creme, titulo: [['MAS MENTIRA', 0.05, undefined, 150]], carimbo: {texto: 'NÃO FOI', verde: true, em: 'm0', y: 850, s: 1}, art: ({t}) => (<Camada><Pc t={t} y={1090} s={0.45} tela="2000" /></Camada>)},
	{ceu: 'aurora', fase: '', titulo: [['QUANDO SE PREVINE', 0.05, undefined, 108], ['PARECE QUE ERA NADA', 'm0', COR.ouro2, 100]], art: ({t, mola}) => (<Camada><g transform={`translate(540 940) scale(${1 + Math.sin(t * 4) * 0.05})`}><path d="M0 -270 L230 -180 C230 60 130 210 0 280 C-130 210 -230 60 -230 -180Z" fill={COR.creme} /></g><Tique x={540} y={940} s={3.4} p={mola(0.4)} /></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['VOCÊ LEMBRA', 0.05, undefined, 150], ['OU NEM TINHA NASCIDO?', 'm0', COR.vermelho, 90]], art: ({t}) => (<Camada><Fogos t={t} n={5} /><Txt x={540} y={820} tam={210} cor={COR.ouro}>2000</Txt><Boneco x={310} y={1360} s={0.65} t={t} roupa="sueter" cor={COR.azul} expressao="alegre" /><Boneco x={770} y={1360} s={0.55} t={t} fase={2} crianca roupa="camisa" cor={COR.verde} expressao="surpreso" /></Camada>)},
	{ceu: 'vermelho', fase: '', cta: true, linha: 'TEM MAIS PELA METADE', raios: COR.ouro, art: ({t}) => (<Camada><Pc t={t} y={1080} s={0.45} tela="2027" /></Camada>)},
]);

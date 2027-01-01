// "Só 8% cumprem a resolução?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Folha, Mesa, Placa, Sala, Tique, Txt, rnd, serie} from '../../pecas/mito';

const CORES = [COR.azul, COR.verde2, COR.ouro2, COR.vermelho, '#7a4bb0'];
// 10 pessoinhas em duas filas; as `n` primeiras ficam acesas.
const Dez: React.FC<{t: number; n: number; y?: number}> = ({t, n, y = 860}) => (
	<g>{Array.from({length: 10}, (_, i) => {
		const x = 170 + (i % 5) * 185;
		const yy = y + Math.floor(i / 5) * 300 + Math.sin(t * 5 + i) * 10;
		const on = i < n;
		return <g key={i} opacity={on ? 1 : 0.35}><Boneco x={x} y={yy} s={0.4} t={t + i * 0.3} roupa="sueter" cor={on ? CORES[i % 5] : '#6d6a80'} expressao={on ? 'alegre' : 'triste'} sombra={false} /></g>;
	})}</g>
);
const Calendario: React.FC<{x?: number; y?: number; s?: number; mes: string; t: number}> = ({x = 540, y = 900, s = 1, mes, t}) => (
	<g transform={`translate(${x} ${y + Math.sin(t * 2.5) * 8}) scale(${s})`}>
		<rect x={-220} y={-220} width={440} height={440} rx={28} fill={COR.creme} />
		<path d="M-220 -192 q0 -28 28 -28 h384 q28 0 28 28 v92 h-440Z" fill={COR.vermelho} />
		<Txt x={0} y={-130} tam={80} cor="#fff">{mes}</Txt>
		{Array.from({length: 20}, (_, i) => <rect key={i} x={-180 + (i % 5) * 78} y={-60 + Math.floor(i / 5) * 62} width={50} height={40} rx={8} fill={i <= (t * 9) % 22 ? COR.verde : '#e0cda0'} />)}
		{[-120, 120].map((px) => <rect key={px} x={px - 14} y={-250} width={28} height={70} rx={14} fill={COR.tinta} />)}
	</g>
);
const Lupa: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<circle r={140} fill="#bfe6ff" opacity={0.5} stroke={COR.tinta} strokeWidth={26} />
		<path d="M100 100 L240 240" stroke={COR.tinta} strokeWidth={48} strokeLinecap="round" />
	</g>
);
const Barra: React.FC<{x: number; h: number; p: number; cor: string; rot: string; val: string}> = ({x, h, p, cor, rot, val}) => (
	<g>
		<rect x={x - 130} y={1180 - h * p} width={260} height={h * p} rx={22} fill={cor} />
		{p > 0.5 && <Txt x={x} y={1180 - h * p - 30} tam={110} cor={COR.creme}>{val}</Txt>}
		<Placa x={x} y={1220} texto={rot} w={340} />
	</g>
);

export const pecas = serie('mreso', [
	{ceu: 'aurora', fase: '', titulo: [['MAIS DA METADE', -1, undefined, 135], ['AINDA CUMPRE', -1, COR.verde2, 140]], raios: COR.ouro, art: ({t}) => (<Camada><Dez t={t + 3} n={Math.min(6, Math.floor(t * 5) + 2)} y={900} /></Camada>)},
	{ceu: 'frio', fase: '', titulo: [['ESTUDO NOVO', 0.05, undefined, 160], ['UM ANO DEPOIS', 'm0', COR.tinta, 125]], art: ({t, mola}) => (<Camada><Folha x={540} y={920} w={520} h={560} linhas={8} rot={-4 + Math.sin(t * 2) * 2} /><Tique x={740} y={1120} s={1.7} p={mola(0.5)} /></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['VOCÊ OUVIU', 0.05, undefined, 160], ['O CONTRÁRIO', 'm0', COR.vermelho, 165]], art: ({t}) => (<Camada><Boneco x={540} y={1340} s={1.1} t={t} roupa="casaco" cor={COR.azul} expressao="desconfiado" />{[0, 1, 2].map((i) => <Txt key={i} x={230 + i * 310} y={720 + Math.sin(t * 4 + i * 2) * 40} tam={150} cor={COR.ouro}>?</Txt>)}</Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['"QUASE NINGUÉM', 0.05, undefined, 130], ['CUMPRE"', 'm0', COR.vermelho, 190]], art: ({t}) => (<Camada><Dez t={t} n={Math.max(1, 6 - Math.floor(t * 6))} /></Camada>)},
	{ceu: 'vermelho', fase: '', tremor: 'm0', titulo: [['"SÓ', 0.05, undefined, 150]], carimbo: {texto: '8%?', em: 'm0', y: 920, s: 1.4}, art: ({t}) => (<Camada><Calendario mes="JAN" t={t} s={1.1} /></Camada>)},
	{ceu: 'teatro', fase: '', titulo: [['REPETIDO TODO', 0.05, undefined, 140], ['JANEIRO', 'm0', COR.tinta, 180]], art: ({t, mola}) => (<Camada>{[[250, 760, -8], [790, 820, 7], [330, 1100, 5], [760, 1130, -6], [540, 930, 0]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y + Math.sin(t * 3 + i) * 14}) rotate(${r}) scale(${mola(i * 0.25)})`}><rect x={-180} y={-100} width={360} height={200} rx={24} fill={COR.creme} /><Txt x={0} y={36} tam={120} cor={COR.vermelho}>8%</Txt></g>)}</Camada>)},
	{ceu: 'frio', fase: '', titulo: [['MAS CADÊ', 0.05, undefined, 160], ['A PESQUISA?', 'm0', COR.ouro2, 155]], art: ({t}) => (<Camada><Folha x={540} y={930} w={440} h={520} linhas={2} /><Txt x={540} y={1060} tam={220} cor={COR.vermelho}>?</Txt><Lupa x={460 + Math.sin(t * 2.2) * 170} y={880 + Math.cos(t * 2.2) * 100} /></Camada>)},
	{ceu: 'dia', fase: '', titulo: [['CIENTISTAS', 0.05, undefined, 165], ['DA SUÉCIA', 'm0', COR.azul, 160]], art: ({t, mola}) => (<Camada><g transform={`translate(540 780) scale(${mola(0.4)}) rotate(${Math.sin(t * 3) * 3})`}><rect x={-200} y={-110} width={400} height={240} rx={16} fill="#1f62ab" /><rect x={-80} y={-110} width={60} height={240} fill={COR.ouro} /><rect x={-200} y={-15} width={400} height={56} fill={COR.ouro} /></g><Boneco x={320} y={1330} s={0.75} t={t} roupa="casaco" cor="#f4f7ff" cor2="#3f5aa0" oculos expressao="sorriso" /><Boneco x={760} y={1330} s={0.75} t={t + 1} roupa="casaco" cor="#f4f7ff" cor2="#7a4428" cabelo="coque" expressao="sorriso" /></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['TODO MÊS,', 0.05, undefined, 160], ['UM ANO INTEIRO', 'm0', COR.tinta, 125]], art: ({t}) => (<Camada><Calendario mes={['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'][Math.floor(t * 5) % 12]} t={t} s={1.2} y={950} /></Camada>)},
	{ceu: 'verde', fase: '', titulo: [['JANEIRO:', 0.05, undefined, 150], ['8 EM CADA 10', 'm0', COR.tinta, 140]], art: ({t, m}) => (<Camada><Dez t={t} n={t < m(0) ? 10 : 8} /></Camada>)},
	{ceu: 'dia', fase: '', titulo: [['ABRIL:', 0.05, undefined, 150], ['QUASE 7', 'm0', COR.tinta, 180]], art: ({t, m}) => (<Camada><Dez t={t} n={t < m(0) ? 8 : 7} /></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['DEZEMBRO:', 0.05, undefined, 150], ['PERTO DE 6', 'm0', COR.verde2, 160]], raios: COR.ouro, art: ({t, m}) => (<Camada><Dez t={t} n={t < m(0) ? 7 : 6} /></Camada>)},
	{ceu: 'frio', fase: '', titulo: [['TUDO OU', 0.05, undefined, 160], ['EM PARTE', 'm0', COR.ouro2, 170]], art: ({t, mola}) => (<Camada><g transform="translate(540 960)"><circle r={250} fill={COR.creme} /><path d={`M0 0 L0 -250 A250 250 0 ${t > 1 ? 1 : 0} 1 ${Math.sin(Math.min(1, t) * 3.7) * 250} ${-Math.cos(Math.min(1, t) * 3.7) * 250}Z`} fill={COR.verde} /></g><Tique x={800} y={740} s={1.3} p={mola(0.4)} /></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['QUEM AVALIOU', 0.05, undefined, 140], ['FOI A PESSOA', 'm0', COR.tinta, 140]], art: ({t}) => (<Camada><Boneco x={360} y={1340} s={0.95} t={t} roupa="sueter" cor={COR.ouro2} expressao="convencido" /><Folha x={750} y={900} w={300} h={400} linhas={5} rot={5} /><Tique x={750} y={1000 + Math.sin(t * 5) * 12} p={1} /></Camada>)},
	{ceu: 'frio', fase: '', titulo: [['OUTRO TESTE', 0.05, undefined, 150], ['+1.000 PESSOAS', 'm0', COR.vermelho, 130]], art: ({t}) => (<Camada>{Array.from({length: 88}, (_, i) => <g key={i} transform={`translate(${130 + (i % 11) * 82} ${700 + Math.floor(i / 11) * 75 + Math.sin(t * 4 + i) * 6})`} opacity={i < t * 70 ? 1 : 0}><circle cy={-22} r={16} fill={CORES[i % 5]} /><path d="M-24 30 q0 -40 24 -40 q24 0 24 40Z" fill={CORES[i % 5]} /></g>)}</Camada>)},
	{ceu: 'aurora', fase: '', titulo: [['COMEÇAR VENCE', 0.05, undefined, 140], ['PARAR', 'm0', COR.tinta, 180]], art: ({mola, m}) => (<Camada><Barra x={310} h={440} p={mola(0.2)} cor={COR.verde} rot="COMEÇAR" val="59%" /><Barra x={770} h={340} p={mola(m(0))} cor={COR.vermelho} rot="PARAR" val="47%" /></Camada>)},
	{ceu: 'dia', fase: '', titulo: [['TROQUE O DOCE', 0.05, undefined, 140], ['POR FRUTA', 'm0', COR.verde2, 165]], art: ({t, mola, m}) => (<Camada><Sala parede="#f3deb4" padrao="liso" /><Boneco x={320} y={1330} s={0.85} t={t} roupa="camisa" cor={COR.verde2} expressao="alegre" /><g transform={`translate(740 ${1000 + Math.sin(t * 3) * 18}) scale(${mola(m(0)) * 1.5})`}><path d="M0 -60 C60 -100 120 -50 100 20 C84 90 40 120 0 95 C-40 120 -84 90 -100 20 C-120 -50 -60 -100 0 -60Z" fill="#e0443f" /><path d="M0 -60 q6 -50 34 -66" stroke="#5a3a22" strokeWidth={14} fill="none" /><ellipse cx={52} cy={-108} rx={36} ry={18} fill="#4fae5c" /></g></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['TROQUE A TELA', 0.05, undefined, 140], ['POR 10 PÁGINAS', 'm0', COR.ouro2, 130]], art: ({t}) => (<Camada><Boneco x={540} y={1330} s={1} t={t} roupa="sueter" cor={COR.azul} olharY={1} expressao="sorriso" /><g transform={`translate(540 ${1110 + Math.sin(t * 2.4) * 6})`}><path d="M0 20 C-80 -30 -190 -20 -250 10 V170 C-180 140 -80 140 0 180 C80 140 180 140 250 170 V10 C190 -20 80 -30 0 20Z" fill={COR.creme} stroke={COR.tinta} strokeWidth={12} /><path d="M0 20 V180" stroke={COR.tinta} strokeWidth={10} /></g></Camada>)},
	{ceu: 'verde', fase: '', titulo: [['FALHOU UM DIA?', 0.05, undefined, 135], ['SEGUE O JOGO', 'm0', COR.tinta, 140]], art: ({t, mola}) => (<Camada><g>{Array.from({length: 21}, (_, i) => { const x = 180 + (i % 7) * 120; const y = 780 + Math.floor(i / 7) * 150; return <g key={i}><rect x={x - 48} y={y - 55} width={96} height={110} rx={18} fill={COR.creme} />{i < t * 10 && <Tique x={x} y={y} s={0.6} p={1} x2={i === 9} />}</g>; })}<Placa x={540} y={1210} texto="NÃO ZERA" p={mola(1.4)} /></g></Camada>)},
	{ceu: 'aurora', fase: '', titulo: [['SUA META?', 0.05, undefined, 170], ['COMECE COM "VOU"', 'm0', COR.vermelho, 110]], art: ({t, mola}) => (<Camada><Mesa y={1240} /><g transform={`translate(540 950) rotate(${Math.sin(t * 2) * 2}) scale(${mola(0.1)})`}><rect x={-330} y={-200} width={660} height={400} rx={40} fill={COR.creme} /><Txt x={-90} y={40} tam={150}>VOU</Txt><rect x={100} y={-70} width={16} height={130} fill={COR.tinta} opacity={Math.sin(t * 8) > 0 ? 1 : 0} /></g></Camada>)},
	{ceu: 'aurora', fase: '', cta: true, linha: 'PARA A PRÓXIMA', raios: COR.ouro, art: ({t}) => (<Camada><Calendario mes="2027" t={t} s={0.85} y={1000} />{Array.from({length: 30}, (_, i) => <circle key={i} cx={rnd(i) * 1080} cy={(rnd(i + 9) * 1500 + t * 260) % 1500} r={8 + rnd(i + 3) * 10} fill={CORES[i % 5]} />)}</Camada>)},
]);

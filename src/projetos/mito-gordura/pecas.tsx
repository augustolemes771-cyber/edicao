// "Para onde vai a gordura?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Placa, Tique, Txt, rnd, serie} from '../../pecas/mito';

// Nuvenzinhas de ar saindo da boca para a direita e para cima.
const Sopro: React.FC<{x: number; y: number; t: number; n?: number; s?: number}> = ({x, y, t, n = 12, s = 1}) => (
	<g>{Array.from({length: n}, (_, i) => {
		const k = (t * 0.8 + i / n) % 1;
		const px = x + k * 420 * s;
		const py = y - k * k * 260 * s + Math.sin(k * 9 + i) * 40;
		return <g key={i} opacity={1 - k * 0.6}><circle cx={px} cy={py} r={(22 + k * 58) * s} fill="#eaf6ff" /><circle cx={px} cy={py} r={(12 + rnd(i) * 10) * s} fill={i % 2 ? COR.ouro : '#9ec9ff'} /></g>;
	})}</g>
);
const Gota: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -90 C40 -30 62 2 62 30 A62 62 0 0 1 -62 30 C-62 2 -40 -30 0 -90Z" fill="#6cc8ff" stroke={COR.tinta} strokeWidth={8} />
);
const Chama: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s * (1 + Math.sin(t * 9) * 0.06)} ${s * (1 + Math.cos(t * 11) * 0.08)})`}>
		<path d="M0 -160 C40 -80 110 -50 100 30 C92 100 40 120 0 120 C-40 120 -100 95 -100 30 C-100 -30 -50 -40 -40 -90 C-10 -70 -10 -110 0 -160Z" fill="#ff7a2f" />
		<path d="M0 -40 C30 10 55 30 45 70 C35 105 -35 105 -45 70 C-52 30 -10 20 0 -40Z" fill={COR.ouro} />
	</g>
);
const Atomo: React.FC<{x: number; y: number; r?: number; cor: string; l?: string}> = ({x, y, r = 60, cor, l}) => (
	<g><circle cx={x} cy={y} r={r} fill={cor} stroke={COR.tinta} strokeWidth={9} /><circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.22} fill="#fff" opacity={0.6} />{l && <Txt x={x} y={y + r * 0.36} tam={r} cor="#fff">{l}</Txt>}</g>
);

export const pecas = serie('mgor', [
	{ceu: 'aurora', fase: '', titulo: [['A GORDURA SAI', -1, undefined, 140], ['PELO AR', -1, COR.vermelho, 200]], art: ({t}) => (<Camada><Boneco x={330} y={1360} s={0.92} t={t} gordo={0.35 - Math.min(0.35, t * 0.12)} roupa="camisa" cor={COR.verde2} expressao="surpreso" /><Sopro x={385} y={935} t={t + 1} /></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['SUOR?', 'm0', undefined, 180], ['CALOR?', 'm1', COR.vermelho, 180]], art: ({t, mola, m}) => (<Camada><g transform={`translate(0 ${Math.sin(t * 3) * 14})`}><Gota x={310} y={930} s={2 * mola(m(0))} /></g><g transform={`translate(770 950) scale(${mola(m(1))})`}><Chama x={0} y={0} t={t} s={1.3} /></g><Txt x={540} y={1190} tam={140} cor={COR.creme}>?</Txt></Camada>)},
	{ceu: 'vermelho', fase: '', tremor: 'm0', titulo: [['MATÉRIA', 0.05, undefined, 170], ['NÃO SOME', 'm0', COR.tinta, 170]], art: ({t}) => (<Camada>{Array.from({length: 14}, (_, i) => <Atomo key={i} x={540 + Math.cos(t * 1.6 + i * 0.9) * (120 + rnd(i) * 250)} y={940 + Math.sin(t * 1.9 + i * 1.3) * (80 + rnd(i + 4) * 230)} r={34 + rnd(i + 2) * 22} cor={[COR.ouro2, COR.azul, COR.verde][i % 3]} />)}</Camada>)},
	{ceu: 'frio', fase: '', titulo: [['SEGUIRAM', 0.05, undefined, 160], ['OS ÁTOMOS', 'm0', COR.vermelho, 165]], art: ({t}) => (<Camada><Boneco x={300} y={1340} s={0.75} t={t} roupa="casaco" cor="#f4f7ff" cor2="#3f5aa0" oculos expressao="sorriso" /><Boneco x={790} y={1340} s={0.75} t={t + 1} roupa="casaco" cor="#f4f7ff" cor2="#7a4428" cabelo="curto" expressao="neutro" /><g transform={`translate(540 760) rotate(${t * 40})`}>{[0, 60, 120].map((a) => <ellipse key={a} rx={240} ry={80} transform={`rotate(${a})`} fill="none" stroke={COR.tinta} strokeWidth={10} />)}<Atomo x={0} y={0} r={66} cor={COR.vermelho} /><Atomo x={240} y={0} r={28} cor={COR.ouro} /></g></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['DE 10 QUILOS', 0.05, undefined, 150], ['8,4 SAEM NO AR', 'm0', COR.tinta, 130]], art: ({t, mola}) => (<Camada>{Array.from({length: 10}, (_, i) => { const x = 180 + (i % 5) * 180; const y = 860 + Math.floor(i / 5) * 190; const vai = i < 8; return <g key={i} transform={`translate(${x} ${y - (vai ? Math.max(0, t - 1.4 - i * 0.08) * 90 : 0) + Math.sin(t * 4 + i) * 8}) scale(${mola(i * 0.05)})`}><path d="M-64 60 L-46 -40 H46 L64 60Z" fill={vai ? '#9ec9ff' : COR.ouro} stroke={COR.tinta} strokeWidth={10} /><circle cy={-52} r={24} fill="none" stroke={COR.tinta} strokeWidth={12} /><Txt x={0} y={38} tam={46}>1 kg</Txt></g>; })}<Placa x={540} y={1200} texto="GÁS CARBÔNICO" p={mola(1.6)} /></Camada>)},
	{ceu: 'dia', fase: '', titulo: [['O RESTO', 0.05, undefined, 170], ['VIRA ÁGUA', 'm0', COR.azul, 170]], art: ({t, mola, m}) => (<Camada><Boneco x={540} y={1340} s={0.9} t={t} roupa="camisa" cor={COR.vermelho} expressao="alegre" />{[[220, 760], [860, 790], [230, 1080], [850, 1090]].map(([x, y], i) => <Gota key={i} x={x} y={y + Math.sin(t * 4 + i) * 22} s={1.2 * mola(m(0) + i * 0.15)} />)}</Camada>)},
	{ceu: 'vermelho', fase: '', titulo: [['RESPIRAR RÁPIDO', 0.05, undefined, 130], ['NÃO EMAGRECE', 'm0', COR.tinta, 140]], art: ({t, mola, m}) => (<Camada><Boneco x={440} y={1360} s={0.92} t={t * 4} roupa="camisa" cor={COR.verde2} expressao="surpreso" fala /><Sopro x={495} y={945} t={t * 2.5} n={10} s={0.8} /><Tique x={800} y={1080} s={2} p={mola(m(0))} x2 /></Camada>)},
	{ceu: 'verde', fase: '', titulo: [['GASTE MAIS', 0.05, undefined, 160], ['DO QUE COME', 'm0', COR.tinta, 145]], art: ({t, mola, m}) => { const a = -12 * mola(m(0)) + Math.sin(t * 3) * 1.5; return (<Camada><path d="M540 880 L610 1190 H470Z" fill={COR.tinta} /><g transform={`rotate(${a} 540 880)`}><rect x={170} y={866} width={740} height={28} rx={14} fill={COR.creme} /><g transform="translate(230 790)"><circle r={80} fill="#e0443f" /><Txt x={0} y={160} tam={60} cor={COR.creme}>COME</Txt></g><g transform="translate(850 790)"><Chama x={0} y={0} t={t} s={0.75} /><Txt x={0} y={170} tam={60} cor={COR.creme}>GASTA</Txt></g></g></Camada>); }},
	{ceu: 'roxo', fase: '', titulo: [['PARA ONDE', 0.05, undefined, 160], ['VOCÊ ACHAVA?', 'm0', COR.ouro2, 140]], art: ({t}) => (<Camada><Boneco x={540} y={1340} s={0.92} t={t} roupa="sueter" cor={COR.azul} expressao="desconfiado" olharY={-1} />{['SUOR', 'CALOR', 'XIXI'].map((w, i) => <Placa key={w} x={220 + i * 320} y={1180 + Math.sin(t * 3 + i * 2) * 22} texto={w} p={1} />)}</Camada>)},
	{ceu: 'aurora', fase: '', cta: true, linha: 'PARA A PRÓXIMA', raios: COR.ouro, art: ({t}) => (<Camada><Boneco x={420} y={1360} s={0.7} t={t} roupa="camisa" cor={COR.verde2} expressao="alegre" /><Sopro x={460} y={1030} t={t} n={9} s={0.75} /></Camada>)},
]);

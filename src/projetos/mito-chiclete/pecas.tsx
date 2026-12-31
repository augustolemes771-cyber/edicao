// "Chiclete engolido fica 7 anos?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Placa, Tique, Txt, rnd, serie} from '../../pecas/mito';

const Goma: React.FC<{x: number; y: number; s?: number; t: number; cara?: boolean}> = ({x, y, s = 1, t, cara = true}) => (
	<g transform={`translate(${x} ${y}) scale(${s * (1 + Math.sin(t * 7) * 0.05)} ${s * (1 - Math.sin(t * 7) * 0.05)})`}>
		<path d="M-100 0 C-110 -90 -30 -110 10 -95 C80 -120 125 -50 100 10 C120 80 40 115 -10 95 C-80 115 -125 60 -100 0Z" fill="#ff7fb0" />
		<ellipse cx={-35} cy={-50} rx={30} ry={18} fill="#ffc2da" />
		{cara && <g>{[-30, 34].map((ex) => <circle key={ex} cx={ex} cy={-2} r={13} fill={COR.tinta} />)}<path d="M-22 38 q24 22 48 0" stroke={COR.tinta} strokeWidth={9} fill="none" strokeLinecap="round" /></g>}
	</g>
);
// Intestino em S: pontos do caminho para a goma viajar (k de 0 a 1).
const CAMINHO = 'M180 700 H820 C960 700 960 880 820 880 H260 C120 880 120 1060 260 1060 H820 C960 1060 960 1190 860 1200';
const PTS: [number, number][] = [[180, 700], [500, 700], [820, 700], [925, 790], [820, 880], [500, 880], [260, 880], [155, 970], [260, 1060], [500, 1060], [820, 1060], [930, 1130], [860, 1200]];
const ponto = (k: number): [number, number] => {
	const p = Math.min(0.999, Math.max(0, k)) * (PTS.length - 1);
	const i = Math.floor(p);
	const f = p - i;
	return [PTS[i][0] + (PTS[i + 1][0] - PTS[i][0]) * f, PTS[i][1] + (PTS[i + 1][1] - PTS[i][1]) * f];
};
const Tubo: React.FC<{t: number}> = ({t}) => (
	<g fill="none" strokeLinecap="round">
		<path d={CAMINHO} stroke="#b4506a" strokeWidth={150} />
		<path d={CAMINHO} stroke="#f0969a" strokeWidth={122} />
		<path d={CAMINHO} stroke="#f7b3b0" strokeWidth={60} strokeDasharray="10 70" strokeDashoffset={-t * 220} />
	</g>
);
const Estomago: React.FC<{x?: number; y?: number; s?: number; t: number; children?: React.ReactNode}> = ({x = 540, y = 940, s = 1, t, children}) => (
	<g transform={`translate(${x} ${y}) scale(${s * (1 + Math.sin(t * 2.6) * 0.02)})`}>
		<path d="M-60 -300 h90 v110 C220 -190 320 -20 250 120 C170 280 -90 300 -250 210 C-330 165 -300 80 -220 110 C-90 160 -50 60 -80 -60 C-100 -150 -60 -190 -60 -230Z" fill="#f0969a" stroke="#b4506a" strokeWidth={18} strokeLinejoin="round" />
		{children}
	</g>
);

export const pecas = serie('mchi', [
	{ceu: 'aurora', fase: '', titulo: [['SEU CHICLETE', -1, undefined, 150], ['JÁ SAIU', -1, COR.vermelho, 200]], art: ({t}) => { const [x, y] = ponto(t / 2.4 + 0.12); return (<Camada><g transform="translate(54 130) scale(0.9)"><Tubo t={t} /><Goma x={x} y={y} s={0.75} t={t} /></g></Camada>); }},
	{ceu: 'frio', fase: '', tremor: 'm0', titulo: [['E DIZEM QUE', 0.05, undefined, 150]], carimbo: {texto: '7 ANOS?', em: 'm0', y: 640, s: 0.9}, art: ({t}) => (<Camada><Estomago t={t} y={980} s={0.9}><Goma x={30} y={110} s={0.9} t={t} /></Estomago></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['A BORRACHA', 0.05, undefined, 150], ['NÃO É DIGERIDA', 'm0', COR.tinta, 125]], art: ({t, mola}) => (<Camada><Goma x={540} y={930} s={2.1} t={t} />{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={540 + Math.cos(t * 1.8 + i) * 330} cy={930 + Math.sin(t * 1.8 + i) * 260} r={26 * mola(0.3 + i * 0.1)} fill="#9fe27a" />)}</Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['MAS NÃO QUER', 0.05, undefined, 140], ['DIZER PRESO', 'm0', COR.vermelho, 165]], art: ({t, mola, m}) => (<Camada><Goma x={540} y={930 + Math.sin(t * 3) * 30} s={1.6} t={t} />{[-1, 1].map((l) => <g key={l} transform={`translate(${540 + l * (150 + 190 * mola(m(0)))} 960) rotate(${l * 24 * mola(m(0))})`}><rect x={-70} y={-22} width={140} height={44} rx={22} fill="none" stroke="#c9c6dc" strokeWidth={22} /></g>)}</Camada>)},
	{ceu: 'dia', fase: '', titulo: [['O INTESTINO', 0.05, undefined, 150], ['EM POUCOS DIAS', 'm0', COR.tinta, 130]], art: ({t, mola}) => { const [x, y] = ponto(0.1 + t / 4); return (<Camada><Tubo t={t} /><Goma x={x} y={y} s={0.75 * mola(0.05)} t={t} /></Camada>); }},
	{ceu: 'verde', fase: '', titulo: [['O MÉDICO OLHA', 0.05, undefined, 140], ['E NÃO ACHA', 'm0', COR.vermelho, 165]], art: ({t}) => (<Camada><Estomago t={t} x={360} y={960} s={0.75} /><Boneco x={840} y={1360} s={0.72} t={t} roupa="casaco" cor="#f4f7ff" cor2="#3f5aa0" oculos expressao="surpreso" /><g transform={`translate(${380 + Math.sin(t * 2) * 110} ${980 + Math.cos(t * 2) * 60})`}><circle r={120} fill="#bfe6ff" opacity={0.45} stroke={COR.tinta} strokeWidth={22} /><path d="M84 84 L200 200" stroke={COR.tinta} strokeWidth={40} strokeLinecap="round" /></g></Camada>)},
	{ceu: 'vermelho', fase: '', tremor: 'm0', titulo: [['O RISCO:', 0.05, undefined, 160], ['MUITOS, SEMPRE', 'm0', COR.tinta, 130]], art: ({t, mola}) => (<Camada><Tubo t={t} />{Array.from({length: 14}, (_, i) => { const [x, y] = ponto(0.36 + rnd(i) * 0.22); return <Goma key={i} x={x} y={y + (rnd(i + 20) - 0.5) * 50} s={0.5 * mola(0.2 + i * 0.12)} t={t + i} cara={false} />; })}<Placa x={540} y={1180} texto="EM CRIANÇAS" p={mola(1.6)} /></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['QUANTOS VOCÊ', 0.05, undefined, 145], ['JÁ ENGOLIU?', 'm0', COR.ouro2, 155]], art: ({t}) => (<Camada><Boneco x={360} y={1360} s={0.85} t={t} roupa="sueter" cor={COR.azul} expressao="surpreso" />{[0, 1, 2].map((i) => <Goma key={i} x={760 + Math.sin(t * 2 + i) * 40} y={720 + i * 180} s={0.55} t={t + i} />)}<Txt x={560} y={760} tam={200} cor={COR.ouro}>?</Txt></Camada>)},
	{ceu: 'aurora', fase: '', cta: true, linha: 'QUE TEM MAIS', raios: COR.ouro, art: ({t, mola}) => (<Camada><Goma x={480} y={1000} s={1.5} t={t} /><Tique x={830} y={860} s={1.2} p={mola(1.4)} /></Camada>)},
]);

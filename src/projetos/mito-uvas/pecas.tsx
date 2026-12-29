// "As 12 uvas da virada" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Colina, Fogos, Folha, Jornal, Mesa, Placa, Predios, Taca, Txt, mix, rnd, serie} from '../../pecas/mito';

const Uva: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 46}) => (
	<g><circle cx={x} cy={y} r={r} fill="#7b3fa0" /><circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.28} fill="#fff" opacity={0.4} /><path d={`M${x} ${y - r} q8 -24 26 -28`} stroke="#3f7a3a" strokeWidth={8} fill="none" strokeLinecap="round" /></g>
);
const Chuva: React.FC<{t: number; n?: number}> = ({t, n = 14}) => (
	<g>{Array.from({length: n}, (_, i) => <Uva key={i} x={90 + rnd(i + 1) * 900} y={((rnd(i + 30) * 1500 + t * (520 + rnd(i) * 380)) % 1500) - 80} r={30 + rnd(i + 7) * 26} />)}</g>
);
const Cacho: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
	<g transform={`translate(${x} ${y}) rotate(${Math.sin(t * 2.6) * 6}) scale(${s})`}>
		{[[-90, -80], [0, -90], [90, -80], [-45, 0], [45, 0], [0, 85]].map(([a, b], i) => <Uva key={i} x={a} y={b} r={52} />)}
		<path d="M0 -140 v-90" stroke="#6b4a22" strokeWidth={18} strokeLinecap="round" />
	</g>
);
const Povo: React.FC<{x: number; t: number; cor?: string; fase?: number; rico?: boolean; e?: 'alegre' | 'sorriso' | 'surpreso' | 'desconfiado'}> = ({x, t, cor = COR.azul, fase = 0, rico, e = 'alegre'}) => (
	<Boneco x={x} y={1360} s={0.82} t={t} fase={fase} roupa={rico ? 'terno' : 'colete'} cor={rico ? '#2b2440' : cor} chapeu={rico ? 'cartola' : 'boina'} corChapeu={rico ? '#1b1230' : '#8a5636'} barba={rico ? 'bigode' as never : undefined} expressao={e} bracoD={[60 + Math.sin(t * 4 + fase) * 14, 30]} />
);
const Relogio: React.FC<{t: number; x?: number; y?: number; s?: number}> = ({t, x = 540, y = 900, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<circle r={250} fill={COR.creme} stroke={COR.ouro2} strokeWidth={28} />
		{Array.from({length: 12}, (_, i) => <rect key={i} x={-7} y={-220} width={14} height={36} fill={COR.tinta} transform={`rotate(${i * 30})`} />)}
		<path d="M0 0 V-150" stroke={COR.tinta} strokeWidth={22} strokeLinecap="round" />
		<path d="M0 0 V-200" stroke={COR.vermelho} strokeWidth={12} strokeLinecap="round" transform={`rotate(${t * 200})`} />
		<circle r={20} fill={COR.tinta} />
	</g>
);

export const pecas = serie('muva', [
	{ceu: 'roxo', fase: '', numero: {valor: '27', rotulo: 'AS UVAS JÁ APARECIAM', sub: 'ANOS ANTES', y: 270, tam: 300}, art: ({t}) => (<Camada><Chuva t={t + 0.6} /><Cacho x={540} y={mix(1000, 1060, t / 3)} s={mix(1.15, 1.45, t / 3)} t={t} /></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['DIZEM QUE FOI', 0.05, undefined, 120], ['EM 1909', 'm0', COR.vermelho, 190]], art: ({t}) => (<Camada><Fogos t={t} /><Relogio t={t} y={960} s={0.95} /></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['SOBROU UVA', 0.05, undefined, 150], ['"UVA DA SORTE"', 'm0', COR.ouro2, 125]], art: ({t, mola}) => (<Camada><Colina y={1180} cor="#4f8a3f" semente={4} /><Cacho x={330} y={950} s={0.9} t={t} /><Cacho x={770} y={1010} s={0.75} t={t + 1} /><Placa x={560} y={1220} texto="SORTE" p={mola(0.6)} /></Camada>)},
	{ceu: 'papel', fase: '', claro: true, tremor: 'm0', titulo: [['MAS JÁ SE FALAVA', 0.05, undefined, 112], ['EM 1882', 'm0', COR.vermelho, 190]], art: ({t, mola}) => (<Camada><g transform={`translate(540 1010) scale(${0.72 + mola(0) * 0.08 + t * 0.012}) translate(-540 -1010)`}><Jornal x={540} y={1100} s={0.8} nome="Jornal de Madri" manchete={['UVAS NA', 'VIRADA']} rot={mix(-14, -3, mola(0))}><Cacho x={-10} y={140} s={0.55} t={t} /></Jornal></g></Camada>)},
	{ceu: 'vermelho', fase: '', titulo: [['UMA VERSÃO:', 0.05, undefined, 140], ['ERA DEBOCHE', 'm0', COR.tinta, 160]], art: ({t}) => (<Camada><Povo x={330} t={t} cor={COR.verde} /><Povo x={750} t={t} cor={COR.ouro2} fase={1.7} /><Cacho x={540} y={760 + Math.sin(t * 6) * 16} s={0.6} t={t} /></Camada>)},
	{ceu: 'oficina', fase: '', titulo: [['OS RICOS', 0.05, undefined, 160], ['UVA E CHAMPANHE', 'm0', COR.ouro2, 112]], art: ({t}) => (<Camada><Povo x={330} t={t} rico e="sorriso" /><Povo x={750} t={t} rico fase={2} e="sorriso" /><Mesa y={1240} /><Taca x={470} y={1230} s={0.9} rot={Math.sin(t * 3) * 6} /><Taca x={610} y={1230} s={0.9} rot={-Math.sin(t * 3) * 6} /><Cacho x={540} y={820} s={0.55} t={t} /></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['1909 SÓ TERIA', 0.05, undefined, 125], ['ESPALHADO', 'm0', COR.vermelho, 170]], art: ({t}) => (<Camada><Predios y={1330} cor="#1c2250" t={t} />{Array.from({length: 9}, (_, i) => { const k = (t * 0.55 + i / 9) % 1; const a = (i / 9) * 6.283; return <g key={i} opacity={1 - k}><Uva x={540 + Math.cos(a) * k * 420} y={900 + Math.sin(a) * k * 300} r={50} /></g>; })}<Cacho x={540} y={900} s={0.8} t={t} /></Camada>)},
	{ceu: 'aurora', fase: '', titulo: [['COME AS DOZE', 0.05, undefined, 135], ['OU DESISTE?', 'm0', COR.vermelho, 155]], art: ({t}) => (<Camada><Fogos t={t} /><Boneco x={540} y={1360} s={0.95} t={t} roupa="sueter" cor={COR.vermelho} expressao="surpreso" bracoD={[120, 40]} fala />{Array.from({length: 12}, (_, i) => <Uva key={i} x={140 + (i % 2) * 800} y={650 + Math.floor(i / 2) * 110 + Math.sin(t * 4 + i) * 12} r={40} />)}</Camada>)},
	{ceu: 'roxo', fase: '', cta: true, linha: 'ANTES DA VIRADA', raios: COR.ouro, art: ({t}) => (<Camada><Cacho x={540} y={1060} s={0.9} t={t} /></Camada>)},
]);

// "Celular ligado derruba avião?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Colina, Nuvem, Placa, Tique, Txt, mix, rnd, serie} from '../../pecas/mito';

const Aviao: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<path d="M-60 0 L-200 190 H-110 L90 10Z" fill="#b9c8e6" />
		<path d="M-330 -10 L-420 -170 H-350 L-250 -40Z" fill={COR.vermelho} />
		<path d="M-360 -46 H260 Q400 -30 400 10 Q390 56 260 56 H-300 Q-370 40 -360 -46Z" fill="#f4f7ff" />
		<path d="M-60 -10 L-180 -170 H-100 L90 -20Z" fill="#dbe4f6" />
		{Array.from({length: 8}, (_, i) => <circle key={i} cx={-220 + i * 58} cy={0} r={15} fill="#3c69a8" />)}
		<path d="M300 -30 q44 6 62 26 h-70Z" fill="#3c69a8" />
	</g>
);
const Ceu: React.FC<{t: number}> = ({t}) => (
	<g>{Array.from({length: 7}, (_, i) => <Nuvem key={i} x={1250 - ((t * (260 + rnd(i) * 220) + rnd(i + 4) * 1400) % 1500)} y={620 + rnd(i + 8) * 620} s={0.6 + rnd(i + 2) * 0.8} opacity={0.75} />)}</g>
);
const Ondas: React.FC<{x: number; y: number; t: number; cor?: string; n?: number; max?: number}> = ({x, y, t, cor = COR.ouro, n = 4, max = 360}) => (
	<g>{Array.from({length: n}, (_, i) => { const k = (t * 0.9 + i / n) % 1; return <circle key={i} cx={x} cy={y} r={40 + k * max} fill="none" stroke={cor} strokeWidth={16} opacity={1 - k} />; })}</g>
);
const Cel: React.FC<{x: number; y: number; s?: number; t: number; modo?: boolean}> = ({x, y, s = 1, t, modo}) => (
	<g transform={`translate(${x} ${y}) rotate(${Math.sin(t * 2.2) * 5}) scale(${s})`}>
		<rect x={-150} y={-290} width={300} height={580} rx={52} fill={COR.tinta} />
		<rect x={-128} y={-262} width={256} height={524} rx={30} fill={modo ? '#ffb347' : '#7fd0ff'} />
		{modo ? <g transform="scale(.27) rotate(-35)"><Aviao x={0} y={0} /></g> : [0, 1, 2, 3].map((i) => <rect key={i} x={-84 + i * 46} y={60 - i * 42} width={32} height={40 + i * 42} rx={8} fill={COR.tinta} />)}
	</g>
);
const Antena: React.FC<{x: number; t: number}> = ({x, t}) => (
	<g transform={`translate(${x} 1300)`}>
		<path d="M-90 0 L0 -420 L90 0 M-60 -140 H60 M-34 -260 H34" stroke={COR.creme} strokeWidth={18} fill="none" />
		<circle cy={-430} r={26} fill={COR.vermelho} opacity={0.5 + 0.5 * Math.sin(t * 8)} />
	</g>
);

export const pecas = serie('mavi', [
	{ceu: 'dia', fase: '', titulo: [['NENHUM ACIDENTE', -1, COR.vermelho, 118], ['FOI PELO CELULAR', -1, undefined, 108]], art: ({t}) => (<Camada><Ceu t={t} /><Aviao x={mix(440, 600, t / 4)} y={800 + Math.sin(t * 3) * 22} s={1.05} rot={-4} /><Ondas x={540} y={1090} t={t} max={300} /><Cel x={540} y={1100} s={0.55} t={t} /><Txt x={540} y={1330} tam={52} cor={COR.tinta}>(OFICIALMENTE)</Txt></Camada>)},
	{ceu: 'frio', fase: '', titulo: [['E MESMO ASSIM:', 0.05, undefined, 125], ['MODO AVIÃO', 'm0', COR.ouro2, 170]], art: ({t}) => (<Camada><Boneco x={300} y={1360} s={0.85} t={t} roupa="terno" cor="#2c3f78" cabelo="curto" expressao="sorriso" fala bracoD={[90, 40]} /><Cel x={750} y={940} s={0.75} t={t} modo /></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['SEM ELE, FICA', 0.05, undefined, 135], ['CAÇANDO SINAL', 'm0', COR.vermelho, 135]], art: ({t}) => (<Camada><Ondas x={540} y={960} t={t} max={430} /><Cel x={540} y={960} s={0.85} t={t} /></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['O MEDO:', 0.05, undefined, 170], ['ATRAPALHAR', 'm0', COR.tinta, 160]], art: ({t}) => (<Camada><rect x={170} y={660} width={740} height={340} rx={50} fill={COR.tinta} />{[310, 540, 770].map((x, i) => <g key={x}><circle cx={x} cy={830} r={96} fill={COR.creme} /><path d={`M${x} 830 v-74`} stroke={COR.vermelho} strokeWidth={14} strokeLinecap="round" transform={`rotate(${Math.sin(t * 6 + i * 2) * 70} ${x} 830)`} /></g>)}<Antena x={270} t={t} /><Ondas x={780} y={1180} t={t} n={3} max={200} /><Cel x={780} y={1180} s={0.4} t={t} /></Camada>)},
	{ceu: 'verde', fase: '', tremor: 'm0', raios: COR.creme, titulo: [['OU SEJA:', 0.05, undefined, 160], ['PRECAUÇÃO', 'm0', COR.tinta, 185]], art: ({t}) => (<Camada><g transform={`translate(540 960) scale(${1 + Math.sin(t * 4) * 0.05})`}><path d="M0 -270 L230 -180 C230 60 130 210 0 280 C-130 210 -230 60 -230 -180Z" fill={COR.creme} /><path d="M-100 0 L-30 80 L110 -80" stroke={COR.verde} strokeWidth={56} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['NA EUROPA:', 0.05, undefined, 150], ['5G A BORDO', 'm0', COR.vermelho, 165]], art: ({t, mola}) => (<Camada><Ceu t={t} /><Aviao x={540} y={860 + Math.sin(t * 3) * 20} s={1} /><Placa x={540} y={1140} texto="5G" w={240} p={mola(0.4)} /><Ondas x={540} y={1140} t={t} n={3} max={260} /><Txt x={540} y={1300} tam={56} cor={COR.creme}>EM AVIÕES PREPARADOS</Txt></Camada>)},
	{ceu: 'frio', fase: '', titulo: [['NO SEU VOO:', 0.05, undefined, 145], ['OUÇA A TRIPULAÇÃO', 'm0', COR.tinta, 105]], art: ({t, mola}) => (<Camada><Boneco x={540} y={1360} s={0.95} t={t} roupa="terno" cor="#2c3f78" cabelo="curto" expressao="sorriso" fala bracoD={[100, 30]} /><Tique x={810} y={760} s={1.7} p={mola(0.5)} /></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['JÁ ESQUECEU', 0.05, undefined, 145], ['LIGADO NO AR?', 'm0', COR.vermelho, 145]], art: ({t}) => (<Camada><Ondas x={540} y={1000} t={t} max={400} /><Cel x={540} y={1000} s={0.8} t={t} /><Txt x={230} y={820 + Math.sin(t * 3) * 30} tam={200} cor={COR.ouro}>?</Txt><Txt x={850} y={1150 + Math.cos(t * 3) * 30} tam={200} cor={COR.ouro}>?</Txt></Camada>)},
	{ceu: 'dia', fase: '', cta: true, linha: 'TEM MUITA REGRA', raios: COR.creme, art: ({t}) => (<Camada><Aviao x={mix(300, 700, t / 3)} y={1100} s={0.6} rot={-6} /></Camada>)},
]);

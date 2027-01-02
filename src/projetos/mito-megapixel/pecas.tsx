// "Mais megapixel é foto melhor?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Nuvem, Placa, Tique, Txt, rnd, serie} from '../../pecas/mito';

// Foto desenhada: sol, morro e árvore; `ruido` salpica chuvisco; `blocos` desenha a grade de pontinhos.
const Foto: React.FC<{x: number; y: number; w?: number; h?: number; ruido?: number; blocos?: number; t: number}> = ({x, y, w = 400, h = 500, ruido = 0, blocos = 0, t}) => (
	<g transform={`translate(${x - w / 2} ${y - h / 2})`}>
		<rect x={-18} y={-18} width={w + 36} height={h + 36} rx={26} fill={COR.creme} stroke={COR.tinta} strokeWidth={9} />
		<rect width={w} height={h} fill="#8ecbff" />
		<circle cx={w * 0.72} cy={h * 0.24} r={w * 0.13} fill={COR.ouro} />
		<path d={`M0 ${h * 0.7} Q${w * 0.3} ${h * 0.42} ${w * 0.62} ${h * 0.68} T${w} ${h * 0.6} V${h} H0Z`} fill="#4fae6a" />
		<rect x={w * 0.24} y={h * 0.56} width={w * 0.06} height={h * 0.22} fill="#7a4428" />
		<circle cx={w * 0.27} cy={h * 0.52} r={w * 0.13} fill="#2f7d4a" />
		{Array.from({length: Math.round(ruido * 260)}, (_, i) => { const f = Math.floor(t * 12); return <rect key={i} x={rnd(i + f * 7) * (w - 14)} y={rnd(i + 500 + f * 3) * (h - 14)} width={14} height={14} fill={['#fff', '#1b1230', '#c45fd0', '#3fd07a'][i % 4]} opacity={0.75} />; })}
		{blocos > 0 && Array.from({length: Math.floor(w / blocos) + 1}, (_, i) => <path key={i} d={`M${i * blocos} 0 V${h}`} stroke={COR.tinta} strokeWidth={4} opacity={0.6} />)}
		{blocos > 0 && Array.from({length: Math.floor(h / blocos) + 1}, (_, i) => <path key={'h' + i} d={`M0 ${i * blocos} H${w}`} stroke={COR.tinta} strokeWidth={4} opacity={0.6} />)}
	</g>
);
const Balde: React.FC<{x: number; y: number; s?: number; cheio?: number}> = ({x, y, s = 1, cheio = 0.5}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M-80 -90 H80 L60 90 H-60Z" fill="#cfd6e6" stroke={COR.tinta} strokeWidth={10} />
		<path d={`M${-62 - 16 * cheio} ${88 - 170 * cheio} H${62 + 16 * cheio} L58 86 H-58Z`} fill="#4aa8ee" />
		<ellipse cy={-90} rx={80} ry={14} fill="none" stroke={COR.tinta} strokeWidth={10} />
	</g>
);
const Chuva: React.FC<{t: number; n?: number}> = ({t, n = 46}) => (
	<g>{Array.from({length: n}, (_, i) => { const k = (t * 1.3 + rnd(i)) % 1; return <path key={i} d={`M${60 + rnd(i + 9) * 960} ${560 + k * 640} l-8 34`} stroke="#bfe6ff" strokeWidth={9} strokeLinecap="round" opacity={0.85} />; })}</g>
);
const Quintal: React.FC<{children?: React.ReactNode}> = ({children}) => (
	<g><rect x={140} y={700} width={800} height={500} rx={40} fill="#3f8f57" stroke={COR.tinta} strokeWidth={12} />{children}</g>
);

export const pecas = serie('mpix', [
	{ceu: 'aurora', fase: '', titulo: [['12 GANHA', -1, undefined, 170], ['DE 50?', -1, COR.vermelho, 200]], art: ({t}) => (<Camada><g transform={`rotate(-4 280 960)`}><Foto x={290} y={920 + Math.sin(t * 3) * 10} w={390} h={440} t={t} /><Placa x={290} y={1190} texto="12 MP" cor={COR.ouro} /></g><g transform={`rotate(4 800 960)`}><Foto x={790} y={920 - Math.sin(t * 3) * 10} w={390} h={440} ruido={Math.min(0.8, 0.35 + t * 0.2)} t={t} /><Placa x={790} y={1190} texto="50 MP" /></g></Camada>)},
	{ceu: 'dia', fase: '', titulo: [['MEGAPIXEL =', 0.05, undefined, 145], ['PONTINHOS', 'm0', COR.tinta, 165]], art: ({t, m}) => (<Camada><Foto x={540} y={950} w={620} h={480} blocos={t > m(0) ? Math.max(30, 110 - (t - m(0)) * 45) : 0} t={t} /></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['NÃO DIZ', 0.05, undefined, 170], ['QUANTA LUZ', 'm0', COR.ouro2, 155]], art: ({t, mola}) => (<Camada><rect x={390} y={900} width={300} height={300} rx={40} fill="#2a3a78" stroke={COR.creme} strokeWidth={12} />{Array.from({length: 12}, (_, i) => { const k = (t * 0.9 + i / 12) % 1; return <circle key={i} cx={440 + rnd(i) * 200 + (1 - k) * (rnd(i + 5) - 0.5) * 300} cy={620 + k * 380} r={20} fill={COR.ouro} opacity={k < 0.95 ? 1 : 0} />; })}<g transform={`translate(830 1050) scale(${mola(0.4)})`}><Txt x={0} y={0} tam={180} cor={COR.creme}>?</Txt></g></Camada>)},
	{ceu: 'frio', fase: '', titulo: [['PENSE EM', 0.05, undefined, 150], ['BALDES NA CHUVA', 'm0', COR.tinta, 120]], art: ({t}) => (<Camada><Nuvem x={330} y={660} s={1.3} cor="#5b6690" /><Nuvem x={760} y={640} s={1.5} cor="#6d78a6" /><Chuva t={t} />{[230, 540, 850].map((x, i) => <Balde key={x} x={x} y={1100} s={1.1} cheio={Math.min(0.9, 0.15 + t * 0.35 + i * 0.05)} />)}</Camada>)},
	{ceu: 'verde', fase: '', titulo: [['O SENSOR', 0.05, undefined, 160], ['É O QUINTAL', 'm0', COR.tinta, 145]], art: ({t, mola, m}) => (<Camada><Quintal><Chuva t={t} n={24} /></Quintal><Placa x={540} y={950} s={1.4} texto="SENSOR" p={mola(m(0))} /></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['MAIS BALDES,', 0.05, undefined, 145], ['CADA UM MENOR', 'm0', COR.vermelho, 125]], art: ({t, mola, m}) => { const muitos = t > m(0) - 0.6; const n = muitos ? 24 : 6; const col = muitos ? 6 : 3; return (<Camada><Quintal>{Array.from({length: n}, (_, i) => <g key={`${n}-${i}`} transform={`translate(${140 + (800 / col) * (i % col + 0.5)} ${700 + (500 / (n / col)) * (Math.floor(i / col) + 0.5) + Math.sin(t * 4 + i) * 5}) scale(${mola((muitos ? m(0) - 0.6 : 0) + i * 0.02)})`}><Balde x={0} y={0} s={muitos ? 0.5 : 1.1} cheio={0.3} /></g>)}</Quintal></Camada>); }},
	{ceu: 'frio', fase: '', titulo: [['BALDE PEQUENO', 0.05, undefined, 130], ['POUCA ÁGUA', 'm0', COR.tinta, 160]], art: ({t}) => (<Camada><Chuva t={t} n={26} /><Balde x={310} y={1060} s={1.9} cheio={Math.min(0.85, 0.3 + t * 0.35)} /><Balde x={790} y={1160} s={0.8} cheio={Math.min(0.3, 0.05 + t * 0.12)} /></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['POUCA LUZ', 0.05, undefined, 160], ['VIRA CHUVISCO', 'm0', COR.vermelho, 135]], art: ({t, m}) => (<Camada><Foto x={540} y={950} w={640} h={480} ruido={t > m(0) - 0.4 ? Math.min(1, (t - m(0) + 0.4) * 1.6) : 0.15} t={t} /></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['O TAMANHO', 0.05, undefined, 150], ['DO SENSOR', 'm0', COR.tinta, 160]], art: ({t, mola}) => (<Camada>{[[330, 300, 'MAIOR'], [800, 160, 'MENOR']].map(([x, l, n], i) => <g key={i} transform={`translate(${x} ${940 + Math.sin(t * 3 + i * 3) * 14}) scale(${mola(0.1 + i * 0.25)})`}><rect x={-Number(l) / 2} y={-Number(l) / 2} width={Number(l)} height={Number(l)} rx={24} fill={i ? '#7b6aa8' : COR.ouro} stroke={COR.tinta} strokeWidth={14} /><rect x={-Number(l) / 2 + 28} y={-Number(l) / 2 + 28} width={Number(l) - 56} height={Number(l) - 56} fill="#1f2a5c" /><Placa x={0} y={230} texto={String(n)} /></g>)}</Camada>)},
	{ceu: 'aurora', fase: '', titulo: [['LENTE E', 0.05, undefined, 160], ['PROCESSAMENTO', 'm0', COR.tinta, 125]], art: ({t, mola, m}) => (<Camada><g transform={`translate(330 950) rotate(${t * 30}) scale(${mola(0.1)})`}><circle r={190} fill="#232a44" stroke={COR.creme} strokeWidth={22} /><circle r={120} fill="#3f6fb5" /><circle r={60} fill="#17203c" /><circle cx={-45} cy={-55} r={30} fill="#fff" opacity={0.7} /></g><g transform={`translate(790 950) scale(${mola(m(0))})`}><rect x={-130} y={-130} width={260} height={260} rx={30} fill="#2f7d4a" stroke={COR.tinta} strokeWidth={14} />{[-80, 0, 80].map((a) => <path key={a} d={`M${a} -185 V-135 M${a} 135 V185 M-185 ${a} H-135 M135 ${a} H185`} stroke={COR.ouro} strokeWidth={22} />)}<g transform={`rotate(${t * 90})`}><circle r={48} fill="none" stroke={COR.creme} strokeWidth={20} strokeDasharray="30 20" /></g></g></Camada>)},
	{ceu: 'dia', fase: '', titulo: [['QUATRO', 0.05, undefined, 180], ['VIRAM UM', 'm0', COR.vermelho, 170]], art: ({t, mola, m}) => { const j = Math.min(1, mola(m(0))); return (<Camada>{[0, 1, 2, 3].map((i) => <rect key={i} x={540 + (i % 2 ? 1 : -1) * (150 - 40 * j) - 110} y={950 + (i > 1 ? 1 : -1) * (150 - 40 * j) - 110 + Math.sin(t * 5 + i) * 8 * (1 - j)} width={220} height={220} rx={30} fill={[COR.vermelho, COR.verde, COR.azul, COR.ouro][i]} stroke={COR.tinta} strokeWidth={12} />)}<g transform={`translate(540 950) rotate(${Math.sin(t * 3) * 3}) scale(${j})`}><rect x={-230} y={-230} width={460} height={460} rx={60} fill="none" stroke={COR.tinta} strokeWidth={24} /></g></Camada>); }},
	{ceu: 'roxo', fase: '', titulo: [['E O SEU?', 0.05, undefined, 180], ['COMENTA', 'm0', COR.ouro2, 170]], art: ({t, mola}) => (<Camada><Boneco x={420} y={1330} s={0.88} t={t} roupa="sueter" cor={COR.verde2} expressao="sorriso" olharX={1} /><g transform={`translate(760 ${900 + Math.sin(t * 3) * 18}) rotate(8)`}><rect x={-100} y={-180} width={200} height={360} rx={36} fill={COR.tinta} /><rect x={-80} y={-150} width={160} height={300} rx={16} fill="#8ecbff" /><circle cy={-60} r={38} fill="#232a44" /><Txt x={0} y={90} tam={70}>? MP</Txt></g><Tique x={860} y={1130} s={1.4} p={mola(0.8)} /></Camada>)},
	{ceu: 'aurora', fase: '', cta: true, linha: 'PARA A PRÓXIMA', raios: COR.ouro, art: ({t}) => (<Camada><Foto x={540} y={1050} w={340} h={260} t={t} /></Camada>)},
]);

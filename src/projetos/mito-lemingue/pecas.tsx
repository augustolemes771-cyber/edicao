// "Lemingues pulam do penhasco?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Colina, Mar, Nuvem, Placa, Plateia, Tique, Txt, rnd, serie} from '../../pecas/mito';

// Lemingue de perfil, olhando para a direita.
const Lem: React.FC<{x: number; y: number; s?: number; t: number; rot?: number; vira?: boolean}> = ({x, y, s = 1, t, rot = 0, vira}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${vira ? -s : s} ${s})`}>
		{[-42, 34].map((px, i) => <ellipse key={px} cx={px + Math.sin(t * 11 + i * 3) * 10} cy={58} rx={24} ry={13} fill="#4a2c22" />)}
		<ellipse cx={0} cy={0} rx={92} ry={66} fill="#a9693c" />
		<path d="M-70 -34 Q-20 -76 40 -52 Q-10 -30 -70 -34Z" fill="#5a3a2a" />
		<ellipse cx={18} cy={30} rx={58} ry={30} fill="#f3d9b0" />
		<circle cx={46} cy={-52} r={17} fill="#8a5232" />
		<circle cx={50} cy={-12} r={12} fill={COR.tinta} /><circle cx={46} cy={-16} r={4} fill="#fff" />
		<circle cx={91} cy={8} r={10} fill="#f08a8a" />
		<path d="M78 22 l40 6 M76 30 l34 18" stroke={COR.creme} strokeWidth={4} />
	</g>
);
const Penhasco: React.FC<{t: number; w?: number}> = ({t, w = 520}) => (
	<g>
		<Nuvem x={((t * 55) % 1300) - 100} y={680} s={0.7} opacity={0.8} />
		<Mar y={1240} t={t} />
		<path d={`M-40 920 H${w} L${w - 40} 1020 L${w - 10} 1120 L${w - 70} 1300 H-40Z`} fill="#7a5a4a" />
		<path d={`M-40 920 H${w} v34 H-40Z`} fill="#e8f2f8" />
	</g>
);
const Mao: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
	<g transform={`translate(${x} ${y}) rotate(${Math.sin(t * 7) * 14})`}>
		<rect x={-320} y={-60} width={230} height={120} rx={40} fill="#3f5aa0" />
		<path d="M-100 -62 H20 C70 -62 90 -40 130 -34 C160 -28 154 10 118 6 L60 0 C110 20 110 60 60 62 H-100Z" fill="#d9a074" />
	</g>
);
// Lemingues sendo lançados em arco.
const Arco: React.FC<{t: number; n?: number; x0?: number; y0?: number}> = ({t, n = 4, x0 = 480, y0 = 800}) => (
	<g>{Array.from({length: n}, (_, i) => { const k = (t * 0.75 + i / n) % 1; return <Lem key={i} x={x0 + k * 480} y={y0 - 160 * Math.sin(k * 2.4) + 420 * k * k} s={0.65} t={t} rot={k * 260} />; })}</g>
);
const Claquete: React.FC<{x: number; y: number; s?: number; abre: number; texto: string}> = ({x, y, s = 1, abre, texto}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-250} y={-60} width={500} height={280} rx={20} fill={COR.tinta} />
		<Txt x={0} y={120} tam={74} cor={COR.creme}>{texto}</Txt>
		<g transform={`translate(-250 -62) rotate(${-24 * abre})`}><rect x={0} y={-70} width={500} height={70} rx={10} fill={COR.creme} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${30 + i * 100} -70 h50 l-30 70 h-50Z`} fill={COR.tinta} />)}</g>
	</g>
);
const Tela: React.FC<{t: number; children?: React.ReactNode; y?: number}> = ({t, children, y = 900}) => (
	<g transform={`translate(540 ${y + Math.sin(t * 2) * 8})`}>
		<rect x={-420} y={-270} width={840} height={520} rx={26} fill={COR.tinta} />
		<rect x={-390} y={-240} width={780} height={460} rx={12} fill="#cfe3ee" />
		{children}
	</g>
);
const Fila: React.FC<{t: number; n?: number; y?: number; vel?: number; s?: number}> = ({t, n = 6, y = 860, vel = 90, s = 0.7}) => (
	<g>{Array.from({length: n}, (_, i) => <Lem key={i} x={((i * 1200) / n + t * vel) % 1200 - 60} y={y - Math.abs(Math.sin(t * 8 + i)) * 14} s={s} t={t + i} />)}</g>
);

export const pecas = serie('mlem', [
	{ceu: 'frio', fase: '', titulo: [['NÃO PULARAM', -1, undefined, 160], ['FORAM JOGADOS', -1, COR.vermelho, 140]], art: ({t}) => (<Camada><Penhasco t={t} w={430} /><Arco t={t} x0={430} y0={760} /><Mao x={320} y={760} t={t} /></Camada>)},
	{ceu: 'dia', fase: '', titulo: [['TE CONTARAM QUE', 0.05, undefined, 120], ['MORREM EM GRUPO', 'm0', COR.tinta, 118]], art: ({t}) => (<Camada><Penhasco t={t} w={760} /><g><Fila t={t} n={5} y={858} vel={70} /></g></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['UM VAI', 0.05, undefined, 190], ['OS OUTROS PULAM', 'm0', COR.vermelho, 120]], art: ({t}) => (<Camada><Penhasco t={t} w={470} />{[0, 1, 2].map((i) => <Lem key={i} x={110 + i * 150} y={858 - Math.abs(Math.sin(t * 8 + i)) * 14} s={0.7} t={t + i} />)}<Arco t={t} n={3} x0={520} y0={830} /></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['VIROU APELIDO', 0.05, undefined, 140], ['QUEM SÓ SEGUE', 'm0', COR.ouro2, 135]], art: ({t}) => (<Camada>{[0, 1, 2, 3].map((i) => <Boneco key={i} x={170 + i * 245 + Math.sin(t * 2) * 30} y={1350} s={0.55} t={t + i * 0.2} roupa="sueter" cor={[COR.azul, COR.verde2, COR.ouro2, COR.vermelho][i]} expressao="neutro" />)}<Placa x={540} y={760} texto="SEGUE A MULTIDÃO" p={1} /></Camada>)},
	{ceu: 'teatro', fase: '', titulo: [['UM FILME DA', 0.05, undefined, 140], ['DISNEY, 1958', 'm0', COR.tinta, 150]], art: ({t}) => (<Camada><Tela t={t}><rect x={-390} y={60} width={780} height={160} fill="#7a5a4a" /><Lem x={-200 + t * 120} y={20} s={0.9} t={t} /><Lem x={-380 + t * 120} y={20} s={0.9} t={t + 1} /></Tela><Plateia t={t} y={1370} /></Camada>)},
	{ceu: 'verde', fase: '', titulo: [['VENDIDO COMO', 0.05, undefined, 140], ['DOCUMENTÁRIO', 'm0', COR.vermelho, 145]], art: ({t}) => (<Camada>{[[300, 1], [780, -1]].map(([x, d]) => <g key={x} transform={`translate(${x} 860) rotate(${t * 140 * d})`}><circle r={180} fill={COR.tinta} /><circle r={46} fill={COR.creme} />{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={Math.cos((i * Math.PI * 2) / 5) * 108} cy={Math.sin((i * Math.PI * 2) / 5) * 108} r={38} fill="#8d8aa8" />)}</g>)}<path d="M300 1040 Q540 1140 780 1040" stroke={COR.tinta} strokeWidth={40} fill="none" /><Placa x={540} y={1160} texto="NATUREZA REAL" p={1} /></Camada>)},
	{ceu: 'noite', fase: '', raios: COR.ouro, titulo: [['E AINDA', 0.05, undefined, 160], ['GANHOU O OSCAR', 'm0', COR.ouro2, 125]], art: ({t, mola}) => (<Camada><g transform={`translate(540 ${980 + Math.sin(t * 2.4) * 14}) scale(${0.3 + 0.7 * mola(0.3)})`}><path d="M-150 -240 H150 C150 -60 80 20 0 30 C-80 20 -150 -60 -150 -240Z" fill={COR.ouro} />{[-1, 1].map((l) => <path key={l} d={`M${l * 145} -200 C${l * 260} -210 ${l * 240} -60 ${l * 100} -50`} stroke={COR.ouro} strokeWidth={26} fill="none" />)}<rect x={-26} y={20} width={52} height={100} fill={COR.ouro2} /><rect x={-130} y={110} width={260} height={80} rx={14} fill={COR.tinta} /></g></Camada>)},
	{ceu: 'vermelho', fase: '', tremor: 'm0', titulo: [['SÓ QUE...', 0.05, undefined, 180]], carimbo: {texto: 'ARMADA', em: 'm0', y: 640, s: 0.95}, art: ({t, m}) => (<Camada><Claquete x={540} y={960} s={1.2} abre={t < m(0) ? Math.min(1, t * 2) : 0} texto="CENA 1" /></Camada>)},
	{ceu: 'frio', fase: '', titulo: [['SEGUNDO O ALASCA', 0.05, undefined, 118], ['FORAM COMPRADOS', 'm0', COR.tinta, 118]], art: ({t, mola, m}) => (<Camada><Colina y={1300} cor="#dbe9f2" semente={5} /><g transform="translate(540 1050)"><rect x={-280} y={-90} width={560} height={240} rx={24} fill="#b98552" />{[-180, -60, 60, 180].map((bx) => <rect key={bx} x={bx - 10} y={-90} width={20} height={240} fill="#8a5a34" />)}</g>{[0, 1, 2].map((i) => <Lem key={i} x={360 + i * 180} y={920 - Math.abs(Math.sin(t * 5 + i)) * 40} s={0.8} t={t + i} />)}<Placa x={540} y={720} texto="EM OUTRA PROVÍNCIA" p={mola(m(0))} /></Camada>)},
	{ceu: 'papel', fase: '', claro: true, titulo: [['FILMADO LONGE', 0.05, COR.tinta, 130], ['DO MAR', 'm0', COR.vermelho, 190]], art: ({t, mola}) => (<Camada><path d="M300 660 H640 V860 L780 1010 L760 1200 H300Z" fill="#8cc47a" stroke="#3c7a4a" strokeWidth={14} /><Txt x={500} y={860} tam={78}>ALBERTA</Txt><Txt x={500} y={940} tam={52}>CANADÁ</Txt><g transform={`translate(500 ${1040 + Math.sin(t * 4) * 18}) scale(${mola(0.4)})`}><path d="M0 60 C-90 -50 -60 -130 0 -130 C60 -130 90 -50 0 60Z" fill={COR.vermelho} /><circle cy={-70} r={26} fill={COR.creme} /></g></Camada>)},
	{ceu: 'dia', fase: '', titulo: [['O "MAR"', 0.05, undefined, 180], ['ERA UM RIO', 'm0', COR.tinta, 165]], art: ({t}) => (<Camada><Colina y={900} cor="#5da45f" semente={2} /><Mar y={1000} t={t} cor="#3a8fc4" /><path d="M-40 1220 Q540 1150 1120 1220 V1500 H-40Z" fill="#c9a060" /><Placa x={540} y={760} texto="RIO" p={1} /></Camada>)},
	{ceu: 'entardecer', fase: '', tremor: 'm0', titulo: [['A EQUIPE', 0.05, undefined, 170], ['JOGOU DO ALTO', 'm0', COR.vermelho, 135]], art: ({t}) => (<Camada><Penhasco t={t} w={430} /><Arco t={t} x0={430} y0={760} n={5} /><Mao x={320} y={760} t={t} /><Boneco x={160} y={925} s={0.4} t={t} roupa="casaco" cor={COR.ouro2} expressao="sorriso" /></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['DE ONDE VEIO', 0.05, undefined, 145], ['ESSA IDEIA?', 'm0', COR.ouro2, 160]], art: ({t}) => (<Camada><Lem x={540} y={1060} s={2.2} t={t * 0.3} />{[0, 1, 2].map((i) => <Txt key={i} x={240 + i * 300} y={770 + Math.sin(t * 3 + i * 2) * 40} tam={180} cor={COR.ouro}>?</Txt>)}</Camada>)},
	{ceu: 'papel', fase: '', claro: true, titulo: [['A POPULAÇÃO', 0.05, COR.tinta, 135], ['SOBE E DESCE', 'm0', COR.vermelho, 145]], art: ({t}) => (<Camada><path d="M140 680 V1180 H960" stroke={COR.tinta} strokeWidth={14} fill="none" strokeLinecap="round" /><path d="M160 1140 C260 1140 280 750 390 750 C500 750 500 1110 610 1110 C720 1110 730 720 840 720 C900 720 920 900 950 980" stroke="#a9693c" strokeWidth={24} fill="none" strokeLinecap="round" strokeDasharray="2000" strokeDashoffset={2000 * Math.max(0, 1 - t / 1.8)} /><Lem x={240 + ((t * 180) % 640)} y={630 + 60} s={0.6} t={t} /></Camada>)},
	{ceu: 'verde', fase: '', titulo: [['LOTOU?', 0.05, undefined, 190], ['MUITOS SAEM', 'm0', COR.tinta, 155]], art: ({t, m}) => (<Camada><Colina y={1150} cor="#4f9a5a" semente={3} />{Array.from({length: 22}, (_, i) => <Lem key={i} x={80 + rnd(i) * 700 + Math.max(0, t - m(0)) * (60 + rnd(i + 9) * 200)} y={760 + (i % 5) * 100 - Math.abs(Math.sin(t * 7 + i)) * 16} s={0.55} t={t + i} />)}</Camada>)},
	{ceu: 'dia', fase: '', titulo: [['NO CAMINHO', 0.05, undefined, 155], ['CRUZAM RIOS', 'm0', COR.tinta, 150]], art: ({t}) => (<Camada><Colina y={900} cor="#5da45f" semente={7} />{[0, 1, 2, 3].map((i) => <Lem key={i} x={((i * 300 + t * 120) % 1200) - 60} y={1000 + (i % 2) * 80 + Math.sin(t * 4 + i) * 12} s={0.8} t={t + i} />)}<Mar y={1040} t={t} cor="#3a8fc4" /></Camada>)},
	{ceu: 'frio', fase: '', titulo: [['SABEM NADAR', 0.05, undefined, 145], ['MAS NEM TODOS', 'm0', COR.vermelho, 135]], art: ({t, m}) => (<Camada><Lem x={300 + t * 90} y={930 + Math.sin(t * 4) * 14} s={1.4} t={t} /><Lem x={760} y={960 + Math.min(150, Math.max(0, t - m(0)) * 90)} s={1.1} t={t * 0.4} rot={-18} /><Mar y={990} t={t} /></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['É MUDANÇA', 0.05, undefined, 160], ['SEM PLANO FATAL', 'm0', COR.tinta, 122]], art: ({t, mola}) => (<Camada><Colina y={1100} cor="#4f9a5a" semente={4} /><Fila t={t} n={5} y={1100} vel={130} s={0.85} /><g transform={`translate(800 830) scale(${mola(0.5)})`}><rect x={-120} y={-70} width={240} height={130} fill="#e9cdb8" /><path d="M-160 -70 L0 -200 L160 -70Z" fill={COR.vermelho} /><rect x={-35} y={-30} width={70} height={90} fill="#7a5a4a" /></g></Camada>)},
	{ceu: 'teatro', fase: '', titulo: [['A IMAGEM ERA', 0.05, undefined, 145], ['FORTE DEMAIS', 'm0', COR.vermelho, 150]], art: ({t}) => (<Camada><Tela t={t} y={920}><rect x={-390} y={30} width={240} height={190} fill="#7a5a4a" /><Arco t={t} x0={-170} y0={-60} n={3} /></Tela></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['A GENTE ACREDITA', 0.05, undefined, 122], ['NO QUE VÊ', 'm0', COR.ouro2, 170]], art: ({t}) => (<Camada><g transform="translate(540 940)"><path d="M-380 0 Q0 -300 380 0 Q0 300 -380 0Z" fill={COR.creme} /><circle cx={Math.sin(t * 2) * 90} r={130} fill="#3f5aa0" /><circle cx={Math.sin(t * 2) * 90} r={62} fill={COR.tinta} /><circle cx={Math.sin(t * 2) * 90 - 34} cy={-36} r={24} fill="#fff" /></g></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['QUE CENA VOCÊ', 0.05, undefined, 138], ['JURAVA SER REAL?', 'm0', COR.tinta, 118]], art: ({t}) => (<Camada><Claquete x={400} y={920} s={0.85} abre={(Math.sin(t * 4) + 1) / 2} texto="REAL?" /><Boneco x={860} y={1360} s={0.68} t={t} roupa="sueter" cor={COR.azul} expressao="desconfiado" /></Camada>)},
	{ceu: 'aurora', fase: '', cta: true, linha: 'PARA A PRÓXIMA VIRADA', raios: COR.ouro, art: ({t, mola}) => (<Camada><Lem x={480} y={1050} s={2} t={t} /><Tique x={830} y={860} s={1.2} p={mola(1.4)} /></Camada>)},
]);

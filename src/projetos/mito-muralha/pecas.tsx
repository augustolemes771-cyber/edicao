// Cenas do mito-muralha (a Muralha da China não é vista a olho nu do espaço).
import React from 'react';
import {Boneco, COR, Camada, Colina, Estrelas, Folha, Globo, Lua, Placa, Plateia, Poeira, Sala, Tique, Txt, eio, eo, rnd, serie} from '../../pecas/mito';

const Muralha: React.FC<{y: number; s?: number}> = ({y, s = 1}) => (
	<g transform={`translate(540 ${y}) scale(${s})`}>
		<path d="M-900 300 C-600 40 -360 260 -100 60 C140 -130 380 120 900 -80 V900 H-900Z" fill="#4d7a4a" />
		<path d="M-900 270 C-600 10 -360 230 -100 30 C140 -160 380 90 900 -110" stroke="#c9a577" strokeWidth={90} fill="none" />
		<path d="M-900 222 C-600 -38 -360 182 -100 -18 C140 -208 380 42 900 -158" stroke="#dcbd8e" strokeWidth={34} strokeDasharray="34 26" fill="none" />
		{[[-430, 120], [-100, 30], [250, -20]].map(([x, yy]) => <g key={x} transform={`translate(${x} ${yy})`}><rect x={-70} y={-170} width={140} height={200} fill="#b89263" />{[-70, -20, 30].map((a) => <rect key={a} x={a} y={-205} width={40} height={38} fill="#b89263" />)}<rect x={-22} y={-110} width={44} height={70} rx={22} fill="#5a4030" /></g>)}
	</g>
);
const Astronauta: React.FC<{x: number; y: number; s?: number; t: number; triste?: boolean}> = ({x, y, s = 1, t, triste}) => (
	<g transform={`translate(${x} ${y + Math.sin(t * 2) * 22}) scale(${s}) rotate(${Math.sin(t * 1.3) * 5})`}>
		<rect x={-150} y={40} width={300} height={320} rx={90} fill="#e9eef8" />
		<rect x={-80} y={120} width={160} height={90} rx={18} fill="#9fb0d0" />
		<circle cx={-40} cy={165} r={16} fill={COR.vermelho} /><circle cx={20} cy={165} r={16} fill={COR.verde} />
		<circle cy={-70} r={170} fill="#f4f7ff" />
		<circle cy={-60} r={128} fill="#20305c" />
		<circle cy={-40} r={92} fill="#c98a62" />
		{[-1, 1].map((l) => <circle key={l} cx={l * 34} cy={-55} r={11} fill="#1b1230" />)}
		<path d={triste ? 'M-32 4 q32 -26 64 0' : 'M-32 -6 q32 30 64 0'} stroke="#1b1230" strokeWidth={10} fill="none" strokeLinecap="round" />
		<ellipse cx={-60} cy={-120} rx={40} ry={22} fill="#fff" opacity={0.35} />
	</g>
);
const Espaco: React.FC<{t: number}> = ({t}) => (<Camada k={0.3}><Estrelas t={t} n={110} ate={1700} /></Camada>);

export const pecas = serie('mu', [
	{ceu: 'noite', titulo: [['DÁ PRA VER', -1, undefined, 140], ['DO ESPAÇO?', -1, COR.vermelho, 150]], art: ({t}) => (<><Espaco t={t} /><Camada><Globo x={540} y={1230 - t * 20} r={330 - t * 14} giro={t * 14 + 200} /><Astronauta x={830} y={720} s={0.55} t={t} /></Camada></>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['TE CONTARAM', 0.1, undefined, 128], ['ASSIM', 'm0', COR.tinta, 160]], art: ({t}) => (<Camada><Folha x={540} y={1000} w={680} h={650} rot={-3 + t * 1.5}><Txt x={0} y={-200} tam={66}>LIVRO DA ESCOLA</Txt><g transform="scale(0.32)"><Muralha y={220} /></g></Folha></Camada>)},
	{ceu: 'aurora', titulo: [['A ÚNICA', 0.05, undefined, 150], ['OBRA VISÍVEL', 'm0', COR.ouro2, 130]], art: ({t}) => (<><Camada k={0.5}><Colina y={1180} cor="#2f5f55" semente={3} /></Camada><Camada><Muralha y={1180} s={1 + t * 0.03} /></Camada></>)},
	{ceu: 'noite', titulo: [['ATÉ DA', 0.05, undefined, 150], ['LUA?', 'm0', COR.ouro2, 200]], art: ({t}) => (<><Espaco t={t} /><Camada><Lua x={540} y={1200} s={3.2} /><g transform={`translate(820 ${760 + Math.sin(t * 2) * 20}) scale(0.34)`}><Globo x={0} y={0} giro={t * 20 + 200} /></g></Camada></>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['PARECE LÓGICO', 0.05, undefined, 115]], carimbo: {texto: 'MITO', em: 'm0', y: 930, s: 1.4}, art: ({t}) => (<Camada><Muralha y={1150} s={1.1 + t * 0.03} /></Camada>)},
	{ceu: 'dia', fase: 'verdade', titulo: [['COMPRIDA,', 0.05, undefined, 140], ['MAS ESTREITA', 'm0', COR.vermelho, 130]], art: ({t, m}) => (<><Camada><Muralha y={1120} s={1.25} /><g opacity={eo((t - m(0)) / 0.3)}><path d="M370 1030 L450 1175 M370 1030 l5 45 M370 1030 l40 22 M450 1175 l-5 -45 M450 1175 l-40 -22" stroke="#fff" strokeWidth={16} strokeLinecap="round" fill="none" /></g></Camada></>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['MESMA COR', 'm0', undefined, 140], ['DO CHÃO', 'm0', COR.ouro2, 160]], art: ({t}) => (<Camada><g transform={`translate(540 1080) scale(${1 + t * 0.03})`}><rect x={-450} y={-360} width={900} height={720} rx={30} fill="#bd9a70" />{Array.from({length: 60}, (_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 860} cy={(rnd(i + 9) - 0.5) * 680} r={10 + rnd(i + 3) * 26} fill="#a98862" opacity={0.6} />)}<path d="M-450 120 C-260 -120 -40 180 120 -40 C260 -220 340 -80 450 -160" stroke="#c2a077" strokeWidth={30} fill="none" /></g><Txt x={540} y={1330} tam={80} cor={COR.tinta}>CADÊ?</Txt></Camada>)},
	{ceu: 'noite', fase: 'verdade', titulo: [['DA LUA:', 0.05, undefined, 140], ['NENHUMA OBRA', 'm0', COR.vermelho, 120]], art: ({t}) => (<><Espaco t={t} /><Camada><g transform={`translate(600 ${800 + Math.sin(t) * 10}) scale(0.5)`}><Globo x={0} y={0} giro={t * 12 + 200} /></g><Colina y={1270} cor="#8d93a8" borda="#c5cbe0" alt={60} /></Camada></>)},
	{ceu: 'noite', fase: 'verdade', titulo: [['ASTRONAUTA', 0.05, undefined, 130], ['DA APOLLO', 0.5, COR.ouro2, 130]], art: ({t}) => (<><Espaco t={t} /><Camada><Globo x={800} y={790} r={150} giro={t * 14 + 200} /><Astronauta x={400} y={1100} s={1.2} t={t} /></Camada></>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['MAIS PERTO?', 0.05, undefined, 130], ['MUITO DIFÍCIL', 'm0', COR.vermelho, 120]], art: ({t}) => (<><Espaco t={t} /><Camada><Globo x={540} y={1800} r={800} giro={t * 9 + 200} /><g transform={`translate(${200 + t * 180} ${880 - Math.sin(t * 1.5) * 40}) rotate(-8)`}><rect x={-60} y={-40} width={120} height={80} rx={18} fill="#e9eef8" />{[-1, 1].map((l) => <rect key={l} x={l < 0 ? -230 : 70} y={-30} width={160} height={60} fill="#3f5aa0" stroke="#e9eef8" strokeWidth={6} />)}</g></Camada></>)},
	{ceu: 'vermelho', fase: 'verdade', titulo: [['2003', 0.05, COR.ouro2, 200], ['1º CHINÊS NO ESPAÇO', 'm0', undefined, 88]], art: ({t}) => (<><Espaco t={t} /><Camada><Astronauta x={540} y={1180 - eo(t / 2) * 100} s={1.25} t={t} /></Camada></>)},
	{ceu: 'noite', fase: 'verdade', tremor: 'm0', titulo: [['"NÃO VI', 0.05, undefined, 150], ['A MURALHA"', 'm0', COR.vermelho, 140]], art: ({t, mola, m}) => (<><Espaco t={t} /><Camada><Astronauta x={540} y={1100} s={1.25} t={t} triste /><Tique x={840} y={820} s={1.6} p={mola(m(0))} x2 /></Camada></>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['2004: UMA FOTO', 0.05, undefined, 110], ['COM ZOOM', 'm1', COR.ouro2, 150]], art: ({t}) => (<><Espaco t={t} /><Camada><g transform={`translate(540 1060) scale(${1 + t * 0.04})`}><rect x={-330} y={-180} width={440} height={320} rx={50} fill="#2b2f45" /><rect x={-260} y={-240} width={180} height={70} rx={18} fill="#2b2f45" /><circle cx={150} cy={-20} r={190} fill="#444a66" /><circle cx={150} cy={-20} r={140} fill="#1b1230" /><circle cx={150} cy={-20} r={100} fill="#3d7fd6" /><circle cx={110} cy={-60} r={34} fill="#fff" opacity={0.5} /></g></Camada></>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['E NEM ELE', 0.05, undefined, 140], ['TINHA CERTEZA', 'm0', COR.vermelho, 115]], art: ({t}) => (<Camada><Folha x={540} y={1030} w={640} h={620} rot={-2 + t} cor="#f4f0e6"><rect x={-270} y={-260} width={540} height={450} fill="#9aa3b5" />{Array.from({length: 40}, (_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 500} cy={-35 + (rnd(i + 7) - 0.5) * 400} r={14 + rnd(i + 2) * 30} fill="#b9c1d1" opacity={0.6} />)}<path d="M-270 60 C-120 -80 40 100 270 -90" stroke="#7d8597" strokeWidth={10} fill="none" /><Txt x={0} y={20} tam={230} cor={COR.vermelho}>?</Txt></Folha></Camada>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['ENTÃO O QUE', 0.05, undefined, 125], ['SE VÊ?', 0.4, COR.ouro2, 170]], art: ({t}) => (<><Espaco t={t} /><Camada><Globo x={540} y={1150} r={300 + t * 20} giro={t * 16 + 200} /></Camada></>)},
	{ceu: 'noite', fase: 'verdade', titulo: [['CIDADES À NOITE', 0.05, undefined, 110]], art: ({t, mola, m}) => (<><Espaco t={t} /><Camada><Globo x={540} y={1850} r={850} giro={t * 6 + 200} mar="#14224a" terra="#1d3355" />{Array.from({length: 120}, (_, i) => <circle key={i} cx={200 + rnd(i) * 700 * (i % 2 ? 1 : 0.6)} cy={1100 + rnd(i + 4) * 320} r={3 + rnd(i + 8) * 7} fill="#ffd98a" opacity={0.6 + 0.4 * Math.sin(t * 5 + i)} />)}{['AEROPORTOS', 'REPRESAS', 'ESTRADAS'].map((tx, i) => <Placa key={tx} x={540 + (i - 1) * 90} y={560 + i * 170} s={1.2} texto={tx} cor={[COR.creme, COR.ouro, '#ff9db5'][i]} p={mola(m(i))} />)}</Camada></>)},
	{ceu: 'aurora', fase: 'verdade', tremor: 'm0', titulo: [['A FAMA FOI', 0.05, undefined, 130], ['MAIS LONGE', 'm0', COR.ouro2, 140]], art: ({t}) => (<><Camada k={0.5}><Colina y={1180} cor="#2f5f55" semente={5} /></Camada><Camada><Muralha y={1200} s={1.2 - t * 0.04} /></Camada></>)},
	{ceu: 'oficina', fase: '', titulo: [['VOCÊ APRENDEU', 0.2, undefined, 120], ['ISSO NA ESCOLA?', 'm0', COR.vermelho, 110]], art: ({t}) => (<><Camada k={0.6}><Sala parede="#35506a" yChao={1330} /></Camada><Camada><Boneco x={320} y={1600} s={1.25} t={t} crianca roupa="camisa" cor="#e9f2ff" expressao="surpreso" bracoD={[160, 10]} /><Boneco x={770} y={1600} s={1.2} t={t} roupa="vestido" cor="#2f7a63" cabelo="coque" oculos fala olhar={-1} /></Camada></>)},
	{ceu: 'verde', fase: '', titulo: [['MARCA QUEM', 0.05, undefined, 140], ['TE CONTOU', 0.3, COR.ouro2, 160]], raios: COR.creme, art: ({mola}) => (<Camada><g transform={`translate(540 1060) scale(${mola(0.1)})`}><rect x={-240} y={-190} width={480} height={360} rx={90} fill={COR.creme} /><path d="M-90 160 L-170 280 L20 168Z" fill={COR.creme} /><Txt x={0} y={60} tam={230} cor={COR.vermelho}>@</Txt></g></Camada>)},
	{ceu: 'vermelho', fase: '', cta: true, raios: COR.ouro, art: ({t}) => (<><Camada><Astronauta x={540} y={1150} s={0.9} t={t} /></Camada><Camada k={1.4}><Plateia t={t} y={1520} /></Camada></>)},
]);

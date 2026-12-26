// "A ordem das bebidas muda a ressaca?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Fogos, Folha, Placa, Taca, Tique, Txt, mix, serie} from '../../pecas/mito';

const Caneca: React.FC<{x: number; y: number; s?: number; t?: number}> = ({x, y, s = 1, t = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${Math.sin(t * 3) * 5}) scale(${s})`}>
		<path d="M80 -90 C170 -100 170 70 80 60" stroke="#e6edf9" strokeWidth={30} fill="none" />
		<rect x={-95} y={-150} width={190} height={290} rx={26} fill="#e8a92e" stroke="#e6edf9" strokeWidth={12} />
		{[-70, -30, 15, 60].map((bx, i) => <circle key={bx} cx={bx} cy={-150 - (i % 2) * 16} r={42} fill="#fff8e6" />)}
		{[0, 1, 2, 3].map((i) => <circle key={i} cx={-50 + i * 32} cy={110 - ((t * 120 + i * 60) % 220)} r={9} fill="#fff" opacity={0.6} />)}
	</g>
);
const Vinho: React.FC<{x: number; y: number; s?: number; t?: number}> = ({x, y, s = 1, t = 0}) => (
	<g transform={`translate(${x} ${y + 130 * s}) rotate(${Math.sin(t * 3 + 1) * 5}) scale(${s})`}><Taca x={0} y={0} /></g>
);
const Seta: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M-80 -28 H20 V-68 L96 0 L20 68 V28 H-80Z" fill={COR.creme} />;
const Grupo: React.FC<{t: number; a: 'c' | 'v'; b: 'c' | 'v'; nome: string}> = ({t, a, b, nome}) => (
	<Camada>
		<Placa x={540} y={760} texto={nome} w={680} />
		{a === 'c' ? <Caneca x={300} y={1040} s={0.9} t={t} /> : <Vinho x={300} y={1040} s={1.2} t={t} />}
		<Seta x={540} y={1040} />
		{b === 'c' ? <Caneca x={770} y={1040} s={0.9} t={t} /> : <Vinho x={770} y={1040} s={1.2} t={t} />}
	</Camada>
);
const Zonzo: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
	<g>{[0, 1, 2].map((i) => <Txt key={i} x={x + Math.cos(t * 4 + i * 2.1) * 130} y={y + Math.sin(t * 4 + i * 2.1) * 40} tam={90} cor={COR.ouro}>★</Txt>)}</g>
);
const Ressacado: React.FC<{t: number; x?: number}> = ({t, x = 540}) => (
	<><Boneco x={x} y={1360} t={t} roupa="camisa" cor="#3f5aa0" expressao="triste" pele="#d8c690" bracoE={[60, 120]} bracoD={[60, 120]} /><Zonzo x={x} y={760} t={t} /></>
);

export const pecas = serie('mres', [
	{ceu: 'noite', titulo: [['CERVEJA ANTES', -1, undefined, 120], ['DO VINHO?', -1, COR.vermelho, 160]], art: ({t}) => (<Camada><Caneca x={mix(230, 300, t / 2)} y={1030} s={1.2} t={t} /><Vinho x={mix(850, 780, t / 2)} y={1030} s={1.4} t={t} /><Txt x={540} y={1070} tam={170} cor={COR.ouro}>?</Txt></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['TE CONTARAM', 0.05, undefined, 128], ['A ORDEM DECIDE', 'm0', COR.tinta, 120]], art: ({t}) => (<Camada><Ressacado t={t} /></Camada>)},
	{ceu: 'roxo', titulo: [['ASSIM, PODE', 0.05, undefined, 130], ['AO CONTRÁRIO, DÓI', 'm0', COR.vermelho, 100]], art: ({t, mola, m}) => (<Camada><Caneca x={220} y={900} s={0.8} t={t} /><Seta x={430} y={900} s={0.7} /><Vinho x={630} y={900} t={t} /><Tique x={850} y={900} p={mola(0.4)} /><Vinho x={220} y={1130} s={0.8} t={t} /><Seta x={430} y={1130} s={0.7} /><Caneca x={630} y={1130} s={0.6} t={t} /><Tique x={850} y={1130} x2 p={mola(m(0))} /></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, carimbo: {texto: 'MITO', em: 'm0', y: 960, s: 1.6}, titulo: [['MAS ESTÁ', 0.05, undefined, 150]], art: ({t}) => (<Camada><Caneca x={320} y={1050} t={t} /><Vinho x={760} y={1050} s={1.2} t={t} /></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['CAMBRIDGE', 0.05, COR.vermelho, 150], ['FOI TESTAR', 'm0', undefined, 140]], art: ({t}) => (<Camada><Boneco x={330} y={1350} s={0.9} t={t} roupa="casaco" cor="#e6edf9" oculos cabelo="curto" expressao="sorriso" bracoD={[70, 50]} /><Folha x={720} y={990} w={360} h={470} rot={3 - t} linhas={7} /></Camada>)},
	{ceu: 'aurora', fase: 'verdade', numero: {valor: '90', rotulo: 'VOLUNTÁRIOS', sub: 'EM 3 GRUPOS', y: 280, tam: 300}, art: ({t}) => (<Camada>{Array.from({length: 9}, (_, i) => <Boneco key={i} x={130 + i * 102} y={1220 + (i % 2) * 90} s={0.4} t={t} fase={i} cor={['#dc3331', '#2a8260', '#d9922b'][Math.floor(i / 3)]} expressao="sorriso" />)}</Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['GRUPO 1', 0.05, undefined, 150]], art: ({t}) => <Grupo t={t} a="c" b="v" nome="CERVEJA, DEPOIS VINHO" />},
	{ceu: 'teatro', fase: 'verdade', titulo: [['GRUPO 2', 0.05, undefined, 150]], art: ({t}) => <Grupo t={t} a="v" b="c" nome="VINHO, DEPOIS CERVEJA" />},
	{ceu: 'entardecer', fase: 'verdade', titulo: [['GRUPO 3', 0.05, undefined, 150], ['UMA SÓ', 'm0', COR.vermelho, 150]], art: ({t}) => (<Camada><Caneca x={340} y={1040} s={1.2} t={t} /><Txt x={585} y={1060} tam={90} cor={COR.creme}>OU</Txt><Vinho x={760} y={1040} s={1.3} t={t} /></Camada>)},
	{ceu: 'noite', fase: 'verdade', titulo: [['1 SEMANA DEPOIS', 0.05, undefined, 110], ['TROCARAM', 'm0', COR.ouro2, 160]], art: ({t}) => (<Camada><g transform={`rotate(${t * 70} 540 1000)`}><path d="M360 1000 A180 180 0 0 1 720 1000" stroke={COR.creme} strokeWidth={40} fill="none" /><path d="M720 1000 A180 180 0 0 1 360 1000" stroke={COR.ouro} strokeWidth={40} fill="none" /><path d="M680 990 L760 990 L720 1060Z" fill={COR.creme} /><path d="M400 1010 L320 1010 L360 940Z" fill={COR.ouro} /></g></Camada>)},
	{ceu: 'verde', fase: 'verdade', tremor: 'm0', titulo: [['A ORDEM NÃO', 0.05, undefined, 130], ['FEZ DIFERENÇA', 'm0', COR.vermelho, 120]], art: ({t, mola, m}) => (<Camada><Caneca x={260} y={1040} t={t} /><Txt x={540} y={1110} tam={240} cor={COR.ouro}>=</Txt><Vinho x={820} y={1040} s={1.3} t={t} /><Tique x={540} y={780} s={1.4} p={mola(m(0))} /></Camada>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['O QUE PESOU:', 0.05, undefined, 130], ['O EXAGERO', 'm0', COR.vermelho, 150]], art: ({t}) => (<Camada><Ressacado t={t} /></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['UM DETALHE:', 0.05, undefined, 130], ['CERVEJA E BRANCO', 'm0', COR.vermelho, 100]], art: ({t}) => (<Camada><Caneca x={340} y={1040} s={1.2} t={t} /><g transform={`translate(740 1210) scale(1.4)`}><path d="M-70 -260 H70 C70 -150 36 -110 8 -104 V-20 H60 V0 H-60 V-20 H-8 V-104 C-36 -110 -70 -150 -70 -260Z" fill="#c9d3e6" /><path d="M-58 -200 H58 C50 -146 28 -122 0 -120 C-28 -122 -50 -146 -58 -200Z" fill="#f2de8a" /></g></Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['DESTILADOS', 0.05, undefined, 140], ['NÃO TESTOU', 'm0', COR.vermelho, 140]], art: ({t}) => (<Camada>{[300, 540, 780].map((x, i) => <g key={x} transform={`translate(${x} ${1040 + Math.sin(t * 3 + i) * 14})`}><rect x={-30} y={-260} width={60} height={110} fill="#2a1712" /><rect x={-85} y={-160} width={170} height={330} rx={40} fill={['#8a5a36', '#c9d3e6', '#2f7a5e'][i]} /><Txt x={0} y={50} tam={130} cor={COR.creme}>?</Txt></g>)}</Camada>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['TROCAR A ORDEM', 0.05, undefined, 115], ['NÃO APAGA', 'm0', COR.vermelho, 150]], art: ({t}) => (<Camada>{Array.from({length: 5}, (_, i) => <Caneca key={i} x={160 + i * 190} y={1050 + (i % 2) * 80} s={0.65} t={t + i} />)}</Camada>)},
	{ceu: 'noite', fase: 'verdade', tremor: 'm0', titulo: [['BEBA MENOS', 0.05, undefined, 150], ['BEBEU? NÃO DIRIJA', 'm0', COR.vermelho, 100]], art: ({t}) => (<Camada><Fogos t={t} n={5} /><Boneco x={540} y={1360} t={t} roupa="vestido" cor="#e6edf9" cabelo="longo" expressao="alegre" bracoD={[130, 30]} /></Camada>)},
	{ceu: 'verde', fase: '', titulo: [['QUAL REGRA', 0.05, undefined, 140], ['VOCÊ APRENDEU?', 'm0', COR.vermelho, 115]], art: ({t}) => (<Camada><Caneca x={300} y={1040} t={t} /><Txt x={540} y={1090} tam={260 + t * 10} cor={COR.creme}>?</Txt><Vinho x={790} y={1040} s={1.2} t={t} /></Camada>)},
	{ceu: 'vermelho', fase: '', cta: true, raios: COR.ouro, art: ({t}) => (<Camada><Caneca x={350} y={1100} s={0.8} t={t} /><Vinho x={730} y={1100} t={t} /></Camada>)},
]);

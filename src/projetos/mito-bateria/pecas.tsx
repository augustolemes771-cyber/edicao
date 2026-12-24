// Cenas do mito-bateria (carregar a noite toda não "vicia" a bateria; o inimigo é o calor).
import React from 'react';
import {ArvoreNatal, Balao, Boneco, COR, Camada, Estrelas, Lua, Mesa, Placa, Poeira, Presente, Sala, Tique, Txt, Zzz, eio, eo, serie} from '../../pecas/mito';

const Fone: React.FC<{x: number; y: number; s?: number; rot?: number; carga?: number; raio?: boolean; quente?: number; children?: React.ReactNode}> = ({x, y, s = 1, rot = 0, carga = 0.7, raio, quente = 0, children}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<rect x={-190} y={-370} width={380} height={740} rx={64} fill="#22263e" />
		<rect x={-164} y={-330} width={328} height={660} rx={34} fill={quente > 0.5 ? '#4a1c2c' : '#10163a'} />
		<rect x={-60} y={-352} width={120} height={14} rx={7} fill="#0b0d1c" />
		<rect x={-24} y={-200} width={48} height={22} rx={8} fill="#c9d3e6" />
		<rect x={-90} y={-180} width={180} height={320} rx={28} fill="none" stroke="#c9d3e6" strokeWidth={14} />
		<rect x={-70} y={120 - 280 * carga} width={140} height={280 * carga} rx={14} fill={quente > 0.5 ? COR.vermelho : carga > 0.95 ? COR.verde : COR.ouro} />
		{raio && <path d="M18 -130 L-42 -12 H2 L-18 90 L48 -40 H4Z" fill="#fff" />}
		<Txt x={0} y={260} tam={90} cor="#fff">{`${Math.round(carga * 100)}%`}</Txt>
		{children}
	</g>
);
const Tomada: React.FC<{t: number; solto?: boolean}> = ({t, solto}) => (
	<g>
		<rect x={820} y={1060} width={180} height={200} rx={26} fill="#e9eef8" />
		<circle cx={882} cy={1140} r={17} fill="#22263e" /><circle cx={942} cy={1140} r={17} fill="#22263e" />
		<path d={solto ? 'M540 1290 C560 1420 700 1350 720 1250' : 'M540 1290 C560 1440 860 1360 912 1160'} stroke="#e9eef8" strokeWidth={24} fill="none" strokeLinecap="round" />
		{!solto && [0, 1, 2].map((i) => { const k = (t * 0.9 + i / 3) % 1; return <circle key={i} cx={912 - k * 370} cy={1160 + Math.sin(k * Math.PI) * 200 + k * 130} r={16} fill={COR.ouro} opacity={Math.sin(k * Math.PI)} />; })}
	</g>
);
const Termo: React.FC<{x: number; y: number; nivel: number; s?: number}> = ({x, y, nivel, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-55} y={-320} width={110} height={460} rx={55} fill="#f4f7ff" /><circle cy={150} r={100} fill="#f4f7ff" />
		<circle cy={150} r={70} fill={COR.vermelho} /><rect x={-24} y={110 - 400 * nivel} width={48} height={400 * nivel + 30} rx={20} fill={COR.vermelho} />
	</g>
);
const Quarto: React.FC = () => <Camada k={0.6}><Sala parede="#2a2f5e" yChao={1330} padrao="liso" /></Camada>;

export const pecas = serie('mbat', [
	{ceu: 'noite', titulo: [['VICIA A', -1, undefined, 160], ['BATERIA?', -1, COR.vermelho, 160]], art: ({t}) => (<><Camada k={0.3}><Estrelas t={t} /><Lua x={880} y={680} s={0.8} /></Camada><Camada><Tomada t={t} /><Fone x={500} y={1010} s={0.82} carga={0.86 + Math.min(0.14, t * 0.05)} raio /></Camada></>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['TE CONTARAM', 0.05, undefined, 128], ['QUE SIM', 'm0', COR.tinta, 160]], art: ({t, mola, m}) => (<Camada><Boneco x={310} y={1650} s={1.45} t={t} roupa="sueter" cor="#3f5aa0" expressao="convencido" fala bracoD={[100, 60]} /><Balao x={720} y={830} w={420} h={300} p={mola(m(0))}><Txt x={0} y={40} tam={120} cor={COR.vermelho}>VICIA!</Txt></Balao></Camada>)},
	{ceu: 'oficina', titulo: [['ENGOLE ATÉ', 0.05, undefined, 130], ['ESTRAGAR?', 'm0', COR.vermelho, 140]], art: ({t}) => (<Camada><g transform={`translate(540 980) scale(${1 + Math.sin(t * 7) * 0.03 + t * 0.015})`}><Fone x={0} y={0} carga={1} quente={1} raio><circle cx={-60} cy={-260} r={26} fill="#fff" /><circle cx={60} cy={-260} r={26} fill="#fff" /><circle cx={-60} cy={-255} r={12} fill={COR.tinta} /><circle cx={60} cy={-255} r={12} fill={COR.tinta} /></Fone></g></Camada>)},
	{ceu: 'noite', titulo: [['3 DA MANHÃ', 0.05, COR.ouro2, 140], ['TIRA DA TOMADA', 'm0', undefined, 110]], art: ({t}) => (<><Quarto /><Camada><Lua x={200} y={760} s={0.55} /><Boneco x={420} y={1700} s={1.6} t={t} roupa="camisa" cor="#7d95d6" expressao="desconfiado" bracoD={[70, 40]} /><Fone x={800} y={1080} s={0.42} carga={1} rot={8} /></Camada></>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, carimbo: {texto: 'MITO', em: 'm0', y: 900, s: 1.6}, titulo: [['MAS ISSO', 0.05, undefined, 150]], art: ({t}) => (<Camada><Fone x={540} y={950} s={0.9 + t * 0.03} carga={1} raio /></Camada>)},
	{ceu: 'aurora', fase: 'verdade', titulo: [['ENCHEU?', 0.05, undefined, 150], ['ELE CORTA', 'm0', COR.verde2, 150]], art: ({t, m, mola}) => (<Camada><Tomada t={t} solto={t > m(0)} /><Fone x={470} y={960} s={0.92} carga={Math.min(1, 0.7 + t * 0.2)} raio={t < m(0)} /><Tique x={760} y={760} s={2} p={mola(m(0))} /></Camada>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['A SAMSUNG', 0.05, undefined, 140], ['NÃO SOBRECARREGA', 'm0', COR.verde2, 95]], art: ({t, mola, m}) => (<Camada><g transform={`translate(540 980) scale(${1 + t * 0.02})`}><rect x={-380} y={-300} width={760} height={560} rx={40} fill={COR.creme} /><rect x={-380} y={-300} width={760} height={110} rx={40} fill="#27336b" /><Txt x={0} y={-220} tam={70} cor="#fff">SUPORTE DA SAMSUNG</Txt><Txt x={0} y={-40} tam={74}>A NOITE TODA?</Txt><Txt x={0} y={90} tam={74} cor={COR.verde2}>SEM SOBRECARGA</Txt><Tique x={0} y={180} s={1} p={mola(m(0))} /></g></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['O VÍCIO ERA', 0.05, undefined, 130], ['DAS ANTIGAS', 'm0', COR.vermelho, 130]], art: ({t}) => (<Camada><g transform={`translate(540 1010) rotate(${-4 + t}) scale(${1 + t * 0.02})`}><rect x={-160} y={-290} width={320} height={580} rx={40} fill="#8b97b4" /><rect x={-60} y={-340} width={120} height={60} rx={14} fill="#c9d3e6" /><rect x={-160} y={-120} width={320} height={260} fill="#596184" /><Txt x={0} y={0} tam={110} cor="#fff">NÍQUEL</Txt><Txt x={0} y={100} tam={60} cor={COR.ouro}>ANTIGA</Txt></g></Camada>)},
	{ceu: 'verde', fase: 'verdade', titulo: [['HOJE:', 0.05, undefined, 140], ['ÍON DE LÍTIO', 'm0', COR.ouro2, 140]], raios: COR.creme, art: ({t}) => (<Camada><Fone x={540} y={1010} s={0.85} carga={0.35 + 0.55 * eio((Math.sin(t * 2) + 1) / 2)} raio /></Camada>)},
	{ceu: 'vermelho', fase: 'verdade', tremor: 'm0', titulo: [['O INIMIGO?', 0.05, undefined, 140], ['O CALOR', 'm0', COR.tinta, 190]], art: ({t}) => (<Camada><Termo x={830} y={950} nivel={0.3 + Math.min(0.65, t * 0.14)} /><Fone x={400} y={970} s={0.85} carga={0.5} quente={1} /></Camada>)},
	{ceu: 'entardecer', fase: 'verdade', numero: {valor: '35°', rotulo: 'A APPLE ALERTA', sub: 'ACIMA DISSO, PODE ESTRAGAR', y: 250, tam: 280}, art: ({t}) => (<Camada><Termo x={540} y={1090} s={0.75} nivel={0.4 + Math.min(0.55, t * 0.09)} /></Camada>)},
	{ceu: 'noite', fase: 'verdade', titulo: [['ONDE ELE', 0.05, undefined, 140], ['DORME?', 'm0', COR.ouro2, 170]], art: ({t}) => (<><Quarto /><Camada><g transform={`translate(540 1110)`}><rect x={-400} y={-30} width={800} height={260} rx={40} fill="#e9eef8" /><path d={`M-330 -40 Q0 ${-230 + Math.sin(t * 2) * 12} 330 -40 Q0 40 -330 -40Z`} fill="#f4f7ff" /><Fone x={120} y={60} s={0.38} rot={70} carga={0.8} raio /></g></Camada></>)},
	{ceu: 'vermelho', fase: 'verdade', tremor: 'm0', titulo: [['AÍ ELE', 0.05, undefined, 150], ['SOFRE', 'm0', COR.tinta, 190]], art: ({t}) => (<Camada><g transform={`translate(${540 + Math.sin(t * 30) * 6} 990)`}><Fone x={0} y={0} s={0.95} carga={0.4} quente={1} />{[-1, 0, 1].map((l) => <path key={l} d={`M${l * 150} -380 q-40 -40 0 -80 t0 -80`} stroke={COR.creme} strokeWidth={16} fill="none" opacity={0.7} transform={`translate(0 ${-((t * 60 + l * 20) % 60)})`} />)}</g></Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['NA MESA', 0.05, undefined, 150], ['CARGA OTIMIZADA', 'm0', COR.verde2, 105]], art: ({t, mola, m}) => (<><Camada k={0.6}><Sala parede="#35506a" yChao={1330} /></Camada><Camada><Mesa y={1200} /><Fone x={540} y={950} s={0.68} carga={0.8} raio /><Placa x={540} y={640} s={1.1} texto="LIGADA" cor={COR.ouro} p={mola(m(0))} /><Poeira t={t} /></Camada></>)},
	{ceu: 'verde', fase: '', titulo: [['CELULAR NOVO', 0.05, undefined, 125], ['DE NATAL?', 'm0', COR.vermelho, 150]], art: ({t, mola, m}) => (<><Camada k={0.6}><ArvoreNatal x={840} y={1330} s={0.9} t={t} /></Camada><Camada><Presente x={400} y={1320} w={420} h={300} cor={COR.vermelho} /><Fone x={400} y={1010 - 200 * eo((t - m(0)) / 0.6)} s={0.5 * mola(0.1)} carga={1} /></Camada></>)},
	{ceu: 'roxo', fase: '', titulo: [['ONDE O SEU', 0.05, undefined, 130], ['PASSA A NOITE?', 'm0', COR.vermelho, 115]], art: ({t}) => (<><Quarto /><Camada><Boneco x={350} y={1680} s={1.4} t={t} roupa="sueter" cor="#2f7a63" expressao="surpreso" bracoD={[120, 40]} /><Fone x={760} y={1000 + Math.sin(t * 2) * 20} s={0.45} rot={6} carga={1} /><Zzz x={720} y={780} t={t} /></Camada></>)},
	{ceu: 'vermelho', fase: '', cta: true, raios: COR.ouro, art: ({t}) => (<Camada><Fone x={540} y={1120} s={0.55} rot={Math.sin(t * 3) * 5} carga={1} raio /></Camada>)},
]);

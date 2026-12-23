// Cenas do mito-aranha (ninguém engole oito aranhas por ano dormindo).
import React from 'react';
import {Balao, Boneco, COR, Camada, Estrelas, Folha, Janela, Lua, Plateia, Poeira, Sala, Tique, Txt, Zzz, eio, eo, rnd, serie} from '../../pecas/mito';

const Aranha: React.FC<{x: number; y: number; s?: number; t: number; fio?: boolean; medo?: boolean}> = ({x, y, s = 1, t, fio, medo}) => (
	<g>
		{fio && <path d={`M${x} -600 V${y}`} stroke={COR.creme} strokeWidth={5} opacity={0.8} />}
		<g transform={`translate(${x + (medo ? Math.sin(t * 50) * 5 : 0)} ${y}) scale(${s})`}>
			{[-1, 1].map((l) => [0, 1, 2, 3].map((i) => (
				<path key={`${l}${i}`} d={`M${l * 40} ${-20 + i * 18} Q${l * (130 + Math.sin(t * 7 + i * 1.7) * 12)} ${-110 + i * 62} ${l * (165 + Math.sin(t * 7 + i) * 14)} ${-50 + i * 58}`} stroke="#1b1230" strokeWidth={17} fill="none" strokeLinecap="round" />
			)))}
			<ellipse cy={30} rx={74} ry={84} fill="#2c1b46" />
			<ellipse cy={-52} rx={56} ry={48} fill="#3a2560" />
			{[-1, 1].map((l) => <g key={l}><circle cx={l * 22} cy={-62} r={medo ? 21 : 17} fill="#fff" /><circle cx={l * 22} cy={-60} r={medo ? 6 : 9} fill="#1b1230" /></g>)}
			<path d={medo ? 'M-16 -26 q16 -14 32 0' : 'M-16 -30 q16 14 32 0'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
		</g>
	</g>
);
const Noite: React.FC<{t: number}> = ({t}) => (
	<Camada k={0.6}>
		<Sala parede="#2b3a66" padrao="losango" yChao={1360} />
		<Janela x={860} y={820} t={t} s={0.75} cortina="#7c4a86" neve={false} />
	</Camada>
);
// Cabeça grande no travesseiro, de boca aberta.
const Rosto: React.FC<{t: number; x?: number; y?: number; s?: number; boca?: number}> = ({t, x = 540, y = 1180, s = 1, boca = 1}) => {
	const r = Math.sin(t * 2.2);
	return (
		<g transform={`translate(${x} ${y + r * 8}) scale(${s})`}>
			<ellipse cy={90} rx={430} ry={150} fill={COR.creme} />
			<circle r={230} fill="#c98a62" />
			<path d="M-232 -20 C-240 -280 240 -280 232 -20 C150 -150 -120 -90 -232 -20Z" fill="#3b2418" />
			{[-1, 1].map((l) => <path key={l} d={`M${l * 120 - 46} -30 q46 34 92 0`} stroke="#3b2418" strokeWidth={14} fill="none" strokeLinecap="round" />)}
			<ellipse cy={40} rx={30} ry={22} fill="#b57650" />
			<ellipse cy={130} rx={62} ry={18 + boca * (34 + r * 14)} fill="#4a1420" />
			<path d="M-330 190 C-160 120 160 120 330 190 V420 H-330Z" fill="#3f5aa0" />
		</g>
	);
};
const Ondas: React.FC<{x: number; y: number; t: number; cor?: string}> = ({x, y, t, cor = COR.creme}) => (
	<g>{[0, 1, 2, 3].map((i) => { const k = (t * 0.9 + i / 4) % 1; return <circle key={i} cx={x} cy={y} r={60 + k * 420} fill="none" stroke={cor} strokeWidth={14 * (1 - k)} opacity={1 - k} />; })}</g>
);

export const pecas = serie('ma', [
	{ceu: 'noite', titulo: [['8 ARANHAS', -1, undefined, 170], ['NA SUA BOCA?', -1, COR.vermelho, 120]], art: ({t}) => (<><Noite t={t} /><Camada><Rosto t={t} /><Aranha x={540} y={700 + eo(t / 1.6) * 190} t={t} fio s={0.85} /></Camada></>)},
	{ceu: 'aurora', titulo: [['PODE', 0.05, undefined, 150], ['RESPIRAR', 0.2, COR.verde, 150]], art: ({t}) => (<><Camada k={0.3}><Estrelas t={t} /></Camada><Camada><Boneco x={540} y={1800} s={1.8} t={t} roupa="camisa" cor="#3d7fd6" expressao="alegre" bracoD={[20, 40]} bracoE={[20, 40]} /></Camada></>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['TE CONTARAM', 0.1, undefined, 128], ['ASSIM', 'm0', COR.tinta, 160]], art: ({t}) => (<Camada><Folha x={540} y={960} w={640} h={700} rot={-3 + t * 1.5}><Txt x={0} y={-240} tam={62}>VOCÊ SABIA?</Txt><Aranha x={0} y={30} t={t} /><Txt x={0} y={260} tam={80} cor={COR.vermelho}>8 POR ANO</Txt></Folha></Camada>)},
	{ceu: 'noite', titulo: [['BOCA ABERTA', 'm0', undefined, 130]], art: ({t, m}) => (<><Noite t={t} /><Camada><Rosto t={t} boca={eo((t - m(0)) / 0.4)} /><Zzz x={720} y={900} t={t} /></Camada></>)},
	{ceu: 'noite', titulo: [['ELA DESCE', 0.05, undefined, 130], ['E ENTRA', 'm0', COR.vermelho, 150]], art: ({t, m, dur}) => { const k = eio(t / Math.max(1, dur - 0.3)); return (<><Noite t={t} /><Camada><Rosto t={t} /><Aranha x={540} y={560 + k * 740} t={t} fio s={0.8 - k * 0.45} /></Camada></>); }},
	{ceu: 'vermelho', titulo: [['POR ANO', 0.2, undefined, 120]], numero: {valor: '8', y: 420, tam: 420}, art: ({t, mola}) => (<Camada>{Array.from({length: 8}, (_, i) => <g key={i} transform={`translate(${210 + (i % 4) * 220} ${1100 + Math.floor(i / 4) * 190}) scale(${mola(i * 0.07)})`}><Aranha x={0} y={0} s={0.45} t={t + i} /></g>)}</Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['DÁ ARREPIO', 0.05, undefined, 140]], carimbo: {texto: 'MITO', em: 'm0', y: 940, s: 1.4}, art: ({t}) => (<Camada><Aranha x={540} y={960} s={2.2} t={t} /></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['NENHUM CASO', 0.05, undefined, 130], ['COMPROVADO', 0.4, COR.verde, 130]], art: ({t}) => (<Camada><Folha x={540} y={1010} w={640} h={680} rot={2 - t}><Txt x={0} y={-230} tam={66}>REGISTROS</Txt>{[-100, 10, 120].map((yy) => <path key={yy} d={`M-230 ${yy} H230`} stroke="#b08d5e" strokeWidth={10} strokeDasharray="30 22" />)}<Txt x={0} y={270} tam={120} cor={COR.vermelho}>VAZIO</Txt></Folha></Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['DE ONDE SAIU', 0.05, undefined, 120], ['O NÚMERO 8?', 'm0', COR.ouro2, 130]], halo: 1000, art: ({t}) => (<><Camada><Txt x={540} y={1180} tam={560} cor={COR.creme}>8</Txt>{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${180 + i * 240} ${750 + (i % 2) * 520 + Math.sin(t * 3 + i) * 30})`}><Txt x={0} y={0} tam={170} cor={COR.ouro}>?</Txt></g>)}</Camada></>)},
	{ceu: 'noite', fase: 'verdade', titulo: [['ELA NÃO QUER', 0.05, undefined, 120], ['A SUA CAMA', 'm0', COR.vermelho, 135]], art: ({t, mola, m}) => (<><Noite t={t} /><Camada><g transform="translate(540 1230)"><rect x={-390} y={-250} width={60} height={390} fill={COR.madeira2} /><rect x={-340} y={-20} width={720} height={130} rx={30} fill={COR.creme} /><ellipse cx={-220} cy={-50} rx={130} ry={55} fill="#fff" /></g><Aranha x={800 + eio(t / 3) * 90} y={880} s={0.7} t={t} /><Tique x={540} y={1020} s={2} p={mola(m(0))} x2 /></Camada></>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['ARANHA SENTE', 0.05, undefined, 120], ['VIBRAÇÃO', 'm0', COR.ouro2, 160]], art: ({t}) => (<><Camada><Ondas x={540} y={1050} t={t} /><Aranha x={540} y={1050} s={1.5} t={t} /></Camada></>)},
	{ceu: 'vermelho', fase: 'verdade', tremor: 'm0', titulo: [['VOCÊ É UM', 0.05, undefined, 120], ['TERREMOTO', 'm0', COR.tinta, 160]], art: ({t}) => (<><Camada><g transform={`translate(${Math.sin(t * 40) * 8} 0)`}><Rosto t={t * 3} s={1.05} /></g><path d={`M-40 850 ${Array.from({length: 14}, (_, i) => `L${i * 90} ${850 + (i % 2 ? -1 : 1) * (50 + rnd(i) * 80) * (0.6 + Math.sin(t * 9 + i) * 0.4)}`).join(' ')}`} stroke={COR.creme} strokeWidth={14} fill="none" strokeLinejoin="round" /></Camada></>)},
	{ceu: 'teatro', fase: 'verdade', titulo: [['CORAÇÃO', 0.3, COR.vermelho, 140], ['E PEITO', 'm0', undefined, 130]], art: ({t}) => { const b = 1 + Math.max(0, Math.sin(t * 7)) ** 6 * 0.18; return (<Camada><Ondas x={540} y={1050} t={t} cor="#ff8ba0" /><g transform={`translate(540 1050) scale(${b * 1.5})`}><path d="M0 150 C-260 -20 -150 -220 0 -90 C150 -220 260 -20 0 150Z" fill={COR.vermelho} /><ellipse cx={-70} cy={-70} rx={34} ry={20} fill="#fff" opacity={0.3} /></g></Camada>); }},
	{ceu: 'noite', fase: 'verdade', tremor: 'm0', titulo: [['ÀS VEZES...', 0.05, undefined, 120], ['RONCO!', 'm0', COR.ouro2, 190]], art: ({t, mola, m}) => (<><Noite t={t} /><Camada><Rosto t={t * 2} /><Balao x={760} y={780} w={440} h={260} p={mola(m(0))}><Txt x={0} y={40} tam={130} cor={COR.vermelho}>ROOONC</Txt></Balao></Camada></>)},
	{ceu: 'aurora', fase: 'verdade', titulo: [['O PIOR LUGAR', 'm0', undefined, 130], ['DO QUARTO', 'm0', COR.vermelho, 140]], art: ({t}) => (<><Noite t={t} /><Camada><Rosto t={t} x={380} s={0.85} /><Aranha x={880 + Math.sin(t * 2) * 20} y={920} s={0.8} t={t} medo /></Camada></>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['IMPOSSÍVEL?', 0.05, undefined, 140], ['NÃO', 'm0', COR.vermelho, 180]], art: ({t}) => (<Camada><g transform={`translate(540 1060) rotate(${Math.sin(t * 2) * 8})`}><rect x={-190} y={-190} width={380} height={380} rx={70} fill={COR.creme} stroke={COR.tinta} strokeWidth={14} />{[[-90, -90], [90, -90], [0, 0], [-90, 90], [90, 90]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={34} fill={COR.tinta} />)}</g><Txt x={540} y={1320} tam={90}>PURO ACASO</Txt></Camada>)},
	{ceu: 'verde', fase: 'verdade', raios: COR.creme, titulo: [['MAS É', 0.05, undefined, 130], ['RARÍSSIMO', 'm0', COR.ouro2, 160]], art: ({t}) => (<><Camada><Boneco x={540} y={1800} s={1.7} t={t} roupa="casaco" cor="#e9f2ff" cabelo="curto" oculos fala expressao="sorriso" bracoD={[90, 60]} /><Aranha x={860} y={820} s={0.55} t={t} fio /></Camada></>)},
	{ceu: 'noite', fase: 'verdade', titulo: [['ELA TEM MAIS', 0.2, undefined, 120], ['MEDO DE VOCÊ', 'm0', COR.verde, 120]], art: ({t}) => (<><Noite t={t} /><Camada><Aranha x={540} y={1090 - eio((t - 2) / 2) * 120} s={1.6} t={t} medo /></Camada></>)},
	{ceu: 'oficina', fase: '', titulo: [['MATA,', 0.2, COR.vermelho, 120], ['LEVA PRA FORA', 'm0', COR.verde, 110], ['OU CORRE?', 'm1', COR.ouro2, 120]], art: ({t}) => (<><Camada k={0.6}><Sala parede="#6d3150" yChao={1330} /></Camada><Camada><Boneco x={300} y={1560} s={1.15} t={t} roupa="sueter" cor="#e0a13a" expressao="surpreso" bracoD={[120, 40]} bracoE={[120, 40]} /><Aranha x={780} y={1100} s={0.9} t={t} fio /></Camada></>)},
	{ceu: 'verde', fase: '', titulo: [['MARCA QUEM', 0.05, undefined, 140], ['GRITA', 0.3, COR.ouro2, 180]], raios: COR.creme, art: ({t}) => (<Camada><Boneco x={540} y={1800} s={1.8} t={t} roupa="vestido" cor="#7c4a86" cabelo="longo" expressao="surpreso" fala bracoD={[150, 20]} bracoE={[150, 20]} /><Aranha x={860} y={760} s={0.6} t={t} fio /></Camada>)},
	{ceu: 'vermelho', fase: '', cta: true, raios: COR.ouro, art: ({t}) => (<><Camada><Aranha x={540} y={1180 + Math.sin(t * 4) * 20} s={1.1} t={t} fio /></Camada><Camada k={1.4}><Plateia t={t} y={1520} /></Camada></>)},
]);

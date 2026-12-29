// "21 dias para criar um hábito?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Colina, Folha, LivroAberto, Placa, Predios, Tique, Txt, mix, rnd, serie, L, eo} from '../../pecas/mito';

const Cal: React.FC<{x?: number; y?: number; s?: number; n: number | string; cor?: string; t: number; topo?: string}> = ({x = 540, y = 950, s = 1, n, cor = COR.vermelho, t, topo = 'DIA'}) => (
	<g transform={`translate(${x} ${y + Math.sin(t * 2.4) * 8}) rotate(${Math.sin(t * 1.7) * 3}) scale(${s})`}>
		<rect x={-250} y={-260} width={500} height={540} rx={40} fill={COR.creme} />
		<rect x={-250} y={-260} width={500} height={140} rx={40} fill={cor} />
		<rect x={-250} y={-170} width={500} height={50} fill={cor} />
		{[-150, 150].map((a) => <rect key={a} x={a - 18} y={-310} width={36} height={100} rx={18} fill={COR.tinta} />)}
		<Txt x={0} y={-160} tam={80} cor={COR.creme}>{topo}</Txt>
		<Txt x={0} y={190} tam={270}>{String(n)}</Txt>
	</g>
);
const Grade: React.FC<{t: number; total: number; feitos: number; cols: number; falha?: number}> = ({total, feitos, cols, falha}) => (
	<g>{Array.from({length: total}, (_, i) => {
		const w = 700 / cols;
		const x = 190 + (i % cols) * w;
		const y = 720 + Math.floor(i / cols) * w;
		const ok = i < feitos;
		return <rect key={i} x={x + 6} y={y + 6} width={w - 12} height={w - 12} rx={14} fill={i === falha ? COR.vermelho : ok ? COR.verde : COR.creme} opacity={ok || i === falha ? 1 : 0.55} />;
	})}</g>
);
const Eu: React.FC<{x?: number; t: number; e?: 'sorriso' | 'surpreso' | 'triste' | 'alegre' | 'neutro' | 'desconfiado'; s?: number; anda?: boolean; cor?: string}> = ({x = 540, t, e = 'sorriso', s = 0.9, anda, cor = COR.azul}) => (
	<Boneco x={x} y={1360} s={s} t={t} roupa="sueter" cor={cor} cabelo="curto" expressao={e} anda={anda ? t * 8 : 0} />
);

export const pecas = serie('mhab', [
	{ceu: 'roxo', fase: '', titulo: [['UM HÁBITO LEVOU', -1, undefined, 112], ['254 DIAS', -1, COR.vermelho, 190]], art: ({t}) => (<Camada><Cal n={Math.round(mix(21, 254, eo(t / 1.3)))} t={t} s={mix(0.95, 1.08, L(t / 3))} /></Camada>)},
	{ceu: 'vermelho', fase: '', titulo: [['NÃO OS', 0.05, undefined, 160], ['21 PROMETIDOS', 'm0', COR.tinta, 130]], art: ({t, mola, m}) => (<Camada><Cal n={21} t={t} s={0.9} cor={COR.tinta} /><Tique x={760} y={760} x2 s={2} p={mola(m(0))} /></Camada>)},
	{ceu: 'dia', fase: '', titulo: [['A REGRA:', 0.05, undefined, 160], ['3 SEMANAS', 'm0', COR.vermelho, 170]], art: ({t}) => (<Camada><Grade t={t} total={21} cols={7} feitos={Math.floor(t * 12)} /><Txt x={540} y={1230} tam={100} cor={COR.tinta}>E PRONTO?</Txt></Camada>)},
	{ceu: 'frio', fase: '', titulo: [['CHEGA JANEIRO', 0.05, undefined, 125], ['ACADEMIA, ÁGUA...', 'm0', COR.ouro2, 105]], art: ({t}) => (<Camada><Colina y={1280} cor="#3f6a5a" semente={2} /><Eu x={mix(240, 560, t / 3)} t={t} e="alegre" anda /><Placa x={760} y={760} texto="JAN" /></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['DIA 22', 0.05, undefined, 190], ['AINDA DIFÍCIL', 'm0', COR.tinta, 130]], art: ({t}) => (<Camada><Cal x={700} y={900} s={0.6} n={22} t={t} /><Eu x={300} t={t} e="triste" /></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['"O PROBLEMA', 0.05, undefined, 140], ['SOU EU?"', 'm0', COR.vermelho, 190]], art: ({t}) => (<Camada><Eu t={t} e="triste" s={1} />{[0, 1, 2, 3].map((i) => <Txt key={i} x={160 + i * 250} y={720 + Math.sin(t * 3 + i * 2) * 40} tam={150} cor={COR.ouro}>?</Txt>)}</Camada>)},
	{ceu: 'oficina', fase: '', titulo: [['DE ONDE VEIO', 0.05, undefined, 135], ['O NÚMERO 21?', 'm0', COR.ouro2, 135]], art: ({t}) => (<Camada><Cal n={21} t={t} s={0.7} topo="?" /><g transform={`translate(${380 + Math.sin(t * 1.8) * 220} 1060)`}><circle r={150} fill="#bfe6ff" opacity={0.3} stroke={COR.creme} strokeWidth={28} /><path d="M108 108 L250 250" stroke={COR.creme} strokeWidth={46} strokeLinecap="round" /></g></Camada>)},
	{ceu: 'papel', fase: '', claro: true, numero: {valor: '1960', rotulo: 'UM LIVRO', sub: 'DE UM CIRURGIÃO', y: 280, tam: 260}, art: ({t}) => (<Camada><LivroAberto x={540} y={1070 + Math.sin(t * 2) * 10} s={0.95} /></Camada>)},
	{ceu: 'verde', fase: '', titulo: [['ROSTO NOVO', 0.05, undefined, 150], ['CERCA DE 21 DIAS', 'm0', COR.tinta, 108]], art: ({t}) => (<Camada><Boneco x={310} y={1360} s={0.85} t={t} roupa="casaco" cor="#f4f7ff" cor2="#3f5aa0" oculos expressao="neutro" /><g transform={`translate(760 ${950 + Math.sin(t * 2.4) * 10})`}><ellipse rx={170} ry={220} fill="#bfe6ff" stroke={COR.ouro2} strokeWidth={26} /><circle r={100} fill={COR.pele} /><circle cx={-34} cy={-14} r={11} fill={COR.tinta} /><circle cx={34} cy={-14} r={11} fill={COR.tinta} /><path d="M-40 40 Q0 70 40 40" stroke={COR.tinta} strokeWidth={10} fill="none" strokeLinecap="round" /><rect x={-20} y={220} width={40} height={140} fill={COR.ouro2} /></g></Camada>)},
	{ceu: 'vermelho', fase: '', tremor: 'm0', raios: COR.creme, titulo: [['NO MÍNIMO', 'm0', COR.tinta, 180]], art: ({t}) => (<Camada><Folha x={540} y={880} w={560} h={600} rot={Math.sin(t * 2) * 3}><Txt x={0} y={-80} tam={130}>MÍNIMO</Txt><Txt x={0} y={90} tam={170} cor={COR.vermelho}>≈ 21</Txt><Txt x={0} y={220} tam={90}>DIAS</Txt></Folha></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['NÃO ERA PESQUISA', 0.05, undefined, 112], ['SOBRE HÁBITOS', 'm0', COR.vermelho, 135]], art: ({t, mola, m}) => (<Camada><Folha x={540} y={1000} w={480} h={500} rot={Math.sin(t * 2) * 4} linhas={10} /><Tique x={760} y={780} x2 s={2} p={mola(m(0))} /></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['DE BOCA EM BOCA', 0.05, undefined, 115], ['VIROU REGRA', 'm0', COR.tinta, 155]], art: ({t}) => (<Camada><Boneco x={250} y={1360} s={0.75} t={t} roupa="camisa" cor={COR.verde} fala expressao="alegre" /><Boneco x={830} y={1360} s={0.75} t={t} fase={2} roupa="camisa" cor={COR.ouro2} expressao="surpreso" />{[0, 1, 2].map((i) => { const k = (t * 0.8 + i / 3) % 1; return <g key={i} transform={`translate(${330 + k * 420} ${760 - Math.sin(k * 3.14) * 90})`} opacity={Math.sin(k * 3.14)}><Placa texto="21" w={150} /></g>; })}</Camada>)},
	{ceu: 'aurora', fase: '', titulo: [['PESQUISADORES', 0.05, undefined, 125], ['DE LONDRES', 'm0', COR.ouro2, 165]], art: ({t}) => (<Camada><Predios y={1330} cor="#22305e" t={t} /><g transform="translate(540 900)"><rect x={-90} y={-200} width={180} height={520} fill="#d9a35a" /><path d="M-110 -200 L0 -330 L110 -200Z" fill="#8a5636" /><circle r={66} cy={-120} fill={COR.creme} /><path d="M0 -120 v-48" stroke={COR.tinta} strokeWidth={10} transform={`rotate(${t * 120} 0 -120)`} /></g></Camada>)},
	{ceu: 'dia', fase: '', numero: {valor: '96', rotulo: 'VOLUNTÁRIOS', sub: 'UM HÁBITO NOVO', y: 280, tam: 280}, art: ({t, mola}) => (<Camada>{Array.from({length: 96}, (_, i) => <g key={i} transform={`translate(${150 + (i % 12) * 71} ${830 + Math.floor(i / 12) * 62 + Math.sin(t * 3 + i) * 4}) scale(${mola(rnd(i) * 0.7)})`}><circle r={18} cy={-18} fill={COR.tinta} /><rect x={-20} y={0} width={40} height={32} rx={14} fill={[COR.vermelho, COR.azul, COR.verde][i % 3]} /></g>)}</Camada>)},
	{ceu: 'verde', fase: '', titulo: [['REPETINDO POR', 0.05, undefined, 135], ['12 SEMANAS', 'm0', COR.tinta, 170]], art: ({t}) => (<Camada><Grade t={t} total={84} cols={12} feitos={Math.floor(t * 50)} /></Camada>)},
	{ceu: 'vermelho', fase: '', tremor: 'm0', raios: COR.ouro, numero: {valor: '66', rotulo: 'EM MÉDIA', sub: 'DIAS', y: 280, tam: 340}, art: ({t}) => (<Camada><Cal y={1070} s={0.6} n={66} t={t} cor={COR.verde} /></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['VARIOU DEMAIS', 0.05, undefined, 130], ['DE 18 A 254', 'm0', COR.vermelho, 170]], art: ({t, mola, m}) => (<Camada><rect x={190} y={1230} width={700} height={14} rx={7} fill={COR.creme} />{[[320, 80, 0, '18'], [740, 480, 1, '254']].map(([x, h, i, r]) => <g key={String(r)}><rect x={Number(x) - 90} y={1230 - Number(h) * mola(m(Number(i)))} width={180} height={Number(h) * mola(m(Number(i)))} rx={24} fill={i ? COR.ouro : '#5fe0c0'} /><Txt x={Number(x)} y={1200 - Number(h) * mola(m(Number(i)))} tam={100} cor={COR.creme}>{String(r)}</Txt></g>)}</Camada>)},
	{ceu: 'dia', fase: '', titulo: [['E TEM UMA', 0.05, undefined, 150], ['BOA NOTÍCIA', 'm0', COR.verde, 165]], art: ({t}) => (<Camada><Colina y={1280} cor="#4f9a5a" semente={6} /><Eu t={t} e="alegre" s={1} /><g transform={`translate(830 760) rotate(${t * 30})`}>{Array.from({length: 10}, (_, i) => <rect key={i} x={-8} y={-130} width={16} height={44} rx={8} fill={COR.ouro} transform={`rotate(${i * 36})`} />)}<circle r={70} fill={COR.ouro} /></g></Camada>)},
	{ceu: 'frio', fase: '', titulo: [['FALHAR UM DIA', 0.05, undefined, 130], ['QUASE NÃO PESOU', 'm0', COR.vermelho, 112]], art: ({t}) => (<Camada><Grade t={t} total={28} cols={7} falha={9} feitos={Math.min(28, 9 + Math.floor(t * 12))} /></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['NÃO DESISTA', 0.05, undefined, 155], ['NO DIA 22', 'm0', COR.tinta, 165]], art: ({t}) => (<Camada><Colina y={1280} cor="#6a3f5a" semente={1} /><Eu x={mix(220, 620, t / 3)} t={t} e="sorriso" anda cor={COR.vermelho} /><Placa x={780} y={780} texto="DIA 22" /></Camada>)},
	{ceu: 'aurora', fase: '', titulo: [['TALVEZ SEJA', 0.05, undefined, 145], ['SÓ O COMEÇO', 'm0', COR.ouro2, 155]], art: ({t}) => (<Camada><rect x={190} y={960} width={700} height={90} rx={45} fill={COR.creme} /><rect x={200} y={970} width={680 * mix(0.2, 0.36, L(t / 2))} height={70} rx={35} fill={COR.verde} /><Txt x={270} y={1150} tam={80} cor={COR.creme}>DIA 22</Txt><Txt x={810} y={1150} tam={80} cor={COR.creme}>DIA 66</Txt></Camada>)},
	{ceu: 'dia', fase: '', titulo: [['QUAL HÁBITO', 0.05, undefined, 145], ['ATÉ MARÇO?', 'm0', COR.vermelho, 165]], art: ({t, mola}) => (<Camada><Eu x={540} t={t} e="alegre" s={0.75} />{[['LER', 230, 800], ['TREINAR', 800, 760], ['ÁGUA', 790, 1050]].map(([tx, x, y], i) => <Placa key={String(tx)} x={Number(x)} y={Number(y) + Math.sin(t * 3 + i) * 14} texto={String(tx)} p={mola(0.2 + i * 0.25)} />)}</Camada>)},
	{ceu: 'vermelho', fase: '', cta: true, linha: 'PARA COMEÇAR O ANO', raios: COR.ouro, art: ({t}) => (<Camada><Cal y={1090} s={0.55} n={1} t={t} cor={COR.verde} topo="JAN" /></Camada>)},
]);

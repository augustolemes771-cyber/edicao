// Cenas do mito-copa1950 (Índia e a Copa de 1950).
import React from 'react';
import {Bola, Boneco, COR, Camada, Chuteira, Colina, Estrelas, Folha, Globo, Janela, Mesa, Navio, Mar, Nuvem, Pe, Placa, Plateia, Poeira, Sala, Tique, Txt, eio, eo, rnd, serie, type Tempo} from '../../pecas/mito';

const INDIA = '#3d8fe0';
const Jogador: React.FC<{x: number; y: number; s?: number; t: number; fase?: number; expr?: 'sorriso' | 'triste' | 'alegre' | 'surpreso' | 'convencido'; anda?: number; capitao?: boolean}> = ({x, y, s = 1, t, fase = 0, expr = 'sorriso', anda = 0, capitao}) => (
	<Boneco x={x} y={y} s={s} t={t} fase={fase} roupa="camisa" cor={INDIA} cor2="#f4f1e8" pele="#b0764e" corCabelo="#1d1420" cabelo={capitao ? 'lado' : 'curto'} barba={capitao ? 'bigode' : undefined} corBarba="#1d1420" expressao={expr} anda={anda} />
);
const Cartola: React.FC<{x: number; y: number; s?: number; t: number; fala?: boolean; braco?: number; expr?: 'bravo' | 'neutro' | 'convencido'}> = ({x, y, s = 1, t, fala, braco = 20, expr = 'neutro'}) => (
	<Boneco x={x} y={y} s={s} t={t} roupa="terno" cor="#2c3f78" cor2="#fff" cabelo="lado" corCabelo="#4a2c22" expressao={expr} fala={fala} bracoD={[braco, 30]} />
);
const Campo: React.FC<{y?: number}> = ({y = 1230}) => (
	<g>
		<rect x={-500} y={y} width={2100} height={1500} fill="#2f8f4a" />
		{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-500} y={y + i * 120} width={2100} height={60} fill="#38a457" />)}
		<ellipse cx={540} cy={y + 130} rx={260} ry={70} fill="none" stroke="#fff" strokeWidth={10} opacity={0.7} />
	</g>
);
const Estadio: React.FC<{t: number}> = ({t}) => (
	<g>
		<Camada k={0.35}>
			<path d="M-300 820 Q540 640 1380 820 V1260 H-300Z" fill="#c9d3e6" />
			<path d="M-300 880 Q540 720 1380 880 V1260 H-300Z" fill="#59558f" />
			{Array.from({length: 150}, (_, i) => <circle key={i} cx={rnd(i) * 1300 - 110} cy={900 + rnd(i + 200) * 320 + Math.sin(t * 6 + i) * 6} r={13} fill={['#ffcf3a', '#fff', '#dc3331', '#3d7fd6'][i % 4]} />)}
		</Camada>
		<Camada k={0.8}><Campo /></Camada>
	</g>
);
const Carta: React.FC<{c: Tempo}> = ({c}) => (
	<g>
		<Folha x={540} y={900} w={640} h={780} rot={-2 + c.t * 0.6}>
			<Txt x={0} y={-290} tam={62}>FEDERAÇÃO INDIANA</Txt>
			{['FALTA DE TEMPO', 'INFORMAÇÃO ATRASADA', 'ESCOLHA DOS JOGADORES'].map((tx, i) => (
				<g key={tx} opacity={c.mola(c.m(i))}><Tique x={-250} y={-150 + i * 160} s={0.7} p={c.mola(c.m(i))} /><Txt x={50} y={-126 + i * 160} tam={48}>{tx}</Txt></g>
			))}
		</Folha>
	</g>
);
const chao = (cor: string) => <path d="M-300 1430 C200 1390 900 1390 1400 1430 V2400 H-300Z" fill={cor} />;

export const pecas = serie('mc', [
	{ceu: 'dia', titulo: [['FICOU FORA DA COPA', -1, undefined, 100], ['POR UM PÉ?', -1, COR.vermelho, 150]], art: ({t}) => (<><Estadio t={t} /><Camada><Pe x={360} y={1500} s={1.25} /><Bola x={760} y={1400 - Math.abs(Math.sin(t * 4)) * 110} s={1.15} rot={t * 90} /></Camada></>)},
	{ceu: 'oficina', tremor: 'm0', titulo: [['TE CONTARAM', 0.1, undefined, 128], ['ERRADO?', 'm0', COR.vermelho, 170]], halo: 950, art: ({t}) => (<><Camada k={0.6}><Sala parede="#6d3150" padrao="losango" yChao={1300} /><Janela x={170} y={790} t={t} s={0.8} cortina="#c9603f" /></Camada><Camada><Boneco x={330} y={1640} s={1.15} t={t} roupa="sueter" cor="#e0a13a" cabelo="careca" barba="bigode" fala olhar={1} bracoD={[80, 50]} /><Boneco x={760} y={1580} s={1.25} t={t} crianca roupa="camisa" cor="#2f9e6b" cabelo="curto" expressao="surpreso" olhar={-1} /><Bola x={760} y={1370} s={0.6} /></Camada></>)},
	{ceu: 'papel', claro: true, raios: COR.vermelho, titulo: [['A HISTÓRIA', 0.1, undefined, 140], ['É ASSIM', 0.3, COR.tinta, 140]], art: ({t}) => (<Camada><Folha x={540} y={1020} w={560} h={600} rot={-3 + t}><g transform="translate(0 40) scale(1.5)"><Bola /></g><Txt x={0} y={230} tam={76}>COPA 1950</Txt></Folha></Camada>)},
	{ceu: 'entardecer', numero: {valor: '1950', rotulo: 'BRASIL'}, art: ({t}) => (<><Estadio t={t} /><Camada k={1.2}><Bola x={120 + t * 260} y={1400 - Math.abs(Math.sin(t * 5)) * 90} s={0.9} rot={t * 300} /></Camada></>)},
	{ceu: 'aurora', titulo: [['A ÍNDIA', 0.1, COR.creme, 150], ['TINHA VAGA', 0.5, COR.verde, 120]], halo: 900, art: ({t}) => (<><Camada k={0.3}><Estrelas t={t} /></Camada><Camada><Globo x={540} y={1010} r={330} giro={120 + t * 30} /><Placa x={720} y={830} texto="ÍNDIA" p={1} /><Placa x={330} y={1200} texto="BRASIL" cor={COR.ouro} /></Camada></>)},
	{ceu: 'dia', titulo: [['SEM', 0.6, undefined, 130], ['CHUTEIRA', 0.9, COR.vermelho, 150]], art: ({t}) => (<><Camada k={0.5}><Nuvem x={200 + t * 30} y={700} /></Camada><Camada k={0.8}><Campo y={1180} /></Camada><Camada><Pe x={300} y={1370} s={1.1} /><Pe x={720} y={1400 - Math.abs(Math.sin(t * 5)) * 50} s={1.1} /><Bola x={900} y={1330} s={0.8} rot={t * 200} /></Camada></>)},
	{ceu: 'teatro', tremor: 'm0', carimbo: {texto: 'PROIBIDO', em: 'm0', y: 520}, halo: 1000, art: ({t}) => (<><Camada k={0.6}><Sala parede="#3a2247" padrao="listra" yChao={1330} /></Camada><Camada><Cartola x={300} y={1700} s={1.35} t={t} braco={95} expr="bravo" fala /><Placa x={300} y={1360} texto="FIFA" w={240} /><g transform="translate(780 1120)"><Chuteira s={1.2} rot={-12 + Math.sin(t * 6) * 3} /></g></Camada></>)},
	{ceu: 'noite', titulo: [['FICOU', 0.1, undefined, 130], ['EM CASA', 0.35, COR.noite3, 150]], art: ({t}) => (<><Camada k={0.3}><Estrelas t={t} /><Colina y={1080} cor="#27336b" /></Camada><Camada k={0.6}><Janela x={540} y={820} w={420} h={400} t={t} cortina="#8a5636" neve={false} /></Camada><Camada><Jogador x={300} y={1600} s={1.15} t={t} expr="triste" /><Jogador x={780} y={1620} s={1.2} t={t} fase={1} expr="triste" /><Bola x={540} y={1400} s={0.8} /></Camada></>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['PARECE PERFEITO', 0.05, undefined, 110]], carimbo: {texto: 'MITO', em: 'm0', y: 900, s: 1.3}, art: ({t}) => (<Camada><Folha x={540} y={960} w={620} h={700} rot={-4 + t * 2}><Txt x={0} y={-200} tam={80}>JOGAR DESCALÇO</Txt><g transform="translate(-60 250) scale(0.8)"><Pe /></g></Folha></Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['DESISTIU', 'm0', COR.verde, 150], ['DIAS ANTES', 1.4, undefined, 110]], halo: 900, art: ({t}) => (<><Camada k={0.6}><Sala parede="#2f5a5c" yChao={1330} padrao="tabua" /></Camada><Camada><Cartola x={560} y={1600} s={1.3} t={t} fala braco={40} /><Placa x={220} y={900} texto="FUTEBOL" /></Camada><Camada k={1.3}><Mesa y={1430} /><Folha x={800} y={1400} w={180} h={130} rot={8} linhas={3} /></Camada></>)},
	{ceu: 'papel', fase: 'verdade', claro: true, raios: COR.verde, art: (c) => (<><Camada><Carta c={c} /></Camada><Camada k={1.3}><Mesa y={1460} /></Camada></>)},
	{ceu: 'teatro', fase: 'verdade', tremor: 'm0', titulo: [['"DESCALÇO"', 0.1, COR.creme, 150]], carimbo: {texto: 'NEM APARECE', em: 'm0', y: 1000, s: 0.85}, halo: 900, art: ({t}) => (<Camada><Folha x={540} y={960} w={580} h={700} rot={2 - t} linhas={14} /></Camada>)},
	{ceu: 'roxo', fase: 'verdade', raios: COR.ouro, titulo: [['TINHA MAIS', 0.05, undefined, 140]], art: ({t}) => (<Camada>{[0, 1, 2].map((i) => <Folha key={i} x={250 + i * 290} y={900 + Math.sin(t * 3 + i) * 24} w={250} h={340} rot={(i - 1) * 8}><Txt x={0} y={50} tam={200} cor={COR.vermelho}>?</Txt></Folha>)}</Camada>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['VIAGEM LONGA', 'm0', COR.tinta, 120], ['E CARA', 'm1', COR.vermelho, 150]], art: ({t}) => (<><Camada k={0.3}><Nuvem x={200 + t * 30} y={700} /><Nuvem x={850 + t * 20} y={620} s={0.7} /></Camada><Camada><Navio x={250 + t * 130} y={1100 + Math.sin(t * 3) * 10} s={1.15} rot={Math.sin(t * 2) * 2} /></Camada><Camada k={1.2}><Mar y={1180} t={t} /></Camada></>)},
	{ceu: 'dia', fase: 'verdade', raios: COR.ouro, titulo: [['OLIMPÍADA', 'm0', COR.ouro2, 140], ['VALIA MAIS', 'm0', undefined, 110]], art: ({t, mola}) => (<><Camada><g transform={`translate(330 ${1050 + Math.sin(t * 3) * 10}) scale(${0.4 + mola(0.2)})`}><path d="M-80 -260 L0 -60 L80 -260 L30 -270 L0 -190 L-30 -270Z" fill={COR.vermelho} /><circle r={140} fill={COR.ouro} /><circle r={100} fill="none" stroke={COR.ouro2} strokeWidth={14} /><Txt x={0} y={40} tam={120} cor={COR.ouro2}>1</Txt></g><Bola x={820} y={1200} s={0.7} rot={t * 40} /></Camada><Camada k={1.3}>{chao('#2f6b5e')}</Camada></>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['E O CAPITÃO?', 0.1, COR.creme, 120]], halo: 1000, art: ({t}) => (<><Camada k={0.6}><Sala parede="#35506a" yChao={1330} /></Camada><Camada><Jogador x={540} y={1800} s={1.7} t={t} capitao expr="convencido" /></Camada></>)},
	{ceu: 'papel', fase: 'verdade', claro: true, tremor: 'm0', etiqueta: {nome: 'SAILEN MANNA', sub: 'SERIA O CAPITÃO'}, carimbo: {texto: 'DESCULPA', em: 'm0', y: 1180, x: 660, s: 0.75}, art: ({t}) => (<><Camada k={0.4}><Poeira t={t} /></Camada><Camada><Jogador x={420} y={1780} s={1.6} t={t} capitao expr="sorriso" /></Camada></>)},
	{ceu: 'aurora', fase: 'verdade', titulo: [['MAS A LENDA', 0.1, undefined, 120], ['TEM UM FUNDO REAL', 0.5, COR.verde, 92]], art: ({t}) => (<><Camada k={0.3}><Estrelas t={t} /></Camada><Camada><Folha x={540} y={1000} w={500} h={520} rot={Math.sin(t * 2) * 4}><g transform="translate(-50 190) scale(0.62)"><Pe /></g></Folha></Camada></>)},
	{ceu: 'entardecer', fase: 'verdade', numero: {valor: '1948', rotulo: 'OLIMPÍADA'}, art: ({t}) => (<><Camada k={0.8}><Campo y={1200} /></Camada><Camada>{[0, 1, 2].map((i) => { const x = -150 + ((t * 170 + i * 380) % 1400); return <g key={i}><Jogador x={x} y={1430} s={0.9} t={t} fase={i} anda={t * 9} expr="alegre" /></g>; })}<Bola x={200 + t * 200} y={1400} s={0.55} rot={t * 400} /></Camada></>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['O BOATO', 0.1, undefined, 140], ['CRESCEU', 0.5, COR.noite2, 140]], art: ({t}) => (<><Camada><Globo x={540} y={1050} r={260} giro={t * 60} />{[0, 1, 2, 3, 4, 5].map((i) => { const k = (t * 0.5 + i / 6) % 1; const a = i * 1.05; return <Placa key={i} x={540 + Math.cos(a) * k * 480} y={1050 + Math.sin(a) * k * 420} s={0.4 + k * 0.6} texto="DESCALÇOS!" />; })}</Camada></>)},
	{ceu: 'papel', fase: 'verdade', claro: true, raios: COR.verde, titulo: [['NÃO FOI O PÉ', 0.1, COR.vermelho, 120]], art: (c) => (<Camada>{['DINHEIRO', 'TEMPO', 'PRIORIDADE'].map((tx, i) => <Placa key={tx} x={540 + Math.sin(c.t * 2 + i) * 12} y={720 + i * 200} s={1.4} texto={tx} cor={[COR.ouro, COR.creme, COR.verde][i]} p={c.mola(c.m(i))} />)}</Camada>)},
	{ceu: 'noite', fase: 'verdade', titulo: [['NUNCA MAIS', 0.2, undefined, 140], ['TÃO PERTO', 0.8, COR.vermelho, 140]], art: ({t, dur}) => (<><Camada k={0.3}><Estrelas t={t} /></Camada><Camada><Globo x={820} y={880} r={190} giro={t * 20} /><Jogador x={320 - eo(t / dur) * 80} y={1560} s={1.2} t={t} expr="triste" /><Bola x={520 + eio(t / dur) * 360} y={1420} s={0.6} rot={t * 250} /></Camada></>)},
	{ceu: 'dia', fase: '', titulo: [['VOCÊ JÁ JOGOU', 0.1, undefined, 110], ['DESCALÇO?', 0.6, COR.vermelho, 160]], art: ({t}) => (<><Camada k={0.4}><Nuvem x={220 + t * 25} y={760} /><Colina y={1140} cor="#4fae66" /></Camada><Camada k={0.8}><rect x={-500} y={1230} width={2100} height={1400} fill="#c98a5a" /></Camada><Camada>{[0, 1].map((i) => <Boneco key={i} x={260 + i * 560} y={1600} s={1.05} t={t} fase={i} crianca roupa="camisa" cor={i ? '#dc3331' : '#3d7fd6'} expressao="alegre" anda={t * 8} />)}<Bola x={540 + Math.sin(t * 3) * 150} y={1420 - Math.abs(Math.sin(t * 6)) * 80} s={0.7} rot={t * 200} /></Camada></>)},
	{ceu: 'vermelho', fase: '', cta: true, raios: COR.ouro, art: ({t}) => (<><Camada><Jogador x={540} y={1840} s={1.35} t={t} expr="alegre" /><Bola x={820} y={1330 - Math.abs(Math.sin(t * 4)) * 90} s={0.8} rot={t * 180} /></Camada><Camada k={1.4}><Plateia t={t} y={1520} /></Camada></>)},
]);

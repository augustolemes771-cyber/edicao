// "Xixi em queimadura de água-viva resolve?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Mar, Nuvem, Placa, Tique, Txt, eo, mix, serie} from '../../pecas/mito';

const Sol: React.FC<{t: number}> = ({t}) => (
	<g transform={`translate(850 720) rotate(${t * 14})`}>{Array.from({length: 10}, (_, i) => <rect key={i} x={-8} y={-130} width={16} height={44} rx={8} fill={COR.ouro} transform={`rotate(${i * 36})`} />)}<circle r={72} fill={COR.ouro} /></g>
);
const Agua: React.FC<{x: number; y: number; t: number; s?: number; caravela?: boolean}> = ({x, y, t, s = 1, caravela}) => (
	<g transform={`translate(${x} ${y + Math.sin(t * 2.4) * 22}) scale(${s})`}>
		{Array.from({length: 7}, (_, i) => <path key={i} d={`M${-105 + i * 35} 0 q${Math.sin(t * 3 + i) * 40} 90 0 170 q${-Math.sin(t * 3 + i) * 40} 80 0 ${caravela ? 190 : 130}`} stroke={caravela ? '#6a5ad8' : '#ffb3d1'} strokeWidth={14} fill="none" strokeLinecap="round" />)}
		{caravela
			? <><path d="M-170 10 C-150 -200 120 -220 190 -30 C100 20 -80 30 -170 10Z" fill="#8f7cf0" opacity={0.95} /><path d="M-110 -90 C-20 -170 90 -160 140 -80" stroke="#ff8fc0" strokeWidth={16} fill="none" /></>
			: <><path d="M-150 10 C-150 -200 150 -200 150 10 C90 -20 60 30 0 0 C-60 30 -90 -20 -150 10Z" fill="#ff8fb8" opacity={0.92} /><circle cx={-50} cy={-70} r={16} fill={COR.tinta} /><circle cx={50} cy={-70} r={16} fill={COR.tinta} /><ellipse cx={-70} cy={-120} rx={34} ry={18} fill="#fff" opacity={0.45} /></>}
	</g>
);
const Areia: React.FC<{y?: number}> = ({y = 1200}) => <rect x={-300} y={y} width={1700} height={900} fill="#e9d3a8" />;
const Frasco: React.FC<{x: number; y: number; s?: number; nome: string; cor: string}> = ({x, y, s = 1, nome, cor}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-30} y={-190} width={60} height={60} rx={10} fill={COR.tinta} /><rect x={-95} y={-135} width={190} height={300} rx={50} fill={cor} /><rect x={-95} y={-40} width={190} height={110} fill={COR.creme} /><Txt x={0} y={35} tam={52}>{nome}</Txt></g>
);
const Gotas: React.FC<{x: number; y: number; t: number; cor: string; n?: number}> = ({x, y, t, cor, n = 8}) => (
	<g>{Array.from({length: n}, (_, i) => { const k = (t * 1.3 + i / n) % 1; return <ellipse key={i} cx={x + Math.sin(i * 7) * 40 + k * 60} cy={y + k * 240} rx={11} ry={18} fill={cor} opacity={1 - k * 0.5} />; })}</g>
);
const Vitima: React.FC<{t: number; x?: number; e?: 'triste' | 'surpreso' | 'alegre' | 'desconfiado' | 'sorriso'}> = ({t, x = 540, e = 'triste'}) => (
	<Boneco x={x} y={1360} s={0.95} t={t} roupa="camisa" cor="#2a8260" expressao={e} bracoE={[50, 60]} bracoD={[20, 10]} />
);

export const pecas = serie('magv', [
	{ceu: 'dia', titulo: [['XIXI NA', -1, undefined, 140], ['QUEIMADURA?', -1, COR.vermelho, 130]], art: ({t}) => (<><Camada k={0.4}><Sol t={t} /></Camada><Camada><Mar y={1150} t={t} /><Agua x={540} y={900} t={t} s={mix(1, 1.45, eo(t / 1.5))} /></Camada></>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['TE CONTARAM', 0.05, undefined, 128], ['É SÓ URINAR', 'm0', COR.tinta, 135]], art: ({t}) => (<Camada><Areia /><Vitima t={t} e="surpreso" /><Placa x={540} y={740} texto="XIXI CURA?" /></Camada>)},
	{ceu: 'entardecer', titulo: [['TODO MUNDO', 0.05, undefined, 130], ['JÁ OUVIU', 'm0', COR.vermelho, 150]], art: ({t}) => (<Camada><Areia /><Boneco x={260} y={1350} s={0.8} t={t} roupa="vestido" cor="#8a4fa0" cabelo="coque" fala bracoD={[100, 30]} /><Vitima t={t} x={580} e="desconfiado" /><Boneco x={880} y={1350} s={0.8} t={t} fase={2} roupa="camisa" cor="#dc3331" fala /></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, carimbo: {texto: 'MITO', em: 'm0', y: 960, s: 1.6}, titulo: [['MAS ESTÁ', 0.05, undefined, 150]], art: ({t}) => (<Camada><Agua x={540} y={1000} t={t} s={1.3} /></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, tremor: 'm0', titulo: [['BOMBEIROS:', 0.05, undefined, 140], ['URINA NÃO', 'm0', COR.vermelho, 150]], art: ({t, mola, m}) => (<Camada><Boneco x={540} y={1360} t={t} roupa="casaco" cor="#c42a2a" expressao="bravo" fala bracoD={[110, 40]} /><Tique x={820} y={800} x2 s={1.6} p={mola(m(0))} /></Camada>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['PODE IRRITAR', 0.05, undefined, 130], ['AINDA MAIS', 'm0', COR.vermelho, 140]], art: ({t}) => (<Camada><Vitima t={t} /><circle cx={420} cy={1010} r={60 + Math.sin(t * 9) * 16} fill={COR.vermelho} opacity={0.75} /><Agua x={830} y={780} t={t} s={0.7} /></Camada>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['ÁGUA DOCE', 0.05, undefined, 140], ['TAMBÉM NÃO', 'm0', COR.vermelho, 130]], art: ({t, mola, m}) => (<Camada><Frasco x={540} y={1010} s={1.3} nome="DOCE" cor="#5fb8e8" /><Gotas x={430} y={700} t={t} cor="#bfe6ff" /><Tique x={760} y={780} x2 s={1.5} p={mola(m(0))} /></Camada>)},
	{ceu: 'noite', fase: 'verdade', titulo: [['GELO E', 0.05, undefined, 150], ['ÁLCOOL: NÃO', 'm0', COR.vermelho, 130]], art: ({t, mola, m}) => (<Camada><g transform={`translate(300 1030) rotate(${Math.sin(t * 3) * 8})`}><rect x={-120} y={-120} width={240} height={240} rx={40} fill="#cfefff" opacity={0.95} /><rect x={-85} y={-85} width={70} height={30} rx={14} fill="#fff" /></g><Frasco x={780} y={1030} nome="ÁLCOOL" cor="#5a7ad0" /><Tique x={300} y={780} x2 s={1.3} p={mola(0.2)} /><Tique x={780} y={780} x2 s={1.3} p={mola(m(0))} /></Camada>)},
	{ceu: 'dia', fase: 'verdade', titulo: [['SAIA DO MAR', 0.05, undefined, 130], ['CHAME AJUDA', 'm0', COR.vermelho, 130]], art: ({t}) => (<Camada><Mar y={950} t={t} /><Areia y={1190} /><Vitima t={t} x={330} e="surpreso" /><Boneco x={770} y={1340} s={0.95} t={t} roupa="camisa" cor="#dc3331" expressao="sorriso" bracoE={[120, 20]} /><Placa x={770} y={1180} texto="SALVA-VIDAS" /></Camada>)},
	{ceu: 'verde', fase: 'verdade', titulo: [['VINAGRE', 0.05, undefined, 160], ['10 MINUTOS', 'm0', COR.ouro2, 150]], art: ({t}) => (<Camada><g transform={`rotate(${-18 + Math.sin(t * 3) * 6} 540 1000)`}><Frasco x={540} y={1000} s={1.4} nome="VINAGRE" cor="#e0a93a" /></g><Gotas x={330} y={880} t={t} cor="#ffe08a" /></Camada>)},
	{ceu: 'aurora', fase: 'verdade', titulo: [['ÁGUA DO MAR', 0.05, undefined, 130], ['SEM ESFREGAR', 'm0', COR.vermelho, 125]], art: ({t}) => (<Camada><Mar y={1140} t={t} /><Frasco x={540} y={860} nome="MAR" cor="#1f7ab8" /><Gotas x={480} y={960} t={t} cor="#bfe6ff" n={12} /></Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['SOBROU TENTÁCULO?', 0.05, undefined, 96], ['USE PINÇA', 'm0', COR.ouro2, 160]], art: ({t, passo, m}) => (<Camada><rect x={-200} y={1120} width={1480} height={700} fill="#e8a070" /><path d={`M300 1150 q80 -60 160 0 t160 0`} stroke="#ff8fb8" strokeWidth={22} fill="none" transform={`translate(${passo(m(0), 1) * 160} ${-passo(m(0), 1) * 230})`} /><g transform={`translate(${mix(880, 660, passo(0.1, 0.7)) + passo(m(0), 1) * 160} ${mix(700, 1080, passo(0.1, 0.7)) - passo(m(0), 1) * 230}) rotate(${Math.sin(t * 5) * 3})`}><path d="M0 0 L220 -230 M30 30 L250 -190" stroke="#dbe3f3" strokeWidth={30} strokeLinecap="round" /></g></Camada>)},
	{ceu: 'vermelho', fase: 'verdade', tremor: 'm0', raios: COR.creme, titulo: [['A VIRADA:', 0.05, undefined, 140], ['A CARAVELA', 'm0', COR.tinta, 150]], art: ({t}) => (<Camada><Mar y={1140} t={t} /><Agua x={540} y={920} t={t} s={1.35} caravela /></Camada>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['NELA, VINAGRE', 0.05, undefined, 120], ['PODE PIORAR', 'm0', COR.vermelho, 140]], art: ({t, mola, m}) => (<Camada><Agua x={350} y={920} t={t} caravela /><Frasco x={780} y={1010} nome="VINAGRE" cor="#e0a93a" /><Tique x={780} y={760} x2 s={1.6} p={mola(m(0))} /></Camada>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['NÃO SABE O BICHO?', 0.05, undefined, 100], ['SÓ ÁGUA DO MAR', 'm0', COR.vermelho, 115]], art: ({t}) => (<Camada><Mar y={1180} t={t} /><Agua x={230} y={820} t={t} s={0.6} /><Agua x={850} y={830} t={t + 1} s={0.6} caravela /><Txt x={540} y={900} tam={240 + t * 15} cor={COR.creme}>?</Txt></Camada>)},
	{ceu: 'vermelho', fase: 'verdade', tremor: 'm0', numero: {valor: '193', rotulo: 'BOMBEIROS', sub: 'FEBRE, FALTA DE AR, CONFUSÃO', y: 280, tam: 280}, art: ({t}) => (<Camada><g transform={`translate(540 1090) rotate(${Math.sin(t * 22) * 6}) scale(1.2)`}><rect x={-90} y={-150} width={180} height={300} rx={34} fill={COR.tinta} /><rect x={-72} y={-120} width={144} height={220} fill="#2f9e6b" /><Txt x={0} y={20} tam={90} cor="#fff">193</Txt></g></Camada>)},
	{ceu: 'verde', fase: '', titulo: [['JÁ TE MANDARAM', 0.05, undefined, 110], ['FAZER XIXI?', 'm0', COR.vermelho, 135]], art: ({t}) => (<Camada><Areia /><Vitima t={t} e="desconfiado" /><Agua x={850} y={760} t={t} s={0.6} /></Camada>)},
	{ceu: 'vermelho', fase: '', cta: true, raios: COR.ouro, art: ({t}) => (<Camada><Mar y={1200} t={t} /><Agua x={540} y={1010} t={t} s={0.8} /></Camada>)},
]);

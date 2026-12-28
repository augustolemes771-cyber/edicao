// "Café corta a bebedeira?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, Carro, COR, Camada, Fogos, Mesa, Placa, Taca, Tique, Txt, Zzz, mix, serie} from '../../pecas/mito';

const Xicara: React.FC<{x: number; y: number; t: number; s?: number; rot?: number}> = ({x, y, t, s = 1, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		{[0, 1, 2].map((i) => <path key={i} d={`M${-60 + i * 60} -130 q${30 * Math.sin(t * 4 + i)} -50 0 -100 q${-30 * Math.sin(t * 4 + i)} -50 0 -100`} stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.55} />)}
		<ellipse cy={150} rx={210} ry={40} fill="#e6edf9" />
		<path d="M130 -60 C250 -70 250 80 110 90" stroke="#f4f7ff" strokeWidth={38} fill="none" />
		<path d="M-150 -100 H150 C150 60 90 150 0 150 C-90 150 -150 60 -150 -100Z" fill="#f4f7ff" />
		<path d="M60 -100 H150 C150 60 90 150 0 150 C90 100 100 0 60 -100Z" fill="#000" opacity={0.12} />
		<ellipse cy={-100} rx={150} ry={34} fill="#5a3320" />
	</g>
);
const Rato: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d={`M-130 30 q-90 ${20 + Math.sin(t * 5) * 30} -150 -30`} stroke="#d98a9a" strokeWidth={16} fill="none" strokeLinecap="round" />
		<ellipse rx={150} ry={95} fill="#c9d3e6" />
		<circle cx={130} cy={-30} r={76} fill="#c9d3e6" /><circle cx={105} cy={-105} r={40} fill="#d98a9a" />
		<circle cx={160} cy={-45} r={14} fill={COR.tinta} /><circle cx={208} cy={-20} r={14} fill="#d98a9a" />
	</g>
);
const Pessoa: React.FC<{x: number; t: number; e: 'alegre' | 'sorriso' | 'surpreso' | 'desconfiado' | 'triste' | 'neutro'; s?: number; rot?: number; cafe?: boolean}> = ({x, t, e, s = 0.95, rot = 0, cafe}) => (
	<g transform={`rotate(${rot} ${x} 1360)`}><Boneco x={x} y={1360} s={s} t={t} cor="#3f5aa0" expressao={e} bracoD={cafe ? [70, 90] : [14, 6]} maoD={cafe ? <Xicara x={0} y={0} t={t} s={0.25} /> : undefined} /></g>
);

export const pecas = serie('mcaf', [
	{ceu: 'oficina', titulo: [['CAFÉ CURA', -1, undefined, 150], ['BEBEDEIRA?', -1, COR.vermelho, 160]], art: ({t}) => (<Camada><Xicara x={540} y={1040} t={t} s={mix(1.3, 1.55, t / 3)} rot={Math.sin(t * 3) * 3} /></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['TE CONTARAM', 0.05, undefined, 128], ['FICA SÓBRIO', 'm0', COR.tinta, 140]], art: ({t}) => (<Camada><Pessoa x={540} t={t} e="alegre" cafe /></Camada>)},
	{ceu: 'noite', titulo: [['TRUQUE DA', 0.05, undefined, 150], ['VIRADA', 'm0', COR.ouro2, 190]], art: ({t}) => (<Camada><Fogos t={t} /><Taca x={300} y={1180} s={1.3} rot={-10 + Math.sin(t * 3) * 6} /><Xicara x={760} y={1090} t={t} s={0.8} /></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, carimbo: {texto: 'MITO', em: 'm0', y: 960, s: 1.6}, titulo: [['MAS ESTÁ', 0.05, undefined, 150]], art: ({t}) => (<Camada><Xicara x={540} y={1080} t={t} s={1.3} rot={Math.sin(t * 30) * 2} /></Camada>)},
	{ceu: 'dia', fase: 'verdade', titulo: [['CAFEÍNA TIRA', 0.05, undefined, 130], ['UM POUCO DO SONO', 'm0', COR.vermelho, 105]], art: ({t}) => (<Camada><Pessoa x={540} t={t} e="surpreso" cafe /><Zzz x={720} y={800} t={t} s={1.2} /></Camada>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['MAS O ÁLCOOL', 0.05, undefined, 130], ['CONTINUA LÁ', 'm0', COR.vermelho, 140]], art: ({t}) => (<Camada><Taca x={540} y={1150 + Math.sin(t * 2) * 12} s={2} rot={Math.sin(t * 2) * 5} /></Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['DECISÃO E', 0.05, undefined, 140], ['REFLEXO: RUINS', 'm0', COR.ouro2, 120]], art: ({t}) => (<Camada><Pessoa x={540} t={t} e="triste" rot={Math.sin(t * 2.5) * 7} />{[0, 1, 2].map((i) => <Txt key={i} x={540 + Math.cos(t * 3 + i * 2.1) * 180} y={700 + Math.sin(t * 3 + i * 2.1) * 50} tam={90} cor={COR.ouro}>★</Txt>)}</Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['QUEM AVISA:', 0.05, undefined, 130], ['NIAAA (EUA)', 'm0', COR.vermelho, 145]], art: ({t}) => (<Camada><rect x={230} y={850} width={620} height={60} fill={COR.tinta} /><path d="M220 850 L540 690 L860 850Z" fill="#3f5aa0" />{[290, 420, 610, 740].map((x) => <rect key={x} x={x} y={910} width={50} height={270} fill="#3f5aa0" />)}<rect x={220} y={1180} width={640} height={50} fill={COR.tinta} /><Placa x={540} y={1040 + Math.sin(t * 2) * 10} texto="PESQUISA" /></Camada>)},
	{ceu: 'frio', fase: 'verdade', numero: {valor: '2009', rotulo: 'TESTE', sub: 'EM CAMUNDONGOS', y: 280, tam: 280}, art: ({t}) => (<Camada><Rato x={520 + Math.sin(t * 2) * 60} y={1100} t={t} s={1.1} /></Camada>)},
	{ceu: 'verde', fase: 'verdade', titulo: [['COM CAFEÍNA', 0.05, undefined, 140], ['MAIS ALERTA', 'm0', COR.ouro2, 145]], art: ({t}) => (<Camada><Rato x={400 + ((t * 160) % 260)} y={1110} t={t * 2} s={1} /><Xicara x={240} y={840} t={t} s={0.6} /></Camada>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['MAS AINDA', 0.05, undefined, 140], ['SEM APRENDER', 'm0', COR.vermelho, 135]], art: ({t}) => (<Camada><Rato x={480} y={1130} t={t * 0.4} s={1.1} /><Txt x={720} y={880 + Math.sin(t * 3) * 25} tam={220} cor={COR.creme}>?</Txt></Camada>)},
	{ceu: 'vermelho', fase: 'verdade', tremor: 'm0', raios: COR.creme, titulo: [['AÍ MORA', 0.05, undefined, 150], ['O PERIGO', 'm0', COR.tinta, 170]], art: ({t}) => (<Camada><path d={`M540 ${800 - Math.sin(t * 5) * 14} L820 1220 H260Z`} fill={COR.ouro} /><Txt x={540} y={1170} tam={260}>!</Txt></Camada>)},
	{ceu: 'entardecer', fase: 'verdade', titulo: [['ACHA QUE', 0.05, undefined, 150], ['ESTÁ BEM', 'm0', COR.ouro2, 160]], art: ({t, mola, m}) => (<Camada><Pessoa x={540} t={t} e="alegre" /><Tique x={800} y={780} s={1.4} p={mola(m(0))} /></Camada>)},
	{ceu: 'noite', fase: 'verdade', tremor: 'm0', titulo: [['ACORDADA', 0.05, undefined, 160], ['NÃO É SÓBRIA', 'm0', COR.vermelho, 135]], art: ({t}) => (<Camada><Pessoa x={540} t={t} e="surpreso" rot={Math.sin(t * 2.5) * 6} cafe /></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['NÃO EXISTE', 0.05, undefined, 140], ['ATALHO', 'm0', COR.vermelho, 190]], art: ({t, mola, m}) => (<Camada><Xicara x={540} y={1070} t={t} s={1.1} /><Tique x={760} y={800} x2 s={1.6} p={mola(m(0))} /></Camada>)},
	{ceu: 'aurora', fase: 'verdade', titulo: [['O QUE RESOLVE', 0.05, undefined, 120], ['É TEMPO', 'm0', COR.ouro2, 180]], art: ({t}) => (<Camada><circle cx={540} cy={960} r={290} fill={COR.creme} /><circle cx={540} cy={960} r={250} fill="#fff" /><path d="M540 960 V760" stroke={COR.tinta} strokeWidth={22} strokeLinecap="round" transform={`rotate(${t * 220} 540 960)`} /><path d="M540 960 V830" stroke={COR.vermelho} strokeWidth={28} strokeLinecap="round" transform={`rotate(${t * 40} 540 960)`} /></Camada>)},
	{ceu: 'vermelho', fase: 'verdade', titulo: [['O FÍGADO TEM', 0.05, undefined, 130], ['O RITMO DELE', 'm0', COR.tinta, 130]], art: ({t}) => (<Camada><g transform={`translate(540 960) scale(${1 + Math.sin(t * 3) * 0.04})`}><path d="M-300 -60 C-240 -220 140 -220 300 -100 C320 10 180 40 80 60 C0 190 -180 220 -260 140 C-310 80 -320 0 -300 -60Z" fill="#8a3a2a" /><path d="M-230 -80 C-140 -150 60 -160 180 -110" stroke="#c9674a" strokeWidth={26} fill="none" strokeLinecap="round" /></g></Camada>)},
	{ceu: 'noite', fase: 'verdade', tremor: 'm0', titulo: [['BEBEU?', 0.05, undefined, 180], ['NÃO DIRIJA', 'm0', COR.vermelho, 150]], art: ({t, mola, m}) => (<Camada><Carro x={580} y={1220} t={t} s={1} /><Tique x={540} y={780} x2 s={2} p={mola(m(0))} /></Camada>)},
	{ceu: 'verde', fase: 'verdade', titulo: [['CARRO OU', 0.05, undefined, 150], ['CARONA', 'm0', COR.ouro2, 180]], art: ({t}) => (<Camada><Carro x={mix(150, 640, Math.min(1, t / 2.4))} y={1210} t={t} s={1.1} cor="#d9a92f" /><Placa x={540} y={760 + Math.sin(t * 3) * 12} texto="OU DURMA AÍ" /></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['JÁ TE DERAM', 0.05, undefined, 130], ['ESSE CAFÉ?', 'm0', COR.vermelho, 150]], art: ({t}) => (<Camada><Mesa y={1220} /><Xicara x={540} y={1020} t={t} s={1.3} /></Camada>)},
	{ceu: 'vermelho', fase: '', cta: true, raios: COR.ouro, art: ({t}) => (<Camada><Xicara x={540} y={1100} t={t} s={0.8} rot={Math.sin(t * 3) * 5} /></Camada>)},
]);

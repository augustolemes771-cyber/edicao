// "Roupa preta esquenta mais?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Colina, Folha, Placa, Tique, Txt, mix, serie} from '../../pecas/mito';

const PRETO = '#241c30';
const BRANCO = '#f4efe2';
const Sol: React.FC<{t: number; x?: number; y?: number; s?: number}> = ({t, x = 870, y = 700, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<g transform={`rotate(${t * 20})`}>{Array.from({length: 12}, (_, i) => <rect key={i} x={-9} y={-165} width={18} height={50} rx={9} fill={COR.ouro} transform={`rotate(${i * 30})`} />)}</g>
		<circle r={95} fill={COR.ouro} /><circle r={70} fill="#ffe27a" />
	</g>
);
const Dunas: React.FC = () => (<g><Colina y={1140} cor="#e0a85a" semente={3} /><Colina y={1260} cor="#c98a42" semente={5} /></g>);
const Manto: React.FC<{x: number; t: number; cor: string; s?: number; e?: 'sorriso' | 'surpreso' | 'triste' | 'alegre' | 'neutro' | 'desconfiado'; fase?: number}> = ({x, t, cor, s = 0.88, e = 'sorriso', fase = 0}) => (
	<Boneco x={x} y={1360} s={s} t={t} fase={fase} roupa="casaco" cor={cor} cor2={cor} cabelo="curto" expressao={e} bracoD={[35, 10]} bracoE={[35, 10]} />
);
const Ar: React.FC<{x: number; t: number}> = ({x, t}) => (
	<g>{Array.from({length: 8}, (_, i) => {
		const k = (t * 0.8 + i / 8) % 1;
		return <path key={i} d={`M${x + (i % 2 ? 1 : -1) * (110 - k * 50)} ${1320 - k * 560} q${24 * Math.sin(t * 5 + i)} -40 0 -80`} stroke="#8fe0ff" strokeWidth={16} fill="none" strokeLinecap="round" opacity={Math.sin(k * 3.14)} />;
	})}</g>
);
const Camiseta: React.FC<{x: number; y: number; s?: number; cor?: string; rot?: number}> = ({x, y, s = 1, cor = PRETO, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<path d="M-90 -200 Q0 -140 90 -200 L250 -110 L190 20 L130 -10 V220 H-130 V-10 L-190 20 L-250 -110Z" fill={cor} stroke={COR.creme} strokeWidth={10} strokeLinejoin="round" />
	</g>
);

export const pecas = serie('mpre', [
	{ceu: 'dia', titulo: [['PRETO ESQUENTA', -1, undefined, 115], ['MAIS?', -1, COR.vermelho, 200]], art: ({t}) => (<Camada><Sol t={t} /><Dunas /><Manto x={540} t={t} cor={PRETO} s={mix(0.92, 1, t / 3)} /></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['TE CONTARAM', 0.05, undefined, 128], ['VAI PASSAR MAL', 'm0', COR.tinta, 118]], art: ({t}) => (<Camada><Sol t={t} s={1.2} /><Manto x={480} t={t} cor={PRETO} e="triste" />{[0, 1, 2].map((i) => { const k = (t + i / 3) % 1; return <ellipse key={i} cx={600 + i * 30} cy={800 + k * 200} rx={15} ry={24} fill="#8fe0ff" opacity={1 - k} />; })}</Camada>)},
	{ceu: 'entardecer', titulo: [['PRETO ABSORVE', 0.05, undefined, 120], ['MAIS LUZ', 'm0', COR.ouro2, 170]], art: ({t}) => (<Camada><Sol t={t} x={540} y={720} s={0.9} />{[380, 540, 700].map((x, i) => <path key={x} d={`M540 820 L${x} 990`} stroke={COR.ouro} strokeWidth={20} strokeDasharray="30 30" strokeDashoffset={-t * 180 + i * 10} />)}<Camiseta x={540} y={1100} s={0.9} /></Camada>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['MAS NÃO É', 0.05, undefined, 150], ['A HISTÓRIA TODA', 'm0', COR.vermelho, 115]], art: ({t}) => (<Camada><Folha x={540} y={960} w={440} h={520} rot={Math.sin(t * 2) * 4} linhas={6} /><Txt x={540} y={1150} tam={220}>...</Txt></Camada>)},
	{ceu: 'dia', fase: 'verdade', titulo: [['CIENTISTAS NO', 0.05, undefined, 120], ['NEGUEV', 'm0', COR.vermelho, 180]], art: ({t}) => (<Camada><Sol t={t} /><Dunas /><Boneco x={mix(200, 520, t / 3)} y={1360} s={0.8} t={t} roupa="casaco" cor="#f4f7ff" cor2="#3f5aa0" oculos anda={t * 8} expressao="sorriso" /></Camada>)},
	{ceu: 'entardecer', fase: 'verdade', titulo: [['MEIA HORA', 0.05, undefined, 150], ['SOL DE MEIO-DIA', 'm0', COR.ouro2, 110]], art: ({t}) => (<Camada><circle cx={540} cy={960} r={280} fill={COR.creme} /><path d={`M540 960 L540 700 A260 260 0 0 1 540 ${960 + 260 * Math.min(1, t / 2)}Z`} fill={COR.ouro} /><path d="M540 960 V720" stroke={COR.tinta} strokeWidth={20} strokeLinecap="round" transform={`rotate(${Math.min(180, t * 90)} 540 960)`} /><Txt x={540} y={1300} tam={90} cor={COR.creme}>30 MIN</Txt></Camada>)},
	{ceu: 'dia', fase: 'verdade', titulo: [['MANTO PRETO', 0.05, undefined, 135], ['E BRANCO', 'm0', COR.vermelho, 165]], art: ({t}) => (<Camada><Sol t={t} x={540} y={680} s={0.7} /><Dunas /><Manto x={300} t={t} cor={PRETO} /><Manto x={780} t={t} cor={BRANCO} fase={1.5} /></Camada>)},
	{ceu: 'verde', fase: 'verdade', tremor: 'm0', raios: COR.creme, titulo: [['CALOR NO CORPO', 0.05, undefined, 115], ['QUASE IGUAL', 'm0', COR.tinta, 150]], art: ({t, mola}) => (<Camada>{[300, 780].map((x, i) => <g key={x}><rect x={x - 70} y={700} width={140} height={520} rx={70} fill="#fff" /><rect x={x - 40} y={1190 - 360 * mola(0.3)} width={80} height={360 * mola(0.3)} rx={40} fill={COR.vermelho} /><Txt x={x} y={1310} tam={80} cor={COR.creme}>{i ? 'BRANCO' : 'PRETO'}</Txt></g>)}<Txt x={540} y={1000 + Math.sin(t * 3) * 14} tam={240} cor={COR.ouro}>≈</Txt></Camada>)},
	{ceu: 'noite', fase: 'verdade', numero: {valor: '1980', rotulo: 'REVISTA NATURE', sub: 'O ESTUDO', y: 280, tam: 280}, art: ({t}) => (<Camada><Folha x={540} y={1040} w={440} h={420} rot={Math.sin(t * 2) * 3} linhas={5}><Txt x={0} y={150} tam={100} cor={COR.vermelho}>NATURE</Txt></Folha></Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['O SEGREDO', 0.05, undefined, 150], ['É O FORMATO', 'm0', COR.ouro2, 140]], art: ({t}) => (<Camada><Manto x={540} t={t} cor={PRETO} s={1} e="desconfiado" /><Txt x={820} y={820 + Math.sin(t * 3) * 30} tam={200} cor={COR.creme}>?</Txt></Camada>)},
	{ceu: 'dia', fase: 'verdade', titulo: [['MANTO LARGO', 0.05, undefined, 135], ['E SOLTO', 'm0', COR.vermelho, 180]], art: ({t}) => (<Camada><Dunas /><g transform={`translate(540 0) scale(${1.25 + Math.sin(t * 3) * 0.05} 1) translate(-540 0)`}><Manto x={540} t={t} cor={PRETO} s={1} /></g><Txt x={220} y={1060} tam={160} cor={COR.tinta}>←</Txt><Txt x={860} y={1060} tam={160} cor={COR.tinta}>→</Txt></Camada>)},
	{ceu: 'vermelho', fase: 'verdade', titulo: [['POR FORA', 0.05, undefined, 160], ['ESQUENTA MAIS', 'm0', COR.tinta, 125]], art: ({t}) => (<Camada><Sol t={t} s={1.1} /><circle cx={540} cy={1060} r={300 + Math.sin(t * 5) * 20} fill={COR.ouro} opacity={0.3} /><Manto x={540} t={t} cor={PRETO} s={1} e="neutro" /></Camada>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['O AR POR BAIXO', 0.05, undefined, 118], ['LEVA O CALOR', 'm0', COR.vermelho, 135]], art: ({t}) => (<Camada><Manto x={540} t={t} cor={PRETO} s={1} e="alegre" /><Ar x={540} t={t} /></Camada>)},
	{ceu: 'aurora', fase: 'verdade', titulo: [['UMA PEQUENA', 0.05, undefined, 135], ['CHAMINÉ', 'm0', COR.ouro2, 180]], art: ({t}) => (<Camada><path d="M400 1230 L450 720 H630 L680 1230Z" fill={PRETO} stroke={COR.creme} strokeWidth={10} />{Array.from({length: 7}, (_, i) => { const k = (t * 0.9 + i / 7) % 1; return <path key={i} d={`M${500 + (i % 3) * 40} ${1240 - k * 640} v-70`} stroke="#8fe0ff" strokeWidth={18} strokeLinecap="round" opacity={Math.sin(k * 3.14)} />; })}</Camada>)},
	{ceu: 'vermelho', fase: 'verdade', tremor: 'm0', raios: COR.creme, titulo: [['MAS', 0.05, undefined, 170], ['ATENÇÃO', 'm0', COR.tinta, 180]], art: ({t}) => (<Camada><path d={`M540 ${800 - Math.sin(t * 5) * 14} L820 1220 H260Z`} fill={COR.ouro} /><Txt x={540} y={1170} tam={260}>!</Txt></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['CAMISETA JUSTA', 0.05, undefined, 115], ['NÃO ENTROU', 'm0', COR.vermelho, 150]], art: ({t, mola, m}) => (<Camada><Camiseta x={540} y={1000} s={1.2} rot={Math.sin(t * 2) * 4} /><Tique x={820} y={760} x2 s={1.6} p={mola(m(0))} /></Camada>)},
	{ceu: 'noite', fase: 'verdade', titulo: [['O JEITO DA ROUPA', 0.05, undefined, 108], ['TAMBÉM PESA', 'm0', COR.ouro2, 140]], art: ({t}) => (<Camada><Manto x={300} t={t} cor={PRETO} /><Camiseta x={780} y={1050} s={0.8} rot={Math.sin(t * 2) * 4} /></Camada>)},
	{ceu: 'dia', fase: 'verdade', titulo: [['FOLGADA, SOMBRA', 0.05, undefined, 110], ['E ÁGUA', 'm0', COR.vermelho, 190]], art: ({t}) => (<Camada><Sol t={t} /><Dunas /><path d="M140 900 Q360 640 580 900Z" fill={COR.vermelho} /><rect x={352} y={890} width={16} height={380} fill={COR.madeira2} /><Manto x={360} t={t} cor={BRANCO} s={0.6} /><g transform={`translate(760 ${1080 + Math.sin(t * 3) * 14})`}><rect x={-80} y={-150} width={160} height={300} rx={60} fill="#8fe0ff" /><rect x={-40} y={-200} width={80} height={60} rx={14} fill={COR.tinta} /></g></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['VOCÊ USA PRETO', 0.05, undefined, 120], ['NO VERÃO?', 'm0', COR.vermelho, 160]], art: ({t}) => (<Camada><Sol t={t} /><Camiseta x={540} y={1020} s={1.15} rot={Math.sin(t * 3) * 5} /><Placa x={540} y={750} texto="COMENTA" /></Camada>)},
	{ceu: 'vermelho', fase: '', cta: true, raios: COR.ouro, art: ({t}) => (<Camada><Manto x={540} t={t} cor={PRETO} s={0.6} /></Camada>)},
]);

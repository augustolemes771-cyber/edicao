// "Número atrasado na Mega" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Folha, Placa, Plateia, Tique, Txt, mix, serie} from '../../pecas/mito';

const Bolinha: React.FC<{x: number; y: number; n: string; s?: number; cor?: string; rot?: number}> = ({x, y, n, s = 1, cor = '#2f9e5a', rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<circle r={100} fill={cor} />
		<path d="M0 100 A100 100 0 0 0 70 -70 A130 130 0 0 1 0 100Z" fill="#000" opacity={0.18} />
		<circle r={62} fill="#fff" />
		<Txt x={0} y={30} tam={88}>{n}</Txt>
		<ellipse cx={-40} cy={-62} rx={24} ry={13} fill="#fff" opacity={0.45} transform="rotate(-32 -40 -62)" />
	</g>
);
const Globo: React.FC<{t: number; y?: number; vel?: number}> = ({t, y = 930, vel = 2}) => (
	<g>
		<circle cx={540} cy={y} r={300} fill="#bfe6ff" opacity={0.18} stroke="#e6edf9" strokeWidth={16} />
		{Array.from({length: 14}, (_, i) => {
			const a = i * 2.4 + t * vel * (i % 2 ? 1 : -0.7);
			const r = 60 + ((i * 53) % 180);
			return <Bolinha key={i} x={540 + Math.cos(a) * r} y={y + Math.sin(a) * r} n={String(((i * 17) % 59) + 1)} s={0.42} />;
		})}
		<path d={`M400 ${y + 280} L360 ${y + 390} H720 L680 ${y + 280}Z`} fill={COR.ouro2} />
	</g>
);
const Fileira: React.FC<{nums: string[]; y: number; t: number; s?: number; cor?: string}> = ({nums, y, t, s = 0.68, cor}) => (
	<g>{nums.map((n, i) => <Bolinha key={i} x={165 + i * 150} y={y + Math.sin(t * 4 + i) * 16} n={n} s={s} cor={cor} />)}</g>
);
const Moeda: React.FC<{x: number; y: number; t: number; face: string; s?: number; gira?: boolean}> = ({x, y, t, face, s = 1, gira}) => (
	<g transform={`translate(${x} ${y}) scale(${s * (gira ? Math.max(0.12, Math.abs(Math.cos(t * 7))) : 1)} ${s})`}>
		<circle r={100} fill={COR.ouro} /><circle r={76} fill="none" stroke={COR.ouro2} strokeWidth={12} />
		<Txt x={0} y={34} tam={100}>{face}</Txt>
	</g>
);
const Gente: React.FC<{x: number; t: number; e?: 'sorriso' | 'surpreso' | 'desconfiado' | 'alegre' | 'triste'; s?: number; cor?: string; fase?: number}> = ({x, t, e = 'sorriso', s = 0.92, cor = COR.azul, fase = 0}) => (
	<Boneco x={x} y={1360} s={s} t={t} fase={fase} cor={cor} expressao={e} bracoD={[50, 80]} />
);

export const pecas = serie('mmeg', [
	{ceu: 'noite', titulo: [['NÚMERO ATRASADO', -1, undefined, 108], ['VAI SAIR?', -1, COR.vermelho, 170]], art: ({t}) => (<Camada><Bolinha x={540} y={1000} n="?" s={mix(1.9, 2.3, t / 3)} rot={Math.sin(t * 3) * 8} /></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['TE CONTARAM', 0.05, undefined, 128], ['UMA HORA SAI', 'm0', COR.tinta, 125]], art: ({t}) => (<Camada><Gente x={540} t={t} e="alegre" /><Bolinha x={830} y={800 + Math.sin(t * 3) * 30} n="7" s={0.8} /></Camada>)},
	{ceu: 'oficina', titulo: [['ANOTAM OS', 0.05, undefined, 140], ['SUMIDOS', 'm0', COR.ouro2, 180]], art: ({t}) => (<Camada><Folha x={540} y={930} w={560} h={560} rot={-3 + t}>{['07', '26', '39', '54'].map((n, i) => <Txt key={n} x={0} y={-150 + i * 130} tam={110}>{n}</Txt>)}</Folha></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, carimbo: {texto: 'MITO', em: 'm0', y: 960, s: 1.6}, titulo: [['MAS ESTÁ', 0.05, undefined, 150]], art: ({t}) => (<Camada><Fileira nums={['7', '26', '8', '39', '28', '54']} y={1000} t={t} /></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['CADA SORTEIO', 0.05, undefined, 130], ['COMEÇA DO ZERO', 'm0', COR.vermelho, 115]], art: ({t}) => (<Camada><Txt x={540} y={1150} tam={520 + Math.sin(t * 3) * 20} cor={COR.vermelho}>0</Txt></Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['BOLINHA', 0.05, undefined, 150], ['NÃO LEMBRA', 'm0', COR.ouro2, 150]], art: ({t}) => (<Camada><Globo t={t} /></Camada>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['FALÁCIA DO', 0.05, undefined, 130], ['APOSTADOR', 'm0', COR.vermelho, 160]], art: ({t}) => (<Camada><Gente x={540} t={t} e="desconfiado" /><Txt x={820} y={860 + Math.sin(t * 3) * 30} tam={220} cor={COR.creme}>?</Txt></Camada>)},
	{ceu: 'verde', fase: 'verdade', titulo: [['UMA MOEDA', 0.05, undefined, 140], ['5 CARAS', 'm0', COR.ouro2, 180]], art: ({t, mola}) => (<Camada>{[0, 1, 2, 3, 4].map((i) => <Moeda key={i} x={180 + i * 180} y={980 + Math.sin(t * 4 + i) * 40} t={t} face="C" s={0.8 * mola(0.15 + i * 0.18)} />)}</Camada>)},
	{ceu: 'noite', fase: 'verdade', numero: {valor: '50%', rotulo: 'DE CHANCE', sub: 'NA SEXTA JOGADA', y: 280, tam: 270}, art: ({t}) => (<Camada><Moeda x={540} y={1080} t={t} face="?" s={1.5} gira /></Camada>)},
	{ceu: 'aurora', fase: 'verdade', titulo: [['NA MEGA', 0.05, undefined, 150], ['60 BOLINHAS', 'm0', COR.ouro2, 135]], art: ({t}) => (<Camada><Globo t={t} vel={3} /></Camada>)},
	{ceu: 'noite', fase: 'verdade', numero: {valor: '50', rotulo: 'MILHÕES', sub: 'DE JOGOS DE 6 NÚMEROS', y: 280, tam: 320}, art: ({t}) => (<Camada>{Array.from({length: 30}, (_, i) => <Bolinha key={i} x={160 + (i % 6) * 152} y={860 + Math.floor(i / 6) * 86 + Math.sin(t * 3 + i) * 10} n={String(i * 2 + 1)} s={0.34} />)}</Camada>)},
	{ceu: 'verde', fase: 'verdade', titulo: [['TODOS COM A', 0.05, undefined, 130], ['MESMA CHANCE', 'm0', COR.ouro2, 130]], art: ({t}) => (<Camada><Fileira nums={['4', '11', '23', '37', '48', '59']} y={860} t={t} /><Fileira nums={['9', '15', '21', '33', '42', '56']} y={1070} t={t + 1} cor="#3f5aa0" /></Camada>)},
	{ceu: 'entardecer', fase: 'verdade', titulo: [['ATÉ', 0.05, undefined, 150], ['1 2 3 4 5 6', 'm0', COR.vermelho, 140]], art: ({t}) => (<Camada><Fileira nums={['1', '2', '3', '4', '5', '6']} y={980} t={t} s={0.72} /></Camada>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['MAS TEM', 0.05, undefined, 150], ['UM DETALHE', 'm0', COR.ouro2, 150]], art: ({t}) => (<Camada><circle cx={500 + Math.sin(t * 2) * 90} cy={940} r={190} fill="#bfe6ff" opacity={0.35} stroke={COR.creme} strokeWidth={36} /><path d={`M${630 + Math.sin(t * 2) * 90} 1080 l130 140`} stroke={COR.ouro2} strokeWidth={60} strokeLinecap="round" /></Camada>)},
	{ceu: 'vermelho', fase: 'verdade', tremor: 'm0', titulo: [['JOGO IGUAL?', 0.05, undefined, 135], ['PRÊMIO DIVIDIDO', 'm0', COR.tinta, 110]], art: ({t}) => (<Camada><Gente x={200} t={t} s={0.68} e="surpreso" /><Gente x={540} t={t} s={0.68} e="surpreso" cor="#2f8f4a" fase={1} /><Gente x={880} t={t} s={0.68} e="surpreso" cor="#7c4a86" fase={2} /><Placa x={540} y={720 + Math.sin(t * 3) * 14} texto="1 PRÊMIO ÷ 3" /></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['A CHANCE DE', 0.05, undefined, 130], ['GANHAR NÃO SOBE', 'm0', COR.vermelho, 108]], art: ({t, mola, m}) => (<Camada><Fileira nums={['1', '2', '3', '4', '5', '6']} y={1040} t={t} /><Tique x={540} y={780} x2 s={1.8} p={mola(m(0))} /></Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['MUDA COM', 0.05, undefined, 140], ['QUANTOS DIVIDEM', 'm0', COR.ouro2, 110]], art: ({t}) => (<Camada><Plateia t={t} y={1080} n={7} /></Camada>)},
	{ceu: 'noite', fase: 'verdade', titulo: [['E CONTINUA', 0.05, undefined, 140], ['MINÚSCULA', 'm0', COR.vermelho, 160]], art: ({t}) => (<Camada><Bolinha x={540} y={1000} n="?" s={mix(1.2, 0.18, t / 2)} /></Camada>)},
	{ceu: 'verde', fase: '', titulo: [['VOCÊ TEM UM', 0.05, undefined, 130], ['NÚMERO FIXO?', 'm0', COR.vermelho, 130]], art: ({t}) => (<Camada><Gente x={540} t={t} e="sorriso" /><Bolinha x={820} y={850 + Math.sin(t * 3) * 30} n="?" s={0.85} /></Camada>)},
	{ceu: 'vermelho', fase: '', cta: true, raios: COR.ouro, art: ({t}) => (<Camada><Bolinha x={540} y={1100} n="10" s={1.1} rot={Math.sin(t * 3) * 8} /></Camada>)},
]);

// "Dia nublado não queima?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Mar, Nuvem, Placa, Tique, Txt, mix, serie} from '../../pecas/mito';

const Nuvens: React.FC<{t: number; y?: number}> = ({t, y = 720}) => (
	<g>{[150, 420, 700, 950].map((x, i) => <Nuvem key={x} x={x + Math.sin(t * 0.8 + i) * 40 + t * 12} y={y + (i % 2) * 60} s={1.25} cor="#cbd3e0" opacity={1} />)}</g>
);
// Raios ultravioleta descendo (ou subindo, refletidos).
const UV: React.FC<{t: number; de?: number; ate?: number; sobe?: boolean; n?: number}> = ({t, de = 760, ate = 1140, sobe, n = 7}) => (
	<g>{Array.from({length: n}, (_, i) => { const k = (t * 0.9 + i * 0.37) % 1; const x = 160 + (i * 760) / (n - 1); const y = sobe ? mix(ate, de, k) : mix(de, ate, k); return <path key={i} d={`M${x} ${y - 60} q22 20 0 40 q-22 20 0 40 q22 20 0 40`} stroke="#c58bff" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.95 - k * 0.4} />; })}</g>
);
const Areia: React.FC<{y?: number}> = ({y = 1200}) => <rect x={-300} y={y} width={1700} height={900} fill="#e9d3a8" />;
const Pessoa: React.FC<{t: number; x?: number; vermelho?: boolean; e?: 'triste' | 'alegre' | 'surpreso' | 'sorriso' | 'desconfiado'}> = ({t, x = 540, vermelho, e = 'sorriso'}) => (
	<Boneco x={x} y={1360} s={0.95} t={t} roupa="camisa" cor="#2a8260" expressao={e} pele={vermelho ? '#e8705c' : undefined} />
);
const Sombra: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
	<g transform={`translate(${x} ${y}) rotate(${Math.sin(t * 2) * 3})`}><rect x={-10} y={0} width={20} height={460} fill={COR.creme} /><path d="M-260 20 C-240 -170 240 -170 260 20Z" fill={COR.vermelho} /><path d="M-100 20 C-90 -150 90 -150 100 20Z" fill={COR.creme} /></g>
);

export const pecas = serie('mnub', [
	{ceu: 'frio', titulo: [['NUBLADO', -1, undefined, 170], ['QUEIMA?', -1, COR.vermelho, 180]], art: ({t}) => (<Camada><Areia /><Pessoa t={t} vermelho e="surpreso" /><Nuvens t={t} /><UV t={t} de={860} /></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['TE CONTARAM', 0.05, undefined, 128], ['SEM SOL, SEM CREME', 'm0', COR.tinta, 95]], art: ({t}) => (<Camada><Nuvens t={t} /><Areia /><Pessoa t={t} e="alegre" /></Camada>)},
	{ceu: 'frio', titulo: [['CÉU CINZA', 0.05, undefined, 140], ['DIA DE PRAIA', 'm0', COR.vermelho, 130]], art: ({t}) => (<Camada><Nuvens t={t} /><Mar y={1000} t={t} cor="#4a6f95" /><Areia y={1210} /><Pessoa t={t} x={330} /><Boneco x={750} y={1360} s={0.8} t={t} crianca cor="#dc3331" expressao="alegre" bracoD={[130, 30]} /></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, carimbo: {texto: 'MITO', em: 'm0', y: 960, s: 1.6}, titulo: [['MAS ESTÁ', 0.05, undefined, 150]], art: ({t}) => (<Camada><Nuvens t={t} /></Camada>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['QUEM QUEIMA', 0.05, undefined, 130], ['É O UV', 'm0', COR.vermelho, 180]], art: ({t}) => (<Camada><Nuvens t={t} y={700} /><UV t={t} de={820} ate={1180} n={8} /></Camada>)},
	{ceu: 'noite', fase: 'verdade', titulo: [['NÃO SE VÊ', 0.05, undefined, 140], ['NEM SE SENTE', 'm0', COR.ouro2, 130]], art: ({t}) => (<Camada><Pessoa t={t} e="desconfiado" /><g opacity={0.35 + 0.25 * Math.sin(t * 5)}><UV t={t} de={720} /></g><Txt x={850} y={900} tam={220} cor={COR.creme}>?</Txt></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['A OMS AVISA', 0.05, undefined, 140], ['ALTO COM NUVENS', 'm0', COR.vermelho, 110]], art: ({t}) => (<Camada><Nuvens t={t} y={740} /><UV t={t} de={840} ate={1160} /><Placa x={540} y={1190} texto="ORGANIZAÇÃO MUNDIAL DA SAÚDE" w={840} /></Camada>)},
	{ceu: 'entardecer', fase: 'verdade', titulo: [['O CALOR', 0.05, undefined, 150], ['NÃO AVISA', 'm0', COR.vermelho, 150]], art: ({t, mola, m}) => (<Camada><g transform="translate(540 1030)"><rect x={-45} y={-300} width={90} height={380} rx={45} fill={COR.creme} /><circle cy={120} r={90} fill={COR.creme} /><circle cy={120} r={60} fill="#3d7fd6" /><rect x={-18} y={-80 + Math.sin(t * 3) * 10} width={36} height={180} fill="#3d7fd6" /></g><Tique x={780} y={820} x2 s={1.5} p={mola(m(0))} /></Camada>)},
	{ceu: 'dia', fase: 'verdade', titulo: [['ÁGUA E AREIA', 0.05, undefined, 130], ['REFLETEM', 'm0', COR.vermelho, 160]], art: ({t}) => (<Camada><Mar y={1000} t={t} /><Areia y={1180} /><UV t={t} de={700} ate={980} n={6} /><UV t={t} de={820} ate={1130} sobe n={4} /></Camada>)},
	{ceu: 'dia', fase: 'verdade', titulo: [['VEM TAMBÉM', 0.05, undefined, 140], ['DE BAIXO', 'm0', COR.vermelho, 170]], art: ({t}) => (<Camada><Areia /><Pessoa t={t} e="surpreso" /><UV t={t} de={760} ate={1190} sobe n={8} /></Camada>)},
	{ceu: 'verde', fase: 'verdade', tremor: 'm0', titulo: [['PROCURE', 0.05, undefined, 150], ['SOMBRA', 'm0', COR.ouro2, 190]], art: ({t}) => (<Camada><Areia /><Pessoa t={t} x={470} /><Sombra x={700} y={820} t={t} /></Camada>)},
	{ceu: 'aurora', fase: 'verdade', titulo: [['ROUPA, CHAPÉU', 0.05, undefined, 120], ['E ÓCULOS', 'm0', COR.vermelho, 160]], art: ({t}) => (<Camada><Areia /><Boneco x={540} y={1360} t={t} roupa="casaco" cor="#dc3331" chapeu="fedora" corChapeu="#d9b36a" oculos expressao="sorriso" bracoD={[110, 40]} /></Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['NO QUE SOBROU', 0.05, undefined, 120], ['PROTETOR', 'm0', COR.ouro2, 170]], art: ({t}) => (<Camada><g transform={`translate(540 1000) rotate(${Math.sin(t * 3) * 6})`}><rect x={-60} y={-260} width={120} height={70} rx={14} fill={COR.creme} /><rect x={-140} y={-195} width={280} height={400} rx={60} fill="#ffb02e" /><Txt x={0} y={-20} tam={76}>PROTETOR</Txt><Txt x={0} y={90} tam={90} cor={COR.vermelho}>FPS</Txt></g></Camada>)},
	{ceu: 'noite', fase: 'verdade', titulo: [['ATÉ NO', 0.05, undefined, 150], ['MORMAÇO', 'm0', COR.ouro2, 170]], art: ({t}) => (<Camada><Nuvens t={t} /><Areia /><Pessoa t={t} e="surpreso" /><UV t={t} de={860} /></Camada>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['OLHE O', 0.05, undefined, 150], ['ÍNDICE UV', 'm0', COR.vermelho, 150]], art: ({t}) => (<Camada><g transform={`translate(540 970) rotate(${Math.sin(t * 2) * 2})`}><rect x={-230} y={-330} width={460} height={640} rx={60} fill={COR.tinta} /><rect x={-200} y={-290} width={400} height={560} rx={20} fill="#cbd3e0" /><Nuvem x={0} y={-160} s={0.9} /><Txt x={0} y={20} tam={90}>ÍNDICE UV</Txt><Txt x={0} y={220} tam={200} cor={COR.vermelho}>7</Txt></g></Camada>)},
	{ceu: 'vermelho', fase: 'verdade', tremor: 'm0', numero: {valor: '3+', rotulo: 'ÍNDICE UV', sub: 'JÁ PEDE PROTEÇÃO', y: 280, tam: 320}, art: ({t}) => (<Camada>{['#2f9e6b', '#ffcf3a', '#f08a2a', '#dc3331', '#8a4fc0'].map((c, i) => <rect key={c} x={150 + i * 160} y={1150 - i * 60} width={130} height={80 + i * 60} rx={16} fill={c} opacity={i === 0 ? 0.6 : 1} stroke={COR.creme} strokeWidth={i === 1 ? 10 + Math.sin(t * 8) * 6 : 0} />)}</Camada>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['CÉU CINZA', 0.05, undefined, 150], ['NÃO É PASSE LIVRE', 'm0', COR.vermelho, 100]], art: ({t, mola, m}) => (<Camada><Nuvens t={t} y={820} /><UV t={t} de={900} ate={1180} /><Tique x={540} y={760} x2 s={1.6} p={mola(m(0))} /></Camada>)},
	{ceu: 'verde', fase: '', titulo: [['JÁ VOLTOU', 0.05, undefined, 140], ['VERMELHO?', 'm0', COR.vermelho, 160]], art: ({t}) => (<Camada><Areia /><Pessoa t={t} vermelho e="triste" /><Nuvens t={t} /></Camada>)},
	{ceu: 'vermelho', fase: '', cta: true, raios: COR.ouro, art: ({t}) => (<Camada><Nuvens t={t} y={1050} /></Camada>)},
]);

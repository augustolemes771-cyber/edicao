// "Vikings usavam capacete com chifres?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Cortina, Folha, Mar, Navio, Placa, Plateia, Tique, Txt, mix, serie} from '../../pecas/mito';

const Capacete: React.FC<{x: number; y: number; s?: number; chifre?: boolean; bronze?: boolean; rot?: number}> = ({x, y, s = 1, chifre, bronze, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		{chifre && [-1, 1].map((l) => <path key={l} transform={`scale(${l} 1)`} d="M120 -10 C250 -20 270 -130 230 -230 C200 -130 180 -90 110 -90Z" fill={bronze ? '#c98a3a' : '#fff0d4'} />)}
		<path d="M-160 20 C-160 -220 160 -220 160 20Z" fill={bronze ? '#c98a3a' : '#9aa6bd'} />
		<rect x={-172} y={0} width={344} height={44} rx={20} fill={bronze ? '#9a6422' : '#6a748c'} />
		<rect x={-16} y={-150} width={32} height={270} rx={14} fill={bronze ? '#9a6422' : '#6a748c'} />
		<ellipse cx={-70} cy={-90} rx={40} ry={24} fill="#fff" opacity={0.3} transform="rotate(-30 -70 -90)" />
	</g>
);
const Guerreiro: React.FC<{x: number; t: number; chifre?: boolean; s?: number; fase?: number; e?: 'bravo' | 'sorriso' | 'surpreso' | 'desconfiado' | 'alegre'}> = ({x, t, chifre, s = 0.95, fase = 0, e = 'bravo'}) => (
	<g><Boneco x={x} y={1360} s={s} t={t} fase={fase} roupa="tunica" cor="#8a3a2a" barba="cheia" corBarba="#c9752f" corCabelo="#c9752f" cabelo="longo" expressao={e} bracoD={[60, 70]} />
		<Capacete x={x} y={1360 - 490 * s} s={0.55 * s} chifre={chifre} /></g>
);
const Tela: React.FC<{t: number; ano: string}> = ({t, ano}) => (
	<g><Cortina abre={Math.min(1, t / 0.8)} t={t} /><Placa x={540} y={720} texto={ano} /></g>
);

export const pecas = serie('mvik', [
	{ceu: 'noite', titulo: [['VIKING COM', -1, undefined, 140], ['CHIFRES?', -1, COR.vermelho, 180]], art: ({t}) => (<Camada><Capacete x={540} y={1040} s={mix(1.2, 1.6, t / 2.5)} chifre rot={Math.sin(t * 3) * 4} /></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['TE CONTARAM', 0.05, undefined, 128], ['DOIS CHIFRES', 'm0', COR.tinta, 130]], art: ({t}) => (<Camada><Guerreiro x={540} t={t} chifre /></Camada>)},
	{ceu: 'entardecer', titulo: [['ESTÁ EM', 0.05, undefined, 140], ['TODO LUGAR', 'm0', COR.vermelho, 140]], art: ({t}) => (<Camada><Folha x={250} y={900} w={300} h={360} rot={-6}><Capacete x={0} y={20} s={0.5} chifre /></Folha><Folha x={790} y={900} w={300} h={360} rot={6}><Capacete x={0} y={20} s={0.5} chifre /></Folha><Plateia t={t} y={1280} gorro /></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, carimbo: {texto: 'MITO', em: 'm0', y: 960, s: 1.6}, titulo: [['MAS ESTÁ', 0.05, undefined, 150]], art: ({t}) => (<Camada><Capacete x={540} y={1060} s={1.4} chifre rot={Math.sin(t * 30) * 2} /></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['NOS TEXTOS', 0.05, undefined, 140], ['CHIFRE: NUNCA', 'm0', COR.vermelho, 120]], art: ({t}) => (<Camada><Folha x={540} y={990} w={600} h={620} rot={-2 + t * 0.5} linhas={8} cor="#e8d6a8" /></Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['OS ACHADOS', 0.05, undefined, 140], ['SEM CHIFRE', 'm0', COR.ouro2, 160]], art: ({t, mola, m}) => (<Camada><rect x={-200} y={1150} width={1480} height={700} fill="#7a4a2a" /><Capacete x={540} y={1080} s={1.3} rot={-6 + t} /><Tique x={810} y={770} s={1.4} p={mola(m(0))} /></Camada>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['DE ONDE', 0.05, undefined, 150], ['VEIO ISSO?', 'm0', COR.vermelho, 150]], art: ({t}) => (<Camada><Txt x={540} y={1150} tam={420 + t * 20} cor={COR.creme}>?</Txt></Camada>)},
	{ceu: 'noite', fase: 'verdade', numero: {valor: '1800', rotulo: 'E POUCO', sub: 'A IMAGEM GANHOU FORÇA', y: 280, tam: 290}, art: ({t}) => (<Camada><Folha x={540} y={1080} w={360} h={300} rot={Math.sin(t * 2) * 3}><Capacete x={0} y={30} s={0.55} chifre /></Folha></Camada>)},
	{ceu: 'teatro', fase: 'verdade', titulo: [['ÓPERAS DE', 0.05, undefined, 140], ['WAGNER', 'm0', COR.vermelho, 180]], art: ({t}) => (<Camada><Tela t={t} ano="ÓPERA" />{Array.from({length: 5}, (_, i) => <Txt key={i} x={220 + i * 160} y={1000 + Math.sin(t * 4 + i) * 60} tam={150} cor={COR.ouro}>♪</Txt>)}</Camada>)},
	{ceu: 'teatro', fase: 'verdade', tremor: 'm0', titulo: [['1876', 0.05, COR.vermelho, 200], ['CHIFRES NO PALCO', 'm0', undefined, 105]], art: ({t}) => (<Camada><Cortina abre={Math.min(1, t / 0.7)} t={t} /><rect x={-200} y={1240} width={1480} height={500} fill={COR.madeira} /><Guerreiro x={540} t={t} chifre e="alegre" /></Camada>)},
	{ceu: 'aurora', fase: 'verdade', titulo: [['O FIGURINO', 0.05, undefined, 140], ['PEGOU', 'm0', COR.ouro2, 180]], art: ({t}) => (<Camada><Guerreiro x={220} t={t} chifre s={0.7} /><Guerreiro x={540} t={t} chifre s={0.7} fase={1} /><Guerreiro x={860} t={t} chifre s={0.7} fase={2} e="sorriso" /></Camada>)},
	{ceu: 'vermelho', fase: 'verdade', tremor: 'm0', raios: COR.creme, titulo: [['MAS O CHIFRE', 0.05, undefined, 130], ['EXISTIU', 'm0', COR.tinta, 180]], art: ({t}) => (<Camada><Capacete x={540} y={1060} s={mix(1, 1.4, t / 2)} chifre bronze /></Camada>)},
	{ceu: 'verde', fase: 'verdade', titulo: [['NA DINAMARCA', 0.05, undefined, 120], ['2, DE BRONZE', 'm0', COR.ouro2, 140]], art: ({t}) => (<Camada><Capacete x={300} y={1070} s={0.75} chifre bronze rot={-5 + Math.sin(t * 2) * 3} /><Capacete x={780} y={1070} s={0.75} chifre bronze rot={5 - Math.sin(t * 2) * 3} /></Camada>)},
	{ceu: 'noite', fase: 'verdade', numero: {valor: '900', rotulo: 'ANTES DE CRISTO', sub: 'MAIS OU MENOS', y: 280, tam: 300}, art: ({t}) => (<Camada><Capacete x={540} y={1110} s={0.9} chifre bronze rot={Math.sin(t * 2) * 4} /></Camada>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['MUITO ANTES', 0.05, undefined, 130], ['DOS VIKINGS', 'm0', COR.vermelho, 140]], art: ({t}) => (<Camada><rect x={130} y={880} width={820} height={18} fill={COR.creme} /><Capacete x={230} y={860} s={0.45} chifre bronze /><Navio x={830} y={820} s={0.45} /><Mar y={1180} t={t} /></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, tremor: 'm0', titulo: [['CHIFRE É REAL', 0.05, undefined, 125], ['DONO ERRADO', 'm0', COR.vermelho, 140]], art: ({t, mola, m}) => (<Camada><Capacete x={300} y={1080} s={0.8} chifre bronze /><Guerreiro x={780} t={t} chifre s={0.75} e="surpreso" /><Tique x={300} y={760} p={mola(0.2)} /><Tique x={780} y={720} x2 p={mola(m(0))} /></Camada>)},
	{ceu: 'verde', fase: '', titulo: [['VOCÊ TAMBÉM', 0.05, undefined, 130], ['IMAGINAVA?', 'm0', COR.vermelho, 140]], art: ({t}) => (<Camada><Guerreiro x={540} t={t} chifre e="desconfiado" /></Camada>)},
	{ceu: 'vermelho', fase: '', cta: true, raios: COR.ouro, art: ({t}) => (<Camada><Capacete x={540} y={1150} s={0.7} chifre rot={Math.sin(t * 3) * 6} /></Camada>)},
]);

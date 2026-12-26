// "Colher no champanhe segura o gás?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Fogos, Folha, Neve, Tique, Txt, mix, serie} from '../../pecas/mito';

const Bolhas: React.FC<{x: number; y: number; t: number; n?: number; alt?: number}> = ({x, y, t, n = 14, alt = 320}) => (
	<g>{Array.from({length: n}, (_, i) => { const k = (t * 0.8 + i / n) % 1; return <circle key={i} cx={x + Math.sin(i * 9 + t * 4) * (20 + k * 50)} cy={y - k * alt} r={7 + (i % 3) * 5} fill="#fff6c8" opacity={0.9 * (1 - k)} />; })}</g>
);
const Garrafa: React.FC<{x: number; y: number; s?: number; colher?: boolean; rolha?: boolean; rot?: number}> = ({x, y, s = 1, colher, rolha, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<path d="M-34 -330 H34 V-220 C34 -160 100 -130 100 -60 V220 C100 250 80 260 60 260 H-60 C-80 260 -100 250 -100 220 V-60 C-100 -130 -34 -160 -34 -220Z" fill="#1f5a3c" />
		<rect x={-100} y={0} width={200} height={130} fill={COR.creme} /><Txt x={0} y={92} tam={70} cor={COR.ouro2}>BRUT</Txt>
		<rect x={-40} y={-345} width={80} height={40} rx={8} fill={COR.ouro} />
		<rect x={-70} y={-50} width={26} height={240} rx={13} fill="#fff" opacity={0.18} />
		{rolha && <rect x={-36} y={-400} width={72} height={66} rx={14} fill="#d8a860" />}
		{colher && <g transform="rotate(8 0 -340)"><ellipse cx={0} cy={-445} rx={36} ry={52} fill="#e6edf9" /><rect x={-9} y={-400} width={18} height={180} rx={9} fill="#e6edf9" /></g>}
	</g>
);
const Geladeira: React.FC<{x?: number; children?: React.ReactNode}> = ({x = 540, children}) => (
	<g transform={`translate(${x} 960)`}><rect x={-280} y={-340} width={560} height={640} rx={40} fill="#e6edf9" /><rect x={-245} y={-305} width={490} height={570} rx={20} fill="#9fd4f0" /><rect x={-245} y={70} width={490} height={16} fill="#fff" />{children}</g>
);
const Quimico: React.FC<{t: number; x?: number; fala?: boolean}> = ({t, x = 540, fala}) => (
	<Boneco x={x} y={1360} s={0.95} t={t} roupa="casaco" cor="#e6edf9" cabelo="lado" corCabelo="#8a8a95" oculos expressao="sorriso" fala={fala} bracoD={[80, 40]} />
);

export const pecas = serie('mcol', [
	{ceu: 'noite', titulo: [['COLHER NO', -1, undefined, 140], ['CHAMPANHE?', -1, COR.vermelho, 150]], art: ({t}) => (<Camada><Garrafa x={540} y={1050} s={mix(0.9, 1.1, t / 2)} colher /><Bolhas x={540} y={700} t={t} alt={180} /></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['TE CONTARAM', 0.05, undefined, 128], ['PENDURE E PRONTO', 'm0', COR.tinta, 105]], art: ({t}) => (<Camada><Garrafa x={700} y={1060} colher rot={Math.sin(t * 3) * 3} /><Boneco x={300} y={1360} s={0.9} t={t} roupa="vestido" cor="#8a4fa0" cabelo="coque" fala expressao="convencido" bracoD={[100, 30]} /></Camada>)},
	{ceu: 'aurora', titulo: [['AMANHECE', 0.05, undefined, 150], ['BORBULHANDO?', 'm0', COR.vermelho, 125]], art: ({t}) => (<Camada><Garrafa x={540} y={1060} colher /><Bolhas x={540} y={1100} t={t} n={24} alt={440} /></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, carimbo: {texto: 'MITO', em: 'm0', y: 960, s: 1.6}, titulo: [['MAS ESTÁ', 0.05, undefined, 150]], art: ({t}) => (<Camada><Garrafa x={540} y={1060} colher rot={Math.sin(t * 30) * 2} /></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['UM QUÍMICO', 0.05, undefined, 130], ['DE STANFORD', 'm0', COR.vermelho, 140]], art: ({t}) => (<Camada><Quimico t={t} x={400} fala /><Garrafa x={790} y={1070} s={0.8} /></Camada>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['ABRIU E', 0.05, undefined, 140], ['GELOU', 'm0', COR.ouro2, 170]], art: ({t}) => (<Camada><Geladeira>{[-150, 0, 150].map((x) => <Garrafa key={x} x={x} y={-80} s={0.45} />)}</Geladeira><Neve t={t} n={30} /></Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['COM COLHER', 0.05, undefined, 130], ['E SEM COLHER', 'm0', COR.vermelho, 130]], art: ({t, mola, m}) => (<Camada><Garrafa x={300} y={1070} s={0.9} colher /><Garrafa x={780} y={1070} s={0.9} /><Tique x={300} y={680} p={mola(0.3)} /><Tique x={780} y={680} x2 p={mola(m(0))} /></Camada>)},
	{ceu: 'noite', fase: 'verdade', numero: {valor: '26', rotulo: 'HORAS DEPOIS', sub: 'VEIO A PROVA', y: 280, tam: 300}, art: ({t}) => (<Camada><g transform="translate(540 1080)"><circle r={150} fill={COR.creme} stroke={COR.vermelho} strokeWidth={24} /><rect x={-8} y={-110} width={16} height={120} rx={8} fill={COR.tinta} transform={`rotate(${t * 300})`} /><rect x={-12} y={-70} width={24} height={80} rx={12} fill={COR.vermelho} transform={`rotate(${t * 40})`} /></g></Camada>)},
	{ceu: 'verde', fase: 'verdade', tremor: 'm0', titulo: [['COLHER NÃO', 0.05, undefined, 140], ['DEU MAIS BOLHA', 'm0', COR.vermelho, 115]], art: ({t}) => (<Camada><Garrafa x={300} y={1070} s={0.9} colher /><Txt x={540} y={1110} tam={240} cor={COR.ouro}>=</Txt><Garrafa x={780} y={1070} s={0.9} /><Bolhas x={300} y={720} t={t} n={4} alt={130} /><Bolhas x={780} y={720} t={t} n={4} alt={130} /></Camada>)},
	{ceu: 'entardecer', fase: 'verdade', titulo: [['NA FRANÇA', 0.05, undefined, 140], ['TESTARAM TAMBÉM', 'm0', COR.vermelho, 105]], art: ({t}) => (<Camada><rect x={350} y={700} width={127} height={220} fill="#2c4fa8" /><rect x={477} y={700} width={127} height={220} fill="#fff" /><rect x={604} y={700} width={127} height={220} fill={COR.vermelho} /><Garrafa x={540} y={1150} s={0.55} rot={Math.sin(t * 2) * 4} /></Camada>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['PERDEU PRESSÃO', 0.05, undefined, 115], ['COM OU SEM', 'm0', COR.vermelho, 140]], art: ({t}) => (<Camada><g transform="translate(540 1020)"><circle r={220} fill={COR.creme} stroke={COR.tinta} strokeWidth={24} /><path d="M-160 60 A170 170 0 0 1 -60 -150" stroke={COR.vermelho} strokeWidth={34} fill="none" /><rect x={-9} y={-170} width={18} height={180} rx={9} fill={COR.tinta} transform={`rotate(${mix(80, -100, Math.min(1, t / 2.2))})`} /><circle r={24} fill={COR.tinta} /></g></Camada>)},
	{ceu: 'verde', fase: 'verdade', tremor: 'm0', titulo: [['O SEGREDO', 0.05, undefined, 140], ['É TAMPAR', 'm0', COR.ouro2, 170]], art: ({mola, m}) => (<Camada><Garrafa x={540} y={1070} rolha /><Tique x={780} y={800} s={1.5} p={mola(m(0))} /></Camada>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['E O FRIO', 0.05, undefined, 150], ['AJUDA MUITO', 'm0', COR.vermelho, 130]], art: ({t}) => (<Camada><Geladeira><Garrafa x={0} y={-70} s={0.55} rolha /></Geladeira><Neve t={t} n={45} /></Camada>)},
	{ceu: 'aurora', fase: 'verdade', titulo: [['MAIS GELADO', 0.05, undefined, 130], ['MAIS GÁS', 'm0', COR.ouro2, 160]], art: ({t}) => (<Camada><Garrafa x={540} y={1070} rolha /><Bolhas x={540} y={1200} t={t * 0.5} n={16} alt={220} /><Neve t={t} n={30} /></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['O PRÓPRIO QUÍMICO:', 0.05, undefined, 100], ['MANTENHA GELADO', 'm0', COR.vermelho, 110]], art: ({t}) => (<Camada><Quimico t={t} x={340} fala /><Garrafa x={770} y={1070} s={0.85} rolha /></Camada>)},
	{ceu: 'vermelho', fase: 'verdade', titulo: [['A COLHER', 0.05, undefined, 140], ['NÃO FECHA NADA', 'm0', COR.tinta, 115]], art: ({t}) => (<Camada><Garrafa x={540} y={1090} s={0.95} colher /><Bolhas x={580} y={760} t={t} alt={200} /></Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['GUARDE A COLHER', 0.05, undefined, 110], ['NA GAVETA', 'm0', COR.ouro2, 150]], art: ({passo, m}) => (<Camada><rect x={220} y={960} width={640} height={300} rx={24} fill={COR.madeira} /><rect x={280} y={1000} width={520} height={180} rx={14} fill={COR.madeira2} /><g transform={`translate(540 ${mix(760, 1100, passo(m(0), 0.6))}) rotate(90)`}><ellipse cx={0} cy={-90} rx={44} ry={62} fill="#e6edf9" /><rect x={-11} y={-40} width={22} height={190} rx={11} fill="#e6edf9" /></g></Camada>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['TAMPE', 0.05, undefined, 170], ['E GELADEIRA', 'm0', COR.vermelho, 135]], art: ({t}) => (<Camada><Geladeira><Garrafa x={0} y={-70} s={0.55} rolha /></Geladeira><Neve t={t} n={25} /></Camada>)},
	{ceu: 'verde', fase: '', titulo: [['NA SUA CASA', 0.05, undefined, 130], ['TEM COLHER?', 'm0', COR.vermelho, 140]], art: ({t}) => (<Camada><Garrafa x={540} y={1070} colher rot={Math.sin(t * 2) * 4} /><Folha x={850} y={780} w={180} h={200} rot={6}><Txt x={0} y={50} tam={140}>?</Txt></Folha></Camada>)},
	{ceu: 'vermelho', fase: '', cta: true, raios: COR.ouro, art: ({t}) => (<Camada><Fogos t={t} n={4} /><Garrafa x={540} y={1090} s={0.55} rolha /></Camada>)},
]);

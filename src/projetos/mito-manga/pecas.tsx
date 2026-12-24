// Cenas do mito-manga (manga com leite não é veneno).
import React from 'react';
import {Balao, Boneco, COR, Camada, CidadeAntiga, Colina, Folha, Mesa, Placa, Poeira, Sala, Tique, Txt, eo, rnd, serie} from '../../pecas/mito';

const Manga: React.FC<{x: number; y: number; s?: number; rot?: number; cara?: boolean}> = ({x, y, s = 1, rot = 0, cara}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<path d="M20 -200 C170 -190 220 -30 170 90 C120 210 -40 240 -130 160 C-220 70 -190 -70 -110 -140 C-70 -180 -40 -200 20 -200Z" fill="#f5a623" />
		<path d="M20 -200 C170 -190 220 -30 170 90 C150 30 130 -100 20 -200Z" fill="#e0483a" />
		<path d="M-130 160 C-40 240 120 210 170 90 C90 180 -30 200 -130 160Z" fill="#000" opacity={0.14} />
		<ellipse cx={-90} cy={-60} rx={34} ry={58} fill="#fff" opacity={0.25} transform="rotate(35 -90 -60)" />
		<path d="M20 -196 q-4 -40 12 -62" stroke="#7a4428" strokeWidth={18} fill="none" strokeLinecap="round" />
		<path d="M30 -240 C90 -300 160 -270 180 -250 C130 -210 70 -210 30 -240Z" fill="#2f9e6b" />
		{cara && <g><circle cx={-50} cy={0} r={18} fill={COR.tinta} /><circle cx={60} cy={0} r={18} fill={COR.tinta} /><path d="M-40 90 q45 -40 90 0" stroke={COR.tinta} strokeWidth={14} fill="none" strokeLinecap="round" /></g>}
	</g>
);
const Leite: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<path d="M-110 -250 H110 L94 210 Q0 232 -94 210Z" fill="#dff1ff" opacity={0.55} />
		<path d="M-100 -180 H100 L88 200 Q0 220 -88 200Z" fill="#fffdf6" />
		<ellipse cy={-180} rx={100} ry={20} fill="#fff" />
		<ellipse cy={-250} rx={110} ry={22} fill="none" stroke="#e9f2ff" strokeWidth={12} />
	</g>
);
const Vitamina: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M-150 -300 H150 L100 160 H-100Z" fill="#dff1ff" opacity={0.6} />
		<path d={`M-132 -170 Q0 ${-200 + Math.sin(t * 9) * 26} 132 -170 L100 150 H-100Z`} fill="#ffc34a" />
		{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={-70 + i * 35} cy={100 - ((t * 160 + i * 70) % 240)} r={9} fill="#fff1b8" />)}
		<rect x={-130} y={160} width={260} height={130} rx={30} fill="#3f5aa0" /><circle cy={226} r={30} fill={COR.ouro} />
		<rect x={-160} y={-340} width={320} height={50} rx={16} fill="#27336b" />
	</g>
);
const Quintal: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect x={500} y={880} width={70} height={420} fill={COR.madeira} />
		<circle cx={535} cy={800} r={260} fill="#2a8260" /><circle cx={380} cy={880} r={170} fill="#227254" /><circle cx={700} cy={880} r={180} fill="#227254" />
		{Array.from({length: 9}, (_, i) => <Manga key={i} x={340 + rnd(i) * 390} y={720 + rnd(i + 3) * 260} s={0.22} rot={Math.sin(t * 2 + i) * 9} />)}
	</g>
);
const Cozinha: React.FC = () => <Camada k={0.6}><Sala parede="#8a4a3c" yChao={1330} padrao="losango" /></Camada>;

export const pecas = serie('mman', [
	{ceu: 'oficina', titulo: [['MANGA COM LEITE', -1, undefined, 110], ['FAZ MAL?', -1, COR.vermelho, 170]], art: ({t}) => (<><Cozinha /><Camada><Mesa y={1230} /><Manga x={340} y={1010} s={1.1} rot={Math.sin(t * 2) * 5} /><Leite x={750} y={1010} rot={-Math.sin(t * 2) * 4} /></Camada></>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['TE CONTARAM', 0.05, undefined, 128], ['É VENENO', 'm0', COR.tinta, 160]], art: ({t, mola, m}) => (<Camada><g transform={`translate(540 1000) scale(${1 + t * 0.03})`}><Leite x={0} y={0} s={1.2} /><g transform={`scale(${mola(m(0))})`}><circle cy={-20} r={70} fill={COR.tinta} /><rect x={-40} y={20} width={80} height={50} rx={14} fill={COR.tinta} /><circle cx={-26} cy={-24} r={18} fill="#fff" /><circle cx={26} cy={-24} r={18} fill="#fff" /><path d="M-90 90 L90 170 M90 90 L-90 170" stroke={COR.tinta} strokeWidth={24} strokeLinecap="round" /></g></g></Camada>)},
	{ceu: 'oficina', titulo: [['A VÓ FALAVA', 0.05, undefined, 130], ['SÉRIO', 'm0', COR.ouro2, 180]], art: ({t}) => (<><Cozinha /><Camada><Boneco x={340} y={1650} s={1.45} t={t} roupa="vestido" cor="#7c4a86" cabelo="coque" corCabelo="#c9c9d6" oculos expressao="bravo" fala bracoD={[110, 60]} /><Boneco x={800} y={1600} s={1.2} t={t} crianca roupa="camisa" cor="#e9f2ff" expressao="surpreso" /></Camada></>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, carimbo: {texto: 'MITO', em: 'm0', y: 900, s: 1.6}, titulo: [['MAS ISSO', 0.05, undefined, 150]], art: ({t}) => (<Camada><Manga x={380} y={950} s={1.1} rot={t * 6} /><Leite x={750} y={960} /></Camada>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['NENHUM REGISTRO', 0.05, undefined, 110], ['DE VENENO', 'm0', COR.vermelho, 140]], art: ({t, mola, m}) => (<Camada><Folha x={540} y={1000} w={660} h={620} rot={-2 + t}><Txt x={0} y={-180} tam={76}>CIÊNCIA</Txt><Txt x={0} y={10} tam={110} cor={COR.verde2}>MANGA +</Txt><Txt x={0} y={130} tam={110} cor={COR.verde2}>LEITE</Txt></Folha><Tique x={780} y={1240} s={1.7} p={mola(m(0))} /></Camada>)},
	{ceu: 'dia', fase: 'verdade', claro: true, titulo: [['FRUTA + LEITE', 0.05, undefined, 120], ['DIGERE OS DOIS', 'm0', COR.verde2, 110]], art: ({t, m, mola}) => (<Camada><Manga x={240} y={800} s={0.6} rot={t * 10} /><Leite x={840} y={800} s={0.6} /><g transform={`translate(540 1110) scale(${1 + Math.sin(t * 5) * 0.03})`}><path d="M-30 -210 C-20 -130 20 -110 80 -110 C220 -100 230 120 80 180 C-60 230 -190 160 -210 80 C-220 40 -180 30 -160 60 C-130 100 -80 90 -70 30 C-60 -40 -90 -120 -90 -210Z" fill="#ff8fb0" stroke="#b8456a" strokeWidth={14} /></g><Tique x={780} y={1210} s={1.4} p={mola(m(0))} /></Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['INTOLERÂNCIA?', 0.05, undefined, 115], ['É O LEITE', 'm0', COR.vermelho, 150]], art: ({t}) => (<><Cozinha /><Camada><Boneco x={400} y={1650} s={1.45} t={t} roupa="camisa" cor="#3d7fd6" expressao="triste" bracoD={[20, 130]} bracoE={[20, 130]} /><Leite x={790} y={1080} s={0.75} /><Placa x={790} y={780} texto="SEM MANGA" p={1} /></Camada></>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['DE ONDE VEIO', 0.05, undefined, 130], ['O MEDO?', 'm0', COR.ouro2, 170]], art: ({t}) => (<Camada><Manga x={540} y={1000} s={1.4 + t * 0.04} cara rot={Math.sin(t * 3) * 4} /><Txt x={850} y={760} tam={220} cor={COR.ouro}>?</Txt></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['A VERSÃO', 0.05, undefined, 140], ['MAIS CONTADA', 'm0', COR.vermelho, 125]], art: ({t}) => (<><Camada k={0.6}><CidadeAntiga y={1180} templo={false} cor="#e9c98a" semente={4} /></Camada><Camada><Colina y={1300} cor="#8a5a34" semente={3} alt={30} /><Placa x={540} y={760} s={1.2} texto="BRASIL COLONIAL" p={1} /></Camada></>)},
	{ceu: 'dia', fase: 'verdade', titulo: [['MANGA: DE SOBRA', 0.05, undefined, 110], ['LEITE: CARO', 'm0', COR.vermelho, 130]], art: ({t, m, mola}) => (<Camada><Colina y={1260} cor="#3f8a55" semente={5} /><Quintal t={t} /><g transform={`translate(880 1150) scale(${mola(m(0))})`}><Leite x={0} y={0} s={0.6} /><Txt x={0} y={-180} tam={90} cor={COR.ouro}>$$</Txt></g></Camada>)},
	{ceu: 'teatro', fase: 'verdade', titulo: [['"JUNTOS', 0.05, undefined, 150], ['MATAM!"', 'm0', COR.vermelho, 170]], art: ({t, mola, m}) => (<Camada><Boneco x={270} y={1620} s={1.35} t={t} roupa="casaco" cor="#4a2c22" chapeu="cartola" corChapeu="#1b1230" barba="bigode" expressao="convencido" fala bracoD={[100, 70]} /><Balao x={720} y={880} w={440} h={320} p={mola(0.3)}><g transform="scale(0.45)"><Manga x={-170} y={30} /><Leite x={220} y={30} /></g></Balao></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, tremor: 'm0', titulo: [['SÓ QUE...', 0.05, undefined, 150], ['SEM PROVA', 'm0', COR.vermelho, 160]], art: ({t}) => (<Camada><Folha x={540} y={1020} w={620} h={600} rot={3 - t} linhas={5}><Txt x={0} y={150} tam={230} cor={COR.vermelho}>?</Txt></Folha></Camada>)},
	{ceu: 'entardecer', fase: 'verdade', titulo: [['DE BOCA', 0.05, undefined, 150], ['EM BOCA', 'm0', COR.ouro2, 160]], art: ({t, mola}) => (<Camada><Boneco x={220} y={1550} s={1.05} t={t} roupa="vestido" cor="#7c4a86" cabelo="coque" fala expressao="surpreso" olhar={1} /><Boneco x={540} y={1550} s={1.05} t={t} fase={2} roupa="camisa" cor="#2f7a63" fala expressao="surpreso" olhar={1} /><Boneco x={860} y={1550} s={1.05} t={t} fase={4} roupa="sueter" cor="#3f5aa0" expressao="triste" olhar={-1} />{[0.2, 0.7, 1.2].map((d, i) => <Balao key={d} x={250 + i * 290} y={690 + (i % 2) * 70} w={220} h={160} p={mola(d)}><Txt x={0} y={35} tam={100} cor={COR.vermelho}>!</Txt></Balao>)}</Camada>)},
	{ceu: 'vermelho', fase: 'verdade', raios: COR.creme, titulo: [['O SUSTO', 0.05, undefined, 150], ['DA COZINHA', 'm0', COR.tinta, 130]], art: ({t}) => (<Camada><Manga x={540} y={1050} s={1.5} cara rot={Math.sin(t * 25) * 4} /></Camada>)},
	{ceu: 'dia', fase: 'verdade', claro: true, titulo: [['HOJE VIRA', 0.05, undefined, 140], ['VITAMINA', 'm0', COR.ouro2, 170]], art: ({t}) => (<><Cozinha /><Camada><Mesa y={1280} /><Vitamina x={540} y={990} t={t} /><Poeira t={t} /></Camada></>)},
	{ceu: 'verde', fase: '', titulo: [['NA SUA CASA', 0.05, undefined, 135], ['PODIA?', 'm0', COR.vermelho, 170]], art: ({t}) => (<><Cozinha /><Camada><Boneco x={330} y={1650} s={1.4} t={t} roupa="camisa" cor="#e9f2ff" expressao="sorriso" bracoD={[60, 90]} /><Vitamina x={760} y={1070} t={t} s={0.6} /></Camada></>)},
	{ceu: 'vermelho', fase: '', cta: true, raios: COR.ouro, art: ({t}) => (<Camada><Manga x={400} y={1110} s={0.7} rot={Math.sin(t * 3) * 8} /><Leite x={700} y={1100} s={0.6} rot={-Math.sin(t * 3) * 6} /></Camada>)},
]);

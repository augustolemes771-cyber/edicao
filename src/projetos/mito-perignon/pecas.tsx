// "Dom Pérignon inventou o champanhe?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Fogos, Folha, Jornal, Placa, Tique, Txt, Vela, mix, serie} from '../../pecas/mito';

const Garrafa: React.FC<{x: number; y: number; s?: number; rot?: number; t: number; bolhas?: boolean}> = ({x, y, s = 1, rot = 0, t, bolhas = true}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<path d="M-40 -330 H40 V-200 C40 -150 110 -120 110 -40 V220 Q110 250 80 250 H-80 Q-110 250 -110 220 V-40 C-110 -120 -40 -150 -40 -200Z" fill="#1f5c3a" />
		<rect x={-46} y={-380} width={92} height={90} rx={14} fill={COR.ouro} />
		<rect x={-110} y={10} width={220} height={130} fill={COR.creme} />
		<path d="M-80 -30 V200" stroke="#fff" strokeWidth={20} opacity={0.25} strokeLinecap="round" />
		{bolhas && Array.from({length: 16}, (_, i) => {
			const k = (t * 0.8 + i / 16) % 1;
			return <circle key={i} cx={Math.sin(i * 7) * (30 + k * 190)} cy={-390 - k * 260} r={9 + (i % 3) * 6} fill="#fff6d8" opacity={1 - k} />;
		})}
	</g>
);
const Monge: React.FC<{x: number; t: number; e?: 'sorriso' | 'surpreso' | 'desconfiado' | 'alegre' | 'bravo'; s?: number; garrafa?: boolean}> = ({x, t, e = 'sorriso', s = 0.98, garrafa}) => (
	<Boneco x={x} y={1360} s={s} t={t} roupa="tunica" cor="#4a2c22" cabelo="careca" expressao={e} bracoD={garrafa ? [75, 70] : [14, 6]} maoD={garrafa ? <Garrafa x={0} y={0} s={0.3} t={t} /> : undefined} />
);
const Medico: React.FC<{x: number; t: number; s?: number}> = ({x, t, s = 0.95}) => (
	<Boneco x={x} y={1360} s={s} t={t} roupa="casaco" cor="#2c3f78" cor2="#fff6e6" cabelo="longo" corCabelo="#7a5a3a" expressao="sorriso" bracoD={[60, 80]} />
);

export const pecas = serie('mdom', [
	{ceu: 'noite', titulo: [['ELE INVENTOU', -1, undefined, 135], ['O CHAMPANHE?', -1, COR.vermelho, 135]], art: ({t}) => (<Camada><Monge x={540} t={t} garrafa /></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['TE CONTARAM', 0.05, undefined, 128], ['ELE CRIOU', 'm0', COR.tinta, 160]], art: ({t}) => (<Camada><Garrafa x={540} y={1050} t={t} s={mix(1, 1.15, t / 3)} rot={Math.sin(t * 3) * 4} /></Camada>)},
	{ceu: 'roxo', titulo: [['"BEBENDO', 0.05, undefined, 150], ['ESTRELAS!"', 'm0', COR.ouro2, 160]], art: ({t}) => (<Camada><Monge x={540} t={t} e="alegre" />{Array.from({length: 10}, (_, i) => <Txt key={i} x={130 + i * 92} y={700 + Math.sin(t * 3 + i * 2) * 80} tam={60 + (i % 3) * 30} cor={COR.ouro}>★</Txt>)}</Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, carimbo: {texto: 'MITO', em: 'm0', y: 960, s: 1.6}, titulo: [['MAS ESTÁ', 0.05, undefined, 150]], art: ({t}) => (<Camada><Monge x={540} t={t} e="surpreso" garrafa /></Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['BOLHA ERA', 0.05, undefined, 150], ['PROBLEMA', 'm0', COR.vermelho, 170]], art: ({t}) => (<Camada>{[230, 850].map((x) => <g key={x} transform={`translate(${x} 1060)`}><ellipse rx={130} ry={180} fill={COR.madeira} /><path d="M-122 -70 H122 M-122 70 H122" stroke={COR.tinta} strokeWidth={18} /><path d="M-45 -168 V168 M45 -168 V168" stroke={COR.madeira2} strokeWidth={8} /></g>)}<Garrafa x={540} y={1100} t={t} s={0.7} rot={Math.sin(t * 25) * 3} /></Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['ELE QUERIA', 0.05, undefined, 140], ['EVITAR AS BOLHAS', 'm0', COR.ouro2, 108]], art: ({t, mola, m}) => (<Camada><Vela x={220} y={1300} t={t} /><Monge x={600} t={t} e="desconfiado" garrafa /><Tique x={840} y={730} x2 s={1.3} p={mola(m(0))} /></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['A FRASE VEIO', 0.05, undefined, 125], ['DE ANÚNCIO', 'm0', COR.vermelho, 145]], art: ({t}) => (<Camada><Folha x={540} y={950} w={560} h={600} rot={Math.sin(t * 1.6) * 3}><Txt x={0} y={-180} tam={80}>ANÚNCIO</Txt><Garrafa x={0} y={80} s={0.45} t={t} /></Folha></Camada>)},
	{ceu: 'noite', fase: 'verdade', numero: {valor: '1820', rotulo: 'E POUCO', sub: 'A LENDA GANHOU FORÇA', y: 280, tam: 280}, art: ({t}) => (<Camada><Jornal x={540} y={1010} s={0.5 + t * 0.03} rot={Math.sin(t * 2) * 3} nome="A LENDA" manchete={['O MONGE', 'GENIAL']} /></Camada>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['AGORA OLHA', 0.05, undefined, 140], ['A INGLATERRA', 'm0', COR.vermelho, 135]], art: ({t}) => (<Camada><g transform={`translate(540 960) rotate(${Math.sin(t * 1.5) * 3})`}><rect x={-330} y={-210} width={660} height={420} rx={24} fill="#fff" /><rect x={-55} y={-210} width={110} height={420} fill={COR.vermelho} /><rect x={-330} y={-55} width={660} height={110} fill={COR.vermelho} /></g></Camada>)},
	{ceu: 'teatro', fase: 'verdade', titulo: [['1662', 0.05, COR.vermelho, 200], ['UM ESTUDO', 'm0', undefined, 140]], art: ({t}) => (<Camada><Medico x={380} t={t} /><Folha x={790} y={920 + Math.sin(t * 2) * 14} w={260} h={340} rot={6} linhas={7} /></Camada>)},
	{ceu: 'aurora', fase: 'verdade', titulo: [['CHRISTOPHER', 0.05, undefined, 130], ['MERRET', 'm0', COR.ouro2, 190]], art: ({t}) => (<Camada><Medico x={540} t={t} /></Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['AÇÚCAR NO VINHO', 0.05, undefined, 108], ['= BORBULHA', 'm0', COR.ouro2, 150]], art: ({t}) => (<Camada><Garrafa x={540} y={1100} t={t} s={0.9} />{Array.from({length: 8}, (_, i) => { const k = (t * 0.9 + i / 8) % 1; return <rect key={i} x={360 - k * -160 + (i % 3) * 20} y={620 + k * 140} width={30} height={30} rx={5} fill="#fff" opacity={1 - k * 0.5} transform={`rotate(${k * 200} ${375 + k * 160} ${635 + k * 140})`} />; })}</Camada>)},
	{ceu: 'noite', fase: 'verdade', titulo: [['ANOS ANTES', 0.05, undefined, 140], ['DA ABADIA', 'm0', COR.vermelho, 150]], art: ({t}) => (<Camada><rect x={120} y={1010} width={840} height={18} fill={COR.creme} /><circle cx={260} cy={1019} r={38} fill={COR.ouro} /><circle cx={820} cy={1019} r={38} fill={COR.vermelho} /><Txt x={260} y={940} tam={90} cor={COR.creme}>1662</Txt><Txt x={820} y={940} tam={90} cor={COR.creme}>1668</Txt><Txt x={260} y={1140} tam={60} cor={COR.ouro}>MERRET</Txt><Txt x={820} y={1140} tam={60} cor={COR.ouro}>PÉRIGNON</Txt><circle cx={mix(260, 820, Math.min(1, t / 2))} cy={1019} r={18} fill="#fff" /></Camada>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['É INGLÊS?', 0.05, undefined, 160], ['CALMA', 'm0', COR.ouro2, 190]], art: ({t}) => (<Camada><Garrafa x={540} y={1060} t={t} s={1} rot={Math.sin(t * 2) * 6} /><Txt x={830} y={860} tam={220} cor={COR.creme}>?</Txt></Camada>)},
	{ceu: 'entardecer', fase: 'verdade', titulo: [['O VINHO É', 0.05, undefined, 150], ['FRANCÊS', 'm0', COR.vermelho, 180]], art: ({t}) => (<Camada><g transform={`translate(540 940) rotate(${Math.sin(t * 1.5) * 3})`}><rect x={-330} y={-210} width={220} height={420} fill="#2c4fa0" /><rect x={-110} y={-210} width={220} height={420} fill="#fff" /><rect x={110} y={-210} width={220} height={420} fill={COR.vermelho} /></g></Camada>)},
	{ceu: 'verde', fase: 'verdade', titulo: [['O MONGE', 0.05, undefined, 160], ['MELHOROU MUITO', 'm0', COR.ouro2, 115]], art: ({t, mola, m}) => (<Camada><Monge x={540} t={t} e="alegre" garrafa /><Tique x={820} y={740} s={1.4} p={mola(m(0))} /></Camada>)},
	{ceu: 'vermelho', fase: 'verdade', tremor: 'm0', raios: COR.creme, titulo: [['SÓ NÃO', 0.05, undefined, 160], ['INVENTOU', 'm0', COR.tinta, 180]], art: ({t}) => (<Camada><Garrafa x={540} y={1060} t={t} s={1.05} rot={Math.sin(t * 3) * 3} /></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['NA VIRADA', 0.05, undefined, 150], ['VAI DE QUÊ?', 'm0', COR.vermelho, 150]], art: ({t}) => (<Camada><Fogos t={t} n={7} /><Garrafa x={540} y={1100} t={t} s={0.8} /><Placa x={540} y={760 + Math.sin(t * 3) * 10} texto="COMENTA" /></Camada>)},
	{ceu: 'vermelho', fase: '', cta: true, raios: COR.ouro, art: ({t}) => (<Camada><Garrafa x={540} y={1130} t={t} s={0.65} rot={Math.sin(t * 3) * 6} /></Camada>)},
]);

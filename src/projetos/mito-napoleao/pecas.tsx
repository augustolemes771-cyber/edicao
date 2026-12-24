// Cenas do mito-napoleao (Napoleão tinha altura comum para a época). Personagem desenhado, sem retrato real.
import React from 'react';
import {Boneco, COR, Camada, Colina, Folha, Globo, Mar, Mesa, Navio, Placa, Plateia, Poeira, Sala, Tique, Txt, eo, eio, mix, serie, type PropsBoneco} from '../../pecas/mito';

const Bicorne: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M-210 20 C-150 -30 -110 -130 0 -140 C110 -130 150 -30 210 20 C100 -10 -100 -10 -210 20Z" fill="#1b1230" />
		<circle cx={50} cy={-60} r={26} fill={COR.vermelho} /><circle cx={50} cy={-60} r={12} fill="#fff" />
	</g>
);
// Boneco com bicorne: o chapéu fica preso à cabeça (crianças têm outra escala).
const Napo: React.FC<Omit<PropsBoneco, 'roupa'>> = (p) => {
	const s = p.s ?? 1;
	const crianca = p.crianca;
	return (
		<g>
			<Boneco roupa="casaco" cor="#2c3f78" cor2="#f4f0e6" corCabelo="#3a2418" cabelo="curto" {...p} />
			<Bicorne x={p.x} y={p.y - (crianca ? 443 : 690) * s} s={s * (crianca ? 0.72 : 0.82)} />
		</g>
	);
};
const Regua: React.FC<{x: number; y: number; alt: number; texto: string; cor?: string}> = ({x, y, alt, texto, cor = COR.ouro}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-45} y={-alt} width={90} height={alt} rx={12} fill={cor} />
		{Array.from({length: Math.floor(alt / 40)}, (_, i) => <rect key={i} x={-45} y={-alt + 24 + i * 40} width={i % 3 ? 30 : 52} height={7} fill={COR.tinta} />)}
		<Txt x={0} y={-alt - 30} tam={66} cor={COR.creme}>{texto}</Txt>
	</g>
);
const Salao: React.FC<{cor?: string}> = ({cor = '#4a1430'}) => <Camada k={0.6}><Sala parede={cor} yChao={1330} padrao="losango" /></Camada>;

export const pecas = serie('mnap', [
	{ceu: 'teatro', titulo: [['NAPOLEÃO', -1, undefined, 150], ['BAIXINHO?', -1, COR.vermelho, 160]], art: ({t}) => (<><Salao /><Camada><Napo x={540} y={1640} s={mix(0.95, 1.42, eio(t / 1.8))} t={t} expressao="convencido" bracoD={[16, 100]} /></Camada></>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['TE CONTARAM', 0.05, undefined, 128], ['MINÚSCULO', 'm0', COR.tinta, 160]], art: ({t}) => (<Camada><Globo x={540} y={1310} r={240} giro={t * 20 + 200} /><Napo x={540} y={1090} s={0.72} t={t} expressao="bravo" crianca bracoD={[150, 20]} fala /></Camada>)},
	{ceu: 'papel', claro: true, titulo: [['COMPLEXO DE', 0.05, undefined, 135], ['NAPOLEÃO', 'm0', COR.vermelho, 150]], art: ({t}) => (<Camada><Folha x={540} y={1040} w={680} h={600} rot={-2 + t} linhas={4}><Txt x={0} y={-20} tam={96}>PSICOLOGIA</Txt><Txt x={0} y={90} tam={96} cor={COR.vermelho}>POPULAR</Txt></Folha></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, carimbo: {texto: 'MITO', em: 'm0', y: 900, s: 1.6}, titulo: [['MAS ESTÁ', 0.05, undefined, 150]], art: ({t}) => (<Camada><Napo x={540} y={1620} s={1.2 + t * 0.04} t={t} expressao="surpreso" /></Camada>)},
	{ceu: 'aurora', fase: 'verdade', numero: {valor: '1,69', rotulo: 'ELE MEDIA CERCA DE', sub: 'ALTURA COMUM NA ÉPOCA', y: 250, tam: 260}, art: ({t, m, mola}) => (<Camada><Regua x={150} y={1340} alt={520} texto="" /><Napo x={430} y={1340} s={0.75} t={t} expressao="sorriso" /><g opacity={mola(m(0))}><Boneco x={780} y={1340} s={0.73} t={t} roupa="camisa" cor="#e9f2ff" expressao="sorriso" /></g></Camada>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['COMO O GIGANTE', 0.05, undefined, 110], ['VIROU ANÃO?', 'm0', COR.ouro2, 135]], art: ({t}) => (<><Salao cor="#2a1d55" /><Camada><Napo x={540} y={1620} s={mix(1.35, 0.6, eio(t / 2.2))} t={t} expressao="triste" /></Camada></>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['1º: A RÉGUA', 0.05, undefined, 140], ['5 PÉS E 2', 'm0', COR.vermelho, 160]], art: ({t}) => (<Camada><Regua x={330} y={1310} alt={380 + eo(t / 1.2) * 160} texto="" /><Txt x={680} y={1060} tam={150} cor={COR.tinta}>5 PÉS</Txt><Txt x={680} y={1220} tam={150} cor={COR.tinta}>2 POL.</Txt></Camada>)},
	{ceu: 'noite', fase: 'verdade', titulo: [['PÉ FRANCÊS', 0.05, undefined, 140], ['ERA MAIOR', 'm0', COR.ouro2, 160]], art: ({t, m}) => (<Camada><Regua x={340} y={1310} alt={540} texto="FRANÇA" cor={COR.ouro} /><Regua x={740} y={1310} alt={540 - 90 * eo((t - m(0)) / 0.5)} texto="INGLATERRA" cor="#c9d3e6" /></Camada>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['LIDO EM INGLÊS', 0.05, undefined, 115], ['ENCOLHEU', 'm0', COR.vermelho, 170]], art: ({t, m}) => (<Camada><Napo x={320} y={1340} s={0.75} t={t} expressao="sorriso" /><Napo x={760} y={1340} s={0.75 - 0.3 * eo((t - m(0)) / 0.6)} t={t} expressao="triste" /></Camada>)},
	{ceu: 'entardecer', fase: 'verdade', titulo: [['2º: A PIADA', 0.05, undefined, 140], ['ERA GUERRA', 'm0', COR.vermelho, 150]], art: ({t}) => (<Camada><Mar y={1150} t={t} /><Navio x={220 + t * 70} y={1120} s={1.1} /><Navio x={860 - t * 70} y={1220} s={0.9} />{[0, 1].map((i) => { const k = (t * 0.9 + i * 0.5) % 1; return <circle key={i} cx={320 + k * 440} cy={1010 - Math.sin(k * Math.PI) * 240} r={24} fill={COR.tinta} />; })}</Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['JAMES GILLRAY', 0.05, undefined, 115], ['"PEQUENO BONEY"', 'm0', COR.ouro2, 105]], art: ({t}) => (<><Salao cor="#5a2c33" /><Camada><Mesa y={1290} /><Folha x={540} y={1010} w={520} h={520} rot={-3}><g transform="translate(-540 -1010)"><Napo x={540} y={1240} s={0.72} t={t} crianca expressao="bravo" bracoD={[150, 30]} bracoE={[150, 30]} /></g></Folha></Camada></>)},
	{ceu: 'vermelho', fase: 'verdade', tremor: 'm0', titulo: [['UM CHILIQUE', 0.05, undefined, 140], ['DE CRIANÇA', 'm0', COR.tinta, 140]], art: ({t}) => (<Camada><Napo x={540 + Math.sin(t * 9) * 40} y={1420 - Math.abs(Math.sin(t * 8)) * 70} s={1.25} t={t} crianca expressao="bravo" fala bracoD={[150, 40]} bracoE={[140, 40]} anda={t * 12} /></Camada>)},
	{ceu: 'teatro', fase: 'verdade', titulo: [['AS CHARGES', 0.05, undefined, 140], ['FIZERAM SUCESSO', 'm0', COR.ouro2, 110]], art: ({t, mola}) => (<><Camada>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${220 + i * 320} ${930 + (i % 2) * 90}) scale(${mola(0.1 + i * 0.25)}) rotate(${(i - 1) * 7})`}><rect x={-140} y={-190} width={280} height={380} rx={12} fill={COR.creme} /><g transform="translate(-540 -1000)"><Napo x={540} y={1150} s={0.45} t={t} crianca expressao="bravo" /></g></g>)}</Camada><Camada k={1.3}><Plateia t={t} y={1440} /></Camada></>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['200 ANOS', 0.05, undefined, 160], ['E O DESENHO FICOU', 'm0', COR.vermelho, 100]], art: ({t}) => (<Camada><Folha x={300} y={1040} w={360} h={520} rot={-5}><g transform="translate(-300 -1040)"><Napo x={300} y={1240} s={0.55} t={t} crianca expressao="bravo" /></g></Folha><g opacity={0.3}><Napo x={780} y={1320} s={0.75} t={t} expressao="sorriso" /></g></Camada>)},
	{ceu: 'aurora', fase: 'verdade', raios: COR.creme, titulo: [['QUEM GANHOU?', 0.05, undefined, 125], ['UM LÁPIS', 'm0', COR.ouro2, 180]], art: ({t}) => (<Camada><g transform={`translate(540 1030) rotate(${38 + Math.sin(t * 3) * 6}) scale(${1 + t * 0.03})`}><rect x={-60} y={-300} width={120} height={470} fill={COR.ouro} /><rect x={15} y={-300} width={45} height={470} fill={COR.ouro2} /><rect x={-60} y={-370} width={120} height={70} rx={20} fill="#ff8fb0" /><path d="M-60 170 L0 320 L60 170Z" fill="#f2d3a4" /><path d="M-20 270 L0 320 L20 270Z" fill={COR.tinta} /></g></Camada>)},
	{ceu: 'verde', fase: '', titulo: [['QUAL A SUA', 0.05, undefined, 140], ['ALTURA?', 'm0', COR.vermelho, 170]], art: ({t, mola, m}) => (<><Salao cor="#1c6650" /><Camada><Regua x={130} y={1340} alt={620} texto="" /><Boneco x={420} y={1340} s={0.85} t={t} roupa="sueter" cor="#3f5aa0" expressao="sorriso" /><Boneco x={760} y={1340} s={0.6} t={t} roupa="camisa" cor="#dc3331" expressao="bravo" /><Tique x={760} y={800} s={1.3} p={mola(m(0))} /></Camada></>)},
	{ceu: 'vermelho', fase: '', cta: true, raios: COR.ouro, art: ({t}) => (<Camada><Napo x={540} y={1340} s={0.62} t={t} expressao="alegre" bracoD={[150, 30]} /></Camada>)},
]);

// "Vaca é burra?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Colina, Nuvem, Placa, Tique, Txt, serie} from '../../pecas/mito';

// Vaca parda de perfil, olhando para a direita, segurando a vassoura na boca. vai = balanço do cabo (graus).
const Vaca: React.FC<{x?: number; y?: number; s?: number; t: number; vassoura?: boolean; cabo?: boolean; feliz?: boolean}> = ({x = 500, y = 1100, s = 1, t, vassoura = true, cabo, feliz}) => {
	const vai = Math.sin(t * 6) * 6;
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<ellipse cx={0} cy={235} rx={340} ry={28} fill={COR.tinta} opacity={0.3} />
			{[-210, -110, 90, 180].map((px, i) => <g key={px}><rect x={px} y={40} width={62} height={190} rx={26} fill={i % 2 ? '#8a6248' : '#a2765a'} /><rect x={px} y={196} width={62} height={38} rx={10} fill="#3a2a2a" /></g>)}
			<path d={`M-262 -90 q-80 40 ${-60 + Math.sin(t * 3) * 30} 190`} stroke="#8a6248" strokeWidth={20} fill="none" strokeLinecap="round" />
			<rect x={-280} y={-140} width={530} height={260} rx={125} fill="#a2765a" />
			<ellipse cx={-30} cy={95} rx={90} ry={44} fill="#f2b7a8" />
			<g transform={`rotate(${Math.sin(t * 3) * 3} 210 -60)`}>
				<path d="M170 -90 L270 -190 L360 -120 L300 20 L190 40Z" fill="#a2765a" />
				<ellipse cx={330} cy={-120} rx={112} ry={120} fill="#b4866a" />
				<ellipse cx={226} cy={-190} rx={62} ry={28} fill="#8a6248" transform="rotate(-24 226 -190)" />
				<ellipse cx={436} cy={-196} rx={56} ry={26} fill="#8a6248" transform="rotate(26 436 -196)" />
				<path d="M278 -222 q-8 -60 30 -76 q-4 40 20 68Z" fill={COR.creme} /><path d="M372 -224 q14 -58 54 -60 q-30 32 -18 74Z" fill={COR.creme} />
				{[300, 376].map((ex) => feliz ? <path key={ex} d={`M${ex - 18} -140 q18 -22 36 0`} stroke={COR.tinta} strokeWidth={10} fill="none" strokeLinecap="round" /> : <g key={ex}><circle cx={ex} cy={-142} r={17} fill={COR.tinta} /><circle cx={ex - 5} cy={-148} r={5} fill="#fff" /></g>)}
				<ellipse cx={352} cy={-42} rx={90} ry={58} fill="#e9cdb8" />
				<circle cx={326} cy={-52} r={11} fill="#5a3a34" /><circle cx={386} cy={-52} r={11} fill="#5a3a34" />
				{vassoura && (
					<g transform={`translate(350 -18) rotate(${vai})`}>
						<path d={cabo ? 'M40 10 L-430 190' : 'M40 6 L-330 -250'} stroke="#e0b060" strokeWidth={26} strokeLinecap="round" />
						{cabo ? (
							<g transform="translate(70 0) rotate(-20)"><rect x={-30} y={-60} width={70} height={120} rx={16} fill={COR.vermelho} />{[-44, -18, 8, 34].map((b) => <rect key={b} x={36} y={b} width={60} height={14} rx={6} fill={COR.ouro} />)}</g>
						) : (
							<g transform="translate(-350 -264) rotate(34)"><rect x={-80} y={-30} width={160} height={56} rx={16} fill={COR.vermelho} />{Array.from({length: 7}, (_, i) => <rect key={i} x={-74 + i * 23} y={20} width={14} height={72} rx={6} fill={COR.ouro} />)}</g>
						)}
					</g>
				)}
			</g>
		</g>
	);
};
const Pasto: React.FC<{t: number}> = ({t}) => (
	<g><Nuvem x={((t * 60) % 1300) - 100} y={680} s={0.8} opacity={0.8} /><Colina y={1270} cor="#4f9a5a" semente={3} /><Colina y={1330} cor="#3c7a4a" semente={8} /></g>
);

export const pecas = serie('mvac', [
	{ceu: 'dia', fase: '', titulo: [['ELA SE COÇA', -1, undefined, 160], ['COM VASSOURA', -1, COR.vermelho, 140]], art: ({t}) => (<Camada><Pasto t={t} /><Vaca t={t} feliz s={0.95} /></Camada>)},
	{ceu: 'frio', fase: '', tremor: 'm0', titulo: [['E DIZEM QUE', 0.05, undefined, 150]], carimbo: {texto: 'BURRA?', em: 'm0', y: 640, s: 0.85}, art: ({t}) => (<Camada><Pasto t={t} /><Vaca t={t} vassoura={false} /></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['VERONIKA', 0.05, COR.tinta, 180], ['DA ÁUSTRIA', 'm0', COR.ouro2, 150]], art: ({t}) => (<Camada><path d="M60 1280 L300 800 L460 1060 L660 720 L1020 1280Z" fill="#5a4a7a" /><path d="M600 800 L660 720 L730 830 L680 812 L650 840Z" fill="#fff" /><Pasto t={t} /><Vaca t={t} vassoura={false} feliz s={0.85} /></Camada>)},
	{ceu: 'verde', fase: '', titulo: [['CIENTISTAS', 0.05, undefined, 160], ['FORAM TESTAR', 'm0', COR.vermelho, 140]], art: ({t}) => (<Camada><Pasto t={t} /><Vaca x={380} t={t} vassoura={false} s={0.72} /><Boneco x={830} y={1330} s={0.72} t={t} roupa="casaco" cor="#f4f7ff" cor2="#3f5aa0" oculos expressao="surpreso" /><g transform="translate(560 1270) rotate(-4)"><rect x={-190} y={-10} width={300} height={20} rx={9} fill="#e0b060" /><rect x={100} y={-44} width={90} height={60} rx={12} fill={COR.vermelho} /></g></Camada>)},
	{ceu: 'dia', fase: '', titulo: [['NAS COSTAS:', 0.05, undefined, 155], ['AS CERDAS', 'm0', COR.tinta, 175]], art: ({t, mola, m}) => (<Camada><Pasto t={t} /><Vaca t={t} feliz /><Placa x={300} y={760} texto="PELE GROSSA" p={mola(m(0))} /></Camada>)},
	{ceu: 'aurora', fase: '', titulo: [['PARTE DELICADA:', 0.05, undefined, 125], ['O CABO', 'm0', COR.vermelho, 190]], art: ({t}) => (<Camada><Pasto t={t} /><Vaca t={t} cabo /></Camada>)},
	{ceu: 'vermelho', fase: '', raios: COR.creme, tremor: 'm0', titulo: [['1 FERRAMENTA', 0.05, undefined, 140], ['2 USOS', 'm0', COR.tinta, 190]], art: ({t, mola, m}) => (<Camada>{[[300, 'CERDAS', 0.1], [780, 'CABO', m(0)]].map(([x, r, e], i) => <g key={String(r)} transform={`translate(${x} ${940 + Math.sin(t * 3 + i * 2) * 14}) scale(${mola(Number(e))})`}><circle r={190} fill={COR.creme} />{i === 0 ? <g><rect x={-10} y={-150} width={20} height={190} rx={9} fill="#c8963c" /><rect x={-90} y={30} width={180} height={52} rx={14} fill={COR.vermelho} />{Array.from({length: 8}, (_, j) => <rect key={j} x={-84 + j * 22} y={78} width={12} height={62} rx={6} fill={COR.ouro2} />)}</g> : <rect x={-14} y={-150} width={28} height={300} rx={13} fill="#c8963c" transform="rotate(35)" />}<Txt x={0} y={260} tam={70} cor={COR.creme}>{String(r)}</Txt></g>)}</Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['ALÉM DE NÓS,', 0.05, undefined, 140], ['SÓ CHIMPANZÉS', 'm0', COR.ouro2, 135]], art: ({t, mola, m}) => (<Camada><g transform={`translate(540 ${960 + Math.sin(t * 2.5) * 12}) scale(${mola(m(0))})`}>{[-1, 1].map((l) => <g key={l}><circle cx={l * 190} cy={-20} r={80} fill="#4a2c22" /><circle cx={l * 190} cy={-20} r={44} fill="#c99470" /></g>)}<circle r={200} fill="#4a2c22" /><path d="M0 -90 C-50 -150 -160 -110 -140 -10 C-170 130 -60 180 0 180 C60 180 170 130 140 -10 C160 -110 50 -150 0 -90Z" fill="#c99470" />{[-62, 62].map((ex) => <g key={ex}><circle cx={ex} cy={-30} r={24} fill={COR.tinta} /><circle cx={ex - 7} cy={-38} r={8} fill="#fff" /></g>)}<path d="M-60 100 Q0 140 60 100" stroke={COR.tinta} strokeWidth={14} fill="none" strokeLinecap="round" /><circle cx={-18} cy={48} r={9} fill="#5a3a34" /><circle cx={18} cy={48} r={9} fill="#5a3a34" /></g></Camada>)},
	{ceu: 'frio', fase: '', titulo: [['É UMA VACA SÓ', 0.05, undefined, 140], ['NÃO SÃO TODAS', 'm0', COR.vermelho, 135]], art: ({t, mola}) => (<Camada><Pasto t={t} /><Vaca t={t} s={0.6} x={500} y={1150} feliz /><Placa x={540} y={760} texto="1 CASO ESTUDADO" p={mola(0.4)} /></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['QUE BICHO JÁ', 0.05, undefined, 150], ['TE SURPREENDEU?', 'm0', COR.tinta, 122]], art: ({t}) => (<Camada><Pasto t={t} /><Vaca t={t} s={0.6} x={380} y={1150} vassoura={false} /><Boneco x={800} y={1330} s={0.7} t={t} roupa="sueter" cor={COR.azul} expressao="surpreso" />{[0, 1].map((i) => <Txt key={i} x={360 + i * 380} y={780 + Math.sin(t * 3 + i * 2) * 36} tam={160} cor={COR.ouro}>?</Txt>)}</Camada>)},
	{ceu: 'verde', fase: '', cta: true, linha: 'PARA VER O PRÓXIMO', raios: COR.ouro, art: ({t, mola}) => (<Camada><Vaca t={t} feliz s={0.6} x={500} y={1120} /><Tique x={840} y={830} s={1.2} p={mola(1.4)} /></Camada>)},
]);

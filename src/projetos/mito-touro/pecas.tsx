// "O touro odeia vermelho?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Colina, Plateia, Tique, Txt, mix, serie} from '../../pecas/mito';

const Touro: React.FC<{x: number; y: number; s?: number; t: number; bravo?: boolean; vira?: boolean; corre?: boolean}> = ({x, y, s = 1, t, bravo, vira, corre}) => (
	<g transform={`translate(${x} ${y + (corre ? Math.abs(Math.sin(t * 9)) * -24 : Math.sin(t * 2.4) * 5)}) scale(${vira ? -s : s} ${s})`}>
		{[-150, -80, 70, 140].map((px, i) => <rect key={px} x={px - 24} y={60} width={48} height={150} rx={20} fill="#3a2430" transform={corre ? `rotate(${Math.sin(t * 9 + i * 1.6) * 24} ${px} 70)` : undefined} />)}
		<path d={`M-190 -40 q-90 ${10 + Math.sin(t * 5) * 30} -80 120`} stroke="#3a2430" strokeWidth={18} fill="none" strokeLinecap="round" />
		<ellipse rx={220} ry={120} fill="#5a3344" />
		<g transform="translate(200 -60)">
			<path d="M-60 -70 C-130 -90 -140 -160 -100 -190 C-100 -130 -60 -110 -30 -100Z M60 -70 C130 -90 140 -160 100 -190 C100 -130 60 -110 30 -100Z" fill="#fff0d4" />
			<ellipse rx={95} ry={105} fill="#6a3d50" />
			<ellipse cy={55} rx={70} ry={45} fill="#c98a8a" />
			<circle cx={-24} cy={58} r={10} fill={COR.tinta} /><circle cx={24} cy={58} r={10} fill={COR.tinta} />
			<circle cx={-36} cy={-24} r={13} fill="#fff" /><circle cx={36} cy={-24} r={13} fill="#fff" /><circle cx={-33} cy={-22} r={7} fill={COR.tinta} /><circle cx={39} cy={-22} r={7} fill={COR.tinta} />
			{bravo && <path d="M-60 -58 L-14 -38 M60 -58 L14 -38" stroke={COR.tinta} strokeWidth={13} strokeLinecap="round" />}
		</g>
	</g>
);
const Capa: React.FC<{x: number; y: number; t: number; s?: number; cor?: string}> = ({x, y, t, s = 1, cor = COR.vermelho}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d={`M-170 -190 H170 C${140 + Math.sin(t * 6) * 60} 0 ${230 + Math.sin(t * 6 + 1) * 60} 100 ${200 + Math.sin(t * 6) * 40} 230 Q0 ${170 + Math.sin(t * 7) * 40} -200 230 C${-230 + Math.sin(t * 6 + 2) * 60} 90 -140 0 -170 -190Z`} fill={cor} />
		<rect x={-200} y={-210} width={400} height={26} rx={13} fill={COR.madeira2} />
	</g>
);
const Gente: React.FC<{x: number; t: number; cor: string; s?: number; anda?: boolean; e?: 'sorriso' | 'surpreso' | 'alegre' | 'desconfiado' | 'neutro'; fase?: number}> = ({x, t, cor, s = 0.6, anda, e = 'sorriso', fase = 0}) => (
	<Boneco x={x} y={1280} s={s} t={t} fase={fase} cor={cor} cor2={cor === COR.vermelho ? COR.vermelho : '#33406e'} expressao={e} anda={anda ? t * 9 + fase : 0} bracoD={anda ? [100, 40] : [14, 6]} bracoE={anda ? [100, 40] : [14, 6]} />
);
const Arena: React.FC = () => (<g><rect x={-300} y={1180} width={1700} height={900} fill="#d9a45a" /><rect x={-300} y={1110} width={1700} height={70} fill="#8a3a2a" /></g>);

export const pecas = serie('mtou', [
	{ceu: 'entardecer', titulo: [['TOURO ODEIA', -1, undefined, 140], ['VERMELHO?', -1, COR.vermelho, 170]], art: ({t}) => (<Camada><Arena /><Touro x={540} y={1010} t={t} s={mix(1.2, 1.45, t / 3)} bravo /></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['TE CONTARAM', 0.05, undefined, 128], ['FICA FURIOSO', 'm0', COR.tinta, 135]], art: ({t}) => (<Camada><Arena /><Capa x={780} y={980} t={t} s={0.8} /><Touro x={330} y={1090} t={t} s={0.85} bravo /></Camada>)},
	{ceu: 'dia', titulo: [['ESTÁ NO', 0.05, undefined, 160], ['DESENHO E FILME', 'm0', COR.vermelho, 115]], art: ({t}) => (<Camada><rect x={150} y={720} width={780} height={500} rx={40} fill={COR.tinta} /><rect x={185} y={755} width={710} height={430} fill="#8fd0ee" /><Touro x={520} y={1000} t={t} s={0.75} bravo corre /><Capa x={800} y={1000} t={t} s={0.5} /></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, carimbo: {texto: 'MITO', em: 'm0', y: 960, s: 1.6}, titulo: [['MAS ESTÁ', 0.05, undefined, 150]], art: ({t}) => (<Camada><Capa x={540} y={980} t={t} s={1.5} /></Camada>)},
	{ceu: 'verde', fase: 'verdade', titulo: [['O BOI VÊ', 0.05, undefined, 160], ['MENOS CORES', 'm0', COR.ouro2, 140]], art: ({t}) => (<Camada><Colina y={1180} cor="#3f8f4a" /><Touro x={520} y={1010} t={t} s={1.15} /></Camada>)},
	{ceu: 'noite', fase: 'verdade', numero: {valor: '2', rotulo: 'TIPOS DE CÉLULA', sub: 'PARA VER COR', y: 280, tam: 320}, art: ({t}) => (<Camada><circle cx={360 + Math.sin(t * 3) * 20} cy={1040} r={150} fill="#3f7fd0" /><circle cx={720 - Math.sin(t * 3) * 20} cy={1040} r={150} fill="#d9c24a" /></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['O VERMELHO', 0.05, undefined, 140], ['NÃO SALTA', 'm0', COR.vermelho, 160]], art: ({t}) => (<Camada><Capa x={300} y={960} t={t} s={0.8} /><Txt x={540} y={1000} tam={160}>→</Txt><Capa x={790} y={960} t={t} s={0.8} cor="#8a7a52" /><Txt x={300} y={1280} tam={70}>VOCÊ</Txt><Txt x={790} y={1280} tam={70}>O BOI</Txt></Camada>)},
	{ceu: 'aurora', fase: 'verdade', tremor: 'm0', titulo: [['O QUE CHAMA', 0.05, undefined, 135], ['É MOVIMENTO', 'm0', COR.ouro2, 140]], art: ({t}) => (<Camada><Arena /><Capa x={540 + Math.sin(t * 5) * 260} y={950} t={t} s={1} cor="#9aa6bd" /></Camada>)},
	{ceu: 'teatro', fase: 'verdade', numero: {valor: '2007', rotulo: 'TESTE NA TV', sub: 'PROGRAMA AMERICANO', y: 280, tam: 280}, art: ({t}) => (<Camada><g transform={`translate(540 1030) rotate(${Math.sin(t * 2) * 2})`}><rect x={-300} y={-190} width={600} height={380} rx={40} fill="#2c3f78" /><rect x={-265} y={-155} width={530} height={310} fill="#8fd0ee" /><Txt x={0} y={40} tam={130} cor={COR.tinta}>TESTE</Txt></g></Camada>)},
	{ceu: 'dia', fase: 'verdade', titulo: [['3 BONECOS', 0.05, undefined, 150], ['3 CORES', 'm0', COR.vermelho, 170]], art: ({t}) => (<Camada><Arena /><Gente x={220} t={t * 0.2} cor={COR.vermelho} e="neutro" /><Gente x={540} t={t * 0.2} cor="#2c6fd0" e="neutro" fase={1} /><Gente x={860} t={t * 0.2} cor="#f4f7ff" e="neutro" fase={2} /></Camada>)},
	{ceu: 'entardecer', fase: 'verdade', titulo: [['ATACOU TODOS', 0.05, undefined, 130], ['VERMELHO POR ÚLTIMO', 'm0', COR.vermelho, 88]], art: ({t}) => (<Camada><Arena /><Gente x={220} t={t} cor={COR.vermelho} e="neutro" /><Gente x={540} t={t} cor="#2c6fd0" e="neutro" /><Gente x={860} t={t} cor="#f4f7ff" e="neutro" /><Touro x={mix(1150, 400, Math.min(1, t / 2.6))} y={1150} t={t} s={0.6} vira corre bravo /></Camada>)},
	{ceu: 'dia', fase: 'verdade', titulo: [['DE VERMELHO', 0.05, undefined, 130], ['E PARADA', 'm0', COR.vermelho, 170]], art: ({t}) => (<Camada><Arena /><Gente x={540} t={t * 0.2} cor={COR.vermelho} s={0.85} e="neutro" /></Camada>)},
	{ceu: 'verde', fase: 'verdade', titulo: [['OUTRAS DUAS', 0.05, undefined, 140], ['SE MEXENDO', 'm0', COR.ouro2, 150]], art: ({t}) => (<Camada><Arena /><Gente x={260 + Math.sin(t * 3) * 130} t={t} cor="#2c6fd0" s={0.75} anda /><Gente x={820 - Math.sin(t * 3) * 130} t={t} cor="#f4f7ff" s={0.75} anda fase={2} /></Camada>)},
	{ceu: 'vermelho', fase: 'verdade', tremor: 'm0', titulo: [['FOI ATRÁS', 0.05, undefined, 150], ['DE QUEM MEXIA', 'm0', COR.tinta, 125]], art: ({t}) => (<Camada><Arena /><Gente x={mix(520, 930, Math.min(1, t / 2))} t={t} cor="#2c6fd0" anda e="surpreso" /><Touro x={mix(100, 560, Math.min(1, t / 2))} y={1140} t={t} s={0.75} corre bravo /></Camada>)},
	{ceu: 'dia', fase: 'verdade', titulo: [['O VERMELHO?', 0.05, undefined, 135], ['IGNOROU', 'm0', COR.vermelho, 180]], art: ({t, mola, m}) => (<Camada><Arena /><Gente x={280} t={t * 0.2} cor={COR.vermelho} s={0.75} e="alegre" /><Touro x={mix(720, 830, t / 2)} y={1130} t={t} s={0.7} /><Tique x={280} y={720} s={1.4} p={mola(m(0))} /></Camada>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['ENTÃO POR QUE', 0.05, undefined, 120], ['A CAPA É VERMELHA?', 'm0', COR.vermelho, 92]], art: ({t}) => (<Camada><Capa x={540} y={990} t={t} s={1.3} /><Txt x={540} y={1070} tam={300} cor={COR.creme}>?</Txt></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['POR', 0.05, undefined, 170], ['TRADIÇÃO', 'm0', COR.vermelho, 180]], art: ({t}) => (<Camada><Capa x={540} y={980} t={t * 0.6} s={1.3} /></Camada>)},
	{ceu: 'teatro', fase: 'verdade', titulo: [['QUEM VÊ É', 0.05, undefined, 150], ['O PÚBLICO', 'm0', COR.ouro2, 160]], art: ({t}) => (<Camada><Capa x={540} y={860} t={t} s={0.75} /><Plateia t={t} y={1190} n={7} /></Camada>)},
	{ceu: 'verde', fase: '', titulo: [['VOCÊ ACHAVA', 0.05, undefined, 130], ['QUE ERA A COR?', 'm0', COR.vermelho, 120]], art: ({t}) => (<Camada><Colina y={1190} cor="#3f8f4a" /><Touro x={520} y={1010} t={t} s={1.1} /><Txt x={820} y={760 + Math.sin(t * 3) * 25} tam={200} cor={COR.creme}>?</Txt></Camada>)},
	{ceu: 'vermelho', fase: '', cta: true, raios: COR.ouro, art: ({t}) => (<Camada><Touro x={520} y={1090} t={t} s={0.75} /></Camada>)},
]);

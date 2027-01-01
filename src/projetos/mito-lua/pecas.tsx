// "O lado escuro da Lua é escuro?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Estrelas, Globo, Placa, Tique, Txt, rnd, serie} from '../../pecas/mito';

// Lua grande. longe = lado de trás (muitas crateras, sem manchas). sombra: 0 = toda iluminada, 1 = metade no escuro.
const Lu: React.FC<{x?: number; y?: number; r?: number; longe?: boolean; sombra?: number; giro?: number; rosto?: boolean}> = ({x = 540, y = 920, r = 280, longe, sombra = 0, giro = 0, rosto}) => (
	<g transform={`translate(${x} ${y})`}>
		<circle r={r * 1.18} fill="#fff0c8" opacity={0.14} />
		<circle r={r} fill="#dcd6c8" />
		<g transform={`rotate(${giro})`}>
			{!longe && [[-0.3, -0.35, 0.3], [0.18, -0.2, 0.24], [-0.15, 0.25, 0.34], [0.35, 0.2, 0.18]].map(([a, b, c], i) => <ellipse key={i} cx={a * r} cy={b * r} rx={c * r} ry={c * r * 0.8} fill="#8e8a94" />)}
			{Array.from({length: longe ? 46 : 12}, (_, i) => {
				const d = Math.sqrt(rnd(i + 3)) * r * 0.86;
				const a = rnd(i + 31) * 6.283;
				const s = r * (0.025 + rnd(i + 8) ** 3 * 0.13);
				return <g key={i}><circle cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={s} fill="#aaa497" /><circle cx={Math.cos(a) * d + s * 0.2} cy={Math.sin(a) * d + s * 0.2} r={s * 0.68} fill="#c5bfb0" /></g>;
			})}
		</g>
		{sombra > 0.01 && <path d={`M0 ${-r} A${r} ${r} 0 0 1 0 ${r} A${r * Math.abs(1 - sombra)} ${r} 0 0 ${sombra > 1 ? 1 : 0} 0 ${-r}Z`} fill={COR.tinta} opacity={0.82} />}
		{rosto && <g fill={COR.tinta}><circle cx={-r * 0.25} cy={-r * 0.05} r={r * 0.07} /><circle cx={r * 0.25} cy={-r * 0.05} r={r * 0.07} /><path d={`M${-r * 0.2} ${r * 0.25} q${r * 0.2} ${r * 0.2} ${r * 0.4} 0`} stroke={COR.tinta} strokeWidth={r * 0.06} fill="none" strokeLinecap="round" /></g>}
	</g>
);
const Sol: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<g transform={`rotate(${t * 30})`}>{Array.from({length: 12}, (_, i) => <rect key={i} x={-9} y={-170} width={18} height={56} rx={9} fill={COR.ouro} transform={`rotate(${i * 30})`} />)}</g>
		<circle r={100} fill={COR.ouro} />
	</g>
);
const Sonda: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		{[-1, 1].map((l) => <rect key={l} x={l * 130 - 70} y={-36} width={140} height={72} rx={8} fill="#3d7fd6" stroke={COR.tinta} strokeWidth={9} />)}
		<rect x={-58} y={-58} width={116} height={116} rx={26} fill={COR.creme} stroke={COR.tinta} strokeWidth={10} />
		<circle r={24} fill={COR.tinta} /><path d="M0 -58 V-110" stroke={COR.creme} strokeWidth={9} /><circle cy={-116} r={14} fill={COR.vermelho} />
	</g>
);

export const pecas = serie('mlua', [
	{ceu: 'noite', fase: '', titulo: [['O LADO "ESCURO"', -1, undefined, 135], ['PEGA SOL', -1, COR.ouro2, 190]], art: ({t}) => (<Camada><Estrelas t={t} ate={1500} /><Sol x={130 + t * 40} y={700} t={t} s={0.9} /><Lu longe giro={t * 14 - 10} x={600} y={960} r={290} sombra={Math.max(0, 1 - t * 0.9)} /></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['TE DISSERAM:', 0.05, undefined, 140], ['SEMPRE ESCURO', 'm0', COR.tinta, 135]], art: ({t}) => (<Camada><Estrelas t={t} /><Lu sombra={1} r={270 + t * 6} /></Camada>)},
	{ceu: 'vermelho', fase: '', tremor: 'm0', titulo: [['NÃO', 0.05, undefined, 230], ['EXISTE', 'm0', COR.tinta, 220]], art: ({t, mola, m}) => (<Camada><Lu sombra={1 - Math.min(1, t * 1.4)} y={1000} r={240} /><Tique x={780} y={1130} s={1.9} p={mola(m(0))} x2 /></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['EXISTE O LADO', 0.05, undefined, 140], ['QUE NÃO VEMOS', 'm0', COR.vermelho, 135]], art: ({t}) => (<Camada><Estrelas t={t} /><Globo x={240} y={1050} r={150} giro={t * 30} /><Lu x={720} y={850} r={180} /><Placa x={800} y={1140} texto="ESCONDIDO" p={1} /><path d="M400 1000 L540 925" stroke={COR.creme} strokeWidth={10} strokeDasharray="20 20" strokeDashoffset={-t * 90} /></Camada>)},
	{ceu: 'frio', fase: '', titulo: [['GIRA E DÁ A VOLTA', 0.05, undefined, 120], ['NO MESMO TEMPO', 'm0', COR.tinta, 125]], art: ({t}) => { const a = t * 1.7; const x = 540 + Math.cos(a) * 340; const y = 950 + Math.sin(a) * 250; return (<Camada><ellipse cx={540} cy={950} rx={340} ry={250} fill="none" stroke={COR.creme} strokeWidth={8} strokeDasharray="18 22" /><Globo x={540} y={950} r={130} giro={t * 40} /><g transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI + 90})`}><Lu x={0} y={0} r={92} rosto /></g></Camada>); }},
	{ceu: 'roxo', fase: '', titulo: [['SEMPRE A', 0.05, undefined, 160], ['MESMA CARA', 'm0', COR.ouro2, 165]], art: ({t}) => (<Camada><Estrelas t={t} /><Lu rosto r={290} y={940 + Math.sin(t * 2.5) * 14} /></Camada>)},
	{ceu: 'aurora', fase: '', titulo: [['MAS O SOL', 0.05, undefined, 160], ['NÃO ESTÁ AQUI', 'm0', COR.tinta, 135]], art: ({t, mola}) => (<Camada><Globo x={270} y={1070} r={160} giro={t * 25} /><g transform={`translate(780 780) scale(${mola(0.2)})`}><Sol x={0} y={0} t={t} s={1.1} /></g></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['A LUZ PASSA', 0.05, undefined, 150], ['POR ELA INTEIRA', 'm0', COR.ouro2, 130]], art: ({t}) => (<Camada><Estrelas t={t} /><Lu giro={t * 20} sombra={((t * 0.75) % 2)} /></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['NA LUA NOVA', 0.05, undefined, 150], ['ATRÁS: ILUMINADO', 'm0', COR.tinta, 115]], art: ({t, mola}) => (<Camada><Sol x={920} y={760} t={t} s={0.8} /><g><Lu x={300} y={960} r={180} sombra={2} /><Placa x={300} y={1200} texto="DAQUI" p={1} /></g><g transform={`translate(700 960) scale(${mola(0.5)})`}><Lu x={0} y={0} r={180} longe /></g><Placa x={700} y={1200} texto="LÁ ATRÁS" p={mola(0.9)} /></Camada>)},
	{ceu: 'noite', fase: '', numero: {valor: '1959', rotulo: 'NINGUÉM TINHA VISTO', y: 300, tam: 290}, art: ({t}) => (<Camada><Estrelas t={t} /><Lu sombra={1} y={1040} r={220} /><Txt x={540} y={1100} tam={200} cor={COR.creme}>?</Txt></Camada>)},
	{ceu: 'frio', fase: '', titulo: [['SONDA SOVIÉTICA', 0.05, undefined, 125], ['AS 1ªs FOTOS', 'm0', COR.vermelho, 150]], art: ({t, mola, m}) => (<Camada><Estrelas t={t} /><Lu longe x={340} y={1040} r={210} /><Sonda x={520 + t * 130} y={730 + t * 30} rot={10 + Math.sin(t * 2) * 5} /><g transform={`translate(760 1050) rotate(6) scale(${mola(m(0))})`}><rect x={-140} y={-150} width={280} height={330} fill={COR.creme} /><rect x={-118} y={-128} width={236} height={236} fill={COR.tinta} /><Lu x={0} y={-10} r={88} longe /></g></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['SURPRESA:', 0.05, undefined, 170], ['É BEM DIFERENTE', 'm0', COR.tinta, 125]], art: ({mola}) => (<Camada><g transform={`translate(300 930) scale(${mola(0.1)})`}><Lu x={0} y={0} r={200} /></g><g transform={`translate(760 930) scale(${mola(0.5)})`}><Lu x={0} y={0} r={200} longe /></g><Placa x={300} y={1200} texto="FRENTE" p={mola(0.4)} /><Placa x={760} y={1200} texto="ATRÁS" p={mola(0.8)} /></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['MAIS CRATERAS', 0.05, undefined, 140], ['QUASE SEM MANCHA', 'm0', COR.vermelho, 115]], art: ({t}) => (<Camada><Estrelas t={t} /><Lu longe giro={t * 12} r={300 + t * 20} /></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['CASCA MAIS', 0.05, undefined, 160], ['GROSSA. POR QUÊ?', 'm0', COR.tinta, 120]], art: ({t, mola}) => (<Camada><g transform={`translate(540 950) scale(${mola(0.1)}) rotate(${Math.sin(t * 1.4) * 4})`}><circle r={290} fill="#c5bfb0" /><circle cx={-34} r={222} fill="#b0603f" /><circle cx={-34} r={110} fill={COR.ouro} /></g><Placa x={830} y={780} texto="ATRÁS" p={mola(0.6)} /></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['2019: SONDA', 0.05, undefined, 150], ['CHINESA POUSA', 'm0', COR.vermelho, 135]], art: ({t, mola}) => (<Camada><Estrelas t={t} /><path d="M-60 1180 Q540 1040 1140 1180 V1600 H-60Z" fill="#c5bfb0" />{[[200, 1210, 60], [470, 1290, 38], [860, 1220, 72]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r} ry={r * 0.4} fill="#aaa497" />)}<g transform={`translate(540 ${1020 - Math.max(0, 1.8 - t) * 220})`}><path d="M-100 40 L-160 120 M100 40 L160 120" stroke={COR.tinta} strokeWidth={22} /><Sonda x={0} y={0} s={1.1} />{t < 1.8 && <path d="M-30 70 L0 170 L30 70Z" fill="#ff7a2f" />}</g><Tique x={800} y={860} s={1.3} p={mola(2)} /></Camada>)},
	{ceu: 'aurora', fase: '', titulo: [['ABRIL DE 2026:', 0.05, undefined, 145], ['4 ASTRONAUTAS', 'm0', COR.tinta, 130]], art: ({t}) => (<Camada><Estrelas t={t} /><Lu longe x={540} y={1180} r={330} giro={t * 6} /><g transform={`translate(${200 + t * 150} ${760 + Math.sin(t * 2) * 12}) rotate(8)`}><path d="M-160 -70 H60 Q180 -30 200 0 Q180 30 60 70 H-160Z" fill={COR.creme} stroke={COR.tinta} strokeWidth={11} />{[-110, -55, 0, 55].map((x) => <circle key={x} cx={x} r={22} fill="#3d7fd6" stroke={COR.tinta} strokeWidth={7} />)}<path d="M-160 -50 l-70 -10 v120 l70 -10Z" fill="#8d8aa8" /></g></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['40 MINUTOS', 0.05, undefined, 165], ['SEM CONTATO', 'm0', COR.vermelho, 155]], art: ({t, mola, m}) => (<Camada><Estrelas t={t} /><Globo x={220} y={1050} r={140} giro={t * 20} /><Lu x={580} y={950} r={200} longe /><Sonda x={880} y={900 + Math.sin(t * 2) * 30} s={0.65} />{[0, 1, 2].map((i) => <path key={i} d={`M${320 + i * 24} ${890 - i * 30} q30 40 0 90`} stroke={COR.creme} strokeWidth={9} fill="none" opacity={((t * 2) % 1) > i / 3 ? 1 : 0.2} />)}<Tique x={380} y={820} p={mola(m(0))} x2 /></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['NÃO É ESCURO', 0.05, undefined, 150], ['É ESCONDIDO', 'm0', COR.ouro2, 160]], raios: COR.ouro, art: ({t}) => (<Camada><Lu longe r={280} y={960} giro={t * 10} /></Camada>)},
	{ceu: 'noite', fase: '', titulo: [['O QUE VOCÊ', 0.05, undefined, 150], ['ESPERAVA VER?', 'm0', COR.vermelho, 135]], art: ({t}) => (<Camada><circle cx={540} cy={920} r={330} fill="#141a3c" /><Lu longe x={540 + Math.sin(t) * 60} y={900} r={190} giro={t * 8} /><circle cx={540} cy={920} r={340} fill="none" stroke={COR.creme} strokeWidth={46} /><Boneco x={300} y={1380} s={0.75} t={t} roupa="casaco" cor="#ff7a2f" cor2="#c85a20" costas /></Camada>)},
	{ceu: 'aurora', fase: '', cta: true, linha: 'PARA A PRÓXIMA', raios: COR.ouro, art: ({t}) => (<Camada><Estrelas t={t} /><Lu rosto x={540} y={1040} r={190 + Math.sin(t * 3) * 6} /></Camada>)},
]);

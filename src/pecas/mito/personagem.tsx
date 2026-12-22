// Kit "mito x verdade" · Boneco: personagem 2D parametrizável, de frente, com luz e sombra chapadas.
// Origem nos pés (0,0); adulto tem ~720 de altura na escala 1. Plano médio: s 1.6, y ≈ 1700 (rosto em ~740, cintura em ~1330).
import React from 'react';
import {COR, claro, escuro, L, mix, useUid} from './base';

export type Expressao = 'neutro' | 'sorriso' | 'alegre' | 'surpreso' | 'triste' | 'bravo' | 'desconfiado' | 'convencido';
export type Roupa = 'camisa' | 'terno' | 'colete' | 'sueter' | 'vestido' | 'tunica' | 'toga' | 'bispo' | 'noel' | 'casaco';
export type Cabelo = 'curto' | 'lado' | 'longo' | 'coque' | 'cachos' | 'ondas' | 'careca';
export type Chapeu = 'gorro' | 'mitra' | 'cartola' | 'fedora' | 'boina' | 'louros' | 'coco';
export type Barba = 'noel' | 'cheia' | 'bigode';
// [ombro, cotovelo] em graus: 0 = braço caído, 90 = aberto na horizontal, 180 = para cima. Cotovelo soma ao ombro.
export type Braco = [number, number];

export type PropsBoneco = {
	x: number;
	y: number;
	s?: number;
	t?: number; // segundos: respira, pisca, balança
	fase?: number; // desencontra o piscar de vários bonecos
	vira?: boolean;
	crianca?: boolean;
	gordo?: number; // 0 a 1
	pele?: string;
	roupa?: Roupa;
	cor?: string; // cor principal da roupa
	cor2?: string; // calça, camisa de baixo, detalhe
	cabelo?: Cabelo;
	corCabelo?: string;
	barba?: Barba;
	corBarba?: string;
	barbaTam?: number; // comprimento da barba 'noel' (1 = normal)
	chapeu?: Chapeu;
	corChapeu?: string;
	expressao?: Expressao;
	fala?: boolean;
	olhar?: number; // -1 esquerda, 1 direita
	olharY?: number; // -1 cima, 1 baixo
	cabeca?: number; // inclinação em graus
	bracoE?: Braco; // braço do lado ESQUERDO da tela
	bracoD?: Braco;
	maoE?: React.ReactNode; // objeto na mão (origem na palma)
	maoD?: React.ReactNode;
	costas?: boolean; // de costas (sem rosto)
	oculos?: boolean;
	anda?: number; // fase do passo (use t*8); 0 = parado
	sombra?: boolean;
};

const FACE = 'M-80 -22 C-86 -92 -50 -114 0 -114 C50 -114 86 -92 80 -22 C77 42 46 86 0 86 C-46 86 -77 42 -80 -22Z';

const Boca: React.FC<{e: Expressao; abre: number}> = ({e, abre}) => {
	const c = '#5a1f2b';
	if (abre > 0.08)
		return (
			<g>
				<ellipse cx={0} cy={46} rx={22} ry={5 + abre * 17} fill={c} />
				<path d={`M-14 ${42 - abre * 9} Q0 ${46 - abre * 9} 14 ${42 - abre * 9} L13 ${45 - abre * 6} Q0 ${50 - abre * 6} -13 ${45 - abre * 6}Z`} fill="#fff" />
				<ellipse cx={0} cy={50 + abre * 10} rx={12} ry={abre * 6} fill="#e0645f" />
			</g>
		);
	const linha = {fill: 'none', stroke: c, strokeWidth: 6, strokeLinecap: 'round' as const};
	if (e === 'alegre') return (
		<g>
			<path d="M-34 34 Q0 44 34 34 Q28 74 0 74 Q-28 74 -34 34Z" fill={c} />
			<path d="M-30 37 Q0 46 30 37 L27 46 Q0 54 -27 46Z" fill="#fff" />
			<ellipse cx={0} cy={67} rx={15} ry={6} fill="#e0645f" />
		</g>
	);
	if (e === 'sorriso') return <path d="M-26 40 Q0 62 26 40" {...linha} />;
	if (e === 'convencido') return <path d="M-22 48 Q8 56 27 36" {...linha} />;
	if (e === 'surpreso') return <ellipse cx={0} cy={50} rx={14} ry={18} fill={c} />;
	if (e === 'triste') return <path d="M-22 56 Q0 38 22 56" {...linha} />;
	if (e === 'bravo') return <path d="M-22 52 Q0 42 22 52" {...linha} />;
	if (e === 'desconfiado') return <path d="M-20 50 Q4 44 22 50" {...linha} />;
	return <path d="M-18 47 Q0 53 18 47" {...linha} />;
};

const Olhos: React.FC<{e: Expressao; pisca: number; ox: number; oy: number; corS: string; grosso: number}> = ({e, pisca, ox, oy, corS, grosso}) => {
	const ri = e === 'alegre';
	const alt = e === 'surpreso' ? 1.25 : e === 'desconfiado' ? 0.62 : 1;
	const sob: Record<Expressao, [number, number]> = {neutro: [0, 0], sorriso: [-3, -6], alegre: [-8, -8], surpreso: [-20, -6], triste: [-4, -16], bravo: [8, 18], desconfiado: [4, 8], convencido: [-4, 4]};
	const [sy, sr] = sob[e];
	return (
		<g>
			{[-1, 1].map((s) => (
				<g key={s} transform={`translate(${s * 33} -12)`}>
					{ri && pisca < 0.5 ? (
						<path d="M-14 4 Q0 -16 14 4" fill="none" stroke={COR.tinta} strokeWidth={7} strokeLinecap="round" />
					) : (
						<g transform={`scale(1 ${Math.max(0.1, alt * (1 - pisca))})`}>
							<ellipse rx={16} ry={18} fill="#fff" />
							<circle cx={ox * 6} cy={oy * 6 + 1} r={10.5} fill={COR.tinta} />
							<circle cx={ox * 6 - 3.5} cy={oy * 6 - 3.5} r={3.4} fill="#fff" />
						</g>
					)}
					<path
						d={`M-19 ${-31 + sy} Q0 ${-42 + sy} 19 ${-31 + sy}`}
						transform={`rotate(${s * sr + (e === 'desconfiado' && s > 0 ? -16 : 0)} 0 ${-34 + sy})`}
						fill="none"
						stroke={corS}
						strokeWidth={grosso}
						strokeLinecap="round"
					/>
				</g>
			))}
		</g>
	);
};

const CabeloTras: React.FC<{tipo: Cabelo; cor: string}> = ({tipo, cor}) => {
	const d = escuro(cor, 0.25);
	if (tipo === 'longo') return <path d="M-94 -30 C-104 -150 104 -150 94 -30 C98 40 112 90 100 142 C60 160 -60 160 -100 142 C-112 90 -98 40 -94 -30Z" fill={d} />;
	if (tipo === 'coque') return <g fill={d}><circle cx={0} cy={-146} r={42} /><path d="M-90 -20 C-98 -140 98 -140 90 -20 L80 30 L-80 30Z" /></g>;
	if (tipo === 'ondas') return <path d="M-96 -30 C-104 -146 104 -146 96 -30 C112 0 108 40 92 62 C70 74 -70 74 -92 62 C-108 40 -112 0 -96 -30Z" fill={d} />;
	if (tipo === 'cachos') return <g fill={d}>{[-90, -72, -40, 0, 40, 72, 90].map((x, i) => <circle key={i} cx={x} cy={-40 - Math.sqrt(Math.max(0, 8100 - x * x)) * 0.75} r={38} />)}</g>;
	return null;
};
const CabeloFrente: React.FC<{tipo: Cabelo; cor: string}> = ({tipo, cor}) => {
	const cl = claro(cor, 0.16);
	if (tipo === 'careca') return <g fill={cor}><path d="M-86 -44 C-96 -14 -88 16 -78 22 L-74 -36Z" /><path d="M86 -44 C96 -14 88 16 78 22 L74 -36Z" /></g>;
	if (tipo === 'lado') return <g><path d="M-86 -20 C-100 -120 -40 -146 20 -134 C80 -130 100 -84 86 -20 C76 -44 74 -60 62 -74 C20 -54 -40 -58 -62 -84 C-72 -64 -78 -44 -86 -20Z" fill={cor} /><path d="M-60 -104 C-20 -130 30 -126 58 -106 C20 -112 -20 -108 -60 -90Z" fill={cl} /></g>;
	if (tipo === 'cachos') return <g fill={cor}>{[-70, -40, -8, 26, 58, 78].map((x, i) => <circle key={i} cx={x} cy={-92 - (i % 2) * 14 + Math.abs(x) * 0.28} r={29} />)}<circle cx={-30} cy={-118} r={12} fill={cl} /></g>;
	if (tipo === 'curto') return <g><path d="M-86 -14 C-98 -118 -50 -142 4 -140 C64 -140 98 -110 86 -14 C80 -40 76 -58 68 -70 C40 -84 10 -70 -14 -82 C-40 -70 -60 -72 -70 -66 C-78 -50 -82 -34 -86 -14Z" fill={cor} /><path d="M-54 -108 C-20 -130 24 -128 50 -112 C20 -114 -20 -112 -54 -96Z" fill={cl} /></g>;
	return <g><path d="M-90 -6 C-102 -116 -52 -142 0 -140 C52 -142 102 -116 90 -6 C84 -50 60 -80 14 -92 C-20 -78 -74 -60 -90 -6Z" fill={cor} /><path d="M-62 -92 C-30 -122 20 -128 50 -112 C16 -112 -30 -102 -62 -74Z" fill={cl} /></g>;
};

const BarbaDes: React.FC<{tipo: Barba; cor: string; tam: number; balanca: number; costas?: boolean}> = ({tipo, cor, tam, balanca}) => {
	const d = misto2(cor);
	const bigode = (
		<g transform="translate(0 26)">
			<path d="M0 -6 C-18 -20 -52 -12 -66 14 C-46 26 -14 24 0 6 C14 24 46 26 66 14 C52 -12 18 -20 0 -6Z" fill={cor} />
			<path d="M-60 14 C-40 22 -14 20 0 5 C14 20 40 22 60 14 C44 27 14 25 0 8 C-14 25 -44 27 -60 14Z" fill={d} />
		</g>
	);
	if (tipo === 'bigode') return <g transform="translate(0 6) scale(.68)">{bigode}</g>;
	if (tipo === 'cheia')
		return (
			<g>
				<path d="M-82 -18 C-84 60 -54 116 0 116 C54 116 84 60 82 -18 C74 16 58 24 40 22 C20 12 -20 12 -40 22 C-58 24 -74 16 -82 -18Z" fill={cor} />
				<path d="M-24 44 Q0 58 24 44 Q0 74 -24 44Z" fill="#5a1f2b" />
			</g>
		);
	const h = 200 * tam;
	const w = 1 + (tam - 1) * 0.22;
	return (
		<g>
			<g transform={`rotate(${balanca})`}>
				<path d={`M-86 -26 C${-122 * w} 20 ${-116 * w} ${h * 0.5} ${-92 * w} ${h * 0.68} C${-84 * w} ${h * 0.86} ${-52 * w} ${h * 0.9} ${-42 * w} ${h * 0.94} C-28 ${h * 1.08} 20 ${h * 1.1} ${36 * w} ${h * 0.95} C${60 * w} ${h * 0.92} ${84 * w} ${h * 0.84} ${92 * w} ${h * 0.68} C${116 * w} ${h * 0.5} ${122 * w} 20 86 -26 C78 10 56 22 36 16 C16 8 -16 8 -36 16 C-56 22 -78 10 -86 -26Z`} fill={cor} />
				<path d={`M${100 * w} ${h * 0.2} C${112 * w} ${h * 0.5} ${100 * w} ${h * 0.62} ${92 * w} ${h * 0.68} C${84 * w} ${h * 0.84} ${60 * w} ${h * 0.92} ${36 * w} ${h * 0.95} C20 ${h * 1.1} -28 ${h * 1.08} ${-42 * w} ${h * 0.94} C0 ${h * 0.98} ${70 * w} ${h * 0.8} ${100 * w} ${h * 0.2}Z`} fill={d} />
				{[-46, -10, 30].map((x, i) => (
					<path key={i} d={`M${x * w} ${h * 0.46 + i * 8} q${-14} ${h * 0.14} ${6} ${h * 0.26}`} fill="none" stroke={d} strokeWidth={6} strokeLinecap="round" />
				))}
			</g>
			<ellipse cx={0} cy={58} rx={19} ry={12} fill="#7c2632" />
			<path d="M-13 62 Q0 56 13 62 Q0 72 -13 62Z" fill="#e0645f" />
			{bigode}
		</g>
	);
};
const misto2 = (c: string) => escuro(c, 0.16);

const ChapeuDes: React.FC<{tipo: Chapeu; cor: string; balanca: number}> = ({tipo, cor, balanca}) => {
	const d = escuro(cor, 0.3);
	const cl = claro(cor, 0.15);
	switch (tipo) {
		case 'gorro':
			return (
				<g>
					<path d="M-84 -70 C-78 -166 -20 -218 48 -206 C96 -196 124 -150 134 -96 C112 -120 96 -130 78 -126 C88 -106 88 -88 84 -68Z" fill={cor} />
					<path d="M48 -206 C96 -196 124 -150 134 -96 C112 -120 96 -130 78 -126 C88 -106 88 -88 84 -68 L40 -72 C60 -120 40 -176 -6 -196 C10 -206 30 -209 48 -206Z" fill={d} />
					<path d="M-62 -108 C-50 -150 -30 -172 -6 -182 C-24 -156 -34 -132 -40 -104Z" fill={cl} />
					<g transform={`rotate(${balanca * 3} 120 -110)`}>
						<circle cx={134} cy={-84} r={31} fill={COR.neve} />
						<path d="M112 -64 A31 31 0 0 0 164 -92 A40 40 0 0 1 112 -64Z" fill={COR.neve2} />
					</g>
					<rect x={-100} y={-96} width={200} height={50} rx={25} fill={COR.neve} />
					<path d="M-92 -58 Q0 -44 92 -58 Q86 -46 74 -46 L-74 -46 Q-86 -46 -92 -58Z" fill={COR.neve2} />
				</g>
			);
		case 'mitra':
			return (
				<g>
					<path d="M-82 -64 C-96 -150 -46 -214 0 -262 C46 -214 96 -150 82 -64 Q0 -84 -82 -64Z" fill={cor} />
					<path d="M0 -262 C46 -214 96 -150 82 -64 Q50 -72 26 -74 C40 -140 30 -210 0 -262Z" fill={d} />
					<path d="M-84 -92 Q0 -112 84 -92 L82 -62 Q0 -82 -82 -62Z" fill={COR.ouro} />
					<path d="M-9 -232 h18 v42 h34 v18 h-34 v66 h-18 v-66 h-34 v-18 h34Z" fill={COR.ouro} />
				</g>
			);
		case 'cartola':
			return <g><path d="M-66 -86 L-74 -226 Q0 -244 74 -226 L66 -86Z" fill={cor} /><path d="M20 -84 L26 -236 Q56 -232 74 -226 L66 -86Z" fill={d} /><path d="M-68 -122 L68 -122 L66 -88 L-66 -88Z" fill={COR.vermelho2} /><ellipse cx={0} cy={-84} rx={122} ry={20} fill={cl} /><path d="M-122 -84 A122 20 0 0 0 122 -84 A122 12 0 0 1 -122 -84Z" fill={d} /></g>;
		case 'fedora':
			return <g><path d="M-74 -86 C-84 -160 -62 -196 -34 -192 C-14 -182 14 -182 34 -192 C62 -196 84 -160 74 -86Z" fill={cor} /><path d="M22 -186 C62 -200 84 -160 74 -86 L30 -86Z" fill={d} /><path d="M-78 -118 Q0 -104 78 -118 L76 -84 Q0 -70 -76 -84Z" fill={COR.tinta} /><path d="M-134 -80 C-80 -104 80 -104 134 -80 C90 -54 -90 -54 -134 -80Z" fill={cl} /><path d="M-134 -80 C-90 -54 90 -54 134 -80 C80 -70 -80 -70 -134 -80Z" fill={d} /></g>;
		case 'coco':
			return <g><path d="M-74 -86 C-80 -186 80 -186 74 -86Z" fill={cor} /><path d="M20 -160 C66 -154 78 -120 74 -86 L36 -86Z" fill={d} /><path d="M-116 -90 C-80 -100 80 -100 116 -90 C90 -64 -90 -64 -116 -90Z" fill={cl} /></g>;
		case 'boina':
			return <g><path d="M-98 -84 C-128 -140 -60 -178 10 -168 C90 -164 122 -122 98 -82 C60 -96 -60 -98 -98 -84Z" fill={cor} /><path d="M40 -162 C104 -152 118 -112 98 -82 L58 -90Z" fill={d} /><path d="M-96 -88 C-60 -102 40 -102 60 -92 C20 -70 -70 -62 -108 -72Z" fill={d} /></g>;
		case 'louros':
			return <g>{[-1, 1].map((s) => Array.from({length: 7}, (_, i) => { const a = -0.1 - i * 0.21; return <ellipse key={`${s}${i}`} cx={s * Math.cos(a) * 88} cy={-34 + Math.sin(a) * 92} rx={25} ry={11} transform={`rotate(${s * (-60 + i * 14)} ${s * Math.cos(a) * 88} ${-34 + Math.sin(a) * 92})`} fill={i % 2 ? '#d9a92f' : '#f4cf58'} />; }))}</g>;
	}
};

export const Boneco: React.FC<PropsBoneco> = ({
	x, y, s = 1, t = 0, fase = 0, vira, crianca, gordo = 0, pele = COR.pele, roupa = 'camisa', cor = COR.azul, cor2 = '#33406e', cabelo = 'curto', corCabelo = '#4a2c22',
	barba, corBarba, barbaTam = 1, chapeu, corChapeu, expressao = 'neutro', fala, olhar = 0, olharY = 0, cabeca = 0, bracoE = [14, 6], bracoD = [14, 6], maoE, maoD, costas, oculos, anda = 0, sombra = true,
}) => {
	const id = useUid();
	const resp = Math.sin(t * 2.4 + fase);
	const ciclo = (t + fase * 1.7) % 3.1;
	const pisca = ciclo < 0.14 ? Math.sin((ciclo / 0.14) * Math.PI) : 0;
	const abre = fala ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13 + fase) * Math.sin(t * 7.3)) : 0;
	const dp = escuro(pele, 0.2);
	const cEsc = escuro(cor, 0.3);
	const cCla = claro(cor, 0.14);
	const longo = ['tunica', 'toga', 'bispo', 'vestido', 'noel', 'casaco'].includes(roupa);
	const sh = 96 + gordo * 14; // ombro
	const ba = 98 + gordo * 80; // barriga
	const qd = 84 + gordo * 58; // quadril
	const passoE = anda ? Math.sin(anda) : 0;
	const pulo = anda ? Math.abs(Math.cos(anda)) * 9 : 0;

	const Perna: React.FC<{l: number; p: number}> = ({l, p}) => {
		const hx = l * (40 + gordo * 12);
		const px = hx + l * 4 + p * 34;
		const py = -Math.max(0, p) * 26;
		const cc = roupa === 'noel' ? cor : roupa === 'tunica' || roupa === 'toga' ? pele : cor2;
		const bota = roupa === 'noel' ? '#2a2140' : roupa === 'tunica' || roupa === 'toga' ? '#7a4a2c' : '#2b2036';
		return (
			<g>
				<path d={`M${hx} -250 L${mix(hx, px, 0.5)} -130 L${px} ${py - 30}`} stroke={l > 0 ? escuro(cc, 0.3) : escuro(cc, 0.12)} strokeWidth={roupa === 'tunica' || roupa === 'toga' ? 40 : 64} strokeLinejoin="round" fill="none" />
				<path d={`M${px - 34} ${py - (roupa === 'noel' ? 96 : 34)} h68 v${roupa === 'noel' ? 62 : 6} q34 4 ${l > 0 ? 34 : 8} 28 h${l > 0 ? -102 : -84} q-4 -14 8 -34Z`} fill={bota} />
				{roupa === 'noel' && <rect x={px - 42} y={py - 112} width={84} height={30} rx={15} fill={l > 0 ? COR.neve2 : COR.neve} />}
			</g>
		);
	};

	const torso = `M${-sh + 26} -500 C${-sh} -500 ${-sh - 12} -478 ${-sh - 10} -446 C${-ba - 6} -392 ${-ba - 10} -300 ${-qd} -226 L${qd} -226 C${ba + 10} -300 ${ba + 6} -392 ${sh + 10} -446 C${sh + 12} -478 ${sh} -500 ${sh - 26} -500Z`;
	const barra = roupa === 'noel' ? -132 : roupa === 'casaco' ? -120 : roupa === 'vestido' ? -110 : -36;
	const lb = roupa === 'noel' ? qd + 34 : roupa === 'casaco' ? qd + 22 : qd + 58;
	const saia = `M${-qd - 2} -262 C${-qd - 12} -200 ${-lb} ${barra - 40} ${-lb} ${barra} Q0 ${barra + 26} ${lb} ${barra} C${lb} ${barra - 40} ${qd + 12} -200 ${qd + 2} -262Z`;

	// ---- roupa por cima do torso
	const detalhes = () => {
		switch (roupa) {
			case 'noel': {
				return (
					<g>
						<rect x={-19} y={-500} width={38} height={500 + barra + 14} fill={COR.neve} />
						<rect x={5} y={-500} width={14} height={500 + barra + 14} fill={COR.neve2} />
						<path d={`M${-lb - 8} ${barra - 26} Q0 ${barra + 2} ${lb + 8} ${barra - 26} L${lb + 8} ${barra + 12} Q0 ${barra + 42} ${-lb - 8} ${barra + 12}Z`} fill={COR.neve} />
						<path d={`M${-lb - 8} ${barra + 2} Q0 ${barra + 30} ${lb + 8} ${barra + 2} L${lb + 8} ${barra + 12} Q0 ${barra + 42} ${-lb - 8} ${barra + 12}Z`} fill={COR.neve2} />
						<path d={`M${-ba * 0.985} -304 Q0 -262 ${ba * 0.985} -304 L${qd + 12} -246 Q0 -206 ${-qd - 12} -246Z`} fill="#2a2140" />
						<path d={`M${-ba * 0.98} -300 Q0 -258 ${ba * 0.98} -300 L${ba * 0.96} -290 Q0 -248 ${-ba * 0.96} -290Z`} fill="#4a3d68" />
						<rect x={-44} y={-290} width={88} height={64} rx={12} fill={COR.ouro} />
						<rect x={-44} y={-246} width={88} height={20} rx={10} fill={COR.ouro2} />
						<rect x={-26} y={-274} width={52} height={32} rx={6} fill="#2a2140" />
						<rect x={-5} y={-274} width={10} height={24} rx={4} fill={COR.ouro} />
					</g>
				);
			}
			case 'terno':
				return (
					<g>
						<path d="M-40 -502 L0 -340 L40 -502Z" fill="#fff6e6" />
						<path d="M-12 -492 h24 l-6 22 l12 92 l-18 30 l-18 -30 l12 -92Z" fill={COR.vermelho} />
						<path d="M-44 -502 L-68 -440 L-46 -428 L-4 -330 L-26 -470Z" fill={cCla} />
						<path d="M44 -502 L68 -440 L46 -428 L4 -330 L26 -470Z" fill={cEsc} />
						<path d="M0 -334 L0 -226" stroke={cEsc} strokeWidth={5} />
						<circle cx={12} cy={-306} r={6} fill={COR.ouro2} />
						<circle cx={12} cy={-266} r={6} fill={COR.ouro2} />
						<path d="M44 -404 h32 l-6 -14 l-10 8 l-8 -12Z" fill="#fff6e6" />
					</g>
				);
			case 'colete':
				return (
					<g>
						<path d={`M-62 -500 C-86 -430 ${-ba} -360 ${-qd} -226 L${qd} -226 C${ba} -360 86 -430 62 -500 L0 -370Z`} fill={cor2} />
						<path d={`M62 -500 C86 -430 ${ba} -360 ${qd} -226 L10 -226 L4 -366Z`} fill={escuro(cor2, 0.28)} />
						<path d="M-34 -502 L0 -468 L34 -502 L22 -440 L0 -456 L-22 -440Z" fill="#fff" />
						{[-340, -300, -260].map((yy) => <circle key={yy} cx={0} cy={yy} r={6} fill={COR.ouro} />)}
					</g>
				);
			case 'sueter':
				return (
					<g>
						<path d="M-44 -504 Q0 -470 44 -504 L46 -488 Q0 -450 -46 -488Z" fill={cor2} />
						<path d={`M${-ba * 0.98} -390 Q0 -360 ${ba * 0.98} -390 L${ba} -350 Q0 -318 ${-ba} -350Z`} fill={cor2} />
						<path d={`M${-ba * 0.96} -370 Q0 -338 ${ba * 0.96} -370`} stroke={COR.creme} strokeWidth={8} strokeDasharray="4 18" strokeLinecap="round" fill="none" />
						<path d={`M${-qd - 4} -250 Q0 -232 ${qd + 4} -250 L${qd} -222 Q0 -204 ${-qd} -222Z`} fill={cor2} />
					</g>
				);
			case 'camisa':
				return (
					<g>
						<path d="M-36 -504 L0 -462 L36 -504 L44 -468 L14 -440 L0 -458 L-14 -440 L-44 -468Z" fill={cCla} />
						<path d="M0 -456 L0 -228" stroke={cEsc} strokeWidth={4} />
						{[-420, -374, -328, -282].map((yy) => <circle key={yy} cx={0} cy={yy} r={5} fill={COR.creme} />)}
					</g>
				);
			case 'vestido':
				return (
					<g>
						<path d="M-46 -504 Q0 -440 46 -504 L34 -506 Q0 -462 -34 -506Z" fill={COR.creme} />
						<path d={`M${-qd - 4} -276 Q0 -254 ${qd + 4} -276 L${qd + 2} -246 Q0 -224 ${-qd - 2} -246Z`} fill={cor2} />
					</g>
				);
			case 'casaco':
				return (
					<g>
						<path d="M0 -480 L0 -110" stroke={cEsc} strokeWidth={6} />
						{[-400, -340, -210].map((yy) => <circle key={yy} cx={20} cy={yy} r={8} fill={COR.ouro2} />)}
						<path d={`M${-qd - 4} -290 Q0 -268 ${qd + 4} -290 L${qd + 4} -258 Q0 -236 ${-qd - 4} -258Z`} fill={cEsc} />
						<path d="M-62 -508 Q0 -470 62 -508 L66 -474 Q0 -430 -66 -474Z" fill={cor2} />
						<path d="M18 -470 L58 -470 L50 -350 L14 -356Z" fill={escuro(cor2, 0.2)} />
					</g>
				);
			case 'tunica':
				return (
					<g>
						<path d="M-34 -504 Q0 -456 34 -504Z" fill={pele} />
						<path d="M-40 -506 Q0 -444 40 -506" stroke={cor2} strokeWidth={12} fill="none" />
						<path d={`M${-qd - 6} -280 Q0 -258 ${qd + 6} -280 L${qd + 4} -258 Q0 -236 ${-qd - 4} -258Z`} fill={cor2} />
						{[-50, 0, 46].map((xx) => <path key={xx} d={`M${xx} -236 L${xx * 1.4} ${barra - 10}`} stroke={cEsc} strokeWidth={6} opacity={0.6} />)}
					</g>
				);
			case 'toga':
				return (
					<g>
						<path d="M-34 -504 Q0 -456 34 -504Z" fill={pele} />
						<path d={`M${-sh} -494 C-40 -420 60 -330 ${qd + 14} -290 L${qd + 40} -120 C0 -200 -80 -340 ${-sh - 10} -440Z`} fill={cor2} />
						<path d={`M${-sh + 14} -470 C-30 -400 60 -300 ${qd + 20} -250 M${-sh} -430 C-40 -350 40 -240 ${qd + 28} -180`} stroke={escuro(cor2, 0.3)} strokeWidth={7} fill="none" />
						{[-60, -20].map((xx) => <path key={xx} d={`M${xx} -230 L${xx * 1.3} ${barra - 10}`} stroke={cEsc} strokeWidth={6} opacity={0.5} />)}
					</g>
				);
			case 'bispo':
				return (
					<g>
						<path d={`M-52 -506 C${-ba - 20} -440 ${-ba - 40} -300 ${-qd - 30} -170 Q0 -90 ${qd + 30} -170 C${ba + 40} -300 ${ba + 20} -440 52 -506 Q0 -470 -52 -506Z`} fill={cor} />
						<path d={`M52 -506 C${ba + 20} -440 ${ba + 40} -300 ${qd + 30} -170 Q60 -120 20 -114 C80 -240 70 -400 52 -506Z`} fill={cEsc} />
						<path d={`M${-qd - 28} -184 Q0 -104 ${qd + 28} -184 L${qd + 32} -164 Q0 -82 ${-qd - 32} -164Z`} fill={COR.ouro} />
						<path d="M-22 -492 L22 -492 L20 -112 Q0 -106 -20 -112Z" fill={COR.ouro} />
						<path d="M4 -492 L22 -492 L20 -112 L6 -108Z" fill={COR.ouro2} />
						{[-420, -340, -260, -180].map((yy) => <path key={yy} d={`M-4 ${yy - 14} h8 v10 h10 v8 h-10 v16 h-8 v-16 h-10 v-8 h10Z`} fill={COR.vermelho2} />)}
					</g>
				);
		}
	};

	const Arm: React.FC<{l: -1 | 1; b: Braco; item?: React.ReactNode}> = ({l, b, item}) => {
		const a1 = ((b[0] + resp * 1.2) * Math.PI) / 180;
		const a2 = ((b[0] + b[1] + resp * 1.6) * Math.PI) / 180;
		const ox = l * (sh - 14);
		const oy = -458;
		const ex = ox + l * Math.sin(a1) * 118;
		const ey = oy + Math.cos(a1) * 118;
		const hx = ex + l * Math.sin(a2) * 104;
		const hy = ey + Math.cos(a2) * 104;
		const c = l > 0 ? escuro(cor, 0.14) : cor;
		const manga = roupa === 'colete' ? '#fff3df' : roupa === 'bispo' ? COR.creme : c;
		const w = 58 + gordo * 14;
		const luva = roupa === 'noel' ? '#2a2140' : pele;
		const gr = (Math.atan2(hy - ey, hx - ex) * 180) / Math.PI - 90;
		const nu = roupa === 'toga' || roupa === 'tunica';
		return (
			<g>
				<g transform={`translate(${hx + (hx - ex) * 0.16} ${hy + (hy - ey) * 0.16})`}>
					<g transform={`rotate(${gr})`}>
						<ellipse cx={-l * 20} cy={-8} rx={10} ry={19} fill={escuro(luva, 0.12)} transform={`rotate(${l * 28} ${-l * 20} -8)`} />
						<rect x={-24} y={-26} width={48} height={56} rx={23} fill={luva} />
						<path d="M-8 26 v-20 M8 26 v-20" stroke={escuro(luva, 0.22)} strokeWidth={4} strokeLinecap="round" />
					</g>
					{item}
				</g>
				<path d={`M${ox} ${oy} L${ex} ${ey} L${hx} ${hy}`} stroke={escuro(nu ? pele : manga, 0.24)} strokeWidth={nu ? 44 : w} strokeLinejoin="round" strokeLinecap="round" fill="none" />
				<path d={`M${ox - 4} ${oy - 3} L${ex - 5} ${ey - 5} L${hx - 4} ${hy - 4}`} stroke={nu ? pele : manga} strokeWidth={(nu ? 44 : w) * 0.74} strokeLinejoin="round" strokeLinecap="round" fill="none" />
				{nu && <path d={`M${ox} ${oy} L${mix(ox, ex, 0.55)} ${mix(oy, ey, 0.55)}`} stroke={c} strokeWidth={w + 8} strokeLinecap="round" />}
				{!nu && (
					<g transform={`translate(${hx} ${hy}) rotate(${gr})`}>
						<rect x={-w * 0.62} y={-16} width={w * 1.24} height={roupa === 'noel' ? 38 : 20} rx={roupa === 'noel' ? 19 : 8} fill={roupa === 'noel' ? COR.neve : roupa === 'terno' || roupa === 'colete' ? '#fff' : claro(manga, 0.2)} />
						{roupa === 'noel' && <path d={`M${-w * 0.55} 8 Q0 18 ${w * 0.55} 8 Q${w * 0.5} 22 ${w * 0.3} 22 H${-w * 0.3} Q${-w * 0.5} 22 ${-w * 0.55} 8Z`} fill={COR.neve2} />}
					</g>
				)}
			</g>
		);
	};

	const temChapeu = Boolean(chapeu);
	const cb = corBarba ?? corCabelo;
	const cs = barba === 'noel' ? COR.neve : escuro(corCabelo, 0.1);
	const corpoS = crianca ? 0.62 : 1;
	const cabS = crianca ? 0.86 : 1;
	const headY = (-588 + resp * 2.5) * (crianca ? corpoS : 1) - (crianca ? 0 : 0);
	const balanca = Math.sin(t * 2.1 + fase) * 2.2;
	return (
		<g transform={`translate(${x} ${y}) scale(${vira ? -s : s} ${s})`}>
			{sombra && <ellipse cx={0} cy={2} rx={(130 + gordo * 60) * corpoS} ry={20} fill={COR.tinta} opacity={0.35} />}
			<g transform={`translate(0 ${-pulo})`}>
				<g transform={`scale(${corpoS})`}>
					<Perna l={1} p={-passoE} />
					<Perna l={-1} p={passoE} />
					<defs>
						<clipPath id={`${id}t`}><path d={torso} /></clipPath>
						<clipPath id={`${id}s`}><path d={saia} /></clipPath>
						<clipPath id={`${id}f`}><path d={FACE} /></clipPath>
					</defs>
					{longo && (
						<g>
							<path d={saia} fill={roupa === 'bispo' ? COR.creme : cor} />
							<rect x={30} y={-280} width={260} height={300} fill={roupa === 'bispo' ? COR.papel2 : cEsc} clipPath={`url(#${id}s)`} />
						</g>
					)}
					<g transform={`translate(0 -360) scale(${1 + resp * 0.006} 1) translate(0 360)`}>
						<path d={torso} fill={roupa === 'colete' ? '#fff3df' : cor} />
						<g clipPath={`url(#${id}t)`}>
							<path d={`M34 -520 C90 -420 ${ba * 0.62} -300 30 -210 L260 -210 L260 -520Z`} fill={roupa === 'colete' ? '#e8d3b4' : cEsc} />
							<path d={`M${-sh - 20} -520 L${-sh + 46} -520 C${-ba * 0.8} -420 ${-ba * 0.86} -320 ${-qd * 0.8} -220 L-260 -220Z`} fill={cCla} />
						</g>
						{!costas && detalhes()}
						{costas && <path d="M0 -480 L0 -240" stroke={cEsc} strokeWidth={6} />}
					</g>
				</g>
				{/* cabeça */}
				<g transform={`translate(0 ${headY}) scale(${cabS}) rotate(${cabeca + balanca * 0.35} 0 90)`}>
					{!barba?.startsWith('noel') && <g><rect x={-31} y={56} width={62} height={56} rx={22} fill={dp} /></g>}
					{!temChapeu || cabelo === 'longo' || cabelo === 'ondas' ? <CabeloTras tipo={cabelo} cor={corCabelo} /> : null}
					{[-1, 1].map((l) => (
						<g key={l}><ellipse cx={l * 82} cy={-8} rx={18} ry={25} fill={l > 0 ? dp : pele} /><ellipse cx={l * 83} cy={-7} rx={9} ry={14} fill={escuro(pele, 0.3)} opacity={0.6} /></g>
					))}
					<path d={FACE} fill={pele} />
					{costas ? (
						<path d="M-88 -20 C-96 -140 96 -140 88 -20 C84 40 60 70 0 72 C-60 70 -84 40 -88 -20Z" fill={barba === 'noel' ? COR.neve : corCabelo} />
					) : (
						<g>
							<g clipPath={`url(#${id}f)`}>
								<path d="M52 -120 C70 -40 64 40 10 100 L120 100 L120 -120Z" fill={dp} opacity={0.75} />
								{temChapeu && <path d="M-100 -70 Q0 -44 100 -70 L100 -46 Q0 -22 -100 -46Z" fill={escuro(pele, 0.32)} opacity={0.55} />}
							</g>
							<g transform={`translate(${olhar * 11} ${olharY * 5})`}>
								<ellipse cx={-50} cy={20} rx={17} ry={11} fill="#ee6a5a" opacity={barba === 'noel' ? 0.6 : 0.36} />
								<ellipse cx={50} cy={20} rx={17} ry={11} fill="#ee6a5a" opacity={barba === 'noel' ? 0.6 : 0.36} />
								<Olhos e={expressao} pisca={pisca} ox={olhar} oy={olharY} corS={cs} grosso={barba === 'noel' ? 14 : 9} />
								{oculos && <g fill="none" stroke={COR.ouro2} strokeWidth={6}><circle cx={-33} cy={-10} r={26} /><circle cx={33} cy={-10} r={26} /><path d="M-7 -12 Q0 -18 7 -12" /></g>}
								{!(barba === 'noel' || barba === 'cheia') && <Boca e={expressao} abre={abre} />}
							</g>
							{barba !== 'noel' && barba !== 'cheia' ? null : <g transform={`translate(${olhar * 8} 0)`}><BarbaDes tipo={barba} cor={barba === 'noel' ? (corBarba ?? COR.neve) : cb} tam={barbaTam} balanca={balanca * 0.6} />{barba === 'noel' && abre > 0.1 && <ellipse cx={0} cy={60} rx={20} ry={8 + abre * 12} fill="#5a1f2b" />}</g>}
							{barba === 'bigode' && <g transform={`translate(${olhar * 11} 0)`}><BarbaDes tipo="bigode" cor={cb} tam={1} balanca={0} /></g>}
							<g transform={`translate(${olhar * 15} ${olharY * 4})`}>
								<path d="M-15 16 C-18 0 -8 -10 0 -10 C9 -10 19 0 16 16 C12 27 -11 27 -15 16Z" fill={barba === 'noel' ? '#e8816a' : misto3(pele)} />
								<ellipse cx={-4} cy={2} rx={5} ry={4} fill="#fff" opacity={0.45} />
							</g>
						</g>
					)}
					{!costas && (!temChapeu || ['longo', 'ondas'].includes(cabelo)) && <CabeloFrente tipo={cabelo} cor={corCabelo} />}
					{temChapeu && chapeu && !costas && cabelo !== 'careca' && !['longo', 'ondas'].includes(cabelo) && chapeu !== 'louros' && <g fill={barba === 'noel' ? COR.neve : corCabelo}><path d="M-88 -66 C-94 -34 -90 -12 -80 -2 L-72 -56Z" /><path d="M88 -66 C94 -34 90 -12 80 -2 L72 -56Z" /></g>}
					{chapeu === 'louros' && !costas && <CabeloFrente tipo={cabelo} cor={corCabelo} />}
					{chapeu && <ChapeuDes tipo={chapeu} cor={corChapeu ?? cor} balanca={balanca} />}
				</g>
				<g transform={`scale(${corpoS})`}>
					<Arm l={1} b={bracoD} item={maoD} />
					<Arm l={-1} b={bracoE} item={maoE} />
				</g>
			</g>
		</g>
	);
};
const misto3 = (c: string) => escuro(c, L(0.12));

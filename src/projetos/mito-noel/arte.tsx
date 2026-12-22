// mito-noel · desenhos só deste vídeo: Noel, garrafa genérica, trenó, renas, retratos.
import React from 'react';
import {Boneco, COR, claro, escuro, useUid, type PropsBoneco} from '../../pecas/mito';

export const VERDE = '#2f8f63';
export const MARROM = '#94603a';
export const AZUL = '#3a72c4';

export const Noel: React.FC<Partial<PropsBoneco> & {x: number; y: number; cor?: string}> = ({cor = COR.vermelho, ...r}) => (
	<Boneco gordo={1} roupa="noel" cor={cor} corChapeu={cor} barba="noel" chapeu="gorro" pele="#f5b893" expressao="sorriso" bracoE={[30, 14]} bracoD={[30, 14]} {...r} />
);

// Noel de uma cor virando outra: `area` é o path (coordenadas da camada) já pintado com a cor nova.
export const NoelPintado: React.FC<Partial<PropsBoneco> & {x: number; y: number; antes?: string; depois?: string; area: string}> = ({antes = VERDE, depois = COR.vermelho, area, ...r}) => {
	const id = useUid();
	return (
		<g>
			<Noel {...r} cor={antes} />
			<clipPath id={id}><path d={area} /></clipPath>
			<g clipPath={`url(#${id})`}><Noel {...r} cor={depois} sombra={false} /></g>
		</g>
	);
};

type Pos = {x?: number; y?: number; s?: number; rot?: number};
const tr = ({x = 0, y = 0, s = 1, rot = 0}: Pos) => `translate(${x} ${y}) rotate(${rot}) scale(${s})`;

// Garrafa genérica de refrigerante (origem no fundo; ~620 de altura). Sem marca.
export const Garrafa: React.FC<Pos & {t?: number; tampa?: boolean}> = ({t = 0, tampa = true, ...p}) => (
	<g transform={tr(p)}>
		<path d="M-34 -560 H34 V-470 C34 -410 100 -390 100 -300 V-28 Q100 0 72 0 H-72 Q-100 0 -100 -28 V-300 C-100 -390 -34 -410 -34 -470Z" fill="#5c1a26" />
		<path d="M20 -560 H34 V-470 C34 -410 100 -390 100 -300 V-28 Q100 0 72 0 H30 C70 -80 66 -300 50 -360 C30 -420 20 -440 20 -560Z" fill="#3a0f1e" />
		<path d="M-34 -470 C-34 -410 -100 -390 -100 -300 V-250 H-78 C-78 -350 -24 -390 -18 -470Z" fill="#c96a63" opacity={0.75} />
		<rect x={-80} y={-60} width={16} height={44} rx={8} fill="#c96a63" opacity={0.6} />
		{Array.from({length: 9}, (_, i) => <circle key={i} cx={-56 + ((i * 47) % 112)} cy={-20 - ((t * 120 + i * 60) % 420)} r={5 + (i % 3) * 3} fill="#ff9d8a" opacity={0.55} />)}
		<rect x={-102} y={-268} width={204} height={156} fill={COR.vermelho} />
		<path d="M40 -268 H102 V-112 H30Z" fill={escuro(COR.vermelho, 0.25)} />
		<rect x={-102} y={-262} width={204} height={9} fill={COR.creme} /><rect x={-102} y={-127} width={204} height={9} fill={COR.creme} />
		<text textAnchor="middle" y={-163} fontFamily="Anton" fontSize={70} fill={COR.creme} textLength={158} lengthAdjust="spacingAndGlyphs">REFRI</text>
		<rect x={-40} y={-574} width={80} height={20} rx={8} fill="#4b1722" />
		{tampa && <g><path d="M-46 -578 L-40 -622 Q0 -636 40 -622 L46 -578Z" fill={COR.ouro} /><path d="M10 -578 L12 -630 Q30 -628 40 -622 L46 -578Z" fill={COR.ouro2} /></g>}
	</g>
);

export const Rena: React.FC<Pos & {t: number; cor?: string}> = ({t, cor = '#a8683c', ...p}) => {
	const c = Math.sin(t * 9);
	const e = escuro(cor, 0.35);
	return (
		<g transform={tr(p)}>
			<path d={`M46 26 L${92 + c * 18} 74 L${116 + c * 26} 60 M-58 26 L${-88 + c * 20} 76 L${-120 + c * 20} 84`} stroke={e} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />
			<path d="M-84 -6 C-90 -46 -30 -44 20 -40 C50 -40 60 -66 76 -100 L112 -84 C100 -40 92 26 44 38 C0 48 -80 48 -84 -6Z" fill={cor} />
			<path d="M-84 -2 C-70 30 20 26 60 0 C52 30 40 38 20 42 C-20 48 -82 44 -84 -2Z" fill={e} opacity={0.6} />
			<path d={`M40 30 L${76 - c * 22} 82 L${106 - c * 22} 80 M-48 30 L${-86 - c * 22} 84 L${-112 - c * 26} 74`} stroke={cor} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />
			<path d="M70 -96 C66 -130 100 -140 122 -124 L166 -100 Q176 -84 158 -78 L112 -78 C90 -76 74 -80 70 -96Z" fill={cor} />
			<circle cx={166} cy={-92} r={12} fill={COR.tinta} /><circle cx={118} cy={-110} r={6} fill={COR.tinta} />
			<path d="M84 -128 C60 -140 52 -156 60 -168 C78 -160 90 -148 96 -132Z" fill={e} />
			<path d="M92 -130 C84 -170 92 -200 80 -226 M88 -176 L58 -200 M90 -196 L112 -222 M104 -130 C112 -164 124 -180 124 -206 M115 -170 L142 -192" stroke="#e3c08a" strokeWidth={9} strokeLinecap="round" fill="none" />
			<path d="M-84 -14 q-24 -16 -26 -34 q22 2 34 18Z" fill="#fff0d4" />
			<path d="M52 -52 Q78 -34 104 -44 L100 -26 Q74 -18 46 -36Z" fill={COR.vermelho} /><circle cx={76} cy={-22} r={9} fill={COR.ouro} />
		</g>
	);
};

export const Treno: React.FC<Pos & {t: number; noel?: boolean}> = ({t, noel = true, ...p}) => (
	<g transform={tr(p)}>
		<path d="M-190 -190 C-250 -170 -230 -60 -190 -40 L-150 -160Z" fill="#d9a35c" />
		<ellipse cx={-140} cy={-180} rx={92} ry={100} fill="#c98a4a" /><path d="M-190 -262 Q-140 -300 -100 -262 L-120 -226 H-170Z" fill="#a86a34" /><path d="M-120 -270 C-60 -240 -40 -150 -80 -90 L-140 -90Z" fill="#a86a34" opacity={0.7} />
		{noel && <Noel x={10} y={110} s={0.42} t={t} sombra={false} bracoD={[78, 24]} bracoE={[150, 10]} expressao="alegre" />}
		<path d="M-236 -120 C-250 -20 -180 30 -90 30 H110 C170 30 186 -30 214 -72 C226 -92 204 -108 188 -92 C160 -60 130 -56 90 -58 C10 -60 -40 -50 -80 -100 C-110 -150 -220 -190 -236 -120Z" fill={COR.vermelho} />
		<path d="M-232 -70 C-226 0 -170 30 -90 30 H110 C160 30 180 -14 204 -56 C160 -10 100 -14 40 -10 C-60 -4 -180 0 -232 -70Z" fill={COR.vermelho2} />
		<path d="M-236 -120 C-220 -190 -110 -150 -80 -100 C-40 -50 10 -60 90 -58 C130 -56 160 -60 188 -92" stroke={COR.ouro} strokeWidth={12} fill="none" strokeLinecap="round" />
		<path d="M-120 30 V70 M70 30 V70" stroke={COR.ouro2} strokeWidth={12} /><path d="M-220 72 H170 C220 72 236 30 212 14" stroke={COR.ouro} strokeWidth={14} fill="none" strokeLinecap="round" />
	</g>
);

// Trenó puxado por renas, voando para a direita (centro no trenó).
export const Comitiva: React.FC<Pos & {t: number; n?: number}> = ({t, n = 3, ...p}) => (
	<g transform={tr(p)}>
		<path d={`M190 -60 Q${190 + n * 110} ${-20 - n * 20} ${200 + n * 230} ${-70 - n * 40}`} stroke={COR.ouro2} strokeWidth={6} fill="none" />
		{Array.from({length: n}, (_, i) => <Rena key={i} x={360 + i * 232} y={-60 - i * 40 + Math.sin(t * 5 + i) * 10} t={t + i * 0.23} />)}
		<Treno t={t} />
	</g>
);

// Rosto do Noel dentro de um medalhão (retratos antigos, telas do passado).
export const Medalhao: React.FC<Pos & {t?: number; fundo?: string; aro?: string; sepia?: number; cor?: string}> = ({t = 0, fundo = '#f0d9a4', aro = COR.ouro2, sepia = 0, cor, ...p}) => {
	const id = useUid();
	return (
		<g transform={tr(p)} style={sepia ? {filter: `sepia(${sepia}) contrast(.95)`} : undefined}>
			<ellipse cx={8} cy={14} rx={196} ry={236} fill={COR.tinta} opacity={0.35} />
			<ellipse rx={196} ry={236} fill={aro} /><ellipse rx={182} ry={222} fill={claro(aro, 0.35)} /><ellipse rx={168} ry={206} fill={fundo} />
			<clipPath id={id}><ellipse rx={168} ry={206} /></clipPath>
			<g clipPath={`url(#${id})`}><Noel x={0} y={610} s={1.02} t={t} cor={cor} sombra={false} /></g>
		</g>
	);
};

// Casaco pendurado no cabide.
export const Cabide: React.FC<Pos & {cor: string}> = ({cor, ...p}) => (
	<g transform={tr(p)}>
		<path d="M0 -60 C20 -60 20 -30 0 -26 V-6 L-90 34 M0 -6 L90 34" stroke="#c9d3e6" strokeWidth={9} fill="none" />
		<path d="M-34 0 L-110 40 L-150 260 L-100 274 L-84 150 L-104 430 H104 L84 150 L100 274 L150 260 L110 40 L34 0 Q0 26 -34 0Z" fill={cor} />
		<path d="M14 14 L34 0 L110 40 L150 260 L100 274 L84 150 L104 430 H20Z" fill={escuro(cor, 0.25)} />
		<path d="M-14 16 H14 V420 H-14Z M-106 410 H106 V446 H-106Z" fill={COR.neve} /><path d="M-152 250 l54 14 l-4 30 l-56 -14Z M152 250 l-54 14 l4 30 l56 -14Z M-40 -4 Q0 40 40 -4 L48 18 Q0 60 -48 18Z" fill={COR.neve2} />
		<rect x={-96} y={210} width={192} height={36} fill="#2a2140" /><rect x={-26} y={204} width={52} height={48} rx={8} fill={COR.ouro} />
	</g>
);

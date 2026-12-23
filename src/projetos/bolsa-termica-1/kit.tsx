// Kit próprio dos vídeos da bolsa térmica: ilustração vetorial original (bolsa, itens, praia), legenda e fecho.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {anton, poppins} from '../../motor/tema';

export const C = {noite: '#0b2a3a', teal: '#0fa3a3', tealE: '#08686f', coral: '#ff6b4a', sol: '#ffd23f', creme: '#fff6e6', areia: '#f4d08a', mar: '#1fb6d5', tinta: '#10232e'};
export const k = (t: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) => interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const useT = () => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	return f / fps;
};
export const pop = (t: number, em: number, d = 11) => (t < em ? 0 : spring({frame: (t - em) * 30, fps: 30, config: {damping: d, stiffness: 170, mass: 0.7}}));

export type Palavra = {text: string; startMs: number; endMs: number};
export const tempoDe = (tr: Palavra[]) => (frase: string) => {
	const limpa = (s: string) => s.trim().toLowerCase();
	const alvo = frase.split(' ').map(limpa);
	for (let i = 0; i < tr.length; i++) if (alvo.every((a, j) => limpa(tr[i + j]?.text ?? '') === a)) return tr[i].startMs / 1000;
	throw new Error(`Frase não encontrada na narração: ${frase}`);
};

// ---------------------------------------------------------------- itens (desenhados com a base em y=0, centrados em x=0)
export const Garrafa: React.FC<{cor?: string; rotulo?: string}> = ({cor = '#2fbf71', rotulo = C.creme}) => (
	<g>
		<path d="M-48 0 Q-56 0 -56 -12 L-56 -190 Q-56 -225 -24 -250 L-24 -300 L24 -300 L24 -250 Q56 -225 56 -190 L56 -12 Q56 0 48 0 Z" fill={cor} stroke={C.tinta} strokeWidth={7} />
		<rect x={-28} y={-328} width={56} height={32} rx={8} fill={C.coral} stroke={C.tinta} strokeWidth={7} />
		<rect x={-52} y={-152} width={104} height={80} fill={rotulo} />
		<circle cx={0} cy={-112} r={22} fill={cor} />
		<path d="M-38 -186 L-38 -20" stroke="#fff" strokeWidth={11} strokeLinecap="round" opacity={0.45} />
	</g>
);
export const Lata: React.FC<{cor?: string}> = ({cor = C.coral}) => (
	<g>
		<rect x={-48} y={-150} width={96} height={150} rx={16} fill={cor} stroke={C.tinta} strokeWidth={7} />
		<ellipse cx={0} cy={-150} rx={44} ry={13} fill="#dfe7ec" stroke={C.tinta} strokeWidth={6} />
		<ellipse cx={8} cy={-150} rx={14} ry={5} fill="#8796a0" />
		<path d="M-48 -90 Q0 -62 48 -98 L48 -62 Q0 -28 -48 -54 Z" fill="#fff" opacity={0.9} />
		<path d="M-30 -130 L-30 -18" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.45} />
	</g>
);
export const Lanche: React.FC = () => (
	<g stroke={C.tinta} strokeWidth={7} strokeLinejoin="round">
		<path d="M-100 -6 L0 -150 L100 -6 Z" fill="#f2c178" />
		<path d="M-78 -18 L0 -128 L78 -18 Z" fill="#fbe0ae" strokeWidth={0} />
		<path d="M-86 -30 q20 18 40 0 t40 0 t40 0 t40 0" fill="none" stroke="#3fae4a" strokeWidth={15} />
		<path d="M-72 -52 q18 12 36 0 t36 0 t36 0 t36 0" fill="none" stroke="#ef4f45" strokeWidth={12} />
		<rect x={-104} y={-14} width={208} height={14} rx={7} fill="#d99a4e" />
	</g>
);
export const Gelo: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<rect x={-40} y={-80} width={80} height={80} rx={18} fill="#cdf3ff" stroke="#4fb6d8" strokeWidth={6} opacity={0.96} />
		<path d="M-24 -62 L-24 -30 M-24 -62 L4 -62" stroke="#fff" strokeWidth={10} strokeLinecap="round" fill="none" />
		<path d="M10 -20 L24 -34" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
	</g>
);

// ---------------------------------------------------------------- a bolsa (base em y=0, centro x=0; boca em y=-430)
export const BOCA = -430;
export const BolsaFundo: React.FC<{aberta: number}> = ({aberta}) => (
	<g>
		{/* tampa: gira para trás ao abrir */}
		<g transform={`translate(0 ${BOCA - 20 - 190 * aberta}) scale(1 ${1 - 0.25 * aberta}) rotate(${-4 * aberta})`} opacity={aberta > 0.05 ? 1 : 0}>
			<rect x={-285} y={-80} width={570} height={140} rx={60} fill={C.tealE} stroke={C.tinta} strokeWidth={10} />
			<rect x={-250} y={-52} width={500} height={90} rx={40} fill="#cfdbe2" />
			<path d="M-200 -30 L-120 20 M-60 -40 L20 22 M80 -40 L160 20" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
		</g>
		{/* interior prateado */}
		<ellipse cx={0} cy={BOCA} rx={285} ry={74 * Math.max(0.15, aberta)} fill="#9fb2bd" stroke={C.tinta} strokeWidth={10} />
		<ellipse cx={0} cy={BOCA + 8} rx={250} ry={52 * Math.max(0.1, aberta)} fill="#cfdbe2" />
	</g>
);
export const BolsaFrente: React.FC<{aberta: number; selo?: boolean; alca?: boolean}> = ({aberta, selo = true, alca = true}) => (
	<g>
		{alca ? <path d={`M-250 ${BOCA + 40} C -390 ${BOCA - 330}, 390 ${BOCA - 330}, 250 ${BOCA + 40}`} fill="none" stroke={C.tinta} strokeWidth={46} strokeLinecap="round" opacity={1 - aberta} /> : null}
		<path d={`M-285 ${BOCA} C -200 ${BOCA + 74}, 200 ${BOCA + 74}, 285 ${BOCA} L 268 -45 Q 262 0 215 0 L -215 0 Q -262 0 -268 -45 Z`} fill="url(#corpo)" stroke={C.tinta} strokeWidth={10} />
		<path d={`M-285 ${BOCA} C -200 ${BOCA + 74}, 200 ${BOCA + 74}, 285 ${BOCA}`} fill="none" stroke={C.coral} strokeWidth={20} />
		<path d={`M-240 ${BOCA + 95} L -225 -50`} stroke="#fff" strokeWidth={20} strokeLinecap="round" opacity={0.25} />
		<rect x={-175} y={-230} width={350} height={185} rx={40} fill={C.tealE} stroke={C.tinta} strokeWidth={8} />
		<path d="M-140 -188 L140 -188" stroke={C.coral} strokeWidth={14} strokeLinecap="round" />
		<circle cx={140} cy={-176} r={13} fill={C.sol} stroke={C.tinta} strokeWidth={5} />
		{selo ? (
			<g transform={`translate(0 ${BOCA + 140})`}>
				<rect x={-110} y={-52} width={220} height={104} rx={52} fill={C.sol} stroke={C.tinta} strokeWidth={8} />
				<text x={0} y={25} textAnchor="middle" fontFamily={anton} fontSize={72} fill={C.tinta}>
					23 L
				</text>
			</g>
		) : null}
		{/* tampa fechada */}
		{aberta < 0.95 ? (
			<g opacity={1 - aberta} transform={`translate(0 ${-220 * aberta})`}>
				<path d={`M-295 ${BOCA + 14} L -285 ${BOCA - 55} Q -275 ${BOCA - 96} -220 ${BOCA - 96} L 220 ${BOCA - 96} Q 275 ${BOCA - 96} 285 ${BOCA - 55} L 295 ${BOCA + 14} C 200 ${BOCA + 88}, -200 ${BOCA + 88}, -295 ${BOCA + 14} Z`} fill={C.teal} stroke={C.tinta} strokeWidth={10} />
				<path d={`M-270 ${BOCA + 2} C -180 ${BOCA + 56}, 180 ${BOCA + 56}, 270 ${BOCA + 2}`} fill="none" stroke={C.coral} strokeWidth={14} strokeDasharray="22 10" />
			</g>
		) : null}
	</g>
);
export const Defs: React.FC = () => (
	<defs>
		<linearGradient id="corpo" x1="0" x2="1">
			<stop offset="0" stopColor="#14c2bd" />
			<stop offset="0.6" stopColor={C.teal} />
			<stop offset="1" stopColor={C.tealE} />
		</linearGradient>
	</defs>
);

// Item que sai de um lugar (de) e entra na boca da bolsa num arco; antes de "em" fica parado em "de".
export type Voo = {em: number; de: [number, number]; para: [number, number]; e?: number; rot?: number; el: React.ReactNode};
export const posVoo = (v: Voo, t: number, dur = 0.65) => {
	const p = k(t, v.em, v.em + dur, Easing.inOut(Easing.quad));
	const x = v.de[0] + (v.para[0] - v.de[0]) * p;
	const y = v.de[1] + (v.para[1] - v.de[1]) * p - Math.sin(p * Math.PI) * 420;
	return {p, x, y, rot: (v.rot ?? 14) * Math.sin(p * Math.PI)};
};

export const Sombra: React.FC<{x: number; y: number; rx: number; o?: number}> = ({x, y, rx, o = 0.28}) => <ellipse cx={x} cy={y} rx={rx} ry={rx * 0.12} fill="#000" opacity={o} />;

// ---------------------------------------------------------------- textos
export const Titulo: React.FC<{t: number; de: number; ate: number; linhas: string[]; y?: number; tam?: number; fundo?: string; cor?: string}> = ({t, de, ate, linhas, y = 170, tam = 112, fundo = C.sol, cor = C.tinta}) => {
	if (t < de || t >= ate) return null;
	const sai = 1 - k(t, ate - 0.18, ate);
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, opacity: sai}}>
			{linhas.map((l, i) => {
				const s = de === 0 ? 0.92 + 0.08 * pop(t + 0.1, 0) : pop(t, de + i * 0.12);
				return (
					<div key={l} style={{transform: `scale(${s}) rotate(${i % 2 ? 1.6 : -1.6}deg)`, background: i % 2 ? C.creme : fundo, color: cor, fontFamily: anton, fontSize: tam, lineHeight: 1.18, padding: '6px 38px 14px', borderRadius: 26, border: `7px solid ${C.tinta}`, boxShadow: '0 14px 0 rgba(0,0,0,0.22)', textTransform: 'uppercase', textAlign: 'center', whiteSpace: 'nowrap'}}>
						{l}
					</div>
				);
			})}
		</div>
	);
};

export const Legendas: React.FC<{tr: Palavra[]; y?: number; ate?: number}> = ({tr, y = 1350, ate = 1e9}) => {
	const t = useT();
	const palavras = React.useMemo(() => {
		const l: Palavra[] = [];
		for (let i = 0; i < tr.length; i++) {
			const w = tr[i].text.trim();
			if (w === 'vinte' && tr[i + 1]?.text.trim() === 'e' && tr[i + 2]?.text.trim() === 'três') {
				l.push({text: '23', startMs: tr[i].startMs, endMs: tr[i + 2].endMs});
				i += 2;
			} else l.push({...tr[i], text: w});
		}
		return l;
	}, [tr]);
	const paginas = React.useMemo(() => {
		const ps: Palavra[][] = [];
		for (const w of palavras) {
			const p = ps[ps.length - 1];
			if (p && p.length < 4 && w.startMs - p[p.length - 1].endMs < 160 && p.map((x) => x.text).join(' ').length + w.text.length <= 17) p.push(w);
			else ps.push([w]);
		}
		return ps;
	}, [palavras]);
	const ms = t * 1000;
	let i = -1;
	for (let j = 0; j < paginas.length; j++) if (ms >= paginas[j][0].startMs - 60) i = j;
	if (i < 0 || t >= ate) return null;
	const pg = paginas[i];
	if (ms > pg[pg.length - 1].endMs + 500) return null;
	return (
		<div style={{position: 'absolute', left: 70, right: 130, top: y, display: 'flex', justifyContent: 'center'}}>
			<div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 22px', background: 'rgba(10,25,34,0.88)', borderRadius: 30, padding: '12px 34px 16px', transform: `scale(${0.94 + 0.06 * pop(t, pg[0].startMs / 1000 - 0.06, 14)})`}}>
				{pg.map((w, j) => (
					<span key={j} style={{fontFamily: poppins, fontWeight: 900, fontSize: 68, lineHeight: 1.25, color: ms >= w.startMs && ms < (pg[j + 1]?.startMs ?? 1e9) ? C.sol : '#fff'}}>
						{w.text}
					</span>
				))}
			</div>
		</div>
	);
};

// Fecho: sacolinha desenhada, seta para o canto de baixo (onde o TikTok mostra o produto).
export const Fecho: React.FC<{t: number; de: number; pergunta: string}> = ({t, de, pergunta}) => {
	if (t < de - 0.1) return null;
	const a = k(t, de - 0.1, de + 0.25);
	const bate = 1 + 0.035 * Math.sin((t - de) * 7);
	const seta = Math.sin((t - de) * 8) * 18;
	return (
		<AbsoluteFill style={{opacity: a, background: `radial-gradient(circle at 50% 38%, #11505f, ${C.noite} 75%)`}}>
			<svg width={1080} height={1920}>
				<Defs />
				<g transform={`translate(540 ${760}) scale(${0.62 * pop(t, de)})`}>
					<BolsaFundo aberta={0} />
					<BolsaFrente aberta={0} />
				</g>
				<g transform={`translate(330 ${1590 + seta}) rotate(30)`}>
					<path d="M-34 -110 L34 -110 L34 0 L86 0 L0 105 L-86 0 L-34 0 Z" fill={C.sol} stroke={C.tinta} strokeWidth={9} strokeLinejoin="round" />
				</g>
			</svg>
			<div style={{position: 'absolute', top: 180, left: 70, right: 70, textAlign: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 52, lineHeight: 1.25, color: C.creme}}>{pergunta}</div>
			<div style={{position: 'absolute', top: 870, left: 80, right: 80, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${pop(t, de + 0.15) * bate})`}}>
				<div style={{background: C.sol, border: `8px solid ${C.tinta}`, borderRadius: 44, padding: '26px 54px 34px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, boxShadow: '0 18px 0 rgba(0,0,0,0.25)'}}>
					<svg width={130} height={130} viewBox="0 0 130 130">
						<path d="M22 42 L108 42 L118 122 L12 122 Z" fill={C.coral} stroke={C.tinta} strokeWidth={7} strokeLinejoin="round" />
						<path d="M44 56 L44 30 C44 2 86 2 86 30 L86 56" fill="none" stroke={C.tinta} strokeWidth={8} strokeLinecap="round" />
					</svg>
					<div style={{fontFamily: anton, fontSize: 82, lineHeight: 1.2, color: C.tinta, textTransform: 'uppercase', textAlign: 'center'}}>
						Toque na
						<br />
						sacolinha
					</div>
					<div style={{fontFamily: poppins, fontWeight: 800, fontSize: 42, color: C.tinta}}>para ver o produto</div>
				</div>
			</div>
		</AbsoluteFill>
	);
};

export const Aviso: React.FC = () => <div style={{position: 'absolute', left: 36, top: 100, fontFamily: poppins, fontWeight: 600, fontSize: 26, color: 'rgba(255,255,255,0.8)', textShadow: '0 1px 4px rgba(0,0,0,0.6)'}}>Imagem ilustrativa</div>;

// ---------------------------------------------------------------- cenários
export const Cozinha: React.FC<{t: number}> = ({t}) => (
	<g>
		<rect width={1080} height={1920} fill="#1b6d7c" />
		{Array.from({length: 60}, (_, i) => (
			<rect key={i} x={(i % 6) * 190 - 20} y={Math.floor(i / 6) * 130} width={180} height={120} rx={14} fill="#fff" opacity={(i * 7) % 5 === 0 ? 0.09 : 0.045} />
		))}
		<circle cx={930} cy={520} r={150 + Math.sin(t) * 6} fill={C.sol} opacity={0.14} />
		<rect y={1190} width={1080} height={730} fill="#c98b52" />
		<rect y={1190} width={1080} height={34} fill="#e3aa6c" />
		{[1330, 1480, 1640, 1790].map((y) => (
			<path key={y} d={`M0 ${y} C 300 ${y - 18}, 700 ${y + 20}, 1080 ${y - 6}`} stroke="#a96f3d" strokeWidth={6} fill="none" opacity={0.6} />
		))}
	</g>
);
export const Praia: React.FC<{t: number; guardaSol?: boolean}> = ({t, guardaSol = true}) => (
	<g>
		<rect width={1080} height={1920} fill="#7fd6ee" />
		<circle cx={870} cy={560} r={105} fill={C.sol} />
		{Array.from({length: 12}, (_, i) => (
			<rect key={i} x={-7} y={-175} width={14} height={45} rx={7} fill={C.sol} transform={`translate(870 560) rotate(${i * 30 + t * 8})`} />
		))}
		{[0, 1].map((i) => (
			<g key={i} transform={`translate(${((i * 620 + t * 25) % 1400) - 160} ${640 + i * 90})`} fill="#fff" opacity={0.9}>
				<ellipse cx={0} cy={0} rx={110} ry={38} />
				<ellipse cx={30} cy={-24} rx={62} ry={42} />
			</g>
		))}
		<rect y={850} width={1080} height={300} fill={C.mar} />
		{[910, 990, 1070].map((y, i) => (
			<path key={y} d={`M${-200 + ((t * (30 + i * 14)) % 180)} ${y} ${'q45 -22 90 0 t90 0 '.repeat(8)}`} stroke="#fff" strokeWidth={8} fill="none" opacity={0.55} />
		))}
		<path d="M0 1130 Q 270 1085 540 1125 T 1080 1110 L1080 1920 L0 1920 Z" fill={C.areia} />
		{Array.from({length: 40}, (_, i) => (
			<circle key={i} cx={(i * 263) % 1080} cy={1180 + ((i * 137) % 700)} r={5} fill="#d9ad62" />
		))}
		{guardaSol ? (
			<g transform={`translate(190 1190) rotate(${-9 + Math.sin(t * 1.4) * 1.2})`}>
				<rect x={-10} y={-470} width={20} height={490} fill="#8a5a32" />
				<path d="M-280 -440 C -240 -700, 240 -700, 280 -440 Q 210 -480 140 -440 Q 70 -485 0 -440 Q -70 -485 -140 -440 Q -210 -480 -280 -440 Z" fill={C.coral} stroke={C.tinta} strokeWidth={8} />
				<path d="M-70 -458 C -50 -590, -20 -630, 0 -635 C 20 -630, 50 -590, 70 -458 Q 35 -478 0 -450 Q -35 -478 -70 -458 Z" fill={C.creme} />
			</g>
		) : null}
	</g>
);

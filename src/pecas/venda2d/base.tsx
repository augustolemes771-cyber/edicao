// Motor 2D flat dos vídeos de venda do @augusto7kkj (tiktok): personagens de olhos grandes, cenários quentes,
// legenda gigante no topo, palco do produto com raios/brilhos/balões e fecho com seta laranja.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {poppins} from '../../motor/tema';

export const TRACO = '#2b1a16';
type W = {text: string; startMs: number; endMs: number};
const limpa = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');

// Tempo (s) em que a frase começa a ser falada.
export const tempoDe = (tr: W[]) => (frase: string): number => {
	const alvo = frase.split(/\s+/).map(limpa);
	for (let i = 0; i < tr.length; i++) if (alvo.every((a, j) => tr[i + j] && limpa(tr[i + j].text) === a)) return tr[i].startMs / 1000;
	throw new Error('Frase não está na narração: ' + frase);
};

export const lim = (v: number) => Math.max(0, Math.min(1, v));
export const mola = (s: number, d = 0.32) => {
	const p = lim(s / d);
	return 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2;
};

// ------------------------------------------------------------------ personagem
export type Cara = 'neutro' | 'feliz' | 'riso' | 'bravo' | 'susto' | 'vergonha' | 'mastiga' | 'fala' | 'orgulho' | 'amor';
export type Braco = 'baixo' | 'cima' | 'aponta' | 'segura' | 'cabeca' | 'oferece' | 'cruzado';
export type Visual = {pele: string; cabelo: string; estilo: 'cacho' | 'coque' | 'rabo' | 'topete' | 'blackpower' | 'careca'; roupa: string; detalhe: string; oculos?: boolean; barba?: boolean; brinco?: boolean; listras?: boolean};

const Cabelo: React.FC<{v: Visual; frente?: boolean}> = ({v, frente}) => {
	const c = v.cabelo;
	const p = {fill: c, stroke: TRACO, strokeWidth: 9, strokeLinejoin: 'round' as const};
	if (!frente) {
		if (v.estilo === 'coque') return <circle cx={0} cy={-195} r={82} {...p} />;
		if (v.estilo === 'rabo') return <path d="M110 -120 q190 -40 160 210 q-70 -30 -90 -120z" {...p} />;
		if (v.estilo === 'blackpower') return <circle cx={0} cy={-40} r={225} {...p} />;
		return null;
	}
	if (v.estilo === 'cacho')
		return (
			<g>
				{[[-130, -90], [-85, -145], [-20, -168], [52, -160], [112, -122], [145, -65]].map(([x, y], i) => (
					<circle key={i} cx={x} cy={y} r={55} {...p} />
				))}
			</g>
		);
	if (v.estilo === 'careca') return <path d="M-150 -30 q-10 -40 22 -64 l8 70z M150 -30 q10 -40 -22 -64 l-8 70z" {...p} />;
	if (v.estilo === 'topete') return <path d="M-152 -35 C-175 -170 -40 -205 30 -185 C80 -250 210 -215 150 -135 C165 -100 160 -60 152 -35 C120 -110 40 -105 -20 -100 C-90 -95 -135 -90 -152 -35z" {...p} />;
	return <path d="M-156 -10 C-175 -150 -80 -175 0 -175 C90 -175 175 -140 156 -10 C130 -95 60 -90 10 -125 C-30 -80 -110 -80 -156 -10z" {...p} />;
};

const Olhos: React.FC<{cara: Cara; q: number}> = ({cara, q}) => {
	if (cara === 'riso' || cara === 'orgulho')
		return (
			<g fill="none" stroke={TRACO} strokeWidth={14} strokeLinecap="round">
				<path d="M-100 -20 q38 -46 76 0" />
				<path d="M24 -20 q38 -46 76 0" />
			</g>
		);
	const r = cara === 'susto' ? 60 : 50;
	const pisca = q % 97 < 4 && cara !== 'susto';
	const olho = (x: number) => (
		<g key={x} transform={`translate(${x} -22) scale(1 ${pisca ? 0.12 : 1})`}>
			<circle r={r} fill="#fff" stroke={TRACO} strokeWidth={8} />
			{cara === 'amor' ? (
				<path d="M0 26 C-50 -8 -22 -40 0 -14 C22 -40 50 -8 0 26z" fill="#e8344e" />
			) : (
				<>
					<circle cx={cara === 'vergonha' ? -x * 0.22 : -x * 0.08} cy={cara === 'vergonha' ? 14 : 4} r={cara === 'susto' ? 12 : 22} fill={TRACO} />
					<circle cx={(cara === 'vergonha' ? -x * 0.22 : -x * 0.08) + 8} cy={-4} r={6} fill="#fff" />
				</>
			)}
		</g>
	);
	return <g>{[-62, 62].map(olho)}</g>;
};

const Boca: React.FC<{cara: Cara; q: number}> = ({cara, q}) => {
	const s = {stroke: TRACO, strokeWidth: 9, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
	if (cara === 'feliz' || cara === 'riso' || cara === 'amor')
		return (
			<g>
				<path d="M-58 62 Q0 72 58 62 Q45 130 0 130 Q-45 130 -58 62z" fill="#7a1f2b" {...s} />
				<path d="M-28 118 q28 -24 56 0 q-28 16 -56 0z" fill="#ef7a85" />
			</g>
		);
	if (cara === 'orgulho') return <path d="M-45 74 Q0 108 55 62" fill="none" {...s} strokeWidth={13} />;
	if (cara === 'bravo')
		return (
			<g>
				<rect x={-56} y={66} width={112} height={46} rx={20} fill="#fff" {...s} />
				<path d="M-56 89 H56 M-20 66 V112 M20 66 V112" {...s} strokeWidth={5} fill="none" />
			</g>
		);
	if (cara === 'susto') return <ellipse cx={0} cy={94} rx={32} ry={44} fill="#7a1f2b" {...s} />;
	if (cara === 'vergonha') return <path d="M-52 92 q13 -18 26 0 t26 0 t26 0 t26 0" fill="none" {...s} strokeWidth={11} />;
	if (cara === 'mastiga') {
		const a = Math.sin(q * 0.7);
		return <ellipse cx={a * 22} cy={88} rx={38} ry={14 + Math.abs(a) * 16} fill="#7a1f2b" {...s} />;
	}
	if (cara === 'fala') return <ellipse cx={0} cy={90} rx={38} ry={10 + Math.abs(Math.sin(q * 0.9)) * 30} fill="#7a1f2b" {...s} />;
	return <path d="M-35 90 Q0 100 35 90" fill="none" {...s} />;
};

const sobr = (cara: Cara) =>
	cara === 'bravo' ? ['M-112 -105 L-28 -72', 'M28 -72 L112 -105']
	: cara === 'susto' || cara === 'vergonha' ? ['M-108 -92 L-32 -118', 'M32 -118 L108 -92']
	: ['M-105 -98 Q-66 -118 -28 -100', 'M28 -100 Q66 -118 105 -98'];

// (x, y) = base do pescoço. O corpo desce 620 px (fica atrás da mesa/bancada).
export const Pessoa: React.FC<{v: Visual; x: number; y: number; esc?: number; cara: Cara; e?: Braco; d?: Braco; suor?: boolean; inclina?: number}> = ({v, x, y, esc = 1, cara, e = 'baixo', d = 'baixo', suor, inclina = 0}) => {
	const q = useCurrentFrame();
	const resp = Math.sin(q / 9) * 5;
	const braco = (lado: -1 | 1, pose: Braco) => {
		const m = (px: number, py: number) => [px * lado, py] as const;
		const [cot, mao] =
			pose === 'cima' ? [m(270, 20), m(285, -200 + Math.sin(q / 3) * 16)]
			: pose === 'aponta' ? [m(270, 120), m(390, 30 + Math.sin(q / 3) * 10)]
			: pose === 'segura' ? [m(235, 260), m(90, 230)]
			: pose === 'cabeca' ? [m(300, -10), m(160, -270)]
			: pose === 'oferece' ? [m(250, 230), m(330, 150)]
			: pose === 'cruzado' ? [m(230, 250), m(-60, 220)]
			: [m(230, 220), m(215, 420)];
		const d0 = `M${lado * 130} 80 Q${cot[0]} ${cot[1]} ${mao[0]} ${mao[1]}`;
		return (
			<g>
				<path d={d0} fill="none" stroke={TRACO} strokeWidth={84} strokeLinecap="round" />
				<path d={d0} fill="none" stroke={v.roupa} strokeWidth={66} strokeLinecap="round" />
				<circle cx={mao[0]} cy={mao[1]} r={46} fill={v.pele} stroke={TRACO} strokeWidth={9} />
			</g>
		);
	};
	const frenteBraco = (p: Braco) => p === 'segura' || p === 'cruzado' || p === 'cabeca';
	const [s1, s2] = sobr(cara);
	return (
		<g transform={`translate(${x} ${y + resp}) scale(${esc}) rotate(${inclina})`}>
			{!frenteBraco(e) && braco(-1, e)}
			{!frenteBraco(d) && braco(1, d)}
			<path d="M-175 620 L-160 90 Q-150 10 -60 0 H60 Q150 10 160 90 L175 620z" fill={v.roupa} stroke={TRACO} strokeWidth={10} strokeLinejoin="round" />
			{v.listras ? [130, 230, 330, 430].map((yy) => <path key={yy} d={`M-160 ${yy} H160`} stroke={v.detalhe} strokeWidth={30} />) : <path d="M-60 2 L0 90 L60 2" fill={v.detalhe} stroke={TRACO} strokeWidth={8} strokeLinejoin="round" />}
			<g transform="translate(0 -150)">
				<Cabelo v={v} />
				<circle cx={-150} cy={0} r={36} fill={v.pele} stroke={TRACO} strokeWidth={9} />
				<circle cx={150} cy={0} r={36} fill={v.pele} stroke={TRACO} strokeWidth={9} />
				{v.brinco && [-158, 158].map((bx) => <circle key={bx} cx={bx} cy={48} r={16} fill="#ffcf3a" stroke={TRACO} strokeWidth={6} />)}
				<ellipse cx={0} cy={0} rx={152} ry={162} fill={v.pele} stroke={TRACO} strokeWidth={10} />
				{v.barba && <path d="M-140 45 Q-135 175 0 170 Q135 175 140 45 Q80 30 0 48 Q-80 30 -140 45z" fill={v.cabelo} stroke={TRACO} strokeWidth={8} />}
				<g opacity={0.45} fill="#ff6b6b">
					<ellipse cx={-105} cy={50} rx={30} ry={18} />
					<ellipse cx={105} cy={50} rx={30} ry={18} />
				</g>
				<Olhos cara={cara} q={q + x} />
				<path d={s1} fill="none" stroke={TRACO} strokeWidth={17} strokeLinecap="round" />
				<path d={s2} fill="none" stroke={TRACO} strokeWidth={17} strokeLinecap="round" />
				<path d="M-6 18 q28 30 -6 36" fill="none" stroke={TRACO} strokeWidth={8} strokeLinecap="round" />
				<Boca cara={cara} q={q} />
				{v.oculos && (
					<g fill="none" stroke="#7a3b2e" strokeWidth={11}>
						<circle cx={-62} cy={-22} r={66} />
						<circle cx={62} cy={-22} r={66} />
						<path d="M-10 -30 h20" />
					</g>
				)}
				<Cabelo v={v} frente />
				{suor && [[-190, -90, 0], [185, -60, 11]].map(([sx, sy, f]) => (
					<path key={sx} transform={`translate(${sx} ${sy + ((q + f) % 22) * 3})`} d="M0 -34 Q30 8 0 22 Q-30 8 0 -34z" fill="#7fd4ff" stroke={TRACO} strokeWidth={6} />
				))}
			</g>
			{frenteBraco(e) && braco(-1, e)}
			{frenteBraco(d) && braco(1, d)}
		</g>
	);
};

// ------------------------------------------------------------------ cenários e gags
export const Cena2D: React.FC<{children: React.ReactNode}> = ({children}) => (
	<svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute', inset: 0}}>{children}</svg>
);

export const Cozinha: React.FC<{parede: string; azulejo: string; armario: string; noite?: boolean}> = ({parede, azulejo, armario, noite}) => (
	<g>
		<rect width={1080} height={1920} fill={parede} />
		{Array.from({length: 7}).map((_, l) => Array.from({length: 10}).map((_, c) => (
			<rect key={`${l}-${c}`} x={c * 118 - (l % 2) * 59} y={760 + l * 96} width={110} height={88} rx={10} fill={azulejo} />
		)))}
		<g stroke={TRACO} strokeWidth={9}>
			<rect x={90} y={500} width={330} height={300} rx={20} fill={noite ? '#243a6b' : '#9fdcff'} />
			<path d="M255 500 V800 M90 650 H420" />
			{noite ? <path d="M350 540 a45 45 0 1 0 30 75 a38 38 0 0 1 -30 -75z" fill="#ffe9a3" strokeWidth={5} /> : <circle cx={340} cy={575} r={42} fill="#ffd84a" />}
			<rect x={600} y={470} width={440} height={260} rx={18} fill={armario} />
			<path d="M820 470 V730" />
			<circle cx={790} cy={600} r={14} fill="#fff" />
			<circle cx={850} cy={600} r={14} fill="#fff" />
		</g>
	</g>
);

export const Sala: React.FC<{parede: string; sofa: string}> = ({parede, sofa}) => (
	<g>
		<rect width={1080} height={1920} fill={parede} />
		{Array.from({length: 9}).map((_, i) => <rect key={i} x={i * 130} y={0} width={55} height={1500} fill="#000" opacity={0.05} />)}
		<g stroke={TRACO} strokeWidth={9}>
			<rect x={90} y={520} width={260} height={200} rx={14} fill="#ffd9a0" />
			<path d="M110 700 L190 600 L250 660 L290 620 L335 700z" fill="#3c9d8f" strokeWidth={6} />
			<rect x={760} y={520} width={90} height={300} rx={40} fill="#ffe9a3" />
			<rect x={40} y={960} width={1000} height={560} rx={90} fill={sofa} />
			<path d="M360 960 V1300 M720 960 V1300" />
		</g>
	</g>
);

export const Mesa: React.FC<{y?: number; cor: string; borda: string}> = ({y = 1440, cor, borda}) => (
	<g stroke={TRACO} strokeWidth={10}>
		<rect x={-20} y={y} width={1120} height={600} fill={cor} />
		<rect x={-20} y={y} width={1120} height={60} fill={borda} />
	</g>
);

export const Proibido: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 150}) => {
	const q = useCurrentFrame();
	return (
		<g transform={`translate(${x} ${y}) scale(${1 + Math.sin(q / 4) * 0.05})`} fill="none" stroke="#e32636" strokeWidth={r * 0.2}>
			<circle r={r} />
			<path d={`M${-r * 0.7} ${-r * 0.7} L${r * 0.7} ${r * 0.7}`} />
		</g>
	);
};

export const Fumaca: React.FC<{x: number; y: number; n?: number; esc?: number; cor?: string}> = ({x, y, n = 10, esc = 1, cor = '#8d8791'}) => {
	const q = useCurrentFrame();
	return (
		<g>
			{Array.from({length: n}).map((_, i) => {
				const p = ((q * 1.3 + i * (90 / n)) % 90) / 90;
				return <circle key={i} cx={x + Math.sin(i * 2.4 + q / 15) * 90 * p * esc} cy={y - p * 560 * esc} r={(35 + p * 100) * esc} fill={cor} opacity={0.75 * (1 - p)} />;
			})}
		</g>
	);
};

export const Onomato: React.FC<{x: number; y: number; t: string; cor?: string; rot?: number; tam?: number}> = ({x, y, t, cor = '#ffcf3a', rot = -10, tam = 110}) => {
	const q = useCurrentFrame();
	return (
		<text x={x} y={y} transform={`rotate(${rot + Math.sin(q * 1.3) * 3} ${x} ${y})`} textAnchor="middle" fontFamily={poppins} fontWeight={900} fontSize={tam} fill={cor} stroke={TRACO} strokeWidth={20} paintOrder="stroke" strokeLinejoin="round">{t}</text>
	);
};

export const Coracoes: React.FC<{x: number; y: number}> = ({x, y}) => {
	const q = useCurrentFrame();
	return (
		<g>
			{Array.from({length: 7}).map((_, i) => {
				const p = ((q + i * 13) % 80) / 80;
				return <path key={i} transform={`translate(${x + (i - 3) * 130} ${y - p * 300}) scale(${0.6 + (i % 3) * 0.25})`} d="M0 40 C-75 -12 -33 -62 0 -22 C33 -62 75 -12 0 40z" fill="#ff4d6d" stroke={TRACO} strokeWidth={6} opacity={1 - p} />;
			})}
		</g>
	);
};

export const Estrelas: React.FC<{n?: number; y0?: number; alt?: number}> = ({n = 16, y0 = 430, alt = 1150}) => {
	const q = useCurrentFrame();
	return (
		<g>
			{Array.from({length: n}).map((_, i) => {
				const a = Math.max(0, Math.sin(q / 6 + i * 1.9));
				return <path key={i} transform={`translate(${60 + ((i * 397) % 960)} ${y0 + ((i * 613) % alt)}) scale(${a * (0.7 + (i % 3) * 0.3)})`} d="M0 -40 Q6 -6 40 0 Q6 6 0 40 Q-6 6 -40 0 Q-6 -6 0 -40z" fill={i % 2 ? '#fff' : '#ffe066'} />;
			})}
		</g>
	);
};

// ------------------------------------------------------------------ palco do produto
export type Balao = {de: number; texto: string; sub?: string; alvo?: [number, number]};
export const Palco: React.FC<{cores: [string, string]}> = ({cores}) => {
	const q = useCurrentFrame();
	return (
		<g>
			<rect width={1080} height={1920} fill={cores[0]} />
			<g transform={`translate(540 960) rotate(${q * 0.35})`}>
				{Array.from({length: 16}).map((_, i) => <path key={i} transform={`rotate(${i * 22.5})`} d="M0 0 L-150 -1500 L150 -1500z" fill={cores[1]} opacity={0.55} />)}
			</g>
			<circle cx={540} cy={960} r={500} fill="#fff" opacity={0.16} />
			<circle cx={540} cy={960} r={360} fill="#fff" opacity={0.2} />
		</g>
	);
};

// Foto do produto grande (ou o desenho passado em "arte"), com balões de uma característica por vez.
export const Vitrine: React.FC<{s: number; foto?: string; razao?: number; alt?: number; arte?: React.ReactNode; baloes?: Balao[]; t: number; cores: [string, string]; ilustrativa?: boolean}> = ({s, foto, razao = 1, alt = 940, arte, baloes = [], t, cores, ilustrativa}) => {
	const q = useCurrentFrame();
	const atual = [...baloes].reverse().find((b) => t >= b.de);
	const esc = mola(s, 0.45);
	const larg = Math.min(940, alt * razao);
	const h = larg / razao;
	const topo = 960 - h / 2;
	return (
		<>
			<Cena2D>
				<Palco cores={cores} />
				<ellipse cx={540} cy={960 + h / 2 + 10} rx={larg * 0.55} ry={40} fill="#000" opacity={0.28} />
			</Cena2D>
			<div style={{position: 'absolute', left: 540 - larg / 2, top: topo + Math.sin(q / 14) * 10, width: larg, height: h, transform: `scale(${esc})`}}>
				{foto ? <Img src={staticFile(foto)} style={{width: '100%', height: '100%', objectFit: 'contain', filter: 'drop-shadow(0 0 10px #fff) drop-shadow(0 30px 40px rgba(0,0,0,0.4))'}} /> : arte}
			</div>
			<Cena2D>
				<Estrelas />
				{atual?.alvo && (
					<ellipse cx={540 - larg / 2 + atual.alvo[0] * larg} cy={topo + atual.alvo[1] * h} rx={150 * mola(t - atual.de)} ry={115 * mola(t - atual.de)} fill="none" stroke="#ffe066" strokeWidth={14} strokeDasharray="42 24" strokeDashoffset={-q * 3} />
				)}
				{ilustrativa && <text x={540} y={1335} textAnchor="middle" fontFamily={poppins} fontWeight={700} fontSize={38} fill="#fff" stroke={TRACO} strokeWidth={8} paintOrder="stroke">Imagem ilustrativa</text>}
			</Cena2D>
			{atual && (
				<div key={atual.texto} style={{position: 'absolute', left: 60, right: 60, top: 1500, display: 'flex', justifyContent: 'center'}}>
					<div style={{transform: `scale(${mola(t - atual.de)}) rotate(-2deg)`, background: '#ff7a1a', border: `8px solid ${TRACO}`, borderRadius: 44, padding: '14px 46px', boxShadow: '0 14px 0 rgba(0,0,0,0.3)', fontFamily: poppins, fontWeight: 900, color: '#fff', textAlign: 'center', fontSize: 62, lineHeight: 1.15, textTransform: 'uppercase'}}>
						{atual.texto}
						{atual.sub && <div style={{fontSize: 40, fontWeight: 700}}>{atual.sub}</div>}
					</div>
				</div>
			)}
		</>
	);
};

export const Chamada: React.FC<{s: number}> = ({s}) => {
	const q = useCurrentFrame();
	return (
		<>
			<Cena2D>
				<g transform={`translate(230 ${1450 + Math.abs(Math.sin(q / 6)) * 50}) scale(${mola(s) * 0.95})`}>
					<path d="M-55 -150 H55 V10 H125 L0 165 L-125 10 H-55z" fill="#ff7a1a" stroke="#fff" strokeWidth={16} strokeLinejoin="round" />
				</g>
			</Cena2D>
			<div style={{position: 'absolute', left: 390, width: 620, top: 1430, transform: `scale(${mola(s - 0.15)})`, background: '#fff', border: `8px solid ${TRACO}`, borderRadius: 40, padding: '18px 24px', fontFamily: poppins, fontWeight: 900, textAlign: 'center', fontSize: 54, lineHeight: 1.12, color: TRACO}}>
				TOCA NA<br /><span style={{color: '#f26a00'}}>SACOLINHA</span>
				<div style={{fontSize: 32, fontWeight: 700}}>confira a voltagem</div>
			</div>
		</>
	);
};

// ------------------------------------------------------------------ legenda gigante (2 a 4 palavras, no topo)
const paginas = (tr: W[]) => {
	const out: W[][] = [];
	let p: W[] = [];
	tr.forEach((w, i) => {
		p.push(w);
		const t = w.text.trim();
		const letras = p.map((x) => x.text.trim()).join(' ').length;
		const resto = tr.slice(i + 1, i + 3).findIndex((x) => /[.!?:]$/.test(x.text.trim()));
		if (/[.!?:]$/.test(t) || (/,$/.test(t) && p.length >= 2) || p.length >= 4 || (p.length >= 2 && letras >= 15 && resto !== 0)) {
			out.push(p);
			p = [];
		}
	});
	if (p.length) out.push(p);
	return out;
};

export const Legendona: React.FC<{tr: W[]; chaves: Record<string, 'v' | 'a'>}> = ({tr, chaves}) => {
	const t = useCurrentFrame() / useVideoConfig().fps;
	const ps = React.useMemo(() => paginas(tr), [tr]);
	const i = ps.findIndex((p, k) => t >= p[0].startMs / 1000 - 0.05 && (k + 1 >= ps.length || t < ps[k + 1][0].startMs / 1000 - 0.05));
	if (i < 0) return null;
	const p = ps[i];
	const s = t - p[0].startMs / 1000 + 0.05;
	const letras = p.map((w) => w.text.trim()).join(' ').length;
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top: 150, height: 330, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
			<div style={{transform: `scale(${0.82 + 0.18 * mola(s, 0.2)})`, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 30, fontFamily: poppins, fontWeight: 900, fontSize: letras > 22 ? 96 : 116, lineHeight: 1.08, textTransform: 'uppercase', textAlign: 'center'}}>
				{p.map((w, k) => {
					const c = chaves[limpa(w.text)];
					return (
						<span key={k} style={{color: c === 'v' ? '#ff3b4e' : c === 'a' ? '#ffd829' : '#fff', WebkitTextStroke: `22px ${TRACO}`, paintOrder: 'stroke fill', textShadow: '0 10px 0 rgba(0,0,0,0.25)'}}>
							{w.text.trim().replace(/[,.:]$/, '')}
						</span>
					);
				})}
			</div>
		</div>
	);
};

// ------------------------------------------------------------------ montagem por planos
export type Plano = {de: number; el: (s: number, t: number) => React.ReactNode; zoom?: [number, number]; foco?: [number, number]};
export const Filme: React.FC<{planos: Plano[]; tr: W[]; chaves: Record<string, 'v' | 'a'>}> = ({planos, tr, chaves}) => {
	const q = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = q / fps;
	let i = 0;
	while (i + 1 < planos.length && t >= planos[i + 1].de - 0.04) i++;
	const p = planos[i];
	const s = Math.max(0, t - p.de + 0.04);
	const dur = (planos[i + 1]?.de ?? p.de + 5) - p.de;
	const [z0, z1] = p.zoom ?? [1, 1.05];
	const esc = (z0 + (z1 - z0) * lim(s / dur)) * (1 + 0.05 * (1 - lim(s / 0.18)));
	const [fx, fy] = p.foco ?? [50, 62];
	return (
		<AbsoluteFill style={{overflow: 'hidden', backgroundColor: TRACO}}>
			<AbsoluteFill style={{transform: `scale(${esc})`, transformOrigin: `${fx}% ${fy}%`}}>{p.el(s, t)}</AbsoluteFill>
			<Legendona tr={tr} chaves={chaves} />
		</AbsoluteFill>
	);
};

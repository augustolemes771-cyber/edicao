// Kit "mito x verdade" · cenografia: elementos de cenário reaproveitáveis (svg, para usar dentro de <Camada>).
import React from 'react';
import {COR, L, claro, escuro, mix, rnd, useUid} from './base';

type Pos = {x?: number; y?: number; s?: number};
const g = (x = 0, y = 0, s = 1) => `translate(${x} ${y}) scale(${s})`;

// ------------------------------------------------------------------ ar
export const Neve: React.FC<{t: number; n?: number; tam?: number; vento?: number; opacity?: number; cor?: string}> = ({t, n = 60, tam = 1, vento = 30, opacity = 0.9, cor = '#fff'}) => (
	<g fill={cor} opacity={opacity}>
		{Array.from({length: n}, (_, i) => {
			const v = 90 + rnd(i) * 150;
			const y = ((rnd(i + 50) * 2100 + (t + 20) * v) % 2100) - 90;
			const x = ((((rnd(i + 99) * 1280 + (t + 20) * vento + Math.sin(t * 1.4 + i) * 26) % 1280) + 1280) % 1280) - 100;
			return <circle key={i} cx={x} cy={y} r={(2.5 + rnd(i + 7) * 6) * tam} opacity={0.45 + rnd(i + 3) * 0.55} />;
		})}
	</g>
);
// Poeira dourada subindo (interiores e papel).
export const Poeira: React.FC<{t: number; n?: number; cor?: string}> = ({t, n = 26, cor = '#ffe2a0'}) => (
	<g fill={cor}>
		{Array.from({length: n}, (_, i) => (
			<circle key={i} cx={rnd(i) * 1080 + Math.sin(t * 0.7 + i) * 30} cy={1900 - ((rnd(i + 40) * 1900 + (t + 9) * (20 + rnd(i + 5) * 40)) % 1900)} r={2 + rnd(i + 8) * 4} opacity={0.25 + 0.35 * Math.abs(Math.sin(t * 1.5 + i))} />
		))}
	</g>
);
export const Estrelas: React.FC<{t: number; n?: number; ate?: number}> = ({t, n = 70, ate = 1000}) => (
	<g fill="#fff">
		{Array.from({length: n}, (_, i) => (
			<circle key={i} cx={rnd(i + 11) * 1400 - 160} cy={rnd(i + 77) * ate - 60} r={1.6 + rnd(i) * 3} opacity={0.35 + 0.6 * Math.abs(Math.sin(t * (0.8 + rnd(i)) + i))} />
		))}
	</g>
);
export const Lua: React.FC<Pos & {cor?: string}> = ({x = 780, y = 480, s = 1, cor = '#fff0c8'}) => (
	<g transform={g(x, y, s)}>
		<circle r={190} fill={cor} opacity={0.1} />
		<circle r={150} fill={cor} opacity={0.14} />
		<circle r={112} fill={cor} />
		<path d="M50 -100 A112 112 0 0 1 -30 108 A130 130 0 0 0 50 -100Z" fill={escuro(cor, 0.16)} />
		<circle cx={-40} cy={-30} r={20} fill={escuro(cor, 0.1)} />
		<circle cx={-6} cy={42} r={28} fill={escuro(cor, 0.1)} />
		<circle cx={30} cy={-48} r={12} fill={escuro(cor, 0.12)} />
	</g>
);
export const Nuvem: React.FC<Pos & {cor?: string; opacity?: number}> = ({x = 0, y = 0, s = 1, cor = '#fff', opacity = 0.9}) => (
	<g transform={g(x, y, s)} opacity={opacity}>
		<path d="M-170 40 C-220 40 -220 -26 -160 -28 C-150 -90 -60 -104 -34 -58 C0 -116 104 -96 106 -34 C170 -44 196 36 140 40Z" fill={cor} />
		<path d="M-170 40 C-196 40 -208 22 -204 4 C-150 26 60 26 178 4 C178 26 164 40 140 40Z" fill={escuro(cor, 0.16)} />
	</g>
);
export const Aurora: React.FC<{t: number}> = ({t}) => {
	const id = useUid();
	return (
		<g>
			<defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6affc4" stopOpacity="0" /><stop offset="0.6" stopColor="#5cf0b8" stopOpacity="0.55" /><stop offset="1" stopColor="#9a7bff" stopOpacity="0" /></linearGradient></defs>
			{[0, 1, 2].map((k) => {
				const f = (x: number, o: number) => 420 + k * 120 + o + Math.sin(x * 0.006 + t * (0.8 + k * 0.2) + k * 2) * 70;
				const xs = Array.from({length: 15}, (_, i) => -200 + i * 105);
				return <path key={k} d={`M${xs.map((x) => `${x} ${f(x, -330)}`).join(' L')} L${[...xs].reverse().map((x) => `${x} ${f(x, 60)}`).join(' L')}Z`} fill={`url(#${id})`} opacity={0.8 - k * 0.2} />;
			})}
		</g>
	);
};

// ------------------------------------------------------------------ terra
// Morro arredondado de ponta a ponta. y = altura média da crista; semente muda o desenho.
export const Colina: React.FC<{y: number; cor: string; alt?: number; semente?: number; borda?: string}> = ({y, cor, alt = 90, semente = 1, borda}) => {
	const pts = Array.from({length: 7}, (_, i) => [-300 + i * 280, y + (rnd(i + semente * 13) - 0.5) * 2 * alt]);
	const d = pts.map(([px, py], i) => (i === 0 ? `M${px} ${py}` : `C${pts[i - 1][0] + 140} ${pts[i - 1][1]} ${px - 140} ${py} ${px} ${py}`)).join(' ');
	return (
		<g>
			<path d={`${d} L1400 2500 L-300 2500Z`} fill={cor} />
			{borda && <path d={d} fill="none" stroke={borda} strokeWidth={14} />}
		</g>
	);
};
export const Pinheiro: React.FC<Pos & {cor?: string; neve?: boolean}> = ({x = 0, y = 0, s = 1, cor = '#1e5a57', neve = true}) => (
	<g transform={g(x, y, s)}>
		<rect x={-14} y={-40} width={28} height={50} fill={COR.madeira2} />
		{[0, 1, 2].map((i) => {
			const w = 120 - i * 28;
			const b = -30 - i * 84;
			return (
				<g key={i}>
					<path d={`M0 ${b - 150} L${w} ${b} Q0 ${b + 26} ${-w} ${b}Z`} fill={cor} />
					<path d={`M0 ${b - 150} L${w} ${b} Q${w * 0.6} ${b + 14} 14 ${b + 13}Z`} fill={escuro(cor, 0.35)} />
					{neve && <path d={`M0 ${b - 152} L${w * 0.46} ${b - 82} Q${w * 0.22} ${b - 98} ${w * 0.1} ${b - 78} Q${-w * 0.12} ${b - 98} ${-w * 0.24} ${b - 76} Q${-w * 0.34} ${b - 92} ${-w * 0.46} ${b - 82}Z`} fill={COR.neve} />}
				</g>
			);
		})}
	</g>
);
// Fileira de prédios (anos 20/30 ou genérica) com janelas acesas.
export const Predios: React.FC<{y: number; cor: string; luz?: string; semente?: number; alt?: number; t?: number; n?: number}> = ({y, cor, luz = '#ffd98a', semente = 1, alt = 420, t = 0, n = 8}) => {
	const w = 1700 / n;
	return (
		<g>
			{Array.from({length: n}, (_, i) => {
				const r = rnd(i + semente * 31);
				const h = alt * (0.5 + r * 0.6);
				const x = -310 + i * w;
				const topo = Math.floor(rnd(i + semente * 7) * 4);
				return (
					<g key={i} transform={`translate(${x} ${y})`}>
						<rect y={-h} width={w - 8} height={h + 900} fill={cor} />
						<rect x={w * 0.66} y={-h} width={w * 0.34 - 8} height={h + 900} fill={escuro(cor, 0.25)} />
						{topo === 0 && <path d={`M${w * 0.2} ${-h} v-46 h${w * 0.2} v-50 h${w * 0.16} v50 h${w * 0.2} v46Z`} fill={cor} />}
						{topo === 1 && <g><rect x={w * 0.3} y={-h - 60} width={w * 0.36} height={44} rx={6} fill={COR.madeira2} /><path d={`M${w * 0.27} ${-h - 58} L${w * 0.48} ${-h - 92} L${w * 0.69} ${-h - 58}Z`} fill={escuro(cor, 0.4)} /><path d={`M${w * 0.34} ${-h - 18} v20 M${w * 0.62} ${-h - 18} v20`} stroke={COR.tinta} strokeWidth={6} /></g>}
						{topo === 2 && <path d={`M${w * 0.44} ${-h} l8 -110 l8 110Z`} fill={cor} />}
						<rect x={-6} y={-h} width={w + 4} height={14} fill={claro(cor, 0.16)} />
						{Array.from({length: Math.floor(h / 62)}, (_, r2) =>
							[0.16, 0.42, 0.7].map((c) => {
								const on = rnd(i * 91 + r2 * 17 + c * 100 + semente) > 0.42;
								return <rect key={`${r2}${c}`} x={w * c} y={-h + 42 + r2 * 62} width={w * 0.14} height={30} rx={3} fill={on ? luz : escuro(cor, 0.4)} opacity={on ? 0.75 + 0.25 * Math.sin(t * 2 + r2 + i) : 1} />;
							}),
						)}
					</g>
				);
			})}
		</g>
	);
};

// ------------------------------------------------------------------ interiores
// Parede com papel listrado, rodapé e chão de tábuas.
export const Sala: React.FC<{parede?: string; chao?: string; yChao?: number; listra?: boolean; padrao?: 'listra' | 'losango' | 'liso' | 'tabua'}> = ({parede = '#7c3344', chao = COR.madeira, yChao = 1330, padrao = 'listra'}) => (
	<g>
		<rect x={-500} y={-500} width={2100} height={yChao + 500} fill={parede} />
		{padrao === 'listra' && Array.from({length: 18}, (_, i) => <rect key={i} x={-480 + i * 120} y={-500} width={56} height={yChao + 500} fill={claro(parede, 0.06)} />)}
		{padrao === 'tabua' && Array.from({length: 14}, (_, i) => <g key={i}><rect x={-500} y={-460 + i * 140} width={2100} height={6} fill={escuro(parede, 0.35)} /><rect x={-300 + rnd(i) * 1500} y={-460 + i * 140} width={6} height={140} fill={escuro(parede, 0.35)} /><rect x={-500} y={-454 + i * 140} width={2100} height={10} fill={claro(parede, 0.07)} /></g>)}
		{padrao === 'losango' && Array.from({length: 11 * 12}, (_, i) => { const c = i % 11; const r = Math.floor(i / 11); return <path key={i} d={`M${-420 + c * 190 + (r % 2) * 95} ${-300 + r * 140} l26 36 l-26 36 l-26 -36Z`} fill={claro(parede, 0.09)} />; })}
		<rect x={-500} y={yChao - 76} width={2100} height={76} fill={escuro(parede, 0.35)} />
		<rect x={-500} y={yChao - 76} width={2100} height={10} fill={claro(parede, 0.12)} />
		<rect x={-500} y={yChao} width={2100} height={1200} fill={chao} />
		{Array.from({length: 16}, (_, i) => <path key={i} d={`M${540 + (i - 7.5) * 120} ${yChao} L${540 + (i - 7.5) * 330} ${yChao + 900}`} stroke={escuro(chao, 0.35)} strokeWidth={7} />)}
	</g>
);
export const Janela: React.FC<Pos & {t?: number; noite?: boolean; w?: number; h?: number; cortina?: string; neve?: boolean; moldura?: string}> = ({x = 0, y = 0, s = 1, t = 0, noite = true, w = 260, h = 340, cortina, neve = true, moldura = '#f1dcb4'}) => {
	const id = useUid();
	return (
		<g transform={g(x, y, s)}>
			<clipPath id={id}><rect x={-w / 2} y={-h / 2} width={w} height={h} /></clipPath>
			<rect x={-w / 2 - 22} y={-h / 2 - 22} width={w + 44} height={h + 44} rx={8} fill={escuro(moldura, 0.25)} />
			<g clipPath={`url(#${id})`}>
				<rect x={-w / 2} y={-h / 2} width={w} height={h} fill={noite ? '#24357c' : '#8fd0ee'} />
				<circle cx={w * 0.2} cy={-h * 0.2} r={34} fill="#fff0c8" />
				<path d={`M${-w} ${h * 0.24} Q${-w * 0.2} ${h * 0.02} ${w * 0.3} ${h * 0.26} T${w} ${h * 0.2} V${h} H${-w}Z`} fill={noite ? '#7d95d6' : '#6cb86a'} />
				{neve && Array.from({length: 16}, (_, i) => <circle key={i} cx={(rnd(i) - 0.5) * w} cy={((rnd(i + 5) * h + (t + 5) * (50 + rnd(i) * 40)) % h) - h / 2} r={3 + rnd(i + 2) * 3} fill="#fff" />)}
			</g>
			<path d={`M0 ${-h / 2} V${h / 2} M${-w / 2} 0 H${w / 2}`} stroke={moldura} strokeWidth={14} />
			<rect x={-w / 2} y={-h / 2} width={w} height={h} fill="none" stroke={moldura} strokeWidth={18} />
			<rect x={-w / 2 - 40} y={h / 2 + 8} width={w + 80} height={26} rx={6} fill={moldura} />
			{cortina && [-1, 1].map((l) => <g key={l} transform={`scale(${l} 1)`}><path d={`M${-w / 2 - 70} ${-h / 2 - 50} H-10 C-40 ${-h * 0.1} ${-w * 0.42} ${h * 0.02} ${-w / 2 - 6} ${h * 0.2} L${-w / 2 - 10} ${h / 2 + 60} H${-w / 2 - 84}Z`} fill={l < 0 ? escuro(cortina, 0.14) : cortina} /><path d={`M${-w / 2 - 40} ${-h / 2 - 40} C${-w / 2 - 20} 0 ${-w / 2 - 40} ${h * 0.2} ${-w / 2 - 46} ${h / 2 + 50} M-60 ${-h / 2 - 40} C${-w * 0.3} ${-h * 0.1} ${-w * 0.45} 0 ${-w / 2 - 14} ${h * 0.14}`} stroke={escuro(cortina, 0.35)} strokeWidth={8} fill="none" /></g>)}
			{cortina && <rect x={-w / 2 - 100} y={-h / 2 - 72} width={w + 200} height={20} rx={10} fill={COR.ouro2} />}
		</g>
	);
};
// Tampo de mesa em primeiro plano (a legenda cai em cima dele).
export const Mesa: React.FC<{y?: number; cor?: string; toalha?: string}> = ({y = 1330, cor = COR.madeira}) => (
	<g>
		<rect x={-500} y={y} width={2100} height={1400} fill={cor} />
		<rect x={-500} y={y} width={2100} height={20} fill={claro(cor, 0.22)} />
		{Array.from({length: 9}, (_, i) => <path key={i} d={`M-500 ${y + 70 + i * 74} C100 ${y + 40 + i * 78} 700 ${y + 110 + i * 74} 1600 ${y + 64 + i * 76}`} stroke={escuro(cor, 0.28)} strokeWidth={6} fill="none" opacity={0.7} />)}
	</g>
);
export const Estante: React.FC<Pos & {n?: number; w?: number; semente?: number}> = ({x = 0, y = 0, s = 1, n = 3, w = 420, semente = 1}) => (
	<g transform={g(x, y, s)}>
		<rect x={-w / 2 - 20} y={-20} width={w + 40} height={n * 180 + 40} fill={COR.madeira2} />
		{Array.from({length: n}, (_, r) => {
			let cx = -w / 2;
			return (
				<g key={r} transform={`translate(0 ${r * 180})`}>
					<rect x={-w / 2} width={w} height={160} fill="#2c1622" />
					{Array.from({length: 14}, (_, i) => {
						const q = rnd(i + r * 20 + semente * 5);
						const bw = 20 + q * 26;
						const bx = cx;
						cx += bw + 2;
						if (bx + bw > w / 2) return null;
						const h = 90 + rnd(i * 3 + r) * 56;
						const c = ['#b23a3a', '#2f7a63', '#c98a3a', '#3f5aa0', '#7c4a86', '#d9b36a'][Math.floor(q * 6)];
						return <g key={i}><rect x={bx} y={160 - h} width={bw} height={h} rx={3} fill={c} /><rect x={bx} y={160 - h + 16} width={bw} height={8} fill={COR.ouro} opacity={0.7} /></g>;
					})}
					<rect x={-w / 2 - 20} y={160} width={w + 40} height={22} fill={COR.madeira} />
				</g>
			);
		})}
	</g>
);
// Cortina de teatro. abre 0 = fechada, 1 = aberta.
export const Cortina: React.FC<{abre: number; cor?: string; t?: number}> = ({abre, cor = COR.vermelho2, t = 0}) => (
	<g>
		{[-1, 1].map((l) => (
			<g key={l} transform={`translate(${540 + l * abre * 520} 0) scale(${l} 1)`}>
				{Array.from({length: 7}, (_, i) => {
					const w = 118 * (1 - abre * 0.25);
					const x = -6 + i * w;
					const b = Math.sin(t * 2 + i) * 8 * (1 + abre);
					return <path key={i} d={`M${x} -100 H${x + w + 2} V${1900 + b} Q${x + w / 2} ${1950 + b} ${x} ${1900 + b}Z`} fill={i % 2 ? cor : escuro(cor, 0.22)} />;
				})}
				{Array.from({length: 7}, (_, i) => <rect key={i} x={12 + i * 118 * (1 - abre * 0.25)} y={-100} width={16} height={2100} fill={claro(cor, 0.12)} opacity={0.6} />)}
			</g>
		))}
	</g>
);
export const Sanefa: React.FC<{cor?: string; y?: number}> = ({cor = COR.vermelho, y = 0}) => (
	<g transform={`translate(0 ${y})`}>
		<rect x={-200} y={-300} width={1480} height={350} fill={cor} />
		{Array.from({length: 7}, (_, i) => <g key={i}><path d={`M${-140 + i * 196} 40 h196 q-10 116 -98 116 q-88 0 -98 -116Z`} fill={i % 2 ? cor : escuro(cor, 0.15)} /><path d={`M${-140 + i * 196} 58 q14 98 98 98 q84 0 98 -98`} fill="none" stroke={COR.ouro} strokeWidth={10} strokeDasharray="4 10" /></g>)}
		<rect x={-200} y={28} width={1480} height={18} fill={COR.ouro2} />
	</g>
);
// Plateia/multidão em silhueta no primeiro plano.
export const Plateia: React.FC<{t: number; y?: number; cor?: string; n?: number; gorro?: boolean}> = ({t, y = 1420, cor = '#170f2b', n = 8, gorro}) => (
	<g fill={cor}>
		{Array.from({length: n}, (_, i) => {
			const x = -60 + (i * 1200) / (n - 1);
			const yy = y + rnd(i + 4) * 60 + Math.sin(t * 3 + i * 1.7) * 7;
			return <g key={i} transform={`translate(${x} ${yy})`}><circle r={68} /><path d="M-130 700 V150 Q-130 74 0 72 Q130 74 130 150 V700Z" />{gorro && i % 2 === 0 && <g><path d="M-66 -24 C-60 -120 10 -140 78 -60 C50 -66 60 -40 66 -22Z" fill={COR.vermelho2} /><circle cx={80} cy={-52} r={18} fill={COR.neve2} /></g>}</g>;
		})}
	</g>
);

// ------------------------------------------------------------------ objetos
export const Quadro3: React.FC<Pos & {w?: number; h?: number; cor?: string; rot?: number; fundo?: string; children?: React.ReactNode}> = ({x = 0, y = 0, s = 1, w = 520, h = 640, cor = COR.ouro2, rot = 0, fundo = '#27336b', children}) => {
	const id = useUid();
	return (
		<g transform={`${g(x, y, s)} rotate(${rot})`}>
			<rect x={-w / 2 - 36} y={-h / 2 - 24} width={w + 92} height={h + 84} fill={COR.tinta} opacity={0.3} />
			<rect x={-w / 2 - 44} y={-h / 2 - 44} width={w + 88} height={h + 88} rx={10} fill={cor} />
			<path d={`M${-w / 2 - 44} ${h / 2 + 44} L${-w / 2} ${h / 2} H${w / 2} V${-h / 2} L${w / 2 + 44} ${-h / 2 - 44} V${h / 2 + 44}Z`} fill={escuro(cor, 0.24)} />
			<rect x={-w / 2 - 28} y={-h / 2 - 28} width={w + 56} height={h + 56} fill="none" stroke={claro(cor, 0.4)} strokeWidth={6} />
			<clipPath id={id}><rect x={-w / 2} y={-h / 2} width={w} height={h} /></clipPath>
			<g clipPath={`url(#${id})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} fill={fundo} />{children}</g>
			<rect x={-w / 2} y={-h / 2} width={w} height={h} fill="none" stroke={escuro(cor, 0.5)} strokeWidth={6} />
		</g>
	);
};
// Folha de papel com linhas (ou o que vier dentro).
export const Folha: React.FC<Pos & {w?: number; h?: number; rot?: number; linhas?: number; cor?: string; children?: React.ReactNode}> = ({x = 0, y = 0, s = 1, w = 300, h = 400, rot = 0, linhas = 0, cor = COR.creme, children}) => (
	<g transform={`${g(x, y, s)} rotate(${rot})`}>
		<rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} fill={COR.tinta} opacity={0.26} />
		<path d={`M${-w / 2} ${-h / 2} H${w / 2} V${h / 2 - 44} L${w / 2 - 44} ${h / 2} H${-w / 2}Z`} fill={cor} />
		<path d={`M${w / 2} ${h / 2 - 44} L${w / 2 - 44} ${h / 2} V${h / 2 - 44}Z`} fill={escuro(cor, 0.22)} />
		{Array.from({length: linhas}, (_, i) => <rect key={i} x={-w / 2 + 34} y={-h / 2 + 50 + i * 38} width={(w - 68) * (0.6 + rnd(i + 2) * 0.4)} height={9} rx={4} fill={escuro(cor, 0.36)} />)}
		{children}
	</g>
);
// Jornal genérico: nome em fonte comum, manchete curta, colunas e um lugar para ilustração.
export const Jornal: React.FC<Pos & {nome: string; manchete: string[]; rot?: number; children?: React.ReactNode}> = ({x = 540, y = 800, s = 1, nome, manchete, rot = 0, children}) => {
	const id = useUid();
	return (
		<g transform={`${g(x, y, s)} rotate(${rot})`}>
			<rect x={-340} y={-440} width={700} height={920} fill={COR.tinta} opacity={0.32} />
			<rect x={-356} y={-456} width={700} height={912} fill={COR.papel2} />
			<rect x={-360} y={-462} width={700} height={912} fill="#f8ebcf" />
			<text x={-10} y={-384} textAnchor="middle" fontFamily="DM Serif Display" fontSize={62} fill={COR.tinta} textLength={620} lengthAdjust="spacingAndGlyphs">{nome}</text>
			<path d="M-330 -360 H310 M-330 -350 H310" stroke={COR.tinta} strokeWidth={4} />
			{manchete.map((l, i) => <text key={i} x={-10} y={-272 + i * 84} textAnchor="middle" fontFamily="Anton" fontSize={80} fill={COR.tinta}>{l}</text>)}
			<clipPath id={id}><rect x={-140} y={-140 + (manchete.length - 1) * 84 - 84} width={260} height={390} /></clipPath>
			<rect x={-140} y={-140 + (manchete.length - 1) * 84 - 84} width={260} height={390} fill="#e3cfa2" />
			<g clipPath={`url(#${id})`}>{children}</g>
			{[-330, 140].map((cx, c) => Array.from({length: 16}, (_, i) => <rect key={`${c}${i}`} x={cx} y={-130 + (manchete.length - 1) * 84 - 84 + i * 25} width={170 * (0.75 + rnd(i + c * 20) * 0.25)} height={8} fill="#8f7a5c" />))}
			{Array.from({length: 6}, (_, i) => [-330, -100, 130].map((cx) => <rect key={`${i}${cx}`} x={cx} y={284 + i * 26} width={180 * (0.75 + rnd(i + cx) * 0.25)} height={8} fill="#8f7a5c" />))}
			<path d="M-360 -10 H340" stroke={COR.tinta} strokeWidth={3} opacity={0.12} />
		</g>
	);
};
export const LivroAberto: React.FC<Pos & {children?: React.ReactNode; esq?: React.ReactNode}> = ({x = 540, y = 1100, s = 1, children, esq}) => (
	<g transform={g(x, y, s)}>
		<path d="M-430 -210 L0 -170 L430 -210 L450 230 L0 262 L-450 230Z" fill={COR.vermelho2} />
		<path d="M0 -180 C-120 -250 -300 -240 -410 -214 L-426 206 C-300 180 -120 176 0 236Z" fill={COR.creme} />
		<path d="M0 -180 C120 -250 300 -240 410 -214 L426 206 C300 180 120 176 0 236Z" fill="#f7e2ba" />
		<path d="M0 -180 C-30 -200 -60 -212 -90 -220 L-84 196 C-50 204 -20 220 0 236Z" fill={COR.papel2} opacity={0.6} />
		<path d="M0 -180 C30 -200 60 -212 90 -220 L84 196 C50 204 20 220 0 236Z" fill={COR.papel2} opacity={0.5} />
		{esq ?? Array.from({length: 8}, (_, i) => <path key={i} d={`M-360 ${-150 + i * 40} q120 -16 ${200 + rnd(i) * 40} 6`} stroke="#b08d5e" strokeWidth={9} strokeLinecap="round" fill="none" />)}
		{children}
	</g>
);
export const Vela: React.FC<Pos & {t: number}> = ({x = 0, y = 0, s = 1, t}) => {
	const f = Math.sin(t * 11) * 4 + Math.sin(t * 17) * 3;
	return (
		<g transform={g(x, y, s)}>
			<circle cy={-250} r={150 + f * 3} fill="#ffc861" opacity={0.16} />
			<circle cy={-250} r={80 + f * 2} fill="#ffc861" opacity={0.24} />
			<path d={`M0 -318 C${26 + f} -270 28 -226 0 -222 C-28 -226 ${-22 + f} -270 0 -318Z`} fill="#ff9d3a" />
			<path d={`M0 -284 C${12 + f * 0.5} -260 14 -232 0 -228 C-14 -232 -10 -260 0 -284Z`} fill="#fff1b8" />
			<rect x={-28} y={-214} width={56} height={170} fill="#fff3d6" />
			<rect x={6} y={-214} width={22} height={170} fill="#e6cd9c" />
			<path d="M-28 -214 h56 v22 q-8 30 -16 4 q-10 44 -20 0 q-10 20 -20 -6Z" fill="#fff" />
			<path d="M-80 -48 H80 L62 -8 H-62Z" fill={COR.ouro2} /><path d="M10 -48 H80 L62 -8 H10Z" fill={escuro(COR.ouro2, 0.25)} />
			<path d="M-92 -52 H92 v12 H-92Z" fill={COR.ouro} />
		</g>
	);
};
export const Presente: React.FC<Pos & {cor?: string; fita?: string; w?: number; h?: number; rot?: number}> = ({x = 0, y = 0, s = 1, cor = COR.azul, fita = COR.ouro, w = 200, h = 170, rot = 0}) => (
	<g transform={`${g(x, y, s)} rotate(${rot})`}>
		<rect x={-w / 2} y={-h} width={w} height={h} rx={6} fill={cor} />
		<rect x={w * 0.14} y={-h} width={w * 0.36} height={h} fill={escuro(cor, 0.24)} />
		<rect x={-w * 0.12} y={-h} width={w * 0.24} height={h} fill={fita} />
		<rect x={-w / 2 - 12} y={-h - 26} width={w + 24} height={46} rx={6} fill={claro(cor, 0.12)} />
		<rect x={-w * 0.12} y={-h - 26} width={w * 0.24} height={46} fill={claro(fita, 0.3)} />
		<path d={`M0 ${-h - 26} C-30 ${-h - 100} -100 ${-h - 90} -78 ${-h - 40} C-64 ${-h - 22} -20 ${-h - 26} 0 ${-h - 26}Z`} fill={fita} />
		<path d={`M0 ${-h - 26} C30 ${-h - 100} 100 ${-h - 90} 78 ${-h - 40} C64 ${-h - 22} 20 ${-h - 26} 0 ${-h - 26}Z`} fill={escuro(fita, 0.2)} />
		<circle cy={-h - 30} r={17} fill={claro(fita, 0.3)} />
	</g>
);
export const ArvoreNatal: React.FC<Pos & {t: number}> = ({x = 0, y = 0, s = 1, t}) => (
	<g transform={g(x, y, s)}>
		<path d="M-60 0 L-46 -90 H46 L60 0Z" fill={COR.madeira} />
		{[0, 1, 2, 3].map((i) => {
			const w = 250 - i * 50;
			const b = -70 - i * 140;
			return (
				<g key={i}>
					<path d={`M0 ${b - 230} C${w * 0.3} ${b - 110} ${w * 0.7} ${b - 40} ${w} ${b} Q${w * 0.72} ${b + 34} ${w * 0.5} ${b + 8} Q${w * 0.24} ${b + 44} 0 ${b + 12} Q${-w * 0.24} ${b + 44} ${-w * 0.5} ${b + 8} Q${-w * 0.72} ${b + 34} ${-w} ${b} C${-w * 0.7} ${b - 40} ${-w * 0.3} ${b - 110} 0 ${b - 230}Z`} fill={i % 2 ? '#2a8260' : '#227254'} />
					<path d={`M0 ${b - 230} C${w * 0.3} ${b - 110} ${w * 0.7} ${b - 40} ${w} ${b} Q${w * 0.72} ${b + 34} ${w * 0.5} ${b + 8} Q${w * 0.36} ${b + 34} ${w * 0.2} ${b + 24} C${w * 0.4} ${b - 40} ${w * 0.16} ${b - 130} 0 ${b - 230}Z`} fill={COR.tinta} opacity={0.2} />
					<path d={`M${-w * 0.7} ${b - 24} Q0 ${b + 30} ${w * 0.52} ${b - 66}`} stroke={COR.ouro} strokeWidth={9} fill="none" />
				</g>
			);
		})}
		{Array.from({length: 16}, (_, i) => {
			const r = Math.floor(i / 4);
			const w = 210 - r * 46;
			const px = (-0.75 + (i % 4) * 0.5) * w;
			const py = -96 - r * 140 - (i % 2) * 40;
			const c = [COR.vermelho, COR.ouro, '#5fb4ff', '#ff8fb0'][i % 4];
			const a = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.9);
			return <g key={i}><circle cx={px} cy={py} r={34} fill={c} opacity={0.3 * a} /><circle cx={px} cy={py} r={17} fill={c} /><circle cx={px - 5} cy={py - 6} r={5} fill="#fff" opacity={0.8} /></g>;
		})}
		<g transform="translate(0 -724)">
			<circle r={80 + Math.sin(t * 4) * 8} fill={COR.ouro} opacity={0.22} />
			<path d="M0 -56 L15 -18 L56 -16 L24 10 L35 50 L0 27 L-35 50 L-24 10 L-56 -16 L-15 -18Z" fill={COR.ouro} />
			<path d="M0 -56 L15 -18 L56 -16 L24 10 L35 50 L0 27Z" fill={COR.ouro2} />
		</g>
	</g>
);
// Globo terrestre estilizado; giro em graus.
export const Globo: React.FC<Pos & {giro: number; r?: number; mar?: string; terra?: string}> = ({x = 540, y = 820, s = 1, giro, r = 300, mar = '#2f7fc4', terra = '#6cc07a'}) => {
	const id = useUid();
	const manchas: [number, number, number][] = [[0, -90, 1.1], [24, 70, 0.9], [100, -110, 1.5], [116, 60, 1.1], [168, 20, 0.7], [205, -60, 1.3], [250, 110, 0.9], [300, -20, 1], [330, 130, 0.6]];
	return (
		<g transform={g(x, y, s)}>
			<circle r={r + 60} fill="#bfe6ff" opacity={0.12} />
			<circle r={r + 26} fill="#bfe6ff" opacity={0.18} />
			<clipPath id={id}><circle r={r} /></clipPath>
			<circle r={r} fill={mar} />
			<g clipPath={`url(#${id})`}>
				{manchas.map(([lon, yy, m], i) => {
					const a = (((lon + giro) % 360) * Math.PI) / 180;
					const c = Math.cos(a);
					if (c < -0.1) return null;
					return <path key={i} transform={`translate(${Math.sin(a) * r * 0.96} ${yy}) scale(${Math.max(0.05, c) * m * r / 210} ${m * r / 210})`} d="M-70 -40 C-50 -90 30 -86 60 -54 C96 -30 70 6 84 34 C70 84 20 60 0 90 C-30 80 -30 40 -62 30 C-96 10 -92 -20 -70 -40Z" fill={terra} />;
				})}
				<path d={`M${r * 0.35} ${-r} A${r} ${r} 0 0 1 ${r * 0.35} ${r} L${r} ${r} V${-r}Z`} fill={COR.tinta} opacity={0.24} />
				<ellipse cx={-r * 0.4} cy={-r * 0.55} rx={r * 0.3} ry={r * 0.16} fill="#fff" opacity={0.2} transform={`rotate(-32 ${-r * 0.4} ${-r * 0.55})`} />
			</g>
		</g>
	);
};
export const Balao: React.FC<Pos & {w?: number; h?: number; p?: number; bico?: number; cor?: string; children?: React.ReactNode}> = ({x = 0, y = 0, s = 1, w = 360, h = 300, p = 1, bico = -1, cor = COR.creme, children}) =>
	p <= 0.01 ? null : (
		<g transform={g(x, y, s * p)}>
			<path d={`M${bico * w * 0.12} ${h / 2 - 12} L${bico * w * 0.42} ${h / 2 + 84} L${bico * w * 0.34} ${h / 2 - 30}Z`} fill={cor} />
			<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={74} fill={cor} />
			<path d={`M${-w / 2 + 20} ${h / 2 - 40} Q0 ${h / 2 + 6} ${w / 2 - 20} ${h / 2 - 40} Q${w / 2 - 34} ${h / 2} ${w / 2 - 74} ${h / 2} H${-w / 2 + 74} Q${-w / 2 + 34} ${h / 2} ${-w / 2 + 20} ${h / 2 - 40}Z`} fill={escuro(cor, 0.14)} />
			{children}
		</g>
	);
// Lata de tinta e rolo de pintura.
export const Rolo: React.FC<Pos & {cor?: string; rot?: number}> = ({x = 0, y = 0, s = 1, cor = COR.vermelho, rot = 0}) => (
	<g transform={`${g(x, y, s)} rotate(${rot})`}>
		<path d="M0 0 V-120 H130 V-190" stroke="#c9d3e6" strokeWidth={14} fill="none" strokeLinejoin="round" />
		<rect x={-20} y={-20} width={40} height={150} rx={18} fill={COR.ouro2} /><rect x={2} y={-20} width={18} height={150} rx={9} fill={escuro(COR.ouro2, 0.25)} />
		<rect x={-130} y={-250} width={270} height={92} rx={26} fill={cor} />
		<path d="M-126 -190 H136 Q136 -158 114 -158 H-104 Q-126 -158 -126 -190Z" fill={escuro(cor, 0.24)} />
		<rect x={-110} y={-238} width={200} height={14} rx={7} fill={claro(cor, 0.3)} />
	</g>
);
export const LataTinta: React.FC<Pos & {cor?: string}> = ({x = 0, y = 0, s = 1, cor = COR.vermelho}) => (
	<g transform={g(x, y, s)}>
		<path d="M-86 -150 C-80 -270 80 -270 86 -150" stroke="#8b97b4" strokeWidth={8} fill="none" />
		<path d="M-90 -160 H90 V-8 Q0 22 -90 -8Z" fill="#c9d3e6" /><path d="M20 -160 H90 V-8 Q60 4 20 8Z" fill="#93a0be" />
		<ellipse cy={-160} rx={90} ry={24} fill="#e6edf9" /><ellipse cy={-158} rx={76} ry={17} fill={cor} />
		<path d="M-80 -150 C-60 -140 -50 -140 -40 -138 V-86 Q-52 -66 -62 -88 V-60 Q-72 -44 -80 -62Z" fill={cor} />
	</g>
);
export const Pincel: React.FC<Pos & {cor?: string; rot?: number}> = ({x = 0, y = 0, s = 1, cor = COR.vermelho, rot = 0}) => (
	<g transform={`${g(x, y, s)} rotate(${rot})`}>
		<path d="M-9 20 L-6 190 Q0 206 6 190 L9 20Z" fill={COR.ouro2} />
		<rect x={-14} y={-24} width={28} height={50} rx={4} fill="#c9d3e6" />
		<path d="M-15 -22 C-24 -60 -8 -84 2 -104 C10 -80 24 -60 15 -22Z" fill={cor} />
	</g>
);
// Tique ou xis desenhado à mão. p 0 a 1.
export const Tique: React.FC<Pos & {p: number; x2?: boolean; cor?: string}> = ({x = 0, y = 0, s = 1, p, x2, cor}) =>
	p <= 0.01 ? null : (
		<g transform={g(x, y, s * mix(1.5, 1, L(p)))} opacity={L(p * 3)}>
			<circle r={56} fill={cor ?? (x2 ? COR.vermelho : COR.verde)} /><path d="M0 56 A56 56 0 0 0 40 -40 A70 70 0 0 1 0 56Z" fill={COR.tinta} opacity={0.2} />
			<path d={x2 ? 'M-22 -22 L22 22 M22 -22 L-22 22' : 'M-28 2 L-8 24 L28 -20'} stroke="#fff" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" fill="none" />
		</g>
	);
// Carro/caminhão antigo de perfil (anda para a direita). carga: o que vai na carroceria (desenhe em x -330..-20, y -330..-90).
export const Carro: React.FC<Pos & {cor?: string; t: number; carga?: React.ReactNode; corCarga?: string}> = ({x = 0, y = 0, s = 1, cor = '#2c3f78', t, carga, corCarga}) => {
	const pulo = Math.sin(t * 16) * 3;
	return (
		<g transform={g(x, y, s)}>
			<ellipse cx={-20} cy={4} rx={360} ry={20} fill={COR.tinta} opacity={0.35} />
			<g transform={`translate(0 ${pulo})`}>
				{carga !== undefined && <g><rect x={-350} y={-350} width={330} height={270} rx={14} fill={corCarga ?? COR.vermelho} /><rect x={-350} y={-130} width={330} height={50} fill={escuro(corCarga ?? COR.vermelho, 0.28)} /><rect x={-350} y={-350} width={330} height={16} rx={8} fill={claro(corCarga ?? COR.vermelho, 0.25)} />{carga}</g>}
				{carga === undefined && <path d="M-330 -80 C-340 -170 -290 -190 -200 -192 L-180 -300 Q-176 -318 -156 -318 H20 V-80Z" fill={cor} />}
				{carga === undefined && <path d="M-172 -196 L-156 -288 H-90 V-196Z" fill="#cfe6f5" />}
				<path d="M-20 -80 V-318 H70 Q92 -318 98 -300 L122 -196 H250 Q286 -190 288 -150 V-80Z" fill={cor} />
				<path d="M-20 -130 H288 V-80 H-20Z" fill={escuro(cor, 0.3)} />
				<path d="M4 -196 V-292 H66 Q78 -292 82 -280 L100 -196Z" fill="#cfe6f5" /><path d="M30 -196 L56 -292 H66 L40 -196Z" fill="#fff" opacity={0.7} />
				<path d="M122 -196 H250 Q276 -190 284 -170 H128Z" fill={claro(cor, 0.2)} />
				<circle cx={284} cy={-156} r={24} fill="#fff1b8" /><path d="M300 -170 L620 -240 V-20 L300 -140Z" fill="#fff1b8" opacity={0.2} />
				<rect x={-360} y={-86} width={670} height={20} rx={10} fill="#1d1832" />
			</g>
			{[-220, 190].map((wx) => (
				<g key={wx} transform={`translate(${wx} -56)`}>
					<path d="M-84 -8 A84 84 0 0 1 84 -8 L62 -8 A62 62 0 0 0 -62 -8Z" fill={escuro(cor, 0.35)} />
					<circle r={60} fill="#1d1832" /><circle r={36} fill="#e9d6ae" />
					<g transform={`rotate(${t * 420})`}>{[0, 60, 120].map((a) => <rect key={a} x={-34} y={-4} width={68} height={8} fill="#8a6a42" transform={`rotate(${a})`} />)}</g><circle r={11} fill="#1d1832" />
				</g>
			))}
		</g>
	);
};
export const Poste: React.FC<Pos> = ({x = 0, y = 0, s = 1}) => (
	<g transform={g(x, y, s)}>
		<circle cy={-560} r={150} fill="#ffd98a" opacity={0.16} /><circle cy={-560} r={80} fill="#ffd98a" opacity={0.26} />
		<path d="M-10 0 L-7 -500 H7 L10 0Z M-30 0 h60 l-10 -40 h-40Z" fill="#1d1832" />
		<path d="M-34 -600 H34 L24 -506 H-24Z" fill="#fff1b8" /><path d="M-44 -600 H44 L0 -646Z M-28 -506 H28 V-494 H-28Z" fill="#1d1832" />
	</g>
);
// Mão que desenha/escreve, vista de quem está à mesa. (x, y) = ponta da pena/lápis; o braço vem de baixo, à direita.
export const MaoEscreve: React.FC<Pos & {pele?: string; manga?: string; pena?: boolean; cor?: string}> = ({x = 540, y = 900, s = 1, pele = COR.pele, manga = '#4a3d68', pena, cor = COR.tinta}) => (
	<g transform={g(x, y, s)}>
		<path d="M150 170 L620 760" stroke={COR.tinta} strokeWidth={170} opacity={0.18} transform="translate(-22 26)" />
		<path d="M190 190 L700 830" stroke={escuro(manga, 0.3)} strokeWidth={190} /><path d="M176 196 L690 840" stroke={manga} strokeWidth={130} />
		<path d="M150 252 L262 162" stroke="#fff3df" strokeWidth={54} strokeLinecap="round" />
		{pena ? <g><path d="M0 0 L16 -34 L150 -250 L166 -238 L34 -22Z" fill={COR.ouro2} /><path d="M70 -140 C60 -260 170 -400 330 -450 C330 -330 260 -190 110 -110Z" fill="#fff6e6" /><path d="M84 -130 C130 -250 220 -360 330 -450 C330 -330 260 -190 110 -110Z" fill="#d9c7ae" /><path d="M150 -200 l-26 -50 M190 -262 l-20 -56 M200 -210 l64 -6" stroke="#b59f82" strokeWidth={5} /></g> : <g><path d="M0 0 L12 -34 L150 -232 L190 -204 L42 -14Z" fill={COR.ouro} /><path d="M12 -34 L42 -14 L0 0Z" fill="#f2d3a4" /><path d="M0 0 L8 -14 L15 -9Z" fill={cor} /><path d="M27 -24 L168 -220 L190 -204 L42 -14Z" fill={COR.ouro2} /></g>}
		<path d="M44 60 C20 20 40 -20 76 -40 C110 -64 150 -52 178 -20 L250 80 C280 130 230 210 176 204 C120 204 72 140 44 60Z" fill={pele} />
		<path d="M250 80 C280 130 230 210 176 204 C140 204 110 180 84 142 C140 160 210 140 250 80Z" fill={escuro(pele, 0.22)} />
		<path d="M36 -6 C40 -36 70 -56 96 -44 L132 14 C118 40 90 44 76 30Z" fill={claro(pele, 0.12)} /><path d="M52 50 C70 30 110 30 124 48 M66 88 C84 68 126 68 140 86" stroke={escuro(pele, 0.3)} strokeWidth={7} strokeLinecap="round" fill="none" />
	</g>
);
// Cidade antiga à beira-mar: casas de pedra, colunata e templo (serve para Roma e Mediterrâneo).
export const CidadeAntiga: React.FC<{y: number; semente?: number; cor?: string; templo?: boolean}> = ({y, semente = 1, cor = '#f0d5a8', templo = true}) => (
	<g>
		{Array.from({length: 9}, (_, i) => {
			const h = 130 + rnd(i + semente * 9) * 190;
			const w = 150 + rnd(i + semente * 4) * 70;
			const c = i % 3 === 1 ? claro(cor, 0.35) : i % 3 === 2 ? escuro(cor, 0.1) : cor;
			return (
				<g key={i} transform={`translate(${-260 + i * 175} ${y})`}>
					<rect y={-h} width={w} height={h + 700} fill={c} /><rect x={w * 0.62} y={-h} width={w * 0.38} height={h + 700} fill={escuro(c, 0.18)} />
					{i % 4 === 3 ? <path d={`M0 ${-h} A${w / 2} ${w / 2} 0 0 1 ${w} ${-h}Z`} fill="#c9674a" /> : <g><path d={`M-14 ${-h} L${w / 2} ${-h - 54} L${w + 14} ${-h}Z`} fill="#c9674a" /><path d={`M${w / 2} ${-h - 54} L${w + 14} ${-h} H${w * 0.56}Z`} fill="#98422f" /></g>}
					{[0.22, 0.6].map((k) => <path key={k} d={`M${w * k} ${-h + 84} v-34 a15 15 0 0 1 30 0 v34Z`} fill="#5b3350" />)}
				</g>
			);
		})}
		{templo && <g transform={`translate(700 ${y - 60})`}><path d="M-210 -250 L0 -350 L210 -250Z" fill="#fff0d4" /><path d="M0 -350 L210 -250 H40Z" fill="#d9bf95" /><rect x={-216} y={-252} width={432} height={30} fill="#e7cfa6" />{[-180, -108, -36, 36, 108, 180].map((cx) => <g key={cx}><rect x={cx - 18} y={-222} width={36} height={300} fill="#fff0d4" /><rect x={cx + 4} y={-222} width={14} height={300} fill="#d0b388" /></g>)}</g>}
	</g>
);

// Objetos extras da série (bola, morango, peru, praia, fogos...). Coordenadas do quadro 1080x1920.
import React from 'react';
import {COR, rnd} from './base';

type Pos = {x?: number; y?: number; s?: number; rot?: number};
const g = ({x = 0, y = 0, s = 1, rot = 0}: Pos) => `translate(${x} ${y}) rotate(${rot}) scale(${s})`;

export const Txt: React.FC<{x: number; y: number; tam?: number; cor?: string; children: string}> = ({x, y, tam = 70, cor = COR.tinta, children}) => (
	<text x={x} y={y} textAnchor="middle" fontFamily="Anton" fontSize={tam} fill={cor}>{children}</text>
);
// Plaquinha com texto.
export const Placa: React.FC<Pos & {texto: string; cor?: string; tinta?: string; w?: number; p?: number}> = ({texto, cor = COR.creme, tinta = COR.tinta, w, p = 1, ...r}) => {
	const larg = w ?? texto.length * 34 + 80;
	return p <= 0.01 ? null : (
		<g transform={`${g(r)} scale(${p})`}>
			<rect x={-larg / 2} y={-50} width={larg} height={112} rx={22} fill={COR.tinta} opacity={0.3} />
			<rect x={-larg / 2} y={-60} width={larg} height={112} rx={22} fill={cor} />
			<Txt x={0} y={22} tam={66} cor={tinta}>{texto}</Txt>
		</g>
	);
};
export const Bola: React.FC<Pos> = (p) => (
	<g transform={g(p)}>
		<circle r={90} fill="#c98a4a" />
		<path d="M-90 0 Q0 -46 90 0 M-90 0 Q0 46 90 0 M0 -90 Q-46 0 0 90 M0 -90 Q46 0 0 90" stroke="#6b3f22" strokeWidth={6} fill="none" />
		<circle cx={-30} cy={-34} r={20} fill="#fff" opacity={0.25} />
	</g>
);
export const Pe: React.FC<Pos & {pele?: string}> = ({pele = '#b0764e', ...p}) => (
	<g transform={g(p)}>
		<path d="M-60 -420 H60 L70 -110 Q190 -90 200 -30 Q200 10 150 12 H-60 Q-100 0 -90 -60 Z" fill={pele} />
		{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={188 - i * 34} cy={-12 + i * 2} r={24 - i * 2} fill={pele} />)}
		<path d="M-60 -420 H-20 L-10 -60 L-90 -60Z" fill="#000" opacity={0.12} />
	</g>
);
export const Chuteira: React.FC<Pos> = (p) => (
	<g transform={g(p)}>
		<path d="M-130 -110 C-90 -130 -40 -90 0 -80 C80 -76 160 -50 168 -6 V20 H-140 C-160 -20 -150 -90 -130 -110Z" fill="#4a2c22" />
		<path d="M-40 -84 l20 40 M-6 -80 l18 40 M28 -74 l16 36" stroke={COR.creme} strokeWidth={9} />
		<path d="M-140 20 H168 V40 H-140Z" fill="#2a1712" />
		{[-110, -50, 30, 100].map((x) => <rect key={x} x={x} y={38} width={30} height={26} fill="#2a1712" />)}
	</g>
);
export const Navio: React.FC<Pos> = (p) => (
	<g transform={g(p)}>
		<path d="M-250 -60 H250 L190 70 H-200Z" fill="#2c3f78" />
		<path d="M-240 -60 H240 L232 -36 H-232Z" fill={COR.vermelho} />
		<rect x={-140} y={-140} width={250} height={80} fill={COR.creme} />
		{[-100, -30, 40].map((x) => <circle key={x} cx={x} cy={-100} r={16} fill="#2c3f78" />)}
		<rect x={-70} y={-240} width={60} height={100} fill={COR.vermelho2} /><rect x={20} y={-220} width={50} height={80} fill={COR.vermelho2} />
		<circle cx={-20} cy={-290} r={34} fill="#fff" opacity={0.6} /><circle cx={30} cy={-330} r={46} fill="#fff" opacity={0.45} />
	</g>
);
export const Mar: React.FC<{y: number; t: number; cor?: string; espuma?: string}> = ({y, t, cor = '#1f5f9e', espuma = '#bfe6ff'}) => (
	<g>
		{[0, 1, 2].map((i) => {
			const yy = y + i * 90;
			const dx = ((t * (50 + i * 30)) % 260) - 260;
			const onda = `M${-500 + dx} ${yy} ${Array.from({length: 9}, () => 'q65 -34 130 0 t130 0').join(' ')}`;
			return <g key={i}><path d={`${onda} V2500 H${-500 + dx}Z`} fill={cor} /><path d={onda} stroke={espuma} strokeWidth={8} fill="none" opacity={0.6 - i * 0.15} /><rect x={-500} y={yy + 40} width={2100} height={900} fill="#000" opacity={0.08} /></g>;
		})}
	</g>
);
export const Morango: React.FC<Pos & {sementes?: boolean; destaque?: number; corte?: boolean}> = ({sementes = true, destaque = 0, ...p}) => (
	<g transform={g(p)}>
		<path d="M0 210 C-110 160 -220 30 -200 -80 C-184 -170 -80 -180 0 -140 C80 -180 184 -170 200 -80 C220 30 110 160 0 210Z" fill="#e0303a" />
		<path d="M0 210 C110 160 220 30 200 -80 C190 -130 150 -150 110 -150 C170 -40 100 120 0 210Z" fill="#000" opacity={0.14} />
		<ellipse cx={-110} cy={-80} rx={40} ry={24} fill="#fff" opacity={0.25} transform="rotate(-30 -110 -80)" />
		{sementes && Array.from({length: 26}, (_, i) => {
			const lin = Math.floor(i / 6);
			const col = i % 6;
			const larg = 160 - lin * 26;
			const x = -larg + (col * larg * 2) / 5 + (lin % 2) * 14;
			const y = -90 + lin * 58;
			return <ellipse key={i} cx={x} cy={y} rx={8 + destaque * 5} ry={12 + destaque * 7} fill="#ffd45a" stroke="#8a5a16" strokeWidth={2 + destaque * 2} />;
		})}
		<g fill="#2f8f4a">
			{[-70, -35, 0, 35, 70].map((a) => <path key={a} d="M0 -135 C-20 -170 -14 -215 0 -240 C14 -215 20 -170 0 -135Z" transform={`rotate(${a} 0 -140)`} />)}
			<rect x={-9} y={-240} width={18} height={70} rx={8} />
		</g>
	</g>
);
export const Flor: React.FC<Pos & {abre?: number; miolo?: number}> = ({abre = 1, miolo = 60, ...p}) => (
	<g transform={g(p)}>
		<path d="M0 0 C-20 120 20 260 0 420" stroke="#2f8f4a" strokeWidth={26} fill="none" />
		<path d="M0 240 C-80 180 -150 200 -170 230 C-110 280 -50 270 0 240Z" fill="#2f8f4a" />
		{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-110 * abre} rx={70} ry={100 * abre} fill="#fff" transform={`rotate(${a})`} />)}
		<circle r={miolo} fill="#ffcf3a" />
		{Array.from({length: 14}, (_, i) => <circle key={i} cx={Math.cos(i * 2.4) * miolo * 0.75 * rnd(i + 2)} cy={Math.sin(i * 2.4) * miolo * 0.75 * rnd(i + 2)} r={7} fill="#c98a1a" />)}
	</g>
);
export const Peru: React.FC<Pos & {frango?: boolean}> = ({frango, ...p}) => (
	<g transform={g(p)}>
		<ellipse cx={0} cy={66} rx={300} ry={56} fill="#e6edf9" />
		<ellipse cx={0} cy={56} rx={250} ry={40} fill="#c9d3e6" />
		<path d="M-190 40 C-210 -100 -80 -160 20 -150 C150 -140 220 -60 190 40Z" fill={frango ? '#d99a45' : '#a85a26'} />
		{[-1, 1].map((l) => (
			<g key={l} transform={`scale(${l} 1)`}>
				<path d="M90 20 C130 -60 210 -80 230 -50 C230 -10 170 30 120 40Z" fill={frango ? '#c98332' : '#8f441c'} />
				<path d="M212 -60 L262 -108" stroke="#fff3df" strokeWidth={22} strokeLinecap="round" />
				<circle cx={268} cy={-114} r={18} fill="#fff3df" />
			</g>
		))}
		<path d="M-120 -90 C-60 -130 40 -130 100 -100" stroke="#f2b36a" strokeWidth={20} strokeLinecap="round" fill="none" opacity={0.7} />
	</g>
);
export const Sofa: React.FC<Pos & {cor?: string}> = ({cor = '#3f5aa0', ...p}) => (
	<g transform={g(p)}>
		<rect x={-400} y={-300} width={800} height={260} rx={70} fill={cor} />
		<rect x={-450} y={-170} width={140} height={210} rx={60} fill={cor} /><rect x={310} y={-170} width={140} height={210} rx={60} fill={cor} />
		<rect x={-330} y={-110} width={660} height={130} rx={36} fill="#5a7ad0" />
		<rect x={-360} y={40} width={30} height={40} fill={COR.madeira2} /><rect x={330} y={40} width={30} height={40} fill={COR.madeira2} />
	</g>
);
export const Zzz: React.FC<Pos & {t: number}> = ({t, ...p}) => (
	<g transform={g(p)}>
		{[0, 1, 2].map((i) => {
			const k = (t * 0.6 + i / 3) % 1;
			return <g key={i} opacity={1 - k} transform={`translate(${k * 120 + i * 10} ${-k * 260})`}><Txt x={0} y={0} tam={60 + k * 80} cor={COR.creme}>Z</Txt></g>;
		})}
	</g>
);
export const Prato: React.FC<Pos & {children?: React.ReactNode}> = ({children, ...p}) => (
	<g transform={g(p)}>
		<ellipse rx={190} ry={70} fill="#f4f7ff" /><ellipse rx={140} ry={48} fill="#dbe3f3" />
		{children}
	</g>
);
export const Taca: React.FC<Pos> = (p) => (
	<g transform={g(p)}>
		<path d="M-70 -260 H70 C70 -150 36 -110 8 -104 V-20 H60 V0 H-60 V-20 H-8 V-104 C-36 -110 -70 -150 -70 -260Z" fill="#e6edf9" opacity={0.85} />
		<path d="M-58 -200 H58 C50 -146 28 -122 0 -120 C-28 -122 -50 -146 -58 -200Z" fill="#9e1d2b" />
	</g>
);
export const Fogos: React.FC<{t: number; n?: number}> = ({t, n = 5}) => (
	<g>
		{Array.from({length: n}, (_, i) => {
			const k = (t * 0.7 + rnd(i + 1)) % 1;
			const x = 130 + rnd(i + 5) * 820;
			const y = 330 + rnd(i + 9) * 420;
			const cor = [COR.ouro, '#ff8fb0', '#5fe0c0', '#fff'][i % 4];
			return <g key={i} opacity={1 - k}>{Array.from({length: 14}, (_, j) => { const a = (j / 14) * 6.283; const r = 30 + k * 190; return <circle key={j} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r + k * k * 70} r={10 * (1 - k * 0.6)} fill={cor} />; })}</g>;
		})}
	</g>
);
export const Flores: React.FC<Pos & {cor?: string}> = ({cor = '#fff', ...p}) => (
	<g transform={g(p)}>
		{[[-40, -30], [20, -60], [50, -10], [-5, 5]].map(([x, y], i) => <g key={i}><path d={`M${x} ${y} L0 110`} stroke="#2f8f4a" strokeWidth={9} />{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={x} cy={y - 18} rx={12} ry={20} fill={cor} transform={`rotate(${a} ${x} ${y})`} />)}<circle cx={x} cy={y} r={10} fill={COR.ouro} /></g>)}
	</g>
);

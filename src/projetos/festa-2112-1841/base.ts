// Enquadramento do vídeo base em cada quadro global: a peça base e o recorte do DJ usam o mesmo, para casarem.
import {random} from 'remotion';
import dados from './cortes.json';

export const PASTA = 'projetos/festa-2112-1841';
export const qb = (b: number) => Math.round((b * 60 * 30) / 135);
export const beat = (g: number) => (g * 135) / 1800;
export const lim = (v: number) => Math.min(1, Math.max(0, v));
export const sai = (t: number) => 1 - (1 - lim(t)) ** 3;
export const decai = (f: number, d: number) => (f < 0 || f >= d ? 0 : (1 - f / d) ** 2);

type Corte = {i: number; batida: number; q0: number; q1: number; foco: number[]};
export const CORTES = dados.cortes as Corte[];
export const corteEm = (g: number) => CORTES.find((c) => g >= c.q0 && g < c.q1) ?? CORTES[CORTES.length - 1];

// transições na batida (nas outras emendas o corte é seco)
type Tr = 'zoom' | 'esq' | 'dir' | 'cima' | 'baixo' | 'flash';
export const TRANS: Record<number, Tr> = {40: 'zoom', 44: 'esq', 48: 'flash', 52: 'zoom', 56: 'dir', 60: 'cima', 64: 'flash', 68: 'esq', 72: 'zoom', 76: 'flash', 80: 'baixo', 88: 'zoom', 92: 'dir', 96: 'flash', 106: 'zoom', 110: 'esq', 114: 'dir', 120: 'flash', 124: 'cima', 128: 'zoom'};
export const DROPS = [32, 104];
const pulsa = (b: number) => (b >= 32 && b < 96) || (b >= 104 && b < 128);

export const enquadrar = (g: number, W: number, H: number) => {
	const b = beat(g);
	const c = corteEm(g);
	const p = (g - c.q0) / Math.max(1, c.q1 - c.q0);
	let s = 1.04;
	let x = 0;
	let y = 0;
	let rot = 0;
	let blur = 0;
	if (b < 24) s = 1.03 + 0.11 * p; // abertura: empurrão lento de câmera
	else if (b < 32) {
		s = 1.04 + 0.16 * lim((b - 24) / 8) + 0.05 * decai(g - c.q0, 5);
		const t = lim((b - 28) / 4) * W * 0.008;
		x = (random(`bx${g}`) - 0.5) * t;
		y = (random(`by${g}`) - 0.5) * t;
	} else if (b >= 96 && b < 104) s = 1.02 + 0.14 * p;
	else s = 1.05 + 0.03 * p;
	if (pulsa(b)) {
		const k = Math.floor(b + 0.02);
		const f = g - qb(k);
		const forte = b >= 104 || b < 64 ? 1 : 0.65;
		s += 0.075 * forte * decai(f, 7);
		if (b >= 64 && b < 96) rot = (k % 2 ? 1 : -1) * 1.3 * decai(f, 10); // galera: balanço de um lado para o outro
		const t = decai(f, 5) * W * 0.012 * (k % 4 === 0 ? forte : 0.3);
		x += (random(`x${g}`) - 0.5) * t;
		y += (random(`y${g}`) - 0.5) * t;
	}
	for (const d of DROPS) {
		const f = g - qb(d);
		s += 0.3 * decai(f, 10);
	}
	// entrada (depois do corte) e saída (antes) das transições
	for (const [bt, tipo] of Object.entries(TRANS)) {
		const f = g - qb(Number(bt));
		if (f < -3 || f >= 4) continue;
		const u = f < 0 ? (f + 4) / 4 : 1 - f / 4;
		const k = u * u;
		if (tipo === 'zoom') {
			s += 0.45 * k;
			blur = 14 * k;
		} else if (tipo !== 'flash') {
			const d = (f < 0 ? -1 : 1) * k;
			if (tipo === 'esq') x += d * W * 0.45;
			if (tipo === 'dir') x -= d * W * 0.45;
			if (tipo === 'cima') y += d * H * 0.25;
			if (tipo === 'baixo') y -= d * H * 0.25;
			s += 0.55 * k;
			blur = 16 * k;
		}
	}
	const origem = `${c.foco[0] * 100}% ${c.foco[1] * 100}%`;
	return {transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(4)})`, origem, blur: (blur * W) / 1080};
};

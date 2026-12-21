// Enquadramento do vídeo base em cada quadro global: a peça base e o recorte do DJ usam o mesmo, para casarem.
import {random} from 'remotion';

export const PASTA = 'projetos/festa-2112-1841';
export const qb = (b: number) => Math.round((b * 60 * 30) / 135);
export const beat = (g: number) => (g * 135) / 1800;
export const lim = (v: number) => Math.min(1, Math.max(0, v));
export const sai = (t: number) => 1 - (1 - lim(t)) ** 3;
export const decai = (f: number, d: number) => (f < 0 || f >= d ? 0 : (1 - f / d) ** 2);

type Corte = {i: number; batida: number; q0: number; q1: number; foco: number[]};
export const CORTES = dados.cortes as Corte[];
export const corteEm = (g: number) => CORTES.find((c) => g >= c.q0 && g < c.q1) ?? CORTES[CORTES.length - 1];

// Os movimentos entre planos (transições, zoom de cada cena) estão no video.mp4 (montar.py). Aqui só o que é contínuo e o
// pulso na batida, sem salto de enquadramento em nenhuma emenda.
export const DROPS = [32, 104];
const pulsa = (b: number) => (b >= 32 && b < 96) || (b >= 104 && b < 128);

export const enquadrar = (g: number, W: number) => {
	const b = beat(g);
	let s = 1.04;
	let x = 0;
	let y = 0;
	let rot = 0;
	if (b < 24) s = 1.04 + 0.025 * Math.sin((b / 24) * Math.PI);
	else if (b < 32) s = 1.04 + 0.1 * lim((b - 24) / 8);
	if (pulsa(b)) {
		const k = Math.floor(b + 0.02);
		const f = g - qb(k);
		const forte = b >= 104 || b < 64 ? 1 : 0.6;
		s += 0.05 * forte * decai(f, 7);
		if (b >= 64 && b < 96) rot = (k % 2 ? 1 : -1) * 0.8 * decai(f, 10);
		const t = decai(f, 5) * W * 0.008 * (k % 4 === 0 ? forte : 0.25);
		x += (random(`x${g}`) - 0.5) * t;
		y += (random(`y${g}`) - 0.5) * t;
	}
	for (const d of DROPS) s += 0.22 * decai(g - qb(d), 10);
	return {transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(4)})`};
};

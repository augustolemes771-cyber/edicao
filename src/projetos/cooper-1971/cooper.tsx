// cooper-1971 · orquestra: âncoras T na narração, câmera de todos os capítulos, textos neon e sons.
// Gancho no céu + 5 capítulos (aeroporto/cabine, Seattle, salto, floresta/rio, arquivo). A foto do arquivo leva a câmera de
// volta ao céu, no mesmo quadro do começo (o vídeo reinicia sozinho).
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {Busca} from '../../motor/palavras';
import type {Cena, Som} from '../../motor/plano';
import {anton, poppins} from '../../motor/tema';
import type {CenaPeca} from '../../pecas/peca';
import {AMARELO, D, L, V3, chave, eio, eo} from '../seca-1877/base';
import {Aeroporto, COOPER, Cabine, Pista, XA, XC, XP} from './aero';
import {AMBAR, AZUL, Diretor, ROXO, RUBRO, Trecho, VERDE, clarao} from './base';
import {Ceu, salto} from './ceu';
import {Arquivo, Floresta, MENINO, XE, XF} from './rio';

const FOG_C = '#0a1024', FOG_T = '#0b1226', FOG_K = '#120c14', FOG_F = '#0c1830', FOG_D = '#4a2f58', FOG_E = '#0b0e1a';
const x = (v: V3, o: number): V3 => [v[0] + o, v[1], v[2]];
const PULO1 = 0.62;
const Q0: V3 = [4.4, -4.5, 20.6], A0: V3 = [0, -1.7, 13]; // quadro de abertura e de encerramento

const trechos = (T: D): Trecho[] => {
	const h = (u: number, d: V3): V3 => { const p = salto(u); return [p[0] + d[0], p[1] + d[1], p[2] + d[2]]; };
	const P2 = T.pula - 0.05;
	return [
		// 0 · gancho: ele salta da escada, a câmera mergulha atrás dele até o brilho verde no rio
		{de: 0, fog: FOG_C, dens: [[0, 0.004]], treme: 0.012, ks: [
			{t: 0, p: Q0, a: A0, f: 54},
			{t: 0.7, p: [4.6, -4.7, 21], a: [0, -2.2, 13.4], f: 54},
			{t: 1.5, p: h(0.88, [4.6, 1.2, 9]), a: h(0.88, [0, 1.5, -1]), f: 56},
			{t: 3.1, p: h(2.48, [2.6, 5, 7]), a: h(2.48, [0, 0, 0]), f: 54},
			{t: 4.8, p: h(4.18, [0.6, 9, 4.5]), a: h(4.18, [0, -3, 0]), f: 54},
			{t: 6.1, p: h(5.48, [0, 13, 3.2]), a: h(5.48, [0, -12, 0]), f: 52},
			{t: T.nov, p: [2, -165, 21.5], a: [2, -262, 18], f: 44},
		]},
		// 1 · Portland: o homem de terno atravessa o pátio e sobe a escada
		{de: T.nov, fog: FOG_T, dens: [[T.nov, 0.006]], ks: [
			{t: T.nov, p: x([2, 17, 34], XA), a: x([-2, 12, -40], XA), f: 58},
			{t: T.nov + 1.1, p: x([2.2, 3.6, 17], XA), a: x([-2, 5.2, -8], XA), f: 56},
			{t: T.compra, p: x([-0.4, 2, 9.4], XA), a: x([-2.6, 3, -4], XA), f: 54},
			{t: T.diz, p: x([-4.6, 2, 4.6], XA), a: x([-2.6, 2.6, -5.4], XA), f: 54},
			{t: T.voo, p: x([-4.1, 3.6, -1.6], XA), a: x([-0.6, 3.6, -7.2], XA), f: 48},
		]},
		// a bordo: o corredor, o bilhete, a maleta
		{de: T.voo, fog: FOG_K, dens: [[T.voo, 0.012]], bloom: 0.45, amp: 0.4, ks: [
			{t: T.voo, p: x([0, 1.62, 0.4], XC), a: x([0, 1.45, -8], XC), f: 62},
			{t: T.bilhete - 0.75, p: x([0.1, 1.62, -6.6], XC), a: x([-0.35, 1.15, -12], XC), f: 58},
			{t: T.bilhete + 0.35, p: x([-0.72, 1.42, -9.75], XC), a: x([-0.66, 1.05, -12], XC), f: 56},
			{t: T.bomba, p: x([-0.9, 1.5, -10.15], XC), a: x([COOPER[0] + 0.08, 0.92, -11.8], XC), f: 54},
			{t: T.bomba + 0.8, p: x([-1.0, 1.55, -10.62], XC), a: x([COOPER[0], 0.74, -11.72], XC), f: 52},
			{t: T.exige, p: x([COOPER[0], 1.22, -11.2], XC), a: x([COOPER[0], 0.7, -11.68], XC), f: 46},
		]},
		// 2 · Seattle: o resgate empilha, sobe a bordo e os passageiros descem
		{de: T.exige, fog: FOG_T, dens: [[T.exige, 0.006]], ks: [
			{t: T.exige, p: x([0, 2.2, 12.6], XA), a: x([0, 1.1, 8.6], XA), f: 60},
			{t: T.exige + 1.2, p: x([2.4, 3.8, 17.6], XA), a: x([0, 2, 8.8], XA), f: 54},
			{t: T.seattle - 0.1, p: x([-1.4, 3.4, 20.4], XA), a: x([0, 2.4, 8], XA), f: 54},
			{t: T.seattle + 0.8, p: x([-5.4, 3.8, 11.5], XA), a: x([-2, 4.2, -8], XA), f: 56},
			{t: T.solta, p: x([-6.6, 2.6, 8], XA), a: x([-2, 3.4, -6], XA), f: 54},
			{t: T.oav, p: x([-7.6, 3, 9], XA), a: x([-2.6, 3.2, -6], XA), f: 54},
		]},
		// 3 · decolagem
		{de: T.oav, fog: FOG_T, dens: [[T.oav, 0.0035]], treme: 0.02, ks: [
			{t: T.oav, p: x([9, 2.2, 50], XP), a: x([0, 4, 0], XP), f: 50},
			{t: T.decola + 0.4, p: x([6, 3, 30], XP), a: x([0, 6, -40], XP), f: 52},
			{t: T.noite - 0.1, p: x([1, 11, -8], XP), a: x([0, 22, -90], XP), f: 50},
		]},
		// o voo na tempestade, a escada e o salto
		{de: T.noite - 0.1, fog: FOG_C, dens: [[T.noite, 0.004]], treme: 0.012, ks: [
			{t: T.noite - 0.1, p: [-11, 7, -52], a: [0, 1.5, -10], f: 52},
			{t: T.chuva, p: [-15, 3.5, -38], a: [0, 1, -8], f: 52},
			{t: T.tres + 0.3, p: [-22, -4.5, -6], a: [0, 0, 3], f: 54},
			{t: T.desce - 0.4, p: [-9, -6.6, 24], a: [0, -1, 11], f: 52},
			{t: T.desce + 0.8, p: [-3.8, -3.8, 20.5], a: [0, -2.1, 12.4], f: 50},
			{t: P2, p: [-3.2, -4, 19.8], a: [0, -2.6, 13.4], f: 50},
			{t: P2 + 0.4, p: h(0.4, [-2.6, 1.8, 4.6]), a: h(0.4, [0, 0.4, 0]), f: 56},
			{t: T.fbi - 0.1, p: h(0.91, [-0.4, 6, 2.6]), a: h(0.91, [0, -2, 0]), f: 58},
		]},
		// 4 · a floresta em 1971 e o rio em 1980, no mesmo lugar
		{de: T.fbi - 0.1, fog: FOG_F, dens: [[T.fbi, 0.008], [T.ate + 0.6, 0.008], [T.menino, 0.0045]], ks: [
			{t: T.fbi - 0.1, p: x([0, 44, 30], XF), a: x([0, 2, -14], XF), f: 58},
			{t: T.fbi + 1.1, p: x([1.5, 12, 15], XF), a: x([0, 7, -20], XF), f: 56},
			{t: T.nada, p: x([0.4, 6.4, 5], XF), a: x([0, 4, -26], XF), f: 54},
			{t: T.ate, p: x([0, 8, -10], XF), a: x([0, 7, -60], XF), f: 54},
			{t: T.oitenta - 0.5, p: x([0, 9, -40], XF), a: x([0.4, 6.5, -110], XF), f: 54},
			{t: T.menino + 0.3, p: x([-0.8, 2.9, -58.6], XF), a: x([MENINO[0], 1.5, -68], XF), f: 50},
			{t: T.mexe + 0.3, p: x([-0.5, 2.3, -61.2], XF), a: x([MENINO[0], 1.15, -66.4], XF), f: 48},
			{t: T.acha, p: x([0.2, 2.1, -62.2], XF), a: x([MENINO[0], 1.1, -66.2], XF), f: 46},
			{t: T.cinco + 1.1, p: x([1.3, 1.9, -62.7], XF), a: x([MENINO[0], 1.15, -66], XF), f: 44},
			{t: T.resgate, p: x([0.9, 1.7, -63.5], XF), a: x([MENINO[0], 1.38, -65.8], XF), f: 44},
			{t: T.ele, p: x([MENINO[0], 1.15, -64.6], XF), a: x([MENINO[0], 0.85, -65.6], XF), f: 34},
		]},
		// 5 · o arquivo do caso
		{de: T.ele, fog: FOG_E, dens: [[T.ele, 0.012]], amp: 0.6, ks: [
			{t: T.ele, p: x([0, 2.7, 9], XE), a: x([0, 3, -9], XE), f: 60},
			{t: T.sobreviveu + 0.5, p: x([-0.6, 2.7, -0.8], XE), a: x([0, 3.5, -9], XE), f: 56},
			{t: T.em2016, p: x([0.6, 2.9, -2], XE), a: x([0, 4.25, -9], XE), f: 56},
			{t: T.parou - 0.1, p: x([0.35, 3.9, -4.4], XE), a: x([0, 1.1, -6.8], XE), f: 52},
			{t: T.nome - 0.1, p: x([-0.3, 4.3, -5], XE), a: x([0, 1.05, -6.75], XE), f: 50},
			{t: T.db, p: x([0.1, 4.35, -5.4], XE), a: x([0, 1.05, -6.72], XE), f: 50},
			{t: T.imprensa + 0.25, p: x([0, 3.9, -5.7], XE), a: x([0, 1.05, -6.6], XE), f: 48},
			{t: T.cta, p: x([0, 2.05, -6.36], XE), a: x([0, 1.4, -6.44], XE), f: 46},
		]},
		// chamada para seguir: volta ao avião e para no quadro do começo (q conta a partir do fim)
		{de: T.cta, fog: FOG_C, dens: [[T.cta, 0.004]], treme: 0.012, q: T.fim, ks: [
			{t: T.cta, p: [11, 7, -52], a: [0, 3.5, -10], f: 52},
			{t: T.cta + 1.3, p: [15, 3, -36], a: [0, 3.5, -8], f: 52},
			{t: T.porque - 0.6, p: [27, -2.5, 6], a: [0, 3.5, 7], f: 54},
			{t: T.fim - 0.7, p: [5.4, -4.9, 21.8], a: [0, -1.5, 12.8], f: 54},
			{t: T.fim, p: Q0, a: A0, f: 54},
		]},
	];
};

// ---------------------------------------------------------------- textos neon
const Neon: React.FC<{s: number; de: number; ate: number; topo: number; tam: number; cor: string; children: React.ReactNode; ls?: number}> = ({s, de, ate, topo, tam, cor, children, ls = 0.01}) => {
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.28), sai = L((ate - s) / 0.16);
	const pisca = s - de < 0.3 ? (Math.floor((s - de) * 30) % 3 === 1 ? 0.45 : 1) : 1;
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top: topo, textAlign: 'center', fontFamily: anton, fontSize: tam, lineHeight: 1.08, letterSpacing: `${ls}em`, color: '#f8fbff', opacity: k * sai * pisca, transform: `scale(${1.18 - 0.18 * k + (s - de) * 0.012})`, textShadow: `0 0 10px ${cor}, 0 0 28px ${cor}, 0 0 70px ${cor}, 0 6px 26px rgba(0,0,0,.8)`}}>
			{children}
		</div>
	);
};
const Sub: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{fontFamily: poppins, fontWeight: 800, fontSize: 46, letterSpacing: '0.16em', marginRight: '-0.16em', marginTop: 8}}>{children}</div>;
const Capitulo: React.FC<{s: number; de: number; n: number; nome: string; cor: string; dura?: number}> = ({s, de, n, nome, cor, dura = 1.75}) => {
	const ate = de + dura;
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.4), sai = L((ate - s) / 0.2);
	return (
		<div style={{position: 'absolute', top: 205, left: 0, right: 0, textAlign: 'center', opacity: k * sai, fontFamily: poppins, textShadow: '0 3px 16px rgba(0,0,0,.8)'}}>
			<div style={{fontWeight: 700, fontSize: 34, letterSpacing: '0.32em', color: '#fff', marginRight: '-0.32em'}}>CAPÍTULO {n}</div>
			<div style={{height: 5, width: 380 * k, margin: '14px auto', borderRadius: 3, background: cor, boxShadow: `0 0 18px ${cor}`}} />
			<div style={{fontWeight: 900, fontSize: 60, letterSpacing: '0.06em', color: cor, textShadow: `0 0 24px ${cor}, 0 3px 16px rgba(0,0,0,.8)`}}>{nome}</div>
		</div>
	);
};
const pt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const Gancho: React.FC<{op: number; bate: number}> = ({op, bate}) => (
	<div style={{opacity: op}}>
		<div style={{position: 'absolute', top: 225, width: '100%', textAlign: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 56, letterSpacing: '0.08em', color: '#fff', textShadow: `0 0 24px ${VERDE}, 0 4px 18px #000`}}>ELE PULOU COM</div>
		<div style={{position: 'absolute', top: 295, width: '100%', textAlign: 'center', fontFamily: anton, fontSize: 196, lineHeight: 1.12, color: '#f4fff8', transform: `scale(${1 + 0.06 * bate})`, textShadow: `0 0 14px ${VERDE}, 0 0 46px ${VERDE}, 0 0 100px #0c8f5a, 0 8px 30px rgba(0,0,0,.75)`}}>US$ 200 MIL</div>
	</div>
);

const Textos: React.FC<{s: number; T: D}> = ({s, T}) => {
	const cta = eo((s - T.cta - 0.05) / 0.4), ctaSai = L((T.porque + 1.15 - s) / 0.3);
	const toque = Math.max(0, Math.sin(L((s - T.handle) / 0.35) * Math.PI));
	return (
		<>
			{s < T.nunca && <Gancho op={L((T.nunca - s) / 0.2)} bate={Math.sin(L((s - T.duz) / 0.5) * Math.PI)} />}
			{s > T.fim - 0.6 && <Gancho op={eo((s - T.fim + 0.6) / 0.4)} bate={0} />}
			<Neon s={s} de={T.nunca} ate={T.final - 0.08} topo={270} tam={170} cor={RUBRO}>NUNCA MAIS<br />FOI VISTO</Neon>
			<Neon s={s} de={T.oque} ate={T.nov - 0.1} topo={270} tam={160} cor={VERDE}>O QUE O RIO<br />DEVOLVEU?</Neon>
			<Capitulo s={s} de={T.nov + 0.1} n={1} nome="O EMBARQUE" cor={AZUL} />
			<Neon s={s} de={T.setenta - 0.1} ate={T.compra - 0.05} topo={415} tam={220} cor={AZUL}>1971</Neon>
			<Neon s={s} de={T.compra} ate={T.diz - 0.05} topo={250} tam={165} cor={AMBAR}>SÓ DE IDA</Neon>
			<Neon s={s} de={T.dan - 0.1} ate={T.voo - 0.08} topo={250} tam={175} cor={AZUL}>DAN COOPER</Neon>
			<Neon s={s} de={T.bilhete - 0.3} ate={T.bomba - 0.55} topo={260} tam={165} cor={AMBAR}>O BILHETE</Neon>
			<Neon s={s} de={T.bomba - 0.05} ate={T.exige - 0.08} topo={240} tam={270} cor={RUBRO}>BOMBA</Neon>
			<Capitulo s={s} de={T.exige + 0.1} n={2} nome="A EXIGÊNCIA" cor={VERDE} />
			<Neon s={s} de={T.exige + 0.35} ate={T.quatro - 0.05} topo={425} tam={190} cor={VERDE}>US$ {pt(chave(s, [[T.exige + 0.35, 0], [T.quatro - 0.4, 200000]]))}</Neon>
			<Neon s={s} de={T.quatro} ate={T.seattle - 0.08} topo={330} tam={140} cor={AMBAR}>4 PARAQUEDAS</Neon>
			<Neon s={s} de={T.recebe - 0.05} ate={T.solta - 0.05} topo={250} tam={160} cor={VERDE}>RECEBE TUDO</Neon>
			<Neon s={s} de={T.solta} ate={T.oav - 0.1} topo={250} tam={165} cor={AZUL}>PASSAGEIROS<Sub>LIVRES</Sub></Neon>
			<Capitulo s={s} de={T.oav + 0.1} n={3} nome="O SALTO" cor={ROXO} />
			<Neon s={s} de={T.tres} ate={T.desce - 0.08} topo={260} tam={215} cor={ROXO}>{pt(chave(s, [[T.tres, 0], [T.tres + 0.75, 3000]]))} M<Sub>DE ALTURA</Sub></Neon>
			<Neon s={s} de={T.desce + 0.1} ate={T.pula - 0.12} topo={260} tam={125} cor={AMBAR}>A ESCADA TRASEIRA</Neon>
			<Neon s={s} de={T.pula - 0.05} ate={T.fbi - 0.1} topo={260} tam={260} cor={RUBRO}>ELE PULA</Neon>
			<Capitulo s={s} de={T.fbi + 0.1} n={4} nome="A BUSCA" cor={AMBAR} />
			<Neon s={s} de={T.nada - 0.05} ate={T.ate - 0.05} topo={270} tam={290} cor={RUBRO}>NADA</Neon>
			<Neon s={s} de={T.ate + 0.35} ate={T.menino - 0.05} topo={270} tam={300} cor={AMBAR}>{Math.round(chave(s, [[T.ate + 0.4, 1971], [T.oitenta + 0.2, 1980]]))}</Neon>
			<Neon s={s} de={T.oito - 0.05} ate={T.acha - 0.05} topo={260} tam={190} cor={AZUL}>8 ANOS</Neon>
			<Neon s={s} de={T.cinco - 0.05} ate={T.notas - 0.05} topo={250} tam={225} cor={VERDE}>US$ {pt(chave(s, [[T.cinco, 0], [T.cinco + 1.1, 5800]]))}</Neon>
			<Neon s={s} de={T.notas} ate={T.ele - 0.1} topo={250} tam={135} cor={VERDE}>ERAM DO RESGATE</Neon>
			<Capitulo s={s} de={T.ele + 0.08} n={5} nome="O MISTÉRIO" cor={RUBRO} dura={1.15} />
			<Neon s={s} de={T.ninguem + 0.02} ate={T.em2016 - 0.05} topo={250} tam={140} cor={VERDE}>NINGUÉM SABE</Neon>
			<Neon s={s} de={T.em2016} ate={T.parou - 0.55} topo={250} tam={300} cor={AZUL}>2016</Neon>
			<Neon s={s} de={T.parou + 0.1} ate={T.nome - 0.4} topo={250} tam={140} cor={RUBRO}>CASO SUSPENSO</Neon>
			<Neon s={s} de={T.db - 0.05} ate={T.cta - 0.1} topo={250} tam={150} cor={RUBRO}>O NOME ERRADO</Neon>
			{s > T.cta - 0.05 && s < T.porque + 1.15 && (
				<div style={{position: 'absolute', inset: 0, opacity: cta * ctaSai}}>
					<div style={{position: 'absolute', top: 270, width: '100%', textAlign: 'center', fontFamily: anton, fontSize: 210, lineHeight: 1, color: '#f8fbff', textShadow: `0 0 14px ${AZUL}, 0 0 46px ${AZUL}, 0 8px 30px rgba(0,0,0,.8)`}}>SEGUE</div>
					<div style={{position: 'absolute', top: 520, left: 60, right: 60, height: 148, borderRadius: 74, background: AMARELO, boxShadow: `0 0 ${36 + 50 * toque}px ${AMARELO}`, transform: `scale(${(0.8 + 0.2 * cta) * (1 + 0.06 * toque)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: poppins, fontWeight: 900, fontSize: 68, letterSpacing: '-0.01em', color: '#10131c'}}>@historiascommotions</div>
					<div style={{position: 'absolute', top: 705, width: '100%', textAlign: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 54, color: '#fff', textShadow: '0 4px 18px #000, 0 0 30px #000'}}>pra ver a próxima história</div>
				</div>
			)}
		</>
	);
};

export const cooper: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const s = cena.de + frame / fps;
	const T = (cena.dados as {T: D}).T;
	const tr = trechos(T);
	let i = 0;
	tr.forEach((t, j) => s >= t.de && (i = j));
	const k = width / 1080;
	const R0: [number, V3][] = [[1.2, [-40, 34, -90]], [3.3, [46, 20, -60]]];
	const R3: [number, V3][] = [[T.noite + 0.05, [34, 44, 60]], [T.chuva + 0.15, [46, 40, 26]], [T.tres + 0.5, [60, 40, -20]], [T.pula + 0.05, [22, 40, -70]]];
	const R6: [number, V3][] = [[T.cta + 0.5, [-60, 44, 60]], [T.cta + 2.4, [-50, 40, -20]]];
	const luz = clarao(s, [...R0, ...R3, ...R6].map((r) => r[0]));
	const luzCabine = clarao(s, [T.voo + 0.35, T.bomba + 0.1]);
	const luzFoto = clarao(s, [T.imprensa + 0.3]);
	const fog = i === 6 && s > T.ate ? mistura(FOG_F, FOG_D, eio((s - T.ate) / (T.menino - T.ate))) : tr[i].fog;
	tr[i].fog = fog;
	const dens = chave(s, tr[i].dens);
	const portal = ([[T.nov, VERDE], [T.voo, AMBAR], [T.exige, RUBRO], [T.oav, AZUL], [T.noite - 0.1, '#5a78c8'], [T.fbi - 0.1, '#33457a'], [T.ele, VERDE], [T.cta, '#5a78c8']] as [number, string][]).map(([t, c]) => ({c, o: s < t ? L(1 - (t - s) / 0.24) : L(1 - (s - t) / 0.36)}));
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#0a1024'}}>
			<ThreeCanvas width={width} height={height} gl={{antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'}} camera={{fov: 52, near: 0.1, far: 900}} style={{position: 'absolute', inset: 0}}>
				{i === 0 && <Ceu s={s} q={s} pulo={PULO1} escada={1} luz={luz} raios={R0} notas rio={eio((s - 3.6) / 2)} T={T} />}
				{i === 1 && <Aeroporto s={s} T={T} seattle={false} />}
				{i === 2 && <Cabine s={s} T={T} luz={luzCabine} />}
				{i === 3 && <Aeroporto s={s} T={T} seattle />}
				{i === 4 && <Pista s={s} T={T} />}
				{i === 5 && <Ceu s={s} q={s} pulo={T.pula - 0.05} escada={eio((s - T.desce + 0.9) / 0.9)} desce={L((s - T.desce) / 1.3)} luz={luz} raios={R3} T={T} />}
				{i === 6 && <Floresta s={s} T={T} fog={fog} dens={dens} />}
				{i === 7 && <Arquivo s={s} T={T} luz={luzFoto} />}
				{i === 8 && <Ceu s={s} q={s - T.fim} pulo={T.fim + PULO1} escada={1} luz={luz} raios={R6} T={T} />}
				<Diretor s={s} trechos={tr} clarao={luz} />
			</ThreeCanvas>
			<div style={{position: 'absolute', width: 1080, height: 1920, transform: `scale(${k})`, transformOrigin: '0 0'}}>
				{portal.map((p, j) => p.o > 0 && <div key={j} style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 46%, #f4f8ff 0%, ${p.c} 50%, ${p.c} 100%)`, opacity: p.o * p.o * 0.94}} />)}
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 46%, transparent 54%, rgba(2,4,12,.6) 100%), linear-gradient(rgba(2,4,12,.42), transparent 30%)'}} />
				<Textos s={s} T={T} />
			</div>
		</div>
	);
};
const mistura = (a: string, b: string, k: number) => '#' + [1, 3, 5].map((p) => Math.round(parseInt(a.slice(p, p + 2), 16) * (1 - k) + parseInt(b.slice(p, p + 2), 16) * k).toString(16).padStart(2, '0')).join('');

// ---------------------------------------------------------------- âncoras e sons
export const cenasCooper = (b: Busca): Cena[] => {
	const T: D = {
		duz: b.at('duzentos'), nunca: b.say('E nunca mais').inicio, final: b.say('E no final').inicio, oque: b.say('o que o rio').inicio,
		nov: b.say('Novembro de').inicio - 0.12, setenta: b.at('setenta'), compra: b.say('compra uma').inicio, diz: b.say('Diz que').inicio, dan: b.at('Dan'),
		voo: b.say('No voo').inicio - 0.12, bilhete: b.at('bilhete'), bomba: b.at('bomba'),
		exige: b.say('Ele exige').inicio - 0.1, quatro: b.at('quatro'), seattle: b.say('Em Seattle').inicio, recebe: b.at('recebe'), solta: b.say('E solta').inicio,
		oav: b.say('O avião decola').inicio - 0.12, decola: b.at('decola'), noite: b.at('Noite'), chuva: b.at('chuva'), tres: b.say('três mil').inicio,
		desce: b.say('Ele desce').inicio, pula: b.at('pula'),
		fbi: b.say('O FBI vasculha').inicio, nada: b.at('Nada'), ate: b.say('Até que').inicio, oitenta: b.at('oitenta'), menino: b.say('um menino').inicio, oito: b.at('oito'),
		mexe: b.at('mexe'), acha: b.say('E acha').inicio, cinco: b.say('cinco mil').inicio, notas: b.say('As notas').inicio, resgate: b.at('resgate'),
		ele: b.say('Ele sobreviveu').inicio - 0.12, sobreviveu: b.at('sobreviveu'), ninguem: b.at('Ninguém'), em2016: b.say('Em dois mil').inicio, parou: b.at('parou'),
		nome: b.say('E nem').inicio, real: b.at('real'), db: b.say('D. B. Cooper').inicio, erro: b.at('erro'), imprensa: b.at('imprensa'),
		cta: b.say('Segue Histórias').inicio - 0.1, handle: b.at('Motions'), porque: b.say('Porque até').inicio, fim: b.say('certeza é esta').fim + 0.35,
	};
	const sons: [number, Som, number][] = [
		[0, 'impacto', 0.6], [PULO1, 'pro_whoosh', 0.7], [1.3, 'trovao', 0.4], [T.nunca, 'boom', 0.55], [T.final, 'vento', 0.5], [T.oque, 'subida', 0.45],
		[T.nov - 0.3, 'pro_whoosh', 0.55], [T.setenta, 'impacto', 0.5], [T.compra, 'pro_swipe', 0.45], [T.dan, 'pro_tick', 0.5],
		[T.voo - 0.25, 'pro_whoosh_curto', 0.5], [T.bilhete - 0.3, 'pro_swipe', 0.45], [T.bomba, 'boom', 0.65], [T.bomba + 0.45, 'coracao', 0.65],
		[T.exige - 0.25, 'pro_whoosh', 0.5], [T.exige + 1.1, 'pro_pouso', 0.65], [T.quatro + 0.1, 'pro_pouso', 0.5], [T.seattle, 'pro_whoosh_curto', 0.4], [T.recebe, 'pro_pop', 0.45], [T.solta, 'pro_swipe', 0.45],
		[T.oav - 0.25, 'pro_whoosh', 0.5], [T.decola - 0.1, 'subida', 0.6], [T.noite + 0.1, 'trovao', 0.55], [T.chuva + 0.2, 'trovao', 0.4], [T.tres, 'pro_tick', 0.4], [T.desce - 0.7, 'rangido', 0.45],
		[T.pula - 0.05, 'pro_whoosh', 0.75], [T.fbi - 0.1, 'vento', 0.55], [T.fbi + 0.7, 'pro_pulso', 0.4], [T.nada, 'apagao', 0.5], [T.ate + 0.4, 'tictac', 0.45], [T.menino, 'pro_whoosh_curto', 0.35],
		[T.mexe, 'pro_swipe', 0.4], [T.acha, 'subida', 0.45], [T.cinco + 1.05, 'impacto', 0.55], [T.notas, 'pro_pop', 0.45],
		[T.ele - 0.25, 'pro_whoosh', 0.5], [T.sobreviveu, 'coracao', 0.55], [T.em2016, 'pro_tick', 0.45], [T.parou, 'carimbo', 0.8], [T.nome, 'pro_swipe', 0.5], [T.db, 'pro_pouso', 0.5], [T.erro, 'pro_tick', 0.45], [T.imprensa, 'pro_swipe', 0.45],
		[T.cta - 0.3, 'pro_whoosh', 0.55], [T.handle, 'pro_pop', 0.6], [T.porque, 'vento', 0.45],
	];
	const ok = sons.map(([em, som, ganho]) => ({em, som, ganho}));
	const base = {tipo: 'peca' as const, nome: 'cooper', modo: 'cheia' as const, dados: {T, mistura: true}, som: null, sai: 'corte' as const};
	const c = T.cta - 0.03;
	return [
		{...base, de: 0, ate: c, sons: ok.filter((v) => v.em < c)} as Cena,
		{...base, de: c, ate: T.fim, esconderLegenda: true, sons: ok.filter((v) => v.em >= c)} as Cena,
	];
};

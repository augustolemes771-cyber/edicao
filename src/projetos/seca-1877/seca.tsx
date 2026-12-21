// seca-1877 · orquestra: âncoras T na narração, câmera de todos os capítulos, textos neon e sons.
// Formato "capítulos cinematográficos": gancho + 5 capítulos, um mundo 3D escuro por capítulo; a câmera entra na luz do
// mundo atual (sol, calor do mar, Pacífico) e sai no próximo. O último quadro é igual ao primeiro (o vídeo reinicia sozinho).
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {Busca} from '../../motor/palavras';
import type {Cena, Som} from '../../motor/plano';
import {anton, poppins} from '../../motor/tema';
import type {CenaPeca} from '../../pecas/peca';
import {AMARELO, CIANO, D, Diretor, Estrelas, Particulas, L, LARANJA, Trecho3D, VERM, chave, eio, eo} from './base';
import {Fortaleza, Sertao, XS} from './mundos-a';
import {GLOBO, Globo, Pacifico, XO} from './mundos-b';

const FOG_A = '#090713', FOG_S = '#2a0d10', FOG_O = '#12060f';
const G = GLOBO;
const trechos = (T: D): Trecho3D[] => {
	const x = (v: [number, number, number], o: number): [number, number, number] => [v[0] + o, v[1], v[2]];
	return [
		// gancho: voo rasante sobre as velas até o calor no mar
		{de: 0, fog: FOG_A, dens: [[0, 0.0075], [T.mil, 0.004]], ks: [
			{t: 0, p: [0, 3.2, -33], a: [0, 1.6, -66], f: 56},
			{t: 1.6, p: [1.6, 4.4, -44], a: [0, 1.4, -84], f: 54},
			{t: 3.2, p: [2.5, 8.5, -66], a: [0, 1.5, -118], f: 52},
			{t: 4.9, p: [0, 9, -118], a: [0, 5, -240], f: 50},
			{t: 6.8, p: [0, 7, -190], a: [0, 6, -330], f: 46},
			{t: T.mil, p: [0, 6, -372], a: [0, 2, -420], f: 40},
		]},
		// 1 · a seca
		{de: T.mil, fog: FOG_S, dens: [[T.mil, 0.011]], bloom: 0.5, ks: [
			{t: T.mil, p: x([0, 24, 14], XS), a: x([0, 4, -40], XS), f: 60},
			{t: T.mil + 1.2, p: x([-1.5, 6.5, 9], XS), a: x([0, 9, -60], XS), f: 54},
			{t: T.chuva1 + 0.1, p: x([-1, 4.6, 5], XS), a: x([0, 21, -62], XS), f: 54},
			{t: T.gado - 0.25, p: x([0.5, 3, -4], XS), a: x([2, 9, -50], XS), f: 52},
			{t: T.cai - 0.1, p: x([1.2, 2.2, -7.6], XS), a: x([3.7, 1.6, -17], XS), f: 50},
			{t: T.cai + 0.6, p: x([1.6, 2.1, -8.4], XS), a: x([3.6, 1.1, -17], XS), f: 50},
			{t: T.sertao + 0.6, p: x([4, 1.5, -26], XS), a: x([1.5, 5.4, -60], XS), f: 50},
			{t: T.rumo, p: x([-1, 1.3, -29], XS), a: x([-0.5, 6.4, -60], XS), f: 50},
			{t: T.rumo + 0.55, p: x([-1.5, 1.5, -31.5], XS), a: x([-0.5, 7, -70], XS), f: 49},
			{t: T.fortaleza, p: x([0, 15, -122], XS), a: x([0, 17, -150], XS), f: 40},
		]},
		// 2 · a cidade → o campo → sobe para o céu → 3 · o mundo → 4 · o culpado (tudo sem corte)
		{de: T.fortaleza, fog: FOG_A, dens: [[T.fortaleza, 0.0075], [T.so - 0.2, 0.0075], [T.so + 0.5, 0.001]], ks: [
			{t: T.fortaleza, p: [0, 38, 118], a: [0, 6, 40], f: 56},
			{t: T.quarenta, p: [1, 19, 82], a: [0, 4, 24], f: 54},
			{t: T.repente, p: [-0.6, 7.5, 56], a: [0, 3.5, 10], f: 54},
			{t: T.falta1, p: [-0.4, 3.6, 30], a: [1.4, 2.4, 6], f: 54},
			{t: T.falta2, p: [0.2, 2.9, 20.5], a: [2.0, 1.7, 13], f: 52},
			{t: T.chegaV, p: [-0.2, 3.6, 14.5], a: [0.4, 3.4, -10], f: 56},
			{t: T.dez, p: [0, 8, 0], a: [0, 8, -26], f: 58},
			{t: T.dez + 0.9, p: [0, 21, -16], a: [0, 3, -62], f: 56},
			{t: T.dia, p: [0, 15, -34], a: [0, 0, -72], f: 54},
			{t: T.so - 0.55, p: [0, 12.5, -46], a: [0, 6, -100], f: 52},
			{t: T.so + 0.15, p: [0, 130, -62], a: [0, 300, -110], f: 60},
			{t: T.so + 0.75, p: [0, G[1] + 1, G[2] + 60], a: G, f: 42},
			{t: T.africa, p: [2, G[1] + 3, G[2] + 57], a: [0, G[1] + 1.5, G[2]], f: 42},
			{t: T.cinquenta + 0.8, p: [3.5, G[1] + 5, G[2] + 52], a: [0, G[1] + 2.5, G[2]], f: 42},
			{t: T.resposta, p: [-2, G[1] + 2, G[2] + 57], a: [0, G[1] + 1.5, G[2]], f: 42},
			{t: T.agua, p: [0, G[1] + 1, G[2] + 52], a: G, f: 42},
			{t: T.mudado, p: [2, G[1] + 3, G[2] + 50], a: [0, G[1] + 1, G[2]], f: 42},
			{t: T.nome, p: [0, G[1] + 2.5, G[2] + 52], a: G, f: 42},
			{t: T.elnino - 0.12, p: [0, G[1], G[2] + 11.6], a: G, f: 46},
		]},
		// 4/5 · o mar do El Niño e o aviso de 2026
		{de: T.elnino - 0.12, fog: FOG_O, dens: [[T.elnino, 0.008]], bloom: 0.5, ks: [
			{t: T.elnino - 0.12, p: x([0, 1.6, 4], XO), a: x([0, 2, -30], XO), f: 64},
			{t: T.elnino + 0.5, p: x([-1.5, 4.2, 11], XO), a: x([0, 5.6, -27], XO), f: 56},
			{t: T.em2026, p: x([1, 5.4, 7.5], XO), a: x([0, 6.5, -30], XO), f: 54},
			{t: T.voltou2, p: x([2, 6, 0], XO), a: x([0, 9, -70], XO), f: 54},
			{t: T.muito + 0.4, p: x([-1.5, 7.5, -3], XO), a: x([0, 12, -70], XO), f: 56},
			{t: T.desta, p: x([-3, 11, 5], XO), a: x([1, 14, -56], XO), f: 62},
			{t: T.chegar, p: x([0, 14, 1], XO), a: x([0, 13, -60], XO), f: 58},
			{t: T.cta - 0.06, p: x([0, 13, -46], XO), a: x([0, 9, -70], XO), f: 48},
		]},
		// chamada para seguir: de volta às velas, no mesmo enquadramento do começo
		{de: T.cta - 0.06, fog: FOG_A, dens: [[T.cta, 0.0075]], ks: [
			{t: T.cta - 0.06, p: [0, 11, -76], a: [0, 2, -104], f: 58},
			{t: T.cta + 1.6, p: [1.5, 7.5, -50], a: [0, 2, -88], f: 56},
			{t: T.fim - 1.2, p: [0.6, 4, -36], a: [0, 1.8, -70], f: 56},
			{t: T.fim, p: [0, 3.2, -33], a: [0, 1.6, -66], f: 56},
		]},
	];
};

// ---------------------------------------------------------------- textos neon
const Neon: React.FC<{s: number; de: number; ate: number; topo: number; tam: number; cor: string; children: React.ReactNode; ls?: number; fonte?: string; peso?: number; lh?: number}> = ({s, de, ate, topo, tam, cor, children, ls = 0.01, fonte = anton, peso = 400, lh = 1.05}) => {
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.28), sai = L((ate - s) / 0.16);
	const pisca = s - de < 0.3 ? (Math.floor((s - de) * 30) % 3 === 1 ? 0.45 : 1) : 1; // lâmpada neon pegando
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top: topo, textAlign: 'center', fontFamily: fonte, fontWeight: peso, fontSize: tam, lineHeight: lh, letterSpacing: `${ls}em`, color: '#fff8ef', opacity: k * sai * pisca, transform: `scale(${1.18 - 0.18 * k + (s - de) * 0.012})`, textShadow: `0 0 10px ${cor}, 0 0 28px ${cor}, 0 0 70px ${cor}, 0 6px 26px rgba(0,0,0,.75)`}}>
			{children}
		</div>
	);
};
const Capitulo: React.FC<{s: number; de: number; n: number; nome: string; cor: string}> = ({s, de, n, nome, cor}) => {
	const ate = de + 1.75;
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
const mil = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const Textos: React.FC<{s: number; T: D}> = ({s, T}) => {
	const cta = eo((s - T.cta - 0.05) / 0.4), ctaSai = L((T.fim - 0.05 - s) / 0.35);
	const toque = Math.max(0, Math.sin(L((s - T.handle) / 0.35) * Math.PI));
	return (
		<>
			{s < T.gatilho && (
				<div style={{opacity: L((T.gatilho - s) / 0.2)}}>
					<div style={{position: 'absolute', top: 235, width: '100%', textAlign: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 58, letterSpacing: '0.08em', color: '#fff', textShadow: '0 0 24px rgba(255,138,42,.8), 0 4px 18px #000'}}>EM UM ÚNICO DIA</div>
					<div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', fontFamily: anton, fontSize: 330, lineHeight: 1.1, color: '#fff8ef', transform: `scale(${1 + 0.05 * eo((s - T.pessoas) / 0.3)})`, textShadow: `0 0 14px ${LARANJA}, 0 0 46px ${LARANJA}, 0 0 100px ${VERM}, 0 8px 30px rgba(0,0,0,.7)`}}>{mil(chave(s, [[0, 120], [T.pessoas, 1004]]))}</div>
				</div>
			)}
			<Neon s={s} de={T.voltou1 - 0.12} ate={T.mil - 0.05} topo={360} tam={190} cor={VERM}>ELE VOLTOU</Neon>
			<Capitulo s={s} de={T.mil + 0.12} n={1} nome="A SECA" cor={LARANJA} />
			<Neon s={s} de={T.mil + 0.3} ate={T.chuva1 - 0.05} topo={430} tam={300} cor={LARANJA}>1877</Neon>
			<Capitulo s={s} de={T.fortaleza + 0.12} n={2} nome="A CIDADE" cor={AMARELO} />
			{s > T.quarenta - 0.15 && s < T.falta1 && (
				<Neon s={s} de={T.quarenta - 0.15} ate={T.falta1 - 0.02} topo={430} tam={s > T.repente ? 235 : 210} cor={s > T.repente ? VERM : LARANJA}>
					{s > T.cem ? '+100.000' : mil(chave(s, [[T.quarenta - 0.15, 30000], [T.quarenta + 0.4, 40000], [T.repente + 0.1, 40000], [T.cem, 100000]]))}
					<div style={{fontFamily: poppins, fontWeight: 800, fontSize: 46, letterSpacing: '0.2em'}}>PESSOAS</div>
				</Neon>
			)}
			<Neon s={s} de={T.falta1} ate={T.falta2 - 0.05} topo={360} tam={150} cor={LARANJA}>SEM COMIDA</Neon>
			<Neon s={s} de={T.falta2} ate={T.chegaV - 0.05} topo={360} tam={150} cor={CIANO}>SEM ÁGUA</Neon>
			<Neon s={s} de={T.variola - 0.25} ate={T.dez - 0.05} topo={345} tam={210} cor={VERM}>VARÍOLA</Neon>
			<Neon s={s} de={T.dez + 0.1} ate={T.dia - 0.12} topo={330} tam={130} cor={LARANJA} ls={0.04}>10 DEZ 1878</Neon>
			<Neon s={s} de={T.dia} ate={T.so - 0.25} topo={290} tam={170} cor={LARANJA}>O DIA DOS<br />MIL MORTOS</Neon>
			<Capitulo s={s} de={T.so + 0.45} n={3} nome="O MUNDO" cor={VERM} />
			<Neon s={s} de={T.cinquenta - 0.3} ate={T.ninguem - 0.05} topo={225} tam={158} cor={VERM}>
				+{Math.round(chave(s, [[T.cinquenta - 0.3, 1], [T.cinquenta + 0.55, 50]]))} MILHÕES
				<div style={{fontFamily: poppins, fontWeight: 800, fontSize: 44, letterSpacing: '0.2em'}}>DE MORTOS (ESTIMATIVA)</div>
			</Neon>
			<Capitulo s={s} de={T.resposta + 0.05} n={4} nome="O CULPADO" cor={LARANJA} />
			<Neon s={s} de={T.resposta + 0.5} ate={T.agua - 0.05} topo={1180} tam={170} cor={CIANO}>{Math.round(chave(s, [[T.resposta + 0.6, 1877], [T.seculo + 0.25, 1969]]))}</Neon>
			<Neon s={s} de={T.pacifico} ate={T.mudado - 0.05} topo={225} tam={150} cor={VERM}>PACÍFICO QUENTE</Neon>
			<Neon s={s} de={T.mudado + 0.1} ate={T.nome - 0.05} topo={225} tam={118} cor={LARANJA}>A CHUVA MUDA<br />NO MUNDO TODO</Neon>
			<Capitulo s={s} de={T.em2026 + 0.05} n={5} nome="O AVISO" cor={CIANO} />
			<Neon s={s} de={T.vinte - 0.35} ate={T.muito - 0.08} topo={430} tam={300} cor={VERM}>2026</Neon>
			<Neon s={s} de={T.muito} ate={T.diferenca - 0.02} topo={330} tam={170} cor={VERM}>MUITO FORTE</Neon>
			{s > T.cta - 0.05 && (
				<div style={{position: 'absolute', inset: 0, opacity: cta * ctaSai}}>
					<div style={{position: 'absolute', top: 330, width: '100%', textAlign: 'center', fontFamily: anton, fontSize: 210, lineHeight: 1, color: '#fff8ef', textShadow: `0 0 14px ${LARANJA}, 0 0 46px ${LARANJA}, 0 8px 30px rgba(0,0,0,.8)`}}>SEGUE</div>
					<div style={{position: 'absolute', top: 590, left: 60, right: 60, height: 148, borderRadius: 74, background: AMARELO, boxShadow: `0 0 ${36 + 50 * toque}px ${AMARELO}`, transform: `scale(${(0.8 + 0.2 * cta) * (1 + 0.06 * toque)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: poppins, fontWeight: 900, fontSize: 68, letterSpacing: '-0.01em', color: '#150c06'}}>@historiascommotions</div>
					<div style={{position: 'absolute', top: 785, width: '100%', textAlign: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 54, color: '#fff', textShadow: '0 4px 18px #000, 0 0 30px #000'}}>pra ver a próxima história</div>
				</div>
			)}
		</>
	);
};

export const seca1877: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const s = cena.de + frame / fps;
	const T = (cena.dados as {T: D}).T;
	const tr = trechos(T);
	let i = 0;
	tr.forEach((x, j) => s >= x.de && (i = j));
	const dens = chave(s, tr[i].dens);
	const k = width / 1080;
	// velas: acendem com a contagem; no fim voltam ao estado do primeiro quadro
	const acesas = i === 0 ? chave(s, [[0, 0.2], [T.pessoas, 1]]) : i === 4 ? chave(s, [[T.fim - 1.5, 1], [T.fim, 0.2]]) : eio((s - T.dez - 0.5) / 1.5);
	// portais: a luz do mundo enche a tela na passagem (sem piscada preta)
	const portal = [[T.mil, '#ff5a24'], [T.fortaleza, '#ffa040'], [T.elnino - 0.12, '#ff4a24'], [T.cta - 0.06, '#ff7a34']].map(([t, c]) => ({c: c as string, o: s < (t as number) ? L(1 - ((t as number) - s) / 0.26) : L(1 - (s - (t as number)) / 0.4)}));
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#090713'}}>
			<ThreeCanvas width={width} height={height} gl={{antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'}} camera={{fov: 52, near: 0.1, far: 900}} style={{position: 'absolute', inset: 0}}>
				{(i === 0 || i === 4 || (i === 2 && s < T.so + 0.6)) && <Fortaleza s={s} T={T} fog={tr[i].fog} dens={dens} acesas={acesas} />}
				{/* as chamas das velas sobem com a câmera até o mundo (a subida não fica vazia) */}
				{i === 2 && s > T.dia + 0.2 && s < T.so + 1.4 && <Particulas s={s} n={1500} caixa={[[-24, 10, -128], [24, 330, -48]]} cor="#ff9a3c" tam={1.5} vel={[0, 26, 0]} op={0.95 * L((s - T.dia - 0.2) / 0.5) * L((T.so + 1.4 - s) / 0.6)} />}
				{i === 1 && <Sertao s={s} T={T} />}
				{i === 2 && s > T.so - 0.5 && <Globo s={s} T={T} />}
				{i === 3 && <Pacifico s={s} T={T} fog={tr[i].fog} dens={dens} />}
				<Estrelas centro={i === 1 ? [XS, 0, 0] : i === 3 ? [XO, 0, 0] : i === 2 && s > T.so ? [0, G[1], G[2]] : [0, 0, -60]} op={i === 1 ? 0.25 : 0.85} />
				<Diretor s={s} trechos={tr} />
			</ThreeCanvas>
			<div style={{position: 'absolute', width: 1080, height: 1920, transform: `scale(${k})`, transformOrigin: '0 0'}}>
				{portal.map((p, j) => p.o > 0 && <div key={j} style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 46%, #ffe6c0 0%, ${p.c} 45%, ${p.c} 100%)`, opacity: p.o * p.o * 0.96}} />)}
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 46%, transparent 52%, rgba(3,2,8,.62) 100%), linear-gradient(rgba(3,2,8,.38), transparent 26%)'}} />
				<Textos s={s} T={T} />
			</div>
		</div>
	);
};

// ---------------------------------------------------------------- âncoras e sons
export const cenasSeca = (b: Busca): Cena[] => {
	const T: D = {
		pessoas: b.at('pessoas'), gatilho: b.say('O gatilho').inicio, voltou1: b.at('voltou'),
		mil: b.say('Mil oitocentos').inicio - 0.12, chuva1: b.say('A chuva não').inicio, gado: b.say('O gado').inicio, cai: b.at('cai'),
		sertao: b.say('E o sertão').inicio, rumo: b.at('rumo'),
		fortaleza: b.say('Fortaleza tinha').inicio - 0.12, quarenta: b.at('quarenta'), repente: b.say('De repente').inicio, cem: b.at('cem'),
		falta1: b.say('Falta comida').inicio, falta2: b.say('falta água').inicio, chegaV: b.say('e chega a').inicio, variola: b.at('varíola'),
		dez: b.say('Dez de dezembro').inicio, dia: b.say('o Dia dos').inicio,
		so: b.say('Só que').inicio, india: b.at('Índia'), china: b.at('China'), africa: b.at('África'), cinquenta: b.at('cinquenta'),
		ninguem: b.say('E ninguém').inicio, sabia: b.at('sabia'),
		resposta: b.say('A resposta').inicio, seculo: b.at('século'), agua: b.say('a água do').inicio, pacifico: b.at('Pacífico'), mudado: b.say('e mudado').inicio,
		nome: b.say('O nome disso').inicio, elnino: b.say('El Niño').inicio,
		em2026: b.say('E em dois').inicio, vinte: b.say('vinte e seis').inicio, voltou2: b.at('voltou', 2), muito: b.say('Muito forte').inicio,
		diferenca: b.say('A diferença').inicio, desta: b.say('desta vez').inicio, chegar: b.at('chegar'),
		cta: b.say('Segue Histórias').inicio, handle: b.at('Motions'), esquece: b.say('E não esquece').inicio, fim: b.say('essa começou').fim + 0.35,
	};
	const sons: [number, Som, number][] = [
		[0, 'impacto', 0.7], [T.pessoas, 'pro_pouso', 0.7], [T.gatilho, 'whoosh', 0.45], [T.voltou1, 'boom', 0.7],
		[T.mil - 0.35, 'pro_whoosh', 0.6], [T.mil + 0.3, 'impacto', 0.55], [T.chuva1, 'vento', 0.7], [T.cai + 0.15, 'pro_pouso', 0.85], [T.sertao, 'vento', 0.5],
		[T.fortaleza - 0.5, 'subida', 0.5], [T.fortaleza, 'pro_whoosh', 0.5], [T.quarenta, 'pro_tick', 0.5], [T.repente, 'subida', 0.5], [T.cem, 'impacto', 0.6],
		[T.falta1, 'pro_pop', 0.5], [T.falta2, 'rangido', 0.4], [T.chegaV, 'coracao', 0.7], [T.variola, 'apagao', 0.55], [T.dez, 'pro_whoosh_curto', 0.5], [T.dia, 'carimbo', 0.8],
		[T.so - 0.35, 'pro_whoosh', 0.7], [T.india, 'pro_pulso', 0.6], [T.china, 'pro_pulso', 0.6], [T.africa, 'pro_pulso', 0.6], [T.cinquenta + 0.5, 'impacto', 0.65], [T.sabia, 'pro_swipe', 0.45],
		[T.resposta, 'pro_whoosh_curto', 0.45], [T.resposta + 0.6, 'tictac', 0.5], [T.agua, 'subida', 0.5], [T.mudado, 'pro_swipe', 0.6], [T.nome, 'coracao', 0.55],
		[T.elnino - 0.45, 'pro_whoosh', 0.7], [T.elnino, 'boom', 0.75], [T.vinte - 0.3, 'impacto', 0.6], [T.muito, 'trovao', 0.5], [T.desta, 'pro_robo', 0.4], [T.desta + 0.5, 'pro_tick', 0.5],
		[T.cta - 0.3, 'pro_whoosh', 0.55], [T.handle, 'pro_pop', 0.6], [T.esquece, 'vento', 0.45],
	];
	const ok = sons.map(([em, som, ganho]) => ({em, som, ganho}));
	const base = {tipo: 'peca' as const, nome: 'seca1877', modo: 'cheia' as const, dados: {T, mistura: true}, som: null, sai: 'corte' as const};
	return [
		{...base, de: 0, ate: T.cta - 0.06, sons: ok.filter((x) => x.em < T.cta - 0.06)} as Cena,
		{...base, de: T.cta - 0.06, ate: T.fim, esconderLegenda: true, sons: ok.filter((x) => x.em >= T.cta - 0.06)} as Cena,
	];
};

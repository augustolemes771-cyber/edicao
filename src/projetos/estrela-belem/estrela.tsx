// estrela-belem · orquestra: âncoras na narração, câmera, textos neon e sons. Gancho + 5 capítulos + a luz deste Natal.
// O último quadro é igual ao primeiro (o vídeo reinicia sozinho).
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {Busca} from '../../motor/palavras';
import type {Cena, Som} from '../../motor/plano';
import {anton, poppins} from '../../motor/tema';
import type {CenaPeca} from '../../pecas/peca';
import {AMARELO, Chave, D, Diretor, Estrelas, L, Trecho3D, V3, chave, eo} from '../seca-1877/base';
import {AZUL, Ceu, OURO, ROSA, VERDE, VIOLETA} from './kit';
import {Belem, ESTRELA} from './mundo-belem';
import {LUA2, Planetas} from './mundo-planetas';
import {ANA, China, Nova, cometaChina} from './mundo-china';
import {Terra, belemEm, cometaEm} from './mundo-terra';
import {VENUS, Venus} from './mundo-venus';

const INI: Omit<Chave, 't'> = {p: [-3.6, 5.1, 5], a: [-1.6, 11.4, -40], f: 58};
const mais = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const trechos = (T: D): Trecho3D[] => {
	const cc = cometaChina(T.cap3, T), bi = belemEm(T.cap4, T), b2 = belemEm(T.estudo, T), cf = cometaEm(T.cap5, T);
	return [
		// 0 · gancho: a caravana e a estrela que anda e para
		{de: 0, fog: '#1a1440', dens: [[0, 0.0062]], bloom: 0.6, ks: [
			{t: 0, ...INI},
			{t: T.para, p: [-1.7, 5.7, 1.5], a: [1, 14.4, -50], f: 56},
			{t: T.biblia, p: [0.5, 8, -18], a: [3.4, 22, -80], f: 54},
			{t: T.astronomia, p: [3, 10, -34], a: [5, 30.5, -95], f: 52},
			{t: T.luz, p: [5, 17, -46], a: [6, 34, -95], f: 50},
			{t: T.cap1, p: [6, 38.5, -84], a: ESTRELA, f: 46},
		]},
		// 1 · Júpiter e Saturno
		{de: T.cap1, fog: '#0d0a26', dens: [[T.cap1, 0.0012]], bloom: 0.55, ks: [
			{t: T.cap1, p: [-3, 16, -36], a: [-6, 17, -60], f: 56},
			{t: T.jupiter, p: [-1, 10, -26], a: [-4, 13, -60], f: 52},
			{t: T.tres - 0.1, p: [0.5, 2, -14], a: [0.4, 1.5, -60], f: 50},
			{t: T.kepler - 0.35, p: [0.8, -1.2, -2], a: [0.4, 0, -60], f: 50},
			{t: T.kepler + 0.4, p: [0.5, -3.1, 7.6], a: [0, -2.2, -20], f: 54},
			{t: T.soque, p: [0.1, -3.0, 6.6], a: [0, -1.5, -20], f: 54},
			{t: T.entre, p: [0.4, -0.4, -11], a: [0.4, -0.2, -60], f: 50},
			{t: T.luas + 0.35, p: [0.7, -0.6, -18], a: [0.6, -0.6, -60], f: 46},
			{t: T.cap2 - 0.3, p: [LUA2[0] - 0.5, LUA2[1] + 0.8, -44], a: LUA2, f: 44},
			{t: T.cap2, p: [LUA2[0], LUA2[1], -50.5], a: LUA2, f: 44},
		]},
		// 2 · a China e a estrela vassoura
		{de: T.cap2, fog: '#1a2f5c', dens: [[T.cap2, 0.0055], [T.provavel, 0.0055], [T.cometa, 0.002]], bloom: 0.55, ks: [
			{t: T.cap2, p: [13, 25, 27], a: [0, 14, -14], f: 58},
			{t: T.china, p: [7, 16.5, 17], a: [-0.5, 16, -26], f: 56},
			{t: T.registra, p: [1.0, 13.2, 8.2], a: [-0.6, 16.6, -20], f: 56},
			{t: T.visivel, p: [0.3, 12.9, 7.2], a: [-0.5, 18, -24], f: 56},
			{t: T.provavel, p: [0.6, 15, -4], a: [1.5, 31, -60], f: 54},
			{t: T.cometa + 0.25, p: [cc[0] - 4, cc[1] - 6, cc[2] + 27], a: mais(cc, [-2.5, 2.5, 0]), f: 50},
			{t: T.cap3, p: mais(cc, [-1, -0.6, 10]), a: cc, f: 46},
		]},
		// 3 · a nova
		{de: T.cap3, fog: '#120a26', dens: [[T.cap3, 0.001]], bloom: 0.6, ks: [
			{t: T.cap3, p: [8, 12, -8], a: [4, 5, -44], f: 58},
			{t: T.acende, p: [1.5, 1, 3], a: [0.8, 0.8, -36], f: 54},
			{t: T.apaga, p: [-2, -1.5, 9], a: [0, -0.5, -32], f: 54},
			{t: T.certo, p: [-3, -3, -3], a: [-2.6, -2.4, -32], f: 52},
			{t: T.cap4, p: [ANA[0], ANA[1], -25], a: ANA, f: 48},
		]},
		// 4 · a parada
		{de: T.cap4, fog: '#070b22', dens: [[T.cap4, 0.0004]], bloom: 0.55, ks: [
			{t: T.cap4, p: mais(bi, [0.5, 1.4, 4.6]), a: mais(bi, [0.2, 3.4, -4]), f: 60},
			{t: T.ceu + 0.2, p: mais(b2, [0.3, 1.5, 6.6]), a: mais(b2, [0, 3.2, -4]), f: 58},
			{t: T.simulou, p: [3, 13, 40], a: [0.4, 9.6, 0], f: 50},
			{t: T.parado, p: [-3, 12, 45], a: [0, 10.7, 0], f: 48},
			{t: T.algumas + 0.3, p: [-5, 12, 42], a: [-1.2, 11, 0], f: 48},
			{t: T.cap5, p: mais(cf, [0, 0, 5.5]), a: cf, f: 46},
		]},
		// 5 · prova? (de volta a Belém)
		{de: T.cap5, fog: '#1a1440', dens: [[T.cap5, 0.0062]], bloom: 0.6, ks: [
			{t: T.cap5, p: [12, 13, -48], a: [6, 5, -78], f: 58},
			{t: T.naoexiste, p: [8.8, 4.6, -58.5], a: [6, 5, -78], f: 56},
			{t: T.astro, p: [6.6, 5, -54], a: [6, 12.5, -82], f: 64},
			{t: T.astro + 1.3, p: [5.4, 5.2, -52], a: [6, 16, -82], f: 66},
			{t: T.milagre, p: [5.6, 5, -54], a: [6, 14, -82], f: 65},
			{t: T.milagre + 1.1, p: [6, 6, -57], a: [6, 17, -84], f: 62},
			{t: T.fimnat, p: [6, 34, -82], a: ESTRELA, f: 48},
		]},
		// 6 · a luz deste Natal
		{de: T.fimnat, fog: '#8a4a5e', dens: [[T.fimnat, 0.0032]], bloom: 0.5, ks: [
			{t: T.fimnat, p: [-5, 11, 15], a: [0, 6, -20], f: 58},
			{t: T.antes, p: [-2, 7.2, 8.4], a: [0.4, 10.4, -20], f: 56},
			{t: T.leste, p: [0.2, 6.0, 5.6], a: [0.6, 11.6, -20], f: 56},
			{t: T.aquela + 0.4, p: [1, 9, -4], a: [2.4, 27, -80], f: 52},
			{t: T.venus + 0.25, p: [3, 50, -142], a: [4, 60, -190], f: 46},
			{t: T.cta, p: [4, 61, -172], a: VENUS, f: 42},
		]},
		// 7 · chamada para seguir, terminando no enquadramento do começo
		{de: T.cta, fog: '#1a1440', dens: [[T.cta, 0.0062]], bloom: 0.6, ks: [
			{t: T.cta, p: [4, 20, -30], a: [-8, 24, -95], f: 56},
			{t: T.cta + 1.7, p: [-3, 9, 2], a: [-3, 14, -45], f: 58},
			{t: T.fim, ...INI},
		]},
	];
};
const CEUS: {topo: string; meio: string; base: string; neb: number; cor: string}[] = [
	{topo: '#070a2a', meio: '#2a1c62', base: '#6a3a78', neb: 0.75, cor: VIOLETA},
	{topo: '#05061a', meio: '#0d0a2c', base: '#170c34', neb: 0.8, cor: '#7a5cff'},
	{topo: '#050d2a', meio: '#12305c', base: '#356a94', neb: 0.45, cor: '#4fb4ff'},
	{topo: '#0a0418', meio: '#180a30', base: '#220a30', neb: 0.95, cor: '#ff5aa8'},
	{topo: '#03061a', meio: '#060d2a', base: '#040818', neb: 0.5, cor: '#4a7cff'},
	{topo: '#070a2a', meio: '#2a1c62', base: '#6a3a78', neb: 0.75, cor: VIOLETA},
	{topo: '#111a58', meio: '#7a4a8e', base: '#ff9a58', neb: 0.12, cor: '#ffb0a0'},
	{topo: '#070a2a', meio: '#2a1c62', base: '#6a3a78', neb: 0.75, cor: VIOLETA},
];

// ---------------------------------------------------------------- textos neon
const Neon: React.FC<{s: number; de: number; ate: number; topo: number; tam: number; cor: string; children: React.ReactNode; ls?: number}> = ({s, de, ate, topo, tam, cor, children, ls = 0.01}) => {
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.28), sai = L((ate - s) / 0.16), pisca = s - de < 0.3 && Math.floor((s - de) * 30) % 3 === 1 ? 0.5 : 1;
	return <div style={{position: 'absolute', left: 50, right: 50, top: topo, textAlign: 'center', fontFamily: anton, fontSize: tam, lineHeight: 1.08, letterSpacing: `${ls}em`, color: '#fffaf0', opacity: k * sai * pisca, transform: `scale(${1.16 - 0.16 * k + (s - de) * 0.012})`, textShadow: `0 0 10px ${cor}, 0 0 28px ${cor}, 0 0 70px ${cor}, 0 6px 26px rgba(0,0,0,.75)`}}>{children}</div>;
};
const Sub: React.FC<{children: React.ReactNode; tam?: number}> = ({children, tam = 46}) => <div style={{fontFamily: poppins, fontWeight: 800, fontSize: tam, letterSpacing: '0.16em', marginTop: 8}}>{children}</div>;
const Capitulo: React.FC<{s: number; de: number; n: number; nome: string; cor: string}> = ({s, de, n, nome, cor}) => {
	const ate = de + 1.7;
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.35), sai = L((ate - s) / 0.2);
	return (
		<div style={{position: 'absolute', top: 205, left: 0, right: 0, textAlign: 'center', opacity: k * sai, fontFamily: poppins}}>
			<div style={{fontWeight: 700, fontSize: 34, letterSpacing: '0.32em', color: '#fff', marginRight: '-0.32em', textShadow: '0 3px 16px #000'}}>CAPÍTULO {n}</div>
			<div style={{height: 5, width: 380 * k, margin: '14px auto', borderRadius: 3, background: cor, boxShadow: `0 0 18px ${cor}`}} />
			<div style={{fontWeight: 900, fontSize: 60, letterSpacing: '0.05em', color: '#fff', textShadow: `0 0 12px ${cor}, 0 0 30px ${cor}, 0 3px 16px rgba(0,0,0,.8)`}}>{nome}</div>
		</div>
	);
};

const Textos: React.FC<{s: number; T: D}> = ({s, T}) => {
	const cta = eo((s - T.cta - 0.05) / 0.4), ctaSai = L((T.fim - 0.12 - s) / 0.35), toque = Math.max(0, Math.sin(L((s - T.handle) / 0.35) * Math.PI));
	const vez = s > T.ano + 0.05 ? 3 : s > T.vezes + 0.28 ? 2 : 1;
	return (
		<>
			<Neon s={s} de={0.06} ate={T.repente - 0.05} topo={230} tam={150} cor={VIOLETA}>ELA ANDAVA</Neon>
			<Neon s={s} de={T.para - 0.05} ate={T.biblia - 0.25} topo={215} tam={210} cor={OURO}>E PAROU</Neon>
			<Neon s={s} de={T.biblia} ate={T.astronomia - 0.1} topo={225} tam={112} cor={OURO}>A ESTRELA<br />DE BELÉM</Neon>
			<Neon s={s} de={T.astronomia + 0.1} ate={T.final - 0.08} topo={225} tam={150} cor={AZUL}>O QUE ERA?</Neon>
			<Neon s={s} de={T.final + 0.1} ate={T.cap1 - 0.2} topo={225} tam={118} cor={OURO}>FICA ATÉ<br />O FINAL</Neon>
			<Capitulo s={s} de={T.cap1 + 0.1} n={1} nome="OS PLANETAS" cor={VIOLETA} />
			<Neon s={s} de={T.cap1 + 0.3} ate={T.jupiter + 0.5} topo={1010} tam={210} cor={VIOLETA}>7 a.C.</Neon>
			<Neon s={s} de={T.tres - 0.05} ate={T.kepler - 0.2} topo={215} tam={190} cor={[OURO, AZUL, ROSA][vez - 1]}>{vez}ª VEZ</Neon>
			<Neon s={s} de={T.kepler} ate={T.soque - 0.05} topo={225} tam={150} cor={VIOLETA}>KEPLER<Sub tam={38}>ASTRÔNOMO · SÉCULO 17</Sub></Neon>
			<Neon s={s} de={T.viraram - 0.1} ate={T.duas - 0.1} topo={215} tam={128} cor={ROSA}>NUNCA VIRARAM<br />UM SÓ</Neon>
			<Neon s={s} de={T.duas - 0.05} ate={T.cap2 - 0.2} topo={215} tam={128} cor={AZUL}>2 LUAS CHEIAS<Sub>DE DISTÂNCIA</Sub></Neon>
			<Capitulo s={s} de={T.cap2 + 0.1} n={2} nome="O COMETA" cor={AZUL} />
			<Neon s={s} de={T.cap2 + 0.3} ate={T.registra - 0.1} topo={1010} tam={210} cor={AZUL}>5 a.C.</Neon>
			<Neon s={s} de={T.vassoura - 0.35} ate={T.visivel - 0.03} topo={225} tam={118} cor={AZUL}>“ESTRELA<br />VASSOURA”</Neon>
			<Neon s={s} de={T.visivel} ate={T.provavel - 0.08} topo={205} tam={230} cor={OURO}>{s > T.setenta + 0.25 ? '+70' : Math.round(chave(s, [[T.visivel, 1], [T.setenta + 0.25, 70]]))}<Sub>DIAS NO CÉU</Sub></Neon>
			<Neon s={s} de={T.cometa} ate={T.cap3 - 0.15} topo={225} tam={170} cor={AZUL}>COMETA?</Neon>
			<Capitulo s={s} de={T.cap3 + 0.05} n={3} nome="A NOVA" cor={ROSA} />
			<Neon s={s} de={T.repente2 + 0.05} ate={T.depois + 0.05} topo={225} tam={190} cor={ROSA}>ACENDE</Neon>
			<Neon s={s} de={T.depois + 0.12} ate={T.ninguem - 0.1} topo={225} tam={190} cor={VIOLETA}><span style={{opacity: 1 - 0.55 * L((s - T.apaga) / 0.5)}}>APAGA</span></Neon>
			<Neon s={s} de={T.ninguem} ate={T.cap4 - 0.15} topo={225} tam={128} cor={ROSA}>NINGUÉM SABE<br />AO CERTO</Neon>
			<Capitulo s={s} de={T.cap4 + 0.08} n={4} nome="COMO ELA PARA?" cor={VERDE} />
			<Neon s={s} de={T.simulou - 0.3} ate={T.poderia - 0.05} topo={215} tam={118} cor={AZUL}>UM COMETA<br />PERTO DA TERRA</Neon>
			<Neon s={s} de={T.parado - 0.1} ate={T.cap5 - 0.2} topo={215} tam={190} cor={OURO}>“PARADO”<Sub>POR ALGUMAS HORAS</Sub></Neon>
			<Capitulo s={s} de={T.cap5 + 0.05} n={5} nome="A PROVA?" cor={OURO} />
			<Neon s={s} de={T.astro} ate={T.milagre - 0.08} topo={800} tam={150} cor={AZUL}>UM ASTRO?<Sub>A CIÊNCIA PROCURA</Sub></Neon>
			<Neon s={s} de={T.milagre + 0.2} ate={T.fimnat - 0.35} topo={800} tam={150} cor={OURO}>UM MILAGRE?<Sub>ELA NÃO MEDE</Sub></Neon>
			<Neon s={s} de={T.fimnat + 0.15} ate={T.antes - 0.05} topo={215} tam={150} cor={OURO}>NESTE NATAL</Neon>
			<Neon s={s} de={T.antes} ate={T.aquela - 0.05} topo={215} tam={104} cor={ROSA}>ANTES DO SOL NASCER,<br />OLHA PRO LESTE</Neon>
			<Neon s={s} de={T.venus - 0.1} ate={T.cta - 0.12} topo={215} tam={250} cor={OURO}>VÊNUS</Neon>
			{s > T.cta - 0.02 && (
				<div style={{position: 'absolute', inset: 0, opacity: cta * ctaSai}}>
					<div style={{position: 'absolute', top: 700, width: '100%', textAlign: 'center', fontFamily: anton, fontSize: 200, lineHeight: 1, color: '#fffaf0', textShadow: `0 0 14px ${VIOLETA}, 0 0 46px ${VIOLETA}, 0 8px 30px rgba(0,0,0,.8)`}}>SEGUE</div>
					<div style={{position: 'absolute', top: 940, left: 60, right: 60, height: 148, borderRadius: 74, background: AMARELO, boxShadow: `0 0 ${36 + 50 * toque}px ${AMARELO}`, transform: `scale(${(0.8 + 0.2 * cta) * (1 + 0.06 * toque)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: poppins, fontWeight: 900, fontSize: 68, letterSpacing: '-0.01em', color: '#150c06'}}>@historiascommotions</div>
					<div style={{position: 'absolute', top: 1125, width: '100%', textAlign: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 54, color: '#fff', textShadow: '0 4px 18px #000, 0 0 30px #000'}}>pra ver a próxima história</div>
				</div>
			)}
		</>
	);
};

export const estrelaBelemPeca: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const s = cena.de + frame / fps;
	const T = (cena.dados as {T: D}).T;
	const tr = trechos(T);
	let i = 0;
	tr.forEach((x, j) => s >= x.de && (i = j));
	const c = CEUS[i], dens = chave(s, tr[i].dens), k = width / 1080;
	const centro: V3 = i === 0 || i === 5 || i === 7 ? [0, 0, -60] : i === 6 ? [0, 0, -80] : [0, 0, -30];
	const portais = ([[T.cap1, '#ffdf9a'], [T.cap2, '#dfe8ff'], [T.cap3, '#bfe8ff'], [T.cap4, '#c8b8ff'], [T.cap5, '#cfeaff'], [T.fimnat, '#ffdc98'], [T.cta, '#ffeaba']] as [number, string][]).map(([t, cor]) => ({cor, o: s < t ? L(1 - (t - s) / 0.24) : L(1 - (s - t) / 0.4)}));
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#0b0820'}}>
			<ThreeCanvas width={width} height={height} gl={{antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'}} camera={{fov: 52, near: 0.1, far: 900}} style={{position: 'absolute', inset: 0}}>
				<Ceu key={`c${i}`} centro={centro} topo={c.topo} meio={c.meio} base={c.base} neb={c.neb} corNeb={c.cor} s={i === 7 ? s - T.fim : s} />
				<Estrelas centro={centro} op={i === 6 ? 0.3 : 0.85} />
				{(i === 0 || i === 5 || i === 7) && <Belem key={`b${i}`} s={s} T={T} fog={tr[i].fog} dens={dens} modo={i === 0 ? 'gancho' : i === 5 ? 'noite' : 'cta'} />}
				{i === 1 && <Planetas s={s} T={T} />}
				{i === 2 && <China s={s} T={T} />}
				{i === 3 && <Nova s={s} T={T} />}
				{i === 4 && <Terra s={s} T={T} />}
				{i === 6 && <Venus s={s} T={T} />}
				{/* na chamada o relógio termina em zero: o balanço da câmera também emenda no primeiro quadro */}
				<Diretor s={i === 7 ? s - T.fim : s} trechos={i === 7 ? [{...tr[7], de: -99, dens: tr[7].dens.map(([t, d]) => [t - T.fim, d]), ks: tr[7].ks.map((q) => ({...q, t: q.t - T.fim}))}] : tr} />
			</ThreeCanvas>
			<div style={{position: 'absolute', width: 1080, height: 1920, transform: `scale(${k})`, transformOrigin: '0 0'}}>
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 46%, transparent 55%, rgba(4,2,16,.55) 100%), linear-gradient(rgba(4,2,16,.42), transparent 30%)'}} />
				{portais.map((p, j) => p.o > 0 && <div key={j} style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 48%, #fffdf4 0%, ${p.cor} 48%, ${p.cor} 100%)`, opacity: p.o * p.o * 0.94}} />)}
				<Textos s={s} T={T} />
			</div>
		</div>
	);
};

// ---------------------------------------------------------------- âncoras e sons
export const cenasEstrela = (b: Busca): Cena[] => {
	const i = (f: string) => b.say(f).inicio;
	const T: D = {
		repente: i('de repente, para'), para: i('para. É assim'), biblia: i('Bíblia descreve'), astronomia: i('astronomia ainda'), final: i('no final'), luz: i('luz pra você'),
		cap1: i('Sete antes') - 0.12, jupiter: i('Júpiter e'), saturno: i('Saturno se'), tres: i('três vezes'), vezes: i('vezes no'), ano: i('ano. Kepler'), kepler: i('Kepler fez'), soque: i('Só que'), viraram: i('viraram um'), entre: i('entre os'), duas: i('duas luas'), luas: i('luas cheias'),
		cap2: i('Cinco antes') - 0.12, china: i('China, alguém'), registra: i('registra uma'), vassoura: i('vassoura, visível'), visivel: i('visível por'), setenta: i('setenta dias'), provavel: i('Provavelmente, um'), cometa: i('cometa. Ou'),
		cap3: i('Ou uma nova') - 0.12, acende: i('acende de'), repente2: i('acende de'), depois: i('depois se'), apaga: i('apaga. Ninguém'), ninguem: i('Ninguém sabe'), certo: i('certo. Mas'),
		cap4: i('Mas como') - 0.12, ceu: i('céu? Um'), estudo: i('estudo recente'), simulou: i('simulou: um'), poderia: i('poderia parecer'), parado: i('parado por'), algumas: i('algumas horas'),
		cap5: i('Prova? Não') - 0.12, naoexiste: i('Não existe'), astro: i('Se foi um astro'), milagre: i('Se foi milagre'),
		fimnat: i('Neste Natal, antes') - 0.12, antes: i('antes do sol'), leste: i('leste. Aquela'), aquela: i('Aquela luz'), venus: i('Vênus. Segue'),
		cta: i('Segue Histórias') - 0.06, handle: i('Motions pra'), imagina: i('E imagina'), fim: b.say('imagina a cena').fim + 0.35,
	};
	const sons: [number, Som, number][] = [
		[0, 'vento', 0.5], [T.para, 'impacto', 0.65], [T.biblia, 'pro_swipe', 0.4], [T.astronomia, 'pro_pulso', 0.45], [T.final, 'subida', 0.45],
		[T.cap1 - 0.35, 'pro_whoosh', 0.6], [T.saturno - 0.3, 'pro_whoosh_curto', 0.45], [T.tres, 'pro_pulso', 0.6], [T.vezes + 0.33, 'pro_pulso', 0.6], [T.ano + 0.1, 'impacto', 0.5], [T.kepler - 0.2, 'whoosh', 0.45], [T.soque + 0.3, 'pro_whoosh_curto', 0.4], [T.duas, 'pro_pop', 0.55], [T.luas, 'pro_pop', 0.55],
		[T.cap2 - 0.35, 'pro_whoosh', 0.6], [T.registra, 'pro_tick', 0.4], [T.vassoura - 0.3, 'vento', 0.5], [T.visivel, 'tictac', 0.45], [T.setenta + 0.25, 'pro_pouso', 0.5], [T.provavel + 0.2, 'subida', 0.45],
		[T.cap3 - 0.35, 'pro_whoosh', 0.55], [T.acende, 'boom', 0.75], [T.apaga, 'apagao', 0.45], [T.ninguem, 'pro_swipe', 0.4],
		[T.cap4 - 0.35, 'pro_whoosh', 0.55], [T.estudo, 'whoosh', 0.5], [T.simulou, 'pro_robo', 0.3], [T.parado, 'pro_pouso', 0.65],
		[T.cap5 - 0.35, 'pro_whoosh', 0.55], [T.naoexiste, 'coracao', 0.5], [T.astro, 'pro_pulso', 0.45], [T.milagre, 'subida', 0.45],
		[T.fimnat - 0.35, 'pro_whoosh', 0.5], [T.antes, 'vento', 0.4], [T.leste, 'pro_swipe', 0.4], [T.aquela + 0.2, 'pro_whoosh_curto', 0.5], [T.venus, 'impacto', 0.5],
		[T.cta - 0.3, 'pro_whoosh', 0.5], [T.handle, 'pro_pop', 0.55], [T.imagina, 'vento', 0.4],
	];
	const ok = sons.map(([em, som, ganho]) => ({em, som, ganho}));
	const base = {tipo: 'peca' as const, nome: 'estrelaBelemPeca', modo: 'cheia' as const, dados: {T, mistura: true}, som: null, sai: 'corte' as const};
	return [
		{...base, de: 0, ate: T.cta, sons: ok.filter((x) => x.em < T.cta)} as Cena,
		{...base, de: T.cta, ate: T.fim, esconderLegenda: true, sons: ok.filter((x) => x.em >= T.cta)} as Cena,
	];
};

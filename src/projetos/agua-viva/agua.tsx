// agua-viva · orquestra: âncoras T na narração, câmera dos cinco mundos, textos neon, passagem de bolhas e sons.
// A câmera mergulha na luz de um mundo e sai no próximo. O último quadro é o primeiro (na chamada o tempo corre de -x até 0).
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {Busca} from '../../motor/palavras';
import type {Cena, Som} from '../../motor/plano';
import {anton, poppins} from '../../motor/tema';
import type {CenaPeca} from '../../pecas/peca';
import {AMARELO, D, Diretor, L, Trecho3D, V3, chave, eo, rnd} from '../seca-1877/base';
import {AGUA, Agua, LIMA, ROSA, ROXO, U} from './bichos';
import {BORB, Cacadores, Codigo, Fundo, Laboratorio, Oceano0, XD, XF, XL, XP, Y_CEL} from './mundos';

const VERMELHO = '#ff3b5c';
const MUNDO: {fog: string; topo: string; meio: string; fundo: string; c: V3}[] = [
	{fog: '#04223f', topo: '#1277a8', meio: '#062c50', fundo: '#020a1c', c: [0, 0, 0]},
	{fog: '#0b1a2c', topo: '#14304a', meio: '#0b1a2c', fundo: '#060d18', c: [XL, 5, 0]},
	{fog: '#062a48', topo: '#1688a8', meio: '#08345a', fundo: '#04142c', c: [XF, 5, 0]},
	{fog: '#120a34', topo: '#3a1a7a', meio: '#160c40', fundo: '#070418', c: [XD, 45, 0]},
	{fog: '#0a1240', topo: '#2a3cb0', meio: '#0c1650', fundo: '#03051c', c: [XP, 0, 0]},
	{fog: '#04223f', topo: '#1277a8', meio: '#062c50', fundo: '#020a1c', c: [0, 0, 0]},
];
const P0: V3 = [0, -0.2, 8.6], A0: V3 = [0, -0.1, 0];
const trechos = (T: D): Trecho3D[] => {
	const x = (v: V3, o: number): V3 => [v[0] + o, v[1], v[2]];
	const tr: [number, number, number, [number, V3, V3, number][]][] = [
		[0, 0, 0.017, [
			[0, P0, A0, 50],
			[T.morrer, [1.2, 0.4, 7.4], [0, -0.1, 0], 50],
			[T.volta + 0.5, [-0.8, 0, 8.6], [0, -0.1, 0], 50],
			[T.menor, [-0.6, 0.6, 9.5], [0, -0.1, -1], 50],
			[T.unha, [1, 0.8, 14.5], [0, 0.4, -4], 50],
			[T.final, [0.4, 0.8, 13], [0, 0.3, -4], 50],
			[T.ponto - 0.2, [-1, 0, 11], [0, 1, -10], 52],
			[T.lab - 0.35, [-1.6, 0.8, 7], [-1.5, 2, -12], 50],
			[T.lab, [-3.5, 2.6, -5], [-5, 3.1, -12], 50],
		]],
		[T.lab, XL, 0.016, [
			[T.lab, [0, 12, -3], [0, 13.4, -14], 60],
			[T.lab + 0.9, [0.6, 11, 6], [0, 11, -14], 58],
			[T.dois + 0.2, [0.8, 6.6, 14.5], [0, 5.4, -2], 54],
			[T.criam + 0.3, [1.6, 4.6, 10.5], [0, 3.6, 0], 52],
			[T.quando, [-1.2, 5.4, 13.5], [-0.8, 5.4, -1], 52],
			[T.fundo - 0.1, [-0.8, 4.2, 9.5], [0, 2.6, 0], 50],
			[T.fundo + 1.1, [0.7, 2.6, 6.6], [0, 1.3, 0], 50],
			[T.vieram, [0.4, 3, 8.2], [0, 2.1, 0], 50],
			[T.ferida - 0.4, [-0.4, 3.1, 7.4], [0, 2.4, 0], 50],
			[T.ferida, [0, 2.8, 2.6], [0, 2.7, 0], 46],
		]],
		[T.ferida, XF, 0.018, [
			[T.ferida, [0, 7.4, 6.5], [0, 6, 0], 52],
			[T.encolhe, [-1.4, 6.6, 8.6], [0, 5.9, 0], 50],
			[T.perde + 0.3, [1, 5.2, 8.6], [0, 5, 0], 50],
			[T.vira - 0.1, [1.2, 2.2, 7], [0, 1.2, 0], 50],
			[T.poucos, [0, 1.9, 5.6], [0, 1, 0], 50],
			[T.pol2 + 0.3, [-1, 3, 9], [0, 1.9, 0], 50],
			[T.como - 0.1, [1.6, 4, 11], [1, 2.6, 0], 50],
			[T.como + 0.6, [BORB[0] - 1.5, BORB[1] + 0.4, 10.5], [BORB[0], BORB[1] + 0.4, BORB[2]], 50],
			[T.dali - 0.35, [BORB[0] + 0.5, BORB[1] + 0.6, 9.5], [BORB[0], BORB[1] + 0.4, BORB[2]], 50],
			[T.dali + 0.45, [1.6, 3.6, 11.5], [0, 2.4, 0], 52],
			[T.brotam + 0.7, [0, 4, 12], [0, 4.2, 0], 52],
			[T.seg - 0.4, [-0.6, 9, 12], [0, 10, 0], 54],
			[T.seg, [0, 14, 7], [0, 20, -6], 58],
		]],
		[T.seg, XD, 0.012, [
			[T.seg, [2, 14, 9], [0, 24, 0], 60],
			[T.seg + 0.9, [3, 26, 17], [0, 30, 0], 54],
			[T.acharam, [-2, 35, 19], [0, 36.4, 0], 52],
			[T.copias + 0.5, [0, 37.5, 25.5], [0, 38, 0], 54],
			[T.agora - 0.35, [1.5, 38, 23], [0, 38.5, 0], 54],
			[T.outro - 0.1, [0, Y_CEL - 1, 22], [0, Y_CEL + 0.5, 0], 54],
			[T.mudando + 0.5, [-2, Y_CEL, 18], [0, Y_CEL + 0.5, 0], 54],
			[T.misterio + 0.4, [1.5, Y_CEL, 20], [0, Y_CEL + 0.5, 0], 54],
			[T.so - 0.4, [0, Y_CEL, 15], [0, Y_CEL, 0], 54],
			[T.so, [0, Y_CEL, 7], [0, Y_CEL, 0], 54],
		]],
		[T.so, XP, 0.016, [
			[T.so, [0, 1.5, 6.5], [0, 0.2, 0], 54],
			[T.so + 0.9, [-1.4, 0.8, 9.5], [0, 0, 0], 52],
			[T.come, [1, 0.6, 13.5], [0.5, 0, 0], 52],
			[T.come + 0.7, [0.6, -1.4, 13.5], [0, -2.4, 0], 52],
			[T.tambem, [-1.8, -2.6, 15.5], [-2, -3.7, 0], 54],
			[T.pode - 0.35, [0, -0.5, 14], [0, -1, 0], 54],
			[T.pode + 0.35, [0, 8.2, 11], [0, 8.8, -2], 52],
			[T.mas, [-1, 8.8, 10.5], [0, 8.9, -2], 52],
			[T.escapa + 0.3, [-1.4, 8.8, 11.5], [0.6, 9.3, -6], 52],
			[T.cta - 0.3, [-0.8, 9, 8.5], [0, 9.2, -4], 52],
			[T.cta, [0, 9.2, 2.6], [0, 9.2, -2], 50],
		]],
		[T.cta, 0, 0.017, [
			[T.cta, [0, 3.2, 4.4], [0, 0.4, 0], 58],
			[T.cta + 1.2, [-1.8, 0.8, 9.4], [0, 0.5, 0], 50],
			[T.fim - 1.3, [-1, 0, 9.4], [0, 0.3, 0], 50],
			[T.fim, P0, A0, 50],
		]],
	];
	return tr.map(([de, o, d, ks], i) => ({de, fog: MUNDO[i].fog, dens: [[de, d]], bloom: [0.6, 0.45, 0.55, 0.5, 0.55, 0.6][i], ks: ks.map(([t, p, a, f]) => ({t, p: x(p, o), a: x(a, o), f}))}));
};

// ---------------------------------------------------------------- textos neon
const brilhoTxt = (c: string) => `0 0 10px ${c}, 0 0 30px ${c}, 0 0 74px ${c}, 0 6px 26px rgba(0,4,20,.85)`;
const Neon: React.FC<{s: number; de: number; ate: number; topo: number; tam: number; cor: string; children: React.ReactNode; cima?: string; baixo?: string}> = ({s, de, ate, topo, tam, cor, children, cima, baixo}) => {
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.3), sai = L((ate - s) / 0.16), sub: React.CSSProperties = {fontFamily: poppins, fontWeight: 800, fontSize: 46, letterSpacing: '0.12em', lineHeight: 1.3};
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top: topo, textAlign: 'center', fontFamily: anton, fontSize: tam, lineHeight: 1.06, letterSpacing: '0.01em', color: '#f4fffd', opacity: k * sai, transform: `translateY(${(1 - k) * 46}px) scale(${0.9 + 0.1 * k + (s - de) * 0.01})`, textShadow: brilhoTxt(cor)}}>
			{cima && <div style={sub}>{cima}</div>}
			{children}
			{baixo && <div style={sub}>{baixo}</div>}
		</div>
	);
};
const Capitulo: React.FC<{s: number; de: number; n: number; nome: string; cor: string}> = ({s, de, n, nome, cor}) => {
	const ate = de + 1.7;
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
const Gancho: React.FC<{op: number}> = ({op}) => op <= 0 ? null : (
	<div style={{position: 'absolute', top: 215, width: '100%', textAlign: 'center', opacity: op, color: '#f4fffd'}}>
		<div style={{fontFamily: poppins, fontWeight: 800, fontSize: 56, letterSpacing: '0.1em', textShadow: `0 0 22px ${AGUA}, 0 4px 18px #000`}}>ESTE ANIMAL É</div>
		<div style={{fontFamily: anton, fontSize: 236, lineHeight: 1.12, textShadow: brilhoTxt(AGUA)}}>IMORTAL?</div>
	</div>
);
const Textos: React.FC<{s: number; T: D}> = ({s, T}) => {
	const cta = eo((s - T.cta - 0.12) / 0.4), ctaSai = L((T.fim - 0.36 - s) / 0.25);
	const toque = Math.max(0, Math.sin(L((s - T.handle) / 0.35) * Math.PI));
	return (
		<>
			<Gancho op={s < 5 ? L((T.volta - 0.08 - s) / 0.16) : L((s - T.fim + 0.34) / 0.28)} />
			<Neon s={s} de={T.volta - 0.05} ate={T.menor - 0.1} topo={225} tam={182} cor={ROSA}>VOLTA A SER<br />JOVEM</Neon>
			<Neon s={s} de={T.menor} ate={T.final - 0.05} topo={225} tam={250} cor={AGUA} baixo="MENOR QUE A SUA UNHA">4,5 mm</Neon>
			<Neon s={s} de={T.final + 0.12} ate={T.ponto - 0.45} topo={245} tam={150} cor={ROXO}>NO FINAL<br />VOCÊ VAI VER</Neon>
			<Neon s={s} de={T.ponto - 0.4} ate={T.lab - 0.05} topo={225} tam={170} cor={VERMELHO} cima="ATÉ ELE TEM UM">PONTO FRACO</Neon>
			<Capitulo s={s} de={T.lab + 0.12} n={1} nome="O POTE" cor={AGUA} />
			<Neon s={s} de={T.anos - 0.1} ate={T.dois + 0.35} topo={425} tam={210} cor={ROXO} baixo="ITÁLIA">ANOS 80</Neon>
			<Neon s={s} de={T.fundo + 0.45} ate={T.vieram - 0.08} topo={225} tam={230} cor={ROSA} baixo="A FASE JOVEM">PÓLIPOS</Neon>
			<Neon s={s} de={T.vieram} ate={T.ferida - 0.1} topo={225} tam={150} cor={AGUA}>VIERAM DAS<br />ADULTAS</Neon>
			<Capitulo s={s} de={T.ferida + 0.12} n={2} nome="A VOLTA" cor={ROSA} />
			<Neon s={s} de={T.vira - 0.05} ate={T.poucos - 0.15} topo={245} tam={190} cor={ROSA}>UMA BOLINHA</Neon>
			<Neon s={s} de={T.poucos} ate={T.como - 0.15} topo={245} tam={s > T.pol2 ? 148 : 185} cor={AGUA}>{s > T.pol2 ? 'PÓLIPO DE NOVO' : 'POUCOS DIAS'}</Neon>
			<Neon s={s} de={T.como + 0.35} ate={T.dali - 0.1} topo={225} tam={128} cor={LIMA}>{s > T.lagarta - 0.1 ? 'LAGARTA' : 'BORBOLETA'}</Neon>
			<Neon s={s} de={T.brotam} ate={T.seg - 0.1} topo={245} tam={170} cor={AGUA}>E RECOMEÇA</Neon>
			<Capitulo s={s} de={T.seg + 0.12} n={3} nome="O SEGREDO" cor={LIMA} />
			<Neon s={s} de={T.em22 + 0.1} ate={T.copias - 0.12} topo={425} tam={260} cor={ROXO}>2022</Neon>
			<Neon s={s} de={T.copias} ate={T.agora - 0.1} topo={225} tam={165} cor={LIMA} baixo="DE GENES QUE CONSERTAM O DNA">CÓPIAS EXTRAS</Neon>
			<Neon s={s} de={T.dez - 0.15} ate={T.mudando - 0.12} topo={225} tam={190} cor={AGUA} cima="NOVO ESTUDO">DEZ 2026</Neon>
			<Neon s={s} de={T.mudando} ate={T.misterio - 0.08} topo={225} tam={150} cor={ROSA}>CÉLULAS MUDAM<br />DE TIPO</Neon>
			<Neon s={s} de={T.misterio + 0.1} ate={T.so - 0.08} topo={245} tam={230} cor={ROXO}>MISTÉRIO</Neon>
			<Capitulo s={s} de={T.so + 0.12} n={4} nome="O PONTO FRACO" cor={VERMELHO} />
			<Neon s={s} de={T.invenc - 0.1} ate={T.come - 0.1} topo={425} tam={138} cor={VERMELHO}>NÃO É INVENCÍVEL</Neon>
			<Neon s={s} de={T.come - 0.03} ate={T.tart - 0.08} topo={245} tam={210} cor={VERMELHO}>PEIXE</Neon>
			<Neon s={s} de={T.tart + 0.2} ate={T.pode - 0.1} topo={245} tam={210} cor={LIMA}>TARTARUGA</Neon>
			<Neon s={s} de={T.recomecar - 0.1} ate={T.mas - 0.05} topo={245} tam={180} cor={AGUA}>RECOMEÇA</Neon>
			<Neon s={s} de={T.mas} ate={T.cta - 0.1} topo={225} tam={165} cor={VERMELHO}>NÃO ESCAPA<br />DE TUDO</Neon>
			{s > T.cta && ctaSai > 0 && (
				<div style={{position: 'absolute', inset: 0, opacity: cta * ctaSai}}>
					<div style={{position: 'absolute', top: 215, width: '100%', textAlign: 'center', fontFamily: anton, fontSize: 210, lineHeight: 1, color: '#f4fffd', textShadow: brilhoTxt(AGUA)}}>SEGUE</div>
					<div style={{position: 'absolute', top: 465, left: 60, right: 60, height: 148, borderRadius: 74, background: AMARELO, boxShadow: `0 0 ${36 + 50 * toque}px ${AMARELO}`, transform: `scale(${(0.8 + 0.2 * cta) * (1 + 0.06 * toque)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: poppins, fontWeight: 900, fontSize: 68, letterSpacing: '-0.01em', color: '#06141c'}}>@historiascommotions</div>
					<div style={{position: 'absolute', top: 640, width: '100%', textAlign: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 54, color: '#fff', textShadow: '0 4px 18px #000, 0 0 30px #000'}}>pra ver a próxima história</div>
				</div>
			)}
		</>
	);
};
// passagem: uma cortina de bolhas sobe enquanto a luz do mundo enche a tela
const Passagem: React.FC<{s: number; t: number; c: string; sd: number}> = ({s, t, c, sd}) => {
	const u = s - t;
	if (u < -0.6 || u > 0.7) return null;
	const o = u < 0 ? L(1 + u / 0.24) : L(1 - u / 0.36);
	return (
		<>
			<div style={{position: 'absolute', inset: 0, opacity: o * o * (3 - 2 * o), background: `radial-gradient(circle at 50% 46%, #e8fffb 0%, ${c} 48%, ${c} 100%)`}} />
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				{Array.from({length: 54}).map((_, i) => {
					const r = 16 + Math.pow(rnd(i, sd), 2) * 120, y = 2050 - ((u + 0.6) / 1.3) * (2500 + rnd(i, sd + 1) * 1500) + rnd(i, sd + 2) * 1100, x = rnd(i, sd + 3) * 1080 + Math.sin(u * 7 + i) * 22;
					return <g key={i} opacity={0.85 * L((u + 0.6) / 0.15) * L((0.7 - u) / 0.2)}><circle cx={x} cy={y} r={r} fill="rgba(200,255,250,.13)" stroke="#e8fffb" strokeOpacity={0.75} strokeWidth={2 + r * 0.03} /><path d={`M ${x - r * 0.62} ${y - r * 0.2} A ${r * 0.66} ${r * 0.66} 0 0 1 ${x - r * 0.1} ${y - r * 0.65}`} fill="none" stroke="#fff" strokeWidth={2 + r * 0.07} strokeLinecap="round" /></g>;
				})}
			</svg>
		</>
	);
};

export const aguaViva: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const s = cena.de + frame / fps;
	const T = (cena.dados as {T: D}).T;
	const tr = trechos(T);
	let i = 0;
	tr.forEach((x, j) => s >= x.de - 1e-4 && (i = j));
	// na chamada o relógio da cena é negativo e chega a 0 no fim: mesmo quadro do começo
	const sm = i === 5 ? s - T.fim : s;
	const m = MUNDO[i];
	U.uT.value = sm;
	U.uFog.value.set(m.fog);
	U.uDens.value = chave(s, tr[i].dens);
	const k = width / 1080;
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: m.fog}}>
			<ThreeCanvas width={width} height={height} gl={{antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'}} camera={{fov: 52, near: 0.1, far: 900}} style={{position: 'absolute', inset: 0}}>
				<Agua key={i} centro={m.c} topo={m.topo} meio={m.meio} fundo={m.fundo} />
				{i === 0 && <Oceano0 s={s} T={T} volta={false} />}
				{i === 1 && <Laboratorio s={s} T={T} />}
				{i === 2 && <Fundo s={s} T={T} />}
				{i === 3 && <Codigo s={s} T={T} />}
				{i === 4 && <Cacadores s={s} T={T} />}
				{i === 5 && <Oceano0 s={sm} T={T} volta />}
				<Diretor s={s} trechos={tr} />
			</ThreeCanvas>
			<div style={{position: 'absolute', width: 1080, height: 1920, transform: `scale(${k})`, transformOrigin: '0 0'}}>
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 46%, transparent 55%, rgba(1,4,16,.6) 100%), linear-gradient(rgba(1,6,22,.5), transparent 34%)'}} />
				{/* sombra atrás da legenda, para ler por cima do brilho */}
				{i < 5 && <div style={{position: 'absolute', left: 150, right: 150, top: 1270, height: 300, opacity: L((s - 0.1) / 0.4) * L((T.cta - s) / 0.3), background: 'radial-gradient(closest-side, rgba(1,8,30,.62) 0%, rgba(1,8,30,.5) 30%, rgba(1,8,30,.2) 65%, transparent 100%)'}} />}
				{([[T.lab, '#1fb8c8'], [T.ferida, '#28c8d0'], [T.seg, '#6a4ae0'], [T.so, '#c03aa0'], [T.cta, '#1fa8d0']] as [number, string][]).map(([t, c], j) => <Passagem key={j} s={s} t={t} c={c} sd={j * 10} />)}
				<Textos s={s} T={T} />
			</div>
		</div>
	);
};

// ---------------------------------------------------------------- âncoras e sons
export const cenasAgua = (b: Busca): Cena[] => {
	const i = (f: string) => b.say(f).inicio;
	const T: D = {
		morrer: b.at('morrer'), volta: b.at('volta'), menor: b.at('menor'), unha: b.at('unha'), final: i('E no final'), ponto: b.at('ponto'),
		lab: i('Itália') - 0.16, anos: b.at('anos'), dois: i('Dois estudantes'), criam: b.at('criam'), quando: i('Quando olham'), fundo: i('fundo está'), vieram: b.at('Vieram'),
		ferida: i('Ferida ou') - 0.16, encolhe: b.at('encolhe'), perde: b.at('perde'), afunda: b.at('afunda'), vira: i('Vira uma'), poucos: b.at('poucos'), pol2: i('pólipo de novo'),
		como: i('Como uma'), voltar: b.at('voltar'), lagarta: b.at('lagarta'), dali: b.at('dali'), brotam: b.at('brotam'),
		seg: i('O segredo') - 0.2, em22: i('Em dois mil'), acharam: b.at('acharam'), copias: b.at('cópias'), consertam: b.at('consertam'), agora: i('E agora'), dez: b.at('dezembro'), outro: b.at('outro'), mudando: b.at('mudando'), misterio: i('Mas o mistério'),
		so: i('Só que') - 0.18, invenc: b.at('invencível'), peixe: b.at('peixe'), come: b.at('come'), tart: i('Uma tartaruga'), tambem: b.at('também'), pode: i('Ela pode'), recomecar: b.at('recomeçar'), mas: i('mas não escapa'), escapa: b.at('escapa'),
		cta: i('Segue Histórias') - 0.12, handle: b.at('Motions'), porque: i('Porque agora'), fim: b.say('no mar').fim + 0.37,
	};
	const sons: [number, Som, number][] = [
		[0, 'impacto', 0.55], [T.morrer, 'apagao', 0.4], [T.volta, 'subida', 0.45], [T.menor - 0.1, 'pro_whoosh_curto', 0.45], [T.unha, 'pro_pouso', 0.5], [T.final + 0.4, 'coracao', 0.55], [T.ponto, 'boom', 0.55],
		[T.lab - 0.4, 'pro_whoosh', 0.55], [T.anos, 'pro_swipe', 0.4], [T.criam, 'pro_pop', 0.4], [T.quando, 'tictac', 0.5], [T.fundo + 0.1, 'pro_pop', 0.5], [T.fundo + 0.6, 'pro_pop', 0.4], [T.vieram, 'pro_whoosh_curto', 0.45],
		[T.ferida - 0.4, 'pro_whoosh', 0.55], [T.encolhe, 'pro_swipe', 0.45], [T.perde, 'vento', 0.4], [T.vira, 'pro_pouso', 0.55], [T.poucos, 'tictac', 0.45], [T.pol2, 'pro_pop', 0.55], [T.como, 'pro_whoosh_curto', 0.5], [T.voltar, 'pro_swipe', 0.45], [T.dali - 0.2, 'pro_whoosh_curto', 0.4], [T.brotam, 'subida', 0.4],
		[T.seg - 0.4, 'pro_whoosh', 0.55], [T.em22 + 0.1, 'impacto', 0.45], [T.acharam, 'pro_pulso', 0.5], [T.copias, 'pro_pop', 0.5], [T.consertam, 'pro_swipe', 0.45], [T.agora, 'pro_whoosh', 0.45], [T.mudando, 'pro_pop', 0.45], [T.misterio, 'apagao', 0.45],
		[T.so - 0.4, 'pro_whoosh', 0.55], [T.invenc, 'pro_swipe', 0.4], [T.peixe - 0.5, 'subida', 0.45], [T.come + 0.12, 'boom', 0.6], [T.tart, 'pro_whoosh_curto', 0.4], [T.tambem + 0.2, 'pro_pouso', 0.65], [T.recomecar, 'pro_pop', 0.45], [T.escapa, 'coracao', 0.6],
		[T.cta - 0.35, 'pro_whoosh', 0.5], [T.handle, 'pro_pop', 0.5], [T.porque, 'subida', 0.3],
	];
	const ok = sons.map(([em, som, ganho]) => ({em, som, ganho}));
	const base = {tipo: 'peca' as const, nome: 'aguaViva', modo: 'cheia' as const, dados: {T, mistura: true}, som: null, sai: 'corte' as const};
	return [
		{...base, de: 0, ate: T.cta, sons: ok.filter((x) => x.em < T.cta)} as Cena,
		{...base, de: T.cta, ate: T.fim, esconderLegenda: true, sons: ok.filter((x) => x.em >= T.cta)} as Cena,
	];
};

// tregua-1914 · orquestra: âncoras T na narração, câmera dos cinco mundos, textos neon, passagem de neve e sons.
// A câmera atravessa a luz de um mundo e sai no próximo. O último quadro é o primeiro (na chamada o tempo corre de -x até 0).
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {Busca} from '../../motor/palavras';
import type {Cena, Som} from '../../motor/plano';
import {anton, poppins} from '../../motor/tema';
import type {CenaPeca} from '../../pecas/peca';
import {AMARELO, D, Diretor, L, Trecho3D, V3, eo, rnd} from '../seca-1877/base';
import {AZEV, GELO, PINHO, VELA} from './kit';
import {Arvore0, Encontro, FIMX, HQ, Maquete, Ordem, Vespera, XM, XG} from './mundos';

const FOG = ['#08261e', '#05201a', '#08261e', '#3c5a48', '#071c18', '#08261e'];
const P0: V3 = [0.15, 1.95, 7.7], A0: V3 = [0, 1.75, 0];
const trechos = (T: D): Trecho3D[] => {
	const tr: [number, number, number, number, [number, V3, V3, number][]][] = [
		[0, 0, 0.022, 0.5, [
			[0, P0, A0, 50],
			[T.pararam, [0.7, 1.9, 7.1], [0, 1.75, 0], 50],
			[T.juntos, [-0.7, 1.95, 6.6], [0, 1.9, 0], 50],
			[T.aconteceu, [-1.1, 2.3, 8.2], [0, 1.9, -1], 50],
			[T.final, [0.3, 2.9, 10], [0, 1.9, -2], 50],
			[T.por, [0.8, 2.3, 7.8], [0, 1.9, -1], 50],
			[T.dez - 0.4, [0.2, 2.5, 5.4], [0, 2.3, -1.3], 50],
			[T.dez, [0, 2.9, 2.6], [0, 2.8, -1.3], 50],
		]],
		[T.dez, XM, 0.008, 0.5, [
			[T.dez, [-3, 9, 34], [0, 0.5, 0], 52],
			[T.dez + 1.1, [-2.5, 5, 30], [-0.6, 0, 0], 50],
			[T.soldados - 0.2, [-5.6, 1.4, 16], [-5.6, -0.4, 0], 50],
			[T.frio, [-7.6, -0.5, 6.6], [-7.1, -1.0, -1.4], 50],
			[T.entre - 0.15, [-6.6, -0.3, 7.0], [-6.6, -0.8, -1.4], 50],
			[T.entre + 0.75, [-2.2, 1.9, 10.5], [-1.6, 0.9, -1], 50],
			[T.ninguem + 0.1, [0.7, 1.9, 8.6], [0.1, 1.7, 0], 50],
			[T.papa + 0.2, [0.9, 3.6, 10.8], [0, 4.0, 0.5], 50],
			[T.papa + 1.1, [-0.7, 4.8, 9.8], [0, 5.0, 1], 50],
			[T.nao, [0.4, 5.1, 9.2], [0, 5.1, 1], 50],
			[T.mas - 0.35, [0.9, 4.9, 10.4], [0, 4.8, 1], 50],
			[T.mas, [0, 5.2, 4.4], [0, 5, 1], 50],
		]],
		[T.mas, 0, 0.02, 0.5, [
			[T.mas, [-1.5, 5.5, 0], [-1, 1.2, -15], 52],
			[T.mas + 0.8, [-2.4, 2.6, -6.4], [-1.4, 1.5, -15.5], 50],
			[T.velas, [-1.2, 2.1, -8.4], [-1.0, 1.4, -15.5], 50],
			[T.arvores + 0.4, [1.4, 2.1, -8.0], [0.8, 1.6, -15.5], 50],
			[T.cantar, [0.4, 2.0, -9.2], [0.1, 1.7, -16], 50],
			[T.do - 0.1, [0.3, 3.0, -7.2], [0.6, 2.2, -16], 52],
			[T.do + 0.55, [0.4, 3.9, -0.5], [13, 2.2, 0], 56],
			[T.britanicos + 0.35, [0, 2.9, 6.2], [0, 1.6, 16], 52],
			[T.cantando, [-0.5, 2.2, 8.2], [-0.1, 1.6, 16], 50],
			[T.eles - 0.4, [0.7, 2.1, 9.2], [0.1, 1.7, 16], 50],
			[T.eles, [0, 2.6, 12.4], [0, 2.3, 17], 50],
		]],
		[T.eles, 0, 0.012, 0.42, [
			[T.eles, [0, 5.4, 15], [0, 1.6, 0], 54],
			[T.saem + 0.7, [1.8, 2.4, 9], [0, 1.5, 0], 50],
			[T.apertam + 0.1, [0.9, 1.7, 5.0], [0, 1.5, 0], 50],
			[T.maos + 0.3, [-0.3, 1.65, 3.9], [0, 1.5, 0], 50],
			[T.trocam + 0.2, [-0.8, 1.85, 4.9], [0, 1.6, 0], 50],
			[T.bebida, [0.7, 1.8, 4.6], [0, 1.6, 0], 50],
			[T.botoes + 0.45, [-0.3, 1.85, 4.4], [0, 1.6, 0], 50],
			[T.relatos - 0.3, [0, 3.1, 8.6], [0, 1.4, 1.5], 52],
			[T.relatos + 0.45, [0.5, 2.5, 15.2], [0, 1.5, 7.6], 50],
			[T.futebol + 0.35, [-0.5, 2.5, 14.8], [0, 1.5, 7.6], 50],
			[T.cem + 0.1, [0, 6.6, 18], [0, 1.2, -2], 52],
			[T.so - 0.5, [0, 12.5, 21], [0, 0.5, -10], 54],
			[T.so, [0, 14, 17], [0, 2, -14], 54],
		]],
		[T.so, XG, 0.022, 0.5, [
			[T.so, [1.2, 5.2, 13], [0, 1.4, 0], 52],
			[T.so + 0.9, [1.6, 2.4, 8.6], [0, 1.5, 0], 50],
			[T.mortes, [0.6, 1.9, 6.9], [0, 1.5, 0], 50],
			[T.e2 - 0.1, [-0.9, 1.7, 6.3], [0, 1.4, 0], 50],
			[T.comand + 0.35, [HQ - 1.2, 3.1, 9], [HQ, 2.3, 0], 50],
			[T.horror, [HQ + 0.5, 2.7, 7.0], [HQ, 2.2, -0.8], 50],
			[T.veio + 0.2, [HQ + 0.6, 2.6, 6.9], [HQ, 2.4, 0], 50],
			[T.proib, [HQ - 0.35, 2.55, 6.5], [HQ, 2.5, 1], 50],
			[T.no - 0.25, [HQ + 0.5, 2.6, 6.1], [HQ, 2.45, 1], 50],
			[T.no + 0.6, [FIMX - 1.4, 3.0, 11.5], [FIMX, 2.6, 0], 50],
			[T.quase + 0.5, [FIMX + 0.7, 2.6, 9.8], [FIMX, 2.5, 0], 50],
			[T.a, [FIMX + 0.6, 2.9, 10.2], [FIMX, 3.2, -2], 50],
			[T.generais + 0.2, [FIMX - 0.4, 3.0, 9.4], [FIMX, 3.2, -3], 50],
			[T.veio2 + 0.45, [FIMX + 0.35, 1.5, 7.4], [FIMX, 0.75, 3.4], 50],
			[T.lama, [FIMX - 0.4, 1.35, 7.0], [FIMX, 0.8, 3.4], 50],
			[T.cta - 0.25, [FIMX - 0.2, 1.3, 6.2], [FIMX, 0.8, 3.4], 50],
			[T.cta, [FIMX, 0.9, 4.9], [FIMX, 0.7, 3.4], 50],
		]],
		[T.cta, 0, 0.022, 0.5, [
			[T.cta, [0, 2.5, 3.6], [0, 2.3, -1.3], 50],
			[T.cta + 1.1, [-1.5, 2.5, 9.2], [0, 2.3, 0], 50],
			[T.fim - 1.4, [-1, 2.2, 8.8], [0, 2.1, 0], 50],
			[T.fim, P0, A0, 50],
		]],
	];
	return tr.map(([de, o, d, bloom, ks], i) => ({de, fog: FOG[i], dens: [[de, d]], bloom, ks: ks.map(([t, p, a, f]) => ({t, p: [p[0] + o, p[1], p[2]], a: [a[0] + o, a[1], a[2]], f}))}));
};

// ---------------------------------------------------------------- textos neon
const brilhoTxt = (c: string) => `0 0 10px ${c}, 0 0 30px ${c}, 0 0 70px ${c}, 0 6px 26px rgba(0,14,10,.9)`;
const Neon: React.FC<{s: number; de: number; ate: number; topo?: number; tam: number; cor: string; children: React.ReactNode; cima?: string; baixo?: string}> = ({s, de, ate, topo = 230, tam, cor, children, cima, baixo}) => {
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.3), sai = L((ate - s) / 0.16), sub: React.CSSProperties = {fontFamily: poppins, fontWeight: 800, fontSize: 46, letterSpacing: '0.12em', lineHeight: 1.3};
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top: topo, textAlign: 'center', fontFamily: anton, fontSize: tam, lineHeight: 1.08, letterSpacing: '0.01em', color: '#fbfff8', opacity: k * sai, transform: `translateY(${(1 - k) * 46}px) scale(${0.9 + 0.1 * k + (s - de) * 0.01})`, textShadow: brilhoTxt(cor)}}>
			{cima && <div style={sub}>{cima}</div>}
			{children}
			{baixo && <div style={sub}>{baixo}</div>}
		</div>
	);
};
const Capitulo: React.FC<{s: number; de: number; n: number; nome: string; cor: string}> = ({s, de, n, nome, cor}) => {
	const ate = de + 1.55;
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.4), sai = L((ate - s) / 0.2);
	return (
		<div style={{position: 'absolute', top: 215, left: 0, right: 0, textAlign: 'center', opacity: k * sai, fontFamily: poppins, textShadow: '0 3px 16px rgba(0,0,0,.85)'}}>
			<div style={{fontWeight: 700, fontSize: 34, letterSpacing: '0.32em', color: '#fff', marginRight: '-0.32em'}}>CAPÍTULO {n}</div>
			<div style={{height: 5, width: 380 * k, margin: '14px auto', borderRadius: 3, background: cor, boxShadow: `0 0 18px ${cor}`}} />
			<div style={{fontWeight: 900, fontSize: 60, letterSpacing: '0.05em', color: cor, textShadow: `0 0 24px ${cor}, 0 3px 16px rgba(0,0,0,.85)`}}>{nome}</div>
		</div>
	);
};
const Gancho: React.FC<{op: number}> = ({op}) => op <= 0 ? null : (
	<div style={{position: 'absolute', top: 220, width: '100%', textAlign: 'center', opacity: op, color: '#fbfff8'}}>
		<div style={{fontFamily: poppins, fontWeight: 800, fontSize: 54, letterSpacing: '0.1em', textShadow: `0 0 22px ${AZEV}, 0 4px 18px #000`}}>NATAL DE 1914</div>
		<div style={{fontFamily: anton, fontSize: 232, lineHeight: 1.12, textShadow: brilhoTxt(AZEV)}}>INIMIGOS</div>
	</div>
);
const Textos: React.FC<{s: number; T: D}> = ({s, T}) => {
	const cta = eo((s - T.cta - 0.12) / 0.4), ctaSai = L((T.fim - 0.36 - s) / 0.25);
	const toque = Math.max(0, Math.sin(L((s - T.handle) / 0.35) * Math.PI));
	return (
		<>
			<Gancho op={s < 5 ? L((T.cantaram - 0.1 - s) / 0.16) : L((s - T.fim + 0.34) / 0.28)} />
			<Neon s={s} de={T.cantaram - 0.05} ate={T.aconteceu - 0.1} tam={200} cor={VELA}>CANTARAM<br />JUNTOS</Neon>
			<Neon s={s} de={T.aconteceu} ate={T.final - 0.2} tam={210} cor={PINHO} cima="ACONTECEU">DE VERDADE</Neon>
			<Neon s={s} de={T.final - 0.12} ate={T.dez - 0.1} tam={150} cor={AZEV} cima="NO FINAL: POR QUE">QUASE NÃO<br />SE REPETIU</Neon>
			<Capitulo s={s} de={T.dez + 0.12} n={1} nome="A TRINCHEIRA" cor={PINHO} />
			<Neon s={s} de={T.catorze - 0.55} ate={T.soldados + 0.35} topo={425} tam={270} cor={AZEV} baixo="DEZEMBRO">1914</Neon>
			<Neon s={s} de={T.frio - 0.1} ate={T.entre - 0.1} tam={260} cor={GELO} baixo="NAS TRINCHEIRAS">FRIO</Neon>
			<Neon s={s} de={T.papa} ate={T.gov - 0.08} tam={140} cor={VELA} cima="O PAPA PEDIU">UMA TRÉGUA</Neon>
			<Neon s={s} de={T.gov} ate={T.mas - 0.05} tam={150} cor={AZEV} cima="OS GOVERNOS">NÃO FIZERAM</Neon>
			<Capitulo s={s} de={T.mas + 0.12} n={2} nome="A VÉSPERA" cor={VELA} />
			<Neon s={s} de={T.velas - 0.1} ate={T.cantar - 0.6} tam={s > T.arvores - 0.05 ? 170 : 250} cor={VELA}>{s > T.arvores - 0.05 ? <>VELAS E<br />ÁRVORES</> : 'VELAS'}</Neon>
			<Neon s={s} de={T.cantar - 0.5} ate={T.do + 0.1} tam={190} cor={VELA} cima="OS ALEMÃES">CANTAM</Neon>
			<Neon s={s} de={T.britanicos - 0.05} ate={T.eles - 0.08} tam={s > T.cantando - 0.05 ? 165 : 165} cor={PINHO} cima="OS BRITÂNICOS">{s > T.cantando - 0.05 ? 'CANTAM TAMBÉM' : 'RESPONDEM'}</Neon>
			<Capitulo s={s} de={T.eles + 0.12} n={3} nome="O ENCONTRO" cor={AMARELO} />
			<Neon s={s} de={T.apertam + 0.4} ate={T.trocam - 0.1} tam={165} cor={VELA}>APERTO<br />DE MÃOS</Neon>
			<Neon s={s} de={T.cigarros - 0.08} ate={T.bebida - 0.12} tam={210} cor={AZEV}>CIGARROS</Neon>
			<Neon s={s} de={T.bebida - 0.05} ate={T.botoes - 0.15} tam={230} cor={PINHO}>BEBIDA</Neon>
			<Neon s={s} de={T.botoes - 0.08} ate={T.relatos - 0.2} tam={230} cor={VELA} baixo="DO UNIFORME">BOTÕES</Neon>
			<Neon s={s} de={T.relatos - 0.05} ate={T.cerca} tam={220} cor={PINHO} cima="HÁ RELATOS DE">FUTEBOL</Neon>
			<Neon s={s} de={T.cem - 0.1} ate={T.so - 0.08} tam={230} cor={VELA} cima="CERCA DE" baixo="SOLDADOS">100 MIL</Neon>
			<Capitulo s={s} de={T.so + 0.12} n={4} nome="A ORDEM" cor={AZEV} />
			<Neon s={s} de={T.mortes - 0.15} ate={T.e2 + 0.05} tam={150} cor={AZEV} cima="NÃO VALEU">EM TODO LUGAR</Neon>
			<Neon s={s} de={T.horror - 0.1} ate={T.veio - 0.05} tam={150} cor={AZEV} cima="OS COMANDANTES">HORRORIZADOS</Neon>
			<Neon s={s} de={T.proib + 0.25} ate={T.no - 0.08} tam={175} cor={AZEV} cima="COM O INIMIGO">NADA DE AMIZADE</Neon>
			<Neon s={s} de={T.quase - 0.05} ate={T.a - 0.12} tam={165} cor={GELO} cima="NO ANO SEGUINTE">QUASE NADA</Neon>
			<Neon s={s} de={T.a + 0.1} ate={T.veio2 - 0.1} tam={150} cor={AZEV} cima="NÃO VEIO">DOS GENERAIS</Neon>
			<Neon s={s} de={T.veio2 + 0.05} ate={T.cta - 0.1} tam={170} cor={VELA} cima="VEIO DE QUEM">ESTAVA<br />NA LAMA</Neon>
			{s > T.cta && ctaSai > 0 && (
				<div style={{position: 'absolute', inset: 0, opacity: cta * ctaSai}}>
					<div style={{position: 'absolute', top: 215, width: '100%', textAlign: 'center', fontFamily: anton, fontSize: 210, lineHeight: 1, color: '#fbfff8', textShadow: brilhoTxt(PINHO)}}>SEGUE</div>
					<div style={{position: 'absolute', top: 465, left: 60, right: 60, height: 148, borderRadius: 74, background: AMARELO, boxShadow: `0 0 ${36 + 50 * toque}px ${AMARELO}`, transform: `scale(${(0.8 + 0.2 * cta) * (1 + 0.06 * toque)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: poppins, fontWeight: 900, fontSize: 68, letterSpacing: '-0.01em', color: '#06201a'}}>@historiascommotions</div>
					<div style={{position: 'absolute', top: 640, width: '100%', textAlign: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 54, color: '#fff', textShadow: '0 4px 18px #000, 0 0 30px #000'}}>pra ver a próxima história</div>
				</div>
			)}
		</>
	);
};
// passagem: uma rajada de flocos cruza a tela enquanto a luz do mundo a enche
const Passagem: React.FC<{s: number; t: number; c: string; sd: number}> = ({s, t, c, sd}) => {
	const u = s - t;
	if (u < -0.55 || u > 0.65) return null;
	const o = u < 0 ? L(1 + u / 0.24) : L(1 - u / 0.36);
	return (
		<>
			<div style={{position: 'absolute', inset: 0, opacity: o * o * (3 - 2 * o), background: `radial-gradient(circle at 50% 46%, #fffdf0 0%, ${c} 46%, ${c} 100%)`}} />
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				{Array.from({length: 60}).map((_, i) => {
					const r = 12 + Math.pow(rnd(i, sd), 2) * 74, k = (u + 0.55) / 1.2, x = -500 + k * (1700 + rnd(i, sd + 1) * 900) + (rnd(i, sd + 2) - 0.5) * 1300, y = rnd(i, sd + 3) * 2200 - 350 + k * 420 + Math.sin(u * 8 + i) * 30;
					return <g key={i} transform={`translate(${x} ${y}) rotate(${u * 240 * (rnd(i, 4) - 0.3) + i * 20})`} stroke="#f4fffb" strokeWidth={2 + r * 0.07} strokeLinecap="round" fill="none" opacity={0.9 * L((u + 0.55) / 0.15) * L((0.65 - u) / 0.2)}>{[0, 60, 120].map((a) => <path key={a} transform={`rotate(${a})`} d={`M 0 ${-r} V ${r} M ${-r * 0.26} ${-r * 0.86} L 0 ${-r * 0.56} L ${r * 0.26} ${-r * 0.86} M ${-r * 0.26} ${r * 0.86} L 0 ${r * 0.56} L ${r * 0.26} ${r * 0.86}`} />)}</g>;
				})}
			</svg>
		</>
	);
};

export const tregua1914: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const s = cena.de + frame / fps;
	const T = (cena.dados as {T: D}).T;
	const tr = trechos(T);
	let i = 0;
	tr.forEach((x, j) => s >= x.de - 1e-4 && (i = j));
	// na chamada o relógio da cena é negativo e chega a 0 no fim: mesmo quadro do começo
	const sm = i === 5 ? s - T.fim : s;
	const k = width / 1080;
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: FOG[i]}}>
			<ThreeCanvas width={width} height={height} gl={{antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'}} camera={{fov: 52, near: 0.1, far: 900}} style={{position: 'absolute', inset: 0}}>
				<React.Fragment key={i}>
					{i === 0 && <Arvore0 s={s} T={T} volta={false} />}
					{i === 1 && <Maquete s={s} T={T} />}
					{i === 2 && <Vespera s={s} T={T} />}
					{i === 3 && <Encontro s={s} T={T} />}
					{i === 4 && <Ordem s={s} T={T} />}
					{i === 5 && <Arvore0 s={sm} T={T} volta />}
				</React.Fragment>
				<Diretor s={s} trechos={tr} />
			</ThreeCanvas>
			<div style={{position: 'absolute', width: 1080, height: 1920, transform: `scale(${k})`, transformOrigin: '0 0'}}>
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 46%, transparent 55%, rgba(0,10,8,.55) 100%), linear-gradient(rgba(0,16,12,.55), transparent 34%)'}} />
				{/* sombra atrás da legenda, para ler por cima da neve */}
				{i < 5 && <div style={{position: 'absolute', left: 150, right: 150, top: 1270, height: 300, opacity: L((s - 0.1) / 0.4) * L((T.cta - s) / 0.3), background: 'radial-gradient(closest-side, rgba(0,18,14,.66) 0%, rgba(0,18,14,.52) 30%, rgba(0,18,14,.2) 65%, transparent 100%)'}} />}
				{([[T.dez, '#2fa888'], [T.mas, '#ffa850'], [T.eles, '#ffb870'], [T.so, '#c8483a'], [T.cta, '#ffb050']] as [number, string][]).map(([t, c], j) => <Passagem key={j} s={s} t={t} c={c} sd={j * 10} />)}
				<Textos s={s} T={T} />
			</div>
		</div>
	);
};

// ---------------------------------------------------------------- âncoras e sons
export const cenasTregua = (b: Busca): Cena[] => {
	const i = (f: string) => b.say(f).inicio;
	const T: D = {
		pararam: b.at('pararam'), cantaram: b.at('cantaram'), juntos: b.at('juntos'), aconteceu: b.at('Aconteceu'), final: i('E no final'), por: i('por que isso'), repetiu: b.at('repetiu'),
		dez: i('Dezembro de') - 0.16, catorze: b.at('catorze'), soldados: i('Soldados passam'), frio: b.at('frio'), entre: i('Entre os'), ninguem: b.at('ninguém'), papa: i('O papa'), gov: i('Os governos'), nao: i('não fizeram'),
		mas: i('Mas na') - 0.16, acendem: b.at('acendem'), velas: b.at('velas'), arvores: b.at('árvores'), cantar: b.at('cantar'), do: i('Do outro'), britanicos: b.at('britânicos'), respondem: b.at('respondem'), cantando: b.at('cantando'),
		eles: i('Eles saem') - 0.14, saem: b.at('saem'), apertam: b.at('apertam'), maos: b.at('mãos'), trocam: b.at('Trocam'), cigarros: b.at('cigarros'), bebida: b.at('bebida'), botoes: b.at('botões'), relatos: i('Há relatos'), futebol: b.at('futebol'), cerca: i('Cerca de'), cem: i('cem mil'),
		so: i('Só que') - 0.18, mortes: b.at('mortes'), e2: i('E os comandantes'), comand: b.at('comandantes'), horror: b.at('horrorizados'), veio: i('Veio a ordem'), proib: b.at('proibido'), no: i('No ano'), quase: i('quase ninguém'), a: i('A trégua'), generais: b.at('generais'), veio2: i('Veio de quem'), lama: b.at('lama'),
		cta: i('Segue Histórias') - 0.12, handle: b.at('Motions'), porque: i('Porque'), fim: b.say('uma noite').fim + 0.34,
	};
	const sons: [number, Som, number][] = [
		[0, 'impacto', 0.5], [T.pararam, 'apagao', 0.45], [T.cantaram, 'subida', 0.4], [T.aconteceu, 'pro_pouso', 0.45], [T.final, 'pro_whoosh_curto', 0.4], [T.repetiu, 'vento', 0.55],
		[T.dez - 0.4, 'pro_whoosh', 0.5], [T.catorze - 0.5, 'pro_pouso', 0.5], [T.soldados, 'pro_whoosh_curto', 0.4], [T.frio, 'vento', 0.55], [T.entre, 'pro_swipe', 0.4], [T.ninguem - 0.35, 'pro_pouso', 0.5], [T.papa, 'pro_frase', 0.4], [T.nao, 'carimbo', 0.55],
		[T.mas - 0.4, 'pro_whoosh', 0.5], [T.acendem, 'pro_pop', 0.35], [T.velas, 'pro_pop', 0.35], [T.arvores, 'pro_pop', 0.4], [T.cantar - 0.4, 'subida', 0.35], [T.do, 'pro_whoosh', 0.45], [T.respondem, 'pro_pop', 0.35], [T.cantando - 0.1, 'subida', 0.3],
		[T.eles - 0.4, 'pro_whoosh', 0.5], [T.apertam + 0.05, 'pro_pouso', 0.6], [T.cigarros, 'pro_swipe', 0.4], [T.bebida, 'pro_swipe', 0.4], [T.botoes, 'pro_swipe', 0.4], [T.relatos - 0.3, 'pro_whoosh_curto', 0.4], [T.relatos + 0.65, 'pro_pouso', 0.55], [T.relatos + 1.5, 'pro_pouso', 0.5], [T.cem - 0.2, 'subida', 0.45],
		[T.so - 0.4, 'pro_whoosh', 0.5], [T.mortes, 'coracao', 0.55], [T.comand - 0.1, 'pro_whoosh_curto', 0.45], [T.horror, 'impacto', 0.45], [T.veio, 'pro_frase', 0.4], [T.proib, 'carimbo', 0.65], [T.no, 'pro_whoosh_curto', 0.45], [T.quase, 'vento', 0.55], [T.a, 'pro_whoosh_curto', 0.35], [T.generais + 0.1, 'apagao', 0.45], [T.veio2 + 0.1, 'pro_pop', 0.4], [T.veio2 + 0.4, 'subida', 0.35],
		[T.cta - 0.35, 'pro_whoosh', 0.45], [T.handle, 'pro_pop', 0.45], [T.porque, 'subida', 0.3],
	];
	const ok = sons.map(([em, som, ganho]) => ({em, som, ganho}));
	const base = {tipo: 'peca' as const, nome: 'tregua1914', modo: 'cheia' as const, dados: {T, mistura: true}, som: null, sai: 'corte' as const};
	return [
		{...base, de: 0, ate: T.cta, sons: ok.filter((x) => x.em < T.cta)} as Cena,
		{...base, de: T.cta, ate: T.fim, esconderLegenda: true, sons: ok.filter((x) => x.em >= T.cta)} as Cena,
	];
};

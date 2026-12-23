// danca-1518 · orquestra: âncoras T na narração, câmera dos cinco mundos, textos neon, passagem de vitral e sons.
// O último quadro é o primeiro (na chamada o relógio da cena corre de -x até 0).
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {Busca} from '../../motor/palavras';
import type {Cena, Som} from '../../motor/plano';
import {anton, poppins} from '../../motor/tema';
import type {CenaPeca} from '../../pecas/peca';
import {AMARELO, D, Diretor, L, Trecho3D, V3, eo, rnd} from '../seca-1877/base';
import {COBRE, LINHO, RUBI, VITRAL} from './kit';
import {CURA, Causa, Cidade, FIOS, LUTO, Mercado, NAVE, ONDA, Rua, Santuario, TRIO, X1, X2, X3, X4, carroX} from './mundos';

const FOG = ['#3a0f1e', '#3a0f1e', '#3c101c', '#3a0f22', '#2c0a18', '#3a0f1e'];
const P0: V3 = [0.1, 1.5, 5.6], A0: V3 = [0, 1.42, 0];
const trechos = (T: D): Trecho3D[] => {
	const cx = (t: number) => carroX(t, T);
	const tr: [number, number, number, number, [number, V3, V3, number][]][] = [
		[0, 0, 0.016, 0.45, [
			[0, P0, A0, 50],
			[T.dancar, [0.7, 1.3, 5.0], [0, 1.4, 0], 50],
			[T.nao, [-0.5, 1.4, 4.7], [0, 1.42, 0], 50],
			[T.semanas, [-0.9, 2.0, 6.0], [0, 1.5, -0.5], 50],
			[T.centenas, [0.2, 3.9, 8.8], [0, 1.5, -2.5], 52],
			[T.final, [0.9, 4.0, 9.0], [0, 1.7, -2.5], 52],
			[T.causado, [0.2, 2.6, 7.0], [0, 1.8, -1.5], 50],
			[T.est, [0, 3.6, 3.6], [0, 4.4, -6], 50],
		]],
		[T.est, X1, 0.006, 0.45, [
			[T.est, [-10, 30, 48], [0, 2, 0], 50],
			[T.est + 1.2, [-5, 23, 41], [0, 3, 0], 50],
			[T.quinhentos, [3, 17, 32], [0, 3.5, 0], 50],
			[T.frau, [1.5, 5.4, 11.5], [0, 2.1, 0], 50],
			[T.sozinha, [-0.6, 2.8, 7.6], [0, 2.0, 0], 50],
			[T.sem + 0.3, [0.4, 2.3, 7.0], [0, 2.2, 0], 50],
			[T.cair, [0.5, 1.8, 6.2], [0, 0.95, 0], 50],
			[T.outro, [-0.5, 1.9, 6.4], [0, 1.1, 0], 50],
			[T.recomeca + 0.2, [-0.9, 2.2, 7.2], [0, 2.0, 0], 50],
			[T.trinta, [0.8, 4.6, 10.8], [0, 1.6, 0], 50],
			[T.mes + 0.4, [2.0, 8.5, 16.5], [0, 1.4, 0], 50],
			[T.quatro, [-1.5, 15, 23], [0, 0.6, -0.5], 50],
			[T.a - 0.3, [-2.5, 15, 22], [0, 0.4, -0.5], 50],
			[T.a, [-1.5, 11, 15], [0, 0.4, -1], 50],
		]],
		[T.a, X2, 0.014, 0.45, [
			[T.a, [CURA + 0.6, 4.6, 11.5], [CURA, 2.8, -1], 52],
			[T.a + 0.8, [CURA + 0.6, 2.2, 8.2], [CURA, 2.35, 0], 50],
			[T.dmais, [CURA - 0.3, 2.3, 7.7], [CURA, 2.35, 0], 50],
			[T.mont - 0.15, [CURA + 0.3, 2.4, 7.4], [CURA, 2.4, 0], 50],
			[T.mont - 0.02, [CURA, 2.8, 3.6], [CURA, 2.7, -0.5], 50],
			[T.mont, [2.2, 5.2, 14.5], [0, 2.7, -2], 50],
			[T.pagaram + 0.3, [0.9, 3.6, 8.2], [0, 2.7, -2], 50],
			[T.musicos + 0.3, [-0.5, 3.1, 6.6], [0, 2.7, -2], 50],
			[T.so + 0.1, [-0.7, 3.9, 9.4], [0, 2.4, -1.5], 50],
			[T.ha - 0.25, [0.6, 6.6, 14.6], [0, 1.9, 0], 50],
			[T.ha - 0.02, [0.3, 5.0, 9.5], [0, 2.4, -2], 50],
			[T.ha, [LUTO - 1.2, 3.2, 9.5], [LUTO, 1.3, -0.5], 50],
			[T.mortes + 0.4, [LUTO + 0.5, 1.6, 5.8], [LUTO, 0.9, -0.5], 50],
			[T.ninguem + 0.3, [LUTO + 0.6, 2.2, 7.4], [LUTO, 1.7, -1.5], 50],
			[T.entao - 0.3, [LUTO - 0.3, 2.4, 6.8], [LUTO, 2.0, -2], 50],
			[T.entao, [LUTO, 2.8, 3.4], [LUTO, 2.8, -4], 50],
		]],
		[T.entao, X3, 0.0075, 0.45, [
			[T.entao, [-4, 3.4, 13.5], [-4, 3.1, 0], 52],
			[T.proib + 0.1, [-3.7, 3.1, 9.6], [-3.9, 3.0, 0], 50],
			[T.lev - 0.05, [-4, 2.9, 10], [-4, 2.8, 0], 50],
			[T.lev + 0.6, [cx(T.lev + 0.6) + 1.6, 2.6, 11.5], [cx(T.lev + 0.6) + 1.2, 2.5, -2], 50],
			[T.sant, [cx(T.sant) + 1.8, 2.9, 12.8], [cx(T.sant) + 1.4, 4.2, -6], 52],
			[T.la - 0.5, [3.4, 7.5, 6], [3, 11, -30], 50],
			[T.la - 0.02, [3, 15.4, -18], [3, 16.5, -34], 50],
			[T.la + 0.0, [NAVE + 0.4, 5.6, 11.6], [NAVE, 5.2, -4], 52],
			[T.la + 0.8, [NAVE - 0.7, 3.0, 8.8], [NAVE, 2.7, 0], 50],
			[T.verm, [NAVE + 0.6, 2.5, 7.0], [NAVE, 2.2, 2], 50],
			[T.e, [NAVE + 0.3, 2.6, 7.6], [NAVE, 2.4, 0], 50],
			[T.surto, [NAVE - 0.6, 3.0, 10.6], [NAVE, 3.2, -1], 52],
			[T.foi - 0.4, [NAVE, 3.8, 11.2], [NAVE, 4.6, -3], 52],
			[T.foi, [NAVE, 6.6, 1.5], [NAVE, 7.2, -6], 50],
		]],
		[T.foi, X4, 0.012, 0.45, [
			[T.foi, [-1.2, 6.8, 11], [0, 5.6, 0], 50],
			[T.fungo - 0.1, [1.0, 5.3, 8.0], [0, 5.3, 0], 50],
			[T.fungo + 0.8, [0.2, 5.1, 6.2], [0, 5.2, 0], 50],
			[T.hist, [-1.0, 5.4, 7.2], [0, 5.3, 0], 50],
			[T.rej + 0.2, [0, 5.2, 8.4], [0, 5.2, 0], 50],
			[T.para - 0.15, [0.6, 5.2, 9.2], [0, 5.1, 0], 50],
			[T.para + 0.55, [ONDA - 1.0, 4.2, 9.2], [ONDA, 1.4, 0], 50],
			[T.histeria + 0.5, [ONDA + 0.6, 8.4, 14], [ONDA, 0.9, 0], 50],
			[T.um - 0.1, [ONDA + 1.4, 9.8, 15.5], [ONDA, 0.7, 0], 50],
			[T.fome - 0.1, [TRIO - 5.0, 2.5, 5.4], [TRIO - 4.7, 1.0, 0], 50],
			[T.fome + 0.3, [TRIO - 4.4, 2.5, 5.2], [TRIO - 4.6, 1.0, 0], 50],
			[T.doente + 0.12, [TRIO - 0.3, 2.6, 5.6], [TRIO, 1.0, 0], 50],
			[T.doente + 0.5, [TRIO + 0.3, 2.6, 5.4], [TRIO + 0.1, 1.0, 0], 50],
			[T.medo + 0.1, [TRIO + 5.0, 1.5, 8.6], [TRIO + 5.3, 2.9, -1], 50],
			[T.sao, [TRIO + 5.7, 1.3, 9.0], [TRIO + 5.3, 3.4, -1], 52],
			[T.ning - 0.25, [TRIO + 5.4, 1.6, 8.4], [TRIO + 5.4, 3.4, -1], 52],
			[T.ning + 0.4, [FIOS - 0.8, 2.3, 8.4], [FIOS, 1.7, 0], 50],
			[T.dan - 0.1, [FIOS + 0.5, 2.0, 7.4], [FIOS, 1.7, 0], 50],
			[T.medo2 + 0.1, [FIOS + 0.2, 2.4, 15.6], [FIOS, 5.5, -3], 54],
			[T.cta - 0.25, [FIOS, 2.4, 16], [FIOS, 5.6, -3], 54],
			[T.cta, [FIOS, 3.4, 11], [FIOS, 6.2, -5], 54],
		]],
		[T.cta, 0, 0.016, 0.45, [
			[T.cta, [0.4, 5.4, 10], [0, 2.8, -4], 50],
			[T.cta + 1.1, [-0.9, 3.4, 8.4], [0, 1.8, -1], 50],
			[T.fim - 1.5, [-0.6, 2.2, 6.8], [0, 1.6, 0], 50],
			[T.fim, P0, A0, 50],
		]],
	];
	return tr.map(([de, o, d, bloom, ks], i) => ({de, fog: FOG[i], dens: [[de, d]], bloom, ks: ks.map(([t, p, a, f]) => ({t, p: [p[0] + o, p[1], p[2]], a: [a[0] + o, a[1], a[2]], f}))}));
};
// cenários longe um do outro dentro do mesmo mundo: a câmera troca pelo clarão de vitral, sem varrer o espaço entre eles
const separa = (tr: Trecho3D[], T: D): Trecho3D[] => ([[T.mont, 0.014], [T.ha, 0.014], [T.la, 0.018]] as [number, number][]).reduce((l, [t, d]) => l.flatMap((x, i) => x.de < t && (l[i + 1]?.de ?? 1e9) > t ? [{...x, ks: x.ks.filter((k) => k.t < t - 0.01)}, {...x, de: t, dens: [[t, d]] as [number, number][], ks: x.ks.filter((k) => k.t >= t - 0.01)}] : [x]), tr);

// ---------------------------------------------------------------- textos neon
const brilhoTxt = (c: string) => `0 0 10px ${c}, 0 0 30px ${c}, 0 0 70px ${c}, 0 6px 26px rgba(20,2,8,.9)`;
const Neon: React.FC<{s: number; de: number; ate: number; topo?: number; tam: number; cor: string; children: React.ReactNode; cima?: string; baixo?: string}> = ({s, de, ate, topo = 230, tam, cor, children, cima, baixo}) => {
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.3), sai = L((ate - s) / 0.16), sub: React.CSSProperties = {fontFamily: poppins, fontWeight: 800, fontSize: 46, letterSpacing: '0.12em', lineHeight: 1.3};
	// a palavra entra balançando, no passo da dança
	const bal = Math.sin((s - de) * 5.9) * 1.6 * Math.exp(-(s - de) * 1.4);
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top: topo, textAlign: 'center', fontFamily: anton, fontSize: tam, lineHeight: 1.08, letterSpacing: '0.01em', color: '#fff8f4', opacity: k * sai, transform: `translateY(${(1 - k) * 46}px) rotate(${bal}deg) scale(${0.9 + 0.1 * k + (s - de) * 0.01})`, textShadow: brilhoTxt(cor)}}>
			{cima && <div style={{...sub, marginBottom: 20}}>{cima}</div>}
			{children}
			{baixo && <div style={sub}>{baixo}</div>}
		</div>
	);
};
const Capitulo: React.FC<{s: number; de: number; ate?: number; n: number; nome: string; cor: string}> = ({s, de, ate = de + 1.5, n, nome, cor}) => {
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.4), sai = L((ate - s) / 0.2);
	return (
		<div style={{position: 'absolute', top: 215, left: 0, right: 0, textAlign: 'center', opacity: k * sai, fontFamily: poppins, textShadow: '0 3px 16px rgba(0,0,0,.85)'}}>
			<div style={{fontWeight: 700, fontSize: 34, letterSpacing: '0.32em', color: '#fff', marginRight: '-0.32em'}}>CAPÍTULO {n}</div>
			<div style={{height: 5, width: 380 * k, margin: '14px auto', borderRadius: 3, background: cor, boxShadow: `0 0 18px ${cor}`}} />
			<div style={{fontWeight: 900, fontSize: 60, letterSpacing: '0.05em', color: '#fff8f4', textShadow: brilhoTxt(cor)}}>{nome}</div>
		</div>
	);
};
const Gancho: React.FC<{op: number}> = ({op}) => op <= 0 ? null : (
	<div style={{position: 'absolute', top: 220, width: '100%', textAlign: 'center', opacity: op, color: '#fff8f4'}}>
		<div style={{fontFamily: poppins, fontWeight: 800, fontSize: 54, letterSpacing: '0.1em', textShadow: `0 0 22px ${RUBI}, 0 4px 18px #000`}}>1518: ELA COMEÇOU A</div>
		<div style={{fontFamily: anton, fontSize: 250, lineHeight: 1.12, textShadow: brilhoTxt(RUBI)}}>DANÇAR</div>
	</div>
);
const Textos: React.FC<{s: number; T: D}> = ({s, T}) => {
	const cta = eo((s - T.cta - 0.12) / 0.4), ctaSai = L((T.fim - 0.36 - s) / 0.25);
	const toque = Math.max(0, Math.sin(L((s - T.handle) / 0.35) * Math.PI));
	const n400 = Math.round(30 + 370 * eo((s - T.mes - 0.3) / (T.quatro - T.mes)));
	return (
		<>
			<Gancho op={s < 5 ? L((T.nao - 0.08 - s) / 0.16) : L((s - T.fim + 0.34) / 0.28)} />
			<Neon s={s} de={T.nao - 0.03} ate={T.semanas - 0.08} tam={210} cor={RUBI} cima="E NÃO">PAROU MAIS</Neon>
			<Neon s={s} de={T.semanas} ate={T.final - 0.12} tam={s > T.centenas - 0.05 ? 240 : 150} cor={COBRE} cima={s > T.centenas - 0.05 ? 'ERAM' : undefined}>{s > T.centenas - 0.05 ? 'CENTENAS' : <>SEMANAS<br />DEPOIS</>}</Neon>
			<Neon s={s} de={T.final - 0.04} ate={T.est - 0.1} tam={170} cor={VITRAL} cima="NO FINAL">O QUE<br />CAUSOU ISSO?</Neon>
			<Capitulo s={s} de={T.est + 0.12} ate={T.julho + 0.15} n={1} nome="A RUA" cor={COBRE} />
			<Neon s={s} de={T.julho + 0.2} ate={T.frau - 0.05} tam={270} cor={RUBI} cima="ESTRASBURGO" baixo="JULHO">1518</Neon>
			<Neon s={s} de={T.frau} ate={T.sem - 0.08} tam={135} cor={COBRE}>FRAU TROFFEA</Neon>
			<Neon s={s} de={T.sem} ate={T.ate - 0.1} tam={190} cor={VITRAL}>SEM MÚSICA</Neon>
			<Neon s={s} de={T.ate} ate={T.outro - 0.08} tam={220} cor={RUBI} cima="DANÇA">ATÉ CAIR</Neon>
			<Neon s={s} de={T.outro} ate={T.poucos - 0.08} tam={200} cor={COBRE} cima="NO OUTRO DIA">RECOMEÇA</Neon>
			<Neon s={s} de={T.poucos + 0.1} ate={T.mes - 0.05} tam={300} cor={VITRAL} cima="EM POUCOS DIAS">+30</Neon>
			<Neon s={s} de={T.mes + 0.05} ate={T.a - 0.08} tam={330} cor={RUBI} cima="EM UM MÊS, CERCA DE" baixo="SEGUNDO OS RELATOS">{n400}</Neon>
			<Capitulo s={s} de={T.a + 0.12} ate={T.dmais - 0.05} n={2} nome="A CURA" cor={VITRAL} />
			<Neon s={s} de={T.dmais} ate={T.mont - 0.1} tam={185} cor={RUBI} cima="A ORDEM:">DANÇAR MAIS</Neon>
			<Neon s={s} de={T.mont} ate={T.musicos - 0.12} tam={250} cor={COBRE}>PALCOS</Neon>
			<Neon s={s} de={T.musicos - 0.05} ate={T.so - 0.08} tam={250} cor={VITRAL}>MÚSICOS</Neon>
			<Neon s={s} de={T.so} ate={T.ha - 0.1} tam={250} cor={RUBI}>SÓ PIOROU</Neon>
			<Neon s={s} de={T.ha + 0.1} ate={T.ninguem - 0.08} tam={250} cor={RUBI} cima="HÁ RELATOS DE">MORTES</Neon>
			<Neon s={s} de={T.ninguem} ate={T.entao - 0.08} tam={200} cor={LINHO} cima="NINGUÉM SABE">QUANTAS</Neon>
			<Capitulo s={s} de={T.entao + 0.1} ate={T.lev - 0.02} n={3} nome="MÚSICA PROIBIDA" cor={RUBI} />
			<Neon s={s} de={T.sant - 0.5} ate={T.la - 0.12} tam={185} cor={VITRAL} cima="AO SANTUÁRIO DE">SÃO VITO</Neon>
			<Neon s={s} de={T.sapatos - 0.05} ate={T.e - 0.05} tam={165} cor={RUBI}>SAPATOS<br />VERMELHOS</Neon>
			<Neon s={s} de={T.surto - 0.05} ate={T.foi - 0.08} tam={s > T.passou - 0.05 ? 260 : 230} cor={VITRAL} cima="O SURTO">PASSOU</Neon>
			<Capitulo s={s} de={T.foi + 0.1} ate={T.fungo - 0.1} n={4} nome="A CAUSA" cor={COBRE} />
			<Neon s={s} de={T.fungo - 0.03} ate={T.hist - 0.1} tam={230} cor={COBRE} baixo="DO CENTEIO?">FUNGO</Neon>
			<Neon s={s} de={T.hist} ate={T.para - 0.08} tam={s > T.rej - 0.05 ? 250 : 150} cor={s > T.rej - 0.05 ? RUBI : LINHO} cima={s > T.rej - 0.05 ? undefined : 'O HISTORIADOR'}>{s > T.rej - 0.05 ? 'REJEITA' : 'JOHN WALLER'}</Neon>
			<Neon s={s} de={T.histeria - 0.05} ate={T.um + 0.05} tam={200} cor={RUBI}>HISTERIA<br />COLETIVA</Neon>
			<Neon s={s} de={T.fome - 0.08} ate={T.doente - 0.12} tam={300} cor={COBRE}>FOME</Neon>
			<Neon s={s} de={T.doente - 0.05} ate={T.medo - 0.2} tam={280} cor={VITRAL}>DOENÇA</Neon>
			<Neon s={s} de={T.medo - 0.08} ate={T.ning - 0.1} tam={300} cor={RUBI} baixo="DA MALDIÇÃO">MEDO</Neon>
			<Neon s={s} de={T.ning + 0.05} ate={T.dan - 0.08} tam={230} cor={COBRE} cima="NÃO ERA">ALEGRIA</Neon>
			<Neon s={s} de={T.dan} ate={T.cta - 0.1} tam={s > T.medo2 - 0.05 ? 280 : 165} topo={205} cor={RUBI} cima={s > T.medo2 - 0.05 ? 'ERA' : undefined}>{s > T.medo2 - 0.05 ? 'MEDO' : 'DANÇAVAM DE'}</Neon>
			{s > T.cta && ctaSai > 0 && (
				<div style={{position: 'absolute', inset: 0, opacity: cta * ctaSai}}>
					<div style={{position: 'absolute', top: 215, width: '100%', textAlign: 'center', fontFamily: anton, fontSize: 210, lineHeight: 1, color: '#fff8f4', textShadow: brilhoTxt(RUBI)}}>SEGUE</div>
					<div style={{position: 'absolute', top: 465, left: 60, right: 60, height: 148, borderRadius: 74, background: AMARELO, boxShadow: `0 0 ${36 + 50 * toque}px ${AMARELO}`, transform: `scale(${(0.8 + 0.2 * cta) * (1 + 0.06 * toque)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: poppins, fontWeight: 900, fontSize: 68, letterSpacing: '-0.01em', color: '#2a0610'}}>@historiascommotions</div>
					<div style={{position: 'absolute', top: 640, width: '100%', textAlign: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 54, color: '#fff', textShadow: '0 4px 18px #000, 0 0 30px #000'}}>pra ver a próxima história</div>
				</div>
			)}
		</>
	);
};
// passagem: cacos de vitral cruzam a tela girando enquanto a luz do próximo mundo a enche
const VIDROS = ['#ff3048', '#3a8cff', '#ffa050', '#6fd4ff', '#ff6a70'];
const Passagem: React.FC<{s: number; t: number; c: string; sd: number}> = ({s, t, c, sd}) => {
	const u = s - t;
	if (u < -0.5 || u > 0.6) return null;
	const o = u < 0 ? L(1 + u / 0.22) : L(1 - u / 0.34);
	return (
		<>
			<div style={{position: 'absolute', inset: 0, opacity: o * o * (3 - 2 * o), background: `radial-gradient(circle at 50% 46%, #fff2e4 0%, ${c} 46%, ${c} 100%)`}} />
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				{Array.from({length: 46}).map((_, i) => {
					const a = rnd(i, sd) * 6.283, k = (u + 0.5) / 1.1, r = 60 + Math.pow(k, 1.5) * (1500 + rnd(i, sd + 1) * 900) * (0.35 + rnd(i, sd + 2)), z = (26 + rnd(i, sd + 3) * 90) * (0.5 + k * 1.2);
					const pts = [0, 1, 2, 3].slice(0, 3 + (i % 2)).map((q) => { const b = (q / (3 + (i % 2))) * 6.283 + rnd(i * 5 + q, sd) * 0.9, e = z * (0.6 + rnd(i * 7 + q, sd) * 0.6); return `${Math.cos(b) * e},${Math.sin(b) * e}`; }).join(' ');
					return <polygon key={i} points={pts} transform={`translate(${540 + Math.cos(a) * r} ${880 + Math.sin(a) * r * 1.3}) rotate(${u * 300 * (rnd(i, 4) - 0.5) + i * 30})`} fill={VIDROS[i % 5]} fillOpacity={0.78} stroke="#fff4ea" strokeWidth={3} strokeLinejoin="round" opacity={L((u + 0.5) / 0.12) * L((0.6 - u) / 0.2)} />;
				})}
			</svg>
		</>
	);
};

export const danca1518: React.FC<{cena: CenaPeca}> = ({cena}) => {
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
					{i === 0 && <Rua s={s} T={T} volta={false} />}
					{i === 1 && <Cidade s={s} T={T} />}
					{i === 2 && <Mercado s={s} T={T} />}
					{i === 3 && <Santuario s={s} T={T} />}
					{i === 4 && <Causa s={s} T={T} />}
					{i === 5 && <Rua s={sm} T={T} volta />}
				</React.Fragment>
				<Diretor s={s} trechos={separa(tr, T)} />
			</ThreeCanvas>
			<div style={{position: 'absolute', width: 1080, height: 1920, transform: `scale(${k})`, transformOrigin: '0 0'}}>
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 46%, transparent 55%, rgba(16,2,8,.55) 100%), linear-gradient(rgba(24,3,12,.6), transparent 34%)'}} />
				{/* sombra atrás da legenda */}
				{i < 5 && <div style={{position: 'absolute', left: 150, right: 150, top: 1270, height: 300, opacity: L((s - 0.1) / 0.4) * L((T.cta - s) / 0.3), background: 'radial-gradient(closest-side, rgba(24,2,10,.66) 0%, rgba(24,2,10,.52) 30%, rgba(24,2,10,.2) 65%, transparent 100%)'}} />}
				{([[T.est, '#c83a44'], [T.a, '#d86a40'], [T.mont, '#e08a48'], [T.ha, '#8a1428'], [T.entao, '#a01c34'], [T.la, '#ff9a6a'], [T.foi, '#3a7cc8'], [T.cta, '#e03040']] as [number, string][]).map(([t, c], j) => <Passagem key={j} s={s} t={t} c={c} sd={j * 10} />)}
				<Textos s={s} T={T} />
			</div>
		</div>
	);
};

// ---------------------------------------------------------------- âncoras e sons
export const cenasDanca = (b: Busca): Cena[] => {
	const i = (f: string) => b.say(f).inicio;
	const T: D = {
		dancar: b.at('dançar'), nao: i('não parou'), semanas: b.at('Semanas'), centenas: b.at('centenas'), final: i('No final'), causado: b.at('causado'),
		est: b.at('Estrasburgo') - 0.16, julho: b.at('julho'), quinhentos: b.at('quinhentos'), frau: b.at('Frau'), sozinha: b.at('sozinha'), sem: i('sem música'), ate: i('Dança até'), cair: b.at('cair'), outro: i('No outro'), recomeca: b.at('recomeça'), poucos: i('Em poucos'), trinta: b.at('trinta'), mes: i('Em um mês'), quatro: b.at('quatrocentas'),
		a: i('A cura') - 0.16, autor: b.at('autoridades'), dmais: i('Dançar mais'), mont: b.at('Montaram'), pagaram: b.at('pagaram'), musicos: b.at('músicos'), so: i('Só piorou'), ha: i('Há relatos'), mortes: b.at('mortes'), ninguem: i('ninguém sabe'),
		entao: b.at('Então') - 0.16, proib: b.at('proibiram'), lev: b.at('levaram'), sant: b.at('santuário'), la: b.at('Lá') - 0.1, sapatos: b.at('sapatos'), verm: b.at('vermelhos'), e: i('E, aos'), aos: i('aos poucos'), surto: b.at('surto'), passou: b.at('passou'),
		foi: i('Foi veneno') - 0.16, fungo: b.at('fungo'), hist: b.at('historiador'), rej: b.at('rejeita'), para: i('Para ele'), histeria: b.at('histeria'), um: i('um povo'), fome: b.at('fome'), doente: b.at('doente'), medo: i('medo da'), sao: b.at('maldição'), ning: i('Ninguém dançava'), dan: b.at('Dançavam'), medo2: b.say('Dançavam de medo').fim - 0.45,
		cta: i('Segue Histórias') - 0.12, handle: b.at('Motions'), porque: b.at('Porque'), fim: b.say('Porque, em mil quinhentos e dezoito').fim + 0.367,
	};
	const sons: [number, Som, number][] = [
		[0, 'impacto', 0.5], [T.nao, 'pro_whoosh_curto', 0.45], [T.semanas, 'subida', 0.4], [T.centenas, 'pro_pouso', 0.5], [T.final, 'pro_swipe', 0.4], [T.causado, 'coracao', 0.45],
		[T.est - 0.4, 'pro_whoosh', 0.5], [T.julho + 0.2, 'pro_pouso', 0.45], [T.frau, 'pro_whoosh_curto', 0.4], [T.sem, 'apagao', 0.45], [T.cair, 'pro_pouso', 0.65], [T.outro - 0.1, 'subida', 0.35], [T.recomeca, 'pro_swipe', 0.4], [T.poucos + 0.2, 'pro_pop', 0.4], [T.trinta, 'pro_pop', 0.35], [T.mes, 'subida', 0.45], [T.quatro, 'impacto', 0.45],
		[T.a - 0.4, 'pro_whoosh', 0.5], [T.dmais, 'carimbo', 0.5], [T.mont - 0.3, 'pro_whoosh_curto', 0.4], [T.mont + 0.15, 'pro_pouso', 0.55], [T.mont + 0.45, 'pro_pouso', 0.4], [T.musicos, 'pro_pop', 0.4], [T.so, 'boom', 0.45], [T.ha - 0.1, 'pro_whoosh_curto', 0.4], [T.mortes, 'coracao', 0.55], [T.ninguem + 0.1, 'vento', 0.55],
		[T.entao - 0.4, 'pro_whoosh', 0.5], [T.proib + 0.05, 'carimbo', 0.6], [T.lev, 'pro_swipe', 0.4], [T.sant, 'pro_frase', 0.35], [T.la - 0.35, 'pro_whoosh', 0.45], [T.sapatos, 'pro_pouso', 0.45], [T.aos, 'pro_swipe', 0.35], [T.surto, 'apagao', 0.4],
		[T.foi - 0.4, 'pro_whoosh', 0.5], [T.fungo, 'pro_pulso', 0.45], [T.hist, 'pro_whoosh_curto', 0.35], [T.rej + 0.05, 'carimbo', 0.6], [T.para, 'pro_whoosh_curto', 0.45], [T.histeria, 'subida', 0.45], [T.fome, 'pro_pouso', 0.45], [T.doente, 'pro_pouso', 0.45], [T.medo, 'coracao', 0.6], [T.ning - 0.1, 'pro_whoosh_curto', 0.4], [T.dan, 'subida', 0.35], [T.medo2, 'boom', 0.55],
		[T.cta - 0.35, 'pro_whoosh', 0.45], [T.handle, 'pro_pop', 0.45], [T.porque, 'subida', 0.3],
	];
	const ok = sons.map(([em, som, ganho]) => ({em, som, ganho}));
	const base = {tipo: 'peca' as const, nome: 'danca1518', modo: 'cheia' as const, dados: {T, mistura: true}, som: null, sai: 'corte' as const};
	return [
		{...base, de: 0, ate: T.cta, sons: ok.filter((x) => x.em < T.cta)} as Cena,
		{...base, de: T.cta, ate: T.fim + 0.05, esconderLegenda: true, sons: ok.filter((x) => x.em >= T.cta)} as Cena,
	];
};

// gorila-invisivel · orquestra: âncoras T na narração, câmera, textos neon, passagem pela íris do olho, replay e sons.
// O último quadro é o primeiro (na chamada o relógio da cena corre de -x até 0).
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {Busca} from '../../motor/palavras';
import type {Cena, Som} from '../../motor/plano';
import {anton, poppins} from '../../motor/tema';
import type {CenaPeca} from '../../pecas/peca';
import {AMARELO, D, Diretor, L, Trecho3D, V3, eio, eo, lerp, rnd} from '../seca-1877/base';
import {LILAS, LIMA, ROSA, ULTRA} from './kit';
import {CER, Gancho, Hospital, Mente, TURMA, VIU, Video99, X1, X2, X3, gorilaX} from './mundos';

const FOG = '#0d0720';
const P0: V3 = [0.1, 1.7, 6.9], A0: V3 = [0, 1.62, 0];
// tempo da cena no replay: rebobina e toca de novo os 83%
const replay = (s: number, T: D) => s < T.nos ? lerp(T.emaior - 0.05, T.oit, eio((s - T.agora) / (T.nos - T.agora))) : T.oit + Math.min(T.voce - T.nos, s - T.nos) * ((1.98 / (T.voce - T.nos)));
const trechos = (T: D): Trecho3D[] => {
	const gx = gorilaX(replay(T.voce, T), T);
	const HA: V3 = [TURMA + 0.35, 3.7, 14.3], HB: V3 = [TURMA, 3.35, 0];
	const tr: [number, number, number, [number, V3, V3, number][]][] = [
		[0, 0, 0.5, [
			[0, P0, A0, 50],
			[T.metade, [0.5, 1.65, 6.6], [0.45, 1.62, 0], 50],
			[T.nao + 0.3, [0.9, 1.7, 6.7], [0.9, 1.65, 0], 50],
			[T.talvez + 0.3, [0.2, 2.0, 7.4], [0, 1.6, -1], 50],
			[T.final, [-0.6, 2.3, 8.0], [0, 1.7, -1], 50],
			[T.passou + 0.2, [0.2, 1.9, 7.6], [0.1, 1.6, 0], 50],
			[T.mil - 0.25, [0.3, 1.9, 6.4], [0, 1.6, -1], 50],
			[T.mil, [0.1, 2.0, 4.6], [0, 1.8, -2], 50],
		]],
		[T.mil, X1, 0.5, [
			[T.mil, [0, 3.0, 24.5], [0, 2.1, 9], 50],
			[T.mil + 0.9, [-0.7, 2.5, 21.8], [0, 1.95, 9], 50],
			[T.dois + 0.7, [0.7, 2.3, 20.6], [0, 1.9, 9], 50],
			[T.video, [0.35, 2.4, 18.4], [0, 2.2, 9], 50],
			[T.gente, [0, 2.35, 12.4], [0, 2.1, 0], 50],
			[T.gente + 0.75, [0, 2.2, 8.2], [0, 1.6, -1.6], 50],
			[T.tarefa, [-0.7, 2.3, 7.2], [0, 1.4, -1.6], 50],
			[T.branco, [0.9, 2.9, 7.3], [0, 1.25, -1.6], 50],
			[T.alguem, [0.5, 1.9, 7.4], [0.2, 1.35, -0.6], 50],
			[T.entra, [0.1, 1.7, 6.7], [0.1, 1.6, 0], 50],
			[T.bate + 0.35, [-0.25, 1.65, 5.9], [0, 1.65, 0.5], 50],
			[T.vai + 0.35, [-0.3, 1.8, 7.2], [-0.3, 1.6, 0], 50],
			[T.cerca, [0, 2.35, 12.0], [0, 2.1, 0], 50],
			[T.cerca + 0.75, [0.5, 3.3, 24.0], [0, 1.9, 11], 50],
			[T.mas - 0.4, [-0.5, 3.1, 23.0], [0, 1.9, 11], 50],
			[T.mas, [0, 2.6, 19.4], [0, 2.1, 11], 50],
		]],
		[T.mas, X2, 0.5, [
			[T.mas, [-2.6, 2.2, 13], [0, 2.4, 0], 52],
			[T.esp + 0.4, [-1.5, 2.2, 9.6], [0, 2.5, 0], 50],
			[T.em + 0.5, [1.2, 2.7, 10.6], [0, 2.8, 0], 50],
			[T.gor2 + 0.1, [0.9, 3.3, 7.4], [0.5, 3.35, 0], 50],
			[T.tomo + 0.4, [0.5, 3.2, 8.6], [0.1, 3.2, 0], 50],
			[T.q48, [-0.3, 3.4, 7.8], [-0.05, 3.4, 0], 50],
			[T.nod, [0.2, 3.35, 7.0], [-0.05, 3.4, 0], 50],
			[T.oit - 0.45, [0.6, 3.4, 7.3], [0.1, 3.4, 0], 50],
			[T.oit + 0.1, HA, HB, 50],
			[T.emaior - 0.15, [TURMA - 0.35, 3.6, 13.7], [TURMA, 3.35, 0], 50],
			[T.emaior + 0.45, [0.7, 3.0, 9.2], [0.2, 3.2, 0], 50],
			[T.olhou + 0.35, [1.1, 3.6, 5.6], [0.72, 3.6, 0], 50],
			[T.nome - 0.3, [0.75, 3.7, 4.9], [0.85, 3.65, 0], 50],
			[T.nome, [0.98, 3.8, 2.4], [0.98, 3.75, 0], 50],
		]],
		[T.nome, X3, 0.5, [
			[T.nome, [0.6, 4.8, 12], [0, 5.0, -3], 52],
			[T.ceg + 0.2, [-0.9, 4.7, 8.9], [0, 5.35, -3], 50],
			[T.olho - 0.35, [0.5, 4.5, 9.2], [0, 4.9, -3], 50],
			[T.olho + 0.45, [-0.3, 4.0, 11.4], [0, 3.6, -1], 50],
			[T.mas2 - 0.1, [0.8, 3.9, 11.0], [0.4, 3.55, -1], 50],
			[T.cer + 0.35, [CER - 0.8, 3.6, 11.0], [CER, 3.65, 0], 50],
			[T.espera, [CER + 0.7, 3.5, 10.4], [CER, 3.6, 0], 50],
			[T.dep - 0.2, [CER + 1.2, 3.5, 10.6], [CER + 0.3, 3.5, 0], 50],
			[T.dep + 0.5, [VIU - 0.8, 3.0, 11.0], [VIU, 2.5, 0], 50],
			[T.todos, [VIU + 0.4, 2.7, 10.0], [VIU, 2.35, 0], 50],
			[T.agora - 0.3, [VIU - 0.2, 2.7, 9.4], [VIU, 2.35, 0], 50],
			[T.agora, [VIU, 2.6, 7.4], [VIU, 2.3, 0], 50],
		]],
		[T.agora, X2, 0.5, [
			[T.agora, [TURMA - 1, 3.6, 17], HB, 52],
			[T.nos - 0.2, HA, HB, 50],
			[T.umg, [TURMA - 0.1, 3.75, 12.8], [TURMA, 3.5, 0], 50],
			[T.voce - 0.3, [TURMA + gx * 0.55, 4.35, 5.6], [TURMA + gx * 0.9, 4.45, -5], 50],
			[T.viu + 0.3, [TURMA + gx * 0.8, 4.4, 2.7], [TURMA + gx, 4.5, -5], 50],
			[T.cta - 0.2, [TURMA + gx * 0.85, 4.45, 1.9], [TURMA + gx, 4.55, -5], 50],
			[T.cta, [TURMA + gx, 4.9, -0.6], [TURMA + gx, 5.0, -5], 50],
		]],
		[T.cta, 0, 0.5, [
			[T.cta, [0.5, 2.6, 4.4], [0, 1.8, -2], 50],
			[T.cta + 0.9, [-0.7, 2.0, 8.2], [-0.4, 1.95, 0], 50],
			[T.fim - 1.5, [-0.5, 1.85, 7.6], [-0.2, 1.8, 0], 50],
			[T.fim, P0, A0, 50],
		]],
	];
	return tr.map(([de, o, bloom, ks]) => ({de, fog: FOG, dens: [[de, 0.016]], bloom, ks: ks.map(([t, p, a, f]) => ({t, p: [p[0] + o, p[1], p[2]], a: [a[0] + o, a[1], a[2]], f}))}));
};

// ---------------------------------------------------------------- textos neon
const brilhoTxt = (c: string) => `0 0 10px ${c}, 0 0 30px ${c}, 0 0 70px ${c}, 0 6px 26px rgba(8,2,24,.95)`;
const Neon: React.FC<{s: number; de: number; ate: number; topo?: number; tam: number; cor: string; children: React.ReactNode; cima?: string; baixo?: string; folga?: number}> = ({s, de, ate, topo = 225, tam, cor, children, cima, baixo, folga = 0}) => {
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.26), sai = L((ate - s) / 0.14), sub: React.CSSProperties = {fontFamily: poppins, fontWeight: 800, fontSize: 48, letterSpacing: '0.1em', lineHeight: 1.3};
	return (
		<div style={{position: 'absolute', left: 50, right: 50, top: topo, textAlign: 'center', fontFamily: anton, fontSize: tam, lineHeight: 1.08, letterSpacing: '0.01em', color: '#fdfbff', opacity: k * sai, filter: k < 1 ? `blur(${(1 - k) * 14}px)` : undefined, transform: `scale(${1.22 - 0.22 * k + (s - de) * 0.01})`, textShadow: brilhoTxt(cor)}}>
			{cima && <div style={{...sub, marginBottom: folga}}>{cima}</div>}
			{children}
			{baixo && <div style={sub}>{baixo}</div>}
		</div>
	);
};
const Capitulo: React.FC<{s: number; de: number; n: number; nome: string; cor: string; dur?: number}> = ({s, de, n, nome, cor, dur = 1.5}) => {
	const ate = de + dur;
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.4), sai = L((ate - s) / 0.2);
	return (
		<div style={{position: 'absolute', top: 225, left: 0, right: 0, textAlign: 'center', opacity: k * sai, fontFamily: poppins, textShadow: '0 3px 16px rgba(0,0,0,.85)'}}>
			<div style={{fontWeight: 700, fontSize: 34, letterSpacing: '0.32em', color: '#fff', marginRight: '-0.32em'}}>CAPÍTULO {n}</div>
			<div style={{height: 5, width: 380 * k, margin: '14px auto', borderRadius: 3, background: cor, boxShadow: `0 0 18px ${cor}`}} />
			<div style={{fontWeight: 900, fontSize: 60, letterSpacing: '0.04em', color: cor, textShadow: `0 0 24px ${cor}, 0 3px 16px rgba(0,0,0,.85)`}}>{nome}</div>
		</div>
	);
};
const Titulo: React.FC<{op: number}> = ({op}) => op <= 0 ? null : (
	<div style={{position: 'absolute', top: 215, width: '100%', textAlign: 'center', opacity: op, color: '#fdfbff'}}>
		<div style={{fontFamily: poppins, fontWeight: 800, fontSize: 54, letterSpacing: '0.08em', textShadow: `0 0 22px ${ULTRA}, 0 4px 18px #000`}}>METADE NÃO VÊ</div>
		<div style={{fontFamily: anton, fontSize: 236, lineHeight: 1.12, textShadow: brilhoTxt(ROSA)}}>O GORILA</div>
	</div>
);
const Placar: React.FC<{s: number; T: D}> = ({s, T}) => {
	if (s < T.contar - 0.1 || s > T.cerca - 0.45) return null;
	const k = eo((s - T.contar + 0.1) / 0.25) * L((T.cerca - 0.45 - s) / 0.15), base = Math.floor((T.contar - 0.1) / 0.92 - 0.84), n = Math.max(1, Math.floor(s / 0.92 - 0.84) - base), bate = 1 - L(((s / 0.92 - 0.84) % 1) / 0.25);
	return (
		<div style={{position: 'absolute', top: 225, left: 0, right: 0, textAlign: 'center', opacity: k}}>
			<div style={{fontFamily: poppins, fontWeight: 800, fontSize: 46, letterSpacing: '0.08em', color: '#fff', textShadow: '0 3px 16px #000'}}>PASSES DO TIME DE BRANCO</div>
			<div style={{fontFamily: anton, fontSize: 225, lineHeight: 1.1, color: '#fdfbff', transform: `scale(${1 + bate * 0.12})`, textShadow: brilhoTxt(LIMA)}}>{n}</div>
		</div>
	);
};
const Textos: React.FC<{s: number; T: D}> = ({s, T}) => {
	const cta = eo((s - T.cta - 0.12) / 0.4), ctaSai = L((T.fim - 0.34 - s) / 0.25), toque = Math.max(0, Math.sin(L((s - T.handle) / 0.35) * Math.PI));
	const rebob = s > T.agora && s < T.cta;
	return (
		<>
			<Titulo op={s < 5 ? L((T.talvez - 0.12 - s) / 0.16) : L((s - T.fim + 0.32) / 0.27)} />
			<Neon s={s} de={T.talvez - 0.05} ate={T.final - 0.12} tam={222} cor={LIMA} cima="TALVEZ">NEM VOCÊ</Neon>
			<Neon s={s} de={T.final - 0.05} ate={T.mil - 0.1} tam={200} cor={ROSA} cima="NO FINAL">EU TE<br />MOSTRO</Neon>
			<Capitulo s={s} de={T.mil + 0.12} n={1} nome="O VÍDEO" cor={LIMA} />
			<Neon s={s} de={T.mil + 1.6} ate={T.video - 0.1} tam={270} cor={ULTRA} baixo="DOIS PSICÓLOGOS">1999</Neon>
			<Neon s={s} de={T.video} ate={T.contar - 0.15} tam={150} cor={ULTRA} cima="UM VÍDEO SIMPLES">PASSES DE BOLA</Neon>
			<Placar s={s} T={T} />
			<Neon s={s} de={T.cerca} ate={T.mas - 0.08} tam={215} folga={34} topo={205} cor={ROSA} cima="CERCA DE METADE">NÃO VIU</Neon>
			<Capitulo s={s} de={T.mas + 0.12} n={2} nome="OS ESPECIALISTAS" cor={ROSA} dur={1.45} />
			<Neon s={s} de={T.em + 0.1} ate={T.gor2 - 0.1} tam={270} cor={ULTRA} baixo="TOMOGRAFIAS DE PULMÃO">2013</Neon>
			<Neon s={s} de={T.gor2} ate={T.q48 - 0.1} tam={150} cor={LILAS} cima="ESCONDERAM">UM GORILA AQUI</Neon>
			<Neon s={s} de={T.q48} ate={T.oit - 0.1} tam={260} cor={ROSA} baixo="O TAMANHO DO NÓDULO MÉDIO">48 VEZES</Neon>
			<Neon s={s} de={T.oit} ate={T.emaior - 0.05} tam={290} cor={ROSA} baixo="NÃO VIRAM O GORILA" topo={205}>83%</Neon>
			<Neon s={s} de={T.emaior + 0.15} ate={T.nome - 0.08} tam={138} cor={LIMA} cima="12 DOS 20 QUE NÃO VIRAM">OLHARAM PRA ELE</Neon>
			<Capitulo s={s} de={T.nome + 0.12} n={3} nome="O NOME DISSO" cor={ULTRA} dur={0.72} />
			<Neon s={s} de={T.ceg - 0.05} ate={T.olho - 0.12} tam={178} cor={ROSA} baixo="POR DESATENÇÃO">CEGUEIRA</Neon>
			<Neon s={s} de={T.olho} ate={T.mas2 - 0.1} tam={210} cor={LIMA} cima="O OLHO">PASSA</Neon>
			<Neon s={s} de={T.cer - 0.05} ate={T.dep - 0.1} tam={158} cor={ROSA} cima="O CÉREBRO SÓ PROCURA">O QUE ESPERA</Neon>
			<Neon s={s} de={T.dep + 0.05} ate={T.todos - 0.12} tam={210} cor={ULTRA} cima="DEPOIS">AVISADOS</Neon>
			<Neon s={s} de={T.todos - 0.05} ate={T.agora - 0.05} tam={200} cor={LIMA}>TODOS VIRAM</Neon>
			<Neon s={s} de={T.agora + 0.12} ate={T.nos - 0.08} tam={158} cor={ROSA} cima="AGORA">VOLTA COMIGO</Neon>
			<Neon s={s} de={T.nos} ate={T.umg - 0.05} tam={290} cor={ROSA} baixo="OLHA LÁ ATRÁS" topo={205}>83%</Neon>
			<Neon s={s} de={T.umg + 0.05} ate={T.voce - 0.1} tam={165} cor={LIMA} cima="PASSOU LÁ ATRÁS">UM GORILA</Neon>
			<Neon s={s} de={T.voce - 0.03} ate={T.cta - 0.08} tam={205} cor={LIMA}>VOCÊ VIU?</Neon>
			{rebob && <Replay s={s} T={T} />}
			{s > T.cta && ctaSai > 0 && (
				<div style={{position: 'absolute', inset: 0, opacity: cta * ctaSai}}>
					<div style={{position: 'absolute', top: 215, width: '100%', textAlign: 'center', fontFamily: anton, fontSize: 210, lineHeight: 1, color: '#fdfbff', textShadow: brilhoTxt(ROSA)}}>SEGUE</div>
					<div style={{position: 'absolute', top: 465, left: 60, right: 60, height: 148, borderRadius: 74, background: AMARELO, boxShadow: `0 0 ${36 + 50 * toque}px ${AMARELO}`, transform: `scale(${(0.8 + 0.2 * cta) * (1 + 0.06 * toque)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: poppins, fontWeight: 900, fontSize: 68, letterSpacing: '-0.01em', color: '#1a0c36'}}>@historiascommotions</div>
					<div style={{position: 'absolute', top: 640, width: '100%', textAlign: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 54, color: '#fff', textShadow: '0 4px 18px #000, 0 0 30px #000'}}>pra ver a próxima história</div>
				</div>
			)}
		</>
	);
};
// replay: cantos de visor, selo e faixas de fita só enquanto rebobina
const Replay: React.FC<{s: number; T: D}> = ({s, T}) => {
	const reb = L((T.nos + 0.05 - s) / 0.15), k = L((s - T.agora - 0.1) / 0.2) * L((T.cta - 0.1 - s) / 0.15);
	return (
		<div style={{position: 'absolute', inset: 0, opacity: k}}>
			{[[60, 180, 0], [930, 180, 90], [930, 1555, 180], [60, 1555, 270]].map(([x, y, r]) => <div key={r + '' + x} style={{position: 'absolute', left: x, top: y, width: 90, height: 90, borderLeft: `7px solid ${LILAS}`, borderTop: `7px solid ${LILAS}`, transform: `rotate(${r}deg)`, opacity: 0.85}} />)}
			<div style={{position: 'absolute', left: 80, top: 1075, padding: '10px 26px', borderRadius: 40, background: 'rgba(12,4,32,.82)', display: 'flex', alignItems: 'center', gap: 16, fontFamily: poppins, fontWeight: 800, fontSize: 38, letterSpacing: '0.1em', color: '#fff', textShadow: '0 3px 14px #000', opacity: Math.sin(s * 9) > -0.6 ? 1 : 0.35}}>
				<svg width={52} height={34}>{reb > 0.5 ? <path d="M24 0 L0 17 L24 34 Z M50 0 L26 17 L50 34 Z" fill={ROSA} /> : <path d="M8 0 L42 17 L8 34 Z" fill={LIMA} />}</svg>REPLAY
			</div>
			{reb > 0 && Array.from({length: 9}).map((_, i) => <div key={i} style={{position: 'absolute', left: 0, right: 0, top: ((rnd(i, 3) + s * (0.9 + rnd(i, 4))) % 1) * 1920, height: 5 + rnd(i, 5) * 26, background: `linear-gradient(90deg, transparent, ${i % 2 ? ULTRA : ROSA}, transparent)`, opacity: 0.34 * reb}} />)}
		</div>
	);
};
// passagem: a câmera entra na pupila de um olho (a íris cresce até a pupila tomar a tela) e o próximo mundo se abre dentro dela
const Iris: React.FC<{s: number; t: number; a: string; b: string}> = ({s, t, a, b}) => {
	const u = s - t;
	if (u < -0.42 || u > 0.42) return null;
	const k = u < 0 ? Math.pow(L((u + 0.42) / 0.42), 2.6) : 0, R = u < 0 ? 12 + 2900 * k : 0, h = u >= 0 ? 1500 * Math.pow(L(u / 0.42), 1.5) + 8 : 0, r1 = u < 0 ? R * 0.42 : h, r2 = u < 0 ? R : h * 1.6 + 420 * L(1 - u / 0.3), giro = u * 40, cx = 540, cy = 900;
	const circ = (r: number) => `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: u < 0 ? L((u + 0.42) / 0.08) : L((0.42 - u) / 0.12)}}>
			<defs><radialGradient id="pup" gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={1150}><stop offset="0" stopColor="#f3e8ff" /><stop offset="0.05" stopColor={b} /><stop offset="0.22" stopColor={a} /><stop offset="0.6" stopColor="#2a1266" /><stop offset="1" stopColor="#0d0524" /></radialGradient></defs>
			{u < 0 ? <><circle cx={cx} cy={cy} r={r2} fill={a} /><circle cx={cx} cy={cy} r={r2 * 0.72} fill={b} opacity={0.75} /></> : <><path d={`M -10 -10 H 1090 V 1930 H -10 Z ${circ(h)}`} fillRule="evenodd" fill="url(#pup)" /><path d={`${circ(r2)} ${circ(h)}`} fillRule="evenodd" fill={a} opacity={0.85} /></>}
			<g transform={`rotate(${giro} ${cx} ${cy})`}>{Array.from({length: 84}).map((_, i) => { const an = (i / 84) * Math.PI * 2, x = Math.cos(an), y = Math.sin(an), f = r1 + (r2 - r1) * (0.5 + 0.5 * rnd(i, 3)); return <line key={i} x1={cx + x * r1} y1={cy + y * r1} x2={cx + x * f} y2={cy + y * f} stroke={i % 3 ? '#efe4ff' : b} strokeWidth={Math.max(1.5, r2 * 0.012)} opacity={0.6} />; })}</g>
			{u < 0 && <><circle cx={cx} cy={cy} r={r1} fill="url(#pup)" /><circle cx={cx} cy={cy} r={r1} fill="none" stroke={b} strokeWidth={6 + r1 * 0.03} opacity={0.9} /></>}
			{/* dentro da pupila: riscos de luz correndo para fora */}
			{Math.abs(u) < 0.2 && Array.from({length: 46}).map((_, i) => { const an = rnd(i, 7) * Math.PI * 2, d = ((rnd(i, 8) + u * 2.6 + 2) % 1) * 1250 + 60, x = Math.cos(an), y = Math.sin(an), c = 40 + d * 0.28; return d + c < r1 || (u >= 0 && d > h) ? <line key={`r${i}`} x1={cx + x * d} y1={cy + y * d} x2={cx + x * (d + c)} y2={cy + y * (d + c)} stroke={i % 3 ? '#e9dcff' : b} strokeWidth={2 + d * 0.008} strokeLinecap="round" opacity={0.75 * L((0.2 - Math.abs(u)) / 0.08)} /> : null; })}
			{u >= 0 && <circle cx={cx} cy={cy} r={h} fill="none" stroke={b} strokeWidth={14} />}
		</svg>
	);
};

export const gorilaInvisivel: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const s = cena.de + frame / fps;
	const T = (cena.dados as {T: D}).T;
	const tr = trechos(T);
	let i = 0;
	tr.forEach((x, j) => s >= x.de - 1e-4 && (i = j));
	const k = width / 1080;
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: FOG}}>
			<ThreeCanvas width={width} height={height} gl={{antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'}} camera={{fov: 52, near: 0.1, far: 900}} style={{position: 'absolute', inset: 0}}>
				<React.Fragment key={i}>
					{i === 0 && <Gancho s={s} T={T} volta={false} />}
					{i === 1 && <Video99 s={s} T={T} />}
					{i === 2 && <Hospital s={s} sc={s} T={T} />}
					{i === 3 && <Mente s={s} T={T} />}
					{i === 4 && <Hospital s={s} sc={replay(s, T)} T={T} mostra={Math.max(0.001, eo((s - T.umg + 0.05) / 0.4))} />}
					{i === 5 && <Gancho s={s - T.fim} T={T} volta />}
				</React.Fragment>
				{/* na chamada a câmera também usa o relógio que termina em 0: o balanço de mão emenda com o primeiro quadro */}
				{i === 5 ? <Diretor s={s - T.fim} trechos={[{...tr[5], de: T.cta - T.fim, dens: [[0, 0.016]], ks: tr[5].ks.map((c) => ({...c, t: c.t - T.fim}))}]} /> : <Diretor s={s} trechos={tr} />}
			</ThreeCanvas>
			<div style={{position: 'absolute', width: 1080, height: 1920, transform: `scale(${k})`, transformOrigin: '0 0'}}>
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 46%, transparent 55%, rgba(8,2,24,.55) 100%), linear-gradient(rgba(8,2,24,.6), transparent 34%)'}} />
				{i < 5 && <div style={{position: 'absolute', left: 150, right: 150, top: 1270, height: 300, opacity: L((s - 0.1) / 0.4) * L((T.cta - s) / 0.3), background: 'radial-gradient(closest-side, rgba(10,3,28,.66) 0%, rgba(10,3,28,.5) 30%, rgba(10,3,28,.2) 65%, transparent 100%)'}} />}
				{([[T.mil, ULTRA, LIMA], [T.mas, '#c02a78', LILAS], [T.nome, '#6a9a1c', LIMA], [T.agora, ULTRA, ROSA], [T.cta, '#c02a78', LIMA]] as [number, string, string][]).map(([t, a, b]) => <Iris key={t} s={s} t={t} a={a} b={b} />)}
				<Textos s={s} T={T} />
			</div>
		</div>
	);
};

// ---------------------------------------------------------------- âncoras e sons
export const cenasGorila = (b: Busca): Cena[] => {
	const i = (f: string) => b.say(f).inicio;
	const T: D = {
		metade: i('metade das pessoas'), nao: i('não vê'), talvez: i('Talvez nem'), final: i('No final'), passou: i('passou na sua'),
		mil: i('Mil novecentos') - 0.16, dois: i('Dois psicólogos'), video: i('um vídeo simples'), gente: i('gente passando'), tarefa: i('A tarefa'), contar: i('contar os passes'), branco: i('branco'), alguem: i('alguém fantasiado'), entra: i('entra bate'), bate: i('bate no peito'), vai: i('vai embora'), cerca: i('Cerca de'),
		mas: i('Mas e um') - 0.16, esp: i('especialista'), em: i('Em dois mil'), esc: i('esconderam'), gor2: i('gorila em tomografias'), tomo: i('tomografias'), q48: i('quarenta e oito'), nod: i('nódulo'), oit: i('Oitenta e três por cento dos'), radi: i('radiologistas'), emaior: i('E a maioria'), olhou: i('olhou bem'),
		nome: i('O nome disso') - 0.16, ceg: i('cegueira'), olho: i('O olho'), mas2: i('mas o cérebro'), cer: i('cérebro só'), so: i('só procura'), espera: i('espera'), dep: i('Depois avisados'), avis: i('avisados'), todos: i('todos viram'),
		agora: i('Agora volta') - 0.14, nos: i('Nos oitenta'), umg: i('um gorila passou'), voce: i('Você viu'), viu: b.say('Você viu').fim - 0.3,
		cta: i('Segue Histórias') - 0.12, handle: i('Motions'), porque: i('Porque'), fim: b.say('bem na sua frente').fim + 0.34,
	};
	const sons: [number, Som, number][] = [
		[0, 'impacto', 0.45], [T.nao - 0.4, 'apagao', 0.4], [T.talvez, 'pro_pouso', 0.45], [T.final, 'pro_whoosh_curto', 0.4], [T.passou - 0.4, 'vento', 0.5],
		[T.mil - 0.4, 'pro_whoosh', 0.5], [T.mil + 1.6, 'pro_pouso', 0.45], [T.video, 'pro_frase', 0.35], [T.gente - 0.3, 'pro_whoosh_curto', 0.45], [T.contar, 'pro_pop', 0.4], [T.contar + 0.95, 'pro_tick', 0.3], [T.contar + 1.87, 'pro_tick', 0.3], [T.entra - 0.6, 'pro_swipe', 0.35], [T.bate, 'pro_pouso', 0.55], [T.bate + 0.36, 'pro_pouso', 0.5], [T.cerca, 'pro_whoosh', 0.45], [T.cerca + 0.95, 'apagao', 0.35],
		[T.mas - 0.4, 'pro_whoosh', 0.5], [T.esp, 'pro_frase', 0.35], [T.em, 'pro_pouso', 0.45], [T.gor2, 'subida', 0.35], [T.q48, 'pro_swipe', 0.4], [T.nod, 'pro_pop', 0.4], [T.oit - 0.3, 'pro_whoosh_curto', 0.45], [T.oit + 0.05, 'impacto', 0.45], [T.emaior, 'pro_whoosh_curto', 0.4], [T.olhou, 'coracao', 0.5],
		[T.nome - 0.4, 'pro_whoosh', 0.5], [T.ceg, 'pro_pouso', 0.5], [T.olho, 'pro_swipe', 0.4], [T.cer - 0.3, 'pro_whoosh_curto', 0.45], [T.so + 0.3, 'pro_pop', 0.4], [T.espera, 'apagao', 0.35], [T.dep, 'pro_whoosh_curto', 0.4], [T.avis, 'subida', 0.35], [T.todos, 'pro_pouso', 0.5],
		[T.agora - 0.3, 'fita' as Som, 0.45], [T.nos, 'pro_pouso', 0.45], [T.umg, 'pro_pop', 0.45], [T.umg + 0.6, 'subida', 0.35], [T.voce, 'impacto', 0.4],
		[T.cta - 0.35, 'pro_whoosh', 0.45], [T.handle, 'pro_pop', 0.45], [T.porque, 'subida', 0.3],
	];
	const ok = sons.map(([em, som, ganho]) => ({em, som, ganho}));
	const base = {tipo: 'peca' as const, nome: 'gorilaInvisivel', modo: 'cheia' as const, dados: {T, mistura: true}, som: null, sai: 'corte' as const};
	return [
		{...base, de: 0, ate: T.cta, sons: ok.filter((x) => x.em < T.cta)} as Cena,
		{...base, de: T.cta, ate: T.fim, esconderLegenda: true, sons: ok.filter((x) => x.em >= T.cta)} as Cena,
	];
};

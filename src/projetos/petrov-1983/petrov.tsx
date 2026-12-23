// petrov-1983 · orquestra: âncoras T na narração, câmera dos seis mundos, textos neon, passagem de varredura de radar e sons.
// O último quadro é o primeiro (na chamada o relógio da cena corre de -x até 0).
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {Busca} from '../../motor/palavras';
import type {Cena, Som} from '../../motor/plano';
import {anton, poppins} from '../../motor/tema';
import type {CenaPeca} from '../../pecas/peca';
import {AMARELO, D, Diretor, L, Trecho3D, V3, eo} from '../seca-1877/base';
import {ALERTA, COBALTO, GELO, SOL} from './kit';
import {Alarme, Bunker, Comando, Decisao, Depois, Espaco, NUV, SAT1, SAT4, SILO, SOLP, XCID, XDEC, XJOR, XMAP, XMAQ, XMED, XMON, XRAD, XSIR, XTER} from './mundos';

const P0: V3 = [0.12, 1.95, 5.9], A0: V3 = [0, 2.12, 0];
type K = [number, V3, V3, number];
// [início, mundo, deslocamento em x, densidade da névoa, bloom, chaves]
type Plano = [number, number, number, number, number, K[]];
const planos = (T: D): Plano[] => [
	[0, 0, 0, 0.018, 0.5, [
		[0, P0, A0, 50],
		[T.misseis0, [-0.35, 1.8, 5.3], [0, 2.15, 0], 50],
		[T.homem, [0.45, 1.95, 4.5], [0, 2.1, 0], 50],
		[T.verdade, [0.25, 2.1, 3.5], [0, 2.2, 0], 50],
		[T.final, [-0.2, 2.1, 4.0], [0, 2.3, -0.5], 50],
		[T.enganou, [0, 2.7, 5.6], [0, 3.1, -4], 50],
		[T.set, [0, 3.3, 1.6], [0, 3.7, -5], 50],
	]],
	[T.set, 1, 0, 0.006, 0.5, [
		[T.set, [-5, 6.5, 17], [0, 1.4, -2], 50],
		[T.guerra, [-1.6, 3.6, 13.5], [-0.2, 0.7, -2], 50],
		[T.bunker, [1.6, -2.4, 10.8], [0, -3.7, -2], 50],
		[T.stan, [0.6, -4.2, 5.8], [0, -4.8, -2], 50],
		[T.vigia, [-0.3, -4.2, 4.4], [0, -5.15, -2], 50],
		[T.satelite - 0.05, [SAT1[0] - 3.4, 11.2, 9.6], [SAT1[0], SAT1[1] - 0.4, 0], 50],
		[T.satelite + 0.4, [SAT1[0] - 1.8, 11.4, 10.4], [SAT1[0] + 0.5, SAT1[1] - 0.6, 0], 50],
		[T.misseis + 0.15, [SILO - 3.4, 6.6, 14.4], [SILO - 1.6, 2.4, -2], 50],
		[T.americ + 0.25, [SILO - 0.6, 3.0, 12.2], [SILO, 0.1, -2], 50],
		[T.cap2, [SILO + 0.4, 1.4, 8.6], [SILO, -0.4, -2], 50],
	]],
	[T.cap2, 2, 0, 0.018, 0.5, [
		[T.cap2, [-0.9, 2.6, 6.4], [0, 2.9, 0], 50],
		[T.asirene - 0.12, [0.3, 2.8, 4.9], [0.1, 2.9, 0], 50],
		[T.sirene + 0.1, [XSIR - 0.5, 2.5, 5.3], [XSIR, 3.0, 0], 50],
		[T.na - 0.15, [XSIR + 0.6, 2.5, 4.9], [XSIR + 0.1, 3.0, 0], 50],
		[T.na + 0.35, [XMON - 0.5, 2.6, 6.2], [XMON, 2.6, 0.5], 50],
		[T.um1, [XMON + 0.1, 2.6, 4.6], [XMON, 2.65, 0.5], 50],
	]],
	[T.um1, 2, XMAP, 0.012, 0.5, [
		[T.um1, [-0.7, 4.7, 5.6], [0, 4.9, -2.3], 50],
		[T.mais, [0.4, 4.6, 6.2], [0, 4.7, -2.3], 50],
		[T.quatro + 0.4, [0.7, 4.3, 7.6], [0, 4.4, -2.3], 50],
		[T.se + 0.35, [0.7, 2.7, 9.8], [0.05, 2.7, 2], 50],
		[T.sov, [-0.3, 2.9, 9.9], [0.05, 3.1, 2], 50],
		[T.mas, [-0.4, 3.4, 11.4], [0, 3.35, -1], 50],
	]],
	[T.mas, 3, 0, 0.014, 0.5, [
		[T.mas, [1.1, 2.2, 4.4], [0, 2.15, 0], 50],
		[T.estranha + 0.2, [-0.5, 2.15, 3.7], [0, 2.2, 0], 50],
		[T.quem, [-0.7, 2.3, 4.4], [0, 2.2, 0], 50],
		[T.guerra2, [0.6, 7.6, 11.5], [0, 1.6, -5], 52],
		[T.so - 0.1, [0.9, 6.8, 11], [0, 1.6, -4], 52],
		[T.cinco2 + 0.35, [-0.3, 2.7, 7.8], [0, 2.1, -1], 50],
		[T.radares, [-0.6, 2.4, 7.0], [0, 2.1, -1], 50],
	]],
	[T.radares, 3, XRAD, 0.012, 0.5, [
		[T.radares, [-2.8, 1.5, 11.5], [0.4, 2.6, -2], 50],
		[T.nao1, [-0.4, 1.5, 11], [0.5, 3.1, -2], 50],
		[T.decide, [1.2, 1.8, 11.4], [0.6, 3.9, -3], 50],
	]],
	[T.decide, 3, XDEC, 0.018, 0.5, [
		[T.decide, [-0.9, 2.1, 5.0], [0, 2.2, 0], 50],
		[T.alarme, [0.3, 2.0, 4.6], [0, 2.2, 0], 50],
		[T.minutos, [0.7, 2.1, 5.4], [0, 2.3, 0], 50],
	]],
	[T.minutos, 3, XCID, 0.004, 0.5, [
		[T.minutos, [-1.6, 6.0, 9.6], [0, 5.6, -4], 50],
		[T.nada, [0.2, 4.2, 10.6], [0, 5.0, -5], 50],
		[T.oque, [1.0, 3.2, 11.2], [0.4, 4.6, -6], 50],
	]],
	[T.oque, 4, 0, 0, 0.6, [
		[T.oque, [-3.6, 5.4, 10.4], [SAT4[0], SAT4[1] - 0.1, 3], 50],
		[T.maquina2, [-1.0, 5.6, 9.0], [SAT4[0] + 0.1, SAT4[1] + 0.1, 3], 50],
		[T.osol - 0.12, [-0.6, 5.4, 9.6], [SAT4[0] + 0.8, SAT4[1] + 0.3, 2], 50],
		[T.sol + 0.15, [1.2, 4.7, 9.6], [SOLP[0] + 0.1, SOLP[1] + 0.6, SOLP[2]], 30],
		[T.luz - 0.1, [1.2, 4.5, 9.9], [SOLP[0], SOLP[1] + 0.2, SOLP[2]], 32],
		[T.bateu + 0.25, [2.4, 2.9, 9.4], [NUV[0], NUV[1] + 0.9, NUV[2]], 50],
		[T.esat, [1.4, 3.3, 12.6], [0, 3.4, 2], 50],
		[T.leu, [0.2, 3.5, 13.4], [-0.3, 3.5, 2], 50],
		[T.depois, [-0.3, 3.0, 11.6], [0.1, 3.0, 1.5], 50],
	]],
	[T.depois, 5, 0, 0.014, 0.5, [
		[T.depois, [1.7, 3.4, 6.6], [0, 2.0, 0], 50],
		[T.interr, [0.4, 2.9, 5.7], [0, 1.95, -0.4], 50],
		[T.nao, [-0.6, 2.6, 5.0], [0, 1.95, -0.6], 50],
	]],
	[T.nao, 5, XMED, 0.014, 0.5, [
		[T.nao, [-1.5, 3.7, 6.2], [0, 1.6, 0], 50],
		[T.premio, [0.3, 3.5, 5.4], [0, 1.55, 0], 50],
		[T.omundo, [0.9, 3.0, 4.9], [0, 1.6, 0], 50],
	]],
	[T.omundo, 5, XJOR, 0.012, 0.42, [
		[T.omundo, [-0.9, 3.4, 8.8], [0, 3.0, 0], 50],
		[T.noventa, [0.4, 2.9, 7.4], [0, 2.7, 0], 50],
		[T.ele2, [0.7, 2.6, 6.2], [0, 2.5, 0], 50],
	]],
	[T.ele2, 5, XTER, 0, 0.6, [
		[T.ele2, [-2.4, 1.4, 11.4], [0, 0.5, 0], 50],
		[T.evitado, [0.4, 0.8, 11.4], [0.1, 0.7, 0], 50],
		[T.amaq, [1.6, 1.0, 10.2], [0.2, 0.8, 0], 50],
	]],
	[T.amaq, 5, XMAQ, 0.014, 0.5, [
		[T.amaq, [-0.9, 2.4, 6.6], [0, 2.7, 0], 50],
		[T.certeza + 0.1, [0.5, 2.5, 5.2], [0, 2.7, 0], 50],
		[T.eleteve - 0.1, [0.9, 2.5, 5.2], [0.4, 2.7, 0], 50],
		[T.duvida - 0.05, [6.6, 2.2, 5.6], [7, 2.45, 0], 50],
		[T.cta, [7.3, 2.2, 4.5], [7, 2.5, 0], 50],
	]],
	[T.cta, 0, 0, 0.018, 0.5, [
		[T.cta, [-0.7, 3.4, 9.0], [0, 2.9, -2], 50],
		[T.cta + 1.4, [0.7, 2.2, 6.9], [0, 2.3, 0], 50],
		[T.fim - 1.2, [0.4, 2.0, 6.2], [0, 2.15, 0], 50],
		[T.fim, P0, A0, 50],
	]],
];
const FOG = ['#0a1636', '#08122e', '#0c1230', '#0a1838', '#02050f', '#0a1638'];
const trechos = (pl: Plano[]): Trecho3D[] => pl.map(([de, m, o, d, bloom, ks]) => ({de, fog: FOG[m], dens: [[de, d]], bloom, ks: ks.map(([t, p, a, f]) => ({t, p: [p[0] + o, p[1], p[2]], a: [a[0] + o, a[1], a[2]], f}))}));

// ---------------------------------------------------------------- textos neon
const brilhoTxt = (c: string) => `0 0 10px ${c}, 0 0 30px ${c}, 0 0 70px ${c}, 0 6px 26px rgba(2,6,24,.95)`;
const Neon: React.FC<{s: number; de: number; ate: number; topo?: number; tam: number; cor: string; children: React.ReactNode; cima?: string; baixo?: string}> = ({s, de, ate, topo = 230, tam, cor, children, cima, baixo}) => {
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.28), sai = L((ate - s) / 0.14), sub: React.CSSProperties = {fontFamily: poppins, fontWeight: 800, fontSize: 46, letterSpacing: '0.12em', lineHeight: 1.3};
	// a palavra é revelada por uma linha de varredura, como na tela do radar
	return (
		<div style={{position: 'absolute', left: 40, right: 40, top: topo, textAlign: 'center', fontFamily: anton, fontSize: tam, lineHeight: 1.1, letterSpacing: '0.01em', color: '#f6f9ff', opacity: sai, transform: `scale(${1.06 - 0.06 * k + (s - de) * 0.01})`, textShadow: brilhoTxt(cor)}}>
			<div style={{clipPath: k < 1 ? `inset(-80px ${(1 - k) * 100}% -80px -80px)` : undefined}}>
				{cima && <div style={{...sub, marginBottom: 14}}>{cima}</div>}
				{children}
				{baixo && <div style={sub}>{baixo}</div>}
			</div>
			{k < 0.99 && <div style={{position: 'absolute', top: 0, bottom: 0, left: `${k * 100}%`, width: 8, borderRadius: 4, background: '#fff', boxShadow: `0 0 26px 8px ${cor}`}} />}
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
			<div style={{fontWeight: 900, fontSize: 64, letterSpacing: '0.05em', color: '#f6f9ff', textShadow: brilhoTxt(cor)}}>{nome}</div>
		</div>
	);
};
const Gancho: React.FC<{op: number}> = ({op}) => op <= 0 ? null : (
	<div style={{position: 'absolute', top: 215, width: '100%', textAlign: 'center', opacity: op, color: '#f6f9ff'}}>
		<div style={{fontFamily: anton, fontSize: 218, lineHeight: 1.1, textShadow: brilhoTxt(ALERTA)}}>5 MÍSSEIS</div>
		<div style={{fontFamily: poppins, fontWeight: 800, fontSize: 58, letterSpacing: '0.12em', textShadow: `0 0 22px ${ALERTA}, 0 4px 18px #000`}}>NUCLEARES A CAMINHO?</div>
	</div>
);
const Carimbo: React.FC<{s: number; de: number; ate: number}> = ({s, de, ate}) => {
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.16), sai = L((ate - s) / 0.14);
	return <div style={{position: 'absolute', top: 240, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: k * sai, transform: `rotate(-5deg) scale(${2 - k + (s - de) * 0.01})`}}><div style={{border: `12px solid ${SOL}`, borderRadius: 26, padding: '10px 44px 18px', fontFamily: anton, fontSize: 190, lineHeight: 1.08, textAlign: 'center', color: SOL, background: 'rgba(6,14,40,.72)', boxShadow: `0 0 44px ${SOL}`, textShadow: `0 0 26px ${SOL}`}}>ALARME<br />FALSO</div></div>;
};
const Textos: React.FC<{s: number; T: D}> = ({s, T}) => {
	const cta = eo((s - T.cta - 0.12) / 0.4), ctaSai = L((T.fim - 0.36 - s) / 0.25), toque = Math.max(0, Math.sin(L((s - T.handle) / 0.35) * Math.PI));
	return (
		<>
			<Gancho op={s < 5 ? L((T.homem - 0.08 - s) / 0.16) : L((s - T.fim + 0.34) / 0.28)} />
			<Neon s={s} de={T.homem} ate={T.final - 0.14} tam={s > T.se1 - 0.05 ? 230 : 210} cor={COBALTO} cima={s > T.se1 - 0.05 ? 'ERA' : undefined}>{s > T.se1 - 0.05 ? 'VERDADE?' : '1 HOMEM'}</Neon>
			<Neon s={s} de={T.final} ate={T.set - 0.1} tam={155} cor={SOL} cima="NO FINAL">O QUE ENGANOU<br />A MÁQUINA?</Neon>
			<Capitulo s={s} de={T.set + 0.1} ate={T.mil + 0.35} n={1} nome="O PLANTÃO" cor={COBALTO} />
			<Neon s={s} de={T.mil + 0.4} ate={T.num - 0.08} tam={s > T.guerra - 0.05 ? 200 : 300} cor={COBALTO} cima={s > T.guerra - 0.05 ? undefined : 'SETEMBRO DE'}>{s > T.guerra - 0.05 ? 'GUERRA FRIA' : '1983'}</Neon>
			<Neon s={s} de={T.bunker - 0.05} ate={T.stan - 0.08} tam={280} cor={COBALTO} baixo="PERTO DE MOSCOU">BUNKER</Neon>
			<Neon s={s} de={T.stan} ate={T.satelite - 0.35} tam={s > T.petrov - 0.05 ? 250 : 200} cor={SOL} cima={s > T.petrov - 0.05 ? 'STANISLAV' : undefined}>{s > T.petrov - 0.05 ? 'PETROV' : 'STANISLAV'}</Neon>
			<Neon s={s} de={T.satelite - 0.1} ate={T.misseis - 0.12} tam={225} cor={COBALTO} cima="DE OLHO, POR">SATÉLITE</Neon>
			<Neon s={s} de={T.misseis} ate={T.cap2 - 0.1} tam={180} cor={GELO} cima="NOS MÍSSEIS DOS">EUA</Neon>
			<Capitulo s={s} de={T.cap2 + 0.1} ate={T.asirene - 0.05} n={2} nome="O ALERTA" cor={ALERTA} />
			<Neon s={s} de={T.sirene - 0.05} ate={T.na - 0.08} tam={290} cor={ALERTA}>SIRENE</Neon>
			<Neon s={s} de={T.na + 0.1} ate={T.um1 - 0.1} tam={260} cor={ALERTA}>NA TELA:</Neon>
			<Neon s={s} de={T.um1} ate={T.mais - 0.06} tam={250} cor={ALERTA}>1 MÍSSIL</Neon>
			<Neon s={s} de={T.mais - 0.03} ate={T.se - 0.1} tam={250} cor={ALERTA} cima="E MAIS">+4</Neon>
			<Neon s={s} de={T.se + 0.05} ate={T.sov - 0.1} tam={210} cor={SOL} cima="SE ELE">CONFIRMAR</Neon>
			<Neon s={s} de={T.sov} ate={T.mas - 0.1} tam={250} cor={ALERTA} cima="OS SOVIÉTICOS PODEM">REVIDAR</Neon>
			<Capitulo s={s} de={T.mas + 0.1} ate={T.quem - 0.08} n={3} nome="A DÚVIDA" cor={SOL} />
			<Neon s={s} de={T.quem + 0.05} ate={T.so - 0.08} tam={170} cor={COBALTO} cima="UMA GUERRA NUCLEAR">COMEÇARIA</Neon>
			<Neon s={s} de={T.so} ate={T.radares - 0.08} tam={300} cor={ALERTA} cima="COM">SÓ 5?</Neon>
			<Neon s={s} de={T.radares + 0.15} ate={T.decide - 0.08} tam={s > T.nada1 - 0.05 ? 320 : 220} cor={COBALTO} cima={s > T.nada1 - 0.05 ? 'RADARES EM TERRA:' : undefined}>{s > T.nada1 - 0.05 ? 'NADA' : 'RADARES'}</Neon>
			<Neon s={s} de={T.decide + 0.02} ate={T.alarme - 0.06} tam={210} cor={SOL} cima="ELE">DECIDE</Neon>
			<Carimbo s={s} de={T.alarme} ate={T.minutos - 0.08} />
			<Neon s={s} de={T.nada - 0.05} ate={T.oque - 0.1} tam={240} cor={SOL}>NADA CAI</Neon>
			<Capitulo s={s} de={T.oque + 0.1} ate={T.osol - 0.06} n={4} nome="O ENGANO" cor={ALERTA} />
			<Neon s={s} de={T.sol - 0.12} ate={T.luz - 0.06} tam={330} cor={SOL}>O SOL</Neon>
			<Neon s={s} de={T.bateu} ate={T.esat - 0.08} tam={165} cor={SOL} cima="LUZ REFLETIDA EM">NUVENS ALTAS</Neon>
			<Neon s={s} de={T.esat} ate={T.reflexo + 0.05} tam={205} cor={COBALTO} cima="PARA O">SATÉLITE...</Neon>
			<Neon s={s} de={T.reflexo + 0.1} ate={T.depois - 0.1} tam={165} cor={ALERTA} cima="LEU COMO">"LANÇAMENTO"</Neon>
			<Capitulo s={s} de={T.depois + 0.1} ate={T.interr - 0.05} n={5} nome="O DEPOIS" cor={COBALTO} />
			<Neon s={s} de={T.interr} ate={T.nao - 0.08} tam={200} cor={ALERTA}>INTERROGADO</Neon>
			<Neon s={s} de={T.nao + 0.05} ate={T.omundo - 0.1} tam={190} cor={SOL} baixo="NA ÉPOCA">SEM PRÊMIO</Neon>
			<Neon s={s} de={T.omundo + 0.15} ate={T.ele2 - 0.1} tam={250} cor={COBALTO} cima="REVELADO SÓ NOS">ANOS 90</Neon>
			<Neon s={s} de={T.pode} ate={T.amaq - 0.1} tam={s > T.guerra3 - 0.05 ? 152 : 190} cor={SOL} cima={s > T.guerra3 - 0.05 ? 'UMA' : 'ELE PODE TER'}>{s > T.guerra3 - 0.05 ? 'GUERRA NUCLEAR' : 'EVITADO'}</Neon>
			<Neon s={s} de={T.amaq + 0.1} ate={T.eleteve - 0.08} tam={240} cor={ALERTA} cima="A MÁQUINA TINHA">CERTEZA</Neon>
			<Neon s={s} de={T.eleteve + 0.1} ate={T.cta - 0.1} tam={260} topo={215} cor={SOL} cima="ELE TEVE">DÚVIDA</Neon>
			{s > T.cta && ctaSai > 0 && (
				<div style={{position: 'absolute', inset: 0, opacity: cta * ctaSai}}>
					<div style={{position: 'absolute', top: 215, width: '100%', textAlign: 'center', fontFamily: anton, fontSize: 210, lineHeight: 1, color: '#f6f9ff', textShadow: brilhoTxt(COBALTO)}}>SEGUE</div>
					<div style={{position: 'absolute', top: 465, left: 60, right: 60, height: 148, borderRadius: 74, background: AMARELO, boxShadow: `0 0 ${36 + 50 * toque}px ${AMARELO}`, transform: `scale(${(0.8 + 0.2 * cta) * (1 + 0.06 * toque)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: poppins, fontWeight: 900, fontSize: 68, letterSpacing: '-0.01em', color: '#0a1636'}}>@historiascommotions</div>
					<div style={{position: 'absolute', top: 640, width: '100%', textAlign: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 54, color: '#fff', textShadow: '0 4px 18px #000, 0 0 30px #000'}}>pra ver a próxima história</div>
				</div>
			)}
		</>
	);
};
// passagem: o ponteiro do radar dá uma volta, cobre a tela com a luz do próximo mundo e a segunda volta a descobre
const Passagem: React.FC<{s: number; t: number; c: string; curta: boolean}> = ({s, t, c, curta}) => {
	const a = curta ? 0.2 : 0.34, b = curta ? 0.22 : 0.38, u = s - t;
	if (u < -a || u > b) return null;
	const g = (u < 0 ? 1 + u / a : u / b) * 360, cheio = `radial-gradient(circle at 50% 48%, #eaf2ff 0%, ${c} 34%, ${c} 100%)`;
	const masc = u < 0 ? `conic-gradient(from 0deg at 50% 48%, #000 0deg, #000 ${g}deg, transparent ${g + 0.5}deg)` : `conic-gradient(from 0deg at 50% 48%, transparent 0deg, transparent ${g}deg, #000 ${g + 0.5}deg)`;
	const an = (g * Math.PI) / 180;
	return (
		<>
			<div style={{position: 'absolute', inset: 0, background: cheio, opacity: 0.96, WebkitMaskImage: masc, maskImage: masc}} />
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				{[180, 420, 700, 1000].map((r) => <circle key={r} cx={540} cy={922} r={r} fill="none" stroke="#eaf2ff" strokeWidth={5} opacity={0.5 * (u < 0 ? 1 + u / a : 1 - u / b)} />)}
				<line x1={540} y1={922} x2={540 + Math.sin(an) * 1500} y2={922 - Math.cos(an) * 1500} stroke="#fff" strokeWidth={14} strokeLinecap="round" style={{filter: `drop-shadow(0 0 22px ${GELO})`}} />
			</svg>
		</>
	);
};

export const petrov1983: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const s = cena.de + frame / fps;
	const T = (cena.dados as {T: D}).T;
	const pl = planos(T);
	let i = 0;
	pl.forEach((x, j) => s >= x[0] - 1e-4 && (i = j));
	const m = pl[i][1], volta = i === pl.length - 1;
	const k = width / 1080;
	const cores: Record<number, string> = {0: '#d83a2c', 1: '#1c4fd0', 2: '#c0281e', 3: '#2a62e0', 4: '#e8a020', 5: '#1c49b8'};
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: FOG[m]}}>
			<ThreeCanvas width={width} height={height} gl={{antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'}} camera={{fov: 52, near: 0.1, far: 900}} style={{position: 'absolute', inset: 0}}>
				<React.Fragment key={volta ? 'v' : m}>
					{m === 0 && <Comando s={volta ? s - T.fim : s} T={T} volta={volta} />}
					{m === 1 && <Bunker s={s} T={T} />}
					{m === 2 && <Alarme s={s} T={T} />}
					{m === 3 && <Decisao s={s} T={T} />}
					{m === 4 && <Espaco s={s} T={T} />}
					{m === 5 && <Depois s={s} T={T} />}
				</React.Fragment>
				<Diretor s={s} trechos={trechos(pl)} />
			</ThreeCanvas>
			<div style={{position: 'absolute', width: 1080, height: 1920, transform: `scale(${k})`, transformOrigin: '0 0'}}>
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 46%, transparent 55%, rgba(1,4,18,.55) 100%), linear-gradient(rgba(2,7,26,.62), transparent 34%)'}} />
				{!volta && <div style={{position: 'absolute', left: 150, right: 150, top: 1270, height: 300, opacity: L((s - 0.1) / 0.4) * L((T.cta - s) / 0.3), background: 'radial-gradient(closest-side, rgba(3,8,30,.68) 0%, rgba(3,8,30,.52) 30%, rgba(3,8,30,.2) 65%, transparent 100%)'}} />}
				<Textos s={s} T={T} />
				{pl.slice(1).map((p, j) => <Passagem key={j} s={s} t={p[0]} c={cores[p[1]]} curta={p[1] === pl[j][1]} />)}
			</div>
		</div>
	);
};

// ---------------------------------------------------------------- âncoras e sons
export const cenasPetrov = (b: Busca): Cena[] => {
	const i = (f: string) => b.say(f).inicio;
	const T: D = {
		misseis0: i('mísseis nucleares'), homem: i('Um homem'), decidir: b.at('decidir'), se1: i('se era'), verdade: b.at('verdade'), final: i('No final'), enganou: i('enganou a máquina'),
		set: b.at('Setembro') - 0.16, mil: i('mil novecentos'), guerra: i('Guerra Fria'), num: b.at('Num'), bunker: b.at('bunker'), stan: b.at('Stanislav'), petrov: i('Petrov vigia'), vigia: b.at('vigia'), satelite: i('satélite, os'), misseis: i('mísseis americanos'), americ: b.at('americanos'),
		cap2: i('Depois da') - 0.16, asirene: i('a sirene'), sirene: b.at('sirene'), na: i('Na tela'), um1: i('Um míssil') - 0.12, mais: i('mais quatro'), quatro: b.at('quatro'), se: i('Se ele'), sov: i('soviéticos'),
		mas: i('Mas Petrov') - 0.16, estranha: b.at('estranha'), quem: b.at('Quem'), guerra2: i('guerra nuclear com'), so: i('só cinco'), cinco2: i('cinco mísseis E'), radares: i('E os radares') - 0.1, nao1: i('não mostram'), nada1: i('nada Ele'), decide: i('Ele decide') - 0.1, alarme: b.at('alarme'), minutos: i('Os minutos') - 0.1, nada: i('Nada cai'),
		oque: i('O que enganou a máquina O Sol') - 0.16, maquina2: i('máquina O Sol'), osol: i('O Sol'), sol: b.at('Sol'), luz: i('luz bateu'), bateu: b.at('bateu'), esat: i('e o satélite'), leu: b.at('leu'), reflexo: b.at('reflexo'),
		depois: i('Petrov foi') - 0.16, interr: b.at('interrogado'), nao: i('e não ganhou'), premio: b.at('prêmio'), omundo: i('O mundo') - 0.1, noventa: b.at('noventa'), ele2: i('Ele pode') - 0.1, pode: i('pode ter'), evitado: b.at('evitado'), guerra3: i('guerra nuclear A'),
		amaq: i('A máquina tinha') - 0.14, certeza: b.at('certeza'), eleteve: i('Ele teve'), duvida: b.at('dúvida'),
		cta: i('Segue Histórias') - 0.12, handle: b.at('Motions'), porque: b.at('Porque'), fim: b.say('Porque, naquela madrugada').fim + 0.367,
	};
	const sons: [number, Som, number][] = [
		[0, 'impacto', 0.5], [T.homem - 0.05, 'pro_whoosh_curto', 0.45], [T.verdade, 'coracao', 0.5], [T.final, 'pro_swipe', 0.4], [T.enganou, 'subida', 0.4],
		[T.set - 0.35, 'pro_whoosh', 0.5], [T.mil + 0.4, 'pro_pouso', 0.4], [T.bunker, 'grave', 0.4], [T.stan, 'pro_whoosh_curto', 0.4], [T.vigia + 0.1, 'pro_whoosh', 0.4], [T.satelite + 0.1, 'pro_pulso', 0.4], [T.misseis, 'tranca', 0.4],
		[T.cap2 - 0.35, 'pro_whoosh', 0.5], [T.cap2 + 0.5, 'tictac', 0.45], [T.sirene, 'boom', 0.45], [T.na, 'pro_whoosh_curto', 0.4], [T.na + 0.55, 'glitch', 0.4], [T.um1, 'pro_pouso', 0.45], [T.mais, 'pro_aviao', 0.4], [T.quatro, 'impacto', 0.4], [T.se, 'coracao', 0.5], [T.sov, 'subida', 0.45],
		[T.mas - 0.35, 'pro_whoosh', 0.5], [T.estranha, 'pro_pop', 0.35], [T.quem, 'subida', 0.4], [T.so, 'apagao', 0.45], [T.radares - 0.15, 'pro_swipe', 0.4], [T.nada1, 'vento', 0.5], [T.decide - 0.1, 'pro_swipe', 0.35], [T.alarme, 'carimbo', 0.65], [T.minutos, 'tictac', 0.5], [T.nada, 'pro_frase', 0.35],
		[T.oque - 0.35, 'pro_whoosh', 0.5], [T.osol, 'subida', 0.4], [T.sol, 'impacto', 0.45], [T.bateu, 'pro_pouso', 0.45], [T.esat, 'pro_swipe', 0.4], [T.leu, 'glitch', 0.4],
		[T.depois - 0.35, 'pro_whoosh', 0.5], [T.interr, 'pro_pouso', 0.45], [T.nao, 'pro_swipe', 0.35], [T.premio, 'apagao', 0.4], [T.omundo, 'fita', 0.4], [T.ele2, 'pro_whoosh_curto', 0.4], [T.evitado, 'pro_frase', 0.35],
		[T.amaq - 0.1, 'pro_whoosh_curto', 0.45], [T.certeza, 'glitch', 0.4], [T.eleteve, 'pro_whoosh', 0.4], [T.duvida, 'coracao', 0.55],
		[T.cta - 0.35, 'pro_whoosh', 0.45], [T.handle, 'pro_pop', 0.45], [T.porque, 'subida', 0.3],
	];
	const ok = sons.map(([em, som, ganho]) => ({em, som, ganho}));
	const base = {tipo: 'peca' as const, nome: 'petrov1983', modo: 'cheia' as const, dados: {T, mistura: true}, som: null, sai: 'corte' as const};
	return [
		{...base, de: 0, ate: T.cta, sons: ok.filter((x) => x.em < T.cta)} as Cena,
		{...base, de: T.cta, ate: T.fim + 0.05, esconderLegenda: true, sons: ok.filter((x) => x.em >= T.cta)} as Cena,
	];
};

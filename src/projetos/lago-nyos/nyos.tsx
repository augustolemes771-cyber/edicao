// lago-nyos · orquestra: âncoras T na narração, câmera, textos, passagem de névoa escura (curta, sem clarão) e sons.
// O último quadro é o primeiro (na chamada o relógio da cena corre de -x até 0).
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {Busca} from '../../motor/palavras';
import type {Cena, Som} from '../../motor/plano';
import {anton, poppins} from '../../motor/tema';
import type {CenaPeca} from '../../pecas/peca';
import {AMARELO, D, Diretor, L, Trecho3D, V3, eo, rnd} from '../seca-1877/base';
import {COBRE, FERRO, GAS, LAMP} from './kit';
import {FOG, Fundo, HOMEM, Refri, Vale} from './mundos';

const P0: V3 = [0.2, 3.1, 13.2], A0: V3 = [0, 5.0, -10];
type K = [number, V3, V3, number?];
// [início, mundo (0 vale, 1 corte, 2 garrafa), bloom, chaves]
type Plano = [number, number, number, K[]];
const planos = (T: D): Plano[] => [
	[0, 0, 0.42, [
		[0, P0, A0],
		[T.pessoas, [-0.4, 3.6, 10.4], [0, 4.6, -10]],
		[T.casas + 0.2, [0.4, 4.4, 7.6], [0, 3.6, -8]],
		[T.final, [0.2, 7.4, 1.5], [0, 8.4, -24]],
		[T.segura, [-1.0, 14.6, -14], [0, 16.4, -44]],
		[T.set, [0.8, 16.5, -21], [0, 16.6, -46]],
	]],
	[T.set, 0, 0.42, [
		[T.set, [-13, 27, -12], [-1, 12, -48]],
		[T.camaroes, [-6, 24.5, -14], [0, 12.5, -48]],
		[T.nyos, [3, 21, -20], [0, 12, -49]],
		[T.noite, [2.4, 17.6, -25.5], [0, 13.6, -50]],
		[T.explode, [1.6, 17.6, -24], [0, 16.2, -48]],
		[T.cap2, [-0.8, 18.2, -15], [0, 20, -48]],
	]],
	[T.cap2, 0, 0.42, [
		[T.cap2, [-9, 13.5, -14], [0, 19.5, -47]],
		[T.gas, [-2, 13.0, -10], [0, 20, -47]],
		[T.mais, [4, 16.5, -13], [0.6, 14.5, -40]],
		[T.desce, [5.4, 14.5, -8], [0.5, 9.5, -33]],
		[T.rente, [2.6, 7.5, 4], [-1, 3.6, -22]],
		[T.chega, [-0.6, 2.7, 10.5], [0, 2.8, -10]],
		[T.quem, [0.2, 3.2, 8.4], [0, 2.7, -8]],
	]],
	[T.quem, 0, 0.42, [
		[T.quem, [HOMEM[0] - 1.0, 1.75, HOMEM[2] + 5.0], [HOMEM[0], 1.75, HOMEM[2]]],
		[T.desmaia, [HOMEM[0] + 0.4, 1.7, HOMEM[2] + 4.3], [HOMEM[0], 1.7, HOMEM[2]]],
		[T.tres, [HOMEM[0] + 0.7, 2.2, HOMEM[2] + 4.7], [HOMEM[0] - 0.5, 1.15, HOMEM[2]]],
	]],
	[T.tres, 0, 0.42, [
		[T.tres, [-2.4, 3.4, 26.5], [0, 2.2, 8]],
		[T.morrem, [0.6, 5.0, 27], [0, 2.2, 9]],
		[T.depois, [1.6, 6.2, 27.8], [0, 2.4, 9]],
	]],
	[T.depois, 0, 0.42, [
		[T.depois, [-5, 26, -23], [0, 12, -48]],
		[T.vermelha, [1, 31, -27], [0, 12, -48]],
		[T.ferro, [4, 33, -31], [0, 11, -48]],
	]],
	[T.ferro, 1, 0.42, [
		[T.ferro, [-2.4, 0.8, 19], [0, -2.6, 0]],
		[T.fundo2, [0.8, -3.0, 17], [0, -4.2, 0]],
		[T.eogas, [1.2, -3.6, 15.5], [0, -4.4, 0]],
	]],
	[T.eogas, 1, 0.45, [
		[T.eogas, [-1.4, -5.6, 15.5], [0, -6.0, 0]],
		[T.veio, [-0.6, -9.5, 15], [0.2, -11, 0]],
		[T.magma + 0.15, [0.9, -17.6, 16.5], [0.4, -18.4, 0]],
		[T.abaixo + 0.3, [0.6, -16.6, 19], [0.3, -16.4, 0]],
		[T.ficava, [-0.4, -8.6, 16], [0, -8, 0]],
		[T.pressao, [-0.8, -5.2, 14.2], [0, -5.2, 0]],
		[T.refri, [0.6, -5.0, 13.4], [0, -5.2, 0]],
	]],
	[T.refri, 2, 0.42, [
		[T.refri, [-2.1, 2.2, 7.6], [0, 2.3, 0]],
		[T.naquela, [0.7, 2.3, 6.4], [0, 2.5, 0]],
		[T.abriu - 0.05, [0.3, 2.6, 6.0], [0, 2.9, 0]],
		[T.abriu + 0.4, [-0.2, 3.1, 8.2], [0, 3.7, 0]],
		[T.desde, [-0.8, 3.0, 8.8], [0, 3.8, 0]],
	]],
	[T.desde, 1, 0.42, [
		[T.desde, [-4.6, 4.4, 13], [0, 2.0, 0]],
		[T.tubo - 0.1, [-2.2, 2.0, 12], [0, 0.4, 0]],
		[T.puxa + 0.2, [1.2, -5.6, 11], [0, -5.6, 0]],
		[T.solta, [1.0, -3.0, 12.5], [0, -2.2, 0]],
		[T.chafariz - 0.1, [-0.6, 4.2, 17.5], [0, 3.3, 0]],
		[T.sem, [0.8, 4.0, 16], [0, 3.4, 0]],
	]],
	[T.sem, 1, 0.42, [
		[T.sem, [2.4, -4.8, 7.6], [0, -3.2, 0.7]],
		[T.quem2, [-1.0, -4.0, 6.8], [0, -3.4, 0.7]],
		[T.mesmo, [-1.6, -3.0, 7.8], [0, -2.9, 0.7]],
	]],
	[T.mesmo, 1, 0.42, [
		[T.mesmo, [1.8, 3.6, 15.6], [0, 2.9, 0.7]],
		[T.agora - 0.1, [0.2, 4.2, 17.4], [0, 3.6, 0.7]],
	]],
	[T.agora - 0.1, 0, 0.42, [
		[T.agora - 0.1, [-1.4, 3.6, 13.4], [0, 5.2, -10]],
		[T.salvar, [0.3, 2.9, 11.6], [0, 5.0, -10]],
		[T.cta, [0.6, 2.7, 10.8], [0, 5.0, -10]],
	]],
	[T.cta, 0, 0.42, [
		[T.cta, [-1.6, 5.0, 17.4], [0, 5.4, -10]],
		[T.cta + 1.5, [0.9, 4.0, 15.6], [0, 5.3, -10]],
		[T.fim - 1.2, [0.5, 3.4, 14.2], [0, 5.1, -10]],
		[T.fim, P0, A0],
	]],
];
const trechos = (pl: Plano[]): Trecho3D[] => pl.map(([de, m, bloom, ks]) => ({de, fog: FOG[m], dens: [[de, 0.012]], bloom, ks: ks.map(([t, p, a, f = 50]) => ({t, p, a, f}))}));

// ---------------------------------------------------------------- textos
const brilhoTxt = (c: string) => `0 0 10px ${c}, 0 0 30px ${c}, 0 0 66px ${c}, 0 6px 26px rgba(16,5,2,.95)`;
const sub: React.CSSProperties = {fontFamily: poppins, fontWeight: 800, fontSize: 46, letterSpacing: '0.12em', lineHeight: 1.3};
// a palavra sai da névoa: sobe, abre as letras e ganha foco
const Txt: React.FC<{s: number; de: number; ate: number; topo?: number; tam: number; cor: string; children: React.ReactNode; cima?: string; baixo?: string}> = ({s, de, ate, topo = 225, tam, cor, children, cima, baixo}) => {
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.3), sai = L((ate - s) / 0.14);
	return (
		<div style={{position: 'absolute', left: 30, right: 30, top: topo, textAlign: 'center', fontFamily: anton, fontSize: tam, lineHeight: 1.12, color: '#fff8f0', opacity: k * sai, letterSpacing: `${0.09 * (1 - k) + 0.01}em`, transform: `translateY(${46 * (1 - k)}px) scale(${1 + (s - de) * 0.012})`, filter: k < 0.98 ? `blur(${16 * (1 - k)}px)` : undefined, textShadow: brilhoTxt(cor)}}>
			{cima && <div style={{...sub, marginBottom: 12}}>{cima}</div>}{children}{baixo && <div style={sub}>{baixo}</div>}
		</div>
	);
};
const Capitulo: React.FC<{s: number; de: number; ate: number; n: number; nome: string; cor: string}> = ({s, de, ate, n, nome, cor}) => {
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.35), sai = L((ate - s) / 0.16);
	return (
		<div style={{position: 'absolute', top: 215, left: 0, right: 0, textAlign: 'center', opacity: k * sai, fontFamily: poppins, textShadow: '0 3px 16px rgba(0,0,0,.85)'}}>
			<div style={{fontWeight: 700, fontSize: 34, letterSpacing: '0.32em', color: '#fff', marginRight: '-0.32em'}}>CAPÍTULO {n}</div>
			<svg width={420} height={30} style={{margin: '8px auto', display: 'block'}}><path d="M10 15 Q 60 0 110 15 T 210 15 T 310 15 T 410 15" fill="none" stroke={cor} strokeWidth={6} strokeLinecap="round" strokeDasharray={440} strokeDashoffset={440 * (1 - k)} style={{filter: `drop-shadow(0 0 8px ${cor})`}} /></svg>
			<div style={{fontWeight: 900, fontSize: 66, letterSpacing: '0.05em', color: '#fff8f0', textShadow: brilhoTxt(cor)}}>{nome}</div>
		</div>
	);
};
const Gancho: React.FC<{op: number}> = ({op}) => op <= 0 ? null : (
	<div style={{position: 'absolute', top: 205, width: '100%', textAlign: 'center', opacity: op, color: '#fff8f0'}}>
		<div style={{...sub, fontSize: 60, textShadow: `0 0 22px ${COBRE}, 0 4px 18px #000`}}>UM LAGO MATOU</div>
		<div style={{fontFamily: anton, fontSize: 290, lineHeight: 1.12, textShadow: brilhoTxt(COBRE)}}>1.746</div>
		<div style={{...sub, fontSize: 60, textShadow: `0 0 22px ${COBRE}, 0 4px 18px #000`}}>PESSOAS</div>
	</div>
);
const Textos: React.FC<{s: number; T: D}> = ({s, T}) => {
	const cta = eo((s - T.cta - 0.1) / 0.4), ctaSai = L((T.fim - 0.36 - s) / 0.25), toque = Math.max(0, Math.sin(L((s - T.handle) / 0.35) * Math.PI)), animais = Math.round(3500 * eo((s - T.tres) / 1.1) / 50) * 50;
	return (
		<>
			<Gancho op={s < 8 ? L((T.casas - 0.12 - s) / 0.16) : L((s - T.fim + 0.34) / 0.28)} />
			<Txt s={s} de={T.casas - 0.05} ate={T.final - 0.12} tam={210} cor={LAMP} cima="E AS CASAS">DE PÉ</Txt>
			<Txt s={s} de={T.final} ate={T.set - 0.12} tam={165} cor={GAS} cima="NO FINAL">O QUE SEGURA<br />O LAGO HOJE?</Txt>
			<Capitulo s={s} de={T.set + 0.08} ate={T.mil + 0.3} n={1} nome="O LAGO" cor={GAS} />
			<Txt s={s} de={T.mil + 0.35} ate={T.nyos - 0.1} tam={s > T.camaroes - 0.05 ? 230 : 300} cor={COBRE} cima={s > T.camaroes - 0.05 ? undefined : 'AGOSTO DE'} baixo={s > T.camaroes - 0.05 ? 'ÁFRICA CENTRAL' : undefined}>{s > T.camaroes - 0.05 ? 'CAMARÕES' : '1986'}</Txt>
			<Txt s={s} de={T.nyos} ate={T.noite - 0.08} tam={240} cor={GAS} cima="LAGO">NYOS</Txt>
			<Txt s={s} de={T.explode - 0.05} ate={T.cap2 - 0.12} tam={280} cor={GAS} cima="A ÁGUA">EXPLODE</Txt>
			<Capitulo s={s} de={T.cap2 + 0.08} ate={T.gas - 0.08} n={2} nome="A NUVEM" cor={GAS} />
			<Txt s={s} de={T.gas - 0.02} ate={T.mais - 0.1} tam={185} cor={GAS} baixo="CO₂">GÁS CARBÔNICO</Txt>
			<Txt s={s} de={T.mais} ate={T.desce - 0.1} tam={210} cor={COBRE} cima="MAIS PESADA">QUE O AR</Txt>
			<Txt s={s} de={T.desce} ate={T.rente - 0.08} tam={280} cor={GAS} baixo="PELOS VALES">DESCE</Txt>
			<Txt s={s} de={T.chega} ate={T.quem - 0.12} tam={230} cor={COBRE} cima="CHEGA ÀS">ALDEIAS</Txt>
			<Txt s={s} de={T.respira - 0.1} ate={T.tres - 0.12} tam={s > T.desmaia - 0.05 ? 260 : 210} cor={s > T.desmaia - 0.05 ? COBRE : GAS} cima={s > T.desmaia - 0.05 ? undefined : 'QUEM'}>{s > T.desmaia - 0.05 ? 'DESMAIA' : 'RESPIRA...'}</Txt>
			<Txt s={s} de={T.tres} ate={T.depois - 0.12} tam={270} cor={COBRE} baixo="ANIMAIS MORTOS">{animais.toLocaleString('pt-BR')}</Txt>
			<Capitulo s={s} de={T.depois + 0.08} ate={T.vermelha - 0.1} n={3} nome="O SINAL" cor={FERRO} />
			<Txt s={s} de={T.vermelha - 0.04} ate={T.ferro - 0.1} tam={250} cor={FERRO}>VERMELHA</Txt>
			<Txt s={s} de={T.ferro + 0.08} ate={T.eogas - 0.12} tam={290} cor={FERRO} baixo="SUBIU DO FUNDO">FERRO</Txt>
			<Capitulo s={s} de={T.eogas + 0.08} ate={T.veio - 0.05} n={4} nome="A ORIGEM" cor={COBRE} />
			<Txt s={s} de={T.magma - 0.05} ate={T.ficava - 0.12} tam={290} cor={COBRE} baixo="BEM ABAIXO DO LAGO">MAGMA</Txt>
			<Txt s={s} de={T.preso - 0.1} ate={T.refri - 0.12} tam={s > T.pressao - 0.05 ? 240 : 230} cor={GAS} cima={s > T.pressao - 0.05 ? 'PELA' : 'GÁS'} baixo={s > T.pressao - 0.05 ? undefined : 'NO FUNDO'}>{s > T.pressao - 0.05 ? 'PRESSÃO' : 'PRESO'}</Txt>
			<Txt s={s} de={T.refri + 0.12} ate={T.naquela - 0.08} tam={172} cor={COBRE} cima="COMO UM">REFRIGERANTE</Txt>
			<Txt s={s} de={T.abriu - 0.05} ate={T.desde - 0.1} tam={300} cor={GAS} cima="A GARRAFA">ABRIU</Txt>
			<Capitulo s={s} de={T.desde + 0.08} ate={T.tubo - 0.1} n={5} nome="O TUBO" cor={LAMP} />
			<Txt s={s} de={T.tubo} ate={T.solta - 0.08} tam={270} cor={GAS} cima="DESDE">2001</Txt>
			<Txt s={s} de={T.solta} ate={T.chafariz - 0.1} tam={205} cor={GAS} cima="SOLTA O GÁS">AOS POUCOS</Txt>
			<Txt s={s} de={T.sem + 0.08} ate={T.quem2 - 0.08} tam={205} cor={COBRE}>SEM BOMBA</Txt>
			<Txt s={s} de={T.quem2} ate={T.mesmo - 0.12} tam={230} cor={GAS} cima="QUEM EMPURRA É">O GÁS</Txt>
			<Txt s={s} de={T.mesmo + 0.08} ate={T.agora - 0.2} tam={260} cor={COBRE} cima="O MESMO GÁS QUE">MATOU</Txt>
			<Txt s={s} de={T.agora + 0.05} ate={T.cta - 0.1} tam={205} cor={LAMP} cima="AGORA TRABALHA PRA">SALVAR</Txt>
			{s > T.cta && ctaSai > 0 && (
				<div style={{position: 'absolute', inset: 0, opacity: cta * ctaSai}}>
					<div style={{position: 'absolute', top: 215, width: '100%', textAlign: 'center', fontFamily: anton, fontSize: 210, lineHeight: 1, color: '#fff8f0', textShadow: brilhoTxt(GAS)}}>SEGUE</div>
					<div style={{position: 'absolute', top: 465, left: 60, right: 60, height: 148, borderRadius: 74, background: AMARELO, boxShadow: `0 0 ${36 + 50 * toque}px ${AMARELO}`, transform: `scale(${(0.8 + 0.2 * cta) * (1 + 0.06 * toque)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: poppins, fontWeight: 900, fontSize: 68, letterSpacing: '-0.01em', color: '#2a120a'}}>@historiascommotions</div>
					<div style={{position: 'absolute', top: 640, width: '100%', textAlign: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 54, color: '#fff', textShadow: '0 4px 18px #000, 0 0 30px #000'}}>pra ver a próxima história</div>
				</div>
			)}
		</>
	);
};
// passagem: um véu de névoa escura cruza a tela em poucos quadros (sem luz forte)
const Passagem: React.FC<{s: number; t: number; curta: boolean}> = ({s, t, curta}) => {
	const a = curta ? 0.13 : 0.2, b = curta ? 0.16 : 0.26, u = s - t;
	if (u < -a || u > b) return null;
	const e = u < 0 ? 1 + u / a : 1 - u / b, k = e * e * (3 - 2 * e), v = (u + a) / (a + b);
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
			<div style={{position: 'absolute', inset: 0, background: '#10181a', opacity: 0.88 * k}} />
			{Array.from({length: 9}).map((_, i) => { const y = rnd(i, 3) * 1900, x = -500 + v * 900 + rnd(i, 4) * 900, r = 420 + rnd(i, 5) * 300; return <div key={i} style={{position: 'absolute', left: x - r, top: y - r * 0.6, width: r * 2, height: r * 1.2, opacity: 0.5 * k, background: `radial-gradient(closest-side, ${i % 2 ? '#35605f' : '#4a2c20'}, transparent)`}} />; })}
		</div>
	);
};

export const lagoNyos: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const s = cena.de + frame / fps;
	const T = (cena.dados as {T: D}).T;
	const pl = planos(T);
	let i = 0;
	pl.forEach((x, j) => s >= x[0] - 1e-4 && (i = j));
	const m = pl[i][1], volta = i === pl.length - 1;
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: FOG[m]}}>
			<ThreeCanvas width={width} height={height} gl={{antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'}} camera={{fov: 50, near: 0.1, far: 900}} style={{position: 'absolute', inset: 0}}>
				<React.Fragment key={volta ? 'v' : m}>
					{m === 0 && <Vale s={volta ? s - T.fim : s} T={T} volta={volta} />}
					{m === 1 && <Fundo s={s} T={T} />}
					{m === 2 && <Refri s={s} T={T} />}
				</React.Fragment>
				<Diretor s={s} trechos={trechos(pl)} />
			</ThreeCanvas>
			<div style={{position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0'}}>
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 46%, transparent 55%, rgba(14,5,2,.5) 100%), linear-gradient(rgba(18,7,4,.6), transparent 36%)'}} />
				{!volta && <div style={{position: 'absolute', left: 0, right: 0, top: 1210, height: 420, opacity: L((s - 0.1) / 0.4) * L((T.cta - s) / 0.3), background: 'radial-gradient(closest-side, rgba(16,12,12,.3) 0%, rgba(16,12,12,.22) 35%, rgba(16,12,12,.08) 68%, transparent 100%)'}} />}
				<Textos s={s} T={T} />
				{pl.slice(1).map((p, j) => <Passagem key={j} s={s} t={p[0]} curta={p[1] === pl[j][1]} />)}
			</div>
		</div>
	);
};

// ---------------------------------------------------------------- âncoras e sons
export const cenasNyos = (b: Busca): Cena[] => {
	const i = (f: string) => b.say(f).inicio;
	const T: D = {
		matou: i('matou mil'), pessoas: b.at('pessoas'), casas: i('E as casas'), final: i('No final'), segura: b.at('segura'),
		set: b.at('Agosto') - 0.16, mil: i('mil novecentos'), camaroes: b.at('Camarões'), nyos: i('O lago Nyos'), calmo: b.at('calmo'), noite: i('À noite'), explode: b.at('explode'),
		cap2: i('Do fundo') - 0.16, nuvem: b.at('nuvem'), gas: i('gás carbônico'), mais: i('Mais pesada'), desce: i('desce pelos'), rente: b.at('rente'), chega: i('Chega às') - 0.05, quem: i('Quem respira') - 0.12, respira: b.at('respira'), desmaia: b.at('desmaia'), tres: i('Três mil') - 0.12, morrem: b.at('morrem'),
		depois: b.at('Depois') - 0.16, vermelha: b.at('vermelha'), ferro: i('É ferro') - 0.12, fundo2: i('subiu do'),
		eogas: i('E o gás') - 0.16, veio: b.at('Veio'), magma: b.at('magma'), abaixo: i('bem abaixo'), ficava: b.at('Ficava'), preso: b.at('preso'), pressao: i('pela pressão'), refri: i('como num') - 0.1, naquela: i('Naquela noite, a'), abriu: b.at('abriu'),
		desde: b.at('Desde') - 0.16, tubo: i('um tubo'), puxa: b.at('puxa'), solta: i('e solta'), chafariz: b.at('chafariz'), sem: i('Sem bomba') - 0.12, quem2: i('quem empurra'),
		mesmo: i('O mesmo') - 0.12, agora: i('agora trabalha'), salvar: b.at('salvar'),
		cta: i('Segue Histórias') - 0.12, handle: b.at('Motions'), porque: b.at('Porque'), fim: b.say('Porque, naquela noite').fim + 0.367,
	};
	const sons: [number, Som, number][] = [
		[0, 'grave', 0.5], [T.pessoas, 'apagao', 0.4], [T.casas, 'pro_whoosh_curto', 0.4], [T.final, 'pro_swipe', 0.4], [T.segura, 'subida', 0.35],
		[T.set - 0.3, 'pro_whoosh', 0.45], [T.mil + 0.35, 'pro_pouso', 0.4], [T.camaroes, 'pro_whoosh_curto', 0.35], [T.nyos, 'pro_pulso', 0.35], [T.noite, 'subida', 0.45], [T.explode, 'boom', 0.55],
		[T.cap2 - 0.3, 'pro_whoosh', 0.45], [T.gas, 'pro_pouso', 0.4], [T.mais, 'grave', 0.4], [T.desce, 'vento', 0.55], [T.chega, 'apagao', 0.4], [T.quem, 'pro_swipe', 0.3], [T.respira, 'coracao', 0.5], [T.desmaia + 0.35, 'pro_pouso', 0.35], [T.tres, 'pro_whoosh_curto', 0.4], [T.morrem, 'grave', 0.4],
		[T.depois - 0.3, 'pro_whoosh', 0.45], [T.vermelha, 'pro_pouso', 0.4], [T.ferro, 'pro_swipe', 0.4],
		[T.eogas - 0.3, 'pro_whoosh', 0.45], [T.magma, 'grave', 0.5], [T.ficava, 'pro_whoosh_curto', 0.35], [T.pressao, 'pro_pulso', 0.45], [T.refri, 'pro_swipe', 0.4], [T.naquela + 0.2, 'subida', 0.45], [T.abriu, 'pro_pop', 0.6], [T.abriu + 0.05, 'vento', 0.45],
		[T.desde - 0.3, 'pro_whoosh', 0.45], [T.tubo, 'pro_aviao', 0.35], [T.solta, 'pro_whoosh_curto', 0.4], [T.chafariz, 'vento', 0.4], [T.sem, 'pro_swipe', 0.4], [T.quem2, 'pro_pulso', 0.4],
		[T.mesmo, 'coracao', 0.5], [T.agora - 0.3, 'pro_whoosh', 0.45], [T.salvar, 'pro_frase', 0.35],
		[T.cta - 0.3, 'pro_whoosh', 0.4], [T.handle, 'pro_pop', 0.45], [T.porque, 'subida', 0.3],
	];
	const ok = sons.map(([em, som, ganho]) => ({em, som, ganho}));
	const base = {tipo: 'peca' as const, nome: 'lagoNyos', modo: 'cheia' as const, dados: {T, mistura: true}, som: null, sai: 'corte' as const};
	return [
		{...base, de: 0, ate: T.cta, sons: ok.filter((x) => x.em < T.cta)} as Cena,
		{...base, de: T.cta, ate: T.fim + 0.05, esconderLegenda: true, sons: ok.filter((x) => x.em >= T.cta)} as Cena,
	];
};

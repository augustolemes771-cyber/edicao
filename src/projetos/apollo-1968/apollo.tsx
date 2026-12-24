// apollo-1968 · orquestra: âncoras T na narração, câmera, textos, passagem de névoa escura e sons.
// O último quadro é o primeiro (na chamada o relógio da cena corre de -x até 0).
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {Busca} from '../../motor/palavras';
import type {Cena, Som} from '../../motor/plano';
import {anton, poppins} from '../../motor/tema';
import type {CenaPeca} from '../../pecas/peca';
import {AMARELO, D, Diretor, L, Trecho3D, V3, eo, rnd} from '../seca-1877/base';
import {AMBAR, CIANO, LILAS} from './kit';
import {Cabine, FOG, Nascer, Orbita, Partida, Rasante, Sala} from './mundos';

// mundos: 0 órbita, 1 partida, 2 rasante, 3 cabine, 4 nascer da Terra, 5 sala com TV
const P0: V3 = [4.5, 3.2, 21], A0: V3 = [0, 2.4, 0];
type K = [number, V3, V3, number?];
type Plano = [number, number, number, K[]];
const planos = (T: D): Plano[] => [
	[0, 0, 0.5, [
		[0, P0, A0],
		[T.atras, [-1.5, 2.2, 18], [0, 1.9, 0]],
		[T.final - 0.1, [-6, 1.6, 16], [0, 1.6, 0]],
		[T.final + 1.1, [-10, 3, 13], [0, 1.4, 0]],
		[T.set, [-13, 4, 10], [0, 1.2, 0]],
	]],
	[T.set, 1, 0.5, [
		[T.set, [5, 2.2, 17], [-0.5, 8.6, 0]],
		[T.apollo, [3, 1.6, 15], [-0.3, 8.4, 0]],
		[T.deixa, [6.5, 3.5, 19], [0, 9, 0]],
		[T.astronautas, [8.5, 9, 22], [0, 14, 0]],
		[T.longe0, [9, 13, 24], [0, 21, 0]],
	]],
	[T.longe0, 1, 0.5, [
		[T.longe0, [-3.4, 1.4, 9.5], [0, 0.7, 0]],
		[T.natal, [2.6, 2.6, 12.5], [0, 0.2, -4]],
	]],
	[T.natal, 0, 0.5, [
		[T.natal, [-7, 5, 21], [0, 1.5, 0]],
		[T.passam, [2, 3.4, 20], [0, 1.6, 0]],
		[T.radio, [9, 3, 17], [0, 1.2, 0]],
		[T.porMais, [4, 2, 16], [0, 1.4, 0]],
		[T.missao, [-3, 1.4, 14], [0, 1.6, 0]],
	]],
	[T.missao, 2, 0.34, [
		[T.missao, [-3, 14, 14], [0, 3.5, -6]],
		[T.fotografar, [1, 9, 10], [0, 3.6, -7]],
		[T.crateras, [3.5, 6, 6], [0, 0.6, -9]],
		[T.pedra, [-2.5, 4, 3], [0, 0.4, -10]],
		[T.cinza, [-0.5, 8.5, 9], [0, 2.6, -14]],
		[T.ate, [0, 10, 11], [0, 4, -16]],
	]],
	[T.ate, 3, 0.42, [
		[T.ate, [2.6, 1.6, 7.4], [-0.5, 1.4, -1]],
		[T.quarta, [0.6, 2.0, 7.0], [-0.4, 1.7, -2]],
		[T.olha, [-0.4, 2.2, 5.6], [0, 2.1, -3]],
		[T.grita, [0.5, 2.0, 5.2], [-0.2, 2.0, -3]],
		[T.aquilo + 0.3, [0.2, 2.5, 3.4], [0.1, 2.4, -8]],
		[T.bola, [0, 2.5, 2.2], [0.1, 2.5, -12]],
	]],
	[T.bola, 4, 0.5, [
		[T.bola, [0, 7, 22], [0, 8, -30]],
		[T.era, [-2.5, 8, 18], [0, 9.5, -40]],
		[T.inteira, [0, 8.5, 6], [0, 11, -70]],
		[T.pequena, [3, 10, 30], [0, 10, -60]],
		[T.sozinha, [-5, 13, 48], [0, 10.5, -60]],
		[T.ele, [-2, 11, 40], [0, 11, -70]],
	]],
	[T.ele, 3, 0.42, [
		[T.ele, [2.8, 1.8, 6.2], [-0.3, 1.2, -1]],
		[T.camera, [1.1, 1.5, 4.6], [-0.4, 1.0, -0.8]],
		[T.dispara, [0.2, 2.1, 4.4], [-0.1, 1.8, -3]],
		[T.naquela, [0, 2.6, 2.4], [0.1, 2.5, -12]],
	]],
	[T.naquela, 5, 0.42, [
		[T.naquela, [3.4, 3.4, 12.5], [-0.4, 2.3, 0]],
		[T.tres2, [0.6, 3.0, 9.6], [-0.3, 2.4, 0]],
		[T.tv, [-0.4, 2.5, 6.4], [-0.35, 2.3, 0]],
		[T.leram, [-2.6, 2.8, 9.4], [-0.6, 2.5, 0]],
		[T.mundo, [-0.4, 4.2, 12], [-0.2, 2.8, 0]],
		[T.anos, [0.4, 4.6, 12.8], [0, 2.8, 0]],
	]],
	[T.anos, 4, 0.5, [
		[T.anos, [-4, 6, 16], [0, 9, -40]],
		[T.viemos, [-1, 7, 21], [0, 7, -40]],
		[T.descobrimos, [0, 9, 14], [0, 15, -80]],
		[T.cta, [1, 9, 20], [0, 14, -80]],
	]],
	[T.cta, 0, 0.5, [
		[T.cta, [-9, 6, 22], [0, 2.6, 0]],
		[T.porque, [-1, 4.6, 24], [0, 2.6, 0]],
		[T.fim, P0, A0],
	]],
];
const trechos = (pl: Plano[]): Trecho3D[] => pl.map(([de, m, bloom, ks]) => ({de, fog: FOG[m], dens: [[de, m === 1 ? 0.006 : 0]], bloom, ks: ks.map(([t, p, a, f = 50]) => ({t, p, a, f}))}));

// ---------------------------------------------------------------- textos
const brilhoTxt = (c: string) => `0 0 10px ${c}, 0 0 30px ${c}, 0 0 66px ${c}, 0 6px 26px rgba(2,4,14,.95)`;
const sub: React.CSSProperties = {fontFamily: poppins, fontWeight: 800, fontSize: 46, letterSpacing: '0.12em', lineHeight: 1.3};
const Txt: React.FC<{s: number; de: number; ate: number; tam: number; cor: string; children: React.ReactNode; cima?: string; baixo?: string}> = ({s, de, ate, tam, cor, children, cima, baixo}) => {
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.3), sai = L((ate - s) / 0.14);
	return (
		<div style={{position: 'absolute', left: 30, right: 30, top: 225, textAlign: 'center', fontFamily: anton, fontSize: tam, lineHeight: 1.12, color: '#f6f9ff', opacity: k * sai, letterSpacing: `${0.09 * (1 - k) + 0.01}em`, transform: `translateY(${46 * (1 - k)}px) scale(${1 + (s - de) * 0.012})`, filter: k < 0.98 ? `blur(${16 * (1 - k)}px)` : undefined, textShadow: brilhoTxt(cor)}}>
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
			<div style={{fontWeight: 900, fontSize: 66, letterSpacing: '0.05em', color: '#f6f9ff', textShadow: brilhoTxt(cor)}}>{nome}</div>
		</div>
	);
};
const Gancho: React.FC<{op: number}> = ({op}) => op <= 0 ? null : (
	<div style={{position: 'absolute', top: 205, width: '100%', textAlign: 'center', opacity: op, color: '#f6f9ff'}}>
		<div style={{...sub, fontSize: 58, textShadow: `0 0 22px ${CIANO}, 0 4px 18px #000`}}>TRÊS HOMENS</div>
		<div style={{fontFamily: anton, fontSize: 250, lineHeight: 1.14, textShadow: brilhoTxt(CIANO)}}>SUMIRAM</div>
		<div style={{...sub, fontSize: 58, textShadow: `0 0 22px ${CIANO}, 0 4px 18px #000`}}>ATRÁS DA LUA</div>
	</div>
);
const Textos: React.FC<{s: number; T: D}> = ({s, T}) => {
	const cta = eo((s - T.cta - 0.1) / 0.4), ctaSai = L((T.fim - 0.36 - s) / 0.25), toque = Math.max(0, Math.sin(L((s - T.handle) / 0.35) * Math.PI));
	const mudo = Math.round(35 * eo((s - T.porMais) / 1.6));
	return (
		<>
			<Gancho op={s < 8 ? L((T.vespera - 0.1 - s) / 0.16) : L((s - T.fim + 0.34) / 0.28)} />
			<Txt s={s} de={T.vespera - 0.05} ate={T.final - 0.1} tam={230} cor={AMBAR} cima="NA VÉSPERA DE">NATAL</Txt>
			<Txt s={s} de={T.final} ate={T.set - 0.1} tam={185} cor={CIANO} cima="NO FINAL">O QUE ELES<br />ACHARAM LÁ?</Txt>
			<Capitulo s={s} de={T.set + 0.08} ate={T.apollo - 0.1} n={1} nome="A PARTIDA" cor={AMBAR} />
			<Txt s={s} de={T.set + 0.08 > T.apollo - 0.1 ? T.set : T.apollo - 0.05} ate={T.deixa - 0.06} tam={270} cor={AMBAR} cima="DEZEMBRO DE 1968">APOLLO 8</Txt>
			<Txt s={s} de={T.deixa} ate={T.longe0 - 0.1} tam={250} cor={CIANO} cima="TRÊS" baixo="A BORDO">ASTRONAUTAS</Txt>
			<Txt s={s} de={T.longe0 + 0.1} ate={T.natal - 0.1} tam={250} cor={CIANO} cima="NINGUÉM FOI">TÃO LONGE</Txt>
			<Capitulo s={s} de={T.natal + 0.08} ate={T.passam - 0.1} n={2} nome="O SILÊNCIO" cor={LILAS} />
			<Txt s={s} de={T.passam} ate={T.radio - 0.08} tam={240} cor={LILAS} cima="ELES PASSAM">POR TRÁS</Txt>
			<Txt s={s} de={T.radio} ate={T.porMais - 0.08} tam={250} cor={LILAS} cima="O RÁDIO">MUDO</Txt>
			<Txt s={s} de={T.porMais} ate={T.missao - 0.1} tam={320} cor={LILAS} cima="SEM NENHUM SINAL" baixo="MINUTOS">{mudo}</Txt>
			<Txt s={s} de={T.missao + 0.1} ate={T.crateras - 0.08} tam={190} cor={CIANO} cima="A MISSÃO">FOTOGRAFAR<br />A LUA</Txt>
			<Txt s={s} de={T.crateras} ate={T.pedra - 0.06} tam={230} cor={LILAS}>CRATERAS</Txt>
			<Txt s={s} de={T.pedra} ate={T.cinza - 0.06} tam={290} cor={LILAS}>PEDRA</Txt>
			<Txt s={s} de={T.cinza} ate={T.ate - 0.08} tam={290} cor="#8a93a8" cima="TUDO">CINZA</Txt>
			<Capitulo s={s} de={T.ate + 0.08} ate={T.quarta - 0.1} n={3} nome="A JANELA" cor={AMBAR} />
			<Txt s={s} de={T.quarta - 0.02} ate={T.olha - 0.1} tam={240} cor={AMBAR} cima="NA">4ª VOLTA</Txt>
			<Txt s={s} de={T.olha} ate={T.grita - 0.08} tam={190} cor={CIANO} cima="BILL ANDERS">OLHA PELA<br />JANELA</Txt>
			<Txt s={s} de={T.aquilo - 0.15} ate={T.bola - 0.08} tam={220} cor={AMBAR}>“OLHA<br />AQUILO!”</Txt>
			<Capitulo s={s} de={T.bola + 0.08} ate={T.era - 0.1} n={4} nome="A FOTO" cor={CIANO} />
			<Txt s={s} de={T.era} ate={T.inteira - 0.08} tam={280} cor={CIANO} cima="ERA A">TERRA</Txt>
			<Txt s={s} de={T.inteira} ate={T.pequena - 0.08} tam={270} cor={CIANO}>INTEIRA</Txt>
			<Txt s={s} de={T.pequena} ate={T.sozinha - 0.08} tam={250} cor={CIANO}>PEQUENA</Txt>
			<Txt s={s} de={T.sozinha} ate={T.ele - 0.1} tam={260} cor={LILAS} baixo="NO ESCURO">SOZINHA</Txt>
			<Txt s={s} de={T.dispara - 0.05} ate={T.naquela - 0.08} tam={290} cor={AMBAR} cima="ELE">DISPARA</Txt>
			<Capitulo s={s} de={T.naquela + 0.08} ate={T.tv - 0.1} n={5} nome="O NATAL" cor={AMBAR} />
			<Txt s={s} de={T.tv - 0.05} ate={T.leram - 0.08} tam={240} cor={CIANO} cima="AO VIVO">NA TV</Txt>
			<Txt s={s} de={T.leram} ate={T.anos - 0.1} tam={180} cor={AMBAR} cima="DA ÓRBITA DA LUA">O COMEÇO<br />DA BÍBLIA</Txt>
			<Txt s={s} de={T.anos + 0.08} ate={T.viemos - 0.08} tam={210} cor={LILAS} cima="ANOS DEPOIS">ANDERS</Txt>
			<Txt s={s} de={T.viemos} ate={T.descobrimos - 0.1} tam={200} cor={LILAS} cima="“VIEMOS">EXPLORAR<br />A LUA</Txt>
			<Txt s={s} de={T.descobrimos} ate={T.cta - 0.1} tam={200} cor={CIANO} cima="E DESCOBRIMOS">A TERRA.”</Txt>
			{s > T.cta && ctaSai > 0 && (
				<div style={{position: 'absolute', inset: 0, opacity: cta * ctaSai}}>
					<div style={{position: 'absolute', top: 215, width: '100%', textAlign: 'center', fontFamily: anton, fontSize: 210, lineHeight: 1, color: '#f6f9ff', textShadow: brilhoTxt(CIANO)}}>SEGUE</div>
					<div style={{position: 'absolute', top: 465, left: 60, right: 60, height: 148, borderRadius: 74, background: AMARELO, boxShadow: `0 0 ${36 + 50 * toque}px ${AMARELO}`, transform: `scale(${(0.8 + 0.2 * cta) * (1 + 0.06 * toque)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: poppins, fontWeight: 900, fontSize: 68, letterSpacing: '-0.01em', color: '#0a1030'}}>@historiascommotions</div>
					<div style={{position: 'absolute', top: 640, width: '100%', textAlign: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 54, color: '#fff', textShadow: '0 4px 18px #000, 0 0 30px #000'}}>pra ver a próxima história</div>
				</div>
			)}
		</>
	);
};
const Passagem: React.FC<{s: number; t: number; curta: boolean}> = ({s, t, curta}) => {
	const a = curta ? 0.13 : 0.2, b = curta ? 0.16 : 0.26, u = s - t;
	if (u < -a || u > b) return null;
	const e = u < 0 ? 1 + u / a : 1 - u / b, k = e * e * (3 - 2 * e), v = (u + a) / (a + b);
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
			<div style={{position: 'absolute', inset: 0, background: '#060a18', opacity: 0.88 * k}} />
			{Array.from({length: 9}).map((_, i) => { const y = rnd(i, 3) * 1900, x = -500 + v * 900 + rnd(i, 4) * 900, r = 420 + rnd(i, 5) * 300; return <div key={i} style={{position: 'absolute', left: x - r, top: y - r * 0.6, width: r * 2, height: r * 1.2, opacity: 0.5 * k, background: `radial-gradient(closest-side, ${i % 2 ? '#27457c' : '#3a2a66'}, transparent)`}} />; })}
		</div>
	);
};

export const apollo8: React.FC<{cena: CenaPeca}> = ({cena}) => {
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
					{m === 0 && <Orbita s={volta ? s - T.fim : s} T={T} />}
					{m === 1 && <Partida s={s} T={T} />}
					{m === 2 && <Rasante s={s} T={T} />}
					{m === 3 && <Cabine s={s} T={T} />}
					{m === 4 && <Nascer s={s} T={T} />}
					{m === 5 && <Sala s={s} T={T} />}
				</React.Fragment>
				<Diretor s={s} trechos={trechos(pl)} />
			</ThreeCanvas>
			<div style={{position: 'absolute', width: 1080, height: 1920, transform: `scale(${width / 1080})`, transformOrigin: '0 0'}}>
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 46%, transparent 55%, rgba(2,3,10,.55) 100%), linear-gradient(rgba(2,4,14,.55), transparent 36%)'}} />
				{!volta && <div style={{position: 'absolute', left: 0, right: 0, top: 1210, height: 420, opacity: L((s - 0.1) / 0.4) * L((T.cta - s) / 0.3), background: 'radial-gradient(closest-side, rgba(4,6,16,.4) 0%, rgba(4,6,16,.28) 35%, rgba(4,6,16,.1) 68%, transparent 100%)'}} />}
				<Textos s={s} T={T} />
				{pl.slice(1).map((p, j) => <Passagem key={j} s={s} t={p[0]} curta={p[1] === pl[j][1]} />)}
			</div>
		</div>
	);
};

// ---------------------------------------------------------------- âncoras e sons
export const cenasApollo = (b: Busca): Cena[] => {
	const i = (f: string) => b.say(f).inicio;
	const T: D = {
		atras: b.at('atrás'), vespera: i('na véspera'), final: i('No final'),
		set: b.at('Dezembro') - 0.16, apollo: i('A Apollo'), deixa: b.at('deixa'), astronautas: b.at('astronautas'), longe0: i('Ninguém tinha') - 0.16,
		natal: i('Na noite') - 0.16, passam: i('E passam'), radio: i('O rádio'), mudo: b.at('mudo'), porMais: i('Por mais'),
		missao: i('A missão') - 0.16, fotografar: b.at('fotografar'), crateras: b.at('Crateras'), pedra: b.at('Pedra'), cinza: i('Tudo cinza'),
		ate: b.at('Até') - 0.16, quarta: i('na quarta'), olha: i('Bill Anders'), grita: i('E grita'), aquilo: b.at('aquilo'),
		bola: i('Uma bola') - 0.14, era: i('Era a'), inteira: b.at('Inteira'), pequena: b.at('Pequena'), sozinha: b.at('Sozinha'),
		ele: i('Ele pega') - 0.12, camera: b.at('câmera'), dispara: b.at('dispara'),
		naquela: b.at('Naquela') - 0.16, tres2: i('os três'), tv: i('ao vivo'), leram: i('E leram'), mundo: b.at('mundo'),
		anos: b.at('Anos') - 0.16, viemos: b.at('viemos'), descobrimos: i('e descobrimos'),
		cta: i('Segue Histórias') - 0.12, handle: b.at('Motions'), porque: b.at('Porque'), fim: b.say('há cinquenta e oito anos').fim + 0.35,
	};
	const sons: [number, Som, number][] = [
		[0, 'grave', 0.5], [T.atras, 'apagao', 0.4], [T.vespera, 'pro_pouso', 0.4], [T.final, 'pro_swipe', 0.4],
		[T.set - 0.3, 'pro_whoosh', 0.45], [T.apollo, 'grave', 0.5], [T.deixa - 0.4, 'subida', 0.45], [T.deixa + 0.2, 'boom', 0.45], [T.longe0, 'pro_whoosh_curto', 0.4],
		[T.natal - 0.3, 'pro_whoosh', 0.45], [T.passam, 'pro_swipe', 0.4], [T.mudo, 'apagao', 0.55], [T.porMais, 'coracao', 0.5],
		[T.missao - 0.3, 'pro_whoosh', 0.45], [T.fotografar, 'pro_pulso', 0.4], [T.crateras, 'pro_pouso', 0.35], [T.pedra, 'pro_pouso', 0.35], [T.cinza, 'grave', 0.4],
		[T.ate - 0.3, 'pro_whoosh', 0.45], [T.quarta, 'pro_pulso', 0.4], [T.olha, 'pro_swipe', 0.35], [T.grita, 'subida', 0.45],
		[T.bola - 0.3, 'pro_whoosh', 0.45], [T.era, 'boom', 0.4], [T.inteira, 'pro_whoosh_curto', 0.3], [T.pequena, 'pro_whoosh_curto', 0.3], [T.sozinha, 'vento', 0.4],
		[T.ele, 'pro_swipe', 0.4], [T.dispara, 'pro_pop', 0.6],
		[T.naquela - 0.3, 'pro_whoosh', 0.45], [T.tv, 'pro_pulso', 0.4], [T.leram, 'pro_frase', 0.35],
		[T.anos - 0.3, 'pro_whoosh', 0.45], [T.descobrimos, 'pro_frase', 0.4],
		[T.cta - 0.3, 'pro_whoosh', 0.4], [T.handle, 'pro_pop', 0.45], [T.porque, 'subida', 0.3],
	];
	const ok = sons.map(([em, som, ganho]) => ({em, som, ganho}));
	const base = {tipo: 'peca' as const, nome: 'apollo8', modo: 'cheia' as const, dados: {T, mistura: true}, som: null, sai: 'corte' as const};
	return [
		{...base, de: 0, ate: T.cta, sons: ok.filter((x) => x.em < T.cta)} as Cena,
		{...base, de: T.cta, ate: T.fim + 0.15, esconderLegenda: true, sons: ok.filter((x) => x.em >= T.cta)} as Cena,
	];
};

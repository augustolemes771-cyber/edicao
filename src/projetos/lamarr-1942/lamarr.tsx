// lamarr-1942 · orquestra: âncoras T na narração, câmera de todos os capítulos, textos neon e sons. O último quadro é igual ao primeiro.
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {Busca} from '../../motor/palavras';
import type {Cena, Som} from '../../motor/plano';
import {anton, poppins} from '../../motor/tema';
import type {CenaPeca} from '../../pecas/peca';
import {D, Diretor, Estrelas, L, Trecho3D, V3, chave, eo} from '../seca-1877/base';
import {Arquivo, XG} from './arquivo';
import {Heranca, XB, ZB} from './heranca';
import {AMAR, FUNDO, OURO, ROSA, RUIM, TURQ} from './kit';
import {Mar, XM} from './mar';
import {Palco} from './palco';
import {Rolos, Sala, XP, XR} from './piano';

const INICIO = {p: [0, 3.0, 11.2] as V3, a: [0, 3.5, -2] as V3, f: 54};
// o Diretor soma um balanço de mão que depende do tempo: a última chave desconta a diferença para o quadro final casar com o primeiro
const mao = (t: number) => [Math.sin(t * 1.1) * 0.05 + Math.sin(t * 2.3) * 0.02, Math.sin(t * 0.9 + 2) * 0.04];
const volta = (fim: number) => { const a = mao(0), b = mao(fim); return {...INICIO, p: [INICIO.p[0] + a[0] - b[0], INICIO.p[1] + a[1] - b[1], INICIO.p[2]] as V3}; };
const trechos = (T: D): Trecho3D[] => {
	const x = (v: V3, o: number): V3 => [v[0] + o, v[1], v[2]];
	return [
		// gancho: o set, por trás do arco, a prancheta onde o torpedo de luz vira fone
		{de: 0, fog: FUNDO, dens: [[0, 0.018]], bloom: 0.55, ks: [
			{t: 0, ...INICIO},
			{t: 1.5, p: [-0.5, 2.8, 8.4], a: [0, 3.2, -3], f: 53},
			{t: T.casa - 0.1, p: [-1.75, 2.8, 3.0], a: [-0.9, 3.2, -9], f: 54},
			{t: T.casa + 0.65, p: [-1.1, 3.1, -3.4], a: [0, 3.6, -15], f: 54},
			{t: T.torpedos, p: [0.6, 3.5, -6.6], a: [0, 3.5, -15], f: 52},
			{t: T.parente, p: [-0.5, 3.9, -7.2], a: [0, 3.6, -15], f: 52},
			{t: T.ouvido, p: [0.3, 3.9, -7.9], a: [0, 3.8, -15], f: 50},
			{t: T.mil, p: [0, 3.9, -10.6], a: [0, 3.8, -15], f: 46},
		]},
		// 1 · o torpedo
		{de: T.mil, fog: '#04141c', dens: [[T.mil, 0.013], [T.torpedo - 0.45, 0.013], [T.torpedo, 0.026]], bloom: 0.55, ks: [
			{t: T.mil, p: x([9, 12, 44], XM), a: x([-3, 4, 14], XM), f: 56},
			{t: T.segunda, p: x([9, 6, 26], XM), a: x([-3, 3.4, 12], XM), f: 54},
			{t: T.torpedo - 0.4, p: x([7.5, 1.3, 11], XM), a: x([-2.5, 1.0, 11.5], XM), f: 54},
			{t: T.torpedo + 0.3, p: x([6.2, -2.0, 5], XM), a: x([0, -2.8, 0.4], XM), f: 58},
			{t: T.ponto, p: x([5.2, -1.9, -5.5], XM), a: x([0, -2.6, 1], XM), f: 58},
			{t: T.inimigo - 0.35, p: x([5.4, -1.6, 3], XM), a: x([-0.5, -2.4, -5], XM), f: 58},
			{t: T.inimigo + 0.5, p: x([1.9, -1.3, 11.5], XM), a: x([0.4, -2.2, -14], XM), f: 56},
			{t: T.embaralha + 0.6, p: x([2.2, -1.6, 10], XM), a: x([0.1, -2.6, -8], XM), f: 56},
			{t: T.perde1, p: x([2.4, -1.9, 9], XM), a: x([0.3, -3.2, -4], XM), f: 56},
			{t: T.hedy, p: x([1.6, -3.4, 3.6], XM), a: x([2.6, -8, -6], XM), f: 52},
		]},
		// 2 · a ideia: a sala
		{de: T.hedy, fog: '#12081f', dens: [[T.hedy, 0.02]], bloom: 0.5, ks: [
			{t: T.hedy, p: x([-4.2, 2.6, 5.4], XP), a: x([-2.4, 3.2, 1.4], XP), f: 50},
			{t: T.pensou + 0.4, p: x([-3.0, 3.1, 7.8], XP), a: x([-2.2, 3.7, 1.2], XP), f: 50},
			{t: T.com, p: x([-1.2, 3.1, 8.6], XP), a: x([-1.5, 3.5, 1], XP), f: 51},
			{t: T.antheil + 0.2, p: x([1.9, 2.9, 9.6], XP), a: x([1.35, 2.9, 0], XP), f: 52},
			{t: T.piano, p: x([0.2, 3.0, 6.6], XP), a: x([0, 2.35, 0], XP), f: 50},
			{t: T.dois - 0.35, p: x([0, 2.6, 3.1], XP), a: x([0, 2.25, 0], XP), f: 50},
			{t: T.dois - 0.05, p: x([0, 2.4, 1.0], XP), a: x([0, 2.36, 0], XP), f: 48},
		]},
		// 2 · a ideia: os dois rolos e as 88 faixas
		{de: T.dois - 0.05, fog: '#0e0820', dens: [[T.dois, 0.016]], bloom: 0.55, ks: [
			{t: T.dois - 0.05, p: x([0, 7, 10], XR), a: x([0, 7, 0], XR), f: 60},
			{t: T.dois + 0.55, p: x([-0.8, 7.2, 13.4], XR), a: x([0, 6.6, 4], XR), f: 52},
			{t: T.navio, p: x([1, 7.8, 16.4], XR), a: x([0, 7.6, 0], XR), f: 52},
			{t: T.outro + 0.4, p: x([0.6, 6.6, 17.6], XR), a: x([0, 6.8, 0], XR), f: 52},
			{t: T.pula + 0.4, p: x([-1.2, 7.4, 17.4], XR), a: x([0, 6.9, 0], XR), f: 52},
			{t: T.teclas, p: x([1.2, 7.8, 16.6], XR), a: x([0, 6.9, 0], XR), f: 52},
			{t: T.agosto, p: x([0.2, 7, 4], XR), a: x([0, 7, 0], XR), f: 50},
		]},
		// 3 · a gaveta
		{de: T.agosto, fog: '#0c0a1c', dens: [[T.agosto, 0.02]], bloom: 0.5, ks: [
			{t: T.agosto, p: x([-1.8, 5.4, 8.2], XG), a: x([0, 4.9, 4], XG), f: 54},
			{t: T.patente, p: x([0.8, 4.9, 10.8], XG), a: x([0, 4.4, 4], XG), f: 52},
			{t: T.soq, p: x([-0.7, 4.9, 10.4], XG), a: x([0, 4.4, 4], XG), f: 52},
			{t: T.ideia2, p: x([-0.4, 6.0, 10.6], XG), a: x([0, 4.0, 2], XG), f: 52},
			{t: T.gaveta, p: x([0.6, 5.2, 7.6], XG), a: x([0, 2.9, 0], XG), f: 52},
			{t: T.os, p: x([0.4, 3.6, 8.6], XG), a: x([0, 3.0, 0], XG), f: 52},
			{t: T.lucraram, p: x([-0.5, 3.3, 11.6], XG), a: x([0, 3.4, 0], XG), f: 54},
			{t: T.entao, p: x([0, 3.2, 14], XG), a: x([0, 3.8, 0], XG), f: 56},
		]},
		// 4 · a herança
		{de: T.entao, fog: '#0a0820', dens: [[T.entao, 0.017]], bloom: 0.55, ks: [
			{t: T.entao, p: x([0, 3.4, 6], XB), a: x([0, 4, 0], XB), f: 60},
			{t: T.wifi, p: x([-1.0, 3.2, 11.4], XB), a: x([0, 3.4, 0], XB), f: 52},
			{t: T.nao2 + 0.25, p: x([0.7, 3.3, 10.4], XB), a: x([0, 3.2, 0], XB), f: 52},
			{t: T.nem + 0.1, p: x([0.6, 3.5, 3.5], XB), a: x([0, 4.2, -14], XB), f: 54},
			{t: T.mas - 0.4, p: x([0, 3.6, -29], XB), a: x([0, 4.6, -48], XB), f: 56},
			{t: T.mas + 0.6, p: x([-2.0, 5.6, ZB + 22], XB), a: x([0, 5.3, ZB], XB), f: 54},
			{t: T.bluetooth + 0.6, p: x([3.2, 6.0, ZB + 21.5], XB), a: x([0, 5.3, ZB], XB), f: 54},
			{t: T.seisc + 0.4, p: x([-1.6, 6.0, ZB + 21.5], XB), a: x([0, 5.3, ZB], XB), f: 54},
			{t: T.noventa, p: x([0, 8.4, ZB + 6], XB), a: x([0, 9, ZB], XB), f: 50},
		]},
		// 5 · o prêmio e a chamada: de volta ao palco, até o enquadramento do começo
		{de: T.noventa, fog: FUNDO, dens: [[T.noventa, 0.018]], bloom: 0.55, ks: [
			{t: T.noventa, p: [3.4, 5.4, 4.4], a: [0, 3.4, -1], f: 56},
			{t: T.premio + 0.2, p: [-1.4, 3.3, 6.6], a: [-0.5, 2.9, 0], f: 52},
			{t: T.contam, p: [-1.9, 3.2, 6.2], a: [-0.5, 2.9, 0], f: 52},
			{t: T.hora, p: [-0.6, 3.1, 7.0], a: [-0.2, 3.1, 0], f: 52},
			{t: T.cta + 0.4, p: [0.5, 3.4, 9.2], a: [0, 3.4, -2], f: 54},
			{t: T.fim - 0.9, p: [0.2, 3.1, 10.8], a: [0, 3.5, -2], f: 54},
			{t: T.fim, ...volta(T.fim)},
		]},
	];
};

// ---------------------------------------------------------------- textos neon
const sombra = (cor: string) => `0 0 10px ${cor}, 0 0 28px ${cor}, 0 0 70px ${cor}, 0 6px 26px rgba(0,0,0,.75)`;
const Neon: React.FC<{s: number; de: number; ate: number; topo: number; tam: number; cor: string; children: React.ReactNode}> = ({s, de, ate, topo, tam, cor, children}) => {
	if (s < de || s > ate) return null;
	const k = eo((s - de) / 0.28), sai = L((ate - s) / 0.16), pisca = s - de < 0.3 ? (Math.floor((s - de) * 30) % 3 === 1 ? 0.45 : 1) : 1;
	return <div style={{position: 'absolute', left: 50, right: 50, top: topo, textAlign: 'center', fontFamily: anton, fontSize: tam, lineHeight: 1.08, letterSpacing: '0.01em', color: '#fff8ef', opacity: k * sai * pisca, transform: `scale(${1.18 - 0.18 * k + (s - de) * 0.012})`, textShadow: sombra(cor)}}>{children}</div>;
};
const Sub: React.FC<{children: React.ReactNode; tam?: number}> = ({children, tam = 46}) => <div style={{fontFamily: poppins, fontWeight: 800, fontSize: tam, letterSpacing: '0.14em', marginRight: '-0.14em'}}>{children}</div>;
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
// título do primeiro quadro; volta igual no último
const Titulo: React.FC<{op: number}> = ({op}) => op <= 0 ? null : <div style={{position: 'absolute', top: 215, left: 40, right: 40, textAlign: 'center', opacity: op, fontFamily: anton, fontSize: 178, lineHeight: 1.08, color: '#fff8ef', textShadow: sombra(ROSA)}}>ELA ERA ATRIZ</div>;

const Textos: React.FC<{s: number; T: D}> = ({s, T}) => {
	const cta = eo((s - T.cta - 0.05) / 0.4), ctaSai = L((T.fim - 0.42 - s) / 0.25), toque = Math.max(0, Math.sin(L((s - T.handle) / 0.35) * Math.PI));
	return (
		<>
			<Titulo op={s < 5 ? L((T.casa - 0.1 - s) / 0.2) : L((s - T.fim + 0.38) / 0.3)} />
			<Neon s={s} de={T.inventava - 0.1} ate={T.final - 0.05} topo={215} tam={178} cor={TURQ}>E INVENTORA</Neon>
			<Neon s={s} de={T.ouvido - 0.75} ate={T.mil - 0.02} topo={215} tam={165} cor={ROSA}>NO SEU OUVIDO</Neon>
			<Capitulo s={s} de={T.mil + 0.12} n={1} nome="O TORPEDO" cor={TURQ} />
			<Neon s={s} de={T.quarenta - 0.1} ate={T.torpedo - 0.1} topo={420} tam={280} cor={TURQ}>1940</Neon>
			<Neon s={s} de={T.ponto - 0.05} ate={T.inimigo - 0.05} topo={235} tam={165} cor={RUIM}>PONTO FRACO</Neon>
			<Neon s={s} de={T.embaralha} ate={T.perde1 - 0.1} topo={235} tam={118} cor={RUIM}>SINAL EMBARALHADO</Neon>
			<Neon s={s} de={T.perde1 + 0.15} ate={T.hedy - 0.05} topo={235} tam={190} cor={RUIM}>PERDIDO</Neon>
			<Capitulo s={s} de={T.hedy + 0.12} n={2} nome="A IDEIA" cor={ROSA} />
			<Neon s={s} de={T.nunca - 0.05} ate={T.com - 0.02} topo={235} tam={150} cor={ROSA}>NUNCA PARADO</Neon>
			<Neon s={s} de={T.com + 0.1} ate={T.piano - 0.1} topo={215} tam={140} cor={TURQ}>GEORGE ANTHEIL<Sub>COMPOSITOR</Sub></Neon>
			<Neon s={s} de={T.piano - 0.05} ate={T.dois - 0.1} topo={250} tam={116} cor={OURO}>PIANO AUTOMÁTICO</Neon>
			<Neon s={s} de={T.dois + 0.05} ate={T.girando - 0.05} topo={250} tam={190} cor={ROSA}>2 ROLOS</Neon>
			<Neon s={s} de={T.girando} ate={T.navio - 0.1} topo={250} tam={170} cor={TURQ}>EM SINCRONIA</Neon>
			<Neon s={s} de={T.oitenta - 0.1} ate={T.agosto - 0.05} topo={205} tam={138} cor={TURQ}>88 FREQUÊNCIAS</Neon>
			<Capitulo s={s} de={T.agosto + 0.1} n={3} nome="A GAVETA" cor={OURO} />
			<Neon s={s} de={T.gaveta + 0.12} ate={T.os - 0.02} topo={235} tam={185} cor={RUIM}>ENGAVETADA</Neon>
			<Neon s={s} de={T.lucraram - 0.35} ate={T.entao - 0.04} topo={235} tam={200} cor={RUIM}>LUCRO: ZERO</Neon>
			<Capitulo s={s} de={T.entao + 0.1} n={4} nome="A HERANÇA" cor={TURQ} />
			<Neon s={s} de={T.nao2 - 0.02} ate={T.nem + 0.05} topo={430} tam={330} cor={RUIM}>NÃO</Neon>
			<Neon s={s} de={T.nem + 0.15} ate={T.mas - 0.05} topo={235} tam={120} cor={OURO}>OUTROS PENSARAM<br />ANTES</Neon>
			<Neon s={s} de={T.bluetooth - 0.08} ate={T.seisc - 0.35} topo={190} tam={175} cor={TURQ}>BLUETOOTH</Neon>
			<Neon s={s} de={T.seisc - 0.33} ate={T.noventa - 0.04} topo={165} tam={200} cor={ROSA}>{String(Math.round(chave(s, [[T.seisc - 0.33, 79], [T.seisc + 0.45, 1600]]))).replace(/\B(?=(\d{3})+$)/g, '.')}<Sub tam={42}>TROCAS POR SEGUNDO</Sub></Neon>
			<Capitulo s={s} de={T.noventa + 0.08} n={5} nome="O PRÊMIO" cor={TURQ} />
			<Neon s={s} de={T.contam - 0.0} ate={T.hora - 0.1} topo={250} tam={250} cor={OURO}>1997</Neon>
			<Neon s={s} de={T.hora - 0.03} ate={T.cta - 0.02} topo={250} tam={158} cor={ROSA}>“JÁ ERA HORA”</Neon>
			{s > T.cta - 0.05 && (
				<div style={{position: 'absolute', inset: 0, opacity: cta * ctaSai}}>
					<div style={{position: 'absolute', top: 225, width: '100%', textAlign: 'center', fontFamily: anton, fontSize: 210, lineHeight: 1, color: '#fff8ef', textShadow: sombra(ROSA)}}>SEGUE</div>
					<div style={{position: 'absolute', top: 470, left: 60, right: 60, height: 148, borderRadius: 74, background: AMAR, boxShadow: `0 0 ${36 + 50 * toque}px ${AMAR}`, transform: `scale(${(0.8 + 0.2 * cta) * (1 + 0.06 * toque)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: poppins, fontWeight: 900, fontSize: 68, letterSpacing: '-0.01em', color: '#150c06'}}>@historiascommotions</div>
					<div style={{position: 'absolute', top: 650, width: '100%', textAlign: 'center', fontFamily: poppins, fontWeight: 800, fontSize: 54, color: '#fff', textShadow: '0 4px 18px #000, 0 0 30px #000'}}>pra ver a próxima história</div>
				</div>
			)}
		</>
	);
};

export const lamarr1942: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const frame = useCurrentFrame();
	const {fps, width, height} = useVideoConfig();
	const s = cena.de + frame / fps, T = (cena.dados as {T: D}).T, tr = trechos(T);
	let i = 0;
	tr.forEach((x, j) => s >= x.de && (i = j));
	const dens = chave(s, tr[i].dens), k = width / 1080;
	const mergulho = L(1 - Math.abs(s - T.torpedo + 0.14) / 0.2);
	const portal = tr.slice(1).map((x, j) => ({c: [TURQ, ROSA, '#ff7ac0', OURO, TURQ, '#ff7ac0'][j], o: s < x.de ? L(1 - (x.de - s) / 0.22) : L(1 - (s - x.de) / 0.36)}));
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: FUNDO}}>
			<ThreeCanvas width={width} height={height} gl={{antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'}} camera={{fov: 52, near: 0.1, far: 900}} style={{position: 'absolute', inset: 0}}>
				{(i === 0 || i === 6) && <Palco s={s} tt={i === 0 ? s : s - T.fim} T={T} />}
				{i === 1 && <Mar s={s} T={T} fog={tr[1].fog} dens={dens} />}
				{i === 2 && <Sala s={s} T={T} />}
				{i === 3 && <Rolos s={s} T={T} />}
				{i === 4 && <Arquivo s={s} T={T} />}
				{i === 5 && <Heranca s={s} T={T} />}
				{i === 1 && s < T.torpedo && <Estrelas centro={[XM, 0, 0]} op={0.8} />}
				<Diretor s={s} trechos={tr} />
			</ThreeCanvas>
			<div style={{position: 'absolute', width: 1080, height: 1920, transform: `scale(${k})`, transformOrigin: '0 0'}}>
				{mergulho > 0 && <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#aef6ee, #1a8f92 60%, #0a4a55)', opacity: mergulho * 0.8}} />}
				{portal.map((p, j) => p.o > 0 && <div key={j} style={{position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 46%, #fff2e6 0%, ${p.c} 45%, ${p.c} 100%)`, opacity: p.o * p.o * 0.94}} />)}
				<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 46%, transparent 52%, rgba(4,2,10,.6) 100%), linear-gradient(rgba(4,2,10,.4), transparent 26%)'}} />
				<Textos s={s} T={T} />
			</div>
		</div>
	);
};

// ---------------------------------------------------------------- âncoras e sons
export const cenasLamarr = (b: Busca): Cena[] => {
	const i = (f: string, n = 1) => b.say(f, n).inicio;
	const T: D = {
		casa: i('Em casa'), inventava: b.at('inventava'), torpedos: b.at('torpedos'), final: i('E no final'), parente: b.at('parente'), ideia: b.at('ideia'), ouvido: b.at('ouvido'),
		mil: i('Mil novecentos') - 0.12, quarenta: b.at('quarenta'), segunda: b.at('Segunda'), torpedo: i('Torpedo guiado'), ponto: b.at('ponto'), inimigo: b.at('inimigo'), embaralha: b.at('embaralha'), perde1: i('E ele se perde') + 0.1,
		hedy: i('Hedy Lamarr pensou') - 0.12, pensou: b.at('pensou'), nunca: b.at('nunca'), com: i('Com o compositor'), antheil: b.at('George'), piano: i('piano automático'),
		dois: i('Dois rolos'), girando: b.at('girando'), navio: i('um no navio'), outro: i('outro no'), pula: b.at('pula'), oitenta: b.at('oitenta'), teclas: b.at('teclas'),
		agosto: b.at('Agosto') - 0.12, patente: b.at('patente'), aprovada: b.at('aprovada') + 0.12, soq: i('Só que'), nao1: i('não usou') + 0.1, ideia2: i('A ideia foi'), gaveta: b.at('gaveta') + 0.1, os: i('e os dois'), lucraram: b.at('lucraram'),
		entao: b.at('Então') - 0.12, wifi: i('Wi-Fi'), nao2: b.at('Não', 2), nem: i('E nem foi'), mas: i('Mas esse'), bluetooth: b.at('Bluetooth'), canal: b.at('canal'), seisc: b.at('seiscentas'),
		noventa: i('Em noventa') - 0.12, premio: b.at('prêmio'), contam: b.at('Contam'), hora: i('já era hora'),
		cta: i('Segue Histórias'), handle: b.at('Motions'), fim: b.say('quem foi Hedy Lamarr').fim + 0.27,
	};
	const sons: [number, Som, number][] = [
		[0, 'impacto', 0.6], [T.casa - 0.2, 'pro_whoosh', 0.5], [T.inventava, 'pro_digita', 0.4], [T.torpedos, 'pro_pulso', 0.55], [T.parente - 0.3, 'subida', 0.45], [T.ouvido, 'pro_pop', 0.5],
		[T.mil - 0.3, 'pro_whoosh', 0.55], [T.quarenta, 'impacto', 0.5], [T.torpedo - 0.3, 'whoosh', 0.5], [T.ponto, 'pro_tick', 0.5], [T.inimigo, 'boom', 0.55], [T.embaralha, 'glitch', 0.55], [T.perde1 + 0.1, 'apagao', 0.5],
		[T.hedy - 0.3, 'pro_whoosh', 0.55], [T.pensou, 'pro_pop', 0.45], [T.nunca, 'pro_digita', 0.4], [T.com, 'pro_swipe', 0.45], [T.piano, 'pro_pouso', 0.5],
		[T.dois - 0.3, 'pro_whoosh', 0.5], [T.girando, 'fita', 0.45], [T.navio - 0.1, 'pro_whoosh_curto', 0.5], [T.outro, 'pro_whoosh_curto', 0.5], [T.pula, 'pro_pulso', 0.55], [T.oitenta, 'impacto', 0.5], [T.teclas - 0.3, 'pro_swipe', 0.45],
		[T.agosto - 0.3, 'pro_whoosh', 0.55], [T.aprovada, 'carimbo', 0.75], [T.nao1, 'carimbo', 0.75], [T.ideia2, 'pro_whoosh_curto', 0.45], [T.gaveta + 0.12, 'tranca', 0.7], [T.lucraram - 0.3, 'apagao', 0.45],
		[T.entao - 0.3, 'pro_whoosh', 0.55], [T.wifi, 'pro_pulso', 0.5], [T.nao2, 'pro_quebra', 0.6], [T.nem, 'pro_whoosh', 0.5], [T.mas, 'subida', 0.4], [T.bluetooth, 'pro_pouso', 0.55], [T.canal, 'pro_digita', 0.4], [T.seisc + 0.4, 'impacto', 0.5],
		[T.noventa - 0.3, 'pro_whoosh', 0.55], [T.premio - 0.2, 'pro_pouso', 0.6], [T.contam, 'pro_tick', 0.45], [T.hora, 'impacto', 0.55], [T.cta - 0.1, 'pro_whoosh_curto', 0.5], [T.handle, 'pro_pop', 0.55], [T.fim - 0.6, 'pro_swipe', 0.4],
	];
	const ok = sons.map(([em, som, ganho]) => ({em, som, ganho}));
	const base = {tipo: 'peca' as const, nome: 'lamarr1942', modo: 'cheia' as const, dados: {T, mistura: true}, som: null, sai: 'corte' as const};
	return [
		{...base, de: 0, ate: T.cta - 0.06, sons: ok.filter((x) => x.em < T.cta - 0.06)} as Cena,
		{...base, de: T.cta - 0.06, ate: T.fim, esconderLegenda: true, sons: ok.filter((x) => x.em >= T.cta - 0.06)} as Cena,
	];
};

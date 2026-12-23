// lago-nyos · cenários: o vale com o lago na cratera (gancho, estouro, nuvem, aldeia, pasto, lago vermelho, amanhecer), o corte do lago
// até o magma (ferro, gás preso, tubo e chafariz) e a garrafa. A orquestra (nyos.tsx) monta só o que está em cena.
import React from 'react';
import * as THREE from 'three';
import {Ceu, Lua} from '../estrela-belem/kit';
import {Brilho, D, Estrelas, L, Letreiro, Particulas, V3, chave, eio, eo, lerp, rnd} from '../seca-1877/base';
import {Agua, Balsa, Bolhas, Braco, CR, CZ, Cabana, Chafariz, Corte, FUNDO_LAGO, Floco, GAS, Garrafa, LAMP, MATA, Mata, Morador, NIVEL, Nuvem, Palmeira, SOLTO, Terra, Tubo, Zebu, alt, flocosColuna, flocosCratera, flocosVale, lerpB, luzMat, mat, modulo, zFrente} from './kit';

export const FOG = ['#1f100b', '#241009', '#1a0d0a'];
const no = (x: number, z: number, e = 0): V3 => [x, alt(x, z) + e, z];
const CASAS: [number, number, number, number][] = [[-3.4, -2.2, 1.25, 0.35], [3.6, -3.4, 1.3, -0.35], [0.3, -8.6, 1.15, 0.05], [-6.6, -7.2, 1.2, 0.5], [6.9, -8.4, 1.2, -0.5], [-3.2, -12.6, 1.05, 0.2], [4.2, -13.4, 1.05, -0.2]];
const REBANHO = Array.from({length: 15}, (_, i) => { const l = Math.floor(i / 4); return {x: ((i % 4) - 1.5) * 2.75 + (l % 2) * 1.1 + (rnd(i, 2) - 0.5) * 0.7, z: 19 - l * 3.1 - rnd(i, 3) * 1.1, r: (i % 2 ? Math.PI : 0) + (rnd(i, 1) - 0.5) * 0.9}; });
const SEGURA: Braco = {o: [-0.95, 0, 0.12], c: -0.5}, APONTA: Braco = {o: [-1.75, 0, 0.1], c: -0.1}, TESTA: Braco = {o: [-1.35, 0, -0.35], c: -1.75};
export const HOMEM: V3 = [0.15, 0, 3.4];

export const Vale: React.FC<{s: number; T: D; volta: boolean}> = ({s, T, volta}) => {
	// fases: gancho (e chamada, com s negativo até 0), 1 o lago, 2 a nuvem, 3 vermelho, 6 amanhecer
	const fase = volta || s < T.set ? 0 : s < T.cap2 ? 1 : s < T.depois ? 2 : s < T.agora - 0.2 ? 3 : 6;
	const dia = fase === 3 ? 0.45 + 0.25 * eio((s - T.depois) / 2) : fase === 6 ? 0.55 + 0.35 * eio((s - T.agora) / 1.5) : 0;
	const fr = fase === 0 ? 0.66 + 0.1 * s + (volta ? 0 : 0.3 * eio((s - 0.4) / 1.8)) : fase === 2 ? chave(s, [[T.mais - 0.2, 0], [T.desce, 0.3], [T.rente, 0.62], [T.chega, 0.8], [T.chega + 1.1, 1.08]]) : 0;
	const col = fase === 0 ? 1 - 0.75 * eio((s - T.final + 0.3) / 1) : fase === 1 ? eo((s - T.explode + 0.08) / 1.3) : fase === 2 ? 1 - 0.5 * eio((s - T.desce) / 1.5) : 0;
	const enche = fase === 0 ? 1 - 0.6 * eio((s - T.final + 0.3) / 1) : fase === 1 ? eo((s - T.explode - 0.2) / 1) * 0.9 : fase === 2 ? 1 : fase === 3 ? 0 : 0;
	const opV = fase === 0 ? 0.6 - 0.4 * eio((s - T.pessoas - 0.4) / 0.9) : 0.62;
	const luz = (i: number) => fase === 0 ? 1 - eio((s - 0.75 - i * 0.17) / 0.35) : fase === 1 ? 1 : fase === 2 ? 1 - eio((s - T.chega - 0.15 - i * 0.14) / 0.35) : fase === 6 ? eo((s - T.agora - 0.05 - i * 0.12) / 0.3) : 0.02;
	const vila = [0, 1, 2, 3].reduce((a, i) => a + luz(i), 0) / 4;
	const homem = fase === 2 && s > T.quem - 0.3 && s < T.tres, sobe = eio((s - T.quem + 0.2) / 1.1), tonto = eo((s - T.respira) / 0.6), cai = L((s - T.desmaia + 0.15) / 0.75);
	const pasto = fase === 2 && s >= T.tres - 0.05, fog = FOG[0], verm = fase === 3 ? eio((s - T.depois + 0.1) / 1.9) : fase === 6 ? 0 : 0, dens = fase === 3 ? 0.006 : 0.0105;
	const noite: [string, string, string] = ['#0c0a12', '#3a1812', '#8a3a1c'], alva: [string, string, string] = ['#2f6f7c', '#c97a4c', '#ffb878'];
	const cor = (i: 0 | 1 | 2) => '#' + new THREE.Color(noite[i]).lerp(new THREE.Color(alva[i]), dia).getHexString();
	const altos: Floco[] = homem ? Array.from({length: 46}, (_, i) => { const a = rnd(i, 1) * 6.283 + s * 0.25, r = 1.0 + rnd(i, 2) * 2.4, y = rnd(i, 3) * lerp(0.1, Math.sin(a) > 0 ? 0.75 : 1.9, sobe); return {p: [HOMEM[0] + Math.cos(a) * r, y, HOMEM[2] + Math.sin(a) * r * 0.8], t: 0.7 + rnd(i, 4) * 0.6, o: (Math.sin(a) > 0 ? 0.26 : 0.42) * sobe}; }) : [];
	const rasteiro: Floco[] = pasto ? Array.from({length: 130}, (_, i) => { const u = modulo(rnd(i, 1) + s * 0.03), z = lerp(4, 22, rnd(i, 2)); return {p: [(u - 0.5) * 22, 0.1 + rnd(i, 3) * 0.35 * eio((s - T.tres) / 1.2), z], t: 0.8 + rnd(i, 4) * 0.8, o: 0.36 * L((s - T.tres + 0.4 - (22 - z) * -0.0) / 0.9) * L(u * 8) * L((1 - u) * 8)}; }) : [];
	return (
		<group>
			<Ceu centro={[0, 0, -20]} topo={cor(0)} meio={cor(1)} base={cor(2)} neb={0.22 * (1 - dia)} corNeb="#ff8a48" s={s} /><Estrelas centro={[0, 0, -20]} op={0.85 * (1 - dia)} />
			{dia < 0.3 ? <><Lua pos={[-30, 62, -190]} r={11} luz={[0.4, 0.4, 1]} brilho={1.1} /><Brilho pos={[-30, 62, -192]} tam={60} cor="#ffc890" op={0.32} /></> : <Brilho pos={[26, 20, -170]} tam={130} cor="#ff9a4a" op={0.55 * dia} />}
			<hemisphereLight args={['#ffd2b0', '#2a140c', 0.75 + 0.5 * dia]} /><directionalLight position={[-6, 9, 9]} intensity={1.25 + 0.7 * dia} color="#ffe2c4" /><directionalLight position={[7, 9, -14]} intensity={1.5} color={dia > 0.3 ? '#ffb070' : '#7fe6da'} />
			<pointLight position={[0, 2.4, -1]} intensity={26 * vila} distance={13} color="#ff9a40" />{homem && <pointLight position={[HOMEM[0] - 0.7, 1.4, HOMEM[2] + 1.1]} intensity={9 * (1 - 0.93 * tonto)} distance={6} color="#ffae58" />}{homem && <pointLight position={[1.6, 1, 5]} intensity={7 * sobe} distance={6} color={GAS} />}
			<pointLight position={[0, NIVEL + 7, CZ + 4]} intensity={260 * col} distance={40} color={GAS} />
			<Terra fog={fog} dens={dens} vila={vila * 1.2} dia={dia} frente={fr > 0.02 ? zFrente(fr) : -99} /><Agua pos={[0, NIVEL, CZ]} r={[CR, CR, 1]} s={s} verm={verm} espuma={col} dia={dia} /><Mata l={MATA} />
			{([[-7.6, 1.5, 1.35], [7.9, 0.6, 1.5], [-9.4, -6, 1.6], [9.8, -11, 1.6], [-7.4, -16, 1.4]] as V3[]).map(([x, z, e], i) => <Palmeira key={i} pos={no(x, z)} esc={e} s={s} i={i} />)}
			{!homem && CASAS.map(([x, z, e, r], i) => <Cabana key={i} pos={no(x, z)} esc={e} rot={r} luz={luz(i)} s={s} i={i} />)}
			{homem && ([[-3.9, -3.4, 1.35, 0.45], [4.1, -4.6, 1.35, -0.45]] as number[][]).map(([x, z, e, r], i) => <Cabana key={i} pos={no(x, z)} esc={e} rot={r} luz={0.02} s={s} i={i} />)}
			{fase === 0 && ([[-1.25, 5.0, 0, 1], [0.35, 4.3, 2, 0], [1.55, 5.3, 1, 0]] as number[][]).map(([x, z, i, l]) => <Morador key={i} pos={no(x, z)} rot={Math.PI - x * 0.12} esc={1.1} s={s} i={i} dir={l ? SEGURA : SOLTO} esq={i === 1 ? APONTA : SOLTO} lampiao={l ? L(1.001 - eio((s - 0.9) / 0.5)) + 0.001 : 0} cabeca={[-0.2, 0, 0]} />)}
			{homem && <Morador pos={[HOMEM[0] + 1.15 * eio(cai), alt(HOMEM[0], HOMEM[2]), HOMEM[2]]} rot={0.05} esc={1.15} s={s} i={0} dir={SEGURA} esq={lerpB(SOLTO, TESTA, tonto * (1 - cai))} medo={1 - tonto} sono={tonto * 0.4 + 0.6 * cai} cai={cai} cabeca={[-0.05, 0.12 * Math.sin(s * 2), 0.12 * tonto * Math.sin(s * 3)]} lampiao={1.001 - tonto} />}
			{pasto && REBANHO.map((z, i) => <Zebu key={i} pos={no(z.x, z.z)} rot={z.r} esc={1.08 + rnd(i, 6) * 0.15} s={s} i={i} deita={eo((s - T.tres - 0.45 - rnd(i, 8) * 0.8) / 0.7)} />)}
			{fase === 6 && ([[-1.55, 0.6, 0, 0.25], [0.1, 0.1, 1, -0.05], [1.65, 0.7, 3, -0.25]] as number[][]).map(([x, z, i, r]) => <Morador key={i} pos={no(x, z)} rot={r} esc={1.12} s={s} i={i} dir={i === 0 ? SEGURA : SOLTO} esq={i === 3 ? {o: [-0.25, 0, 2.3 + Math.sin(s * 7) * 0.22], c: -0.35} : SOLTO} lampiao={i === 0 ? 1 : 0} />)}
			{fase === 6 && <Chafariz pos={[0, NIVEL, CZ + 2]} h={18} k={1} s={s} fog={fog} esc={1.5} />}
			{fase !== 6 && fase !== 3 && !pasto && !homem && <Nuvem max={620} s={s} fog={fog} dens={0.0075} quente={0.25} f={[...flocosColuna(s, col, 17), ...flocosCratera(s, enche), ...(fr > 0.02 ? flocosVale(s, fr, 380, opV) : [])]} />}
			{homem && <Nuvem max={260} s={s} fog={fog} dens={0.0075} quente={0.4} f={[...altos, ...flocosVale(s, 1.08, 200, 0.4).filter((q) => q.p[2] < 1.6)]} />}{pasto && <Nuvem max={330} s={s} fog={fog} dens={0.0075} quente={0.2} f={[...rasteiro, ...flocosVale(s, 1.08, 160, 0.4).filter((q) => q.p[2] < 5)]} />}
			{fase === 0 && !volta && s > T.final && <Letreiro texto="?" tam={6.5} pos={[0, NIVEL + 2.6, CZ + 9]} rot={[0, Math.sin(s * 1.8) * 0.35, 0]} cor={LAMP} forca={0.95} prof={0.22} escala={eo((s - T.final) / 0.5)} />}
			<Particulas s={s} n={110} caixa={[[-12, 0, -14], [12, 9, 14]]} cor={dia > 0.3 ? '#ffd9a0' : '#d8fff4'} tam={0.07} vel={[0.25, 0.12, 0.1]} op={0.55} />
		</group>
	);
};

// ================================================================ corte do lago
const Seta: React.FC<{p: V3; o: number}> = ({p, o}) => o > 0.02 ? <group position={p} scale={o}>{[-1, 1].map((d) => <mesh key={d} position={[d * 0.42, 0, 0]} rotation={[0, 0, d * 0.72]} material={luzMat(LAMP, 1.5)}><boxGeometry args={[1.2, 0.24, 0.1]} /></mesh>)}</group> : null;
export const Fundo: React.FC<{s: number; T: D}> = ({s, T}) => {
	const f1 = s < T.eogas, tubo = s >= T.desde, dia = tubo ? 0.75 : f1 ? 0.6 : 0.1, ferro = f1 ? 0.15 + 0.95 * eio((s - T.ferro + 0.1) / 1.6) : 0, mag = f1 ? 0.25 : tubo ? 0.3 : 0.35 + 0.75 * eo((s - T.veio) / 0.6);
	const press = s > T.ficava && !tubo ? eio((s - T.pressao + 0.15) / 0.5) : 0, k = eio((s - T.tubo + 0.25) / 0.95), liga = tubo ? eo((s - T.puxa - 0.15) / 0.5) : 0, jato = tubo ? eo((s - T.solta + 0.05) / 1.1) : 0;
	const c = (a: string, b: string) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), dia).getHexString();
	return (
		<group>
			<Ceu centro={[0, 0, 0]} topo={c('#0c0a12', '#17323c')} meio={c('#3a1812', '#96502e')} base={c('#8a3a1c', '#ffa860')} neb={0.15} corNeb="#ff8a48" s={s} />
			<hemisphereLight args={['#ffd8b8', '#2a140c', 1.1]} /><directionalLight position={[-6, 9, 10]} intensity={1.7} color="#fff0dc" /><directionalLight position={[6, 7, -10]} intensity={1.6} color="#ffb070" />
			<Brilho pos={[9, 6, -60]} tam={50} cor="#ff9a4a" op={0.45 * dia} />
			<Corte s={s} gas={f1 ? 0.25 : 1} ferro={ferro} magma={mag} fog={FOG[1]} dens={0.012} dia={dia} verm={f1 ? 1 : 0} desce={press} />
			<Mata l={BORDA} />
			{/* gás dissolvido: preso embaixo da linha, espremido pela pressão */}
			{!f1 && <Bolhas n={170} f={(i) => { const a = 5.4 * (rnd(i, 1) * 2 - 1), t = rnd(i, 2), y = lerp(-8.5 + Math.abs(a) * 0.12, lerp(-5.6, -6.8, press), t) + Math.sin(s * 1.5 + i) * 0.07; return [a + Math.sin(s * 0.9 + i * 2) * 0.12, y, 0.12 + rnd(i, 3) * 0.3, (0.05 + rnd(i, 4) * 0.1) * (1 - 0.35 * press)]; }} />}
			{/* sobe do magma pelo conduto */}
			{!f1 && !tubo && <Bolhas n={46} cor="#a8fff0" forca={1.3} f={(i) => { const v = modulo(i / 46 + s * 0.23), y = lerp(-19.5, -8.8, v); return [0.6 * Math.sin(y * 0.55) * L((-9 - y) / 3) + 0.3 + (rnd(i, 1) - 0.5) * 0.25, y, 0.2, (0.05 + 0.08 * rnd(i, 2)) * L(v * 8) * L((1 - v) * 10)]; }} />}
			{press > 0.01 && [-3.1, 0, 3.1].flatMap((x) => [0, 1].map((j) => { const v = modulo(s * 1.1 + j * 0.5); return <Seta key={`${x}${j}`} p={[x, lerp(-1.6, -5.2, v), 0.3]} o={press * Math.sin(v * Math.PI)} />; }))}
			{f1 && <Bolhas n={90} cor="#ff7a50" f={(i) => { const v = modulo(rnd(i, 1) + s * 0.2 * (0.6 + rnd(i, 2))); return [(rnd(i, 3) * 2 - 1) * 5.6 * (1 - 0.2 * v), lerp(-8.6, -0.3, v), 0.15, (0.04 + rnd(i, 4) * 0.07) * L(ferro * 1.2 - v + 0.1) * L((1 - v) * 9)]; }} />}
			{tubo && <><Balsa pos={[0, 0.12, 0.7]} s={s} /><group position={[0, 0, 0.75]}><Tubo y0={FUNDO_LAGO + 1.1} y1={0.5} s={s} k={k} liga={liga} />
				<Bolhas n={70} cor="#eafffb" forca={1.35} f={(i) => { const v = modulo(rnd(i, 1) + s * 0.55 * (0.8 + 0.4 * rnd(i, 2))); return [(rnd(i, 3) - 0.5) * 0.46, lerp(-7.9, 0.5, v), 0.36, liga * (0.035 + 0.12 * v * v) * L((1 - v) * 14)]; }} />
				<Bolhas n={40} f={(i) => { const v = modulo(rnd(i, 5) + s * 0.7), a = rnd(i, 6) * 6.283; return [Math.cos(a) * 3.2 * (1 - v), lerp(-7.6 + Math.sin(a) * 1.1, -8.2, v), 0.2, liga * 0.11 * Math.sin(v * Math.PI)]; }} /></group>
				<Chafariz pos={[0, 0.95, 0.75]} h={8.2} k={jato} s={s} fog={FOG[1]} /><pointLight position={[0, 4, 3]} intensity={24 * jato} distance={12} color="#bafff2" /></>}
			<Particulas s={s} n={90} caixa={[[-7, 0, -6], [7, 10, 6]]} cor="#ffd9a0" tam={0.06} vel={[0.2, 0.1, 0]} op={0.5} />
		</group>
	);
};
const BORDA: V3[] = Array.from({length: 46}, (_, i) => { const a = (i / 60) * Math.PI, q = 1.5 + rnd(i, 1) * 0.5; return [Math.cos(a) * 7.6 * q, 1.2 + rnd(i, 2) * 0.8, -Math.sin(a) * 9.5 * q - 0.8] as V3; });

// ================================================================ garrafa
export const Refri: React.FC<{s: number; T: D}> = ({s, T}) => {
	const abre = L((s - T.abriu + 0.05) / 0.6), treme = eio((s - T.naquela) / 0.9) * (1 - L((s - T.abriu) / 0.2)), jato = eo((s - T.abriu) / 0.7);
	const espuma: Floco[] = jato > 0 ? Array.from({length: 190}, (_, i) => { const v = modulo(rnd(i, 1) + s * 0.75), a = rnd(i, 2) * 6.283, q = i % 4 === 0; return q ? {p: [Math.cos(a) * (0.35 + v * 0.55), 3.9 - v * 3.4 * jato, 0.35 + Math.abs(Math.sin(a)) * 0.45] as V3, t: 0.3 + 0.2 * v, o: 0.8 * jato * L((1 - v) * 4)} : {p: [Math.cos(a) * v * v * 1.7, 3.95 + jato * 4.4 * (1 - Math.pow(1 - v, 2)) - v * v * 0.9, Math.sin(a) * v * 0.9] as V3, t: 0.28 + v * 1.0, o: 0.85 * jato * L((1 - v) * 2.5)}; }) : [];
	return (
		<group>
			<Ceu centro={[0, 0, 0]} topo="#120a0c" meio="#2e120c" base="#5a2412" neb={0.12} corNeb="#ff8a48" s={s} />
			<hemisphereLight args={['#ffd8b8', '#2a140c', 0.95]} /><directionalLight position={[-5, 7, 8]} intensity={1.7} color="#fff0dc" /><pointLight position={[2.8, 3.5, -1.5]} intensity={26} distance={9} color={GAS} /><pointLight position={[-2.6, 1.4, 2.4]} intensity={12} distance={7} color="#ff8a40" /><pointLight position={[0, 5, 2]} intensity={24 * jato} distance={8} color={GAS} />
			<Brilho pos={[0, 2.6, -3.5]} tam={8.5} cor="#ff7a34" op={0.42} /><Brilho pos={[0, 4.6, -2]} tam={8 * jato} cor={GAS} op={0.45} />
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.32, 0]} material={mat('#5a2814', 0.08, 0.7)}><circleGeometry args={[40, 60]} /></mesh>
			<mesh position={[0, -0.16, 0]} material={mat('#7a3a1e', 0.1, 0.6)}><cylinderGeometry args={[1.7, 1.85, 0.32, 60]} /></mesh>{[1.72, 1.86].map((r, i) => <mesh key={r} position={[0, i ? -0.3 : 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={luzMat(i ? '#ff8a48' : GAS, 1.4)}><torusGeometry args={[r, 0.022, 8, 80]} /></mesh>)}
			<Garrafa pos={[0, 0, 0]} s={s} abre={abre} treme={treme} />
			{/* a pressão, desenhada: anéis apertando a garrafa enquanto está fechada */}
			{[0, 1, 2].map((i) => { const v = modulo(s * 0.8 + i / 3); return abre < 0.05 && <mesh key={i} position={[0, 1.4 + i * 0.75, 0]} rotation={[Math.PI / 2, 0, 0]} scale={lerp(2.1, i === 2 ? 0.62 : 0.85, v)}><torusGeometry args={[1, 0.016, 6, 70]} /><meshBasicMaterial color={GAS} transparent opacity={0.85 * Math.sin(v * Math.PI)} toneMapped={false} /></mesh>; })}
			{jato > 0 && <Nuvem max={190} s={s} fog={FOG[2]} dens={0} claro="#f4fffc" escuro="#3f9a94" f={espuma} />}
			<Particulas s={s} n={100} caixa={[[-4, 0, -4], [4, 8, 4]]} cor="#ffd9a0" tam={0.05} vel={[0.1, 0.25, 0]} op={0.6} />
		</group>
	);
};

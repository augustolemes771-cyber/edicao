// tregua-1914 · cenários: a árvore no meio (gancho e chamada), a maquete cortada das trincheiras, a véspera com velas,
// o encontro ao amanhecer e a ordem dos generais. A orquestra (tregua.tsx) monta só o que está em cena.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Brilho, D, Estrelas, L, Letreiro, Particulas, V3, eio, eo, lerp, rnd} from '../seca-1877/base';
import {Ceu, RUIDO, useShader} from '../estrela-belem/kit';
import {AZEV, Arame, Arvore, Braco, Campo, Canto, Capacete, Fuzil, GELO, Lado, PINHO, Quepe, SOLTO, Soldado, Toco, VELA, Vela, Z_TRI, alt, geoRolo, luzMat, mat, sacos} from './kit';

export const XM = 1000, XV = 0, XE = 0, XG = 2000, HQ = 34, FIMX = 52;
const O3 = new THREE.Object3D();
const Neve: React.FC<{s: number; c?: V3; n?: number; op?: number}> = ({s, c = [0, 0, 0], n = 420, op = 0.9}) => <Particulas s={s} n={n} caixa={[[c[0] - 13, c[1] - 1, c[2] - 20], [c[0] + 13, c[1] + 15, c[2] + 16]]} cor="#dffff4" tam={0.11} vel={[0.5, -1.1, 0.15]} op={op} />;
const lerpB = (a: Braco, b: Braco, k: number): Braco => ({o: [0, 1, 2].map((i) => lerp(a.o[i], b.o[i], k)) as V3, c: lerp(a.c, b.c, k)});
const VELANAMAO: Braco = {o: [-0.75, 0, -0.1], c: -1.05};
const PEITO: Braco = {o: [-0.55, 0, -0.45], c: -1.75};
const NoCeu: React.FC<{s: number}> = ({s}) => <><Ceu s={s} centro={[0, 0, 0]} topo="#020d0b" meio="#06281f" base="#1c5a46" neb={0.35} corNeb="#2fae86" /><Estrelas centro={[0, 0, 0]} op={0.9} /></>;

// ================================================================ gancho e chamada: a árvore entre os dois
export const Arvore0: React.FC<{s: number; T: D; volta: boolean}> = ({s, T, volta}) => {
	// na chamada s vem negativo e chega a 0 no fim: último quadro = primeiro
	const linha = volta ? L(1 + s / 1.3) : 1 - eio((s - T.pararam) / 0.5);
	const canta = volta ? L(-s / 0.8) : eo((s - T.cantaram + 0.1) / 0.4);
	const apaga = volta ? 0 : eio((s - T.repetiu + 0.3) / 0.8), k = 1 - apaga;
	const verd = volta ? 0 : eo((s - T.aconteceu) / 1.1) * k;
	const perto = volta ? 1 + 0.12 * linha - 0.12 : 1;
	const f = 0.92 + 0.08 * Math.sin(s * 9);
	return (
		<group>
			<NoCeu s={s} />
			<hemisphereLight args={['#6fb8a4', '#182420', 0.75]} />
			<directionalLight position={[-9, 12, -14]} intensity={2.1} color="#7dffd0" />
			<directionalLight position={[8, 9, 14]} intensity={0.5} color="#a8d8ff" />
			<pointLight position={[0, 2.1, 0.7]} intensity={9 * k * f} distance={16} color="#ffb060" />
			<pointLight position={[0, 2.6, 3.8]} intensity={7 * k * f + 1.5} distance={12} color="#ffc27a" />
			<Campo s={s} velasA={verd} />
			<Arvore pos={[0, 0, -1.3]} esc={1.05} s={s} k={k} halo={0.62} />
			{/* a linha entre os inimigos, que se apaga quando eles param de atirar */}
			{linha > 0.01 && <group position={[0, 0.05, 1.1]}><mesh material={luzMat(AZEV, 1.8)} scale={[0.05 * linha, 0.02, 6 * linha]}><boxGeometry /></mesh><Brilho pos={[0, 0.1, 0.6]} tam={2.4} cor={AZEV} op={0.5 * linha} /></group>}
			<Soldado lado="br" pos={[-1.12 * perto, 0, 0.35]} rot={0.62} esc={1.12} s={s} i={0} canta={canta} dir={PEITO} esq={VELANAMAO} cabeca={[-0.05, 0.1, 0]} />
			<Soldado lado="al" pos={[1.12 * perto, 0, 0.35]} rot={-0.62} esc={1.12} s={s} i={4} canta={canta} esq={PEITO} dir={VELANAMAO} cabeca={[-0.05, -0.1, 0]} bigode />
			<Fuzil pos={[-1.78, -0.12, 0.9]} rot={[0.1, 0.5, 0.16]} /><Fuzil pos={[1.8, -0.12, 0.8]} rot={[0.05, -0.4, -0.18]} />
			<Soldado lado="br" pos={[-2.9, alt(-2.9, -2.4), -2.4]} rot={0.7} s={s} i={1} canta={canta} dir={PEITO} esq={PEITO} />
			<Soldado lado="br" pos={[-1.9, alt(-1.9, -3.4), -3.6]} rot={0.4} s={s} i={2} canta={canta} dir={PEITO} />
			<Soldado lado="al" pos={[2.8, alt(2.8, -2.4), -2.6]} rot={-0.7} s={s} i={3} canta={canta} gorro dir={PEITO} esq={PEITO} />
			<Soldado lado="al" pos={[1.8, alt(1.8, -3.6), -3.8]} rot={-0.4} s={s} i={5} canta={canta} dir={PEITO} />
			{!volta && s > T.cantaram && <><Canto s={s} de={T.cantaram} a={[-1, 2, 0.6]} b={[-1.6, 5.6, -1]} n={6} cor={PINHO} alto={0.4} esc={0.55} vel={0.45} op={k} /><Canto s={s} de={T.cantaram + 0.1} a={[1, 2, 0.6]} b={[1.6, 5.6, -1]} n={6} cor={VELA} alto={0.4} esc={0.55} vel={0.45} op={k} sd={4} /></>}
			<Neve s={s} />
		</group>
	);
};

// ================================================================ 1 · maquete cortada
const TX = 7, TW = 1.75, TF = -2.5, ZF = 0, ZT = -7; // centro e meia-largura das trincheiras, fundo, face cortada e fundo da maquete
const perfilTopo: [number, number][] = (() => {
	const p: [number, number][] = [];
	const solo = (x: number) => 0.12 * Math.sin(x * 1.3) + 0.08 * Math.sin(x * 3.1 + 1) - 0.75 * Math.exp(-Math.pow((x + 1.4) / 0.9, 2)) - 0.55 * Math.exp(-Math.pow((x - 2.2) / 0.7, 2));
	for (let x = -11.5; x <= 11.5001; x += 0.1) {
		const d = Math.min(Math.abs(x - TX), Math.abs(x + TX));
		p.push([x, d < TW - 0.12 ? TF : d < TW ? lerp(TF, solo(x), (d - TW + 0.12) / 0.12) : solo(x)]);
	}
	return p;
})();
const topoEm = (x: number) => perfilTopo[Math.max(0, Math.min(perfilTopo.length - 1, Math.round((x + 11.5) / 0.1)))][1];
const geoBloco = (() => {
	const s = new THREE.Shape();
	perfilTopo.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
	for (let x = 11.5; x >= -11.5; x -= 0.5) s.lineTo(x * 0.97, -4.6 - 3.4 * Math.pow(1 - Math.pow(Math.abs(x) / 11.5, 2), 0.7) - rnd(Math.round(x * 2), 9) * 0.9);
	return new THREE.ExtrudeGeometry(s, {depth: ZF - ZT, bevelEnabled: false}).translate(0, 0, ZT);
})();
const geoNeve = mergeGeometries([[-11.5, -TX - TW], [-TX + TW, TX - TW], [TX + TW, 11.5]].map(([a, b]) => {
	const ps = perfilTopo.filter(([x]) => x > a + 0.03 && x < b - 0.03), s = new THREE.Shape();
	ps.forEach(([x, y], i) => (i ? s.lineTo(x, y + 0.2 + 0.05 * Math.sin(x * 4)) : s.moveTo(x, y + 0.12)));
	[...ps].reverse().forEach(([x, y]) => s.lineTo(x, y - 0.04 - 0.05 * Math.sin(x * 7)));
	return new THREE.ExtrudeGeometry(s, {depth: ZF - ZT + 0.1, bevelEnabled: false}).translate(0, 0, ZT);
}));
const geoFio = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(perfilTopo.map(([x, y]) => new THREE.Vector3(x, y + (y > -2 ? 0.2 : 0), 0.14)), false, 'catmullrom', 0.1), 900, 0.028, 6);
const Bloco: React.FC = () => {
	const face = useShader(`${RUIDO} varying vec3 vP; varying vec3 vN; void main(){ vec3 p=vP; float n=fbm(p*1.3), y=p.y+n*1.2; float f=.5+.5*sin(y*3.4); vec3 c=mix(vec3(.17,.095,.055),vec3(.075,.05,.04),smoothstep(.2,.8,f)); c=mix(c,vec3(.03,.085,.07),smoothstep(-3.6,-6.5,y));
		float pd=smoothstep(.83,.87,no(p*2.1+4.)); c=mix(c,vec3(.14,.15,.13),pd*.8); c*=.75+.7*fbm(p*5.); float v=smoothstep(.012,.0,abs(fract(y*.55)-.5)); c+=vec3(.05,.5,.34)*v*.5; gl_FragColor=vec4(c*1.25,1.); }`, {});
	const lado = useShader(`${RUIDO} varying vec3 vP; varying vec3 vN; void main(){ vec3 n=normalize(vN); float t=fract(vP.z*1.6), r=fract(vP.y*2.2); vec3 m=mix(vec3(.2,.115,.06),vec3(.1,.06,.035),no(vec3(vP.z*3.,vP.y*14.,vP.x))); m*=smoothstep(.0,.06,r)*.8+.2; if(n.y>.6) m=vec3(.09,.06,.045)*(.7+.8*fbm(vP*4.)); if(n.y<-.3) m=vec3(.03,.045,.04); gl_FragColor=vec4(m*1.15,1.); }`, {});
	return <mesh geometry={geoBloco}><primitive object={face} attach="material-0" /><primitive object={lado} attach="material-1" /></mesh>;
};
const Escada: React.FC<{pos: V3; rot: number}> = ({pos, rot}) => (
	<group position={pos} rotation={[0, 0, rot]}>
		{[-0.28, 0.28].map((z) => <mesh key={z} position={[0, 1.4, z]} material={mat('#7a5230', 0.06)}><boxGeometry args={[0.08, 3, 0.07]} /></mesh>)}
		{[0.3, 0.75, 1.2, 1.65, 2.1, 2.55].map((y) => <mesh key={y} position={[0, y, 0]} material={mat('#8a6238', 0.06)}><boxGeometry args={[0.06, 0.06, 0.6]} /></mesh>)}
	</group>
);
const Carta: React.FC<{s: number; T: D}> = ({s, T}) => {
	const desce = eo((s - T.papa + 0.25) / 1.1), nao = eo((s - T.nao) / 0.18), cai = eio((s - T.nao - 0.35) / 1.4);
	if (desce <= 0) return null;
	return (
		<group position={[0, lerp(11, 5.2, desce) + Math.sin(s * 1.8) * 0.08 - cai * 0.6, 1.4]} rotation={[-0.06, Math.sin(s * 1.1) * 0.16, 0.05 + cai * 0.16]}>
			<Brilho pos={[0, 0, -0.4]} tam={7.5} cor={nao > 0.5 ? AZEV : VELA} op={0.4} />
			<mesh material={mat('#d9c08a', 0.2, 0.9)}><boxGeometry args={[2.7, 3.5, 0.06]} /></mesh>
			{/* pomba desenhada no alto */}
			<group position={[0, 1.05, 0.05]} scale={0.62}>
				<mesh material={mat('#fff8e6', 0.55)} scale={[0.5, 0.2, 0.05]} rotation={[0, 0, 0.25]}><sphereGeometry args={[1, 20, 14]} /></mesh>
				<mesh material={mat('#fff8e6', 0.55)} position={[0.45, 0.22, 0]} scale={[0.17, 0.16, 0.05]}><sphereGeometry args={[1, 16, 12]} /></mesh>
				<mesh material={luzMat(VELA, 1.2)} position={[0.66, 0.2, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.05, 0.16, 8]} /></mesh>
				<mesh material={mat('#fff8e6', 0.55)} position={[-0.12, 0.34, 0.02]} rotation={[0, 0, 0.55 + Math.sin(s * 7) * 0.2]} scale={[0.17, 0.48, 0.04]}><sphereGeometry args={[1, 16, 12]} /></mesh>
				<mesh material={mat('#fff8e6', 0.55)} position={[-0.6, -0.18, 0]} rotation={[0, 0, 1.9]} scale={[0.12, 0.3, 0.04]}><sphereGeometry args={[1, 16, 12]} /></mesh>
			</group>
			{[0.4, 0.12, -0.16, -0.44, -0.72].map((y, i) => <mesh key={y} position={[i === 4 ? -0.4 : 0, y, 0.045]} material={mat('#5a4028', 0.05)} scale={[eo((s - T.papa - 0.35 - i * 0.12) / 0.3) || 0.001, 1, 1]}><boxGeometry args={[i === 4 ? 1.2 : 2, 0.07, 0.01]} /></mesh>)}
			<mesh position={[0.72, -1.2, 0.06]} rotation={[Math.PI / 2, 0, 0]} material={mat('#c0281e', 0.35, 0.4)}><cylinderGeometry args={[0.32, 0.34, 0.08, 24]} /></mesh>
			<mesh position={[0.72, -1.2, 0.11]} material={mat('#ff7a5a', 0.4)}><torusGeometry args={[0.2, 0.025, 8, 24]} /></mesh>
			{nao > 0 && [-1, 1].map((d) => <mesh key={d} position={[0, 0, 0.3]} rotation={[0, 0, d * 0.72]} scale={[lerp(2.2, 1, nao), lerp(2.2, 1, nao), 1]} material={luzMat('#ff1c10', 1.15)}><boxGeometry args={[0.26, 4.3, 0.09]} /></mesh>)}
		</group>
	);
};
export const Maquete: React.FC<{s: number; T: D}> = ({s, T}) => {
	const frio = 1;
	const sac = useMemo(() => sacos([-1, 1].flatMap((d) => [1, -1].flatMap((l) => Array.from({length: 26}, (_, i) => { const x = d * TX + l * (TW + 0.32), f = i % 2; return [x, topoEm(x) + 0.3 + f * 0.25, ZF - 0.2 - Math.floor(i / 2) * 0.5 - f * 0.22, Math.PI / 2 + (rnd(i, 8) - 0.5) * 0.3] as [number, number, number, number]; })))), []);
	const rolo = useMemo(() => geoRolo(6.4, 0.4), []);
	const placa = eo((s - T.entre - 0.35) / 0.45) * (1 - eio((s - T.papa) / 0.6));
	const gente: [Lado, number, number, number, number, boolean?][] = [['br', -7.75, -1.1, 0.5, 0], ['br', -6.75, -1.5, -0.35, 1], ['br', -7.3, -3.2, 0.2, 2], ['br', -6.4, -4.6, 0, 3], ['al', 7.7, -1.1, -0.5, 4], ['al', 6.7, -1.5, 0.35, 5, true], ['al', 7.2, -3.3, -0.2, 6], ['al', 6.4, -4.8, 0, 7, true]];
	return (
		<group position={[XM, 0, 0]}>
			<hemisphereLight args={['#7fc4b0', '#1a2622', 0.9]} />
			<directionalLight position={[-6, 14, 9]} intensity={1.5} color="#a8ffe0" />
			<directionalLight position={[8, 5, -8]} intensity={1.2} color="#50e0b0" />
			<pointLight position={[-TX, -0.9, 0.9]} intensity={9 + Math.sin(s * 8)} distance={8} color="#ffa850" />
			<pointLight position={[TX, -0.9, 0.9]} intensity={9 + Math.sin(s * 7)} distance={8} color="#ffa850" />
			<pointLight position={[0, 5, 4]} intensity={9 * L((s - T.papa) / 0.6)} distance={14} color={s > T.nao ? AZEV : '#ffc070'} />
			<Estrelas centro={[0, 0, 0]} op={0.7} />
			<Brilho pos={[0, 3, -30]} tam={60} cor="#1f8a68" op={0.35} />
			<Bloco />
			<mesh geometry={geoNeve} material={mat('#a4c4bc', 0.05, 0.9)} />
			<mesh geometry={geoFio} material={luzMat(PINHO, 1.6)} />
			<primitive object={sac} />
			{gente.map(([l, x, z, r, i, g]) => <Soldado key={i} lado={l} pos={[x, TF, z]} rot={r} esc={1.02} s={s} i={i} gorro={g} treme={frio} incl={0.12} cabeca={[0.18, 0, 0]} dir={{o: [-0.5, 0, -0.35], c: -1.9 + Math.sin(s * 9 + i) * 0.05}} esq={{o: [-0.5, 0, -0.35], c: -1.9 + Math.sin(s * 9 + i + 1) * 0.05}} />)}
			{/* bafo no frio */}
			{gente.filter((g) => g[2] > -2).map(([, x, z, r, i]) => { const t = (s * 0.55 + i * 0.3) % 1; return <Brilho key={i} pos={[x + Math.sin(r) * (0.3 + t * 0.5), TF + 1.7 + t * 0.5, z + 0.35 + t * 0.5]} tam={0.35 + t * 0.9} cor="#cfeee6" op={0.4 * (1 - t) * L(t * 6)} />; })}
			{[-1, 1].map((d) => <React.Fragment key={d}><mesh position={[d * TX, TF + 0.22, -0.3]} material={mat('#3a4642', 0.05, 0.5)}><cylinderGeometry args={[0.24, 0.19, 0.4, 14]} /></mesh><mesh position={[d * TX, TF + 0.42, -0.3]} material={luzMat('#ff7a28', 1.8)}><cylinderGeometry args={[0.2, 0.2, 0.05, 14]} /></mesh><Brilho pos={[d * TX, TF + 0.55, -0.2]} tam={1.7} cor="#ff9a40" op={0.6} /></React.Fragment>)}
			<Escada pos={[-TX + TW - 0.42, TF, -2.6]} rot={-0.1} /><Escada pos={[TX - TW + 0.42, TF, -2.6]} rot={0.1} />
			{/* terra de ninguém: arame, tocos e a placa */}
			{[-1.4, -4.6].map((z, i) => <group key={z} position={[0, 0.12, z]}><mesh geometry={rolo} material={mat('#8fc0b0', 0.25, 0.4)} />{[-3, -1, 1, 3].map((x) => [-1, 1].map((d) => <mesh key={`${x}${d}`} position={[x, 0.4 + (i ? 0 : -0.1), 0]} rotation={[d * 0.6, 0, 0]} material={mat('#5a3e2a', 0.05)}><cylinderGeometry args={[0.04, 0.05, 1.3, 7]} /></mesh>))}</group>)}
			<Toco pos={[-3.6, -0.1, -5.6]} esc={0.85} rot={1} /><Toco pos={[3.4, -0.1, -6]} esc={1} rot={3} />
			{placa > 0.01 && <group position={[0, 0.1, 0.0]} scale={[1, placa, 1]}><mesh position={[0, 0.95, -0.06]} material={mat('#5a3e2a', 0.08)}><boxGeometry args={[0.13, 2.1, 0.1]} /></mesh><mesh position={[0, 1.95, 0]} rotation={[0, 0, -0.04]} material={mat('#8a6238', 0.12)}><boxGeometry args={[3, 1.1, 0.12]} /></mesh><Letreiro texto="TERRA DE" tam={0.27} pos={[0, 2.18, 0.1]} rot={[0, 0, -0.04]} cor={GELO} forca={0.9} /><Letreiro texto="NINGUÉM" tam={0.36} pos={[0, 1.71, 0.1]} rot={[0, 0, -0.04]} cor="#ff1c10" forca={1.1} /></group>}
			<Carta s={s} T={T} />
			<Neve s={s} c={[0, 0, -2]} n={460} />
		</group>
	);
};

// ================================================================ 2 · a véspera: velas e canto de um lado e do outro
export const Vespera: React.FC<{s: number; T: D}> = ({s, T}) => {
	const vel = eio((s - T.acendem + 0.15) / 1.1), arv = (i: number) => eo((s - T.arvores - i * 0.16 + 0.2) / 0.7);
	const cA = eo((s - T.cantar + 0.45) / 0.4), cB = eo((s - T.cantando + 0.15) / 0.4), velB = eo((s - T.respondem) / 0.9);
	const f = 0.92 + 0.08 * Math.sin(s * 8);
	const ys = alt(0, Z_TRI) + 0.8;
	return (
		<group>
			<NoCeu s={s} />
			<hemisphereLight args={['#6fb8a4', '#182420', 0.7]} />
			<directionalLight position={[-12, 14, 4]} intensity={1.1} color="#7dffd0" />
			{[-3.2, 3.2].map((x) => <pointLight key={x} position={[x, 2, -14.4]} intensity={(3 + 30 * vel) * f} distance={16} color="#ffb060" />)}
			{[-2.5, 2.5].map((x) => <pointLight key={x} position={[x, 2, 14.4]} intensity={(4 + 28 * velB) * f} distance={16} color="#ffc070" />)}
			<Campo s={s} velasA={vel} velasB={velB} />
			{[-2.9, 2.9, 0.15, -6.4, 6.4].map((x, i) => <Arvore key={x} pos={[x, alt(x, -14.7) + 0.05, -14.6 - (i === 2 ? 0 : 0.2)]} esc={(i === 2 ? 0.72 : 0.6) * eo((s - T.arvores - i * 0.1 + 0.35) / 0.4) + 0.001} s={s + i} k={arv(i)} frente />)}
			{[-4.3, -1.75, -0.95, 1.15, 1.95, 4.4, -5.3, 5.3].map((x, i) => <Soldado key={x} lado="al" pos={[x, ys, -Z_TRI + 0.35]} rot={-x * 0.05} esc={1.05} s={s} i={i} gorro={i % 3 === 2} canta={cA} dir={PEITO} esq={i % 2 ? PEITO : VELANAMAO} />)}
			{[-4.4, -2.6, -1.3, 0, 1.35, 2.6, 4.3, 5.8].map((x, i) => <Soldado key={x} lado="br" pos={[x, ys, Z_TRI - 0.35]} rot={Math.PI + x * 0.05} esc={1.05} s={s} i={i + 1} canta={cB} dir={PEITO} esq={i % 2 ? VELANAMAO : PEITO} />)}
			<Canto s={s} de={T.cantar - 0.4} a={[0, 2, -15.5]} b={[0, 2, 14]} n={30} cor={VELA} vel={0.62} alto={2.4} abre={2.6} esc={0.95} />
			<Canto s={s} de={T.cantando - 0.15} a={[0, 2.1, 15.5]} b={[0, 2.2, 3]} n={18} cor={PINHO} vel={0.45} alto={1.9} abre={2.3} esc={0.8} sd={6} />
			<Neve s={s} c={[0, 0, -10]} n={300} /><Neve s={s} c={[0, 0, 11]} n={260} />
		</group>
	);
};

// ================================================================ 3 · o encontro
const geoMini = mergeGeometries([new THREE.CylinderGeometry(0.2, 0.34, 1.0, 9).translate(0, 0.62, 0), new THREE.CylinderGeometry(0.09, 0.08, 0.4, 6).translate(-0.12, 0.15, 0), new THREE.CylinderGeometry(0.09, 0.08, 0.4, 6).translate(0.12, 0.15, 0), new THREE.SphereGeometry(0.18, 10, 8).translate(0, 1.36, 0), new THREE.CylinderGeometry(0.22, 0.2, 0.12, 10).translate(0, 1.52, 0)]);
const MULT = Array.from({length: 1500}, (_, i) => { const z = 3.5 + Math.pow(rnd(i, 2), 0.8) * 46, x = (rnd(i, 1) - 0.5) * (14 + z * 1.4); return {x, z: -z, t: z / 50, l: rnd(i, 3)}; });
const Multidao: React.FC<{k: number; s: number}> = ({k, s}) => {
	const ms = useMemo(() => ['#a8854a', '#5f8a7e'].map((c) => { const m = new THREE.InstancedMesh(geoMini, mat(c, 0.12), 750); m.frustumCulled = false; return m; }), []);
	const pts = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(1500 * 3), 3)); return g; }, []);
	const a = pts.attributes.position as THREE.BufferAttribute;
	MULT.forEach((q, i) => {
		const e = eo((k * 1.5 - q.t) / 0.35), y = alt(q.x, q.z);
		O3.position.set(q.x, y + Math.abs(Math.sin(s * 3 + i)) * 0.05, q.z); O3.rotation.set(0, q.l * 6.28, 0); O3.scale.setScalar(Math.max(0.0001, e * (0.95 + q.l * 0.2))); O3.updateMatrix();
		ms[i % 2].setMatrixAt(Math.floor(i / 2), O3.matrix);
		a.setXYZ(i, q.x + 0.3, e > 0.3 ? y + 1.15 : -50, q.z + 0.3);
	});
	ms.forEach((m) => (m.instanceMatrix.needsUpdate = true));
	a.needsUpdate = true;
	return <><primitive object={ms[0]} /><primitive object={ms[1]} /><points geometry={pts} frustumCulled={false}><pointsMaterial color={[2.4, 1.4, 0.5]} size={0.16} toneMapped={false} /></points></>;
};
const Cigarros: React.FC = () => (
	<group>
		<mesh material={mat('#b8322a', 0.3, 0.5)}><boxGeometry args={[0.62, 0.8, 0.24]} /></mesh><mesh position={[0, -0.05, 0.125]} material={mat('#f0dcae', 0.35)}><boxGeometry args={[0.5, 0.34, 0.01]} /></mesh>
		<mesh position={[0, -0.05, 0.135]} material={mat('#e8b850', 0.4)}><torusGeometry args={[0.1, 0.02, 8, 20]} /></mesh>
		{[-0.2, -0.07, 0.07, 0.2].map((x, i) => <group key={x} position={[x, 0.48 + (i % 2) * 0.1, 0]}><mesh material={mat('#fff6e4', 0.4)}><cylinderGeometry args={[0.05, 0.05, 0.4, 12]} /></mesh><mesh position={[0, 0.21, 0]} material={mat('#8a5a2c', 0.2)}><cylinderGeometry args={[0.046, 0.046, 0.03, 12]} /></mesh></group>)}
	</group>
);
const geoGarrafa = new THREE.LatheGeometry([[0, -0.6], [0.24, -0.6], [0.26, -0.55], [0.26, 0.05], [0.22, 0.2], [0.09, 0.36], [0.08, 0.62], [0.1, 0.64], [0.1, 0.7], [0, 0.7]].map(([x, y]) => new THREE.Vector2(x, y)), 28);
const Garrafa: React.FC = () => <group><mesh geometry={geoGarrafa} material={mat('#1f8a5a', 0.4, 0.15)} /><mesh position={[0, -0.24, 0]} material={mat('#f0dcae', 0.35)}><cylinderGeometry args={[0.265, 0.265, 0.36, 28]} /></mesh><mesh position={[0, -0.24, 0]} material={mat('#b8322a', 0.35)}><cylinderGeometry args={[0.268, 0.268, 0.08, 28]} /></mesh><mesh position={[0, 0.76, 0]} material={mat('#b88a54', 0.2)}><cylinderGeometry args={[0.07, 0.07, 0.14, 12]} /></mesh></group>;
const Botao: React.FC = () => <group rotation={[Math.PI / 2, 0, 0]}><mesh material={mat('#f0b840', 0.4, 0.3, {metalness: 0.3})}><cylinderGeometry args={[0.42, 0.42, 0.1, 36]} /></mesh><mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat('#ffdc80', 0.45, 0.3)}><torusGeometry args={[0.36, 0.05, 10, 36]} /></mesh>{[0, 1, 2, 3].map((i) => <mesh key={i} position={[Math.cos(i * 1.571 + 0.785) * 0.13, 0.055, Math.sin(i * 1.571 + 0.785) * 0.13]} material={mat('#4a3210', 0.02)}><cylinderGeometry args={[0.05, 0.05, 0.02, 12]} /></mesh>)}</group>;
const Bola: React.FC<{pos: V3; r: number; giro: number}> = ({pos, r, giro}) => <group position={pos} rotation={[giro * 0.3, 0, -giro]} scale={r}><mesh material={mat('#c08a50', 0.14, 0.7)}><sphereGeometry args={[1, 28, 20]} /></mesh>{[0, 1, 2].map((i) => [-0.36, 0.36].map((d) => <group key={`${i}${d}`} rotation={[i === 0 ? Math.PI / 2 : 0, i === 2 ? Math.PI / 2 : 0, 0]}><mesh position={[0, 0, d]} material={mat('#5a3418', 0.04)}><torusGeometry args={[0.935, 0.022, 6, 40]} /></mesh></group>))}{[-0.2, 0, 0.2].map((x) => <mesh key={x} position={[x, 0.12, 0.99]} material={mat('#f0dcae', 0.4)}><boxGeometry args={[0.04, 0.28, 0.05]} /></mesh>)}</group>;
export const FUT: V3 = [0, 0, 7.6];
export const Encontro: React.FC<{s: number; T: D}> = ({s, T}) => {
	const chega = eio((s - T.eles + 0.1) / (T.apertam - T.eles + 0.15)), aperta = eio((s - T.apertam + 0.3) / 0.45), solta = eio((s - T.trocam + 0.1) / 0.4), anda = chega > 0.02 && chega < 0.98 ? 1 : 0;
	const d = lerp(3.4, 0.68, chega), mao = aperta * (1 - solta), sac = Math.sin((s - T.apertam) * 11) * 0.09 * mao;
	const oferta = solta, OF: Braco = {o: [-1.05, 0, -0.2], c: -0.55}, AP: Braco = {o: [-1.02 + sac, 0, -0.32], c: -0.42};
	const p1 = lerpB(lerpB(SOLTO, AP, aperta), OF, oferta), p2 = lerpB(SOLTO, OF, oferta);
	// itens passam de um para o outro, grandes, em arco
	const item = (t0: number, t1: number, sent: number, el: React.ReactNode, cor: string) => {
		if (s < t0 - 0.25 || s > t1 + 0.15) return null;
		const u = eio((s - t0 + 0.15) / (t1 - t0)), e = eo((s - t0 + 0.25) / 0.25) * L((t1 + 0.15 - s) / 0.15);
		return <group position={[sent * lerp(-0.42, 0.42, u), 1.45 + Math.sin(u * Math.PI) * 0.3, 0.62]} rotation={[0.1, Math.sin(s * 3) * 0.45, sent * (0.2 - u * 0.4)]} scale={0.62 * e}>{el}<Brilho pos={[0, 0, -0.5]} tam={3.2} cor={cor} op={0.6} /></group>;
	};
	const tb = (s - T.relatos + 0.2) / 0.85, vai = Math.floor(tb), q = tb - vai, ida = vai % 2 === 0, bx = lerp(ida ? -0.95 : 0.95, ida ? 0.95 : -0.95, q), noFut = s > T.relatos - 0.9;
	const chute = (l: number) => (noFut ? Math.max(0, Math.cos(Math.min(1, Math.abs(((s - T.relatos + 0.2) / 1.7 - (l < 0 ? 0 : 0.5) + 10) % 1 > 0.5 ? (((s - T.relatos + 0.2) / 1.7 - (l < 0 ? 0 : 0.5) + 10) % 1) - 1 : ((s - T.relatos + 0.2) / 1.7 - (l < 0 ? 0 : 0.5) + 10) % 1) * 5) * Math.PI / 2)) : 0);
	const yf = alt(FUT[0], FUT[2]);
	const outros: [Lado, number, number, number][] = [['br', -3.1, -2.6, 0], ['al', -1.9, -3.1, 1], ['br', 2.0, -3.4, 2], ['al', 3.2, -2.8, 3], ['br', -4.6, -6.2, 4], ['al', -3.6, -6.4, 5], ['br', 3.4, -7.2, 6], ['al', 4.5, -7, 7], ['br', -0.6, -6.8, 8], ['al', 0.6, -7, 9]];
	return (
		<group>
			<Ceu s={s} centro={[0, 0, 0]} topo="#04211e" meio="#12584a" base="#ff9a5c" neb={0.3} corNeb="#ff8a5a" />
			<Brilho pos={[0, 5, -190]} tam={130} cor="#ff9a4a" op={0.65} />
			<hemisphereLight args={['#8fd0bc', '#2a2622', 0.9]} />
			<directionalLight position={[4, 7, -16]} intensity={2.4} color="#ffa868" />
			<directionalLight position={[-9, 9, 12]} intensity={1.1} color="#8fffd8" />
			<pointLight position={[0, 2.2, 2.6]} intensity={12} distance={9} color="#ffc690" />
			<pointLight position={[0, 3, FUT[2] + 2.5]} intensity={noFut ? 16 : 0} distance={12} color="#ffc690" />
			<Campo s={s} />
			<Soldado lado="br" pos={[-d, alt(-d, 0), -0.16]} rot={Math.PI / 2 - 0.12} esc={1.1} s={s} i={2} anda={anda} fase={s * 8} dir={p1} esq={p2} cabeca={[0, -0.35 * chega, 0]} canta={0.4 * mao} bigode />
			<Soldado lado="al" pos={[d, alt(d, 0), 0.16]} rot={-Math.PI / 2 + 0.12} esc={1.1} s={s} i={0} anda={anda} fase={s * 8 + 1} dir={p1} esq={p2} cabeca={[0, 0.35 * chega, 0]} canta={0.4 * mao} />
			{mao > 0.5 && <Brilho pos={[0, 1.25, 0.4]} tam={2.2} cor={VELA} op={0.55 * mao} />}
			{outros.map(([l, x, z, i]) => { const c = eio((s - T.eles - i * 0.05) / 1.9), o = (1 - c) * (l === 'br' ? -4 : 4); return <Soldado key={i} lado={l} pos={[x + o, alt(x + o, z), z]} rot={(l === 'br' ? 1 : -1) * (c > 0.95 ? 1.1 : 1.5)} s={s} i={i} gorro={i % 2 === 1 && i % 3 === 0} anda={c > 0.02 && c < 0.98 ? 1 : 0} fase={s * 8 + i} dir={c > 0.9 ? {o: [-0.9, 0, 0], c: -0.6} : SOLTO} />; })}
			{item(T.cigarros, T.bebida - 0.12, 1, <Cigarros />, AZEV)}{item(T.bebida, T.botoes - 0.15, -1, <Garrafa />, PINHO)}{item(T.botoes, T.relatos - 0.45, 1, <Botao />, VELA)}
			{/* futebol: o que há são relatos */}
			{noFut && <group position={[0, yf, FUT[2]]}>
				<Soldado lado="br" pos={[-1.4, 0, 0]} rot={Math.PI / 2 - 0.35} esc={1.05} s={s} i={1} chute={chute(-1) * 0.9} incl={-0.06} dir={{o: [0.2, 0, 0.7], c: -0.5}} esq={{o: [-0.3, 0, 0.7], c: -0.5}} />
				<Soldado lado="al" pos={[1.4, 0, 0]} rot={-Math.PI / 2 + 0.35} esc={1.05} s={s} i={3} gorro chute={chute(1) * 0.9} incl={-0.06} dir={{o: [0.2, 0, 0.7], c: -0.5}} esq={{o: [-0.3, 0, 0.7], c: -0.5}} />
				<Bola pos={[bx, 0.24 + Math.sin(q * Math.PI) * 0.75, 0.25]} r={0.23} giro={bx * 4} />
				<Brilho pos={[bx, 0.3 + Math.sin(q * Math.PI) * 0.75, 0]} tam={1.5} cor={VELA} op={0.4} />
			</group>}
			{s > T.relatos && <Multidao k={eio((s - T.cem + 0.35) / 1.7)} s={s} />}
			<Neve s={s} op={0.6} n={260} />
		</group>
	);
};

// ================================================================ 4 · a ordem
const Cruz: React.FC<{pos: V3; rot?: number; esc?: number; children?: React.ReactNode}> = ({pos, rot = 0, esc = 1, children}) => (
	<group position={pos} rotation={[0, rot, 0.03]} scale={esc}>
		<mesh position={[0, 0.85, 0]} material={mat('#7a5638', 0.1)}><boxGeometry args={[0.15, 1.9, 0.11]} /></mesh><mesh position={[0, 1.25, 0]} material={mat('#7a5638', 0.1)}><boxGeometry args={[1.05, 0.15, 0.12]} /></mesh>
		<mesh position={[0, 1.345, 0]} material={mat('#c4dcd6', 0.1)}><boxGeometry args={[1.0, 0.045, 0.13]} /></mesh>{children}
	</group>
);
const geoChao = (() => { const g = new THREE.PlaneGeometry(130, 50, 200, 90).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.16 * Math.sin(x * 0.8 + z * 0.4) + 0.1 * Math.cos(z * 1.3 - x) + rnd(i, 2) * 0.04 - 0.1); } g.computeVertexNormals(); return g; })();
// lama pisada: borda irregular que some debaixo da neve
const geoLama = (() => { const q = new THREE.PlaneGeometry(6.4, 4.6, 90, 66).rotateX(-Math.PI / 2), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), d = Math.hypot(x / 2.7, z / 1.75) + 0.1 * Math.sin(a * 5 + 1) + 0.06 * Math.sin(a * 11); p.setY(i, 0.09 + 0.045 * Math.sin(x * 7 + z * 3) * Math.cos(z * 8 - x * 2) + 0.02 * rnd(i, 3) - 0.75 * Math.max(0, d - 0.8)); } q.computeVertexNormals(); return q; })();
const Mapa: React.FC<{s: number}> = ({s}) => {
	const m = useShader(`${RUIDO} uniform float uT; varying vec2 vU; void main(){ vec2 u=vU; float n=fbm(vec3(u*7.,1.)); vec3 c=mix(vec3(.62,.5,.3),vec3(.4,.32,.18),n); float l=abs(fract(n*9.)-.5); c=mix(c,vec3(.25,.18,.1),smoothstep(.06,.0,l)*.5); float fr=.5+.12*sin(u.y*7.)+.05*sin(u.y*17.); float d=abs(u.x-fr); c=mix(c,vec3(2.2,.25,.15),smoothstep(.014,.006,d)); float d2=abs(u.x-fr+.06); c=mix(c,vec3(.15,1.3,.8),smoothstep(.01,.005,d2)*step(.4,fract(u.y*22.-uT*.6)));
		vec2 g=abs(fract(u*6.)-.5); c*=1.-.25*smoothstep(.48,.5,max(g.x,g.y)); gl_FragColor=vec4(c*.62,1.); }`, {uT: s});
	return <mesh position={[0, 1.075, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m}><planeGeometry args={[3.5, 2.1]} /></mesh>;
};
export const Ordem: React.FC<{s: number; T: D}> = ({s, T}) => {
	const ap = eio((s - T.mortes + 0.1) / 0.8), susto = eo((s - T.horror + 0.15) / 0.35), papel = eo((s - T.veio + 0.1) / 0.6), carimbo = eo((s - T.proib) / 0.16);
	const f = 0.94 + 0.06 * Math.sin(s * 6), apaga = eio((s - T.quase) / 1.1), lama = eo((s - T.veio2 + 0.1) / 0.7), some = eio((s - T.generais - 0.1) / 0.6);
	const maoS: Braco = lerpB({o: [-0.5, 0, 0.1], c: -0.9}, {o: [-0.75, 0, 0.5], c: -2.3}, susto);
	return (
		<group position={[XG, 0, 0]}>
			<hemisphereLight args={['#6fb0a0', '#1a1e1c', 0.65]} />
			<directionalLight position={[-8, 10, -12]} intensity={1.6} color="#7dffd0" />
			<mesh geometry={geoChao} position={[35, 0, 0]} material={mat('#7f9f98', 0.02, 0.95)} />
			{/* quem morreu naquele Natal: cruzes na neve e velas que se apagam, uma fica */}
			{s < T.comand + 1.2 && <group>
				<pointLight position={[0, 1.4, 2.4]} intensity={(16 - 9 * ap) * f} distance={11} color="#ffb060" />
				<Brilho pos={[0, 2, -34]} tam={38} cor="#b0342a" op={0.4} />
				<Cruz pos={[0, 0, 0]} esc={1.25}><Capacete pos={[0, 1.83, 0]} rot={[-0.1, 0.3, 0.1]} esc={1.05} /></Cruz>
				<Cruz pos={[-2.1, 0, -2.2]} rot={0.2} esc={1.15}><Quepe pos={[0, 1.88, 0]} rot={[0, -0.3, -0.12]} esc={1.05} /></Cruz>
				{[[2.2, -2.6], [-1.2, -6], [1.3, -6.5], [4.4, -6], [-4.6, -6.6], [0, -10], [3, -10.5], [-3, -10.4]].map(([x, z], i) => <Cruz key={i} pos={[x, 0, z]} rot={rnd(i, 1) - 0.5} />)}
				{[-1.5, -0.9, 0, 0.8, 1.45].map((x, i) => <Vela key={x} pos={[x, 0.03, 0.95 + (i % 2) * 0.25]} s={s} i={i} k={i === 2 ? 1 : 1 - eo((ap * 1.5 - i * 0.2) / 0.3)} esc={2.1} />)}
				<Toco pos={[-6, 0, -12]} esc={1.5} /><Toco pos={[6.4, 0, -13]} esc={1.7} rot={2} />
			</group>}
			{/* quartel-general */}
			{s > T.so + 0.8 && s < T.no + 1.4 && <group position={[HQ, 0, 0]}>
				<pointLight position={[0, 3.3, 0.3]} intensity={34 * f} distance={14} color="#ffb870" />
				<pointLight position={[0, 1.6, 4]} intensity={7 + 10 * susto} distance={9} color={susto > 0.5 ? '#ff8a60' : '#ffc890'} />
				<mesh position={[0, 0.02, 0]} material={mat('#3a2618', 0.04, 0.7)}><boxGeometry args={[14, 0.3, 9]} /></mesh>
				<mesh position={[0, 3.5, -3.6]} material={mat('#16382e', 0.1)}><boxGeometry args={[14, 7.5, 0.2]} /></mesh>
				{Array.from({length: 13}).map((_, i) => <mesh key={i} position={[-6 + i, 0.95, -3.45]} material={mat('#4a2e1c', 0.06)}><boxGeometry args={[0.92, 1.7, 0.08]} /></mesh>)}
				<mesh position={[0, 1.85, -3.42]} material={mat('#6a4428', 0.08)}><boxGeometry args={[14, 0.12, 0.14]} /></mesh>
				{/* bandeira neutra e quadro */}
				{[-2.7, 2.7].map((x) => <group key={x} position={[x, 3.7, -3.45]}><mesh material={mat('#a87a34', 0.2, 0.4)}><boxGeometry args={[1.5, 1.9, 0.08]} /></mesh><mesh position={[0, 0, 0.05]} material={mat('#0c2a22', 0.2)}><boxGeometry args={[1.25, 1.65, 0.02]} /></mesh><mesh position={[0, -0.15, 0.07]} material={mat('#2f6a56', 0.3)}><coneGeometry args={[0.45, 0.9, 4]} /></mesh></group>)}
				<mesh position={[0, 1.0, 0]} material={mat('#5a3820', 0.06, 0.5)}><boxGeometry args={[4, 0.13, 2.5]} /></mesh>
				{[[-1.8, 1], [1.8, 1], [-1.8, -1], [1.8, -1]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.5, z]} material={mat('#4a2e1c')}><boxGeometry args={[0.16, 1, 0.16]} /></mesh>)}
				<Mapa s={s} />
				{Array.from({length: 7}).map((_, i) => <group key={i} position={[(i % 2 ? 0.38 : -0.42) + rnd(i, 1) * 0.2, 1.08, -0.85 + i * 0.27]}><mesh position={[0, 0.09, 0]} material={mat('#c0c8c0', 0.1)}><cylinderGeometry args={[0.008, 0.008, 0.18, 5]} /></mesh><mesh position={[0.05, 0.15, 0]} material={luzMat(i % 2 ? AZEV : PINHO, 1.2)}><boxGeometry args={[0.1, 0.06, 0.01]} /></mesh></group>)}
				{/* lustre */}
				<mesh position={[0, 4.9, 0]} material={mat('#2a2a26')}><cylinderGeometry args={[0.02, 0.02, 2.6, 6]} /></mesh><mesh position={[0, 3.65, 0]} material={mat('#1f6a4e', 0.3, 0.4, {side: THREE.DoubleSide})}><coneGeometry args={[0.7, 0.45, 28, 1, true]} /></mesh><mesh position={[0, 3.48, 0]} material={luzMat('#ffd090', 2.2)}><sphereGeometry args={[0.13, 14, 10]} /></mesh><Brilho pos={[0, 3.4, 0.2]} tam={3.4} cor="#ffb860" op={0.5 * f} />
				<Soldado lado="br" oficial pos={[-1.22, 0.17, -1.75]} rot={0.35} esc={1.18} s={s} i={1} incl={0.12 - susto * 0.2} dir={maoS} esq={maoS} canta={susto * 0.7} bigode />
				<Soldado lado="br" oficial pos={[1.22, 0.17, -1.75]} rot={-0.35} esc={1.18} s={s} i={4} incl={0.12 - susto * 0.2} dir={maoS} esq={maoS} canta={susto * 0.7} bigode />
				{/* a ordem sobe da mesa e recebe o carimbo */}
				{papel > 0.01 && <group position={[0, lerp(1.15, 2.4, papel), lerp(0.2, 2.1, papel)]} rotation={[lerp(-1.5, -0.06, papel), Math.sin(s * 1.4) * 0.07, 0.03]} scale={0.45 + 0.27 * papel}>
					<mesh material={mat('#d8cba4', 0.16)}><boxGeometry args={[1.75, 2.3, 0.03]} /></mesh>
					<mesh position={[0, 0.9, 0.025]} material={mat('#4a3a28', 0.03)}><boxGeometry args={[0.9, 0.13, 0.01]} /></mesh>
					{[0.6, 0.42, 0.24, -0.42, -0.6, -0.78].map((y, i) => <mesh key={y} position={[i === 5 ? -0.25 : 0, y, 0.025]} material={mat('#6a5a40', 0.03)}><boxGeometry args={[i === 5 ? 0.9 : 1.4, 0.055, 0.01]} /></mesh>)}
					{carimbo > 0 && <group position={[0, -0.08, 0.06]} rotation={[0, 0, 0.16]} scale={lerp(2, 1, carimbo)}>{[[0, 0.27, 1.72, 0.05], [0, -0.27, 1.72, 0.05], [0.86, 0, 0.05, 0.59], [-0.86, 0, 0.05, 0.59]].map(([x, y, w, h], i) => <mesh key={i} position={[x, y, 0]} material={luzMat('#e8140a', 1)}><boxGeometry args={[w, h, 0.03]} /></mesh>)}<Letreiro texto="PROIBIDO" tam={0.245} pos={[0, 0, 0]} cor="#e8140a" forca={1} /></group>}
				</group>}
			</group>}
			{/* 1915: a árvore que se apaga; depois, a vela na lama entre os dois chapéus */}
			{s > T.no - 0.9 && <group position={[FIMX, 0, 0]}>
				<pointLight position={[0, 1.8, 1.2]} intensity={8 * (1 - apaga) * f} distance={13} color="#ffb060" />
				<pointLight position={[0, 0.8, 4.3]} intensity={(0.5 + 4.2 * lama) * f} distance={9} color="#ffae58" />
				<pointLight position={[0, 5.5, -4]} intensity={26 * (1 - some) * eo((s - T.a + 0.3) / 0.4)} distance={9} color="#d8ffee" />
				<Brilho pos={[0, 5, -36]} tam={46} cor="#1f8a68" op={0.4} />
				<Arvore pos={[0, -0.05, 0]} esc={1.05} s={s} k={1 - apaga} halo={0.62} frente />
				<Letreiro texto="1915" tam={0.95} pos={[0, 4.0, -0.4]} cor={GELO} forca={1.05 - apaga * 0.45} op={eo((s - T.no) / 0.3) * L((T.a - 0.1 - s) / 0.3)} />
				{[-2.6, 2.6].map((x, i) => <Soldado key={x} lado={i ? 'al' : 'br'} pos={[x, -0.05, 0.3]} rot={(x < 0 ? -1 : 1) * lerp(0.4, 1.7, eio((s - T.quase) / 1.2))} esc={1.05} s={s} i={i * 4 + 1} cabeca={[0.25 * apaga, 0, 0]} />)}
				{/* os generais, longe, num palanque frio que se apaga */}
				{s > T.a - 0.5 && some < 0.99 && <group position={[0, lerp(1.6, 3.1, eo((s - T.a + 0.4) / 0.6)) - some * 0.5, -5.2]}>{[-1.45, 1.45].map((x, i) => <group key={x} position={[x, 0, 0]}><mesh position={[0, -0.22, 0]} material={mat('#22443a', 0.15)}><boxGeometry args={[1.9, 0.4, 1.4]} /></mesh><mesh position={[0, -0.02, 0.72]} material={luzMat([PINHO, AZEV][i], 1.4 * (1 - some) + 0.02)}><boxGeometry args={[1.9, 0.05, 0.04]} /></mesh><Soldado lado={i ? 'al' : 'br'} oficial pos={[0, 0, 0]} rot={(i ? 1 : -1) * some * 2.6} esc={1.15} s={s} i={i * 3 + 1} dir={{o: [0.3, 0, 0.35], c: -1.2}} esq={{o: [0.3, 0, 0.35], c: -1.2}} bigode /></group>)}</group>}
				<mesh geometry={geoLama} position={[0, 0.03, 3.3]} material={mat('#33241a', 0.05, 0.75)} />{[[-1.25, 4.1, 0.5], [1.35, 4.2, 0.42], [0.15, 4.45, 0.36]].map(([x, z, q]) => <mesh key={x} position={[x, 0.13, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[q, q * 0.55, 1]} material={mat('#1c4a40', 0.12, 0.12)}><circleGeometry args={[1, 30]} /></mesh>)}
				<Vela pos={[0, 0.14, 3.55]} s={s} k={lama} esc={2.1} halo={0.9} /><Quepe pos={[-0.62, 0.24, 3.6]} rot={[-0.12, 0.45, 0.14]} esc={1.25} /><Capacete pos={[0.64, 0.14, 3.6]} rot={[-0.1, -0.4, -0.14]} esc={1.25} />
				{lama > 0 && Array.from({length: 26}).map((_, i) => { const a = i * 2.4, r = 1.8 + i * 0.32, z = 3.5 - Math.abs(Math.sin(a)) * r; return <Vela key={i} pos={[Math.cos(a) * r, 0.02, z]} s={s} i={i} k={eo((s - T.veio2 - 0.35 - i * 0.045) / 0.3)} esc={1.5} />; })}
			</group>}
			<Neve s={s} n={260} /><Neve s={s} c={[FIMX, 0, 0]} n={300} />
		</group>
	);
};

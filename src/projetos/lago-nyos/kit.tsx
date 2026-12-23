// lago-nyos · kit: vale com o lago na cratera (curvas de nível em cobre), nuvem de gás em flocos, cabanas de palha, moradores,
// zebus, lampião, corte do lago até o magma, garrafa de refrigerante, balsa com tubo e chafariz.
// Paleta: terra queimada e cobre, com o gás em turquesa-gelo, vermelho-ferro e o âmbar dos lampiões.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {tela} from '../cooper-1971/base';
import {RUIDO, useShader} from '../estrela-belem/kit';
import {Braco, SOLTO, lerpB, luzMat, mat} from '../gorila-invisivel/kit';
import {Brilho, L, V3, eio, lerp, rnd} from '../seca-1877/base';

export {SOLTO, lerpB, luzMat, mat};
export type {Braco};
export const GAS = '#7ff5e4';
export const COBRE = '#ff8a48';
export const FERRO = '#ff3b1f';
export const LAMP = '#ffc06a';
const O3 = new THREE.Object3D();
const juntar = (l: THREE.BufferGeometry[]) => mergeGeometries(l.map((g) => (g.index ? g.toNonIndexed() : g)));
const perfil = (ps: [number, number][], n = 28) => new THREE.LatheGeometry(ps.map(([x, y]) => new THREE.Vector2(x, y)), n);
const elip = (c: V3, e: V3) => new THREE.SphereGeometry(1, 22, 16).scale(...e).translate(...c);
const cil = (a: number, b: number, h: number, c: V3, n = 14) => new THREE.CylinderGeometry(a, b, h, n).translate(...c);
export const Caixa: React.FC<{p: V3; t: V3; m: THREE.Material; r?: V3}> = ({p, t, m, r}) => <mesh position={p} rotation={r} material={m}><boxGeometry args={t} /></mesh>;
const modu = (v: number) => ((v % 1) + 1) % 1;

// ---------------------------------------------------------------- relevo: vale que desce da cratera (z=-48) até a aldeia (z=0)
export const CZ = -48, CR = 11.5, NIVEL = 11.4;
export const xv = (z: number) => 3 * Math.sin(z * 0.115) * L((z + 40) / 8);
const ruido = (x: number, z: number) => Math.sin(x * 0.31 + 1.7) * Math.cos(z * 0.27) * 0.6 + Math.sin(x * 0.13 - z * 0.19) * 0.9 + Math.sin(x * 0.83 + z * 0.61) * 0.18;
export const alt = (x: number, z: number) => {
	const piso = 11.6 * eio((-z - 5) / 31), lado = Math.abs(x - xv(z)), larg = lerp(2.6, 11, eio((z + 26) / 24));
	const parede = Math.pow(L((lado - larg) / 20), 0.85) * (15 + ruido(x, z) * 2.4) + ruido(x, z) * 0.12;
	let y = Math.max(piso + parede * (1 - 0.45 * L(piso / 11.6)), 0);
	const d = Math.hypot(x, z - CZ);
	if (z < -30 || d < CR + 8) {
		const corte = z > CZ ? Math.exp(-Math.pow((x - xv(z)) / 3.4, 2)) : 0;
		const borda = 11.7 + (5.2 + ruido(x * 1.6, z) * 1.3 + (z < CZ ? 4 : 0)) * Math.exp(-Math.pow((d - CR - 3.4) / 3, 2)) * (1 - corte);
		const k = L((CR + 8 - d) / 5);
		y = lerp(y, borda, k);
		if (d < CR + 0.6) y = Math.min(y, NIVEL - 1.2 + 1.3 * Math.pow(d / (CR + 0.6), 6));
	}
	return y;
};
const geoVale = (() => {
	const g = new THREE.PlaneGeometry(130, 130, 260, 260).rotateX(-Math.PI / 2).translate(0, 0, -25), p = g.attributes.position;
	for (let i = 0; i < p.count; i++) p.setY(i, alt(p.getX(i), p.getZ(i)));
	g.computeVertexNormals();
	return g;
})();
const F_TERRA = `${RUIDO} uniform vec3 uFog,uC,uG; uniform float uD,uV,uDia,uFr,uPasso; varying vec3 vP; varying vec3 vN; varying vec3 vW;
void main(){ vec3 n=normalize(vN); float f=fbm(vW*.55), g=fbm(vW*3.1); vec3 c=mix(vec3(.12,.05,.032),vec3(.2,.1,.05),f); c=mix(c,vec3(.1,.115,.05),smoothstep(.5,.66,fbm(vW*.21+9.))*.75); c*=.6+.8*g;
 float l=max(dot(n,normalize(vec3(-.5,.75,.55))),0.), tr=max(dot(n,normalize(vec3(.45,.35,-.8))),0.); c*=.5+1.15*l+uDia*1.2*l; c+=vec3(.1,.34,.34)*tr*.28*(1.-uDia*.6);
 float k=vW.y/uPasso, w=fwidth(k); float li=1.-min(abs(fract(k-.5)-.5)/max(w*1.5,1e-4),1.); li*=1.-smoothstep(.2,.6,w); c+=uC*li*(.4+.25*sin(vW.x*.3+vW.z*.2))*step(.15,vW.y);
 float dv=length((vW.xz-vec2(0.,-3.))/vec2(10.,8.)); c+=vec3(1.,.5,.16)*uV*.3*exp(-dv*dv)*(.6+.5*g);
 c+=uG*.16*smoothstep(uFr+2.,uFr-6.,vW.z)*exp(-max(vW.y-11.6*smoothstep(-5.,-36.,vW.z),0.)*.5);
 float d=distance(cameraPosition,vW); gl_FragColor=vec4(mix(c,uFog,1.-exp(-uD*uD*d*d)),1.); }`;
export const Terra: React.FC<{fog: string; dens: number; vila?: number; dia?: number; frente?: number; geo?: THREE.BufferGeometry; passo?: number}> = ({fog, dens, vila = 0, dia = 0, frente = -99, geo = geoVale, passo = 1.25}) => {
	const m = useShader(F_TERRA, {uFog: fog, uC: '#ff7430', uG: GAS, uD: dens, uV: vila, uDia: dia, uFr: frente, uPasso: passo}, {side: THREE.DoubleSide});
	return <mesh geometry={geo} material={m} />;
};
// água da cratera (ou do corte): calma, com espuma no estouro e o vermelho do ferro se espalhando
export const Agua: React.FC<{pos: V3; r: V3; s: number; verm?: number; espuma?: number; dia?: number}> = ({pos, r, s, verm = 0, espuma = 0, dia = 0}) => {
	const m = useShader(`${RUIDO} uniform float uT,uR,uE,uDia; varying vec3 vP; varying vec3 vW; void main(){ float r=length(vP.xy); if(r>1.) discard; vec3 q=vec3(vP.xy*7.,uT*.25); float f=fbm(q), o=fbm(q*vec3(1.,3.5,1.)+4.);
	 vec3 a=mix(vec3(.012,.1,.115),vec3(.05,.3,.31),smoothstep(.45,.75,o)); a+=vec3(.55,1.,.92)*pow(o,7.)*3.2; a+=vec3(1.,.55,.25)*pow(max(1.-abs(vP.x+.1)*2.2,0.),2.)*smoothstep(.52,.72,o)*.5;
	 float an=abs(fract(r*5.-uT*.35)-.5); a+=vec3(.2,.7,.65)*smoothstep(.03,.0,an)*.16*(1.-uE);
	 vec3 v=mix(vec3(.2,.016,.01),vec3(.42,.045,.02),smoothstep(.3,.75,f)); v+=vec3(1.,.45,.32)*pow(o,7.)*2.2; float mk=smoothstep(.12,-.12,r+(f-.5)*.7-uR*1.45+.1); vec3 c=mix(a,v,mk); c+=vec3(1.,.35,.12)*exp(-pow((r+(f-.5)*.7-uR*1.45+.1)/.05,2.))*step(.01,uR)*step(uR,.99)*.5;
	 float e=smoothstep(.1,-.25,r-uE*1.1+(f-.5)*.8)*step(.01,uE); c=mix(c,vec3(.6,.95,.9)*(.55+.6*f),e*.9); c*=1.+uDia*.5; c+=vec3(.3,.9,.85)*smoothstep(.965,1.,r)*.35; gl_FragColor=vec4(c,1.); }`, {uT: s, uR: verm, uE: espuma, uDia: dia});
	return <mesh position={pos} rotation={[-Math.PI / 2, 0, 0]} scale={r} material={m}><circleGeometry args={[1, 72]} /></mesh>;
};

// ---------------------------------------------------------------- nuvem: flocos macios que olham para a câmera, do fundo para a frente
export type Floco = {p: V3; t: number; o: number};
export const Nuvem: React.FC<{f: Floco[]; max: number; s: number; claro?: string; escuro?: string; fog: string; dens?: number; quente?: number}> = ({f, max, s, claro = '#c4fff2', escuro = '#17494c', fog, dens = 0.01, quente = 0}) => {
	const geo = useMemo(() => {
		const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(2, 2);
		g.index = q.index; g.setAttribute('position', q.attributes.position);
		g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4));
		g.setAttribute('aQ', new THREE.InstancedBufferAttribute(new Float32Array(max * 2), 2));
		return g;
	}, [max]);
	const m = useShader(`${RUIDO} uniform vec3 uA,uB,uFog; uniform float uT,uD,uH; varying vec2 vC; varying vec2 vQ; varying float vD;
		void main(){ float r=length(vC); if(r>1.) discard; vec3 q=vec3(vC*1.7+vQ.y*17.,uT*.22+vQ.y*5.); float n=fbm(q), n2=fbm(q*2.3+3.); float a=1.-smoothstep(.12,.88,r+(n-.5)*1.15); a*=vQ.x; if(a<.004) discard;
		float l=smoothstep(-.75,.8,vC.y*.75+(n2-.5)*1.7+(n-.5)*.7); vec3 c=mix(uB,uA,l*l*.8+.06); c=mix(c,vec3(1.,.66,.4)*(.25+l),uH*(1.-l)*.7); gl_FragColor=vec4(mix(c,uFog,(1.-exp(-uD*uD*vD*vD))*.85),a); }`,
		{uA: claro, uB: escuro, uFog: fog, uT: s, uD: dens, uH: quente}, {transparent: true, depthWrite: false},
		`attribute vec4 aP; attribute vec2 aQ; varying vec2 vC; varying vec2 vQ; varying float vD; void main(){ vC=position.xy; vQ=aQ; vec4 v=viewMatrix*modelMatrix*vec4(aP.xyz,1.); vD=length(v.xyz); vQ.x*=smoothstep(.6,3.2,-v.z-aP.w*.35); v.xy+=position.xy*aP.w; v.z+=aP.w*.4; gl_Position=projectionMatrix*v; }`);
	const l = f.map((x, i) => ({...x, i})).filter((x) => x.o > 0.004 && x.t > 0.01).sort((a, b) => a.p[2] - b.p[2]).slice(-max);
	const P = geo.attributes.aP as THREE.InstancedBufferAttribute, Q = geo.attributes.aQ as THREE.InstancedBufferAttribute;
	l.forEach((x, k) => { P.setXYZW(k, x.p[0], x.p[1], x.p[2], x.t); Q.setXY(k, x.o, rnd(x.i, 77)); });
	P.needsUpdate = Q.needsUpdate = true;
	geo.instanceCount = l.length;
	return <mesh geometry={geo} material={m} frustumCulled={false} renderOrder={20} />;
};
// gás escorrendo pelo vale; "frente" vai de 0 (cratera) a 1 (aldeia) e passa dela
export const zFrente = (k: number) => lerp(-38, 12, k);
export const flocosVale = (s: number, frente: number, n = 380, op = 0.6): Floco[] => Array.from({length: n}, (_, i) => {
	const u = modu(rnd(i, 1) + s * 0.022 * (0.6 + rnd(i, 2))), z = lerp(-38, 14, u), W = lerp(3.4, 17, eio((u - 0.15) / 0.65)), x = xv(z) + (rnd(i, 3) - 0.5) * W, f = L((frente * 0.96 - u) / 0.07);
	return {p: [x, alt(x, z) + 0.15 + rnd(i, 4) * 1.15, z], t: (1.7 + rnd(i, 5) * 1.6) * (0.55 + 0.45 * f), o: op * f * L(u / 0.04) * L((1 - u) / 0.06)};
});
export const flocosCratera = (s: number, k: number, n = 80): Floco[] => Array.from({length: n}, (_, i) => {
	const a = rnd(i, 11) * 6.283 + s * 0.12, r = Math.sqrt(rnd(i, 12)) * (CR + 1.5);
	return {p: [Math.cos(a) * r, NIVEL + 0.8 + rnd(i, 13) * 1.8 + (rnd(i, 14) > 0.8 ? 1 : 0), CZ + Math.sin(a) * r], t: 3 + rnd(i, 15) * 2, o: 0.55 * k};
});
export const flocosColuna = (s: number, k: number, h = 15, n = 150): Floco[] => Array.from({length: n}, (_, i) => {
	const v = modu(rnd(i, 21) + s * 0.24 * (0.8 + rnd(i, 22) * 0.4)), a = rnd(i, 23) * 6.283 + v * 2, topo = L((v - 0.62) / 0.38), r = (0.7 + 1.3 * v + 7 * topo * topo + 3 * Math.exp(-v * 14)) * Math.sqrt(rnd(i, 24));
	return {p: [Math.cos(a) * r, NIVEL + h * k * (1 - Math.pow(1 - v, 1.9)) - topo * topo * 2, CZ + Math.sin(a) * r], t: (1.5 + v * 2.8) * (0.4 + 0.6 * k), o: 0.8 * L(k * 1.6) * L((1 - v) / 0.3)};
});

// ---------------------------------------------------------------- mata: tufos arredondados e palmeiras
const gCopa = juntar([elip([0, 0.9, 0], [0.75, 0.6, 0.7]), elip([0.45, 0.65, 0.15], [0.5, 0.42, 0.5]), elip([-0.45, 0.7, -0.1], [0.52, 0.45, 0.5]), cil(0.07, 0.1, 0.6, [0, 0.25, 0], 6)]);
export const Mata: React.FC<{l: V3[]; cor?: string; e?: number}> = ({l, cor = '#566a30', e = 1}) => {
	const im = useMemo(() => { const m = new THREE.InstancedMesh(gCopa, mat(cor, 0.05, 0.95), l.length); l.forEach((p, i) => { O3.position.set(...p); O3.rotation.set(0, i, 0); O3.scale.setScalar(e * (0.7 + rnd(i, 4) * 0.8)); O3.updateMatrix(); m.setMatrixAt(i, O3.matrix); }); m.frustumCulled = false; return m; }, [l, cor, e]);
	return <primitive object={im} />;
};
export const MATA: V3[] = Array.from({length: 420}, (_, i) => [(rnd(i, 1) - 0.5) * 84, 0, 20 - rnd(i, 2) * 88] as V3).filter(([x, , z]) => Math.abs(x - xv(z)) > lerp(4.6, 12, eio((z + 26) / 24)) && Math.hypot(x, z - CZ) > CR + 2.4).map(([x, , z]) => [x, alt(x, z) - 0.1, z]);
const gFolha = (() => { const g = new THREE.PlaneGeometry(2, 0.42, 10, 2).translate(1, 0, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, x * 0.95, 0.35 * Math.sin(x * 1.5) - x * x * 0.24 - Math.abs(y) * 0.5, y * Math.sin(Math.min(1, x / 2 + 0.12) * Math.PI) * 1.2); } g.computeVertexNormals(); return g; })();
export const Palmeira: React.FC<{pos: V3; esc?: number; s: number; i?: number}> = ({pos, esc = 1, s, i = 0}) => (
	<group position={pos} scale={esc} rotation={[0, i * 1.3, 0.05]}>
		<mesh position={[0, 1.7, 0]} material={mat('#6a4228', 0.05, 0.95)}><cylinderGeometry args={[0.1, 0.17, 3.4, 10]} /></mesh>
		{Array.from({length: 10}).map((_, k) => <group key={k} position={[0, 3.35, 0]} rotation={[0, k * 0.628, 0]}><mesh geometry={gFolha} rotation={[0, 0, (k % 2) * 0.3 + Math.sin(s * 1.3 + k + i) * 0.04]} material={mat('#56682c', 0.08, 0.8, {side: THREE.DoubleSide})} /></group>)}
	</group>
);

// ---------------------------------------------------------------- cabana de barro com telhado de palha
const barro = () => tela('nyos-barro', 1024, 256, (c) => {
	c.fillStyle = '#a4582f'; c.fillRect(0, 0, 1024, 256);
	for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? 'rgba(60,25,10,.13)' : 'rgba(255,190,130,.08)'; c.fillRect(rnd(i, 1) * 1024, rnd(i, 2) * 256, 6 + rnd(i, 3) * 30, 3 + rnd(i, 4) * 8); }
	c.fillStyle = '#f0d2a4'; for (let i = 0; i < 32; i++) { c.beginPath(); c.moveTo(i * 32, 92); c.lineTo(i * 32 + 16, 62); c.lineTo(i * 32 + 32, 92); c.fill(); }
	c.fillStyle = '#5a2412'; c.fillRect(0, 97, 1024, 9); c.fillStyle = '#f0d2a4'; c.fillRect(0, 111, 1024, 5);
});
const palha = () => tela('nyos-palha', 1024, 512, (c) => {
	c.fillStyle = '#b48a4a'; c.fillRect(0, 0, 1024, 512);
	for (let i = 0; i < 2600; i++) { c.strokeStyle = ['#7c5626', '#d9b06a', '#94692f', '#5c3c1a'][i % 4]; c.lineWidth = 1 + rnd(i, 3) * 3; const x = rnd(i, 1) * 1024, y = rnd(i, 2) * 512; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd(i, 4) - 0.5) * 14, y + 30 + rnd(i, 5) * 60); c.stroke(); }
});
const gTeto = [perfil([[1.52, 1.12], [1.42, 1.3], [0.98, 1.86], [1.02, 1.8]], 40), perfil([[1.1, 1.72], [1.03, 1.86], [0.56, 2.42], [0.6, 2.36]], 36), perfil([[0.68, 2.28], [0.62, 2.42], [0.1, 2.98], [0, 3.02]], 30)];
const gFranja = juntar([[1.5, 1.16, 64], [1.09, 1.74, 48], [0.67, 2.3, 32]].flatMap(([r, y, n]) => Array.from({length: n}, (_, i) => { const a = (i / n) * 6.283; return new THREE.ConeGeometry(0.075, 0.26 + rnd(i, 2) * 0.14, 4).rotateX(Math.PI).translate(Math.cos(a) * r, y - 0.06, Math.sin(a) * r); })));
export const Cabana: React.FC<{pos: V3; esc?: number; rot?: number; luz?: number; s?: number; i?: number}> = ({pos, esc = 1, rot = 0, luz = 1, s = 0, i = 0}) => {
	const b = useMemo(() => new THREE.MeshStandardMaterial({map: barro(), emissiveMap: barro(), emissive: '#fff', emissiveIntensity: 0.1, roughness: 0.95}), []), p = useMemo(() => new THREE.MeshStandardMaterial({map: palha(), emissiveMap: palha(), emissive: '#fff', emissiveIntensity: 0.1, roughness: 1, side: THREE.DoubleSide}), []);
	const f = luz * (0.9 + 0.1 * Math.sin(s * 9 + i * 3)), c = useMemo(() => new THREE.MeshBasicMaterial({toneMapped: false}), []);
	c.color.set('#ffb050').multiplyScalar(0.03 + 1.5 * f);
	return (
		<group position={pos} scale={esc} rotation={[0, rot, 0]}>
			<mesh position={[0, 0.65, 0]} material={b}><cylinderGeometry args={[1.08, 1.12, 1.3, 40, 1, true]} /></mesh>
			{gTeto.map((g, k) => <mesh key={k} geometry={g} material={p} />)}<mesh geometry={gFranja} material={mat('#a87e40', 0.06, 1)} />
			<Caixa p={[0, 0.46, 1.08]} t={[0.62, 0.98, 0.08]} m={mat('#4a2412', 0.06)} /><mesh position={[0, 0.45, 1.13]} material={c}><planeGeometry args={[0.46, 0.84]} /></mesh>
			{[-0.66, 0.66].map((x) => <group key={x} position={[x * 1.05, 0.72, 0.94]} rotation={[0, x * 0.98, 0]}><Caixa p={[0, 0, 0]} t={[0.34, 0.34, 0.08]} m={mat('#4a2412', 0.06)} /><mesh position={[0, 0, 0.05]} material={c}><planeGeometry args={[0.24, 0.24]} /></mesh></group>)}
			{f > 0.02 && <Brilho pos={[0, 0.55, 1.5]} tam={2.9} cor="#ff9a3c" op={0.42 * f} />}
		</group>
	);
};

// ---------------------------------------------------------------- morador (desenhado) e lampião
const G = {
	tunica: perfil([[0, 0.14], [0.36, 0.14], [0.345, 0.3], [0.285, 0.85], [0.255, 1.08], [0.29, 1.3], [0.2, 1.44], [0.09, 1.5], [0, 1.5]], 32).scale(1, 1, 0.78),
	barra: juntar([[0.366, 0.17, 0.05], [0.352, 0.27, 0.025]].map(([r, y, h]) => new THREE.CylinderGeometry(r - 0.004, r + 0.004, h, 32, 1, true).translate(0, y, 0))).scale(1, 1, 0.79),
	gola: juntar([new THREE.TorusGeometry(0.115, 0.022, 8, 26).rotateX(Math.PI / 2).translate(0, 1.485, 0), new THREE.BoxGeometry(0.075, 0.3, 0.02).rotateX(-0.12).translate(0, 1.31, 0.222)]),
	manga: new THREE.CylinderGeometry(0.075, 0.125, 0.36, 16).translate(0, -0.15, 0),
	ante: new THREE.CapsuleGeometry(0.048, 0.28, 6, 12).translate(0, -0.13, 0),
	mao: juntar([elip([0, -0.34, 0], [0.047, 0.075, 0.055]), elip([0, -0.32, 0.05], [0.02, 0.042, 0.02])]),
	pes: juntar([elip([-0.12, 0.06, 0.08], [0.075, 0.05, 0.15]), elip([0.12, 0.06, 0.08], [0.075, 0.05, 0.15])]),
	cabeca: juntar([elip([0, 0, 0], [0.18, 0.215, 0.195]), elip([0, -0.09, 0.02], [0.145, 0.125, 0.165]), elip([-0.182, -0.01, 0], [0.025, 0.048, 0.034]), elip([0.182, -0.01, 0], [0.025, 0.048, 0.034])]),
	cabelo: new THREE.SphereGeometry(0.202, 28, 16, 0, 6.2832, 0, 1.55).scale(0.98, 1.08, 1.04).rotateX(-0.36),
	lenco: juntar([new THREE.SphereGeometry(0.215, 28, 16, 0, 6.2832, 0, 1.5).scale(1, 1.05, 1.05).rotateX(-0.34), elip([0.03, 0.27, -0.05], [0.13, 0.1, 0.12]), elip([-0.09, 0.24, 0.03], [0.08, 0.075, 0.08])]),
	esfera: new THREE.SphereGeometry(1, 16, 12),
};
const PELES = ['#8a5538', '#6d4029', '#9a6342', '#5c3522'], ROUPAS = ['#e9b04a', '#d8552e', '#2f9c93', '#c9d9c2', '#8d3b5c'], BARRAS = ['#2f8f88', '#ffd98a', '#ffcf6a', '#d8552e', '#ffc06a'];
export const Lampiao: React.FC<{pos: V3; esc?: number; k: number; s: number}> = ({pos, esc = 1, k, s}) => {
	const f = k * (0.88 + 0.12 * Math.sin(s * 17) * Math.sin(s * 7.3)), fer = mat('#8a4a2a', 0.1, 0.4), v = useMemo(() => new THREE.MeshBasicMaterial({transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false}), []), c = useMemo(() => new THREE.MeshBasicMaterial({toneMapped: false}), []);
	v.color.set('#ffb45a').multiplyScalar(0.25 + f); c.color.set('#ffd890').multiplyScalar(0.02 + 2.4 * f);
	return (
		<group position={pos} scale={esc}>
			<mesh position={[0, 0.02, 0]} rotation={[0, 0, 0]} material={fer}><torusGeometry args={[0.13, 0.012, 6, 24, Math.PI]} /></mesh><mesh position={[0, -0.04, 0]} material={fer}><coneGeometry args={[0.12, 0.1, 20]} /></mesh>
			<mesh position={[0, -0.21, 0]} material={v}><cylinderGeometry args={[0.095, 0.115, 0.26, 20, 1, true]} /></mesh><mesh position={[0, -0.39, 0]} material={fer}><cylinderGeometry args={[0.13, 0.15, 0.12, 20]} /></mesh>
			<mesh position={[0, -0.25, 0]} scale={[1, 0.3 + 0.7 * f, 1]} material={c}><sphereGeometry args={[0.05, 12, 14]} /></mesh>{[0, 1, 2, 3].map((q) => <mesh key={q} position={[Math.cos(q * 1.571) * 0.125, -0.21, Math.sin(q * 1.571) * 0.125]} material={fer}><cylinderGeometry args={[0.008, 0.008, 0.3, 6]} /></mesh>)}
			{f > 0.02 && <Brilho pos={[0, -0.22, 0.1]} tam={2.6 * Math.sqrt(f)} cor="#ff9a3c" op={0.75 * f} />}
		</group>
	);
};
export const Morador: React.FC<{pos: V3; rot?: number; esc?: number; s: number; i?: number; dir?: Braco; esq?: Braco; cabeca?: V3; sono?: number; cai?: number; medo?: number; lampiao?: number; mulher?: boolean; anda?: number}> = ({pos, rot = 0, esc = 1, s, i = 0, dir = SOLTO, esq = SOLTO, cabeca = [0, 0, 0], sono = 0, cai = 0, medo = 0, lampiao = 0, mulher = i % 2 === 1}) => {
	const pele = mat(PELES[i % 4], 0.12, 0.6), pano = mat(ROUPAS[i % 5], 0.1, 0.85), barra = mat(BARRAS[i % 5], 0.2, 0.7), r = Math.sin(s * 1.9 + i * 1.7), pisca = Math.max(0.07, (Math.abs(modu(s * 0.33 + i * 0.31) - 0.5) < 0.018 ? 0.12 : 1) * (1 - sono)), preto = luzMat('#160a08'), claro = mat('#f4e8dc', 0.18, 0.5);
	const braco = (d: number, b: Braco) => <group position={[d * 0.26, 1.36, 0]} rotation={[b.o[0], b.o[1], d * b.o[2]]}><mesh geometry={G.manga} material={pano} /><group position={[0, -0.3, 0]} rotation={[b.c, 0, 0]}><mesh geometry={G.ante} material={pele} /><mesh geometry={G.mao} material={pele} />{d < 0 && lampiao > 0 && <group position={[0, -0.4, 0]} rotation={[-b.o[0] - b.c, 0, 0]}><Lampiao pos={[0, -0.12, 0.02]} esc={0.95} k={lampiao - 0.001} s={s} /></group>}</group></group>;
	return (
		<group position={pos} rotation={[0, rot, 0]} scale={esc}><group rotation={[-0.12 * cai, 0, 1.42 * eio(cai)]} position={[0, 0.24 * cai, 0]}>
			<mesh geometry={G.pes} material={pele} /><group rotation={[0, 0, r * 0.012]}>
				<mesh geometry={G.tunica} material={pano} /><mesh geometry={G.barra} material={barra} /><mesh geometry={G.gola} material={barra} />{braco(-1, dir)}{braco(1, esq)}
				<mesh position={[0, 1.54, 0]} material={pele}><cylinderGeometry args={[0.07, 0.085, 0.16, 14]} /></mesh>
				<group position={[0, 1.76, 0.02]} rotation={[cabeca[0] + 0.35 * sono, cabeca[1], cabeca[2] + r * 0.015 + 0.25 * sono]} scale={1.16}>
					<mesh geometry={G.cabeca} material={pele} />{mulher ? <mesh geometry={G.lenco} material={barra} /> : <mesh geometry={G.cabelo} material={mat('#1c100c', 0.05, 1)} />}
					{[-1, 1].map((d) => <group key={d} position={[d * 0.07, 0.015, 0.172]} rotation={[0, d * 0.25, 0]}><mesh geometry={G.esfera} scale={[0.032, 0.031 * pisca * (1 + 0.15 * medo), 0.018]} material={sono > 0.8 ? preto : claro} />{pisca > 0.25 && <mesh geometry={G.esfera} position={[0, 0, 0.013]} scale={[0.019, 0.021 * Math.min(1, pisca * 1.3), 0.009]} material={preto} />}<mesh geometry={G.esfera} position={[0, 0.058 + medo * 0.014, 0.01]} rotation={[0, 0, -d * (0.08 - medo * 0.4)]} scale={[0.04, 0.009, 0.012]} material={mat('#1c100c', 0.04)} /></group>)}
					<mesh geometry={G.esfera} position={[0, -0.045, 0.2]} scale={[0.034, 0.03, 0.03]} material={pele} /><mesh geometry={G.esfera} position={[0, -0.115, 0.172]} scale={[0.045 - medo * 0.012, 0.01 + medo * 0.018, 0.014]} material={mat('#5a1f1a', 0.06)} />
				</group>
			</group>
		</group></group>
	);
};

// ---------------------------------------------------------------- zebu
const GZ = {
	corpo: juntar([elip([0, 0.95, 0], [0.78, 0.36, 0.34]), elip([0.42, 1.26, 0], [0.24, 0.22, 0.17]), elip([-0.45, 0.98, 0], [0.38, 0.36, 0.33]), elip([0.72, 1.1, 0], [0.3, 0.24, 0.2]), elip([0.78, 0.82, 0], [0.12, 0.25, 0.07])]),
	perna: juntar([cil(0.085, 0.055, 0.72, [0, -0.32, 0], 10), cil(0.065, 0.07, 0.09, [0, -0.68, 0], 10)]),
	cabeca: juntar([elip([0.08, 0, 0], [0.2, 0.15, 0.14]), elip([0.26, -0.06, 0], [0.13, 0.1, 0.1]), elip([0, 0.05, 0.19], [0.05, 0.05, 0.13]), elip([0, 0.05, -0.19], [0.05, 0.05, 0.13])]),
	chifre: juntar([-1, 1].map((d) => new THREE.TorusGeometry(0.3, 0.034, 8, 18, 1.7).rotateY(Math.PI / 2).rotateX(d > 0 ? -0.5 : -0.65).scale(1, 1, d).translate(-0.02, 0.08, d * 0.0))),
};
export const Zebu: React.FC<{pos: V3; rot?: number; esc?: number; s: number; i?: number; deita?: number}> = ({pos, rot = 0, esc = 1, s, i = 0, deita = 0}) => {
	const c = mat(['#e6d3b8', '#a8623a', '#d9b98c', '#6e3f28'][i % 4], 0.1, 0.8), d = eio(deita);
	return (
		<group position={pos} rotation={[0, rot, 0]} scale={esc}><group position={[0, -0.6 * d, 0]} rotation={[0.18 * d, 0, 0]}>
			<mesh geometry={GZ.corpo} material={c} />
			{[[0.5, 0.18], [0.5, -0.18], [-0.52, 0.18], [-0.52, -0.18]].map(([x, z], k) => <mesh key={k} geometry={GZ.perna} position={[x, 0.76, z]} rotation={[0, 0, (x > 0 ? 1.35 : 1.5) * d]} material={c} />)}
			<group position={[1.02, 1.28 - 0.42 * d, 0]} rotation={[0, 0, -0.5 - 0.35 * d + Math.sin(s * 1.4 + i * 2) * 0.09 * (1 - d)]}><mesh geometry={GZ.cabeca} material={c} /><mesh geometry={GZ.chifre} material={mat('#f0e2c4', 0.16, 0.5)} />{[-1, 1].map((q) => <mesh key={q} geometry={G.esfera} position={[0.14, 0.04, q * 0.125]} scale={[0.024, 0.026 * (1 - d * 0.85), 0.014]} material={luzMat('#160a08')} />)}</group>
			<mesh position={[-0.86, 0.75, 0]} rotation={[0, 0, -0.12 + Math.sin(s * 2 + i) * 0.1 * (1 - d)]} material={c}><cylinderGeometry args={[0.025, 0.018, 0.66, 8]} /></mesh>
		</group></group>
	);
};

// ---------------------------------------------------------------- corte do lago até o magma (face em z=0)
export const FUNDO_LAGO = -9.2, BOCA = 7.6;
const topo = (x: number) => { const a = Math.abs(x); return a < BOCA ? 0 : 1.7 * Math.exp(-Math.pow((a - 10) / 1.9, 2)) + 0.5 * L((a - BOCA) / 0.5) + 0.12 * Math.sin(x * 2.1); };
const geoFundo = (() => {
	const g = new THREE.PlaneGeometry(46, 34, 138, 100).rotateX(-Math.PI / 2).translate(0, 0, -17), p = g.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x / BOCA, z / 9.5);
		p.setY(i, d < 1 ? -0.6 : topo(x) * Math.exp(-z * z * 0.03) + (1 - Math.exp(-z * z * 0.03)) * (0.5 + 1.7 * Math.exp(-Math.pow((d - 1.35) / 0.3, 2)) + L((d - 1.4) / 2) * (6 + 2.4 * ruido(x * 1.4, z * 1.3))) * L((d - 1) / 0.06));
	}
	g.computeVertexNormals();
	return g;
})();
export const Corte: React.FC<{s: number; gas?: number; ferro?: number; magma?: number; fog: string; dens: number; dia?: number; verm?: number; desce?: number}> = ({s, gas = 1, ferro = 0, magma = 0.6, fog, dens, dia = 0, verm = 0, desce = 0}) => {
	const m = useShader(`${RUIDO} uniform float uT,uG,uFe,uM,uP; varying vec3 vP;
	 float topo(float x){ float a=abs(x); return a<${BOCA.toFixed(1)}?0.:1.7*exp(-pow((a-10.)/1.9,2.))+.5*clamp((a-${BOCA.toFixed(1)})/.5,0.,1.)+.12*sin(x*2.1); }
	 void main(){ float x=vP.x,y=vP.y; if(y>topo(x)) discard; vec3 p=vec3(x,y,0.); float f=fbm(p*.8), g=fbm(p*3.4);
	 float q=abs(x)/${BOCA.toFixed(1)}; float fundo=${FUNDO_LAGO.toFixed(1)}*(1.-pow(min(q,1.),3.2))+(f-.5)*.5*step(q,.97); float dl=y-fundo;
	 float yy=y+(f-.5)*2.2+.12*x; float ca=fract(yy*.36); vec3 r=mix(vec3(.1,.042,.028),vec3(.21,.1,.055),smoothstep(.2,.8,.5+.5*sin(yy*1.7))); r*=.55+.9*g; vec2 cp=p.xy*vec2(1.1,1.5)+f*.6; vec2 ci=floor(cp); float hh=fract(sin(dot(ci,vec2(12.99,78.23)))*4375.5), h2=fract(hh*57.3), h3=fract(hh*311.7); float pd=smoothstep(.04,-.04,length((fract(cp)-.5-vec2(h2-.5,h3-.5)*.45)*vec2(1.,1.25))-.1-.16*h3)*step(.45,hh); r=mix(r,vec3(.3,.16,.095)*(.45+g),pd*.65); float w=fwidth(yy*.36); r+=vec3(1.,.42,.16)*(1.-min(abs(ca-.5)/(w*1.6),1.))*.38;
	 // câmara de magma e conduto
	 vec2 mc=(vec2(x-.6,y+21.5)+vec2(f-.5,g-.5)*1.1)/vec2(6.4,2.9); float md=length(mc); float fl=fbm(vec3(x*.7+uT*.12,y*1.1-uT*.18,uT*.1)); vec3 lava=mix(vec3(.42,.035,.008),vec3(1.25,.42,.07),smoothstep(.38,.7,fl)); r+=vec3(1.,.28,.06)*exp(-max(md-1.,0.)*3.4)*.38*uM; r=mix(r,lava*(.3+.6*uM),smoothstep(1.04,.96,md));
	 float cx=.6*sin(y*.55)*smoothstep(-9.,-12.,y)+.3; float cw=.2+.1*sin(y*2.3)+.35*smoothstep(-17.,-19.5,y); float cd=abs(x-cx)-cw; if(y<fundo&&y>-20.){ float on=smoothstep(-20.,-20.+uM*13.,-0.+y)*0.+1.; float pul=.5+.5*sin(y*2.4-uT*6.); vec3 cc=mix(vec3(1.2,.45,.12),vec3(.4,1.25,1.1),smoothstep(-18.5,-13.,y))*(.3+.5*pul)*uM; r+=mix(vec3(1.,.4,.1),vec3(.3,1.,.9),smoothstep(-18.,-13.,y))*exp(-max(cd,0.)*3.5)*.4*uM*on; r=mix(r,cc,smoothstep(.05,-.05,cd)); }
	 // água: rasa clara, funda escura e carregada de gás
	 float pr=clamp(-y/9.2,0.,1.); vec3 a=mix(vec3(.05,.33,.34),vec3(.008,.06,.075),pow(pr,.7)); a+=vec3(.16,.5,.46)*pow(fbm(vec3(x*.5,y*2.6,uT*.15)),4.)*1.6*(1.-pr);
	 float cam=smoothstep(-4.4,-6.2,y+(f-.5)*.9+uP*1.2); a+=vec3(.16,.62,.56)*cam*uG*(.35+.55*fbm(p*1.6+vec3(0.,0.,uT*.25))); float lc=abs(y+5.+(f-.5)*.9+uP*1.2+.08*sin(x*2.+uT)); a+=vec3(.5,1.,.92)*smoothstep(.09,.0,lc)*.75*uG;
	 float pl=fbm(vec3(x*.75+.5*sin(y*.8+uT*.6),y*.42-uT*.8,uT*.2)); float fr=smoothstep(.12,-.12,(y+9.2)/9.2-uFe*1.25+(pl-.5)*.9); a=mix(a,mix(vec3(.17,.014,.01),vec3(.5,.06,.025),smoothstep(.34,.72,pl)),fr*step(.005,uFe)*.95);
	 a+=vec3(.55,1.,.92)*smoothstep(.12,.0,abs(y+.06))*.8;
	 vec3 c=mix(r,a,smoothstep(-.03,.03,dl)*step(abs(x),${BOCA.toFixed(1)})); c+=vec3(1.,.55,.25)*smoothstep(.09,.0,abs(dl))*step(abs(x),${BOCA.toFixed(1)}-.05)*.7; c+=vec3(1.,.55,.25)*smoothstep(.1,.0,topo(x)-y)*step(${BOCA.toFixed(1)},abs(x))*.7; gl_FragColor=vec4(c,1.); }`, {uT: s, uG: gas, uFe: ferro, uM: magma, uP: desce}, {side: THREE.DoubleSide});
	return (
		<group>
			<mesh position={[0, 0, 0]} material={m}><planeGeometry args={[46, 60, 1, 1]} /></mesh>
			<Terra geo={geoFundo} fog={fog} dens={dens} dia={dia} passo={0.9} /><Agua pos={[0, -0.02, -0.02]} r={[BOCA + 0.1, 9.6, 1]} s={s} verm={verm} dia={dia} />
		</group>
	);
};
// bolhas (esferas com contorno) por função
const gBolha = new THREE.IcosahedronGeometry(1, 3);
export const Bolhas: React.FC<{n: number; f: (i: number) => [number, number, number, number]; cor?: string; forca?: number}> = ({n, f, cor = GAS, forca = 1}) => {
	const m = useShader('uniform vec3 uC; uniform float uF; varying vec3 vN; varying vec3 vW; void main(){ float d=abs(dot(normalize(vN),normalize(cameraPosition-vW))); vec3 c=uC*(.12+1.15*pow(1.-d,2.)); c+=vec3(1.)*smoothstep(.93,.98,dot(normalize(vN),normalize(vec3(-.45,.6,.65)))); gl_FragColor=vec4(c*uF,.55+.45*(1.-d)); }', {uC: cor, uF: forca}, {transparent: true, depthWrite: false, fog: false}, 'varying vec3 vN; varying vec3 vW; void main(){ vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal); vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }');
	const im = useMemo(() => { const x = new THREE.InstancedMesh(gBolha, m, n); x.frustumCulled = false; x.renderOrder = 8; return x; }, [m, n]);
	for (let i = 0; i < n; i++) { const [x, y, z, r] = f(i); O3.position.set(x, y, z); O3.rotation.set(0, 0, 0); O3.scale.setScalar(Math.max(0.0001, r)); O3.updateMatrix(); im.setMatrixAt(i, O3.matrix); }
	im.instanceMatrix.needsUpdate = true;
	return <primitive object={im} />;
};
export const modulo = modu;

// ---------------------------------------------------------------- balsa com o tubo e o chafariz
export const Tubo: React.FC<{y0: number; y1: number; r?: number; s: number; k?: number; liga?: number}> = ({y0, y1, r = 0.34, s, k = 1, liga = 1}) => {
	const m = useShader(`${RUIDO} uniform float uT,uL; varying vec2 vU; varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ float d=abs(dot(normalize(vN),normalize(cameraPosition-vW))); float n=fbm(vec3(vP.x*4.,vW.y*1.6-uT*5.,1.)); float o=smoothstep(.4,.0,abs(fract(vW.y*.42-uT*1.3)-.5)); vec3 c=vec3(.05,.34,.34)*(.3+.9*n)+vec3(.4,.9,.82)*pow(n,3.)*1.1+vec3(.3,.8,.72)*o*.16; c=mix(vec3(.02,.08,.09),c,uL); c+=vec3(.7,1.,.95)*pow(1.-d,2.5)*.6; gl_FragColor=vec4(c,1.); }`, {uT: s, uL: liga});
	const h = (y1 - y0) * k, aro = mat('#ffb27a', 0.3, 0.4);
	return h > 0.02 ? <group><mesh position={[0, y1 - h / 2, 0]} material={m}><cylinderGeometry args={[r, r, h, 24, 1, true]} /></mesh>{Array.from({length: Math.floor(h / 1.5) + 1}).map((_, i) => <mesh key={i} position={[0, y1 - i * 1.5, 0]} rotation={[Math.PI / 2, 0, 0]} material={aro}><torusGeometry args={[r + 0.035, 0.055, 8, 28]} /></mesh>)}<mesh position={[0, y1 - h, 0]} material={aro}><cylinderGeometry args={[r + 0.05, r + 0.22, 0.4, 24, 1, true]} /></mesh></group> : null;
};
export const Balsa: React.FC<{pos: V3; s: number; esc?: number}> = ({pos, s, esc = 1}) => (
	<group position={[pos[0], pos[1] + Math.sin(s * 1.6) * 0.04, pos[2]]} rotation={[0, 0, Math.sin(s * 1.2) * 0.012]} scale={esc}>
		{[-0.95, 0.95].map((z) => <mesh key={z} position={[0, 0.02, z]} rotation={[0, 0, Math.PI / 2]} material={mat('#ff9a3c', 0.22, 0.5)}><capsuleGeometry args={[0.24, 3.2, 8, 18]} /></mesh>)}
		{[-1.5, -1, -0.5, 0.5, 1, 1.5].map((x) => <Caixa key={x} p={[x, 0.3, 0]} t={[0.44, 0.08, 2.3]} m={mat('#8a5a34', 0.08, 0.9)} />)}
		{[-1.75, 1.75].flatMap((x) => [-1.05, 1.05].map((z) => <Caixa key={`${x}${z}`} p={[x, 0.66, z]} t={[0.05, 0.7, 0.05]} m={mat('#f0e2c4', 0.15)} />))}{[-1.05, 1.05].map((z) => <Caixa key={z} p={[0, 1.0, z]} t={[3.5, 0.05, 0.05]} m={mat('#f0e2c4', 0.15)} />)}
		<group position={[1.15, 0.34, -0.2]}><Caixa p={[0, 0.42, 0]} t={[0.8, 0.84, 0.9]} m={mat('#c9d9c2', 0.12, 0.7)} /><Caixa p={[0, 0.9, 0]} t={[1, 0.08, 1.1]} m={mat('#d8552e', 0.15, 0.7)} /><Caixa p={[0, 0.36, 0.46]} t={[0.3, 0.6, 0.02]} m={mat('#5a2c18', 0.08)} /></group>
		<mesh position={[0, 0.62, 0]} material={mat('#ffb27a', 0.3, 0.4)}><cylinderGeometry args={[0.3, 0.42, 0.66, 24, 1, true]} /></mesh>
	</group>
);
export const Chafariz: React.FC<{pos: V3; h: number; k: number; s: number; fog: string; esc?: number}> = ({pos, h, k, s, fog, esc = 1}) => {
	const T = 1.9, f = (i: number) => { const v = modu(rnd(i, 1) + s / T * (0.92 + 0.16 * rnd(i, 4))), a = rnd(i, 2) * 6.283, e = (0.35 + rnd(i, 3) * 0.65), hh = h * k * (0.62 + 0.38 * rnd(i, 5)); return {v, x: Math.cos(a) * e * v * v * h * 0.36, z: Math.sin(a) * e * v * v * h * 0.2, y: hh * 4 * v * (1 - v)}; };
	return (
		<group position={pos}>
			<Nuvem max={170} s={s} fog={fog} dens={0} claro="#f2fffb" escuro="#86c9c4" f={k > 0.01 ? Array.from({length: 170}, (_, i) => { const q = f(i); return {p: [q.x * 1.05, q.y, q.z] as V3, t: esc * (0.3 + 0.085 * h * q.v), o: 0.95 * k * (1 - q.v * 0.75)}; }) : []} />
			<Bolhas n={150} cor="#d6fff8" forca={1.25} f={(i) => { const q = f(i + 300); return [q.x * 1.35, q.y, q.z * 1.3 + 0.1, k * esc * (0.035 + 0.05 * rnd(i, 8))]; }} />
			<Brilho pos={[0, h * 0.45 * k, -0.6]} tam={h * 1.2 * k} cor={GAS} op={0.3} />
		</group>
	);
};

// ---------------------------------------------------------------- garrafa de refrigerante
const PG: [number, number][] = [[0, 0], [0.62, 0.02], [0.72, 0.14], [0.72, 0.9], [0.66, 1.2], [0.72, 1.6], [0.72, 2.0], [0.56, 2.55], [0.32, 3.1], [0.27, 3.75], [0.3, 3.8], [0.3, 3.92], [0.25, 3.95]];
const gGarrafa = perfil(PG, 48), gLiq = (y: number) => { const ps = PG.filter(([, b]) => b < y).map(([a, b]) => [Math.max(0, a - 0.045), b + 0.03] as [number, number]); return perfil([...ps, [ps[ps.length - 1][0], y], [0, y]], 40); };
const gLiquido = gLiq(3.15), gTampa = juntar([new THREE.CylinderGeometry(0.33, 0.37, 0.2, 40), ...Array.from({length: 20}, (_, i) => new THREE.SphereGeometry(0.045, 8, 6).translate(Math.cos(i * 0.314) * 0.37, -0.08, Math.sin(i * 0.314) * 0.37))]);
export const Garrafa: React.FC<{pos: V3; esc?: number; s: number; abre: number; treme?: number}> = ({pos, esc = 1, s, abre, treme = 0}) => {
	const vid = useShader('uniform vec3 uC; varying vec3 vN; varying vec3 vW; void main(){ vec3 n=normalize(vN),v=normalize(cameraPosition-vW); float r=pow(1.-abs(dot(n,v)),1.8); float h=smoothstep(.06,.0,abs(n.x+.55))*.55+smoothstep(.03,.0,abs(n.x-.7))*.35; gl_FragColor=vec4(uC*(r*1.5)+vec3(1.)*h,clamp(r*.9+h,0.,1.)); }', {uC: '#a8fff0'}, {transparent: true, depthWrite: false, fog: false});
	const liq = useShader(`${RUIDO} uniform float uT,uA; varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ float d=abs(dot(normalize(vN),normalize(cameraPosition-vW))); float f=fbm(vec3(vP.xy*2.2,uT*.4)-vec3(0.,uT*(.3+uA*2.5),0.)); vec3 c=mix(vec3(.05,.01,.005),vec3(.3,.07,.018),d*.75+f*.35); c+=vec3(1.,.5,.2)*pow(1.-d,3.)*.5; c=mix(c,vec3(.75,.98,.9)*(.45+.7*f),uA*smoothstep(1.6,3.,vP.y+f*1.2)); gl_FragColor=vec4(c,1.); }`, {uT: s, uA: abre});
	const rot = useMemo(() => tela('nyos-rotulo', 1024, 384, (c) => { c.fillStyle = '#0f4a4c'; c.fillRect(0, 0, 1024, 384); c.fillStyle = '#f7e6c4'; c.fillRect(0, 14, 1024, 12); c.fillRect(0, 358, 1024, 12); c.textAlign = 'center'; c.textBaseline = 'middle'; for (const x of [256, 768]) { c.fillStyle = '#ff8a48'; c.beginPath(); c.moveTo(x - 150, 160); c.lineTo(x - 60, 60); c.lineTo(x - 25, 92); c.lineTo(x + 25, 92); c.lineTo(x + 60, 60); c.lineTo(x + 150, 160); c.fill(); c.fillStyle = '#7ff5e4'; c.fillRect(x - 25, 92, 50, 12); c.fillStyle = '#fff'; c.font = '900 112px "Arial Black", Arial'; c.fillText('NYOS', x, 252); } }), []);
	const b = eio(abre), tx = Math.sin(s * 47) * 0.025 * treme;
	return (
		<group position={[pos[0] + tx, pos[1], pos[2]]} scale={esc} rotation={[0, 0, Math.sin(s * 39) * 0.018 * treme]}>
			<mesh geometry={gLiquido} material={liq} /><Bolhas n={90} forca={0.9} f={(i) => { const v = modu(rnd(i, 1) + s * (0.05 + 0.6 * abre) * (0.6 + rnd(i, 2))), a = rnd(i, 3) * 3.1416, y = 0.15 + v * 2.95, R = (y < 2 ? 0.6 : lerp(0.6, 0.22, (y - 2) / 1.1)); return [Math.cos(a) * R * 0.92, y, Math.sin(a) * R + 0.05, (0.022 + 0.03 * rnd(i, 4)) * (1 + v * 0.7) * L(v * 12) * L((1 - v) * 9)]; }} />
			<mesh position={[0, 1.6, 0]} rotation={[0, Math.PI * 0.5, 0]}><cylinderGeometry args={[0.735, 0.735, 0.8, 48, 1, true]} /><meshStandardMaterial map={rot} emissiveMap={rot} emissive="#fff" emissiveIntensity={0.35} roughness={0.7} /></mesh>
			<mesh geometry={gGarrafa} material={vid} renderOrder={9} />
			<mesh geometry={gTampa} position={[1.6 * b, 4.0 + 3.6 * b - 0.8 * b * b, 0.5 * b]} rotation={[b * 5, 0, -b * 7]} material={mat('#e2452a', 0.35, 0.35)} />
		</group>
	);
};

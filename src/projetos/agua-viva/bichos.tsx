// agua-viva · base: materiais neon do fundo do mar e os bichos (água-viva, pólipo, peixe, tartaruga, borboleta/lagarta).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Brilho, L, V3, eio, lerp, rnd} from '../seca-1877/base';

export const AGUA = '#23f0dc';
export const ROSA = '#ff4fc8';
export const ROXO = '#7d5cff';
export const LIMA = '#b4ff4a';
export const AZUL = '#2f8dff';

// uniformes comuns a todos os materiais: tempo e neblina do mundo atual (acertados uma vez por quadro pela orquestra)
export const U = {uT: {value: 0}, uFog: {value: new THREE.Color()}, uDens: {value: 0.01}};
const NEVOA = 'uniform vec3 uFog; uniform float uDens; float nevoa(float d){ return 1.-exp(-uDens*uDens*d*d); }';

// ---------------------------------------------------------------- material com luz de contorno
const V_RIM = `uniform float uT; uniform float uOnda; varying vec3 vN; varying vec3 vV; varying vec3 vO; varying float vD; varying vec3 vUp;
void main(){ vec4 p=vec4(position,1.); vec3 n=normal; vO=position;
 p.z+=uOnda*sin(position.x*.55-uT*5.)*smoothstep(-2.,7.,position.x);
#ifdef USE_INSTANCING
 p=instanceMatrix*p; n=mat3(instanceMatrix)*n;
#endif
 vec4 m=modelViewMatrix*p; vN=normalize(normalMatrix*n); vV=normalize(-m.xyz); vD=length(m.xyz); vUp=normalize((viewMatrix*vec4(.25,1.,.35,0.)).xyz); gl_Position=projectionMatrix*m; }`;
const F_RIM = `${NEVOA} uniform vec3 uBase; uniform vec3 uRim; uniform vec3 uDentro; uniform float uPot; uniform float uForca; uniform float uOp; uniform float uAdit; uniform float uListra;
varying vec3 vN; varying vec3 vV; varying vec3 vO; varying float vD; varying vec3 vUp;
void main(){ vec3 n=normalize(vN); bool fr=gl_FrontFacing; if(!fr) n=-n; float f=pow(1.-clamp(abs(dot(n,normalize(vV))),0.,1.),uPot);
 float dif=.5+.5*dot(n,vUp); vec3 b=fr?uBase:uDentro; float li=uListra>0.? .55+.45*smoothstep(-.3,.5,sin(vO.x*uListra+sin(vO.y*2.)*.8)):1.;
 vec3 c=b*li*(.18+.95*dif*dif)+uRim*f*uForca*(.35+.65*dif);
 float k=nevoa(vD); if(uAdit>.5) gl_FragColor=vec4((uRim*f*uForca+uBase*.35)*uOp*(1.-k),1.); else gl_FragColor=vec4(mix(c,uFog,k),uOp); }`;
export type RimP = {base: string; rim: string; dentro?: string; pot?: number; forca?: number; adit?: boolean; op?: number; onda?: number; listra?: number; lados?: boolean};
export const matRim = ({base, rim, dentro = '#200510', pot = 2.4, forca = 1.3, adit = false, op = 1, onda = 0, listra = 0, lados = false}: RimP) =>
	new THREE.ShaderMaterial({
		vertexShader: V_RIM, fragmentShader: F_RIM, transparent: adit || op < 1, depthWrite: !adit, side: lados ? THREE.DoubleSide : THREE.FrontSide,
		blending: adit ? THREE.AdditiveBlending : THREE.NormalBlending,
		uniforms: {...U, uBase: {value: new THREE.Color(base)}, uRim: {value: new THREE.Color(rim)}, uDentro: {value: new THREE.Color(dentro)}, uPot: {value: pot}, uForca: {value: forca}, uOp: {value: op}, uAdit: {value: adit ? 1 : 0}, uOnda: {value: onda}, uListra: {value: listra}},
	});
export const useRim = (p: RimP) => useMemo(() => matRim(p), []); // eslint-disable-line

// fundo em degradê (luz lá em cima, breu embaixo)
export const Agua: React.FC<{centro: V3; topo: string; meio: string; fundo: string}> = ({centro, topo, meio, fundo}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, uniforms: {a: {value: new THREE.Color(topo)}, b: {value: new THREE.Color(meio)}, c: {value: new THREE.Color(fundo)}},
		vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
		fragmentShader: 'uniform vec3 a; uniform vec3 b; uniform vec3 c; varying vec3 d; void main(){ float y=normalize(d).y; vec3 k=mix(b,a,smoothstep(.0,.85,y)); k=mix(c,k,smoothstep(-.55,.12,y)); gl_FragColor=vec4(k,1.); }'}), [topo, meio, fundo]);
	return <mesh position={centro} material={m} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[420, 32, 24]} /></mesh>;
};
// feixes de luz que descem da superfície
export const Raios: React.FC<{s: number; pos: V3; cor?: string; op?: number; n?: number}> = ({s, pos, cor = '#4fd8ff', op = 0.1, n = 7}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: {c: {value: new THREE.Color(cor)}, o: {value: op}},
		vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
		fragmentShader: 'uniform vec3 c; uniform float o; varying vec2 v; void main(){ float l=sin(v.x*3.1416); gl_FragColor=vec4(c*o*l*l*pow(v.y,1.6),1.); }'}), [cor]); // eslint-disable-line
	m.uniforms.o.value = op;
	return (
		<group position={pos}>
			{Array.from({length: n}).map((_, i) => <mesh key={i} material={m} position={[(i - (n - 1) / 2) * 9 + Math.sin(s * 0.4 + i) * 1.6, 0, -rnd(i, 2) * 16]} rotation={[0, 0, (i - n / 2) * 0.07 + Math.sin(s * 0.3 + i * 2) * 0.05 + 0.1]}><planeGeometry args={[4 + rnd(i, 1) * 6, 70]} /></mesh>)}
		</group>
	);
};

// ---------------------------------------------------------------- água-viva (sino alto, estômago vermelho, muitos tentáculos finos)
const SINO = `uniform float uP; uniform float uM;
vec3 sino(float v,float a){ float q=v*1.5708; float r=pow(max(sin(q),0.0001),.74); float y=1.42*cos(q)-.35;
 r*=1.-uP*(.05+.27*v*v); y+=uP*.2*(1.-v*.55); r*=1.+.035*cos(a*8.)*v*v*v;
 float b=v*3.1410; vec3 A=vec3(cos(a)*r,y,sin(a)*r); vec3 B=.5*vec3(cos(a)*sin(b),cos(b),sin(a)*sin(b)); return mix(A,B,uM); }`;
const V_SINO = `${SINO} varying vec3 vN; varying vec3 vV; varying vec2 vU; varying float vD;
void main(){ float a=uv.x*6.28318, v=max(uv.y,.002); vec3 p=sino(v,a); vec3 t1=sino(v,a+.01)-p, t2=sino(min(v+.01,1.),a)-sino(min(v,.99),a);
 vN=normalize(normalMatrix*cross(t2,t1)); vec4 m=modelViewMatrix*vec4(p,1.); vV=normalize(-m.xyz); vD=length(m.xyz); vU=vec2(a,v); gl_Position=projectionMatrix*m; }`;
const F_SINO = `${NEVOA} uniform vec3 uC; uniform vec3 uC2; uniform float uOp; uniform float uM; uniform float uT; varying vec3 vN; varying vec3 vV; varying vec2 vU; varying float vD;
void main(){ float f=1.-clamp(abs(dot(normalize(vN),normalize(vV))),0.,1.); float v=vU.y; vec3 c=mix(uC2,uC,smoothstep(.1,.95,v));
 float canal=pow(abs(cos(vU.x*2.)),90.)*smoothstep(.12,.3,v)*(1.-uM); float fino=pow(abs(cos(vU.x*16.)),14.)*smoothstep(.55,1.,v)*(1.-uM);
 float borda=smoothstep(.955,.99,v)*(1.-uM); float bolha=.5+.5*sin(vU.x*9.+sin(v*23.)*2.)*sin(v*31.);
 vec3 k=c*(pow(f,2.)*1.25+.055+canal*.42+fino*.16+borda*1.5+bolha*.035)+vec3(1.)*pow(f,6.)*.35+c*uM*.35;
 gl_FragColor=vec4(k*uOp*(1.-nevoa(vD)),1.); }`;
const V_TENT = `${SINO} uniform float uT; uniform float uLen; uniform float uAbre; attribute vec3 iD; varying float vW; varying float vD;
void main(){ float w=position.y; vW=w; float a=iD.x; vec3 o=vec3(cos(a),0.,sin(a)); vec3 p=sino(1.,a); float len=uLen*iD.y;
 p+=o*len*(.30*sin(w*2.4)*(uAbre+.7*uP))+vec3(0.,-1.,0.)*w*len*(1.-.12*uP); float amp=.15*w*len;
 p.x+=sin(uT*2.1-w*4.4+iD.z)*amp; p.z+=cos(uT*1.7-w*3.9+iD.z*1.7)*amp;
 float r=.0125*(1.25-.75*w)*smoothstep(0.,.25,uLen); p+=vec3(position.x,0.,position.z)*r; vec4 m=modelViewMatrix*vec4(p,1.); vD=length(m.xyz); gl_Position=projectionMatrix*m; }`;
const F_TENT = `${NEVOA} uniform vec3 uC; uniform vec3 uC2; uniform float uOp; uniform float uLen; varying float vW; varying float vD;
void main(){ vec3 c=mix(uC,uC2,vW)*(.42+.5*vW)+uC*smoothstep(.93,1.,vW)*2.+vec3(1.,.25,.2)*smoothstep(.045,.0,vW)*1.6; gl_FragColor=vec4(c*uOp*smoothstep(0.02,.2,uLen)*(1.-nevoa(vD)),1.); }`;
const geoSino = new THREE.PlaneGeometry(1, 1, 72, 36);
const tentGeo: Record<number, THREE.InstancedBufferGeometry> = {};
const geoTent = (n: number) => {
	if (tentGeo[n]) return tentGeo[n];
	const c = new THREE.CylinderGeometry(1, 1, 1, 5, 30, true).translate(0, 0.5, 0);
	const g = new THREE.InstancedBufferGeometry();
	g.index = c.index;
	g.setAttribute('position', c.attributes.position);
	g.setAttribute('iD', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({length: n}, (_, i) => [(i / n) * Math.PI * 2, 0.62 + rnd(i, 3) * 0.55, rnd(i, 4) * 6.28]).flat()), 3));
	g.instanceCount = n;
	return (tentGeo[n] = g);
};
const geoEst = (() => {
	const g = new THREE.SphereGeometry(1, 40, 28), p = g.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.3 * Math.cos(a * 4) * Math.max(0, 1 - Math.abs(p.getY(i)) * 0.5);
		const y = p.getY(i), q = y < 0 ? lerp(1, 0.55, -y) : 1;
		p.setXYZ(i, p.getX(i) * k * q, y < 0 ? y * 1.35 : y, p.getZ(i) * k * q);
	}
	g.computeVertexNormals();
	return g;
})();
export type MedusaP = {s: number; pos: V3; rot?: V3; esc?: number; fase?: number; ritmo?: number; morfo?: number; tent?: number; abre?: number; cor?: string; cor2?: string; op?: number; n?: number; est?: number; fraca?: number};
export const Medusa: React.FC<MedusaP> = ({s, pos, rot = [0, 0, 0], esc = 1, fase = 0, ritmo = 1, morfo = 0, tent = 2.4, abre = 0.55, cor = AGUA, cor2 = ROXO, op = 1, n = 48, est = 1, fraca = 0}) => {
	const m = useMemo(() => {
		const u = {...U, uP: {value: 0}, uM: {value: 0}, uLen: {value: 1}, uAbre: {value: 1}, uOp: {value: 1}, uC: {value: new THREE.Color()}, uC2: {value: new THREE.Color()}};
		const o = {uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide};
		return {u, sino: new THREE.ShaderMaterial({...o, vertexShader: V_SINO, fragmentShader: F_SINO}), tent: new THREE.ShaderMaterial({...o, vertexShader: V_TENT, fragmentShader: F_TENT}), est: matRim({base: '#b3122e', rim: '#ff6a8a', pot: 1.6, forca: 1.1})};
	}, []);
	if (op <= 0.01 || esc <= 0.001) return null;
	// contração rápida, relaxamento lento
	const c = ((((s * 0.72 * ritmo + fase) % 1) + 1) % 1), p = (c < 0.28 ? eio(c / 0.28) : 1 - eio((c - 0.28) / 0.72)) * (1 - morfo) * (1 - fraca * 0.8);
	const cinza = new THREE.Color('#5a6480');
	m.u.uP.value = p; m.u.uM.value = morfo; m.u.uLen.value = tent; m.u.uAbre.value = abre; m.u.uOp.value = op * (1 - fraca * 0.45);
	m.u.uC.value.set(cor).lerp(cinza, fraca * 0.75); m.u.uC2.value.set(cor2).lerp(cinza, fraca * 0.75);
	(m.est.uniforms.uBase.value as THREE.Color).set('#b3122e').multiplyScalar((1 + 0.5 * p) * (1 - fraca * 0.6));
	const e = est * lerp(1, 0.72, morfo) * op;
	return (
		<group position={pos} rotation={rot} scale={esc}>
			<mesh geometry={geoEst} material={m.est} position={[0, lerp(0.42 + p * 0.12, 0, morfo), 0]} scale={[0.25 * e, 0.32 * e, 0.25 * e]} />
			{tent > 0.02 && <mesh geometry={geoTent(n)} material={m.tent} frustumCulled={false} renderOrder={2} />}
			<mesh geometry={geoSino} material={m.sino} frustumCulled={false} renderOrder={3} />
			<Brilho pos={[0, 0.3, 0]} tam={4.6} cor={cor} op={0.13 * op * (1 - fraca)} />
		</group>
	);
};

// ---------------------------------------------------------------- anel de "voltar no tempo" (duas setas girando ao contrário)
const geoAnel = (() => {
	const arco = new THREE.TorusGeometry(1, 0.022, 8, 70, Math.PI * 0.82);
	const seta = new THREE.ConeGeometry(0.085, 0.22, 14).rotateZ(Math.PI).translate(1, -0.08, 0);
	const um = mergeGeometries([arco.toNonIndexed(), seta.toNonIndexed()]);
	return mergeGeometries([um, um.clone().rotateZ(Math.PI)]);
})();
export const AnelVolta: React.FC<{s: number; pos: V3; raio: number; op: number; cor?: string; rot?: V3}> = ({s, pos, raio, op, cor = ROSA, rot = [0, 0, 0]}) =>
	op <= 0.01 ? null : (
		<group position={pos} rotation={rot}>
			<mesh geometry={geoAnel} rotation={[0, 0, s * 2.6]} scale={[-raio, raio, raio]}><meshBasicMaterial color={new THREE.Color(cor).multiplyScalar(2.2)} toneMapped={false} transparent opacity={op} fog={false} side={THREE.DoubleSide} /></mesh>
		</group>
	);

// ---------------------------------------------------------------- pólipo (haste, corpo em fuso e tentáculos espalhados)
const tubo = (pts: V3[], r: number, seg = 14, rad = 7) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, rad);
const G_POL = {
	haste: tubo([[0, 0, 0], [0.05, 0.4, 0.02], [-0.03, 0.85, 0], [0, 1.3, 0]], 0.055, 20, 9),
	corpo: new THREE.LatheGeometry([[0, 0], [0.09, 0.03], [0.17, 0.16], [0.2, 0.32], [0.16, 0.5], [0.09, 0.64], [0.05, 0.7], [0, 0.72]].map(([x, y]) => new THREE.Vector2(x, y)), 20).translate(0, 1.24, 0),
	tent: mergeGeometries(Array.from({length: 18}, (_, i) => {
		const a = i * 2.399, nivel = i % 3, y = 1.44 + nivel * 0.17, r0 = [0.17, 0.17, 0.09][nivel], c = 0.62 - nivel * 0.06 + rnd(i, 2) * 0.12, up = 0.12 + nivel * 0.24;
		const d = (k: number, h: number): V3 => [Math.cos(a) * k, y + h, Math.sin(a) * k];
		return tubo([d(r0 * 0.8, 0), d(r0 + c * 0.45, up * 0.5), d(r0 + c * 0.85, up * 1.25), d(r0 + c, up * 1.9 + 0.1)], 0.018, 12, 5);
	})),
	pontas: Array.from({length: 18}, (_, i) => {
		const a = i * 2.399, nivel = i % 3, c = 0.62 - nivel * 0.06 + rnd(i, 2) * 0.12 + [0.17, 0.17, 0.09][nivel], up = 0.12 + nivel * 0.24;
		return [Math.cos(a) * c, 1.44 + nivel * 0.17 + up * 1.9 + 0.1, Math.sin(a) * c];
	}).flat(),
	bola: new THREE.SphereGeometry(1, 20, 14),
};
const geoPontas = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(G_POL.pontas, 3));
const M_POL = {
	haste: matRim({base: '#6a3a1e', rim: '#ffb070', pot: 2, forca: 0.9}),
	corpo: matRim({base: '#c2456e', rim: '#ffb0d8', pot: 1.7, forca: 1.2}),
	tent: matRim({base: '#2aa8b8', rim: AGUA, pot: 1.2, forca: 1.1}),
	broto: matRim({base: '#ff4fc8', rim: '#ffd0f0', pot: 1.5, forca: 1.5, adit: true}),
	nucleo: matRim({base: '#d8203c', rim: '#ff8aa0', pot: 1.6, forca: 1}),
};
export const Polipo: React.FC<{s: number; pos: V3; k: number; esc?: number; i?: number; broto?: number}> = ({s, pos, k, esc = 1, i = 0, broto = 0}) => {
	if (k <= 0.01) return null;
	const q = 1 + 0.18 * Math.sin(L(k) * Math.PI) * (k < 1 ? 1 : 0);
	return (
		<group position={pos} scale={[esc * L(k) * q, esc * k, esc * L(k) * q]} rotation={[Math.sin(s * 1.1 + i) * 0.07 + (rnd(i, 1) - 0.5) * 0.3, rnd(i, 2) * 6.28, Math.cos(s * 0.9 + i * 2) * 0.07 + (rnd(i, 3) - 0.5) * 0.3]}>
			<mesh geometry={G_POL.haste} material={M_POL.haste} />
			<mesh geometry={G_POL.corpo} material={M_POL.corpo} />
			<group rotation={[0, Math.sin(s * 0.8 + i) * 0.15, 0]} scale={[0.35 + 0.65 * L(k * 1.6 - 0.6), 1, 0.35 + 0.65 * L(k * 1.6 - 0.6)]}>
				<mesh geometry={G_POL.tent} material={M_POL.tent} />
				<points geometry={geoPontas}><pointsMaterial color="#9ffff2" size={0.07 * esc} transparent opacity={0.9} /></points>
			</group>
			{broto > 0.01 && [0, 1, 2].map((j) => {
				const a = j * 2.1 + 0.5, r = 0.17 * broto * (0.8 + 0.3 * rnd(j + i, 8));
				return (
					<group key={j} position={[Math.cos(a) * (0.15 + r * 0.8), 0.95 + j * 0.13, Math.sin(a) * (0.15 + r * 0.8)]} scale={r}>
						<mesh geometry={G_POL.bola} material={M_POL.nucleo} scale={0.42} />
						<mesh geometry={G_POL.bola} material={M_POL.broto} />
					</group>
				);
			})}
		</group>
	);
};

// ---------------------------------------------------------------- peixe caçador (nariz em -x; mandíbula abre de verdade)
const altura = (t: number) => 0.12 + 1.75 * Math.pow(Math.sin(Math.min(1, t * 1.02 + 0.06) * Math.PI), 0.72) * (1 - t * 0.42);
const superf = (t0: number, t1: number, a0: number, a1: number, nt: number, na: number) => {
	const g = new THREE.PlaneGeometry(1, 1, nt, na), p = g.attributes.position, uv = g.attributes.uv;
	for (let i = 0; i < p.count; i++) {
		const t = lerp(t0, t1, uv.getX(i)), a = lerp(a0, a1, uv.getY(i)), h = Math.max(0.1, altura(t));
		p.setXYZ(i, t * 9 - 3, Math.sin(a) * h * (Math.sin(a) < 0 ? 0.9 : 1), Math.cos(a) * h * 0.52);
	}
	g.computeVertexNormals();
	return g;
};
const nadadeira = (pts: [number, number][], giro: V3 = [0, 0, 0], em: V3 = [0, 0, 0]) => {
	const s = new THREE.Shape();
	s.moveTo(...pts[0]);
	s.splineThru(pts.slice(1).map((p) => new THREE.Vector2(...p)));
	return new THREE.ShapeGeometry(s, 10).rotateX(giro[0]).rotateY(giro[1]).rotateZ(giro[2]).translate(...em);
};
const dente = (x: number, z: number, baixo: boolean) => new THREE.ConeGeometry(0.055, 0.34, 6).rotateX(baixo ? 0 : Math.PI).translate(x, baixo ? 0.13 : -0.13, z);
const dentes = (baixo: boolean) => mergeGeometries(Array.from({length: 9}, (_, i) => [1, -1].map((d) => { const t = 0.02 + i * 0.024; return dente(t * 9 - 3, d * altura(t) * 0.5, baixo); })).flat());
const G_PX = {
	corpo: superf(0.24, 1, 0, Math.PI * 2, 46, 30), cima: superf(0, 0.24, 0, Math.PI, 14, 16), baixo: superf(0, 0.24, Math.PI, Math.PI * 2, 14, 16),
	cauda: nadadeira([[5.6, 0], [6.8, 1.2], [8.6, 2.3], [7.9, 0.8], [7.6, 0], [7.9, -0.8], [8.6, -2.2], [6.8, -1.1], [5.6, 0]]),
	dorso: nadadeira([[-0.2, 1.4], [0.6, 2.7], [2.2, 2.9], [3.9, 1.9], [4.3, 0.9], [2, 1.2], [-0.2, 1.4]]),
	ventre: nadadeira([[1.4, -1.2], [2.2, -2.3], [3.6, -1.9], [3.9, -0.8], [1.4, -1.2]]),
	peito: nadadeira([[0, 0], [1.1, 0.35], [2.1, -0.3], [1.3, -0.9], [0, 0]]),
	dc: dentes(false), db: dentes(true),
	luzes: new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({length: 26}, (_, i) => { const t = 0.27 + i * 0.026, h = altura(t), a = -0.35; return [1, -1].map((d) => [t * 9 - 3, Math.sin(a) * h, d * (Math.cos(a) * h * 0.52 + 0.04)]).flat(); }).flat(), 3)),
};
export const Peixe: React.FC<{s: number; pos: V3; rot?: V3; esc?: number; boca: number; cor?: string; rim?: string}> = ({s, pos, rot = [0, 0, 0], esc = 1, boca, cor = '#123a66', rim = '#4fc8ff'}) => {
	const m = useMemo(() => ({
		corpo: matRim({base: cor, rim, dentro: '#5a0a24', pot: 2.1, forca: 1.25, onda: 0.32, listra: 2.2, lados: true}),
		nad: matRim({base: '#1b5f8c', rim, dentro: '#1b5f8c', pot: 1.2, forca: 0.5, onda: 0.32, lados: true}),
		dente: matRim({base: '#e8f6ff', rim: '#ffffff', pot: 2, forca: 0.4}),
	}), []); // eslint-disable-line
	const ab = boca * 0.5;
	return (
		<group position={pos} rotation={rot} scale={esc}>
			<mesh geometry={G_PX.corpo} material={m.corpo} />
			<mesh geometry={G_PX.cauda} material={m.nad} /><mesh geometry={G_PX.dorso} material={m.nad} /><mesh geometry={G_PX.ventre} material={m.nad} />
			{[1, -1].map((d) => <mesh key={d} geometry={G_PX.peito} material={m.nad} position={[0.3, -0.5, d * 0.86]} rotation={[d * (0.7 + Math.sin(s * 5) * 0.25), d * -0.5, -0.4]} />)}
			<points geometry={G_PX.luzes}><pointsMaterial color="#8affea" size={0.16 * esc} transparent opacity={0.95} toneMapped={false} /></points>
			{/* as duas metades da boca giram na articulação */}
			<group position={[-0.84, 0, 0]} rotation={[0, 0, -ab * 0.55]}><group position={[0.84, 0, 0]}>
				<mesh geometry={G_PX.cima} material={m.corpo} /><mesh geometry={G_PX.dc} material={m.dente} />
				{[1, -1].map((d) => (
					<group key={d} position={[-1.35, 0.82, d * 0.6]}>
						<mesh><sphereGeometry args={[0.27, 20, 14]} /><meshBasicMaterial color={[1.5, 1.35, 0.5]} toneMapped={false} fog={false} /></mesh>
						<mesh position={[-0.05, 0, d * 0.16]}><sphereGeometry args={[0.15, 16, 12]} /><meshBasicMaterial color="#02040a" fog={false} /></mesh>
					</group>
				))}
			</group></group>
			<group position={[-0.84, 0, 0]} rotation={[0, 0, ab]}><group position={[0.84, 0, 0]}><mesh geometry={G_PX.baixo} material={m.corpo} /><mesh geometry={G_PX.db} material={m.dente} /></group></group>
		</group>
	);
};

// ---------------------------------------------------------------- tartaruga marinha (nariz em +x)
const casco = (() => {
	const g = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position;
	for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setXYZ(i, x * 2.5 + (x < 0 ? -0.35 * x * x : 0), p.getY(i) * 0.95, z * 1.95 * (1 - 0.12 * (x < 0 ? -x : 0))); }
	g.computeVertexNormals();
	return g;
})();
const naCasca = (x: number, z: number): V3 => { const r2 = Math.min(0.985, x * x + z * z); return [x * 2.5 + (x < 0 ? -0.35 * x * x : 0), Math.sqrt(1 - r2) * 0.95 + 0.02, z * 1.95 * (1 - 0.12 * (x < 0 ? -x : 0))]; };
const linhasCasco = (() => {
	const seg: [number, number][][] = [], hx = (cx: number, r: number): [number, number][] => Array.from({length: 7}, (_, i) => [cx + Math.cos(i * Math.PI / 3) * r, Math.sin(i * Math.PI / 3) * r * 1.15]);
	for (const c of [-0.62, -0.2, 0.22, 0.62]) { const h = hx(c, 0.24); seg.push(h); for (const j of [1, 2, 4, 5]) if (j < 3 || j > 3) seg.push([h[j], [h[j][0] * 1.12, Math.sign(h[j][1]) * Math.sqrt(Math.max(0, 0.95 - Math.pow(h[j][0] * 1.12, 2)))]]); }
	return mergeGeometries(seg.flatMap((l) => l.slice(1).map((b, i) => tubo([0, 0.33, 0.66, 1].map((k) => naCasca(lerp(l[i][0], b[0], k), lerp(l[i][1], b[1], k))), 0.026, 8, 5))));
})();
const G_TT = {
	fr: new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); s.moveTo(0.35, 0); s.splineThru([[0.6, 0.9], [0.05, 2.1], [-0.9, 3], [-0.95, 2], [-0.6, 0.9], [-0.35, 0]].map((p) => new THREE.Vector2(...(p as [number, number])))); return s; })(), {depth: 0.09, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2}).rotateX(Math.PI / 2),
	pt: new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); s.moveTo(0.25, 0); s.splineThru([[0.2, 0.7], [-0.5, 1.4], [-0.75, 0.9], [-0.3, 0]].map((p) => new THREE.Vector2(...(p as [number, number])))); return s; })(), {depth: 0.08, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2}).rotateX(Math.PI / 2),
};
export const Tartaruga: React.FC<{s: number; pos: V3; rot?: V3; esc?: number; boca?: number}> = ({s, pos, rot = [0, 0, 0], esc = 1, boca = 0}) => {
	const m = useMemo(() => ({casco: matRim({base: '#1d5a3c', rim: '#6affb0', pot: 2.2, forca: 0.9}), pele: matRim({base: '#2f7a5a', rim: LIMA, pot: 2, forca: 0.8}), barriga: matRim({base: '#8a8a5a', rim: LIMA, pot: 2.4, forca: 0.6})}), []);
	const b = Math.sin(s * 3.2);
	return (
		<group position={pos} rotation={rot} scale={esc}>
			<mesh geometry={casco} material={m.casco} /><mesh geometry={linhasCasco}><meshBasicMaterial color={[0.55, 1.7, 0.7]} toneMapped={false} /></mesh>
			<mesh material={m.barriga} scale={[2.35, 0.4, 1.8]}><sphereGeometry args={[1, 28, 14]} /></mesh>
			<group position={[2.35, 0.12, 0]} rotation={[0, 0, 0.12 + b * 0.04]}>
				<mesh material={m.pele} position={[0.3, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><cylinderGeometry args={[0.36, 0.5, 0.9, 14]} /></mesh>
				<mesh material={m.pele} position={[0.98, 0.1, 0]} scale={[0.66, 0.46, 0.47]}><sphereGeometry args={[1, 24, 16]} /></mesh>
				<group position={[1.05, 0, 0]} rotation={[0, 0, 0.12]}><mesh material={m.pele} position={[0.46, 0.02, 0]} rotation={[0, 0, -Math.PI / 2 - 0.18]} scale={[0.75, 1, 1]}><coneGeometry args={[0.34, 0.62, 14]} /></mesh></group>
				<group position={[0.9, -0.14, 0]} rotation={[0, 0, -0.65 * boca]}><mesh material={m.barriga} position={[0.36, -0.08, 0]} scale={[0.55, 0.13, 0.33]}><sphereGeometry args={[1, 18, 10]} /></mesh></group>
				{[1, -1].map((d) => <group key={d} position={[1.2, 0.24, d * 0.37]}><mesh><sphereGeometry args={[0.13, 14, 10]} /><meshBasicMaterial color="#04100a" /></mesh><mesh position={[0.04, 0.05, d * 0.1]}><sphereGeometry args={[0.04, 8, 6]} /><meshBasicMaterial color="#ffffff" /></mesh></group>)}
			</group>
			{[1, -1].map((d) => (
				<React.Fragment key={d}>
					<group position={[1.4, -0.05, d * 1.25]} scale={[1, 1, d]} rotation={[d * (b * 0.5 - 0.1), 0, 0]}><mesh geometry={G_TT.fr} material={m.pele} /></group>
					<group position={[-1.75, -0.05, d * 0.95]} scale={[1, 1, d]} rotation={[d * (-b * 0.3), 0, 0]}><mesh geometry={G_TT.pt} material={m.pele} /></group>
				</React.Fragment>
			))}
		</group>
	);
};

// ---------------------------------------------------------------- borboleta que volta a ser lagarta (k 0 → 1)
const asaF = (e: number) => nadadeira(([[0, 0], [0.7, 1.5], [2.2, 2.5], [2.9, 1.9], [2.3, 0.6], [1, 0.05], [0, 0]] as [number, number][]).map(([x, y]) => [x * e + 0.1 * (1 - e) * 5, y * e + 0.18 * (1 - e) * 5] as [number, number]));
const asaT = (e: number) => nadadeira(([[0, 0], [1.2, 0], [2.1, -0.7], [1.7, -1.8], [0.8, -1.7], [0, 0]] as [number, number][]).map(([x, y]) => [x * e + 0.1 * (1 - e) * 5, y * e - 0.1 * (1 - e) * 5] as [number, number]));
const contorno = (g: [number, number][]) => { const c = new THREE.CatmullRomCurve3(g.map(([x, y]) => new THREE.Vector3(x, y, 0.02)), false, 'centripetal'); return new THREE.TubeGeometry(c, 60, 0.045, 6); };
const G_BO = {
	f: asaF(1), t: asaT(1), f2: asaF(0.62), t2: asaT(0.58),
	cf: contorno([[0, 0], [0.7, 1.5], [2.2, 2.5], [2.9, 1.9], [2.3, 0.6], [1, 0.05], [0, 0]]), ct: contorno([[0, 0], [1.2, 0], [2.1, -0.7], [1.7, -1.8], [0.8, -1.7], [0, 0]]),
	veia: mergeGeometries([[2.2, 2.2], [2.6, 1.7], [2.0, 0.8]].map(([x, y]) => tubo([[0.1, 0.05, 0.02], [x * 0.5, y * 0.55, 0.02], [x, y, 0.02]], 0.022, 10, 5))),
};
export const BorboletaLagarta: React.FC<{s: number; pos: V3; k: number; esc?: number; op?: number}> = ({s, pos, k, esc = 1, op = 1}) => {
	const m = useMemo(() => ({asa: new THREE.MeshBasicMaterial({color: new THREE.Color(ROSA).multiplyScalar(0.75), side: THREE.DoubleSide}), asa2: new THREE.MeshBasicMaterial({color: new THREE.Color('#ffb03a').multiplyScalar(0.95), side: THREE.DoubleSide}), linha: new THREE.MeshBasicMaterial({color: new THREE.Color('#ffd0f4').multiplyScalar(1.5), toneMapped: false}), corpo: matRim({base: '#5a2a6a', rim: '#ffb0f0', pot: 1.8, forca: 1}), lag: matRim({base: '#4f9a1a', rim: LIMA, pot: 1.8, forca: 1}), pinta: new THREE.MeshBasicMaterial({color: '#ffcf3a'})}), []);
	const asa = 1 - eio(k / 0.72), lag = eio((k - 0.15) / 0.8), bate = Math.sin(s * 9) * 0.55 * asa;
	const mat = lag > 0.4 ? m.lag : m.corpo;
	// a borboleta (de pé) deita enquanto o corpo engorda e vira lagarta
	return (
		<group position={pos} scale={esc * op} rotation={[0.15, lerp(0.25, -0.35, lag), lerp(0.12, -Math.PI / 2, lag)]}>
			{asa > 0.02 && [1, -1].map((d) => (
				<group key={d} scale={[d * asa, asa, asa]} rotation={[0, d * (0.45 + bate), 0]}>
					<mesh geometry={G_BO.f} material={m.asa} /><mesh geometry={G_BO.t} material={m.asa} />
					<mesh geometry={G_BO.f2} material={m.asa2} position={[0.1, 0, 0.015]} /><mesh geometry={G_BO.t2} material={m.asa2} position={[0.1, 0, 0.015]} />
					<mesh geometry={G_BO.cf} material={m.linha} /><mesh geometry={G_BO.ct} material={m.linha} /><mesh geometry={G_BO.veia} material={m.linha} position={[0, 0, 0.03]} />
				</group>
			))}
			{Array.from({length: 9}).map((_, i) => {
				const u = i / 8, r = lerp(0.13 + 0.05 * Math.sin(u * 3), i === 0 ? 0.6 : 0.52 - Math.abs(u - 0.4) * 0.14, lag), y = lerp(0.75 - u * 1.7, 2.6 - u * 5.2, lag);
				const x = -lag * (0.32 * Math.max(0, Math.sin(u * 7 - s * 5)));
				return (
					<group key={i} position={[x, y, 0]}>
						<mesh material={mat} scale={[r, r * 0.95, r]}><sphereGeometry args={[1, 20, 14]} /></mesh>
						{lag > 0.3 && i > 0 && <mesh material={m.pinta} position={[r * 0.45, 0, r * 0.82]} scale={0.1 * lag}><sphereGeometry args={[1, 10, 8]} /></mesh>}
						{lag > 0.3 && i > 0 && [1, -1].map((d) => <mesh key={d} material={mat} position={[r * 1.02, 0, d * 0.22]} scale={[0.2 * lag, 0.09, 0.09]}><sphereGeometry args={[1, 8, 6]} /></mesh>)}
						{i === 0 && [1, -1].map((d) => (
							<React.Fragment key={d}>
								<mesh position={lag > 0.3 ? [-r - 0.2, 0.2, d * 0.24] : [0.12 * d, r + 0.24, 0]} rotation={lag > 0.3 ? [d * 0.3, 0, 1.2] : [0, 0, -d * 0.4]} material={m.linha}><cylinderGeometry args={[0.02, 0.02, 0.6, 5]} /></mesh>
								<mesh position={[lag > 0.3 ? -r * 0.25 : d * 0.07, r * 0.5, lag > 0.3 ? d * r * 0.8 : r * 0.85]} scale={0.06 + 0.07 * lag}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#04060a" /></mesh>
							</React.Fragment>
						))}
					</group>
				);
			})}
			<Brilho pos={[0, 0, -1]} tam={9} cor={lag > 0.5 ? LIMA : ROSA} op={0.22} />
		</group>
	);
};

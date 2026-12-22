// estrela-belem · kit: céu com nebulosa, estrela-guia, planetas em shader, cometa, gente sem rosto e camelos.
import React, {useMemo} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Brilho, L, V3, brilhoTex, rnd} from '../seca-1877/base';

export const OURO = '#ffd36b';
export const VIOLETA = '#a27bff';
export const AZUL = '#6fd0ff';
export const ROSA = '#ff8ad0';
export const VERDE = '#5cf0c0';

export const RUIDO = `
float h31(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float no(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*no(p); p=p*2.03+7.1; a*=.5; } return s; }`;
const VS = 'varying vec3 vP; varying vec3 vN; varying vec3 vW; varying vec2 vU; void main(){ vP=position; vU=uv; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';

type Uni = Record<string, number | string | V3>;
// material de shader com uniforms atualizados a cada quadro (número, cor em texto ou vetor)
export const useShader = (frag: string, uni: Uni, extra: Partial<THREE.ShaderMaterialParameters> = {}, vert = VS) => {
	const mat = useMemo(() => new THREE.ShaderMaterial({vertexShader: vert, fragmentShader: frag, uniforms: Object.fromEntries(Object.entries(uni).map(([k, v]) => [k, {value: typeof v === 'number' ? v : typeof v === 'string' ? new THREE.Color(v) : new THREE.Vector3(...v)}])), ...extra}), []); // eslint-disable-line
	for (const [k, v] of Object.entries(uni)) {
		const u = mat.uniforms[k];
		if (typeof v === 'number') u.value = v;
		else if (typeof v === 'string') u.value.set(v);
		else u.value.set(...v);
	}
	return mat;
};

// ---------------------------------------------------------------- céu
export const Ceu: React.FC<{centro: V3; topo: string; meio: string; base: string; neb?: number; corNeb?: string; s: number}> = ({centro, topo, meio, base, neb = 0.5, corNeb = VIOLETA, s}) => {
	const mat = useShader(
		`${RUIDO} uniform vec3 uA,uB,uC,uN; uniform float uK,uT; varying vec3 vP;
		void main(){ vec3 d=normalize(vP); float y=d.y; vec3 c=mix(uC,uB,smoothstep(-.04,.2,y)); c=mix(c,uA,smoothstep(.16,.75,y));
		float f=fbm(d*3.2+vec3(uT*.01,0,0)); float faixa=exp(-pow((d.x*.75+d.y*.55-.32+(f-.5)*.5)/.24,2.)); float n=pow(fbm(d*6.+f*2.),2.);
		c+=uN*uK*faixa*(n*1.1+.06)+uN.bgr*uK*.35*pow(f,3.)*smoothstep(.0,.3,y); gl_FragColor=vec4(c,1.); }`,
		{uA: topo, uB: meio, uC: base, uN: corNeb, uK: neb, uT: s}, {side: THREE.BackSide, depthWrite: false, fog: false});
	return <mesh position={centro} material={mat} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[620, 48, 32]} /></mesh>;
};

// ---------------------------------------------------------------- estrela-guia (8 raios, o de baixo mais longo)
let texE: THREE.DataTexture | null = null;
const estrelaTex = () => {
	if (texE) return texE;
	const N = 384, d = new Uint8Array(N * N * 4), m = (N - 1) / 2;
	for (let y = 0; y < N; y++)
		for (let x = 0; x < N; x++) {
			const u = (x - m) / m, v = (y - m) / m, r = Math.hypot(u, v), borda = L((1 - r) / 0.25);
			let a = Math.exp(-r * r * 210) * 1.4 + Math.exp(-r * 9) * 0.5;
			for (let k = 0; k < 8; k++) {
				const an = (k * Math.PI) / 4, al = u * Math.cos(an) + v * Math.sin(an), pe = Math.abs(-u * Math.sin(an) + v * Math.cos(an));
				if (al <= 0) continue;
				const comp = k === 6 ? 0.98 : k % 2 ? 0.34 : 0.62;
				a += Math.pow(L(1 - al / comp), 1.5) * Math.exp(-pe / (0.012 * (1.15 - al)));
			}
			d.set([255, 255, 255, Math.round(L(a * borda) * 255)], (y * N + x) * 4);
		}
	texE = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
	texE.magFilter = texE.minFilter = THREE.LinearFilter;
	texE.needsUpdate = true;
	return texE;
};
export const Astro: React.FC<{pos: V3; tam: number; cor?: string; s: number; op?: number; forca?: number}> = ({pos, tam, cor = OURO, s, op = 1, forca = 1.8}) => {
	const p = 1 + 0.05 * Math.sin(s * 5.3) + 0.03 * Math.sin(s * 11);
	const c = new THREE.Color(cor).lerp(new THREE.Color('#ffffff'), 0.35).multiplyScalar(forca);
	return (
		<group position={pos}>
			<Brilho pos={[0, 0, 0]} tam={tam * 1.7} cor={cor} op={0.34 * op} />
			<sprite scale={[tam * p, tam * p, 1]}><spriteMaterial map={estrelaTex()} color={c} transparent opacity={op} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} fog={false} /></sprite>
		</group>
	);
};

// ---------------------------------------------------------------- planetas
const LUZ = 'uniform vec3 uL; uniform float uE; float luz(vec3 n){ return .05+1.05*smoothstep(-.18,.9,dot(n,normalize(uL))); } ';
export const Jupiter: React.FC<{pos: V3; r: number; s: number; luz?: V3; brilho?: number}> = ({pos, r, s, luz = [-0.4, 0.5, 0.9], brilho = 1}) => {
	const mat = useShader(`${RUIDO}${LUZ} uniform float uT; varying vec3 vP; varying vec3 vN; varying vec3 vW;
		void main(){ vec3 p=normalize(vP); float lon=atan(p.z,p.x); float t=fbm(vec3(p.xz*5.,p.y*13.)+vec3(uT*.12,0,0))-.5;
		float y=p.y+t*.075; float b=.5+.5*sin(y*23.); float b2=.5+.5*sin(y*51.+1.);
		vec3 c=mix(vec3(.93,.84,.7),vec3(.66,.36,.2),smoothstep(.35,.8,b)); c=mix(c,vec3(.98,.93,.84),b2*.28); c=mix(c,vec3(.45,.3,.24),smoothstep(.62,.98,abs(p.y))*.7);
		vec2 q=vec2((lon-1.35)/.36,(p.y+.33)/.12); float m=length(q)+t*.35; c=mix(c,vec3(.98,.9,.8),(1.-smoothstep(.95,1.3,m))*.7); c=mix(c,vec3(.86,.25,.12),1.-smoothstep(.7,.95,m));
		vec3 v=normalize(cameraPosition-vW); float ri=pow(1.-max(dot(vN,v),0.),3.); gl_FragColor=vec4((pow(c,vec3(2.1))*luz(vN)*.95+vec3(1.,.5,.2)*ri*.35)*uE,1.); }`, {uL: luz, uE: brilho, uT: s});
	return <mesh position={pos} rotation={[0.05, (s - 14) * 0.16, 0.06]} material={mat}><sphereGeometry args={[r, 72, 54]} /></mesh>;
};
export const Saturno: React.FC<{pos: V3; r: number; s: number; luz?: V3; brilho?: number}> = ({pos, r, s, luz = [-0.4, 0.5, 0.9], brilho = 1}) => {
	const mat = useShader(`${RUIDO}${LUZ} varying vec3 vP; varying vec3 vN; varying vec3 vW;
		void main(){ vec3 p=normalize(vP); float t=fbm(p*4.)-.5; float b=.5+.5*sin((p.y+t*.03)*28.); vec3 c=mix(vec3(.95,.82,.55),vec3(.78,.6,.36),b*.75); c=mix(c,vec3(.6,.55,.42),smoothstep(.75,1.,abs(p.y)));
		vec3 v=normalize(cameraPosition-vW); float ri=pow(1.-max(dot(vN,v),0.),3.); gl_FragColor=vec4((pow(c,vec3(2.1))*luz(vN)*.95+vec3(1.,.6,.25)*ri*.3)*uE,1.); }`, {uL: luz, uE: brilho});
	const anel = useShader(`${RUIDO} uniform float uE; varying vec3 vP; void main(){ float r=length(vP.xy); float k=(r-1.28)/1.0; if(k<0.||k>1.) discard; float b=.55+.45*no(vec3(k*38.,0.,1.)); b*=.7+.3*no(vec3(k*120.,3.,1.));
		float cass=smoothstep(.6,.625,k)*(1.-smoothstep(.68,.705,k)); float a=(.35+.65*smoothstep(0.,.25,k))*(1.-cass*.95)*(1.-smoothstep(.95,1.,k)); gl_FragColor=vec4(pow(mix(vec3(.72,.55,.36),vec3(.98,.84,.6),b),vec3(2.1))*b*.95*uE,a); }`, {uE: brilho}, {side: THREE.DoubleSide, transparent: true, depthWrite: false});
	return (
		<group position={pos} rotation={[0.38, 0, -0.36]} scale={r}>
			<mesh material={mat} rotation={[0, s * 0.2, 0]}><sphereGeometry args={[1, 64, 48]} /></mesh>
			<mesh material={anel} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.26, 2.3, 128, 1]} /></mesh>
		</group>
	);
};
export const Lua: React.FC<{pos: V3; r: number; luz?: V3; brilho?: number; giro?: number}> = ({pos, r, luz = [-0.3, 0.3, 1], brilho = 1, giro = 0}) => {
	const mat = useShader(`${RUIDO}${LUZ} varying vec3 vP; varying vec3 vN;
		float cr(vec3 p,float e){ vec3 i=floor(p*e),f=fract(p*e); float o=0.; for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){ vec3 g=vec3(x,y,z); vec3 c=g+.2+.6*vec3(h31(i+g),h31(i+g+9.),h31(i+g+17.)); float R=.16+.24*h31(i+g+31.); float d=length(c-f)/R; o+=smoothstep(1.25,1.,d)*smoothstep(.72,1.,d)*.5-(1.-smoothstep(.6,.95,d))*.3; } return o; }
		void main(){ vec3 p=normalize(vP); float mar=smoothstep(.44,.62,fbm(p*1.9+3.)); vec3 c=mix(vec3(.9,.91,.96),vec3(.45,.48,.58),mar*.8); c*=1.+cr(p,3.)*.55+cr(p,7.)*.35; c*=.85+.3*fbm(p*14.); gl_FragColor=vec4(pow(max(c,0.),vec3(2.1))*luz(vN)*uE*.85,1.); }`, {uL: luz, uE: brilho});
	return <mesh position={pos} rotation={[0.1, giro, 0]} material={mat}><sphereGeometry args={[r, 56, 42]} /></mesh>;
};

// ---------------------------------------------------------------- cometa ("estrela vassoura")
export const Cometa: React.FC<{s: number; pos: V3; cauda: V3; comp: number; r: number; k?: number; op?: number; leque?: number}> = ({s, pos, cauda, comp, r, k = 1, op = 1, leque = 0.2}) => {
	const pedra = useMemo(() => {
		const g = new THREE.IcosahedronGeometry(1, 5), p = g.attributes.position, v = new THREE.Vector3();
		for (let i = 0; i < p.count; i++) {
			v.fromBufferAttribute(p, i);
			const e = 1 + 0.2 * Math.sin(v.x * 3.1 + 1) * Math.cos(v.y * 2.7) + 0.09 * Math.sin(v.z * 8 + v.x * 6) + 0.05 * Math.sin(v.y * 15 + v.z * 11);
			p.setXYZ(i, v.x * e * 1.3, v.y * e * 0.92, v.z * e);
		}
		g.computeVertexNormals();
		return g;
	}, []);
	const q = useMemo(() => new THREE.Quaternion(), []);
	q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...cauda).normalize());
	const c = comp * k;
	const F = `${RUIDO} uniform vec3 uC; uniform float uT,uO; varying vec3 vP; varying vec3 vN; varying vec3 vW; varying vec2 vU;
		void main(){ float t=vU.y; vec3 v=normalize(cameraPosition-vW); float m=pow(abs(dot(normalize(vN),v)),1.6); float f=fbm(vec3(vU.x*26.,t*2.2-uT*1.1,3.)); float a=pow(1.-t,1.7)*m*(.3+1.1*f)*smoothstep(0.,.03,t); gl_FragColor=vec4(uC*a*uO,1.); }`;
	const ad = {transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false};
	const po = useShader(F, {uC: '#ffe2a8', uT: s, uO: 1.0 * op}, ad), ion = useShader(F, {uC: '#4fb4ff', uT: s * 2, uO: 1.8 * op}, ad);
	const cone = useMemo(() => (l: number) => new THREE.CylinderGeometry(l, 0.035, 1, 48, 24, true).translate(0, 0.5, 0), []);
	const g1 = useMemo(() => cone(leque), [cone, leque]), g2 = useMemo(() => cone(0.05), [cone]);
	const grao = useMemo(() => {
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(700 * 3), 3));
		return g;
	}, []);
	const a = grao.attributes.position as THREE.BufferAttribute;
	for (let i = 0; i < 700; i++) {
		const t = (rnd(i, 1) + s * (0.12 + rnd(i, 2) * 0.16)) % 1, w = t * leque * Math.sqrt(rnd(i, 3)), an = rnd(i, 4) * 6.283;
		a.setXYZ(i, Math.cos(an) * w, t, Math.sin(an) * w);
	}
	a.needsUpdate = true;
	return (
		<group position={pos}>
			<group quaternion={q} scale={[c, c, c]}>
				<mesh geometry={g1} material={po} frustumCulled={false} />
				<mesh geometry={g2} material={ion} rotation={[0, 0, 0.1]} frustumCulled={false} />
				<points geometry={grao} frustumCulled={false}><pointsMaterial map={brilhoTex()} color="#ffe9c0" size={comp * 0.012} transparent opacity={0.75 * op} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></points>
			</group>
			<mesh geometry={pedra} scale={r} rotation={[s * 0.35, s * 0.22, 0.4]}><meshStandardMaterial color="#6f7f96" roughness={0.75} emissive="#2f6fae" emissiveIntensity={0.35} flatShading fog={false} /></mesh>
			<Brilho pos={[0, 0, 0]} tam={r * 13} cor="#9fdcff" op={0.42 * op} />
			<Brilho pos={[0, 0, 0]} tam={r * 5.5} cor="#ffffff" op={0.4 * op} />
		</group>
	);
};

// ---------------------------------------------------------------- anéis de medição (astrolábio de luz em volta da estrela)
export const Medida: React.FC<{pos: V3; r: number; s: number; k: number; cor: string}> = ({pos, r, s, k, cor}) => {
	const riscos = useMemo(() => mergeGeometries(Array.from({length: 72}, (_, i) => new THREE.BoxGeometry(i % 6 ? 0.012 : 0.022, i % 6 ? 0.05 : 0.11, 0.01).translate(0, 1 + (i % 6 ? 0.025 : 0.055), 0).rotateZ((i * Math.PI) / 36))), []);
	if (k <= 0.01) return null;
	const m = <meshBasicMaterial color={new THREE.Color(cor).multiplyScalar(1.7)} transparent opacity={k} toneMapped={false} fog={false} />;
	return (
		<group position={pos} scale={r * (1.5 - 0.5 * k)}>
			<group rotation={[0, 0, s * 0.35]}><mesh geometry={riscos}>{m}</mesh><mesh><torusGeometry args={[1, 0.008, 6, 128]} />{m}</mesh></group>
			<group rotation={[0, 0, -s * 0.6]}><mesh><torusGeometry args={[0.7, 0.014, 6, 90, 4.4 * k]} />{m}</mesh></group>
			<group rotation={[0.9, s * 0.5, 0]}><mesh><torusGeometry args={[1.32, 0.006, 6, 128]} />{m}</mesh></group>
			<group rotation={[1.2, -s * 0.4, 0.5]}><mesh><torusGeometry args={[1.32, 0.006, 6, 128]} />{m}</mesh></group>
		</group>
	);
};

// ---------------------------------------------------------------- gente (sem rosto)
const perfil = (ps: [number, number][]) => new THREE.LatheGeometry(ps.map(([x, y]) => new THREE.Vector2(x, y)), 20);
const GP = {
	manto: perfil([[0.4, 0], [0.36, 0.1], [0.3, 0.5], [0.23, 0.95], [0.27, 1.25], [0.24, 1.38], [0.12, 1.47], [0.06, 1.5]]),
	capa: new THREE.CylinderGeometry(0.29, 0.5, 1.3, 20, 1, true, Math.PI * 0.55, Math.PI * 0.9 + 0.65).translate(0, 0.78, 0),
	cabeca: new THREE.SphereGeometry(0.135, 20, 16),
	manga: new THREE.CylinderGeometry(0.065, 0.12, 0.6, 12).translate(0, -0.3, 0),
	mao: new THREE.SphereGeometry(0.055, 10, 8).translate(0, -0.63, 0),
	veu: perfil([[0.3, -0.42], [0.22, -0.2], [0.17, 0.02], [0.13, 0.12], [0, 0.18]]),
	perna: new THREE.CylinderGeometry(0.09, 0.065, 0.85, 10).translate(0, -0.42, 0),
	tronco: perfil([[0.17, 0], [0.19, 0.2], [0.23, 0.48], [0.2, 0.6], [0.07, 0.66]]),
	cabelo: new THREE.SphereGeometry(0.152, 18, 14, 0, 6.3, 0, 1.75),
};
export type Chapeu = 'turbante' | 'coroa' | 'veu' | 'chines' | 'kepler' | 'cabelo';
export const Pessoa: React.FC<{pos: V3; rot?: number; esc?: number; cor: string; cor2: string; chapeu: Chapeu; dir?: V3; esq?: V3; incl?: number; pele?: string; presente?: string; moderno?: boolean; capa?: boolean}> = ({pos, rot = 0, esc = 1, cor, cor2, chapeu, dir = [0.1, 0, 0.12], esq = [0.1, 0, -0.12], incl = 0, pele = '#8a5a3c', presente, moderno, capa}) => {
	const m = (c: string, e = 0.06) => <meshStandardMaterial color={c} emissive={c} emissiveIntensity={e} roughness={0.8} side={THREE.DoubleSide} />;
	return (
		<group position={pos} rotation={[0, rot, 0]} scale={esc}>
			<group rotation={[incl, 0, 0]}>
				{moderno ? (
					<>
						<mesh geometry={GP.tronco} position={[0, 0.82, 0]}>{m(cor)}</mesh>
						{[-0.1, 0.1].map((x) => <mesh key={x} geometry={GP.perna} position={[x, 0.86, 0]}>{m(cor2)}</mesh>)}
					</>
				) : <mesh geometry={GP.manto}>{m(cor)}</mesh>}
				{capa && <><mesh geometry={GP.capa}>{m(cor, 0.16)}</mesh><mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.49, 0.022, 8, 40]} />{m(OURO, 0.55)}</mesh><mesh position={[0, 1.4, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.27, 0.035, 8, 32]} />{m(cor2, 0.3)}</mesh></>}
				{!moderno && <mesh position={[0, 0.95, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.235, 0.022, 8, 24]} />{m(OURO, 0.5)}</mesh>}
				{([[0.24, dir], [-0.24, esq]] as [number, V3][]).map(([x, r]) => (
					<group key={x} position={[x, 1.36, 0]} rotation={r}><mesh geometry={GP.manga}>{m(cor)}</mesh><mesh geometry={GP.mao}>{m(pele)}</mesh></group>
				))}
				<mesh geometry={GP.cabeca} position={[0, 1.62, 0]} scale={[0.92, 1.08, 1]}>{m(pele)}</mesh>
				{chapeu === 'cabelo' && <mesh geometry={GP.cabelo} position={[0, 1.65, -0.012]} rotation={[-0.35, 0, 0]}>{m('#1d1418')}</mesh>}
				{chapeu === 'veu' && <mesh geometry={GP.veu} position={[0, 1.66, -0.02]}>{m(cor2, 0.15)}</mesh>}
				{chapeu === 'turbante' && <><mesh position={[0, 1.74, 0]} rotation={[1.45, 0, 0]}><torusGeometry args={[0.12, 0.065, 10, 24]} />{m(cor2, 0.2)}</mesh><mesh position={[0, 1.79, 0]} scale={[1, 0.8, 1]}><sphereGeometry args={[0.13, 16, 10]} />{m(cor2, 0.2)}</mesh><mesh position={[0, 1.79, 0.16]}><sphereGeometry args={[0.03, 8, 6]} />{m(OURO, 2)}</mesh></>}
				{chapeu === 'coroa' && <><mesh geometry={GP.cabelo} position={[0, 1.64, -0.01]}>{m('#241812')}</mesh><mesh position={[0, 1.79, 0]}><cylinderGeometry args={[0.155, 0.135, 0.1, 20, 1, true]} />{m(OURO, 0.8)}</mesh>{Array.from({length: 7}).map((_, i) => <mesh key={i} position={[Math.cos(i * 0.9) * 0.15, 1.88, Math.sin(i * 0.9) * 0.15]}><coneGeometry args={[0.035, 0.12, 6]} />{m(OURO, 0.8)}</mesh>)}</>}
				{chapeu === 'chines' && <><mesh geometry={GP.cabelo} position={[0, 1.64, -0.01]}>{m('#14101a')}</mesh><mesh position={[0, 1.82, -0.02]}><boxGeometry args={[0.17, 0.16, 0.2]} />{m('#1a1626')}</mesh><mesh position={[0, 1.92, 0]} rotation={[0.22, 0, 0]}><boxGeometry args={[0.24, 0.025, 0.42]} />{m('#1a1626')}</mesh></>}
				{chapeu === 'kepler' && <><mesh position={[0, 1.49, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.15, 0.055, 10, 28]} />{m('#f2ead8', 0.25)}</mesh><mesh geometry={GP.cabelo} position={[0, 1.64, -0.01]}>{m('#3a2416')}</mesh><mesh position={[0, 1.75, 0]}><cylinderGeometry args={[0.27, 0.27, 0.025, 24]} />{m('#1c1a2c')}</mesh><mesh position={[0, 1.85, 0]}><cylinderGeometry args={[0.13, 0.15, 0.2, 18]} />{m('#1c1a2c')}</mesh></>}
				{presente && <group position={[0, 1.12, 0.52]}><mesh><boxGeometry args={[0.26, 0.17, 0.19]} />{m(presente, 0.7)}</mesh><mesh position={[0, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.095, 0.095, 0.26, 14]} />{m(presente, 0.5)}</mesh></group>}
			</group>
		</group>
	);
};

// ---------------------------------------------------------------- camelo (dromedário) com cavaleiro; anda para +x
const elip = (x: number, y: number, z: number, a: number, b: number, c: number, rz = 0) => new THREE.SphereGeometry(1, 22, 16).scale(a, b, c).rotateZ(rz).translate(x, y, z);
const tubo = (ps: V3[], r: (t: number) => number) => {
	const curva = new THREE.CatmullRomCurve3(ps.map((p) => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(curva, 26, 1, 12), p = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
	for (let i = 0; i < p.count; i++) {
		const t = Math.floor(i / 13) / 26;
		curva.getPointAt(t, c);
		v.fromBufferAttribute(p, i).sub(c).multiplyScalar(r(t)).add(c);
		p.setXYZ(i, v.x, v.y, v.z);
	}
	g.computeVertexNormals();
	return g;
};
let GC: {corpo: THREE.BufferGeometry; pesc: THREE.BufferGeometry; coxa: THREE.BufferGeometry; canela: THREE.BufferGeometry; manta: THREE.BufferGeometry} | null = null;
const geoCamelo = () => (GC ??= {
	corpo: mergeGeometries([elip(0, 1.72, 0, 0.98, 0.46, 0.4), elip(0.62, 1.7, 0, 0.42, 0.46, 0.36), elip(-0.68, 1.75, 0, 0.42, 0.42, 0.36), elip(-0.05, 2.12, 0, 0.46, 0.42, 0.27), tubo([[-1.05, 1.85, 0], [-1.2, 1.6, 0], [-1.2, 1.25, 0]], (t) => 0.045 - t * 0.01), elip(-1.2, 1.18, 0, 0.055, 0.12, 0.055)]),
	pesc: mergeGeometries([tubo([[0, 0, 0], [0.36, -0.24, 0], [0.7, -0.02, 0], [0.84, 0.5, 0], [0.92, 0.86, 0]], (t) => 0.25 - t * 0.13), elip(1.08, 0.93, 0, 0.27, 0.145, 0.125, -0.12), elip(1.34, 0.85, 0, 0.15, 0.105, 0.1, -0.25), elip(1.36, 0.76, 0, 0.1, 0.05, 0.07, -0.1), elip(0.9, 1.08, 0.1, 0.035, 0.09, 0.03, 0.4), elip(0.9, 1.08, -0.1, 0.035, 0.09, 0.03, 0.4)]),
	coxa: mergeGeometries([new THREE.CylinderGeometry(0.17, 0.085, 0.8, 12).translate(0, -0.4, 0), new THREE.SphereGeometry(0.095, 12, 8).translate(0, -0.8, 0)]),
	canela: mergeGeometries([new THREE.CylinderGeometry(0.075, 0.055, 0.72, 10).translate(0, -0.36, 0), elip(0.05, -0.74, 0, 0.13, 0.055, 0.1)]),
	manta: new THREE.CylinderGeometry(1, 1.12, 1, 28, 6, true, 0, Math.PI * 2),
});
export const Camelo: React.FC<{pos: V3; rot: number; fase: number; anda?: number; manta: string; cor?: string; children?: React.ReactNode; inclZ?: number}> = ({pos, rot, fase, anda = 1, manta, cor = '#b58a5e', children, inclZ = 0}) => {
	const g = geoCamelo();
	const m = <meshStandardMaterial color={cor} roughness={0.85} emissive={cor} emissiveIntensity={0.05} />;
	const bal = Math.sin(fase * 2) * 0.045 * anda;
	const pernas: [number, number, number][] = [[0.62, 0.21, 0], [-0.62, 0.21, 0.5], [0.62, -0.21, Math.PI], [-0.62, -0.21, Math.PI + 0.5]]; // passo lateral, como o camelo de verdade
	return (
		<group position={pos} rotation={[0, rot, 0]}>
			<group rotation={[Math.sin(fase) * 0.035 * anda, 0, inclZ]}>
				<group position={[0, bal, 0]}>
					<mesh geometry={g.corpo}>{m}</mesh>
					<group position={[0.78, 1.78, 0]} rotation={[0, 0, Math.sin(fase * 2 + 0.8) * 0.06 * anda]}>
						<mesh geometry={g.pesc}>{m}</mesh>
						<mesh position={[1.2, 0.9, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.135, 0.014, 6, 20]} /><meshStandardMaterial color={manta} emissive={manta} emissiveIntensity={0.8} /></mesh>
						<mesh position={[0.6, -0.08, 0]} rotation={[Math.PI / 2, 0.5, 0]}><torusGeometry args={[0.2, 0.022, 6, 24]} /><meshStandardMaterial color={OURO} emissive={OURO} emissiveIntensity={0.7} /></mesh>
					</group>
					{/* manta e sela */}
					<mesh position={[-0.05, 1.92, 0]} scale={[0.56, 1, 0.45]}><cylinderGeometry args={[0.72, 1.04, 0.78, 30, 1, true]} /><meshStandardMaterial color={manta} emissive={manta} emissiveIntensity={0.22} roughness={0.7} side={THREE.DoubleSide} /></mesh>
					<mesh position={[-0.05, 1.54, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.585, 0.47, 1]}><torusGeometry args={[1, 0.045, 8, 48]} /><meshBasicMaterial color={[1.7, 1.15, 0.4]} toneMapped={false} /></mesh>
					<mesh position={[-0.05, 2.36, 0]} scale={[0.42, 0.13, 0.33]}><sphereGeometry args={[1, 20, 12]} /><meshStandardMaterial color="#5a2f3c" roughness={0.7} /></mesh>
					{[-1, 1].map((d) => <mesh key={d} position={[-0.55, 1.62, d * 0.5]} scale={[0.26, 0.24, 0.13]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color="#7a4a34" roughness={0.9} /></mesh>)}
					<group position={[-0.05, 1.92, 0]} rotation={[0, Math.PI / 2, 0]}>{children}</group>
				</group>
				{pernas.map(([x, z, f], i) => {
					const c = Math.sin(fase + f) * 0.42 * anda, dobra = Math.max(0, Math.cos(fase + f)) * 0.6 * anda;
					return (
						<group key={i} position={[x, 1.55, z]} rotation={[0, 0, c]}>
							<mesh geometry={g.coxa}>{m}</mesh>
							<group position={[0, -0.8, 0]} rotation={[0, 0, -dobra]}><mesh geometry={g.canela}>{m}</mesh></group>
						</group>
					);
				})}
			</group>
		</group>
	);
};

export const Ovelha: React.FC<{pos: V3; rot: number; s: number}> = ({pos, rot, s}) => (
	<group position={pos} rotation={[0, rot, 0]}>
		{Array.from({length: 9}).map((_, i) => <mesh key={i} position={[(rnd(i, 1) - 0.5) * 0.65, 0.55 + (rnd(i, 2) - 0.5) * 0.2, (rnd(i, 3) - 0.5) * 0.3]}><icosahedronGeometry args={[0.24, 1]} /><meshStandardMaterial color="#e8dcc8" roughness={1} emissive="#e8dcc8" emissiveIntensity={0.08} /></mesh>)}
		<mesh position={[0.52, 0.72 + Math.sin(s * 2) * 0.02, 0]} scale={[0.17, 0.12, 0.1]} rotation={[0, 0, -0.4]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color="#3a2c2c" /></mesh>
		{[[0.25, 0.12], [0.25, -0.12], [-0.25, 0.12], [-0.25, -0.12]].map(([x, z], i) => <mesh key={i} position={[x, 0.18, z]}><cylinderGeometry args={[0.04, 0.035, 0.38, 8]} /><meshStandardMaterial color="#3a2c2c" /></mesh>)}
	</group>
);

export {useFrame};

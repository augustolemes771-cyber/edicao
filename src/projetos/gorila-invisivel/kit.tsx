// gorila-invisivel · kit: a fantasia de gorila (pelo em shader com contorno de luz; "fantasma" = só o contorno), pessoas estilizadas
// (jogador, médico, plateia), bola, olho gigante, cérebro, ícones de olho aberto/fechado e feixe de luz.
// Paleta: roxo-noite, ultravioleta, verde-limão e rosa-choque.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RUIDO, useShader} from '../estrela-belem/kit';
import {Brilho, L, V3, eo, lerp, rnd} from '../seca-1877/base';

export const ULTRA = '#8f5bff';
export const LIMA = '#c8ff3a';
export const ROSA = '#ff3d94';
export const LILAS = '#e9e0ff';

const cache = new Map<string, THREE.MeshStandardMaterial>();
export const mat = (cor: string, e = 0.05, r = 0.8, extra: THREE.MeshStandardMaterialParameters = {}) => {
	const k = cor + e + '|' + r + JSON.stringify(extra);
	let m = cache.get(k);
	if (!m) cache.set(k, (m = new THREE.MeshStandardMaterial({color: cor, emissive: cor, emissiveIntensity: e, roughness: r, ...extra})));
	return m;
};
const luzCache = new Map<string, THREE.MeshBasicMaterial>();
export const luzMat = (cor: string, f = 1) => {
	const k = cor + f;
	let m = luzCache.get(k);
	if (!m) luzCache.set(k, (m = new THREE.MeshBasicMaterial({color: new THREE.Color(cor).multiplyScalar(f), toneMapped: false})));
	return m;
};

// ---------------------------------------------------------------- gorila
// bola de pelo: elipsoide com os vértices espetados para fora (o mesmo ponto recebe sempre o mesmo desvio: sem rachaduras)
const pelo = (c: V3, e: V3, det = 9, forca = 0.05) => {
	const g = new THREE.IcosahedronGeometry(1, det), p = g.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = rnd(Math.round(x * 900) + Math.round(y * 900) * 3.1 + Math.round(z * 900) * 7.7, 2), k = 1 + (n - 0.35) * forca * 2;
		p.setXYZ(i, x * e[0] * k + c[0], (y * k - (n > 0.6 ? forca * 0.9 : 0)) * e[1] + c[1], z * e[2] * k + c[2]);
	}
	g.computeVertexNormals();
	return g;
};
const lisa = (c: V3, e: V3) => new THREE.SphereGeometry(1, 28, 20).scale(...e).translate(...c);
const juntar = (l: THREE.BufferGeometry[]) => mergeGeometries(l.map((g) => (g.index ? g.toNonIndexed() : g)));
const GG = {
	tronco: juntar([pelo([0, 0.98, 0], [0.39, 0.4, 0.33], 11), pelo([0, 1.33, -0.01], [0.49, 0.34, 0.35], 12), pelo([-0.42, 1.46, 0], [0.2, 0.19, 0.2], 7), pelo([0.42, 1.46, 0], [0.2, 0.19, 0.2], 7), pelo([0, 1.6, -0.06], [0.27, 0.17, 0.22], 7)]),
	peito: juntar([lisa([0, 1.33, 0.225], [0.33, 0.19, 0.155]), lisa([0, 1.12, 0.225], [0.25, 0.24, 0.145])]),
	perna: juntar([pelo([0, -0.16, 0], [0.18, 0.27, 0.19], 7), pelo([0, -0.46, 0.01], [0.145, 0.23, 0.15], 7)]),
	pe: lisa([0, -0.72, 0.09], [0.12, 0.07, 0.21]),
	braco: pelo([0, -0.2, 0], [0.155, 0.31, 0.165], 8),
	ante: pelo([0, -0.21, 0], [0.15, 0.29, 0.155], 8),
	mao: juntar([lisa([0, -0.48, 0.01], [0.085, 0.105, 0.1]), ...[-0.03, 0.03].map((z) => lisa([0, -0.56, z * 1.6 + 0.02], [0.06, 0.05, 0.035])), lisa([0.05, -0.45, 0.09], [0.035, 0.06, 0.035])]),
	cabeca: juntar([pelo([0, 0.03, -0.02], [0.22, 0.23, 0.22], 9, 0.04), pelo([0, 0.21, -0.05], [0.125, 0.14, 0.16], 7, 0.05), pelo([-0.17, -0.08, 0], [0.08, 0.13, 0.12], 5), pelo([0.17, -0.08, 0], [0.08, 0.13, 0.12], 5)]),
	rosto: juntar([lisa([0, 0.0, 0.115], [0.16, 0.14, 0.11]), lisa([-0.215, 0.02, 0.02], [0.035, 0.055, 0.04]), lisa([0.215, 0.02, 0.02], [0.035, 0.055, 0.04]), lisa([0, 0.075, 0.185], [0.155, 0.032, 0.055])]),
	focinho: juntar([lisa([0, -0.105, 0.17], [0.13, 0.092, 0.115]), lisa([0, -0.035, 0.235], [0.068, 0.036, 0.045])]),
	escuro: juntar([lisa([-0.03, -0.035, 0.274], [0.017, 0.013, 0.012]), lisa([0.03, -0.035, 0.274], [0.017, 0.013, 0.012]), lisa([0, -0.128, 0.279], [0.075, 0.008, 0.012])]),
	olho: juntar([lisa([-0.062, 0.022, 0.212], [0.032, 0.026, 0.018]), lisa([0.062, 0.022, 0.212], [0.032, 0.026, 0.018])]),
	pupila: juntar([lisa([-0.06, 0.022, 0.229], [0.015, 0.018, 0.008]), lisa([0.06, 0.022, 0.229], [0.015, 0.018, 0.008])]),
};
const F_PELO = `uniform vec3 uB,uR; uniform float uF,uG,uL; varying vec3 vP; varying vec3 vN; varying vec3 vW;
void main(){ vec3 n=normalize(vN), v=normalize(cameraPosition-vW); float d=abs(dot(n,v)), ri=pow(clamp(1.-d,0.,1.),2.4);
 float l=.2+.8*max(dot(n,normalize(vec3(-.35,.75,.65))),0.); float topo=.45+.55*smoothstep(-.4,.7,n.y);
 vec3 c=uB*l*uL+uR*ri*uF*topo; c=mix(c,uR*(.12+ri*1.5),uG); gl_FragColor=vec4(c,mix(1.,clamp(.1+ri*1.25,0.,1.),uG)); }`;
const matProf = new THREE.MeshBasicMaterial({colorWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4});
const Malha: React.FC<{g: THREE.BufferGeometry; m: THREE.Material}> = ({g, m}) => <>{m.transparent && <mesh geometry={g} material={matProf} renderOrder={5} />}<mesh geometry={g} material={m} renderOrder={m.transparent ? 6 : 0} /></>;
export type Braco = {o: V3; c: number};
export const lerpB = (a: Braco, b: Braco, k: number): Braco => ({o: [0, 1, 2].map((i) => lerp(a.o[i], b.o[i], k)) as V3, c: lerp(a.c, b.c, k)});
export const Gorila: React.FC<{pos: V3; rot?: number; esc?: number | V3; s: number; anda?: number; fase?: number; bate?: number; acena?: number; rim?: string; forca?: number; luz?: number; fantasma?: number; cabeca?: V3; op?: number; cor?: string}> = ({pos, rot = 0, esc = 1, s, anda = 0, fase = 0, bate = 0, acena = 0, rim = ULTRA, forca = 1.2, luz = 1, fantasma = 0, cabeca = [0, 0, 0], cor}) => {
	const u = {uR: rim, uF: forca, uG: fantasma, uL: luz};
	const M = useShader(F_PELO, {...u, uB: cor ?? '#3b3150'}), P = useShader(F_PELO, {...u, uB: cor ?? '#8a7c9c', uF: forca * 0.3}), C = useShader(F_PELO, {...u, uB: cor ?? '#b0a0ba', uF: forca * 0.25});
	[M, P, C].forEach((m) => { m.transparent = fantasma > 0.01; m.depthWrite = true; });
	const p = Math.sin(fase) * 0.62 * anda, r = Math.sin(s * 2) * 0.02, b = Math.sin(s * 19) * bate;
	const braco = (d: number) => {
		const solto: Braco = {o: [-d * p * 0.9 + 0.05, 0, 0.2], c: -0.35 - 0.15 * anda}, soco: Braco = {o: [-0.72 - d * b * 0.32, 0, 0.12], c: -1.95 - d * b * 0.3}, oi: Braco = {o: [-0.2, 0, 2.25 + Math.sin(s * 9) * 0.2], c: -0.5};
		let q = lerpB(solto, soco, bate);
		if (d > 0 && acena > 0) q = lerpB(q, oi, acena);
		// no soco o antebraço vira para dentro, na direção do peito
		return (
			<group position={[d * 0.5, 1.5, 0]} rotation={[q.o[0], d * -0.55 * bate, d * q.o[2]]}>
				<Malha g={GG.braco} m={M} />
				<group position={[0, -0.42, 0]} rotation={[q.c, 0, d * -0.5 * bate]}><Malha g={GG.ante} m={M} /><Malha g={GG.mao} m={P} /></group>
			</group>
		);
	};
	return (
		<group position={[pos[0], pos[1] + Math.abs(Math.cos(fase)) * 0.05 * anda, pos[2]]} rotation={[0, rot, 0]} scale={esc}>
			{[-1, 1].map((d) => <group key={d} position={[d * 0.19, 0.79, 0]} rotation={[d * p, 0, d * 0.06]}><Malha g={GG.perna} m={M} /><Malha g={GG.pe} m={P} /></group>)}
			<group rotation={[0.05 - 0.09 * bate, 0, r + Math.sin(fase) * 0.05 * anda + b * 0.03]}>
				<Malha g={GG.tronco} m={M} /><Malha g={GG.peito} m={P} />
				{braco(-1)}{braco(1)}
				<group position={[0, 1.83, 0.09]} rotation={[cabeca[0] - 0.1 * bate, cabeca[1], cabeca[2] + r]} scale={1.18}>
					<Malha g={GG.cabeca} m={M} /><Malha g={GG.rosto} m={P} /><Malha g={GG.focinho} m={C} />
					{fantasma < 0.5 && !cor && <><mesh geometry={GG.escuro} material={luzMat('#120a1c')} /><mesh geometry={GG.olho} material={luzMat('#fff2e0', 0.5)} /><mesh geometry={GG.pupila} material={luzMat('#0a0612')} /></>}
				</group>
			</group>
		</group>
	);
};

// ---------------------------------------------------------------- pessoas
const perfil = (ps: [number, number][], n = 24) => new THREE.LatheGeometry(ps.map(([x, y]) => new THREE.Vector2(x, y)), n);
const G = {
	camisa: perfil([[0, 0.78], [0.25, 0.78], [0.245, 0.95], [0.255, 1.15], [0.27, 1.32], [0.21, 1.43], [0.09, 1.49], [0, 1.5]]).scale(1, 1, 0.74),
	jaleco: perfil([[0, 0.42], [0.33, 0.42], [0.315, 0.55], [0.275, 0.85], [0.262, 1.05], [0.275, 1.3], [0.215, 1.43], [0.1, 1.5], [0, 1.51]]).scale(1, 1, 0.78),
	short: juntar([perfil([[0, 0.62], [0.25, 0.62], [0.262, 0.86], [0, 0.88]]).scale(1, 1, 0.76)]),
	coxa: new THREE.CylinderGeometry(0.125, 0.12, 0.3, 14).translate(0, -0.13, 0),
	perna: new THREE.CylinderGeometry(0.085, 0.06, 0.62, 12).translate(0, -0.36, 0),
	tenis: juntar([lisa([0, -0.69, 0.05], [0.085, 0.065, 0.16])]),
	sola: new THREE.CylinderGeometry(0.09, 0.095, 0.035, 18).scale(0.95, 1, 1.7).translate(0, -0.735, 0.05),
	manga: new THREE.CapsuleGeometry(0.092, 0.14, 6, 14).translate(0, -0.09, 0),
	mangaL: new THREE.CapsuleGeometry(0.085, 0.26, 6, 14).translate(0, -0.15, 0),
	braco: new THREE.CapsuleGeometry(0.06, 0.26, 6, 12).translate(0, -0.17, 0),
	ante: new THREE.CapsuleGeometry(0.053, 0.24, 6, 12).translate(0, -0.14, 0),
	anteL: new THREE.CapsuleGeometry(0.073, 0.2, 6, 12).translate(0, -0.12, 0),
	mao: juntar([lisa([0, -0.35, 0], [0.05, 0.08, 0.06]), lisa([0, -0.33, 0.055], [0.022, 0.045, 0.022])]),
	cabeca: lisa([0, 0, 0], [0.185, 0.22, 0.2]),
	cabelo: new THREE.SphereGeometry(0.212, 28, 18, 0, Math.PI * 2, 0, 1.75).scale(0.97, 1.08, 1.04).rotateX(-0.42),
	coque: juntar([lisa([0, 0.08, -0.22], [0.11, 0.12, 0.1]), lisa([-0.15, -0.06, -0.06], [0.06, 0.16, 0.12]), lisa([0.15, -0.06, -0.06], [0.06, 0.16, 0.12])]),
	pescoco: new THREE.CylinderGeometry(0.075, 0.09, 0.16, 14),
	esfera: new THREE.SphereGeometry(1, 16, 12),
	lente: new THREE.TorusGeometry(0.052, 0.009, 8, 22),
	gola: juntar([new THREE.BoxGeometry(0.07, 0.34, 0.02).rotateZ(0.32).translate(-0.085, 1.29, 0.205), new THREE.BoxGeometry(0.07, 0.34, 0.02).rotateZ(-0.32).translate(0.085, 1.29, 0.205)]),
	numero: juntar([new THREE.BoxGeometry(0.2, 0.04, 0.02), new THREE.BoxGeometry(0.045, 0.27, 0.02).rotateZ(-0.38).translate(0.035, -0.125, 0)]),
};
const PELES = ['#e0a884', '#a8704c', '#c88a64', '#7a4c34', '#d89a78', '#8e5c40'];
const CAB = ['#2a1a2c', '#1a1020', '#7a4030', '#120c18', '#c08a50', '#3a2230'];
export const SOLTO: Braco = {o: [0.06, 0, 0.14], c: -0.25};
export const SEGURA: Braco = {o: [-1.0, 0, -0.18], c: -0.65};
export const Pessoa: React.FC<{pos: V3; rot?: number; esc?: number; s: number; i?: number; camisa?: string; brilho?: number; short?: string; jaleco?: boolean; liso?: boolean; oculos?: boolean; dir?: Braco; esq?: Braco; anda?: number; fase?: number; cabeca?: V3; incl?: number; escuro?: number}> = ({pos, rot = 0, esc = 1, s, i = 0, camisa = '#f4f0ff', brilho = 0.12, short = '#3a2a66', jaleco, liso, oculos, dir = SOLTO, esq = SOLTO, anda = 0, fase = 0, cabeca = [0, 0, 0], incl = 0}) => {
	const pele = mat(PELES[i % 6], 0.1, 0.65), cab = mat(CAB[(i * 5 + 1) % 6], 0.08, 0.7), cam = mat(camisa, brilho, 0.75), sh = mat(short, 0.08), preto = luzMat('#140a1e'), p = Math.sin(fase) * 0.5 * anda, bal = Math.sin(s * 2.1 + i * 1.9);
	const braco = (d: number, b: Braco) => (
		<group position={[d * 0.29, 1.36, 0]} rotation={[b.o[0], b.o[1], d * b.o[2]]}>
			<mesh geometry={jaleco ? G.mangaL : G.manga} material={cam} />{!jaleco && <mesh geometry={G.braco} material={pele} />}
			<group position={[0, -0.34, 0]} rotation={[b.c, 0, 0]}><mesh geometry={jaleco ? G.anteL : G.ante} material={jaleco ? cam : pele} /><mesh geometry={G.mao} material={pele} /></group>
		</group>
	);
	return (
		<group position={[pos[0], pos[1] + Math.abs(Math.cos(fase)) * 0.05 * anda, pos[2]]} rotation={[0, rot, 0]} scale={esc}>
			{[-1, 1].map((d) => <group key={d} position={[d * 0.125, 0.75, 0]} rotation={[d * p, 0, d * 0.05]}><mesh geometry={G.coxa} material={sh} /><mesh geometry={G.perna} material={jaleco ? sh : pele} /><mesh geometry={G.tenis} material={jaleco ? mat('#241834') : cam} /><mesh geometry={G.sola} material={jaleco ? mat('#120a1c') : mat('#f0eaff', 0.2)} /></group>)}
			<group rotation={[incl, 0, bal * 0.015]}>
				{jaleco ? <><mesh geometry={G.jaleco} material={cam} /><mesh geometry={G.gola} material={mat('#5a3fb0', 0.25)} /><mesh position={[0.13, 1.12, 0.215]} material={mat(ROSA, 0.5)}><boxGeometry args={[0.08, 0.05, 0.015]} /></mesh></> : <><mesh geometry={G.short} material={sh} /><mesh geometry={G.camisa} material={cam} />{liso ? <mesh geometry={G.gola} material={mat('#f0eaff', 0.2)} /> : <mesh geometry={G.numero} position={[0, 1.26, 0.2]} material={sh} />}</>}
				{braco(-1, dir)}{braco(1, esq)}
				<mesh geometry={G.pescoco} position={[0, 1.52, 0]} material={pele} />
				<group position={[0, 1.74, 0.01]} rotation={[cabeca[0] + bal * 0.02, cabeca[1], cabeca[2]]}>
					<mesh geometry={G.cabeca} material={pele} /><mesh geometry={G.cabelo} material={cab} />{i % 3 === 1 && <mesh geometry={G.coque} material={cab} />}
					{[-1, 1].map((d) => <React.Fragment key={d}><mesh geometry={G.esfera} position={[d * 0.066, 0, 0.19]} scale={[0.02, 0.029, 0.014]} material={preto} /><mesh geometry={G.esfera} position={[d * 0.068, 0.058, 0.19]} rotation={[0, 0, -d * 0.12]} scale={[0.034, 0.008, 0.012]} material={cab} /><mesh geometry={G.esfera} position={[d * 0.185, -0.01, 0]} scale={[0.024, 0.042, 0.032]} material={pele} />{oculos && <mesh geometry={G.lente} position={[d * 0.066, 0, 0.205]} material={mat('#1a1026', 0.05, 0.3)} />}</React.Fragment>)}
					<mesh geometry={G.esfera} position={[0, -0.04, 0.205]} scale={[0.022, 0.028, 0.026]} material={pele} /><mesh geometry={G.esfera} position={[0, -0.108, 0.178]} scale={[0.042, 0.009, 0.014]} material={mat('#6a2434', 0.05)} />
				</group>
			</group>
		</group>
	);
};

// ---------------------------------------------------------------- bola de basquete
const geoRiscos = juntar([0, 1].map((i) => new THREE.TorusGeometry(1.0, 0.026, 6, 48).rotateY(i * Math.PI / 2)).concat([new THREE.TorusGeometry(1.0, 0.026, 6, 48).rotateX(Math.PI / 2)], [-1, 1].map((d) => new THREE.TorusGeometry(0.8, 0.026, 6, 40).rotateY(Math.PI / 2).translate(d * 0.6, 0, 0))));
export const Bola: React.FC<{pos: V3; r?: number; giro?: number; halo?: number}> = ({pos, r = 0.17, giro = 0, halo = 0.5}) => <group position={pos} scale={r}><group rotation={[giro, giro * 0.6, 0.3]}><mesh material={mat('#ff7a2e', 0.4, 0.6)}><sphereGeometry args={[1, 28, 20]} /></mesh><mesh geometry={geoRiscos} material={luzMat('#2a0f18')} /></group>{halo > 0 && <Brilho pos={[0, 0, -0.6]} tam={5} cor="#ff8a3a" op={halo} />}</group>;

// ---------------------------------------------------------------- ícone: olho aberto (viu) ou fechado (não viu)
const arco = (sg: number, n = 18) => Array.from({length: n + 1}, (_, i) => { const x = -1 + (2 * i) / n; return new THREE.Vector3(x, sg * 0.56 * (1 - x * x), 0); });
const geoAberto = juntar([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arco(1)), 40, 0.09, 8), new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arco(-1)), 40, 0.09, 8), lisa([0, 0, 0], [0.3, 0.3, 0.12])]);
const geoFechado = juntar([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arco(-1)), 40, 0.1, 8), ...[-0.72, -0.3, 0.3, 0.72].map((x) => new THREE.CapsuleGeometry(0.075, 0.24, 4, 8).rotateZ(x * 0.75).translate(x * 1.12, -0.56 * (1 - x * x) - 0.24, 0))]);
export const Icone: React.FC<{pos: V3; aberto: boolean; tam: number; op?: number}> = ({pos, aberto, tam}) => tam <= 0.005 ? null : <mesh geometry={aberto ? geoAberto : geoFechado} position={pos} scale={tam} material={luzMat(aberto ? LIMA : ROSA, aberto ? 1.25 : 1.3)} />;

// ---------------------------------------------------------------- olho gigante, cérebro, feixe
export const Olho: React.FC<{pos: V3; r: number; rot?: V3; s: number; pupila?: number}> = ({pos, r, rot = [0, 0, 0], s, pupila = 0.2}) => {
	const m = useShader(`${RUIDO} uniform float uT,uP; varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vec3 p=normalize(vP); float a=acos(clamp(p.z,-1.,1.)), t=atan(p.y,p.x); float fi=.5+.5*sin(t*46.+fbm(vec3(cos(t)*3.,sin(t)*3.,a*7.))*9.); float R=.52;
		vec3 br=vec3(.44,.38,.58)*(.5+.5*smoothstep(-.5,.8,normalize(vN).y)); float v=smoothstep(.04,.0,abs(fbm(p*5.)-.5))*smoothstep(.55,1.2,a); br=mix(br,vec3(.95,.2,.45),v*.55);
		float q=(a-uP)/(R-uP); vec3 ir=mix(vec3(.75,1.2,.12),vec3(.42,.16,1.25),smoothstep(.08,.6,q+fi*.18)); ir*=.4+.6*fi; ir*=1.-.75*smoothstep(.78,1.,q);
		vec3 c=mix(ir,br,smoothstep(R-.015,R+.02,a)); c=mix(vec3(.015,.005,.03),c,smoothstep(uP-.012,uP+.012,a)); vec3 h=normalize(vec3(-.32,.36,.87)); c+=vec3(1.1)*smoothstep(.989,.994,dot(p,h)); c+=vec3(.5)*smoothstep(.994,.997,dot(p,normalize(vec3(.25,-.2,.95))));
		vec3 vv=normalize(cameraPosition-vW); c+=vec3(.56,.3,1.)*pow(clamp(1.-dot(normalize(vN),vv),0.,1.),3.)*1.1; gl_FragColor=vec4(c,1.); }`, {uT: s, uP: pupila});
	return <group position={pos} rotation={rot} scale={r}><mesh material={m}><sphereGeometry args={[1, 72, 54]} /></mesh></group>;
};
const geoCerebro = (() => {
	const g = new THREE.IcosahedronGeometry(1, 72), p = g.attributes.position, h = new Float32Array(p.count);
	for (let i = 0; i < p.count; i++) {
		const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ax = Math.abs(x) * 1.2;
		const w = 1.9 * Math.sin(y * 6.1 + z * 3.3) + 1.7 * Math.sin(z * 7.4 - ax * 5.2 + 1) + 1.2 * Math.sin(ax * 9.3 + y * 8.1), f = Math.pow(Math.abs(Math.sin(z * 4.2 + y * 3.6 + ax * 2.4 + w * 1.15)), 0.5);
		const sulco = Math.exp(-Math.pow(x / 0.055, 2)) * (y > -0.35 ? 1 : 0), k = 0.88 + 0.12 * f - 0.17 * sulco;
		h[i] = f * (1 - sulco);
		p.setXYZ(i, x * k * 0.92, (y < -0.25 ? -0.25 + (y + 0.25) * 0.55 : y) * k * 0.93, z * k * 1.24);
	}
	g.setAttribute('aH', new THREE.BufferAttribute(h, 1));
	g.computeVertexNormals();
	return g;
})();
export const Cerebro: React.FC<{pos: V3; esc: number; rot: V3; s: number; pulso: number}> = ({pos, esc, rot, s, pulso}) => {
	const m = useShader(`uniform float uT,uK; varying vec3 vP; varying vec3 vN; varying vec3 vW; varying float vH; void main(){ vec3 n=normalize(vN),v=normalize(cameraPosition-vW); float ri=pow(clamp(1.-dot(n,v),0.,1.),2.5), l=.25+.75*max(dot(n,normalize(vec3(-.4,.7,.6))),0.); vec3 c=mix(vec3(.07,.015,.2),vec3(.46,.2,.62),smoothstep(.35,.95,vH))*l; float on=.5+.5*sin(vP.z*4.-uT*5.); c+=vec3(1.1,.15,.55)*(1.-smoothstep(.12,.42,vH))*(.3+.5*on); c+=vec3(.7,1.,.15)*uK*(1.-smoothstep(.05,.45,vH))*.5; c+=vec3(.56,.36,1.)*ri*1.2; gl_FragColor=vec4(c,1.); }`, {uT: s, uK: pulso}, {},
		'attribute float aH; varying float vH; varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vH=aH; vP=position; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }');
	return <group position={pos} rotation={rot} scale={esc * (1 + 0.02 * Math.sin(s * 6))}><mesh geometry={geoCerebro} material={m} /><mesh position={[0, -0.52, -0.72]} scale={[0.5, 0.3, 0.38]} material={mat('#7a3ab0', 0.3)}><sphereGeometry args={[1, 24, 18]} /></mesh><mesh position={[0, -0.78, -0.32]} rotation={[0.35, 0, 0]} material={mat('#6a32a0', 0.3)}><cylinderGeometry args={[0.15, 0.11, 0.7, 16]} /></mesh></group>;
};
const geoCone = new THREE.ConeGeometry(1, 1, 48, 1, true).translate(0, -0.5, 0);
const BAIXO = new THREE.Vector3(0, -1, 0);
export const Feixe: React.FC<{a: V3; b: V3; r: number; cor: string; op?: number}> = ({a, b, r, cor, op = 0.3}) => {
	const m = useShader('uniform vec3 uC; uniform float uO; varying vec2 vU; varying vec3 vN; varying vec3 vW; void main(){ vec3 v=normalize(cameraPosition-vW); float e=pow(clamp(abs(dot(normalize(vN+vec3(1e-5)),v)),.0001,1.),1.6); gl_FragColor=vec4(uC,uO*e*(.12+.88*pow(clamp(vU.y,.0001,1.),1.3))); }', {uC: cor, uO: op}, {transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide});
	const {q, h} = useMemo(() => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), h = d.length(); return {q: new THREE.Quaternion().setFromUnitVectors(BAIXO, d.normalize()), h}; }, [a[0], a[1], a[2], b[0], b[1], b[2]]); // eslint-disable-line
	return op <= 0.003 ? null : <mesh geometry={geoCone} material={m} position={a} quaternion={q} scale={[r, h, r]} />;
};
export {L, eo};

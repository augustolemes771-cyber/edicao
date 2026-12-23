// petrov-1983 · kit: oficial de plantão, míssil estilizado (cheio e fantasma), mapa polar de radar, consoles, monitor, sirene,
// relógio, antena, satélite, planeta com nuvens e Sol. Paleta: azul-cobalto, vermelho de alerta e o dourado do Sol.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {tela} from '../cooper-1971/base';
import {RUIDO, useShader} from '../estrela-belem/kit';
import {Braco, SOLTO, lerpB, luzMat, mat} from '../gorila-invisivel/kit';
import {Brilho, L, V3, eo, lerp, rnd} from '../seca-1877/base';
import dados from '../seca-1877/terra.json';

export {SOLTO, lerpB, luzMat, mat};
export type {Braco};
export const COBALTO = '#3f7dff';
export const ALERTA = '#ff2a1c';
export const SOL = '#ffd23c';
export const GELO = '#eaf2ff';
export const FUNDO = '#081634';
const O3 = new THREE.Object3D();
const CIMA = new THREE.Vector3(0, 1, 0);
export const juntar = (l: THREE.BufferGeometry[]) => mergeGeometries(l.map((g) => (g.index ? g.toNonIndexed() : g)));
const perfil = (ps: [number, number][], n = 28) => new THREE.LatheGeometry(ps.map(([x, y]) => new THREE.Vector2(x, y)), n);
const elip = (c: V3, e: V3) => new THREE.SphereGeometry(1, 24, 18).scale(...e).translate(...c);
const cx = (w: number, h: number, d: number, p: V3 = [0, 0, 0]) => new THREE.BoxGeometry(w, h, d).translate(...p);
const giroPara = (d: V3) => new THREE.Quaternion().setFromUnitVectors(CIMA, new THREE.Vector3(...d).normalize());
export const Caixa: React.FC<{p: V3; t: V3; m: THREE.Material; r?: V3}> = ({p, t, m, r}) => <mesh position={p} rotation={r} material={m}><boxGeometry args={t} /></mesh>;

// ---------------------------------------------------------------- oficial (desenhado, sem retrato)
const G = {
	tunica: perfil([[0, 0.62], [0.3, 0.62], [0.285, 0.8], [0.255, 1.0], [0.285, 1.22], [0.285, 1.34], [0.21, 1.45], [0.09, 1.5], [0, 1.5]]).scale(1, 1, 0.74),
	cinto: new THREE.TorusGeometry(0.258, 0.028, 8, 34).rotateX(Math.PI / 2).scale(1, 1.4, 0.76),
	lapela: juntar([cx(0.075, 0.3, 0.02).rotateZ(0.34).translate(-0.085, 1.33, 0.2), cx(0.075, 0.3, 0.02).rotateZ(-0.34).translate(0.085, 1.33, 0.2)]),
	camisa: new THREE.ConeGeometry(0.12, 0.3, 3).rotateX(Math.PI).scale(1, 1, 0.25).translate(0, 1.36, 0.185),
	gravata: juntar([cx(0.045, 0.24, 0.02, [0, 1.33, 0.225]), cx(0.055, 0.045, 0.03, [0, 1.45, 0.205])]),
	botoes: juntar([1.13, 1.02, 0.9].flatMap((y) => [-0.055, 0.055].map((x) => elip([x, y, 0.198], [0.017, 0.017, 0.012])))),
	dragona: cx(0.17, 0.022, 0.1),
	pescoco: new THREE.CylinderGeometry(0.075, 0.09, 0.16, 16).translate(0, 1.53, 0),
	manga: new THREE.CapsuleGeometry(0.083, 0.25, 6, 14).translate(0, -0.15, 0),
	ante: new THREE.CapsuleGeometry(0.071, 0.2, 6, 14).translate(0, -0.12, 0),
	punho: new THREE.CylinderGeometry(0.08, 0.083, 0.06, 16).translate(0, -0.24, 0),
	mao: juntar([elip([0, -0.34, 0], [0.05, 0.08, 0.065]), elip([0, -0.41, 0.012], [0.045, 0.055, 0.045]), elip([0, -0.32, 0.06], [0.022, 0.05, 0.024])]),
	perna: new THREE.CylinderGeometry(0.105, 0.08, 0.6, 14).translate(0, -0.3, 0),
	sapato: elip([0, -0.63, 0.06], [0.085, 0.065, 0.17]),
	cabeca: juntar([elip([0, 0, 0], [0.185, 0.215, 0.195]), elip([0, -0.085, 0.015], [0.152, 0.135, 0.17]), elip([-0.187, -0.01, 0], [0.025, 0.05, 0.035]), elip([0.187, -0.01, 0], [0.025, 0.05, 0.035])]),
	nariz: elip([0, -0.03, 0.205], [0.029, 0.045, 0.036]),
	cabelo: new THREE.SphereGeometry(0.203, 28, 16, 0, Math.PI * 2, 0, 1.7).scale(1, 1.03, 1.02).rotateX(-0.42),
	olho: elip([0, 0, 0], [0.04, 0.035, 0.018]),
	iris: elip([0, 0, 0.014], [0.017, 0.02, 0.008]),
	sobr: new THREE.CapsuleGeometry(0.0115, 0.058, 4, 8).rotateZ(Math.PI / 2),
	boca: elip([0, 0, 0], [1, 1, 1]),
	aba: new THREE.CylinderGeometry(0.205, 0.225, 0.02, 28, 1, false, -Math.PI / 2, Math.PI).scale(0.95, 1, 0.95),
	fita: new THREE.CylinderGeometry(0.212, 0.206, 0.085, 32),
	copa: perfil([[0.21, 0], [0.272, 0.075], [0.276, 0.098], [0.245, 0.122], [0, 0.14]], 34).scale(1, 1, 0.98),
};
const PELES = ['#dba684', '#c98f6c', '#e2b494', '#bd8462'];
const CAB = ['#5a3d28', '#2b2020', '#8a6238', '#3c2a22'];
export const APOIO: Braco = {o: [-0.5, 0, 0.14], c: -0.52};
export const Oficial: React.FC<{pos: V3; rot?: number; esc?: number; s: number; i?: number; dir?: Braco; esq?: Braco; cabeca?: V3; olhar?: [number, number]; aflito?: number; boca?: number; quepe?: boolean; incl?: number; tel?: number; senta?: boolean; cor?: string}> = ({pos, rot = 0, esc = 1, s, i = 0, dir = SOLTO, esq = SOLTO, cabeca = [0, 0, 0], olhar = [0, 0], aflito = 0, boca = 0, quepe = true, incl = 0, tel = 0, senta, cor = '#7d7f58'}) => {
	const pele = mat(PELES[i % 4], 0.1, 0.65), tu = mat(cor, 0.08, 0.85), esc2 = mat('#54583a', 0.06), cab = mat(CAB[i % 4], 0.06, 0.7), azul = mat('#2f7bea', 0.3, 0.6), ouro = mat('#f0c050', 0.35, 0.35), preto = luzMat('#0a0d18');
	const resp = Math.sin(s * 1.9 + i * 1.7), pisca = Math.abs(((s * 0.37 + i * 0.31) % 1) - 0.5) < 0.018 ? 0.12 : 1;
	// tel: braço direito dobra ao lado do rosto e o fone encosta na orelha
	const braco = (d: number, b: Braco, t = 0) => (
		<group position={[d * 0.29, 1.37, 0]} rotation={[b.o[0] * (1 - t), b.o[1] * (1 - t), d * lerp(b.o[2], 1.5, t)]}>
			<mesh geometry={G.manga} material={tu} />
			<group position={[0, -0.33, 0]} rotation={[b.c * (1 - t), 0, d * 2.16 * t]}><mesh geometry={G.ante} material={tu} /><mesh geometry={G.punho} material={azul} /><mesh geometry={G.mao} material={pele} /></group>
		</group>
	);
	return (
		<group position={pos} rotation={[0, rot, 0]} scale={esc}>
			{[-1, 1].map((d) => <group key={d} position={[d * 0.12, 0.7, 0]} rotation={[senta ? -1.45 : 0, 0, 0]}><mesh geometry={G.perna} material={esc2} />{!senta && <mesh geometry={G.sapato} material={mat('#141420', 0.03, 0.35)} />}</group>)}
			<group rotation={[incl, 0, resp * 0.008]}>
				<mesh geometry={G.tunica} material={tu} /><mesh geometry={G.cinto} position={[0, 0.99, 0]} material={mat('#4a2e1c', 0.06, 0.4)} /><mesh geometry={G.camisa} material={mat('#c9c79a', 0.12)} /><mesh geometry={G.lapela} material={esc2} /><mesh geometry={G.gravata} material={mat('#1d2130', 0.04)} /><mesh geometry={G.botoes} material={ouro} />
				{[-1, 1].map((d) => <mesh key={d} geometry={G.dragona} position={[d * 0.235, 1.462, 0]} rotation={[0, 0, -d * 0.36]} material={azul} />)}
				<mesh geometry={G.pescoco} material={pele} />{braco(-1, dir, tel)}{braco(1, esq)}
				<group position={[0, 1.76, 0.02]} rotation={[cabeca[0], cabeca[1], cabeca[2] + resp * 0.012]} scale={1.18}>
					<mesh geometry={G.cabeca} material={pele} /><mesh geometry={G.nariz} material={mat('#d08a6a', 0.12)} /><mesh geometry={G.cabelo} material={cab} />
					{[-1, 1].map((d) => (
						<group key={d} position={[d * 0.07, 0.022, 0.176]} rotation={[0, d * 0.25, 0]}>
							<mesh geometry={G.olho} scale={[1, pisca * (1 + aflito * 0.22), 1]} material={mat('#dfe6f4', 0.12, 0.5)} />{pisca > 0.5 && <mesh geometry={G.iris} position={[olhar[0] * 0.016, olhar[1] * 0.014, 0]} material={preto} />}
							<mesh geometry={G.sobr} position={[0, 0.062 + aflito * 0.014, 0.012]} rotation={[0, 0, -d * (0.05 + aflito * 0.38)]} material={cab} />
						</group>
					))}
					<mesh geometry={G.boca} position={[0, -0.112, 0.172]} scale={[0.044 - boca * 0.014, 0.007 + boca * 0.026, 0.014]} material={mat('#6a2620', 0.05)} />
					{aflito > 0.4 && [[-0.15, 0.09], [0.155, 0.04]].map(([x, y], k) => { const u = (s * 0.42 + k * 0.5) % 1; return <mesh key={k} geometry={G.boca} position={[x, y - u * 0.13, 0.125]} scale={0.012 * Math.sin(u * Math.PI) + 0.0001} material={mat('#9cc4ee', 0.15, 0.2)} />; })}
					{tel > 0.6 && <Fone pos={[-0.262, -0.03, 0.05]} rot={[0, 0.25, Math.PI / 2]} esc={0.72} />}
					{quepe && <group position={[0, 0.125, -0.005]} rotation={[-0.12, 0, 0]}><mesh geometry={G.fita} material={azul} /><mesh geometry={G.copa} position={[0, 0.035, 0]} material={tu} /><mesh geometry={G.aba} position={[0, -0.032, 0.045]} rotation={[0.34, 0, 0]} material={mat('#0d1018', 0.03, 0.2)} /><mesh geometry={G.boca} position={[0, 0.012, 0.214]} scale={[0.032, 0.032, 0.012]} material={ouro} /></group>}
				</group>
			</group>
		</group>
	);
};

// ---------------------------------------------------------------- míssil (aponta para +y, 2 de comprimento)
const GM = {
	corpo: perfil([[0, -0.95], [0.13, -0.95], [0.17, -0.85], [0.17, 0.35], [0.155, 0.5]], 26),
	ponta: perfil([[0.155, 0.5], [0.135, 0.68], [0.085, 0.88], [0.03, 1.0], [0, 1.02]], 26),
	faixas: juntar([new THREE.CylinderGeometry(0.175, 0.175, 0.07, 26).translate(0, 0.32, 0), new THREE.CylinderGeometry(0.175, 0.175, 0.05, 26).translate(0, -0.35, 0)]),
	aletas: juntar([0, 1, 2, 3].map((i) => new THREE.ExtrudeGeometry(new THREE.Shape([[0.15, -0.35], [0.4, -0.78], [0.4, -1.02], [0.15, -0.9]].map(([x, y]) => new THREE.Vector2(x, y))), {depth: 0.03, bevelEnabled: false}).translate(0, 0, -0.015).rotateY((i * Math.PI) / 2 + 0.4))),
	bocal: new THREE.CylinderGeometry(0.09, 0.14, 0.14, 20).translate(0, -1.0, 0),
	rastro: new THREE.CylinderGeometry(0.13, 0.03, 1, 18, 1, true).translate(0, -0.5, 0),
	todo: null as unknown as THREE.BufferGeometry,
};
GM.todo = juntar([GM.corpo, GM.ponta, GM.aletas]);
export const Missil: React.FC<{pos: V3; dir?: V3; esc?: number; s: number; i?: number; fogo?: number; rastro?: number; cor?: string; halo?: number}> = ({pos, dir = [0, 1, 0], esc = 1, s, i = 0, fogo = 1, rastro = 2.4, cor = ALERTA, halo = 1}) => {
	const f = 0.85 + 0.15 * Math.sin(s * 37 + i * 5) + 0.08 * Math.sin(s * 61 + i), R = useShader('uniform vec3 uC; uniform float uF; varying vec2 vU; void main(){ float a=pow(vU.y,2.2); gl_FragColor=vec4(mix(uC,vec3(1.,.85,.6),a*a)*a*uF,1.); }', {uC: cor, uF: 1.5 * fogo * f}, {transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false});
	return (
		<group position={pos} quaternion={giroPara(dir)} scale={esc}>
			<mesh geometry={GM.corpo} material={mat('#c9d3e6', 0.14, 0.4)} /><mesh geometry={GM.ponta} material={mat(ALERTA, 0.55, 0.4)} /><mesh geometry={GM.faixas} material={mat(ALERTA, 0.5, 0.4)} /><mesh geometry={GM.aletas} material={mat('#5c6c92', 0.12, 0.5)} /><mesh geometry={GM.bocal} material={mat('#28304a', 0.05, 0.3)} />
			{fogo > 0.01 && <><mesh geometry={GM.rastro} position={[0, -1.02, 0]} scale={[1, rastro * f, 1]} material={R} /><Brilho pos={[0, -1.15, 0]} tam={1.5 * halo * fogo * f} cor="#ff7a3a" op={0.85} /></>}
		</group>
	);
};
// centenas de mísseis fantasmas em pé
export const Fantasmas: React.FC<{l: V3[]; k: (i: number) => number; esc?: number; cor?: string}> = ({l, k, esc = 1, cor = COBALTO}) => {
	const m = useShader('uniform vec3 uC; varying vec3 vN; varying vec3 vW; varying vec3 vQ; void main(){ float r=pow(1.-abs(dot(normalize(vN),normalize(cameraPosition-vW))),1.7); float d=distance(cameraPosition,vW); gl_FragColor=vec4(uC*(.05+r*1.05)*exp(-d*.022),1.); }', {uC: cor}, {transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false}, 'varying vec3 vN; varying vec3 vW; varying vec3 vQ; void main(){ vQ=position; vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal); vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }');
	const im = useMemo(() => { const x = new THREE.InstancedMesh(GM.todo, m, l.length); x.frustumCulled = false; return x; }, [m, l.length]);
	l.forEach((p, i) => { const q = k(i); O3.position.set(p[0], p[1] + esc - (1 - q) * 1.2, p[2]); O3.rotation.set(0, i, 0); O3.scale.set(esc, Math.max(0.0001, esc * q), esc); O3.updateMatrix(); im.setMatrixAt(i, O3.matrix); });
	im.instanceMatrix.needsUpdate = true;
	return <primitive object={im} />;
};

// ---------------------------------------------------------------- continentes (Natural Earth, domínio público) -> textura
let campo: THREE.DataTexture | null = null;
export const campoTex = () => {
	if (campo) return campo;
	const W = 720, H = 360, v = new Float32Array(W * H), sig = 1.15;
	const soma = (l: number[][], k: number) => {
		for (const [lo, la] of l) {
			const px = (lo + 180) * 2, py = (la + 90) * 2, est = Math.min(30, 1 / Math.max(0.03, Math.cos((la * Math.PI) / 180))), rx = Math.ceil(6 * est);
			for (let y = Math.max(0, Math.floor(py - 6)); y <= Math.min(H - 1, py + 6); y++)
				for (let x = Math.floor(px - rx); x <= px + rx; x++) v[y * W + (((x % W) + W) % W)] += k * Math.exp(-(((x - px) / est / 2) ** 2 + ((y - py) / 2) ** 2) / (2 * sig * sig));
		}
	};
	soma(dados.terra, 1);
	soma(dados.mar, -1);
	const d = new Uint8Array(W * H * 4);
	for (let i = 0; i < W * H; i++) d.set([Math.round(L(0.5 + v[i] * 0.16) * 255), 0, 0, 255], i * 4);
	campo = new THREE.DataTexture(d, W, H, THREE.RGBAFormat);
	campo.magFilter = campo.minFilter = THREE.LinearFilter;
	campo.wrapS = THREE.RepeatWrapping;
	campo.needsUpdate = true;
	return campo;
};

// ---------------------------------------------------------------- mapa polar: EUA no alto, Moscou embaixo (raio 1)
const polar = (lon: number, lat: number): [number, number] => { const a = ((lon - 37) * Math.PI) / 180, r = (90 - lat) / 68; return [Math.sin(a) * r, -Math.cos(a) * r]; };
const BASES = [[-104, 47], [-111, 47.5], [-97, 48.5], [-101, 42], [-94, 39]].map(([a, b]) => polar(a, b));
const ALVOS = [[37, 55], [44, 52], [30, 58], [52, 56], [38, 49]].map(([a, b]) => polar(a, b));
export const MOSCOU = polar(37, 55.7);
const arco = (i: number, volta = false) => {
	const a = volta ? ALVOS[i] : BASES[i], b = volta ? BASES[(i + 2) % 5] : ALVOS[i], lado = volta ? 0.42 : (i - 2) * 0.07 - 0.06;
	return new THREE.QuadraticBezierCurve3(new THREE.Vector3(a[0], a[1], 0.02), new THREE.Vector3((a[0] + b[0]) / 2 + lado, (a[1] + b[1]) / 2, 0.62 + (i % 3) * 0.1), new THREE.Vector3(b[0], b[1], 0.02));
};
const ARCOS = [0, 1, 2, 3, 4].map((i) => arco(i)), VOLTAS = [0, 1, 2, 3, 4].map((i) => arco(i, true));
const N_ARCO = 60;
const gArcos = ARCOS.map((c) => new THREE.TubeGeometry(c, N_ARCO, 0.0085, 6)), gVoltas = VOLTAS.map((c) => new THREE.TubeGeometry(c, N_ARCO, 0.0085, 6));
const Traco: React.FC<{g: THREE.BufferGeometry; k: number; m: THREE.Material}> = ({g, k, m}) => {
	const q = useMemo(() => g.clone(), [g]);
	q.setDrawRange(0, Math.floor(N_ARCO * L(k)) * 36);
	return k > 0.02 ? <mesh geometry={q} material={m} frustumCulled={false} /> : null;
};
export const Mapa: React.FC<{pos: V3; r: number; s: number; alerta?: number; k?: number[]; volta?: number; missil?: number; sol?: number; rot?: V3}> = ({pos, r, s, alerta = 0, k = [], volta = 0, missil = 0.12, sol = 0, rot}) => {
	const tex = useMemo(() => campoTex(), []);
	const m = useMemo(() => new THREE.ShaderMaterial({
		uniforms: {tC: {value: tex}, uT: {value: 0}, uA: {value: 0}, uS: {value: 0}, uM: {value: new THREE.Vector2(...MOSCOU)}},
		vertexShader: 'varying vec2 vU; void main(){ vU=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
		fragmentShader: `uniform sampler2D tC; uniform float uT,uA,uS; uniform vec2 uM; varying vec2 vU;
		void main(){ float r=length(vU); if(r>1.) discard; float an=atan(vU.x,-vU.y), lat=90.-r*68., lon=an+.6458; float c=texture2D(tC,vec2(lon/6.28318+.5,lat/180.+.5)).r;
		vec3 az=mix(vec3(.16,.42,1.),vec3(1.,.13,.05),uA); float t=smoothstep(.49,.52,c), co=exp(-pow((c-.505)/.022,2.));
		vec3 col=vec3(.012,.035,.11)+az*(t*.1+co*.8); vec2 px=fract(vU*46.)-.5; col+=az*t*.2*smoothstep(.3,.15,length(px));
		float an2=r*4.; float w=fwidth(an2); col+=az*.32*(1.-min(abs(fract(an2-.5)-.5)/w,1.)); float ra=an/.5236; col+=az*.22*(1.-min(abs(fract(ra-.5)-.5)/max(fwidth(ra),.0001),1.))*step(.08,r)*step(fwidth(ra),.5);
		float v=fract((an/6.28318)+uT*.33); col+=az*pow(v,16.)*.6; float dm=length(vU-uM); float o=fract(uT*.9); col+=mix(vec3(.6,.8,1.),vec3(1.,.5,.3),uA)*(smoothstep(.02,.012,dm)*2.+(1.-o)*smoothstep(.012,.0,abs(dm-o*.2)));
		col*=.88+.12*sin(vU.y*420.); col+=vec3(1.,.78,.2)*uS*smoothstep(.7,1.,r); gl_FragColor=vec4(col,1.); }`,
	}), [tex]);
	m.uniforms.uT.value = s; m.uniforms.uA.value = alerta; m.uniforms.uS.value = sol;
	return (
		<group position={pos} scale={r} rotation={rot}>
			<mesh material={m}><circleGeometry args={[1, 96]} /></mesh>
			<mesh position={[0, 0, 0.01]} material={mat('#26355e', 0.12, 0.4)}><torusGeometry args={[1.03, 0.045, 14, 96]} /></mesh>
			<mesh position={[0, 0, 0.05]} material={luzMat(sol > 0.4 ? SOL : alerta > 0.5 ? ALERTA : COBALTO, 1.7)}><torusGeometry args={[1.0, 0.01, 8, 96]} /></mesh>
			{k.map((q, i) => q > 0 && (
				<React.Fragment key={i}>
					<Traco g={gArcos[i]} k={q} m={luzMat(ALERTA, 2)} />
					<mesh position={[BASES[i][0], BASES[i][1], 0.03]} material={luzMat('#ff8a50', 2)}><sphereGeometry args={[0.022, 12, 10]} /></mesh>
					{q < 0.995 && (() => { const u = L(q), p = ARCOS[i].getPoint(u), d = ARCOS[i].getTangent(u); return <Missil pos={[p.x, p.y, p.z]} dir={[d.x, d.y, d.z]} esc={missil} s={s} i={i} rastro={1.6} />; })()}
				</React.Fragment>
			))}
			{volta > 0 && VOLTAS.map((c, i) => { const u = L(volta * 1.2 - i * 0.05), p = c.getPoint(u), d = c.getTangent(u); return u > 0 && <React.Fragment key={i}><Traco g={gVoltas[i]} k={u} m={luzMat('#ffa24a', 1.8)} />{u < 0.99 && <Missil pos={[p.x, p.y, p.z]} dir={[d.x, d.y, d.z]} esc={missil * 0.85} s={s} i={i} rastro={1.4} />}</React.Fragment>; })}
		</group>
	);
};

// ---------------------------------------------------------------- sala: console, monitor, armário de computador, sirene, relógio, telefone
const LUZ: [string, number][] = [['#4f8bff', 1.5], [ALERTA, 1.5], ['#cfe0ff', 1.2], [SOL, 1.1]];
const luzinhas = (n: number, pos: (i: number) => V3, t: number, sd: number) => {
	const l = LUZ.map(([c, f]) => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(t, t * 0.62, 0.02), luzMat(c, f), n); m.frustumCulled = false; return m; });
	return {l, atualiza: (s: number, alerta: number) => {
		for (let i = 0; i < n; i++) {
			const p = pos(i), aceso = rnd(i, Math.floor(s * (2 + rnd(i, sd) * 3)) + sd) > 0.32, qual = alerta > rnd(i, sd + 3) ? 1 : rnd(i, sd + 1) > 0.86 ? 3 : rnd(i, sd + 1) > 0.55 ? 2 : 0;
			l.forEach((m, j) => { O3.position.set(...p); O3.rotation.set(0, 0, 0); O3.scale.setScalar(j === qual ? (aceso ? 1 : 0.35) : 0.0001); O3.updateMatrix(); m.setMatrixAt(i, O3.matrix); });
		}
		l.forEach((m) => (m.instanceMatrix.needsUpdate = true));
	}};
};
export const Luzes: React.FC<{cols: number; lins: number; w: number; h: number; s: number; alerta?: number; t?: number; sd?: number}> = ({cols, lins, w, h, s, alerta = 0, t = 0.06, sd = 1}) => {
	const q = useMemo(() => luzinhas(cols * lins, (i) => [((i % cols) / Math.max(1, cols - 1) - 0.5) * w, (Math.floor(i / cols) / Math.max(1, lins - 1) - 0.5) * h, 0], t, sd), [cols, lins, w, h, t, sd]);
	q.atualiza(s, alerta);
	return <>{q.l.map((m, i) => <primitive key={i} object={m} />)}</>;
};
const aco = () => mat('#32466f', 0.09, 0.5), acoC = () => mat('#526a9c', 0.1, 0.45), escuro = () => mat('#141d38', 0.08, 0.4);
// mesa de controle: painel inclinado virado para quem olha (+z)
export const Console: React.FC<{pos: V3; w?: number; s: number; alerta?: number; rot?: number; sd?: number; esc?: number}> = ({pos, w = 3, s, alerta = 0, rot = 0, sd = 1, esc = 1}) => (
	<group position={pos} rotation={[0, rot, 0]} scale={esc}>
		<Caixa p={[0, 0.36, 0]} t={[w, 0.72, 0.62]} m={aco()} /><Caixa p={[0, 0.06, 0.02]} t={[w + 0.06, 0.12, 0.66]} m={escuro()} />
		<Caixa p={[0, 0.9, -0.16]} t={[w + 0.08, 0.05, 0.5]} m={acoC()} />
		<group position={[0, 0.8, 0.2]} rotation={[-0.75, 0, 0]}>
			<Caixa p={[0, 0, 0]} t={[w, 0.42, 0.1]} m={escuro()} />
			{[-1, 1].map((d) => <group key={d} position={[d * w * 0.31, 0, 0.055]}><Luzes cols={Math.round(w * 3.4)} lins={4} w={w * 0.3} h={0.27} s={s} alerta={alerta} sd={sd + d} t={0.055} /></group>)}
			{[-0.24, 0, 0.24].map((x, i) => <group key={x} position={[x * Math.min(1, w / 3), 0, 0.06]}><mesh rotation={[Math.PI / 2, 0, 0]} material={mat('#7f95c4', 0.12, 0.3)}><cylinderGeometry args={[0.085, 0.09, 0.04, 22]} /></mesh><mesh position={[0, 0, 0.03]} rotation={[0, 0, Math.sin(s * (1.4 + i) + i * 2) * 0.9]} material={luzMat(alerta > 0.5 ? ALERTA : GELO, 1.3)}><boxGeometry args={[0.012, 0.13, 0.01]} /></mesh></group>)}
		</group>
		{[-1, 0, 1].map((d) => <Caixa key={d} p={[d * w * 0.32, 0.38, 0.315]} t={[w * 0.27, 0.42, 0.02]} m={acoC()} />)}
		{[-1, 0, 1].map((d) => <Caixa key={d} p={[d * w * 0.32, 0.5, 0.33]} t={[w * 0.12, 0.025, 0.02]} m={luzMat(alerta > 0.5 ? ALERTA : COBALTO, 1.1)} />)}
	</group>
);
export const Armario: React.FC<{pos: V3; s: number; alerta?: number; sd?: number; rot?: number; h?: number}> = ({pos, s, alerta = 0, sd = 1, rot = 0, h = 3}) => (
	<group position={pos} rotation={[0, rot, 0]}>
		<Caixa p={[0, h / 2, 0]} t={[1.3, h, 0.7]} m={aco()} /><Caixa p={[0, h * 0.72, 0.36]} t={[1.1, h * 0.42, 0.03]} m={escuro()} />
		{[-0.27, 0.27].map((x, i) => <group key={x} position={[x, h * 0.78, 0.39]} rotation={[0, 0, s * (2.6 + i) + i]}><mesh rotation={[Math.PI / 2, 0, 0]} material={mat('#8fa6d6', 0.16, 0.35)}><cylinderGeometry args={[0.22, 0.22, 0.03, 30]} /></mesh>{[0, 1, 2].map((k) => <mesh key={k} position={[Math.cos(k * 2.094) * 0.12, Math.sin(k * 2.094) * 0.12, 0.018]} material={escuro()}><boxGeometry args={[0.075, 0.075, 0.01]} /></mesh>)}</group>)}
		<group position={[0, h * 0.57, 0.39]}><Luzes cols={9} lins={2} w={0.85} h={0.12} s={s} alerta={alerta} sd={sd} /></group>
		<group position={[0, h * 0.3, 0.37]}><Luzes cols={9} lins={7} w={0.9} h={h * 0.3} s={s} alerta={alerta} sd={sd + 7} t={0.055} /></group>
	</group>
);
export const Monitor: React.FC<{pos: V3; rot?: number; esc?: number; s: number; id: string; texto: string[]; cor: string; liga?: number; children?: React.ReactNode}> = ({pos, rot = 0, esc = 1, s, id, texto, cor, liga = 1, children}) => {
	const tex = tela(`petrov-${id}`, 1024, 768, (c) => {
		c.fillStyle = '#000'; c.fillRect(0, 0, 1024, 768); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
		texto.forEach((t, i) => { let f = 230; c.font = `900 ${f}px "Arial Black", Arial`; while (c.measureText(t).width > 860) { f -= 6; c.font = `900 ${f}px "Arial Black", Arial`; } c.fillText(t, 512, 384 + (i - (texto.length - 1) / 2) * 260); });
		c.strokeStyle = '#fff'; c.lineWidth = 12; c.strokeRect(46, 46, 932, 676);
	});
	const m = useMemo(() => new THREE.ShaderMaterial({uniforms: {tC: {value: tex}, uT: {value: 0}, uL: {value: 1}, uC: {value: new THREE.Color(cor)}}, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D tC; uniform float uT,uL; uniform vec3 uC; varying vec2 vU; void main(){ vec2 u=vU; u.x+=.004*sin(u.y*60.+uT*30.)*step(.97,sin(uT*7.+u.y*3.)); float t=texture2D(tC,u).r*uL; float l=.8+.2*sin(u.y*520.); float v=smoothstep(.0,.05,min(min(u.x,1.-u.x),min(u.y,1.-u.y))); gl_FragColor=vec4((uC*(.1+.08*sin(u.y*6.-uT*4.))+uC*t*1.9+vec3(.5)*t*.35)*l*v,1.); }'}), [tex]); // eslint-disable-line
	m.uniforms.uT.value = s; m.uniforms.uL.value = liga; m.uniforms.uC.value.set(cor);
	return (
		<group position={pos} rotation={[0, rot, 0]} scale={esc}>
			<Caixa p={[0, 0, -0.45]} t={[2.5, 1.95, 0.9]} m={mat('#5b6f9e', 0.1, 0.5)} /><Caixa p={[0, 0, -1.05]} t={[1.7, 1.4, 0.5]} m={aco()} /><Caixa p={[0, 0.02, 0.01]} t={[2.24, 1.7, 0.06]} m={escuro()} />
			<mesh position={[0, 0.02, 0.05]} material={m}><planeGeometry args={[2.1, 1.56]} /></mesh>
			<Caixa p={[0, -1.08, -0.4]} t={[1.5, 0.22, 0.8]} m={escuro()} />{children}
		</group>
	);
};
export const Sirene: React.FC<{pos: V3; esc?: number; s: number; k: number}> = ({pos, esc = 1, s, k}) => {
	const a = s * 7.4, feixe = useShader('uniform float uK; varying vec2 vU; void main(){ gl_FragColor=vec4(vec3(1.,.13,.07)*pow(vU.y,2.6)*.42*uK,1.); }', {uK: k}, {transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false});
	return (
		<group position={pos} scale={esc}>
			<mesh position={[0, -0.12, 0]} material={mat('#5b6f9e', 0.12, 0.4)}><cylinderGeometry args={[0.52, 0.6, 0.26, 36]} /></mesh>
			<mesh position={[0, 0.4, 0]} material={mat('#ff3a26', Math.round((0.25 + 0.8 * k) * 10) / 10, 0.2, {transparent: true, opacity: 0.5})}><capsuleGeometry args={[0.4, 0.34, 10, 32]} /></mesh>
			<group rotation={[0, a, 0]}><mesh position={[0, 0.4, 0]} material={luzMat('#ff6a4a', Math.round((0.4 + 2.2 * k) * 10) / 10)}><sphereGeometry args={[0.17, 20, 16]} /></mesh>{k > 0.02 && [0, Math.PI].map((r) => <group key={r} rotation={[0, r, 0]}><mesh position={[2.6, 0.4, 0]} rotation={[0, 0, Math.PI / 2]} material={feixe}><cylinderGeometry args={[0.14, 1.15, 5, 28, 1, true]} /></mesh></group>)}</group>
			{[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} position={[Math.cos(i * 1.047) * 0.47, 0.36, Math.sin(i * 1.047) * 0.47]} material={mat('#8398c6', 0.12, 0.35)}><cylinderGeometry args={[0.02, 0.02, 0.8, 8]} /></mesh>)}
			{[0.2, 0.62].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat('#8398c6', 0.12, 0.35)}><torusGeometry args={[0.47, 0.02, 8, 36]} /></mesh>)}
			{k > 0.02 && <Brilho pos={[0, 0.4, 0.4]} tam={(2.6 + Math.sin(a * 2) * 0.6) * k} cor={ALERTA} op={0.75} />}
		</group>
	);
};
export const Relogio: React.FC<{pos: V3; r?: number; min: number; cor?: string; rot?: number}> = ({pos, r = 1, min, cor = COBALTO, rot = 0}) => (
	<group position={pos} scale={r} rotation={[0, rot, 0]}>
		<mesh rotation={[Math.PI / 2, 0, 0]} material={mat('#93a8d6', 0.1, 0.8)}><cylinderGeometry args={[1, 1, 0.08, 64]} /></mesh>
		<mesh position={[0, 0, 0.04]} material={mat('#26355e', 0.15, 0.4)}><torusGeometry args={[1.02, 0.08, 14, 64]} /></mesh><mesh position={[0, 0, 0.1]} material={luzMat(cor, 1.6)}><torusGeometry args={[0.95, 0.012, 8, 64]} /></mesh>
		{Array.from({length: 12}).map((_, i) => <mesh key={i} position={[Math.sin(i * 0.5236) * 0.8, Math.cos(i * 0.5236) * 0.8, 0.05]} rotation={[0, 0, -i * 0.5236]} material={mat('#101830', 0.02)}><boxGeometry args={[i % 3 ? 0.035 : 0.07, i % 3 ? 0.1 : 0.18, 0.02]} /></mesh>)}
		<group rotation={[0, 0, (-min / 720) * Math.PI * 2]}><Caixa p={[0, 0.22, 0.07]} t={[0.08, 0.52, 0.02]} m={mat('#101830', 0.02)} /></group>
		<group rotation={[0, 0, (-min / 60) * Math.PI * 2]}><Caixa p={[0, 0.34, 0.09]} t={[0.05, 0.78, 0.02]} m={mat(ALERTA, 0.6)} /></group>
		<mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]} material={mat('#101830', 0.02)}><cylinderGeometry args={[0.06, 0.06, 0.05, 18]} /></mesh>
	</group>
);
const geoFone = juntar([new THREE.CapsuleGeometry(0.055, 0.36, 6, 12).rotateZ(Math.PI / 2).translate(0, 0.05, 0), new THREE.CylinderGeometry(0.085, 0.1, 0.1, 18).translate(-0.21, -0.02, 0), new THREE.CylinderGeometry(0.085, 0.1, 0.1, 18).translate(0.21, -0.02, 0)]);
export const Fone: React.FC<{pos?: V3; rot?: V3; esc?: number}> = ({pos = [0, 0, 0], rot = [0, 0, 0], esc = 1}) => <mesh geometry={geoFone} position={pos} rotation={rot} scale={esc} material={mat('#e02a1c', 0.4, 0.3)} />;
export const Telefone: React.FC<{pos: V3; esc?: number; fone?: boolean; rot?: number}> = ({pos, esc = 1, fone = true, rot = 0}) => (
	<group position={pos} scale={esc} rotation={[0, rot, 0]}><mesh position={[0, 0.1, 0]} material={mat('#c8241a', 0.35, 0.3)}><cylinderGeometry args={[0.2, 0.3, 0.2, 4, 1]} /></mesh><mesh position={[0, 0.17, 0.12]} rotation={[0.9, 0, 0]} material={mat('#f2f5ff', 0.3)}><cylinderGeometry args={[0.1, 0.1, 0.03, 24]} /></mesh>{fone && <Fone pos={[0, 0.27, 0]} />}</group>
);

// ---------------------------------------------------------------- antena de radar e satélite
const gPrato = perfil([[0, 0], [0.4, 0.04], [0.8, 0.16], [1.2, 0.36], [1.5, 0.58], [1.53, 0.57], [1.2, 0.31], [0.8, 0.11], [0.4, -0.01], [0, -0.05]], 48).rotateX(Math.PI / 2);
export const Antena: React.FC<{pos: V3; esc?: number; az: number; el?: number; cor?: string; feixe?: number}> = ({pos, esc = 1, az, el = 0.5, cor = COBALTO, feixe = 0}) => {
	const F = useShader('uniform vec3 uC; uniform float uK; varying vec2 vU; void main(){ gl_FragColor=vec4(uC*pow(1.-vU.y,1.6)*.5*uK,1.); }', {uC: cor, uK: feixe}, {transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false});
	return (
		<group position={pos} scale={esc}>
			<mesh position={[0, 0.55, 0]} material={aco()}><cylinderGeometry args={[0.24, 0.5, 1.1, 8]} /></mesh><mesh position={[0, 1.15, 0]} material={acoC()}><cylinderGeometry args={[0.32, 0.32, 0.22, 20]} /></mesh>
			<group position={[0, 1.75, 0]} rotation={[0, az, 0]}><Caixa p={[-0.22, -0.3, -0.12]} t={[0.08, 0.7, 0.16]} m={acoC()} /><Caixa p={[0.22, -0.3, -0.12]} t={[0.08, 0.7, 0.16]} m={acoC()} />
				<group rotation={[-el, 0, 0]}><mesh geometry={gPrato} material={mat('#aebfe4', 0.1, 0.5, {side: THREE.DoubleSide})} /><mesh position={[0, 0, 0.58]} material={luzMat(cor, 1.5)}><torusGeometry args={[1.52, 0.018, 8, 64]} /></mesh>
					{[0, 2.094, 4.189].map((a) => <mesh key={a} position={[Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.62]} quaternion={giroPara([-Math.cos(a) * 0.84, -Math.sin(a) * 0.84, 0.75])} material={mat('#dbe6ff', 0.3, 0.4)}><cylinderGeometry args={[0.02, 0.02, 1.2, 6]} /></mesh>)}
					{Array.from({length: 12}).map((_, i) => <group key={i} rotation={[0, 0, i * 0.5236]}><mesh position={[0.79, 0, 0.235]} rotation={[0, -0.39, 0]} material={mat('#5f78b4', 0.08, 0.6)}><boxGeometry args={[1.5, 0.022, 0.03]} /></mesh></group>)}{[[0.8, 0.17], [1.2, 0.37]].map(([q, z]) => <mesh key={q} position={[0, 0, z]} material={mat('#5f78b4', 0.08, 0.6)}><torusGeometry args={[q, 0.014, 6, 48]} /></mesh>)}
					<mesh position={[0, 0, 1.08]} material={luzMat(cor, 2)}><sphereGeometry args={[0.09, 16, 12]} /></mesh>
					{feixe > 0.01 && <mesh position={[0, 0, 13]} rotation={[-Math.PI / 2, 0, 0]} material={F}><cylinderGeometry args={[2.6, 0.5, 24, 36, 1, true]} /></mesh>}
				</group>
			</group>
		</group>
	);
};
const gPainel = cx(1.9, 0.72, 0.04);
// a lente aponta para "alvo"
export const Satelite: React.FC<{pos: V3; alvo: V3; esc?: number; s: number; olho?: string; k?: number}> = ({pos, alvo, esc = 1, s, olho = COBALTO, k = 1}) => {
	const q = useMemo(() => { const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...alvo), new THREE.Vector3(...pos), CIMA); return new THREE.Quaternion().setFromRotationMatrix(m); }, [pos[0], pos[1], pos[2], alvo[0], alvo[1], alvo[2]]); // eslint-disable-line
	return (
		<group position={pos} quaternion={q} scale={esc}>
			<mesh rotation={[Math.PI / 2, 0, 0]} material={mat('#d8b660', 0.22, 0.35)}><cylinderGeometry args={[0.42, 0.5, 1.2, 24]} /></mesh>
			<mesh position={[0, 0, 0.95]} rotation={[Math.PI / 2, 0, 0]} material={mat('#8da2d2', 0.12, 0.35)}><cylinderGeometry args={[0.44, 0.34, 0.75, 28, 1, true]} /></mesh><mesh position={[0, 0, 1.33]} material={luzMat(olho, 1.5)}><torusGeometry args={[0.44, 0.025, 8, 40]} /></mesh>
			<mesh position={[0, 0, 1.12]} material={mat('#0a1430', 0.1, 0.08)}><sphereGeometry args={[0.36, 28, 20]} /></mesh><mesh position={[0, 0, 1.44]} material={luzMat(olho, Math.round((1 + 1.4 * k) * 10) / 10)}><sphereGeometry args={[0.13, 20, 14]} /></mesh><Brilho pos={[0, 0, 1.6]} tam={1.7 * k} cor={olho} op={0.8} />
			{[-1, 1].map((d) => <group key={d} position={[d * 1.55, 0, -0.15]} rotation={[0.5, 0, 0]}><mesh geometry={gPainel} material={mat('#1d49b8', 0.35, 0.25)} />{[-0.7, -0.35, 0, 0.35, 0.7].map((x) => <Caixa key={x} p={[x, 0, 0.025]} t={[0.018, 0.72, 0.01]} m={luzMat('#8fb4ff', 0.9)} />)}<Caixa p={[0, 0, 0.025]} t={[1.9, 0.018, 0.01]} m={luzMat('#8fb4ff', 0.9)} /></group>)}
			<mesh position={[0, 0.62, -0.4]} rotation={[-0.6, 0, 0]} material={mat('#c9d6f2', 0.15, 0.4, {side: THREE.DoubleSide})}><sphereGeometry args={[0.32, 24, 10, 0, 6.29, 0, 1.1]} /></mesh>
			<mesh position={[0, -0.6, -0.3]} material={luzMat(ALERTA, Math.sin(s * 6) > 0 ? 2 : 0.4)}><sphereGeometry args={[0.05, 10, 8]} /></mesh>
		</group>
	);
};

// ---------------------------------------------------------------- planeta: dia, noite com cidades, nuvens altas
export const Globo: React.FC<{pos: V3; r: number; s: number; sol: V3; lon?: number; tilt?: number; nuvens?: number; gira?: number}> = ({pos, r, s, sol, lon = -60, tilt = 0.6, nuvens = 1, gira = 0.03}) => {
	const tex = useMemo(() => campoTex(), []);
	const m = useMemo(() => new THREE.ShaderMaterial({
		uniforms: {tC: {value: tex}, uL: {value: new THREE.Vector3()}, uN: {value: 1}, uT: {value: 0}},
		vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vP=position; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
		fragmentShader: `${RUIDO} uniform sampler2D tC; uniform vec3 uL; uniform float uN,uT; varying vec3 vP; varying vec3 vN; varying vec3 vW;
		void main(){ vec3 p=normalize(vP), n=normalize(vN), v=normalize(cameraPosition-vW); float lon=atan(p.x,p.z),lat=asin(clamp(p.y,-1.,1.)); float c=texture2D(tC,vec2(lon/6.28318+.5,lat/3.14159+.5)).r+(fbm(p*22.)-.5)*.14; float t=smoothstep(.49,.52,c); float f=fbm(p*10.);
		vec3 ter=mix(vec3(.1,.24,.2),vec3(.42,.36,.24),smoothstep(.4,.65,f)); ter=mix(ter,vec3(.8,.87,1.),.8*smoothstep(1.2,1.4,abs(lat)+f*.25)); vec3 dia=mix(vec3(.012,.07,.24),ter,t)+vec3(.12,.4,1.)*exp(-pow((c-.505)/.02,2.))*.18;
		float w=fbm(p*4.+vec3(uT*.02,3.,1.)); float nu=smoothstep(.5,.72,fbm(p*vec3(6.,11.,6.)+w*2.4))*uN; dia=mix(dia,vec3(.86,.91,1.),nu*.85);
		float l=dot(n,normalize(uL)), d=smoothstep(-.12,.55,l); vec3 h=reflect(-normalize(uL),n); float sp=pow(max(dot(h,v),0.),26.)*(1.-t*.7);
		vec3 cid=vec3(1.,.72,.28)*t*smoothstep(.62,.8,no(p*70.))*smoothstep(.45,.6,no(p*13.))*2.2*(1.-nu*.8);
		vec3 col=dia*(.05+1.15*d)+cid*(1.-smoothstep(-.2,.12,l))+vec3(1.,.8,.4)*sp*.55*d; col+=vec3(1.,.55,.18)*exp(-pow(l/.13,2.))*.14;
		float ri=pow(1.-max(dot(n,v),0.),3.4); col+=mix(vec3(.12,.34,1.),vec3(.5,.75,1.),d)*ri*(.35+.9*d); gl_FragColor=vec4(col,1.); }`,
	}), [tex]);
	m.uniforms.uL.value.set(...sol); m.uniforms.uN.value = nuvens; m.uniforms.uT.value = s;
	const ar = useShader('uniform vec3 uL; varying vec3 vN; varying vec3 vW; void main(){ vec3 n=normalize(vN), v=normalize(cameraPosition-vW); float m=max(-dot(n,v),0.); float d=smoothstep(-.5,.7,dot(n,normalize(uL))); gl_FragColor=vec4(mix(vec3(.12,.3,1.),vec3(.55,.75,1.),d)*pow(m,3.)*(.7+2.4*d),1.); }', {uL: sol}, {side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false});
	return (
		<group position={pos}>
			<group rotation={[tilt, 0, 0]}><group rotation={[0, (-lon * Math.PI) / 180 + s * gira, 0]}><mesh material={m}><sphereGeometry args={[r, 160, 110]} /></mesh></group></group>
			<mesh material={ar} scale={1.12}><sphereGeometry args={[r, 80, 60]} /></mesh>
		</group>
	);
};
export const Estrela: React.FC<{pos: V3; r: number; s: number; k?: number}> = ({pos, r, s, k = 1}) => {
	const m = useShader(`${RUIDO} uniform float uT; varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vec3 p=normalize(vP); float f=fbm(p*7.+vec3(0.,uT*.12,0.)), g=fbm(p*18.-uT*.1); float d=max(dot(normalize(vN),normalize(cameraPosition-vW)),0.); vec3 c=mix(vec3(1.,.36,.04),vec3(1.,.86,.36),smoothstep(.3,.7,f*.6+g*.4)); gl_FragColor=vec4(c*(.28+.62*pow(d,.8)),1.); }`, {uT: s}, {fog: false});
	return <group position={pos}><mesh material={m}><sphereGeometry args={[r, 64, 48]} /></mesh><Brilho pos={[0, 0, -r * 0.6]} tam={r * 5.4 * k} cor="#ffb030" op={0.8} /><Brilho pos={[0, 0, -r]} tam={r * 11 * k} cor="#ff8a20" op={0.3} /></group>;
};
// feixe de luz de a até b, com o quanto já andou
const gFeixe = new THREE.CylinderGeometry(1, 1, 1, 16, 1, true).translate(0, 0.5, 0);
export const Feixe: React.FC<{a: V3; b: V3; k: number; r?: number; cor: string; f?: number}> = ({a, b, k, r = 0.08, cor, f = 1.8}) => {
	if (k <= 0.005) return null;
	const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], c = Math.hypot(...d) * L(k);
	return <group position={a} quaternion={giroPara(d)}><mesh geometry={gFeixe} scale={[r, c, r]} material={luzMat(cor, f)} /><mesh geometry={gFeixe} scale={[r * 3, c, r * 3]}><meshBasicMaterial color={cor} transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} side={THREE.DoubleSide} /></mesh><Brilho pos={[0, c, 0]} tam={r * 16} cor={cor} op={0.9} /></group>;
};
export {elip, eo, lerp, perfil};

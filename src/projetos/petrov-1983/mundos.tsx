// petrov-1983 · cenários: a sala de comando (gancho e chamada), a maquete do bunker até os silos, o alarme, a decisão, o Sol visto
// do espaço e o depois. Cada mundo fica na sua origem; a orquestra (petrov.tsx) monta só o que está em cena.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {tela} from '../cooper-1971/base';
import {RUIDO, useShader} from '../estrela-belem/kit';
import {Brilho, D, Estrelas, L, Letreiro, Particulas, V3, eio, eo, lerp, rnd} from '../seca-1877/base';
import {ALERTA, APOIO, Antena, Armario, Braco, COBALTO, Caixa, Console, Estrela, Fantasmas, Feixe, Fone, GELO, Globo, Mapa, Missil, Monitor, Oficial, Relogio, SOL, SOLTO, Satelite, Sirene, TELEFONE, Telefone, juntar, lerpB, luzMat, mat, perfil} from './kit';

const O3 = new THREE.Object3D();
const QUEIXO: Braco = {o: [-0.62, 0, -0.42], c: -2.05};
const Poeira: React.FC<{s: number; c?: V3; cor?: string; n?: number}> = ({s, c = [0, 0, 0], cor = '#9cc0ff', n = 130}) => <Particulas s={s} n={n} caixa={[[c[0] - 6, c[1], c[2] - 8], [c[0] + 6, c[1] + 7, c[2] + 6]]} cor={cor} tam={0.05} vel={[0.12, 0.06, 0.04]} op={0.55} />;
const conc = () => mat('#3d5184', 0.06, 0.9);
// piso com placas e reflexo falso, paredes com colunas e tubos de luz
const Sala: React.FC<{w?: number; z?: number; h?: number; prof?: number; luz?: string; x?: number}> = ({w = 9, z = -6, h = 7.6, prof = 18, luz = COBALTO, x = 0}) => {
	const piso = useShader(`${RUIDO} uniform vec3 uC; varying vec3 vW; void main(){ vec2 g=vW.xz/1.1; vec2 d=fwidth(g); vec2 l=abs(fract(g-.5)-.5)/max(d,vec2(1e-4)); float li=1.-min(min(l.x,l.y),1.); vec2 id=floor(g); vec3 c=vec3(.035,.06,.14)*(.8+.5*h31(vec3(id,1.))); c+=uC*li*.13; float dist=distance(cameraPosition,vW); c+=uC*.1*exp(-pow((vW.x-${x.toFixed(1)})/2.6,2.))*exp(-max(vW.z-(${z.toFixed(1)}),0.)*.16); gl_FragColor=vec4(c*exp(-dist*.02),1.); }`, {uC: luz});
	return (
		<group position={[x, 0, 0]}>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, z + prof / 2]} material={piso}><planeGeometry args={[w, prof]} /></mesh>
			<Caixa p={[0, h / 2, z - 0.3]} t={[w, h, 0.4]} m={conc()} />
			{[-1, 1].map((d) => <group key={d}><Caixa p={[(d * w) / 2, h / 2, z + prof / 2]} t={[0.4, h, prof]} m={conc()} />{[0, 1, 2, 3].map((i) => <Caixa key={i} p={[d * (w / 2 - 0.3), h / 2, z + 1 + i * 3]} t={[0.4, h, 0.5]} m={mat('#4c639e', 0.07, 0.85)} />)}<Caixa p={[d * (w / 2 - 0.25), 0.16, z + prof / 2]} t={[0.06, 0.05, prof]} m={luzMat(luz, 1.2)} /></group>)}
			<Caixa p={[0, h, z + prof / 2]} t={[w, 0.3, prof]} m={mat('#24345e', 0.05, 0.9)} />
			{[0, 1, 2].map((i) => <Caixa key={i} p={[0, h - 0.2, z + 2 + i * 3.4]} t={[w * 0.55, 0.06, 0.12]} m={luzMat(luz === ALERTA ? '#ff7a66' : '#bcd2ff', 1)} />)}
		</group>
	);
};

// ================================================================ gancho e chamada: cinco mísseis saem do radar
const FROTA: [V3, V3, number][] = [[[0, 3.12, -0.9], [0.05, -0.62, 0.9], 0.36], [[-0.78, 2.82, -0.5], [-0.3, -0.75, 0.8], 0.4], [[0.8, 2.86, -0.5], [0.3, -0.75, 0.8], 0.4], [[-1.32, 2.15, 0.1], [-0.42, -0.8, 0.7], 0.44], [[1.34, 2.18, 0.1], [0.42, -0.8, 0.7], 0.44]];
export const Comando: React.FC<{s: number; T: D; volta: boolean}> = ({s, T, volta}) => {
	// na chamada s vem negativo e chega a 0 no fim: último quadro = primeiro
	const al = volta ? eio(1 + s / 1.6) : 1 - 0.75 * eio((s - T.final) / 0.7), vai = volta ? eo(1 + s / 1.9) : 1 - eio((s - T.homem + 0.1) / 0.8), ouro = volta ? 0 : eo((s - T.enganou) / 0.7), f = 0.86 + 0.14 * Math.sin(s * 5.2);
	const duvida = volta ? 1 : 1, tel = volta ? 0 : eio((s - T.decidir + 0.3) / 0.5) * (1 - eio((s - T.final) / 0.5));
	const cor = new THREE.Color('#5f94ff').lerp(new THREE.Color('#ff4030'), al);
	return (
		<group>
			<hemisphereLight args={['#8fb0ff', '#1a2242', 0.85]} />
			<directionalLight position={[-3, 6, 7]} intensity={1.25} color="#dfe8ff" />
			<pointLight position={[0, 3.6, -2.6]} intensity={34 * f} distance={16} color={cor} />
			<pointLight position={[2.6, 2.6, 2.2]} intensity={11 * al * f} distance={9} color="#ff3a28" /><pointLight position={[-2.6, 2, 2.2]} intensity={9} distance={9} color="#5a8dff" />
			<Sala luz={al > 0.5 ? ALERTA : COBALTO} />
			<Mapa pos={[0, 3.7, -5.3]} r={2.65} s={s} alerta={al} k={[0, 1, 2, 3, 4].map((i) => (volta ? L((s + 2.4 - i * 0.1) / 1.6) : 1) * (al > 0.3 ? 1 : 0.0001))} sol={ouro} />
			<Brilho pos={[0, 3.7, -5.6]} tam={9 + 3 * ouro} cor={ouro > 0.3 ? SOL : al > 0.5 ? ALERTA : COBALTO} op={0.35 + 0.35 * ouro} />
			{FROTA.map(([p, d, e], i) => { const a = vai + (volta ? 0 : s * 0.02), y = Math.sin(s * 2.4 + i * 1.3) * 0.03 * (volta ? 1 : 1); return vai > 0.02 && <Missil key={i} pos={[p[0] * lerp(0.4, 1, a), lerp(4.6, p[1], a) + y, lerp(-5, p[2], a)]} dir={d} esc={e * lerp(0.2, 1, a)} s={s} i={i} rastro={2.8} halo={0.8} />; })}
			<Oficial pos={[0, 0, 0]} esc={1.2} s={s} dir={lerpB(APOIO, TELEFONE, tel)} esq={APOIO} aflito={duvida} boca={0.35} cabeca={[-0.04, 0.12 * Math.sin(s * 0.9), 0]} olhar={[Math.sin(s * 1.3) * 0.5, 0.6 * vai]} naMao={tel > 0.5 ? <Fone pos={[0, -0.42, 0.05]} rot={[0, Math.PI / 2, 0.5]} esc={0.8} /> : null} />
			<Console pos={[0, 0, 0.95]} w={3.3} s={s} alerta={al * 0.9} /><Telefone pos={[-0.85, 0.93, 0.8]} esc={0.75} fone={tel <= 0.5} rot={0.3} />
			{[-1, 1].map((d) => [0, 1].map((k) => <Armario key={`${d}${k}`} pos={[d * 3.35, 0, -3.9 + k * 1.7]} rot={-d * 0.9} s={s} alerta={al * 0.8} sd={k + 3 * d + 4} h={3.2} />))}
			<Poeira s={s} />
		</group>
	);
};

// ================================================================ 1 · maquete: superfície, bunker, satélite e silos
const soloMat = () => `${RUIDO} varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ float n=fbm(vW*1.1), y=vW.y+n*1.3; vec3 c=mix(vec3(.05,.075,.17),vec3(.1,.085,.12),smoothstep(.3,.7,.5+.5*sin(y*2.6))); float pd=smoothstep(.8,.86,no(vW*2.+4.)); c=mix(c,vec3(.17,.2,.32),pd*.8); c*=.7+.8*fbm(vW*5.); float v=smoothstep(.02,.0,abs(fract(y*.42)-.5)); c+=vec3(.12,.32,1.)*v*.55; if(normalize(vN).y>.6) c=vec3(.045,.1,.13)*(.6+fbm(vW*3.)); gl_FragColor=vec4(c*1.3,1.); }`;
const Solo: React.FC<{p: V3; t: V3}> = ({p, t}) => { const m = useShader(soloMat(), {}); return <mesh position={p} material={m}><boxGeometry args={t} /></mesh>; };
const geoPinho = juntar([new THREE.ConeGeometry(0.55, 0.9, 8).translate(0, 0.75, 0), new THREE.ConeGeometry(0.42, 0.8, 8).translate(0, 1.25, 0), new THREE.ConeGeometry(0.28, 0.75, 8).translate(0, 1.75, 0), new THREE.CylinderGeometry(0.07, 0.09, 0.5, 6).translate(0, 0.2, 0)]);
const Pinhos: React.FC<{l: V3[]}> = ({l}) => {
	const im = useMemo(() => { const m = new THREE.InstancedMesh(geoPinho, mat('#2a5a78', 0.08, 0.9, {flatShading: true}), l.length); l.forEach((p, i) => { O3.position.set(...p); O3.rotation.set(0, i, 0); O3.scale.setScalar(0.75 + rnd(i, 4) * 0.65); O3.updateMatrix(); m.setMatrixAt(i, O3.matrix); }); m.frustumCulled = false; return m; }, [l]);
	return <primitive object={im} />;
};
const PINHOS: V3[] = Array.from({length: 46}, (_, i) => [(rnd(i, 1) - 0.5) * 13, 0, -0.7 - rnd(i, 2) * 5] as V3).filter(([x, , z]) => Math.hypot(x - 0.6, z + 2.6) > 2.1 && Math.hypot(x + 3.9, z + 1.6) > 1.3);
export const SAT1: V3 = [10.5, 13.5, 0.5], SILO = 23;
export const Bunker: React.FC<{s: number; T: D}> = ({s, T}) => {
	const liga = eo((s - T.vigia) / 0.5), feixe = eo((s - T.satelite) / 0.7), cabo = (s * 0.9) % 1, abre = eio((s - T.misseis + 0.3) / 0.8);
	return (
		<group>
			<hemisphereLight args={['#8fb2ff', '#141c38', 0.95]} /><directionalLight position={[-7, 12, 10]} intensity={1.5} color="#cfe0ff" /><directionalLight position={[12, 9, -8]} intensity={1.6} color="#5a8dff" />
			<pointLight position={[0, -3.1, -0.8]} intensity={26} distance={9} color="#bcd2ff" /><pointLight position={[0, -4.3, -4.4]} intensity={12} distance={6} color="#4f8bff" />
			<Estrelas centro={[0, 0, 0]} op={0.9} /><Brilho pos={[-2, 5, -40]} tam={60} cor="#2a5cff" op={0.32} />
			{/* terra cortada com a sala de concreto dentro */}
			<Solo p={[0, -1.15, -3]} t={[14, 2.3, 6]} /><Solo p={[-6, -4.4, -3]} t={[2, 4.2, 6]} /><Solo p={[6, -4.4, -3]} t={[2, 4.2, 6]} /><Solo p={[0, -8.3, -3]} t={[14, 3.6, 6]} />
			<Caixa p={[0, -4.4, -5.8]} t={[10, 4.2, 0.4]} m={conc()} /><Caixa p={[0, -2.42, -2.95]} t={[10.2, 0.26, 6]} m={mat('#7f95c8', 0.1, 0.8)} /><Caixa p={[0, -6.4, -2.95]} t={[10.2, 0.26, 6]} m={mat('#6a80b4', 0.08, 0.8)} />{[-5, 5].map((x) => <Caixa key={x} p={[x, -4.4, -2.95]} t={[0.26, 4.2, 6]} m={mat('#7f95c8', 0.1, 0.8)} />)}
			{[-3, 0, 3].map((x) => <Caixa key={x} p={[x, -2.6, -2]} t={[1.6, 0.06, 0.14]} m={luzMat('#dbe6ff', 1.4)} />)}
			<Mapa pos={[0, -4.25, -5.5]} r={1.35} s={s} />
			{[-3.6, -2.7, 2.7, 3.6].map((x, i) => <Armario key={x} pos={[x * 1.1, -6.27, -5.0]} s={s} sd={i + 2} h={2.4} />)}
			{[-2.9, 2.9].map((x, i) => <group key={x}><Console pos={[x, -6.27, -1.6]} w={2.2} s={s} sd={i + 5} /><Oficial pos={[x, -6.27, -2.5]} s={s} i={i + 1} quepe={i === 0} dir={APOIO} esq={APOIO} cabeca={[0.12, i ? -0.3 : 0.3, 0]} /></group>)}
			<Oficial pos={[0, -6.27, -1.7]} esc={1.12} s={s} dir={APOIO} esq={APOIO} cabeca={[-0.05 - 0.25 * liga, 0.15 * Math.sin(s), 0]} olhar={[0, liga]} /><Console pos={[0, -6.27, -0.85]} w={2.5} s={s} sd={9} />
			{/* superfície: cúpula do radar, antena, pinheiros */}
			<Pinhos l={PINHOS} />
			<group position={[0.6, 0, -2.6]}><Caixa p={[0, 0.2, 0]} t={[2.4, 0.5, 2.4]} m={conc()} /><mesh position={[0, 1.5, 0]} material={mat('#c8d6f6', 0.16, 0.6, {flatShading: true})}><icosahedronGeometry args={[1.35, 2]} /></mesh><mesh position={[0, 1.5, 0]}><icosahedronGeometry args={[1.362, 2]} /><meshBasicMaterial color={new THREE.Color(COBALTO).multiplyScalar(1.2)} wireframe toneMapped={false} /></mesh></group>
			<Antena pos={[-3.9, 0, -1.6]} esc={0.72} az={0.9 + 0.1 * Math.sin(s)} el={0.75} />
			{/* cabo de dados: da antena à sala */}
			<Caixa p={[-3.9, -1.2, 0.03]} t={[0.05, 2.4, 0.04]} m={luzMat(COBALTO, 1.4)} />{[0, 0.5].map((o) => <Brilho key={o} pos={[-3.9, -((cabo + o) % 1) * 2.4, 0.15]} tam={0.7} cor={GELO} op={0.9} />)}
			{/* satélite e o que ele vigia */}
			<Satelite pos={SAT1} alvo={[SILO, 0, -2]} esc={1.5} s={s} k={0.5 + 0.5 * feixe} /><Feixe a={[-3.6, 1.6, -1.2]} b={SAT1} k={liga} r={0.035} cor={COBALTO} />
			<Olhar k={feixe} />
			<group position={[SILO, 0, 0]}>
				<Solo p={[0, -4.6, -3.2]} t={[8.4, 1.6, 4]} /><Solo p={[0, -2, -4.6]} t={[8.4, 4, 1.2]} />
				{[-3.75, -1.25, 1.25, 3.75].map((x) => <Solo key={x} p={[x, -2, -2.6]} t={[Math.abs(x) > 2 ? 0.9 : 0.8, 4, 2.8]} />)}
				{[-2.5, 0, 2.5].map((x, i) => <group key={x} position={[x, 0, -2.4]}><mesh position={[0, -1.9, 0]} material={mat('#6f86bc', 0.12, 0.7, {side: THREE.BackSide})}><cylinderGeometry args={[0.84, 0.84, 3.9, 28, 1, true, Math.PI / 2, Math.PI]} /></mesh><mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} material={luzMat(COBALTO, 1.5)}><torusGeometry args={[0.86, 0.04, 8, 40]} /></mesh><Missil pos={[0, -2.1 + 0.05 * Math.sin(s * 2 + i), 0]} esc={1.55} s={s} i={i} fogo={0} /><group position={[-0.9, 0.12, 0]} rotation={[0, 0, abre * 1.9]}><Caixa p={[0.9, 0, 0]} t={[1.8, 0.16, 1.8]} m={mat('#8ba0d2', 0.12, 0.5)} /></group><pointLight position={[0, -0.8, 1.4]} intensity={7} distance={5} color="#a8c4ff" /></group>)}
				<Pinhos l={useMemo(() => Array.from({length: 9}, (_, i) => [-3.8 + i * 0.95, 0, -4.7 + rnd(i, 3) * 0.4] as V3), [])} />
			</group>
			<Poeira s={s} c={[0, -6, 0]} />
		</group>
	);
};
const Olhar: React.FC<{k: number}> = ({k}) => {
	const m = useShader('uniform float uK; varying vec2 vU; void main(){ gl_FragColor=vec4(vec3(.25,.5,1.)*(.12+.3*pow(vU.y,2.))*uK*step(1.-vU.y,uK),1.); }', {uK: k}, {transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false});
	const a = new THREE.Vector3(...SAT1), b = new THREE.Vector3(SILO, -0.2, -2), d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().normalize());
	return k > 0.01 ? <mesh position={a.clone().add(b).multiplyScalar(0.5)} quaternion={q} material={m}><cylinderGeometry args={[0.2, 3.9, d.length(), 40, 1, true]} /></mesh> : null;
};

// ================================================================ 2 · o alarme
export const XSIR = 5, XMON = 11, XMAP = 22;
export const Alarme: React.FC<{s: number; T: D}> = ({s, T}) => {
	const al = eo((s - T.sirene + 0.05) / 0.25), pulsa = al * (0.7 + 0.3 * Math.sin(s * 14.8)), um = eio((s - T.um1 + 0.1) / 1.3), pisca = Math.sin(s * 15) > -0.55 ? 1 : 0.35, rev = L((s - T.sov) / (T.mas - T.sov - 0.15)), conf = eo((s - T.se) / 0.5);
	return (
		<group>
			<hemisphereLight args={['#8fb0ff', '#1a2242', 0.75]} /><directionalLight position={[2, 6, 9]} intensity={0.95} color="#dfe8ff" />
			<pointLight position={[XSIR, 3.4, 1.8]} intensity={30 * pulsa} distance={11} color="#ff3020" /><pointLight position={[0, 3.2, 2.6]} intensity={12} distance={8} color="#7fa8ff" />
			<pointLight position={[XMON, 2.8, 2.6]} intensity={14 * al * pisca} distance={8} color="#ff3a28" /><pointLight position={[XMAP, 4, 3]} intensity={26} distance={16} color="#ff5a44" /><pointLight position={[XMAP - 2, 2.6, 8.4]} intensity={11} distance={8} color="#86acff" />
			{/* parede de concreto com relógio e sirene */}
			<Caixa p={[6, 3, -0.7]} t={[24, 9, 0.4]} m={conc()} />{Array.from({length: 9}).map((_, i) => <Caixa key={i} p={[-5 + i * 2.75, 3, -0.46]} t={[0.12, 9, 0.12]} m={mat('#5a72b0', 0.08, 0.8)} />)}
			{[5.05, 5.35, 0.9].map((y, i) => <mesh key={y} position={[6, y, -0.3]} rotation={[0, 0, Math.PI / 2]} material={mat(i === 1 ? '#7a92cc' : '#54699e', 0.1, 0.4)}><cylinderGeometry args={[0.09, 0.09, 24, 12]} /></mesh>)}
			<Relogio pos={[0, 3, -0.3]} r={1.25} min={3 + eio((s - T.cap2) / 1.3) * 9} />
			<Caixa p={[XSIR, 2.35, -0.1]} t={[1.6, 0.18, 1.1]} m={mat('#7a92cc', 0.1, 0.5)} /><Sirene pos={[XSIR, 2.7, 0.05]} esc={1.25} s={s} k={al} />
			{/* tela do computador */}
			<Monitor pos={[XMON, 2.6, 0.7]} esc={1.12} s={s} id="lanc" texto={['LANÇA-', 'MENTO']} cor={ALERTA} liga={pisca} /><Console pos={[XMON, 0.4, 1.1]} w={3.4} s={s} alerta={0.9} sd={3} />
			{/* mapa: um míssil, depois mais quatro; se confirmar, a resposta */}
			<Sala x={XMAP} w={11} z={-3} prof={18} h={10} luz={ALERTA} />
			<Mapa pos={[XMAP, 4.6, -2.3]} r={3.1} s={s} alerta={1} missil={0.13} k={[um * 0.62 + 0.3 * eio((s - T.se) / 2.6), ...[0, 1, 2, 3].map((i) => { const q = eo((s - T.mais - i * 0.16) / 0.8); return q * 0.5 + 0.3 * q * eio((s - T.se) / 2.6); })]} volta={rev} />
			<Brilho pos={[XMAP, 4.6, -2.6]} tam={11} cor={ALERTA} op={0.35} />
			<Oficial pos={[XMAP + 0.1, 0, 4.3]} esc={1.15} s={s} dir={lerpB(APOIO, TELEFONE, conf)} esq={APOIO} aflito={1} boca={0.3} cabeca={[-0.03, -0.12, 0.05 * conf]} olhar={[Math.sin(s * 3) * 0.8, 0]} naMao={conf > 0.5 ? <Fone pos={[0, -0.42, 0.05]} rot={[0, Math.PI / 2, 0.5]} esc={0.8} /> : null} /><Console pos={[XMAP + 0.1, 0, 5.2]} w={3} s={s} alerta={0.9} sd={12} /><Telefone pos={[XMAP - 0.65, 0.93, 5.05]} esc={0.75} fone={conf <= 0.5} />
			<Poeira s={s} c={[XMON, 0, 2]} cor="#ff9a80" /><Poeira s={s} c={[XMAP, 0, 4]} cor="#ff9a80" />
		</group>
	);
};

// ================================================================ 3 · a decisão
export const XRAD = 60, XDEC = 120, XCID = 180;
const FANT: V3[] = Array.from({length: 420}, (_, i) => { const c = i % 21, l = Math.floor(i / 21); return [(c - 10) * 1.55 + (l % 2) * 0.78, 0, -4.4 - l * 1.75] as V3; });
const colina = (() => { const g = new THREE.PlaneGeometry(90, 70, 130, 100).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.5 * Math.sin(x * 0.22 + 1) * Math.cos(z * 0.2) + 0.1 * Math.sin(x * 1.4 + z) + Math.max(0, -z - 12) * 0.09 * (1 + Math.sin(x * 0.2))); } g.computeVertexNormals(); return g; })();
const PREDIOS = Array.from({length: 74}, (_, i) => { const x = (rnd(i, 1) - 0.5) * 30, z = -1 - rnd(i, 2) * 26; return {x: Math.abs(x) < 1.1 ? x + 2.4 : x, z, w: 1.1 + rnd(i, 3) * 1.6, h: 1.5 + rnd(i, 4) * 3.2 * (z < -7 ? 1.25 : 0.62), d: 1 + rnd(i, 5) * 0.7}; });
const Predio: React.FC<{p: (typeof PREDIOS)[number]; i: number; luz: number}> = ({p, i, luz}) => {
	const m = useShader('uniform float uI,uL; varying vec3 vP; varying vec3 vN; varying vec3 vW; float h(vec2 a){ return fract(sin(dot(a,vec2(12.9,78.2))+uI)*43758.5); } void main(){ vec3 n=normalize(vN); vec2 u=vec2(abs(n.z)>.5?vW.x:vW.z,vW.y)/vec2(.3,.36); vec2 q=fract(u); vec3 c=mix(vec3(.05,.085,.2),vec3(.3,.22,.2),uL*.55)*(.6+.6*max(n.z,0.)+.4*max(n.x,0.)); if(abs(n.y)<.5){ float j=step(.25,q.x)*step(q.x,.75)*step(.25,q.y)*step(q.y,.8); float a=step(.62,h(floor(u))); c=mix(c,mix(vec3(.03,.05,.12),vec3(1.5,1.02,.42),a),j); } else c*=.8; float d=distance(cameraPosition,vW); gl_FragColor=vec4(mix(c,mix(vec3(.03,.08,.22),vec3(.6,.34,.2),uL),1.-exp(-d*d*.0011)),1.); }', {uI: i, uL: luz});
	return <mesh position={[p.x, p.h / 2, p.z]} material={m}><boxGeometry args={[p.w, p.h, p.d]} /></mesh>;
};
const CeuDia: React.FC<{k: number}> = ({k}) => {
	const m = useShader('uniform float uK; varying vec3 vP; void main(){ float y=normalize(vP).y; vec3 n=mix(vec3(.05,.13,.36),vec3(.012,.03,.11),smoothstep(-.02,.5,y)); vec3 d=mix(vec3(1.05,.6,.2),vec3(.1,.22,.6),smoothstep(-.03,.34,y)); gl_FragColor=vec4(mix(n,d,uK),1.); }', {uK: k}, {side: THREE.BackSide, depthWrite: false, fog: false});
	return <mesh material={m} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[500, 32, 24]} /></mesh>;
};
const Interroga: React.FC<{pos: V3; esc: number; s: number; cor?: string; f?: number}> = ({pos, esc, s, cor = SOL, f = 1.7}) => esc > 0.01 ? <Letreiro texto="?" tam={1} pos={pos} rot={[0, Math.sin(s * 2 + pos[0]) * 0.45, Math.sin(s * 1.6) * 0.1]} cor={cor} forca={f} prof={0.25} escala={esc} /> : null;
export const Decisao: React.FC<{s: number; T: D}> = ({s, T}) => {
	const ghost = eo((s - T.quem + 0.2) / 0.9), some = (i: number) => 1 - eio((s - T.so + 0.05 - rnd(i, 7) * 0.3) / 0.45), cinco = eo((s - T.so + 0.1) / 0.4), falso = eo((s - T.alarme) / 0.3), dia = eio((s - T.minutos - 0.4) / 1.9);
	const onde = s < T.radares ? 0 : s < T.decide ? 1 : s < T.minutos ? 2 : 3;
	return (
		<group>
			<hemisphereLight args={['#8fb0ff', '#1a2242', 0.85]} />
			{onde === 0 && <group>
				<directionalLight position={[-3, 6, 7]} intensity={1.35} color="#dfe8ff" /><pointLight position={[2.2, 2.4, 1.6]} intensity={9} distance={7} color="#ffcf60" /><pointLight position={[-2.4, 2.2, -1]} intensity={14} distance={8} color="#4f8bff" /><pointLight position={[0, 2.5, -1]} intensity={22 * cinco} distance={9} color="#ff4a34" />
				<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]} material={mat('#0e1c44', 0.12, 0.6)}><planeGeometry args={[90, 80]} /></mesh><gridHelper args={[90, 58, '#2a5cd0', '#1c3a86']} position={[0, 0.01, -20]} />
				<Fantasmas l={FANT} k={(i) => ghost * some(i) * eo((s - T.quem + 0.2 - Math.floor(i / 21) * 0.035) / 0.4)} esc={1.25} />
				{[-2.3, -1.15, 0, 1.15, 2.3].map((x, i) => <Missil key={x} pos={[x, 1.55 + lerp(-3.4, 0, eo((s - T.quem - 0.1 - i * 0.06) / 0.5)), -2.2]} esc={1.35 + 0.12 * Math.sin(L((s - T.so - i * 0.09) / 0.3) * Math.PI)} s={s} i={i} fogo={0.55 * cinco} rastro={0.8} />)}
				<Oficial pos={[0, 0, 0]} esc={1.15} s={s} dir={SOLTO} esq={lerpB(SOLTO, QUEIXO, eo((s - T.estranha + 0.3) / 0.5))} aflito={0.45} cabeca={[-0.03, 0.18 * Math.sin(s * 1.4), 0.1]} olhar={[Math.sin(s * 1.7), 0.7]} />
				{[[-0.72, 2.42, 0.1, 0.42, 0], [0.72, 2.55, 0, 0.55, 0.15], [0.98, 1.92, 0.15, 0.32, 0.3]].map(([x, y, z, e, d], i) => <Interroga key={i} pos={[x, y + Math.sin(s * 2 + i) * 0.04, z]} esc={e * eo((s - T.estranha - d + 0.15) / 0.3) * (1 - eio((s - T.quem) / 0.4))} s={s} />)}
			</group>}
			{onde === 1 && <group position={[XRAD, 0, 0]}>
				<directionalLight position={[-8, 9, 8]} intensity={1.7} color="#cfe0ff" /><directionalLight position={[9, 5, -8]} intensity={1.5} color="#5a8dff" />
				<CeuDia k={0} /><Estrelas centro={[0, 0, 0]} /><mesh geometry={colina} material={mat('#23427c', 0.07, 0.95)} position={[0, -0.6, 0]} />
				{([[0, 0, 0, 1.25, 0], [-5.2, 0.1, -7, 1.1, 1], [4.8, 0.2, -9, 1.15, 2], [-2.2, 0.6, -17, 1.1, 3], [8.5, 0.8, -18, 1.1, 4]] as number[][]).map(([x, y, z, e, i]) => <Antena key={i} pos={[x, y - 0.4, z]} esc={e} az={Math.sin(s * 0.9 + i * 0.7) * 0.75 + (i ? 0 : 0.25)} el={0.62} feixe={0.75} />)}
				<Pinhos l={useMemo(() => Array.from({length: 40}, (_, i) => [(rnd(i, 1) - 0.5) * 40, -0.4, -6 - rnd(i, 2) * 22] as V3), [])} />
			</group>}
			{onde === 2 && <group position={[XDEC, 0, 0]}>
				<directionalLight position={[-3, 6, 7]} intensity={1.3} color="#dfe8ff" /><pointLight position={[0, 3.6, -2.6]} intensity={30} distance={16} color={falso > 0.5 ? '#5f94ff' : '#ff4030'} /><pointLight position={[2.4, 2.6, 2.2]} intensity={10} distance={8} color={falso > 0.5 ? '#ffcf60' : '#ff4030'} />
				<Sala luz={falso > 0.5 ? COBALTO : ALERTA} /><Mapa pos={[0, 3.7, -5.3]} r={2.65} s={s} alerta={1 - falso} k={falso > 0.6 ? [] : [0.85, 0.8, 0.78, 0.74, 0.7]} missil={0.14} /><Brilho pos={[0, 3.7, -5.6]} tam={9} cor={falso > 0.5 ? COBALTO : ALERTA} op={0.4} />
				<Oficial pos={[0, 0, 0]} esc={1.2} s={s} dir={TELEFONE} esq={APOIO} aflito={0.5 - 0.35 * falso} boca={0.25 + 0.5 * Math.abs(Math.sin(s * 9)) * falso} cabeca={[-0.04, -0.12, 0.04]} naMao={<Fone pos={[0, -0.42, 0.05]} rot={[0, Math.PI / 2, 0.5]} esc={0.8} />} />
				<Console pos={[0, 0, 0.95]} w={3.3} s={s} alerta={0.9 * (1 - falso)} /><Telefone pos={[-0.85, 0.93, 0.8]} esc={0.75} fone={false} rot={0.3} />{[-1, 1].map((d) => <Armario key={d} pos={[d * 3.35, 0, -2.6]} rot={-d * 0.9} s={s} alerta={0.8 * (1 - falso)} sd={d + 4} h={3.2} />)}<Poeira s={s} />
			</group>}
			{onde === 3 && <group position={[XCID, 0, 0]}>
				<CeuDia k={dia} /><Estrelas centro={[0, 0, 0]} op={1 - dia * 0.95} /><directionalLight position={[2, 6, 8]} intensity={1.2} color="#dfe8ff" />
				<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]} material={mat('#122148', 0.1, 0.9)}><planeGeometry args={[160, 90]} /></mesh>
				{PREDIOS.map((p, i) => <Predio key={i} p={p} i={i} luz={dia} />)}
				<Estrela pos={[3.6, lerp(-7, 5.2, dia), -60]} r={4} s={s} k={0.7 * dia + 0.05} />
				<Relogio pos={[0, 6.3, -3.4]} r={1.45} min={16 + (s - T.minutos) * 21} cor={SOL} />
				{/* as trajetórias previstas se apagam antes de chegar */}
				{[-3.4, -1.9, 2, 3.5, 5].map((x, i) => Array.from({length: 16}).map((_, j) => { const u = j / 16, vis = L((s - T.minutos) * 14 - j * 0.7) * (1 - eio((s - T.nada + 0.25 - (1 - u) * 0.3) / 0.35)) * (1 - u * 0.75); return vis > 0.02 && <mesh key={`${i}${j}`} position={[x - 2.4 * (1 - u), 11 - u * 7.2, -4 - i]} rotation={[0, 0, 0.32]} scale={vis} material={luzMat(ALERTA, 1.7)}><boxGeometry args={[0.06, 0.24, 0.06]} /></mesh>; }))}
			</group>}
		</group>
	);
};

// ================================================================ 4 · o Sol
export const SOLP: V3 = [7.6, 10.4, -24], NUV: V3 = [0.9, 1.25, 1.2], SAT4: V3 = [-2.1, 5.7, 3.4];
const BOLAS = Array.from({length: 46}, (_, i) => { const a = rnd(i, 1) * 6.283, r = Math.sqrt(rnd(i, 2)); return {p: [Math.cos(a) * r * 1.9, (rnd(i, 3) - 0.3) * 0.26 * (1 - r * 0.6), Math.sin(a) * r * 0.95] as V3, e: (0.2 + rnd(i, 4) * 0.27) * (1.15 - r * 0.6)}; });
const geoNuv = juntar(BOLAS.map(({p, e}) => new THREE.SphereGeometry(e, 18, 14).scale(1.25, 0.72, 1).translate(...p)));
export const Espaco: React.FC<{s: number; T: D}> = ({s, T}) => {
	const bate = L((s - T.luz) / (T.bateu - T.luz + 0.15)), bri = eo((s - T.bateu) / 0.4), volta = L((s - T.esat + 0.05) / 0.45), leu = eo((s - T.leu) / 0.3), al = leu, f = 0.85 + 0.15 * Math.sin(s * 9), mi = eio((s - T.reflexo) / 1.2);
	return (
		<group>
			<Estrelas centro={[0, 0, 0]} /><hemisphereLight args={['#6f94ff', '#0a1230', 0.5]} />
			<directionalLight position={SOLP} intensity={3.4} color="#ffdf9a" /><directionalLight position={[-5, 6, 12]} intensity={1.1} color="#9fbcff" />
			<pointLight position={[NUV[0], NUV[1] + 1, NUV[2] + 0.6]} intensity={26 * bri * f} distance={7} color="#ffd060" />
			<Estrela pos={SOLP} r={2.3} s={s} />
			<Globo pos={[0, -9, 0]} r={10} s={s} sol={SOLP} lon={-98} tilt={0.85} />
			<group position={NUV}><mesh geometry={geoNuv} material={mat('#dfe8ff', 0.16, 1)} /><Brilho pos={[0, 0.25, 0.5]} tam={(4.2 + Math.sin(s * 7) * 0.4) * bri} cor={SOL} op={0.95} /><Brilho pos={[0, 0.25, 0.7]} tam={1.7 * bri} cor="#fff6dc" op={1} /></group>
			<Feixe a={SOLP} b={[NUV[0], NUV[1] + 0.25, NUV[2]]} k={bate} r={0.07} cor={SOL} />
			<Feixe a={[NUV[0], NUV[1] + 0.25, NUV[2] + 0.2]} b={[SAT4[0] + 0.35, SAT4[1] - 0.6, SAT4[2] - 0.3]} k={volta} r={0.055} cor={al > 0.5 ? ALERTA : SOL} />
			<Satelite pos={[SAT4[0], SAT4[1] + Math.sin(s * 1.2) * 0.05, SAT4[2]]} alvo={s < T.osol ? [0.5, 3.4, 16] : NUV} esc={0.95} s={s} olho={al > 0.5 || s < T.osol ? ALERTA : COBALTO} />
			{/* o que o satélite acha que viu: mira vermelha e um míssil que não existe */}
			{leu > 0.01 && <group position={[NUV[0], NUV[1] + 0.3, NUV[2] + 1.1]} scale={lerp(1.9, 1, leu)} rotation={[0, 0, s * 0.5]}><mesh material={luzMat(ALERTA, 2)}><torusGeometry args={[1.15, 0.03, 8, 64]} /></mesh>{[0, 1, 2, 3].map((i) => <mesh key={i} position={[Math.cos(i * 1.571) * 1.15, Math.sin(i * 1.571) * 1.15, 0]} rotation={[0, 0, i * 1.571]} material={luzMat(ALERTA, 2)}><boxGeometry args={[0.5, 0.05, 0.03]} /></mesh>)}</group>}
			{mi > 0.01 && <group position={[NUV[0], NUV[1] + 0.4 + mi * 1.35, NUV[2] + 0.4]}><Fantasmas l={[[0, -0.85, 0]]} k={() => (Math.sin(s * 31) > -0.7 ? 1 : 0.6)} esc={0.85} cor="#ff4a34" /></group>}
			<Particulas s={s} n={90} caixa={[[-7, 0, -6], [7, 10, 10]]} cor="#cfe0ff" tam={0.05} vel={[0.2, 0.05, 0]} op={0.6} />
		</group>
	);
};

// ================================================================ 5 · depois
export const XMED = 14, XJOR = 28, XTER = 60, XMAQ = 100;
const Jornal: React.FC<{p: V3; r: V3; e?: number; i: number}> = ({p, r, e = 1, i}) => {
	const t = tela(`petrov-jornal${i}`, 768, 1024, (c) => {
		c.fillStyle = '#e8ecf6'; c.fillRect(0, 0, 768, 1024); c.fillStyle = '#121a30'; c.textAlign = 'center'; c.font = '900 64px "Arial Black", Arial'; c.fillText('NOTÍCIAS', 384, 86); c.fillRect(40, 112, 688, 8);
		c.font = '900 104px "Arial Black", Arial'; ['O ALARME', 'FALSO', 'DE 1983'].forEach((x, k) => { c.fillStyle = k === 1 ? '#d8261a' : '#121a30'; c.fillText(x, 384, 236 + k * 112); });
		c.fillStyle = '#1c3f9a'; c.fillRect(56, 520, 310, 250); c.fillStyle = '#ffd23c'; c.beginPath(); c.arc(210, 645, 62, 0, 7); c.fill(); c.strokeStyle = '#eaf2ff'; c.lineWidth = 8; c.beginPath(); c.arc(210, 645, 96, 0, 7); c.stroke();
		c.fillStyle = '#7d879e'; for (let k = 0; k < 14; k++) c.fillRect(400, 526 + k * 34, k % 5 === 4 ? 200 : 312, 13); for (let k = 0; k < 6; k++) c.fillRect(56, 800 + k * 34, k === 5 ? 180 : 310, 13);
	});
	return <group position={p} rotation={r} scale={e}><mesh><boxGeometry args={[1.8, 2.4, 0.05]} /><meshStandardMaterial color="#b9c4dc" /></mesh><mesh position={[0, 0, 0.03]}><planeGeometry args={[1.76, 2.36]} /><meshStandardMaterial map={t} emissiveMap={t} emissive="#ffffff" emissiveIntensity={0.28} /></mesh></group>;
};
const gCone = new THREE.CylinderGeometry(0.28, 2.1, 4.4, 40, 1, true);
const Lampada: React.FC<{pos: V3; k?: number; cor?: string; bal?: number}> = ({pos, k = 1, cor = '#ffe2a0', bal = 0}) => {
	const m = useShader('uniform vec3 uC; uniform float uK; varying vec2 vU; void main(){ gl_FragColor=vec4(uC*pow(vU.y,1.7)*.42*uK,1.); }', {uC: cor, uK: k}, {transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false});
	return <group position={[pos[0], pos[1] + 3, pos[2]]} rotation={[0, 0, bal]}><group position={[0, -3, 0]}><mesh position={[0, 1.6, 0]} material={mat('#22305a')}><cylinderGeometry args={[0.02, 0.02, 3, 6]} /></mesh><mesh position={[0, 0.02, 0]} material={mat('#4668b8', 0.15, 0.4, {side: THREE.DoubleSide})}><coneGeometry args={[0.5, 0.42, 30, 1, true]} /></mesh><mesh position={[0, -0.13, 0]} material={luzMat('#fff0c8', 2.2)}><sphereGeometry args={[0.13, 16, 12]} /></mesh><mesh geometry={gCone} position={[0, -2.35, 0]} material={m} /></group></group>;
};
const Porta: React.FC<{k: number}> = ({k}) => (
	<group>
		<Caixa p={[0, 0.95, 0]} t={[2.6, 0.16, 1.9]} m={mat('#2f52b0', 0.12, 0.5)} /><Caixa p={[0, 1.04, 0]} t={[2.3, 0.04, 1.6]} m={mat('#16255c', 0.12, 0.95)} />
		{/* marca de onde a medalha estaria */}
		<mesh position={[0, 1.075, 0.12]} rotation={[-Math.PI / 2, 0, 0]} material={luzMat(SOL, 1.1 + 0.2)}><torusGeometry args={[0.42, 0.018, 8, 5 * 12]} /></mesh>{Array.from({length: 14}).map((_, i) => <Caixa key={i} p={[Math.cos(i * 0.4488) * 0.3, 1.07, 0.12 + Math.sin(i * 0.4488) * 0.3]} t={[0.05, 0.01, 0.05]} m={luzMat(SOL, 0.8)} />)}
		<group position={[0, 1.03, -0.95]} rotation={[-1.25 * k + 1.4 * (1 - k), 0, 0]}><Caixa p={[0, 0.95, 0]} t={[2.6, 1.9, 0.12]} m={mat('#2f52b0', 0.12, 0.5)} /><Caixa p={[0, 0.95, 0.07]} t={[2.3, 1.6, 0.03]} m={mat('#c8d6f6', 0.15, 0.7)} /></group>
		<Caixa p={[0, 0.43, 0]} t={[1.9, 0.86, 1.4]} m={mat('#3d5184', 0.08, 0.8)} />
	</group>
);
export const Depois: React.FC<{s: number; T: D}> = ({s, T}) => {
	const onde = s < T.omundo ? 0 : s < T.ele2 ? 1 : s < T.amaq ? 2 : 3, abre = eo((s - T.nao + 0.1) / 0.5), sol = eio((s - T.pode) / 1.5), duv = eo((s - T.duvida + 0.2) / 0.35), luzP = eo((s - T.eleteve + 0.1) / 0.4);
	return (
		<group>
			<hemisphereLight args={['#86a8ff', '#141c38', onde === 2 ? 0.2 : 0.7]} />
			{onde === 0 && <group>
				<directionalLight position={[-6, 6, 6]} intensity={0.9} color="#9fbcff" /><pointLight position={[0, 3.6, 0.7]} intensity={24} distance={9} color="#ffdc98" /><pointLight position={[XMED, 3.8, 1.4]} intensity={24} distance={9} color="#ffdc98" /><pointLight position={[-3, 2, 3]} intensity={9} distance={8} color="#4f8bff" />
				<Sala w={9} z={-4} h={6} prof={14} />
				<Lampada pos={[0, 4.2, 0.3]} bal={Math.sin(s * 1.7) * 0.05} />
				<Oficial pos={[0, 0.02, -0.9]} esc={1.15} s={s} dir={APOIO} esq={APOIO} aflito={0.8} cabeca={[0.06, 0.16 * Math.sin(s * 1.6), 0]} olhar={[Math.sin(s * 2.4), 0]} quepe={false} senta />
				<Caixa p={[0, 1.02, 0.15]} t={[3, 0.1, 1.3]} m={mat('#54699e', 0.08, 0.5)} />{[-1.3, 1.3].map((x) => <Caixa key={x} p={[x, 0.5, 0.15]} t={[0.1, 1, 1.1]} m={mat('#33466f', 0.06)} />)}
				<Quepe0 pos={[0.95, 1.1, 0.1]} />{[0, 1, 2].map((i) => <Caixa key={i} p={[-0.8 + i * 0.05, 1.08 + i * 0.015, 0.25]} r={[0, 0.2 + i * 0.12, 0]} t={[0.5, 0.012, 0.66]} m={mat('#dfe8ff', 0.2)} />)}
				{/* quem pergunta: de costas */}
				{[-1.35, 1.35].map((x, i) => <Oficial key={x} pos={[x, 0, 1.95]} rot={Math.PI - x * 0.28} esc={1.12} s={s} i={i + 1} cor="#5a6da0" cabeca={[0, 0, Math.sin(s * 3 + i * 2) * 0.05]} dir={i ? SOLTO : {o: [-1.1 + Math.sin(s * 6) * 0.12, 0, -0.1], c: -0.5}} esq={SOLTO} />)}
				<group position={[XMED, 0, 0]}><mesh rotation={[-Math.PI / 2, 0, 0]} material={mat('#101d44', 0.1, 0.6)}><planeGeometry args={[16, 16]} /></mesh><Caixa p={[0, 3, -4]} t={[16, 7, 0.3]} m={conc()} /><Lampada pos={[0, 5, 0]} /><Porta k={abre} /></group>
				<Poeira s={s} /><Poeira s={s} c={[XMED, 0, 0]} cor="#ffe0a0" />
			</group>}
			{onde === 1 && <group position={[XJOR, 0, 0]}>
				<directionalLight position={[-4, 7, 8]} intensity={1.7} color="#eaf1ff" /><pointLight position={[2.6, 3, 3]} intensity={16} distance={10} color="#ffcf60" /><pointLight position={[-3, 1, 1]} intensity={16} distance={10} color="#4f8bff" />
				<Brilho pos={[0, 2.4, -7]} tam={15} cor={COBALTO} op={0.5} /><mesh rotation={[-Math.PI / 2, 0, 0]} material={mat('#101d44', 0.1, 0.6)}><planeGeometry args={[60, 40]} /></mesh><gridHelper args={[60, 40, '#2a5cd0', '#1c3a86']} position={[0, 0.01, 0]} />
				{[[0, 2.2, 0.6, 0, 1.15], [-1.75, 1.7, -1.0, 0.12, 1], [1.85, 1.9, -1.2, 0.2, 1], [-1.2, 4.0, -2.4, 0.34, 1], [1.4, 4.2, -2.8, 0.44, 1], [-3.4, 3.2, -4, 0.3, 1], [3.6, 3.4, -4.4, 0.5, 1], [0.2, 5.8, -4.8, 0.6, 1]].map(([x, y, z, d, e], i) => { const k = eo((s - T.omundo - d) / 0.55); return k > 0.01 && <Jornal key={i} i={0} p={[x, lerp(9, y, k) + Math.sin(s * 1.5 + i) * 0.06, z]} r={[0.02, (i % 2 ? 0.28 : -0.22) * (i ? 1 : 0.3) + (1 - k) * 6, (i % 2 ? -0.07 : 0.06)]} e={e} />; })}
				<Poeira s={s} />
			</group>}
			{onde === 2 && <group position={[XTER, 0, 0]}>
				<Estrelas centro={[0, 0, 0]} /><Globo pos={[0, 0, 0]} r={3} s={s} sol={[lerp(3.4, 4.6, sol), lerp(1.2, 3.0, sol), lerp(-6, -1.4, sol)]} lon={28} tilt={0.62} gira={0.05} nuvens={0.75} />
				<Estrela pos={[lerp(5, 8.5, sol), lerp(2.2, 7.4, sol), -26]} r={1.5} s={s} k={0.6 + 0.4 * sol} />
				{/* a guerra que não aconteceu: arcos que se desfazem */}
				{Array.from({length: 7}).map((_, i) => { const k = 1 - eio((s - T.evitado + 0.2 - i * 0.05) / 0.6); return k > 0.02 && <mesh key={i} rotation={[0.5 + i * 0.35, i * 0.8, i * 0.5]}><torusGeometry args={[3.35 + (i % 3) * 0.12, 0.014, 6, 90, 2.1 * k]} /><meshBasicMaterial color={new THREE.Color(ALERTA).multiplyScalar(1.8)} toneMapped={false} fog={false} /></mesh>; })}
			</group>}
			{onde === 3 && <group position={[XMAQ, 0, 0]}>
				<directionalLight position={[-3, 6, 7]} intensity={1.1} color="#dfe8ff" /><pointLight position={[-0.4, 3, 2.8]} intensity={15} distance={8} color="#ff3a28" /><pointLight position={[8.2, 3, 1.8]} intensity={22 * luzP} distance={9} color="#ffcf50" /><pointLight position={[5.4, 2.6, -1.6]} intensity={20 * luzP} distance={8} color="#ffb030" />
				<mesh rotation={[-Math.PI / 2, 0, 0]} position={[3, 0, 0]} material={mat('#101d44', 0.1, 0.6)}><planeGeometry args={[60, 40]} /></mesh><Caixa p={[3, 3.5, -3.4]} t={[40, 8, 0.3]} m={conc()} />
				<Monitor pos={[0, 2.5, 0]} esc={1.2} s={s} id="cert" texto={['5', 'MÍSSEIS']} cor={ALERTA} /><Console pos={[0, 0.3, 0.5]} w={3.4} s={s} alerta={1} sd={4} />{[-2.4, 2.4].map((x, i) => <Armario key={x} pos={[x, 0, -1.4]} s={s} alerta={0.9} sd={i + 3} h={3.9} />)}
				<Oficial pos={[7, 0, 0]} esc={1.25} s={s} dir={SOLTO} esq={QUEIXO} aflito={0.25} cabeca={[-0.05, -0.15, 0.08]} olhar={[-0.6, 0.6]} />
				<Brilho pos={[7, 2.4, -2.6]} tam={8 * luzP} cor={SOL} op={0.5} /><Interroga pos={[7.05, 3.15, -0.5]} esc={0.0001 + 0.95 * duv} s={s} f={1.5} />
				<Poeira s={s} c={[6, 0, 0]} cor="#ffe0a0" />
			</group>}
		</group>
	);
};
const Quepe0: React.FC<{pos: V3}> = ({pos}) => <group position={pos} rotation={[0, 0.5, 0]}><mesh position={[0, 0.05, 0]} material={mat('#2f7bea', 0.3, 0.6)}><cylinderGeometry args={[0.24, 0.24, 0.1, 30]} /></mesh><mesh geometry={gCopa} position={[0, 0.09, 0]} material={mat('#7d7f58', 0.08, 0.85)} /><mesh position={[0, 0.02, 0.1]} material={mat('#0d1018', 0.03, 0.2)}><cylinderGeometry args={[0.25, 0.26, 0.02, 26]} /></mesh></group>;
const gCopa = perfil([[0.24, 0], [0.35, 0.11], [0.35, 0.14], [0, 0.19]], 30);

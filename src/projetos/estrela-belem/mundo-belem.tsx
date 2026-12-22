// estrela-belem · mundo 1: o deserto, a caravana, Belém e a estrela. Abre, reaparece no capítulo 5 e fecha o vídeo.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Brilho, D, L, Particulas, V3, eio, eo, lerp, rnd} from '../seca-1877/base';
import {AZUL, Astro, Camelo, Medida, OURO, Ovelha, Pessoa, useShader, VIOLETA} from './kit';

export const VILA: V3 = [6, 0, -100];
export const ESTRELA: V3 = [6, 40, -95];
const est: V3 = [6, 0, -76]; // estábulo
export const dunas = (x: number, z: number) => {
	const crista = Math.pow(1 - Math.abs(Math.sin(x * 0.034 + z * 0.05 + Math.sin(z * 0.03) * 0.8)), 2) * 3.4;
	const h = crista + 1.3 * Math.sin(x * 0.07 + 1) * Math.cos(z * 0.06) + 0.35 * Math.sin(x * 0.21 + z * 0.17);
	return h * L((Math.hypot(x - VILA[0], (z - VILA[2] + 6) * 0.9) - 28) / 26);
};
const DIR = [0.8, -0.6];
// estrela: chega andando (u<0 e gancho), desacelera e para sobre Belém
export const estrelaEm = (u: number, para: number): V3 => {
	const v = 6.2, x0 = -17;
	if (u <= 0) return [x0 + v * u, 38.2 + u * 0.3, ESTRELA[2]];
	const t = L(u / para), h = para, t2 = t * t, t3 = t2 * t;
	const hm = (a: number, va: number, b: number) => (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * h * va + (-2 * t3 + 3 * t2) * b;
	return [hm(x0, v, ESTRELA[0]), hm(38.2, 0.3, ESTRELA[1]), ESTRELA[2]];
};

const Chao: React.FC<{luz: V3; forca: number; fog: string; dens: number}> = ({luz, forca, fog, dens}) => {
	const geo = useMemo(() => {
		const g = new THREE.PlaneGeometry(320, 300, 260, 250).rotateX(-Math.PI / 2).translate(0, 0, -90), p = g.attributes.position;
		for (let i = 0; i < p.count; i++) p.setY(i, dunas(p.getX(i), p.getZ(i)));
		g.computeVertexNormals();
		return g;
	}, []);
	const mat = useShader(`uniform vec3 uS,uFog; uniform float uF,uD; varying vec3 vW; varying vec3 vN;
		void main(){ vec3 n=normalize(vN); float on=sin(vW.x*5.+sin(vW.z*1.7)*1.4+vW.z*3.2)*.5+.5; n=normalize(n+vec3(.13*(on-.5),0.,.08*(on-.5)));
		vec3 ls=normalize(uS-vW); float a=max(dot(n,ls),0.); float lua=max(dot(n,normalize(vec3(-.75,.45,.35))),0.);
		vec3 c=vec3(.055,.04,.11)+vec3(.26,.25,.52)*pow(lua,1.6)*.75+vec3(1.,.72,.36)*pow(a,2.2)*uF*.62;
		float d=distance(cameraPosition,vW); float l=abs(fract(vW.y*1.15)-.5)/max(fwidth(vW.y*1.15),1e-4); float linha=(1.-min(l/1.3,1.))*step(.12,vW.y)*(1.-smoothstep(20.,85.,d)); c+=vec3(.5,.36,1.)*linha*.13;
		float br=step(.9965,fract(sin(dot(floor(vW.xz*9.),vec2(12.9,78.2)))*43758.5)); c+=vec3(1.,.85,.6)*br*.5*(1.-smoothstep(6.,34.,d));
		float f=1.-exp(-uD*uD*d*d); gl_FragColor=vec4(mix(c,uFog,f),1.); }`, {uS: luz, uF: forca, uFog: fog, uD: dens});
	return <mesh geometry={geo} material={mat} frustumCulled={false} />;
};

type Casa = {x: number; z: number; l: number; h: number; p: number; cup: boolean; esc: number};
const CASAS: Casa[] = [];
for (let i = 0; CASAS.length < 46 && i < 400; i++) {
	const a = rnd(i, 1) * Math.PI * 2, r = 9 + Math.sqrt(rnd(i, 2)) * 21, x = Math.cos(a) * r * 1.05, z = Math.sin(a) * r * 0.72;
	const l = 3.4 + rnd(i, 3) * 2.6, p = 3.4 + rnd(i, 4) * 2;
	if (z > 6 && Math.abs(x) < 11) continue; // clareira do estábulo
	if (CASAS.some((c) => Math.abs(c.x - x) < (c.l + l) / 2 + 0.2 && Math.abs(c.z - z) < (c.p + p) / 2 + 0.2)) continue;
	CASAS.push({x, z, l, p, h: 2.8 + rnd(i, 5) * 3.2 + (z < 0 ? 1.4 : 0), cup: rnd(i, 6) > 0.68, esc: rnd(i, 7)});
}
const Vila: React.FC<{s: number}> = ({s}) => (
	<group position={VILA}>
		{CASAS.map((c, i) => {
			const cor = ['#8f7a78', '#7d6d80', '#9c8674', '#74687e'][i % 4];
			const m = <meshStandardMaterial color={cor} roughness={0.95} />;
			const pisca = 0.85 + 0.15 * Math.sin(s * 6 + i * 2);
			const frente = c.p / 2 + 0.02;
			return (
				<group key={i} position={[c.x, 0, c.z]}>
					<mesh position={[0, c.h / 2, 0]}><boxGeometry args={[c.l, c.h, c.p]} />{m}</mesh>
					{[[0, c.p / 2 - 0.1, c.l, 0.2], [0, -c.p / 2 + 0.1, c.l, 0.2], [c.l / 2 - 0.1, 0, 0.2, c.p], [-c.l / 2 + 0.1, 0, 0.2, c.p]].map(([x, z, a, b], j) => <mesh key={j} position={[x, c.h + 0.2, z]}><boxGeometry args={[a, 0.42, b]} />{m}</mesh>)}
					{c.cup && <mesh position={[0, c.h, 0]}><sphereGeometry args={[Math.min(c.l, c.p) * 0.36, 22, 12, 0, 6.3, 0, 1.57]} />{m}</mesh>}
					{/* vigas aparentes, porta em arco e janelas acesas */}
					{[-0.32, -0.11, 0.11, 0.32].map((x) => <mesh key={x} position={[x * c.l, c.h - 0.35, frente + 0.12]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.06, 0.06, 0.4, 6]} /><meshStandardMaterial color="#3d2a26" /></mesh>)}
					<mesh position={[-c.l * 0.22, 0.75, frente]}><planeGeometry args={[0.8, 1.5]} /><meshBasicMaterial color={i % 3 ? '#1a1018' : [1.2 * pisca, 0.62 * pisca, 0.2]} toneMapped={false} /></mesh>
					<mesh position={[-c.l * 0.22, 1.5, frente]}><circleGeometry args={[0.4, 16, 0, Math.PI]} /><meshBasicMaterial color={i % 3 ? '#1a1018' : [1.2 * pisca, 0.62 * pisca, 0.2]} toneMapped={false} /></mesh>
					{[0.2, 0.36].map((x, j) => (c.esc > 0.25 || j === 0) && <mesh key={x} position={[c.l * x, c.h * 0.62, frente]}><planeGeometry args={[0.42, 0.62]} /><meshBasicMaterial color={[1.75 * pisca, 0.95 * pisca, 0.32]} toneMapped={false} /></mesh>)}
				</group>
			);
		})}
	</group>
);

export const Palmeira: React.FC<{pos: V3; h: number; s: number; i: number}> = ({pos, h, s, i}) => {
	const folha = useMemo(() => {
		const g = new THREE.PlaneGeometry(2.9, 0.62, 12, 2).translate(1.45, 0, 0).rotateX(-Math.PI / 2), p = g.attributes.position;
		for (let k = 0; k < p.count; k++) {
			const x = p.getX(k) / 2.9, z = p.getZ(k);
			p.setXYZ(k, p.getX(k), 0.75 * Math.sin(x * 2.1) - x * x * 1.7 - Math.abs(z) * 0.5, z * Math.sin(Math.min(1, x * 1.05) * Math.PI) * 1.2);
		}
		g.computeVertexNormals();
		return g;
	}, []);
	const v = Math.sin(s * 1.1 + i) * 0.04;
	return (
		<group position={pos} rotation={[0, i, (rnd(i, 3) - 0.5) * 0.18]}>
			<mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.13, 0.24, h, 9]} /><meshStandardMaterial color="#5c4238" roughness={1} flatShading /></mesh>
			{Array.from({length: 10}).map((_, k) => <mesh key={k} geometry={folha} position={[0, h, 0]} rotation={[0, k * 0.63, v + (k % 2) * 0.22]}><meshStandardMaterial color="#2f6a58" roughness={0.8} side={THREE.DoubleSide} emissive="#1c5a48" emissiveIntensity={0.25} /></mesh>)}
		</group>
	);
};

const Estabulo: React.FC<{s: number; luz: number}> = ({s, luz}) => {
	const mad = <meshStandardMaterial color="#6a4836" roughness={0.95} />;
	const f = 0.9 + 0.1 * Math.sin(s * 7);
	return (
		<group position={est}>
			{[[-3, 1.4], [3, 1.4], [-3, -2], [3, -2]].map(([x, z], i) => <mesh key={i} position={[x, 1.7, z]}><cylinderGeometry args={[0.14, 0.17, 3.4, 9]} />{mad}</mesh>)}
			<mesh position={[0, 1.6, -2.1]}><boxGeometry args={[6.2, 3.2, 0.14]} /><meshStandardMaterial color="#7a5238" roughness={0.95} /></mesh>
			{Array.from({length: 9}).map((_, i) => <mesh key={i} position={[-2.8 + i * 0.7, 1.6, -2.0]}><boxGeometry args={[0.05, 3.2, 0.06]} /><meshStandardMaterial color="#3a261c" /></mesh>)}
			{/* telhado de palha em duas águas */}
			{[-1, 1].map((d) => <mesh key={d} position={[d * 1.95, 4.15, -0.3]} rotation={[0, 0, -d * 0.42]}><boxGeometry args={[4.4, 0.26, 4.8]} /><meshStandardMaterial color="#b08a4e" roughness={1} flatShading /></mesh>)}
			{Array.from({length: 40}).map((_, i) => <mesh key={i} position={[(i / 39 - 0.5) * 7.6, 4.92 - Math.abs(i / 39 - 0.5) * 3.45, 2.12]} rotation={[0.3, 0, (rnd(i, 2) - 0.5) * 0.5]}><coneGeometry args={[0.055, 0.55, 5]} /><meshStandardMaterial color="#d0a660" /></mesh>)}
			{/* manjedoura com palha e luz */}
			<group position={[0, 0, -0.3]}>
				{[-1, 1].map((d) => <mesh key={d} position={[0, 0.55, d * 0.24]} rotation={[d * 0.45, 0, 0]}><boxGeometry args={[1.25, 0.5, 0.06]} />{mad}</mesh>)}
				{[-0.5, 0.5].map((x) => [-1, 1].map((d) => <mesh key={`${x}${d}`} position={[x, 0.28, 0]} rotation={[d * 0.5, 0, 0]}><boxGeometry args={[0.08, 0.75, 0.08]} />{mad}</mesh>))}
				{Array.from({length: 30}).map((_, i) => <mesh key={i} position={[(rnd(i, 1) - 0.5) * 1.2, 0.72 + rnd(i, 2) * 0.1, (rnd(i, 3) - 0.5) * 0.45]} rotation={[rnd(i, 4) * 2, rnd(i, 5) * 3, 1.3]}><cylinderGeometry args={[0.012, 0.012, 0.5, 4]} /><meshStandardMaterial color="#ffd88a" emissive="#ffb84a" emissiveIntensity={0.7} /></mesh>)}
				<Brilho pos={[0, 0.95, 0.1]} tam={3.4 + luz * 2.4} cor={OURO} op={(0.5 + 0.35 * luz) * f} />
			</group>
			<pointLight position={[0, 1.9, 0.6]} intensity={(26 + 40 * luz) * f} distance={20} color="#ffc070" />
			<Pessoa pos={[-1.15, 0, -0.6]} rot={1.25} esc={0.98} cor="#46679c" cor2="#6f9ad8" chapeu="veu" incl={0.24} dir={[-0.9, 0, -0.2]} esq={[-0.9, 0, 0.2]} />
			<Pessoa pos={[1.25, 0, -0.75]} rot={-1.2} esc={1.08} cor="#7a5a3a" cor2="#b89468" chapeu="veu" incl={0.16} dir={[-0.5, 0, 0.1]} esq={[-0.7, 0, 0]} />
			<Ovelha pos={[2.5, 0, 1.5]} rot={2.6} s={s} /><Ovelha pos={[-2.7, 0, 1.9]} rot={0.5} s={s + 1} /><Ovelha pos={[3.7, 0, 2.7]} rot={2.2} s={s + 2} />
		</group>
	);
};

const REIS: {manta: string; cor: string; cor2: string; ch: 'turbante' | 'coroa'; pele: string; camelo: string}[] = [
	{manta: '#7a3fd0', cor: '#6a35d0', cor2: '#c9a2ff', ch: 'coroa', pele: '#a87650', camelo: '#c0966a'},
	{manta: '#138a96', cor: '#0f8f9e', cor2: '#8ff0e4', ch: 'turbante', pele: '#5a3826', camelo: '#a87e56'},
	{manta: '#b8325e', cor: '#c02a55', cor2: '#ffc0d0', ch: 'turbante', pele: '#8a5a3c', camelo: '#b88c5e'},
];

// u = tempo local do deserto (0 no primeiro quadro; no fim do vídeo vai de negativo até 0: último quadro = primeiro)
export const Belem: React.FC<{s: number; T: D; fog: string; dens: number; modo: 'gancho' | 'noite' | 'cta'}> = ({s, T, fog, dens, modo}) => {
	const u = modo === 'cta' ? s - T.fim : modo === 'gancho' ? s : 99;
	const v = modo === 'cta' ? u : s; // no fim, relógio que chega a zero: último quadro = primeiro
	const pe = modo === 'noite' ? ESTRELA : estrelaEm(u, T.para);
	const parou = modo === 'cta' ? 0 : modo === 'noite' ? 1 : eo((s - T.para + 0.1) / 0.6);
	const milagre = modo === 'noite' ? eio((s - T.milagre) / 0.9) : 0;
	const mede = modo === 'gancho' ? eo((s - T.astronomia) / 0.7) * L((T.luz + 0.35 - s) / 0.4) : modo === 'noite' ? eo((s - T.astro) / 0.6) * L((T.milagre + 0.3 - s) / 0.5) : 0;
	const luzN = modo === 'gancho' ? eo((s - T.luz) / 0.4) : 0;
	const perto = modo === 'noite' ? L(1 - (s - T.milagre - 1.2) / 1.4) : modo === 'cta' ? 1 : L(1 - (s - T.luz - 0.6) / 2);
	const rastro = Array.from({length: 26});
	const feixe = parou * (0.34 + 0.5 * milagre) * (modo === 'noite' ? 1 : 0.8);
	return (
		<group>
			<hemisphereLight args={['#7a7ae0', '#3a2440', 0.75]} />
			<directionalLight position={[-60, 40, 50]} intensity={1.5} color="#a9b4ff" />
			<directionalLight position={[pe[0], pe[1], pe[2]]} intensity={2.2 + milagre} color="#ffd890" />
			<Chao luz={[pe[0], pe[1] * 0.7, pe[2]]} forca={0.75 + 0.35 * parou} fog={fog} dens={dens} />
			<Vila s={v} />
			<Estabulo s={v} luz={milagre} />
			{[[-9, -73, 6.5], [-12, -77, 5], [17, -72, 6], [20.5, -75, 7.4], [-20, -84, 6.6], [31, -88, 6], [-3, -62, 4.6]].map(([x, z, h], i) => <Palmeira key={i} pos={[x, dunas(x, z), z]} h={h} s={v} i={i + 1} />)}
			{/* a estrela com rastro de poeira de luz enquanto anda */}
			{modo !== 'noite' && rastro.map((_, i) => {
				const p = estrelaEm(u - 0.07 * (i + 1), T.para), q = estrelaEm(u, T.para), d = Math.abs(q[0] - p[0]);
				return d > 0.25 ? <Brilho key={i} pos={[p[0], p[1] - 0.1 * i, p[2] - 0.5]} tam={6.2 * (1 - i / 27)} cor={i % 2 ? OURO : '#ffb0e0'} op={0.4 * (1 - i / 26)} /> : null;
			})}
			<Astro pos={pe} tam={lerp(30, 46, Math.max(parou * 0.35, luzN)) * lerp(0.55, 1, perto)} s={v} />
			<Medida pos={[pe[0], pe[1], pe[2] - 0.5]} r={modo === 'noite' ? 9.5 : 6.4} s={s} k={mede} cor={modo === 'noite' ? AZUL : VIOLETA} />
			{/* luz que desce sobre o lugar */}
			{feixe > 0.01 && <Feixe de={ESTRELA} para={[est[0], 0, est[2]]} op={feixe} s={s} largo={lerp(4.6, 6.5, milagre)} />}
			{modo !== 'noite' && REIS.map((r, i) => {
				const an = u * 1.35 - i * 4.9, x = 2.4 + DIR[0] * an, z = -13 + DIR[1] * an;
				const y = dunas(x, z), y2 = dunas(x + DIR[0], z + DIR[1]), y0 = dunas(x - DIR[0], z - DIR[1]);
				return (
					<Camelo key={i} pos={[x, (y + y2 + y0) / 3 - 0.02, z]} rot={Math.atan2(0.6, 0.8)} inclZ={Math.atan((y2 - y0) / 2)} fase={u * 4.1 + i * 1.9} manta={r.manta} cor={r.camelo}>
						<Pessoa pos={[0, 0, 0]} esc={0.95} cor={r.cor} cor2={r.cor2} chapeu={r.ch} pele={r.pele} capa dir={[-0.75, 0, -0.15]} esq={i === 0 && modo === 'gancho' ? [-0.75 - 1.75 * eo((s - T.para) / 0.5), 0, 0.15] : [-0.75, 0, 0.15]} />
					</Camelo>
				);
			})}
			{modo === 'noite' && (
				<>
					{REIS.map((r, i) => <Pessoa key={i} pos={[est[0] + [-1.9, 0.15, 2.0][i], 0, est[2] + [5.0, 6.0, 4.9][i]]} rot={Math.PI + [-0.25, 0, 0.3][i]} esc={1.08} incl={0.1 + 0.16 * milagre} cor={r.cor} cor2={r.cor2} chapeu={r.ch} pele={r.pele} capa presente={[OURO, '#b7f0e6', '#ffb0c8'][i]} dir={[-1.05, 0, -0.25]} esq={[-1.05, 0, 0.25]} />)}
					{REIS.slice(0, 2).map((r, i) => <Camelo key={i} pos={[est[0] + [-6.6, 7.2][i], 0, est[2] + [2.4, 1.6][i]]} rot={[-0.35, Math.PI + 0.4][i]} fase={s * 0.7 + i} anda={0.12} manta={r.manta} cor={r.camelo} />)}
				</>
			)}
			<Particulas s={v} n={130} caixa={modo === 'noite' ? [[-6, 0.4, -84], [18, 34, -56]] : [[-16, 0.4, -40], [16, 12, 6]]} cor={OURO} tam={0.13} vel={modo === 'noite' ? [0.1, -0.7, 0] : [0.8, 0.15, 0]} op={0.65} />
		</group>
	);
};

export const Feixe: React.FC<{de: V3; para: V3; op: number; s: number; largo: number; cor?: string}> = ({de, para, op, s, largo, cor = OURO}) => {
	const mat = useShader(`uniform vec3 uC; uniform float uO,uT; varying vec2 vU; varying vec3 vN; varying vec3 vW;
		void main(){ vec3 v=normalize(cameraPosition-vW); float m=pow(abs(dot(normalize(vN),v)),2.2); float r=.75+.25*sin(vU.x*44.+uT*1.2)*sin(vU.x*17.-uT*.7); gl_FragColor=vec4(uC*m*r*uO*(.35+.65*vU.y),1.); }`,
	{uC: cor, uO: op * 0.62, uT: s}, {transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false});
	const d = new THREE.Vector3(de[0] - para[0], de[1] - para[1], de[2] - para[2]), c = d.length();
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
	return <group position={para} quaternion={q}><mesh material={mat} position={[0, c / 2, 0]}><cylinderGeometry args={[0.25, largo, c, 48, 1, true]} /></mesh></group>;
};

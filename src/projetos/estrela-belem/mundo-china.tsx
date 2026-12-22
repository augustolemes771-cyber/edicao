// estrela-belem · capítulo 2 (a torre do astrônomo na China e a "estrela vassoura") e capítulo 3 (a nova).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Brilho, D, L, Particulas, V3, brilhoTex, chave, eio, eo, lerp, rnd} from '../seca-1877/base';
import {Astro, Cometa, Pessoa, RUIDO, useShader} from './kit';
import {Armilar} from './mundo-planetas';

const TOPO = 10;
export const cometaChina = (s: number, T: D): V3 => [chave(s, [[T.cap2, -13], [T.cometa, 9]]), chave(s, [[T.cap2, 49], [T.cometa, 58]]), -130];

const TELHA = new THREE.LatheGeometry(([[0.02, 1], [0.2, 0.62], [0.5, 0.28], [0.82, 0.08], [1, 0.02], [1.13, 0.1], [1.12, 0.04], [0.98, -0.06], [0.3, -0.04]] as const).map(([x, y]) => new THREE.Vector2(x, y)), 4, Math.PI / 4).toNonIndexed();
TELHA.computeVertexNormals();
const Telhado: React.FC<{y: number; l: number; h: number}> = ({y, l, h}) => (
	<group position={[0, y, 0]}>
		<mesh geometry={TELHA} scale={[l, h, l]}><meshStandardMaterial color="#27526a" roughness={0.6} emissive="#1c5a78" emissiveIntensity={0.3} side={THREE.DoubleSide} /></mesh>
		{[0, 1, 2, 3].map((i) => {
			const a = Math.PI / 4 + (i * Math.PI) / 2;
			return <group key={i} position={[Math.sin(a) * l * 1.1, h * 0.05, Math.cos(a) * l * 1.1]}><mesh position={[0, -0.42, 0]} scale={[1, 0.85, 1]}><sphereGeometry args={[0.24, 14, 10]} /><meshBasicMaterial color={[2.1, 0.42, 0.2]} toneMapped={false} /></mesh><Brilho pos={[0, -0.42, 0]} tam={1.8} cor="#ff5a30" op={0.55} /></group>;
		})}
	</group>
);
const Pagode: React.FC<{pos: V3; n: number; l: number}> = ({pos, n, l}) => (
	<group position={pos}>
		{Array.from({length: n}).map((_, i) => {
			const w = l * (1 - i * 0.13), y = i * 3;
			return (
				<group key={i} position={[0, y, 0]}>
					<mesh position={[0, 1.1, 0]}><boxGeometry args={[w * 1.15, 2.2, w * 1.15]} /><meshStandardMaterial color="#7c3230" roughness={0.8} /></mesh>
					{[-0.38, -0.13, 0.13, 0.38].map((x) => <mesh key={x} position={[x * w * 1.15, 1, w * 0.58]}><planeGeometry args={[w * 0.17, 1.2]} /><meshBasicMaterial color={[1.7, 0.95, 0.35]} toneMapped={false} /></mesh>)}
					{[-0.5, -0.25, 0, 0.25, 0.5].map((x) => <mesh key={x} position={[x * w * 1.15, 1.1, w * 0.6]}><cylinderGeometry args={[0.08, 0.08, 2.2, 8]} /><meshStandardMaterial color="#c0452e" /></mesh>)}
					<Telhado y={2.25} l={w} h={i === n - 1 ? 2.2 : 1.3} />
				</group>
			);
		})}
		<mesh position={[0, n * 3 + 1.9, 0]}><coneGeometry args={[0.13, 1.5, 8]} /><meshStandardMaterial color="#ffd36b" emissive="#ffb030" emissiveIntensity={0.9} /></mesh>
	</group>
);
// serras em camadas, clareando com a distância (pintura de nanquim)
const Serra: React.FC<{z: number; alt: number; cor: string; sd: number}> = ({z, alt, cor, sd}) => {
	const geo = useMemo(() => {
		const f = new THREE.Shape(), W = 170;
		f.moveTo(-W, -20);
		for (let x = -W; x <= W; x += 1.5) f.lineTo(x, alt * (0.35 + 0.65 * Math.pow(Math.abs(Math.sin(x * 0.031 + sd) * Math.cos(x * 0.013 + sd * 2)), 0.8)) + Math.sin(x * 0.21 + sd) * alt * 0.05 + Math.sin(x * 0.6 + sd) * alt * 0.018);
		f.lineTo(W, -20);
		return new THREE.ShapeGeometry(f);
	}, [alt, sd]);
	const mat = useShader('uniform vec3 uC,uB; uniform float uA; varying vec3 vP; void main(){ float k=smoothstep(-2.,uA,vP.y); gl_FragColor=vec4(mix(uB,uC,k),1.); }', {uC: cor, uB: '#2f4a72', uA: alt});
	return <mesh geometry={geo} material={mat} position={[0, 0, z]} />;
};

export const China: React.FC<{s: number; T: D}> = ({s, T}) => {
	const pc = cometaChina(s, T), k = eo((s - T.cap2 - 0.1) / 1.1);
	const verm = <meshStandardMaterial color="#b83a2a" roughness={0.6} emissive="#8a2018" emissiveIntensity={0.25} />, tij = <meshStandardMaterial color="#6a6684" roughness={0.95} />;
	const perto = L((s - T.provavel) / 1.4);
	return (
		<group>
			<hemisphereLight args={['#7fb0f0', '#2a2038', 0.85]} />
			<directionalLight position={[pc[0], pc[1], pc[2]]} intensity={2.3} color="#bfe6ff" />
			<directionalLight position={[20, 30, 40]} intensity={0.9} color="#a9b4ff" />
			<Serra z={-118} alt={27} cor="#1c3560" sd={1.2} /><Serra z={-95} alt={19} cor="#152848" sd={3.1} /><Serra z={-74} alt={11} cor="#0f1c36" sd={5.3} />
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, -40]}><planeGeometry args={[320, 160]} /><meshStandardMaterial color="#1a2a48" roughness={1} /></mesh>
			<Pagode pos={[-13, 0, -38]} n={5} l={4.2} /><Pagode pos={[12, 0, -46]} n={4} l={4.4} /><Pagode pos={[1.5, 0, -58]} n={3} l={5} />
			{Array.from({length: 16}).map((_, i) => <Pagode key={i} pos={[(rnd(i, 1) - 0.5) * 78, 0, -30 - rnd(i, 2) * 38]} n={1} l={2 + rnd(i, 3)} />)}
			{/* a torre */}
			<mesh position={[0, 4.6, 0]} rotation={[0, Math.PI / 4, 0]}><cylinderGeometry args={[6.2, 8, 9.2, 4]} />{tij}</mesh>
			{Array.from({length: 9}).map((_, i) => <mesh key={i} position={[0, 0.8 + i, 0]} rotation={[0, Math.PI / 4, 0]}><cylinderGeometry args={[7.86 - i * 0.196, 7.88 - i * 0.196, 0.07, 4, 1, true]} /><meshStandardMaterial color="#3a3754" /></mesh>)}
			<mesh position={[0, 9.6, 0]}><boxGeometry args={[9.8, 0.8, 9.8]} /><meshStandardMaterial color="#857fa0" roughness={0.9} /></mesh>
			{([[0, -4.6, 0], [4.6, 0, Math.PI / 2], [-4.6, 0, Math.PI / 2]] as V3[]).map(([x, z, r], j) => (
				<group key={j} position={[x, TOPO, z]} rotation={[0, r, 0]}>
					{[0.42, 0.86].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[9.2, 0.1, 0.1]} />{verm}</mesh>)}
					{Array.from({length: 9}).map((_, i) => <mesh key={i} position={[-4.6 + i * 1.15, 0.5, 0]}><boxGeometry args={[0.15, 1.05, 0.15]} />{verm}</mesh>)}
				</group>
			))}
			<Pessoa pos={[-1.15, TOPO, -1.6]} rot={Math.PI - 0.35} esc={1.15} cor="#9c2f3c" cor2="#ffce6a" chapeu="chines" pele="#d0a078" dir={[-2.35 - 0.05 * Math.sin(s * 2), 0, -0.1]} esq={[-0.9, 0, 0.15]} />
			<Armilar pos={[2.1, TOPO, -2.3]} esc={1.25} s={s} cor="#c98a3c" />
			{/* mesa baixa com o rolo onde ele anota */}
			<group position={[0.5, TOPO, -0.5]}>
				<mesh position={[0, 0.5, 0]}><boxGeometry args={[1.7, 0.1, 0.8]} /><meshStandardMaterial color="#5a2a22" /></mesh>
				{[-0.75, 0.75].map((x) => <mesh key={x} position={[x, 0.25, 0]}><boxGeometry args={[0.1, 0.5, 0.7]} /><meshStandardMaterial color="#5a2a22" /></mesh>)}
				<mesh position={[0, 0.57, 0]}><boxGeometry args={[1.35, 0.02, 0.55]} /><meshStandardMaterial color="#f2e2ba" emissive="#f2d49a" emissiveIntensity={0.4} /></mesh>
				{[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.6, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.07, 0.07, 0.68, 12]} /><meshStandardMaterial color="#e8c98a" /></mesh>)}
				{Array.from({length: 24}).map((_, i) => s > T.registra - 0.6 + i * 0.06 && <mesh key={i} position={[0.52 - Math.floor(i / 6) * 0.3, 0.585, -0.2 + (i % 6) * 0.08]} rotation={[-Math.PI / 2, 0, rnd(i, 3)]}><planeGeometry args={[0.07, 0.045]} /><meshBasicMaterial color="#2a1420" /></mesh>)}
				<pointLight position={[0.2, 1.4, 0.8]} intensity={12} distance={8} color="#ffb060" />
			</group>
			{[-4.3, 4.3].map((x) => <group key={x} position={[x, TOPO, -4.3]}><mesh position={[0, 1.4, 0]}><cylinderGeometry args={[0.07, 0.07, 2.8, 8]} />{verm}</mesh><mesh position={[0, 2.5 + Math.sin(s * 1.5 + x) * 0.02, 0.35]} scale={[1, 0.85, 1]}><sphereGeometry args={[0.32, 18, 12]} /><meshBasicMaterial color={[2.1, 0.45, 0.2]} toneMapped={false} /></mesh><Brilho pos={[0, 2.5, 0.5]} tam={2.4} cor="#ff5a30" op={0.6} /></group>)}
			<Cometa s={s} pos={pc} cauda={[-0.62, 0.72, -0.1]} comp={44} r={lerp(1.5, 2.1, perto)} k={k} leque={0.2} op={lerp(1, 0.8, perto)} />
			<Particulas s={s} n={140} caixa={[[-20, 2, -40], [20, 30, 8]]} cor="#a8dcff" tam={0.14} vel={[0.7, 0.2, 0]} op={0.6} />
		</group>
	);
};

// ---------------------------------------------------------------- a nova: anã branca que puxa gás da vizinha até acender
export const ANA: V3 = [-3.4, -4, -30];
const GIG: V3 = [6.8, 7.5, -44];
export const Nova: React.FC<{s: number; T: D}> = ({s, T}) => {
	const pop = eo((s - T.acende) / 0.22), cai = eio((s - T.depois + 0.3) / 0.8), forca = pop * (1 - 0.88 * cai);
	const giga = useShader(`${RUIDO} uniform float uT,uB; varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vec3 p=normalize(vP); float f=fbm(p*4.+vec3(0.,uT*.12,0.)); float g=fbm(p*13.-uT*.1); vec3 c=mix(vec3(.65,.07,.03),vec3(1.5,.5,.14),smoothstep(.3,.75,f*.7+g*.4)); float m=max(dot(normalize(vN),normalize(cameraPosition-vW)),0.); c*=.35+.8*pow(m,.55); gl_FragColor=vec4(c+vec3(1.,.8,.5)*uB*.35*pow(1.-m,1.5),1.); }`, {uT: s, uB: forca});
	const disco = useShader(`${RUIDO} uniform float uT,uO; varying vec3 vP; void main(){ float r=length(vP.xy); float k=(r-.5)/4.; if(k<0.||k>1.) discard; float an=atan(vP.y,vP.x)+uT*2.4/(.5+k*1.6); float f=fbm(vec3(cos(an)*3.,sin(an)*3.,k*9.)); vec3 c=mix(vec3(.75,.92,1.6),vec3(1.4,.42,.2),smoothstep(0.,.8,k)); gl_FragColor=vec4(c*(.3+1.5*f)*pow(1.-k,.8)*uO,1.); }`, {uT: s, uO: 0.42 * (1 - 0.75 * pop + 0.45 * cai)}, {transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false});
	const u = Math.max(0, s - T.acende), raio = u > 0 ? 1.5 + 11 * (1 - Math.exp(-u * 1.1)) : 0;
	const casca = useShader(`${RUIDO} uniform float uO,uT; varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ float m=1.-abs(dot(normalize(vN),normalize(cameraPosition-vW))); float f=fbm(normalize(vP)*4.5+uT*.1); gl_FragColor=vec4(mix(vec3(1.,.2,.55),vec3(.2,.5,1.),smoothstep(.3,.65,f))*(pow(m,2.4)*1.1+.07)*(.25+1.7*f*f)*uO,1.); }`, {uO: 0.75 * L(u / 0.15) * (1 - 0.45 * cai), uT: s}, {transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false});
	const jato = useMemo(() => {
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(900 * 3), 3));
		return g;
	}, []);
	const curva = useMemo(() => new THREE.CatmullRomCurve3([[GIG[0] - 4.4, GIG[1] - 3.6, GIG[2] + 3], [2.6, 0.6, -36], [1.2, -4.2, -30], [-1, -6.4, -28]].map((p) => new THREE.Vector3(...(p as V3)))), []);
	const a = jato.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
	for (let i = 0; i < 900; i++) {
		const t = (rnd(i, 1) + s * 0.55) % 1, w = lerp(1.1, 0.25, t);
		curva.getPoint(t, v);
		a.setXYZ(i, v.x + (rnd(i, 2) - 0.5) * w, v.y + (rnd(i, 3) - 0.5) * w, v.z + (rnd(i, 4) - 0.5) * w);
	}
	a.needsUpdate = true;
	return (
		<group>
			<mesh position={GIG} material={giga}><sphereGeometry args={[6, 64, 48]} /></mesh>
			<Brilho pos={[GIG[0], GIG[1], GIG[2] - 3]} tam={30} cor="#ff4a20" op={0.5} />
			<points geometry={jato} frustumCulled={false}><pointsMaterial map={brilhoTex()} color="#ff9a5a" size={0.5} transparent opacity={0.75 * (1 - pop * 0.8)} blending={THREE.AdditiveBlending} depthWrite={false} fog={false} /></points>
			<group position={ANA}>
				<mesh material={disco} rotation={[-1.12, 0.25, 0]}><planeGeometry args={[9.2, 9.2]} /></mesh>
				<mesh><sphereGeometry args={[0.42, 24, 18]} /><meshBasicMaterial color={[1.6, 1.9, 2.4]} toneMapped={false} /></mesh>
				{raio > 0 && <mesh material={casca} scale={raio}><sphereGeometry args={[1, 64, 48]} /></mesh>}
			</group>
			<Astro pos={ANA} tam={6 + 38 * forca} cor="#bfe0ff" s={s} op={1} forca={1.5} />
			<Brilho pos={ANA} tam={10 + 60 * forca} cor="#9fc4ff" op={0.14 + 0.5 * forca} />
			<Particulas s={s} n={300} caixa={[[-24, -26, -60], [24, 28, -4]]} cor="#c9d8ff" tam={0.22} vel={[0.2, 0.4, 0]} op={0.6} />
		</group>
	);
};

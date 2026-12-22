// estrela-belem · final: a madrugada de Natal de hoje, o morro, a cidade com luzinhas e Vênus no leste.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Brilho, D, L, Particulas, V3, eio, eo, lerp, rnd} from '../seca-1877/base';
import {Astro, OURO, Pessoa, RUIDO, useShader} from './kit';
import {Palmeira} from './mundo-belem';

export const VENUS: V3 = [4, 62, -190];
const morro = (x: number, z: number) => 4 * Math.exp(-(x * x + z * z) / 90) + 0.25 * Math.sin(x * 0.5) * Math.cos(z * 0.4);
const LUZES = ['#ff5a4a', '#ffd36b', '#5cf0c0', '#6fd0ff', '#ff8ad0'];

const Casa: React.FC<{i: number; pos: V3; s: number}> = ({i, pos, s}) => {
	const l = 3.2 + rnd(i, 3) * 1.6, h = 2.3 + rnd(i, 4) * 1.6, cor = ['#b86a5a', '#c99a5a', '#6a8aa8', '#a87aa0', '#7aa08a'][i % 5];
	return (
		<group position={pos} rotation={[0, (rnd(i, 5) - 0.5) * 0.5, 0]}>
			<mesh position={[0, h / 2, 0]}><boxGeometry args={[l, h, 3.2]} /><meshStandardMaterial color={cor} roughness={0.9} /></mesh>
			<mesh position={[0, h, 0]} rotation={[0, Math.PI / 4, 0]} scale={[l * 0.86, 1, 2.8]}><coneGeometry args={[0.9, 1.2, 4]} /><meshStandardMaterial color="#7a3a34" roughness={0.9} flatShading /></mesh>
			{[-0.28, 0.24].map((x) => <mesh key={x} position={[x * l, h * 0.52, 1.62]}><planeGeometry args={[0.7, 0.75]} /><meshBasicMaterial color={rnd(i, x * 9) > 0.35 ? [1.7, 1.0, 0.4] : '#26203a'} toneMapped={false} /></mesh>)}
			{Array.from({length: 9}).map((_, k) => { const a = Math.sin(s * 5 + k * 1.7 + i) > -0.3 ? 2 : 0.5; return <mesh key={k} position={[(k / 8 - 0.5) * l, h - 0.05 - Math.abs(Math.sin((k / 8) * Math.PI * 3)) * 0.2, 1.68]}><sphereGeometry args={[0.075, 8, 6]} /><meshBasicMaterial color={new THREE.Color(LUZES[(k + i) % 5]).multiplyScalar(a)} toneMapped={false} /></mesh>; })}
		</group>
	);
};
// árvore de Natal na praça
const Arvore: React.FC<{pos: V3; s: number; esc: number}> = ({pos, s, esc}) => (
	<group position={pos} scale={esc}>
		<mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.2, 0.25, 1, 8]} /><meshStandardMaterial color="#5a3a28" /></mesh>
		{[0, 1, 2, 3].map((i) => <mesh key={i} position={[0, 1.7 + i * 1.05, 0]}><coneGeometry args={[1.7 - i * 0.36, 1.7, 14]} /><meshStandardMaterial color="#1f6a4c" emissive="#12563a" emissiveIntensity={0.45} flatShading /></mesh>)}
		{Array.from({length: 46}).map((_, i) => { const u = i / 46, r = 1.72 * (1 - u * 0.86), a = i * 0.72; return <mesh key={i} position={[Math.cos(a) * r, 1.1 + u * 4.2, Math.sin(a) * r]}><sphereGeometry args={[0.095, 8, 6]} /><meshBasicMaterial color={new THREE.Color(LUZES[i % 5]).multiplyScalar(Math.sin(s * 5 + i * 1.3) > -0.2 ? 2.1 : 0.7)} toneMapped={false} /></mesh>; })}
		<Astro pos={[0, 5.9, 0]} tam={2.6} s={s} />
	</group>
);

export const Venus: React.FC<{s: number; T: D}> = ({s, T}) => {
	const geo = useMemo(() => {
		const g = new THREE.PlaneGeometry(60, 60, 90, 90).rotateX(-Math.PI / 2), p = g.attributes.position;
		for (let i = 0; i < p.count; i++) p.setY(i, morro(p.getX(i), p.getZ(i)));
		g.computeVertexNormals();
		return g;
	}, []);
	const mar = useShader(`${RUIDO} uniform float uT; uniform vec3 uV; varying vec3 vW; void main(){ float d=clamp((-vW.z-40.)/170.,0.,1.); float o=no(vec3(vW.x*.35,vW.z*1.1+uT*1.4,uT*.5)); vec3 c=mix(vec3(.05,.07,.2),vec3(.85,.4,.32),pow(d,1.6)); c+=vec3(1.,.55,.3)*smoothstep(.62,.85,o)*d*.5; float r=exp(-pow((vW.x-uV.x)/(3.+4.*(1.-d)),2.)); c+=vec3(1.,.9,.7)*r*smoothstep(.45,.75,o)*.9; gl_FragColor=vec4(c,1.); }`, {uT: s, uV: VENUS});
	const planeta = useShader(`${RUIDO} uniform float uT,uO; varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vec3 p=normalize(vP); float f=fbm(vec3(p.x*2.+p.y*1.5,p.y*6.,p.z*2.)+uT*.06); vec3 c=mix(vec3(.85,.6,.3),vec3(1.,.95,.8),smoothstep(.3,.7,f)); float l=smoothstep(-.12,.7,dot(vN,normalize(vec3(-.8,-.25,.5)))); float m=1.-max(dot(vN,normalize(cameraPosition-vW)),0.); gl_FragColor=vec4((pow(c,vec3(2.2))*(.03+1.0*l)+vec3(1.,.6,.25)*pow(m,3.)*.35),uO); }`, {uT: s, uO: eio((s - T.venus + 0.45) / 0.45)}, {transparent: true, fog: false});
	const k = eo((s - T.aquela) / 0.5), pl = eio((s - T.venus + 0.45) / 0.5);
	const h = morro(0, 0);
	return (
		<group>
			<hemisphereLight args={['#8a90e8', '#5a3040', 0.95]} />
			<directionalLight position={[10, 14, -60]} intensity={2.6} color="#ffa070" />
			<directionalLight position={[-20, 25, 30]} intensity={0.9} color="#a0a8ff" />
			<mesh geometry={geo}><meshStandardMaterial color="#38514e" roughness={1} /></mesh>
			{Array.from({length: 240}).map((_, i) => { const x = (rnd(i, 1) - 0.5) * 17, z = (rnd(i, 2) - 0.5) * 15 + 1; return Math.hypot(x, z) < 1.4 ? null : <mesh key={i} position={[x, morro(x, z) + 0.13, z]} rotation={[0.2 * Math.sin(s * 2 + i), rnd(i, 3) * 6, 0.2]}><coneGeometry args={[0.035, 0.42, 4]} /><meshStandardMaterial color="#4c7a62" /></mesh>; })}
			<Pessoa pos={[-0.75, h, 0]} rot={Math.PI - 0.1} esc={1.1} cor="#d8483c" cor2="#2c3560" chapeu="cabelo" pele="#8a5a3c" moderno dir={[0.12, 0, 0.2]} esq={[0.1, 0, -0.14]} />
			<Pessoa pos={[0.35, h, 0.05]} rot={Math.PI + 0.1} esc={0.74} cor="#ffc24a" cor2="#3a5a8a" chapeu="cabelo" pele="#a87048" moderno dir={[0.1, 0, 0.1]} esq={[lerp(-0.3, -2.25, eo((s - T.leste + 0.2) / 0.45)), 0, 0.1]} />
			{/* a cidade lá embaixo, entre o morro e o mar */}
			{Array.from({length: 40}).map((_, i) => { const f = Math.floor(i / 10), x = -24 + (i % 10) * 5.3 + (rnd(i, 1) - 0.5) * 1.5; return Math.abs(x - 3) < 2.6 && f < 2 ? null : <Casa key={i} i={i} s={s} pos={[x, 0, -18 - f * 5.6]} />; })}
			<Arvore pos={[3, 0, -20]} s={s} esc={1.15} />
			{[[-7.5, -13, 7], [10, -14, 8], [-15, -16, 7.4], [16, -40, 8], [-11, -41, 8.4]].map(([x, z, hh], i) => <Palmeira key={i} pos={[x, 0, z]} h={hh} s={s} i={i + 2} />)}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.4, -30]}><planeGeometry args={[120, 32]} /><meshStandardMaterial color="#38424e" roughness={1} /></mesh>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, -160]} material={mar}><planeGeometry args={[700, 240]} /></mesh>
			<Brilho pos={[-6, 2, -275]} tam={260} cor="#ff7a3a" op={0.2} />
			<Astro pos={VENUS} tam={lerp(24, 34, k) * lerp(1, 0.5, pl)} cor="#fff0d0" s={s} op={1 - 0.75 * pl} forca={2} />
			{pl > 0 && <><Brilho pos={[VENUS[0], VENUS[1], VENUS[2] - 6]} tam={26} cor={OURO} op={0.55 * pl} /><mesh position={VENUS} material={planeta} rotation={[0.2, s * 0.15, 0.1]}><sphereGeometry args={[4.6, 64, 48]} /></mesh></>}
			<Particulas s={s} n={90} caixa={[[-12, 3, -18], [12, 16, 6]]} cor="#ffd9a0" tam={0.1} vel={[0.4, 0.25, 0]} op={0.6 * L(1 - pl)} />
		</group>
	);
};

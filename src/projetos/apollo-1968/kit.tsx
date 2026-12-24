// apollo-1968 · kit: Terra e solo lunar em shader, nave Apollo, foguete Saturno V, astronauta, câmera e TV de tubo.
// Paleta: azul-noite, cinza lunar, ciano e âmbar.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RUIDO, useShader} from '../estrela-belem/kit';
import {Brilho, L, V3, rnd} from '../seca-1877/base';

export const CIANO = '#5fe3ff';
export const AMBAR = '#ffb45a';
export const LILAS = '#9d8cff';

// ---------------------------------------------------------------- Terra
export const Planeta: React.FC<{pos: V3; r: number; s: number; luz?: V3; brilho?: number}> = ({pos, r, s, luz = [-0.5, 0.45, 0.75], brilho = 1}) => {
	const mat = useShader(`${RUIDO} uniform vec3 uL; uniform float uT,uE; varying vec3 vP; varying vec3 vN; varying vec3 vW;
	void main(){ vec3 p=normalize(vP); float c=fbm(p*2.3+1.7)+(fbm(p*9.)-.5)*.22; float t=smoothstep(.5,.54,c);
	vec3 terra=mix(vec3(.08,.24,.1),vec3(.55,.38,.18),smoothstep(.42,.62,fbm(p*5.+4.))); vec3 mar=mix(vec3(.008,.05,.22),vec3(.02,.17,.45),fbm(p*3.));
	vec3 col=mix(mar,terra,t); col=mix(col,vec3(.9,.95,1.),smoothstep(.82,.93,abs(p.y)+fbm(p*8.)*.1));
	vec3 q=p+vec3(fbm(p*3.+uT*.01),fbm(p*3.+7.),fbm(p*3.+13.))*.55; float nu=smoothstep(.5,.78,fbm(q*vec3(3.2,6.,3.2))); col=mix(col,vec3(.93,.95,.98),nu*.92);
	float d=smoothstep(-.12,.75,dot(vN,normalize(uL))); vec3 v=normalize(cameraPosition-vW); float ri=pow(1.-max(dot(vN,v),0.),2.6);
	gl_FragColor=vec4((col*(.015+1.05*d)+vec3(.12,.45,1.)*ri*(.15+.85*d))*uE,1.); }`, {uL: luz, uT: s, uE: brilho}, {fog: false});
	const ar = useShader('uniform float uE; varying vec3 vN; varying vec3 vW; void main(){ vec3 v=normalize(cameraPosition-vW); float m=max(-dot(normalize(vN),v),0.); gl_FragColor=vec4(vec3(.2,.55,1.)*pow(m,3.)*2.2*uE,1.); }', {uE: brilho}, {side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false});
	return (
		<group position={pos}>
			<mesh material={mat} rotation={[0.35, s * 0.03 - 0.6, 0.25]}><sphereGeometry args={[r, 96, 72]} /></mesh>
			<mesh material={ar}><sphereGeometry args={[r * 1.09, 64, 48]} /></mesh>
		</group>
	);
};

// ---------------------------------------------------------------- solo lunar (com curvatura: o horizonte aparece)
const CRATERAS = Array.from({length: 190}, (_, i) => ({x: (rnd(i, 1) - 0.5) * 240, z: (rnd(i, 2) - 0.5) * 240, r: 1.2 + Math.pow(rnd(i, 3), 3) * 13}));
export const altLua = (x: number, z: number) => {
	let y = Math.sin(x * 0.11) * Math.cos(z * 0.09) * 1.1 + Math.sin(x * 0.37 + z * 0.23) * 0.3 + Math.sin(x * 1.3 - z * 0.9) * 0.06;
	for (const c of CRATERAS) {
		const d = Math.hypot(x - c.x, z - c.z) / c.r;
		if (d > 1.8) continue;
		const h = Math.min(c.r * 0.22, 2);
		y += d < 1 ? (d * d - 1) * h + h * 0.45 * d * d * d * d : h * 0.45 * Math.pow(L((1.8 - d) / 0.8), 2);
	}
	return y - (x * x + z * z) / 420;
};
let geoLua: THREE.BufferGeometry | null = null;
const solo = () => {
	if (geoLua) return geoLua;
	const g = new THREE.PlaneGeometry(260, 260, 420, 420).rotateX(-Math.PI / 2), p = g.attributes.position;
	for (let i = 0; i < p.count; i++) p.setY(i, altLua(p.getX(i), p.getZ(i)));
	g.computeVertexNormals();
	return (geoLua = g);
};
export const Solo: React.FC<{fog: string}> = ({fog}) => {
	const geo = useMemo(solo, []);
	const m = useShader(`${RUIDO} uniform vec3 uFog; varying vec3 vP; varying vec3 vN; varying vec3 vW;
	void main(){ vec3 n=normalize(vN); float f=fbm(vW*.16), g=fbm(vW*1.7); vec3 c=vec3(.34,.34,.37)*(.55+.55*f+.45*g*g);
	float l=max(dot(n,normalize(vec3(-.8,.38,.25))),0.); c*=.12+1.5*l; c+=vec3(.05,.12,.3)*max(n.y,0.)*.12;
	float d=distance(cameraPosition,vW); gl_FragColor=vec4(mix(c,uFog,smoothstep(120.,230.,d)),1.); }`, {uFog: fog});
	return <mesh geometry={geo} material={m} />;
};

// ---------------------------------------------------------------- nave Apollo (módulo de comando + serviço); nariz em +x
const metal = (c: string, e = 0.12) => <meshStandardMaterial color={c} emissive={c} emissiveIntensity={e} roughness={0.35} metalness={0.45} />;
export const Nave: React.FC<{pos: V3; esc?: number; rot?: V3; s: number; fogo?: number}> = ({pos, esc = 1, rot = [0, 0, 0], s, fogo = 0}) => (
	<group position={pos} rotation={rot} scale={esc}>
		<group rotation={[s * 0.12, 0, 0]}>
			<mesh rotation={[0, 0, -Math.PI / 2]}><cylinderGeometry args={[0.62, 0.62, 2, 28]} />{metal('#c9ced8')}</mesh>
			{[-0.7, 0.1, 0.8].map((x) => <mesh key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.625, 0.025, 8, 40]} />{metal('#5b6170')}</mesh>)}
			<mesh position={[1.45, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><cylinderGeometry args={[0.16, 0.62, 0.9, 28]} />{metal('#e8e2d6')}</mesh>
			<mesh position={[-1.3, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><cylinderGeometry args={[0.22, 0.46, 0.6, 24, 1, true]} /><meshStandardMaterial color="#45414a" metalness={0.7} roughness={0.4} side={THREE.DoubleSide} /></mesh>
			{[0, 1, 2, 3].map((i) => <mesh key={i} rotation={[(i * Math.PI) / 2 + 0.6, 0, 0]} position={[0.5, 0, 0]}><boxGeometry args={[0.9, 1.34, 0.05]} />{metal('#8c93a3', 0.05)}</mesh>)}
			<group position={[-0.9, -0.95, 0]} rotation={[0, 0, 0.6]}><mesh><cylinderGeometry args={[0.32, 0.06, 0.12, 24, 1, true]} /><meshStandardMaterial color="#d8dbe2" side={THREE.DoubleSide} metalness={0.5} /></mesh></group>
			<mesh position={[1.4, 0.34, 0.2]}><sphereGeometry args={[0.06, 10, 8]} /><meshBasicMaterial color={[3, 2.2, 1]} toneMapped={false} /></mesh>
		</group>
		{fogo > 0.01 && <><mesh position={[-2.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}><coneGeometry args={[0.36, 1.5 + Math.sin(s * 37) * 0.2, 20, 1, true]} /><meshBasicMaterial color={[0.6, 1.6, 3]} transparent opacity={0.7 * fogo} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh><Brilho pos={[-1.8, 0, 0]} tam={2.4} cor="#6fd0ff" op={0.6 * fogo} /></>}
	</group>
);

// ---------------------------------------------------------------- Saturno V (base em y=0)
export const Foguete: React.FC<{pos: V3; s: number; fogo: number}> = ({pos, s, fogo}) => {
	const corpo = (r: number, h: number, y: number, c = '#e9e6de') => <mesh position={[0, y, 0]}><cylinderGeometry args={[r, r, h, 32]} />{metal(c, 0.08)}</mesh>;
	return (
		<group position={pos}>
			{corpo(1, 6, 3.6)}{corpo(1.012, 0.7, 6.2, '#20222a')}{corpo(1.012, 0.8, 1.2, '#20222a')}{corpo(1, 3.4, 8.3)}{corpo(1.012, 0.35, 10, '#20222a')}
			<mesh position={[0, 10.6, 0]}><cylinderGeometry args={[0.66, 1, 1, 32]} />{metal('#e9e6de', 0.08)}</mesh>
			{corpo(0.66, 2, 12.1)}
			<mesh position={[0, 13.7, 0]}><cylinderGeometry args={[0.28, 0.66, 1.2, 28]} />{metal('#b9bfca')}</mesh>
			<mesh position={[0, 15, 0]}><cylinderGeometry args={[0.05, 0.09, 1.6, 8]} />{metal('#9aa0ac')}</mesh>
			{[0, 1, 2, 3].map((i) => <group key={i} rotation={[0, (i * Math.PI) / 2 + 0.4, 0]}><mesh position={[1.25, 0.9, 0]} rotation={[0, 0, 0.45]}><boxGeometry args={[0.6, 1.5, 0.12]} />{metal('#c8c4bc')}</mesh><mesh position={[0.55, 0.3, 0]}><cylinderGeometry args={[0.22, 0.38, 0.7, 16]} />{metal('#2c2a30')}</mesh></group>)}
			{fogo > 0.01 && (
				<group>
					{([[0.95, 6, [3, 1.1, 0.25]], [0.5, 4.2, [3.4, 2.5, 1.1]]] as [number, number, V3][]).map(([r, h, c], i) => {
						const hh = h * fogo * (1 + 0.1 * Math.sin(s * (41 + i * 9)));
						return <mesh key={i} position={[0, -hh / 2 + 0.2, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[r, hh, 24, 1, true]} /><meshBasicMaterial color={c} transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>;
					})}
					<Brilho pos={[0, -0.8, 0.8]} tam={11 * fogo} cor="#ff9a3c" op={0.75} />
				</group>
			)}
		</group>
	);
};

// ---------------------------------------------------------------- astronauta sentado (traje branco, visor escuro)
export const Astronauta: React.FC<{pos: V3; rot?: number; braco?: number; s: number}> = ({pos, rot = 0, braco = 0, s}) => {
	const m = <meshStandardMaterial color="#cfd3dc" emissive="#1b2030" emissiveIntensity={0.5} roughness={0.75} />;
	return (
		<group position={pos} rotation={[0, rot, 0]}>
			<mesh position={[0, 0.5 + Math.sin(s * 1.7) * 0.015, 0]} scale={[0.55, 0.68, 0.42]}><sphereGeometry args={[1, 24, 18]} />{m}</mesh>
			<mesh position={[0, 1.38, 0]}><sphereGeometry args={[0.34, 28, 22]} />{m}</mesh>
			<mesh position={[0, 1.38, -0.2]} scale={[1, 0.85, 0.7]}><sphereGeometry args={[0.25, 24, 18]} /><meshStandardMaterial color="#0b1020" metalness={0.9} roughness={0.15} /></mesh>
			<mesh position={[0, 1.04, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.28, 0.05, 10, 28]} /><meshStandardMaterial color="#5a78b0" metalness={0.6} /></mesh>
			{[-1, 1].map((d) => (
				<group key={d} position={[d * 0.52, 0.85, -0.05]} rotation={[braco * 1.7 + 0.2, 0, -d * (0.25 - braco * 0.45)]}>
					<mesh position={[0, -0.34, 0]}><capsuleGeometry args={[0.14, 0.55, 6, 12]} />{m}</mesh>
					<mesh position={[0, -0.74, 0]}><sphereGeometry args={[0.13, 14, 10]} /><meshStandardMaterial color="#6b7488" /></mesh>
				</group>
			))}
		</group>
	);
};

// ---------------------------------------------------------------- câmera fotográfica de caixa (a da foto)
export const Camera: React.FC<{pos: V3; rot?: V3; esc?: number; flash: number}> = ({pos, rot = [0, 0, 0], esc = 1, flash}) => (
	<group position={pos} rotation={rot} scale={esc}>
		<mesh><boxGeometry args={[0.62, 0.55, 0.5]} />{metal('#8b909c', 0.08)}</mesh>
		<mesh position={[0, 0, 0.27]}><boxGeometry args={[0.5, 0.42, 0.06]} />{metal('#23252c', 0.05)}</mesh>
		<mesh position={[0, 0, -0.42]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.19, 0.22, 0.42, 28]} />{metal('#1a1b20', 0.05)}</mesh>
		<mesh position={[0, 0, -0.64]}><circleGeometry args={[0.14, 28]} /><meshBasicMaterial color={[0.3, 0.9, 1.6]} toneMapped={false} side={THREE.DoubleSide} /></mesh>
		<mesh position={[0, 0.37, 0.02]}><cylinderGeometry args={[0.14, 0.19, 0.2, 4]} />{metal('#3a3d46', 0.05)}</mesh>
		<mesh position={[0.36, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.13, 0.13, 0.09, 24]} />{metal('#d0d4de', 0.12)}</mesh>
		<mesh position={[0, 0, -0.66]}><torusGeometry args={[0.2, 0.025, 10, 32]} />{metal('#d0d4de', 0.2)}</mesh>
		{flash > 0.02 && <Brilho pos={[0, 0, -0.8]} tam={1.2 + 2 * flash} cor="#cfefff" op={flash * 0.7} />}
	</group>
);

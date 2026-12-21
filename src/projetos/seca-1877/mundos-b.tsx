// seca-1877 · mundos do planeta: globo de pontos (a seca em três continentes, o calor do Pacífico) e o mar de 2026.
import React, {useMemo, useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {Brilho, CIANO, D, Gente, L, Letreiro, Oceano, Particulas, V3, VERM, brilhoTex, chave, eio, eo, lerp, rnd} from './base';
import dados from './terra.json';

export const GLOBO: V3 = [0, 320, -110];
const R = 10;
const xyz = (lon: number, lat: number, r = R) => {
	const a = (lon * Math.PI) / 180, b = (lat * Math.PI) / 180;
	return new THREE.Vector3(r * Math.cos(b) * Math.sin(a), r * Math.sin(b), r * Math.cos(b) * Math.cos(a));
};
type Lugar = {nome: string; lon: number; lat: number; t: (T: D) => number; dy?: number};
const LUGARES: Lugar[] = [
	{nome: 'CEARÁ', lon: -39, lat: -5, t: (T) => T.so - 0.4},
	{nome: 'ÍNDIA', lon: 78, lat: 20, t: (T) => T.india},
	{nome: 'CHINA', lon: 111, lat: 36, t: (T) => T.china},
	{nome: 'ÁFRICA', lon: 26, lat: 6, t: (T) => T.africa},
];

const Arco: React.FC<{a: THREE.Vector3; b: THREE.Vector3; k: number; cor: string; op: number}> = ({a, b, k, cor, op}) => {
	const pts = useMemo(() => {
		const na = a.clone().normalize(), nb = b.clone().normalize(), ang = na.angleTo(nb);
		return Array.from({length: 70}, (_, i) => {
			const u = i / 69;
			const p = na.clone().multiplyScalar(Math.sin((1 - u) * ang) / Math.sin(ang)).add(nb.clone().multiplyScalar(Math.sin(u * ang) / Math.sin(ang)));
			return p.multiplyScalar(R * (1.01 + Math.sin(u * Math.PI) * 0.1 * ang));
		});
	}, [a, b]);
	const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.055, 6), [pts]);
	if (k <= 0) return null;
	geo.setDrawRange(0, Math.floor(90 * L(k)) * 36);
	const ponta = pts[Math.min(69, Math.floor(L(k) * 69))];
	return (
		<group>
			<mesh geometry={geo}><meshBasicMaterial color={new THREE.Color(cor).multiplyScalar(2)} toneMapped={false} transparent opacity={op} fog={false} /></mesh>
			<Brilho pos={[ponta.x, ponta.y, ponta.z]} tam={1.3} cor={cor} op={op} />
		</group>
	);
};

export const Globo: React.FC<{s: number; T: D}> = ({s, T}) => {
	const geo = useMemo(() => {
		const cria = (l: number[][], r: number) => {
			const g = new THREE.BufferGeometry();
			g.setAttribute('position', new THREE.Float32BufferAttribute(l.flatMap(([lo, la]) => xyz(lo, la, r).toArray()), 3));
			g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(l.length * 3), 3));
			return g;
		};
		return {terra: cria(dados.terra, R * 1.004), mar: cria(dados.mar, R)};
	}, []);
	const ref = useRef(s);
	ref.current = s;
	const focos = useMemo(() => LUGARES.map((l) => xyz(l.lon, l.lat, 1)), []);
	useFrame(() => {
		const t = ref.current;
		const ct = geo.terra.attributes.color as THREE.BufferAttribute, cm = geo.mar.attributes.color as THREE.BufferAttribute;
		const ks = LUGARES.map((l) => eo((t - l.t(T)) / 0.8));
		const luto = L((t - T.cinquenta) / 1.1); // "50 milhões": pontos em volta dos focos se apagam
		const pt = geo.terra.attributes.position as THREE.BufferAttribute;
		const v = new THREE.Vector3();
		dados.terra.forEach((_, i) => {
			v.fromBufferAttribute(pt, i).normalize();
			let q = 0;
			focos.forEach((f, j) => (q = Math.max(q, L(1.25 - v.angleTo(f) / (0.42 * ks[j] + 0.001)) * (ks[j] > 0 ? 1 : 0))));
			const morto = q > 0.05 && rnd(i, 21) < luto * 0.62 ? 0.12 : 1;
			const p = 0.8 + 0.2 * Math.sin(t * 5 + i);
			ct.setXYZ(i, lerp(0.5, 2.3 * p, q) * morto, lerp(1.15, 0.2, q) * morto, lerp(1.5, 0.08, q) * morto);
		});
		// El Niño: a língua de água quente sai da América do Sul e avança pela linha do Equador
		const calor = eio((t - T.agua) / 1.9), quase = 0.25 * L((t - T.sabia) / 0.8);
		dados.mar.forEach(([lon, lat], i) => {
			const d = ((-80 - lon) % 360 + 360) % 360; // graus para oeste da costa do Peru
			const alc = 112 * calor, larg = 7 + 9 * calor;
			let q = d < alc + 8 ? Math.exp(-Math.pow(lat / larg, 2)) * L((alc + 8 - d) / 18) : 0;
			if (calor === 0 && d < 100) q = quase * Math.exp(-Math.pow(lat / 7, 2)) * (0.5 + 0.5 * Math.sin(t * 5));
			const p = 0.85 + 0.15 * Math.sin(t * 6 + i);
			cm.setXYZ(i, lerp(0.01, 2.6 * p, q), lerp(0.045, 0.3, q), lerp(0.11, 0.05, q));
		});
		ct.needsUpdate = true;
		cm.needsUpdate = true;
	});
	// longitude que olha para a câmera
	const lon = chave(s, [[T.so - 1, -62], [T.so + 0.4, -46], [T.india - 0.2, 58], [T.cinquenta, 66], [T.ninguem, 74], [T.resposta, 150], [T.agua, 212], [T.nome, 232], [T.elnino, 238]]);
	const lat = chave(s, [[T.so, 0], [T.india, 17], [T.ninguem, 14], [T.agua, 3], [T.elnino, 0]]);
	const nLon = lon + (s - T.so) * 0.4;
	const pac = useMemo(() => xyz(-130, 0, 1), []);
	const arco1 = L((s - T.sabia) / 0.9), arco2 = eio((s - T.mudado) / 1.1);
	return (
		<group position={GLOBO}>
			<group rotation={[(lat * Math.PI) / 180, 0, 0]}>
				<group rotation={[0, (-nLon * Math.PI) / 180, 0]}>
					<mesh><sphereGeometry args={[R * 0.985, 64, 48]} /><meshBasicMaterial color="#04101f" fog={false} /></mesh>
					<points geometry={geo.terra}><pointsMaterial map={brilhoTex()} vertexColors size={0.46} transparent depthWrite={false} toneMapped={false} fog={false} /></points>
					<points geometry={geo.mar}><pointsMaterial map={brilhoTex()} vertexColors size={0.42} transparent depthWrite={false} toneMapped={false} fog={false} /></points>
					{LUGARES.map((l) => {
						const k = eo((s - l.t(T)) / 0.45);
						if (k <= 0 || s > T.resposta + 1.2) return null;
						const n = xyz(l.lon, l.lat, 1), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
						const h = 2.2 * k, onda = ((s - l.t(T)) * 0.9) % 1;
						return (
							<group key={l.nome} quaternion={q}>
								<mesh position={[0, R + h / 2, 0]}><cylinderGeometry args={[0.05, 0.05, h, 6]} /><meshBasicMaterial color={[3, 0.5, 0.3]} toneMapped={false} fog={false} /></mesh>
								<mesh position={[0, R + 0.06, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.3 + onda * 1.7, 0.035, 6, 40]} /><meshBasicMaterial color={[2.6 * (1 - onda), 0.5 * (1 - onda), 0.3 * (1 - onda)]} toneMapped={false} transparent opacity={1 - onda} fog={false} /></mesh>
							</group>
						);
					})}
					{LUGARES.map((l) => (
						<React.Fragment key={l.nome}>
							{/* "estava tudo ligado": ligação apagada; depois, "mudado a chuva": ligação forte */}
							<Arco a={pac} b={xyz(l.lon, l.lat, 1)} k={arco1} cor="#7a8cff" op={0.6 * (1 - L((s - T.resposta - 0.1) / 0.4))} />
							<Arco a={pac} b={xyz(l.lon, l.lat, 1)} k={arco2} cor="#ff7a3a" op={0.95} />
						</React.Fragment>
					))}
					{[[150, -24], [-100, 38], [122, -3], [-58, -28], [-72, -10]].map(([lo, la], i) => <Arco key={i} a={pac} b={xyz(lo, la, 1)} k={arco2 * 1.1 - i * 0.03} cor="#ff7a3a" op={0.95} />)}
				</group>
			</group>
			{/* nomes sempre de frente, presos ao ponto */}
			{LUGARES.map((l) => {
				const k = eo((s - l.t(T) - 0.02) / 0.35) * L((T.cinquenta + 0.2 - s) / 0.25);
				const p = xyz(l.lon, l.lat, R + 2.9).applyAxisAngle(new THREE.Vector3(0, 1, 0), (-nLon * Math.PI) / 180).applyAxisAngle(new THREE.Vector3(1, 0, 0), (lat * Math.PI) / 180);
				if (k <= 0 || p.z < 1) return null;
				return <Letreiro key={l.nome} texto={l.nome} tam={1.25} prof={0.04} pos={[Math.max(-5.4, Math.min(6.6, p.x * 0.86)), p.y + 0.6, p.z + 1.5]} cor="#ffffff" forca={0.5} escala={k} />;
			})}
			<mesh scale={1.13}><sphereGeometry args={[R, 48, 32]} /><shaderMaterial transparent depthWrite={false} side={THREE.BackSide} blending={THREE.AdditiveBlending} uniforms={{}} vertexShader="varying vec3 n; void main(){ n=normalize(normalMatrix*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }" fragmentShader="varying vec3 n; void main(){ float i=pow(max(0.,-n.z)*1.55,3.); gl_FragColor=vec4(vec3(.16,.55,1.)*i*.55,1.); }" /></mesh>
		</group>
	);
};

// ---------------------------------------------------------------- o mar do El Niño e 2026 (origem em x = -1000)
export const XO = -1000;
const Satelite: React.FC<{s: number; pos: V3; feixe: number; alvoZ: number}> = ({s, pos, feixe, alvoZ}) => {
	const dir = new THREE.Vector3(-pos[0], -pos[1], alvoZ - pos[2]);
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize());
	const comp = dir.length();
	return (
		<group position={pos}>
			<group rotation={[0.4, s * 0.25 + 0.5, 0.15]} scale={1.5}>
				<mesh><boxGeometry args={[1.3, 1.6, 1.3]} /><meshStandardMaterial color="#d9b45a" metalness={0.5} roughness={0.4} flatShading /></mesh>
				{[-1, 1].map((d) => (
					<group key={d} position={[d * 3, 0, 0]}>
						<mesh><boxGeometry args={[4, 1.5, 0.08]} /><meshStandardMaterial color="#1c3f8a" emissive="#1450c8" emissiveIntensity={0.9} /></mesh>
						{[-1.5, -0.5, 0.5, 1.5].map((x) => <mesh key={x} position={[x, 0, 0.05]}><boxGeometry args={[0.05, 1.5, 0.03]} /><meshBasicMaterial color={CIANO} /></mesh>)}
					</group>
				))}
				<mesh position={[0, -1.15, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.75, 0.6, 18, 1, true]} /><meshStandardMaterial color="#eef4ff" side={THREE.DoubleSide} /></mesh>
			</group>
			{feixe > 0 && (
				<group quaternion={q}>
					<mesh position={[0, -comp / 2, 0]} scale={[1.6, 1, 0.12]}><coneGeometry args={[14, comp, 40, 1, true]} /><meshBasicMaterial color={CIANO} transparent opacity={0.075 * feixe} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} fog={false} /></mesh>
				</group>
			)}
			<Brilho pos={[0, -1.5, 0]} tam={5 + 3 * feixe} cor={CIANO} op={0.5 + 0.4 * feixe} />
		</group>
	);
};

const Boia: React.FC<{s: number; x: number; z: number; liga: number; i: number}> = ({s, x, z, liga, i}) => {
	const y = Math.sin(s * 1.3 + i * 2) * 0.5, luz = liga * (0.65 + 0.35 * Math.sin(s * 8 + i));
	return (
		<group position={[x, y, z]} rotation={[Math.sin(s * 1.1 + i) * 0.1, 0, Math.sin(s * 1.4 + i * 3) * 0.12]}>
			<mesh position={[0, 0.3, 0]}><cylinderGeometry args={[1.3, 1.0, 0.8, 18]} /><meshStandardMaterial color="#e8a22a" roughness={0.5} /></mesh>
			{[0, 1, 2].map((k) => <mesh key={k} position={[Math.cos(k * 2.09) * 0.45, 1.7, Math.sin(k * 2.09) * 0.45]} rotation={[Math.sin(k * 2.09) * -0.2, 0, Math.cos(k * 2.09) * 0.2]}><cylinderGeometry args={[0.05, 0.05, 2.3, 6]} /><meshStandardMaterial color="#dfe6ee" /></mesh>)}
			<mesh position={[0, 2.95, 0]}><sphereGeometry args={[0.24, 14, 10]} /><meshBasicMaterial color={[0.4 + 0.6 * luz, 0.5 + 2.4 * luz, 0.6 + 2.6 * luz]} toneMapped={false} /></mesh>
			<Brilho pos={[0, 2.95, 0]} tam={5.5} cor={CIANO} op={0.75 * luz} />
		</group>
	);
};

export const Pacifico: React.FC<{s: number; T: D; fog: string; dens: number}> = ({s, T, fog, dens}) => {
	const sobe = eo((s - T.elnino + 0.12) / 0.55);
	const some = eio((s - T.em2026 - 0.1) / 0.9);
	const onda = 3 + 13 * eio((s - T.em2026 - 0.5) / 2.2);
	const vista = eio((s - T.desta) / 0.7);
	const z = -78 + eio((s - T.em2026) / 6) * 12;
	return (
		<group position={[XO, 0, 0]}>
			<hemisphereLight args={['#5a86c8', '#4a1408', 1.1]} />
			<directionalLight position={[0, 24, -90]} intensity={2.6} color="#ff5a30" />
			<directionalLight position={[10, 20, 30]} intensity={1.6} color="#8ad4ff" />
			<Oceano s={s} pos={[0, -1.6, -70]} lado={[300, 230, 230]} fog={fog} dens={dens} calor={1} foco={[XO, 0, -70]} raio={chave(s, [[T.elnino - 0.3, 40], [T.elnino + 0.6, 95], [T.voltou2, 110]])} alt={1} swell={onda} swellZ={z} scan={vista > 0 ? lerp(-10, -110, ((s - T.desta) * 0.55) % 1) : 9999} />
			<Brilho pos={[0, 6, -150]} tam={190} cor={VERM} op={0.4} />
			<pointLight position={[0, 14, 2]} intensity={500} distance={60} color="#bfe6ff" />
			<Letreiro texto="EL NIÑO" tam={3.0} pos={[0, lerp(-7, 6.2, sobe) - some * 15, -27]} rot={[lerp(-0.6, 0, sobe), Math.sin(s * 1.3) * 0.05, 0]} cor="#ff3a18" forca={3} prof={0.3} />
			{sobe > 0.02 && some < 1 && <Brilho pos={[0, 3, -29]} tam={40} cor="#ff3a14" op={0.25 * sobe * (1 - some)} />}
			{s > T.em2026 - 0.3 && (
				<>
					<Satelite s={s} pos={[lerp(26, 5, eo((s - T.muito) / 2.6)), 31, -40]} feixe={vista} alvoZ={z} />
					{[[-8, -22], [7, -30], [-14, -44], [13, -48], [0, -40]].map(([x, zz], i) => <Boia key={i} i={i} s={s} x={x} z={zz} liga={L((s - T.desta - i * 0.14) / 0.12)} />)}
				</>
			)}
			<Particulas s={s} n={160} caixa={[[-34, 0, -80], [34, 22, 6]]} cor="#ff7a4a" tam={0.2} vel={[0.3, 1.8, 0]} op={0.8} />
		</group>
	);
};
export {Gente};

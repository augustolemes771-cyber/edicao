// seca-1877 · mundos do Brasil: Fortaleza (ruas, igreja, campo com 1.004 velas, mar) e o sertão de 1877.
import React, {useMemo, useRef} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {AMARELO, Brilho, D, GEO_GENTE, Gente, L, LARANJA, Letreiro, Oceano, Particulas, VERM, brilhoTex, eio, eo, lerp, rnd} from './base';

const M4 = new THREE.Object3D();

// ---------------------------------------------------------------- campo com 1.004 velas (uma por pessoa enterrada)
const VELAS = Array.from({length: 1004}, (_, i) => {
	const col = i % 27, lin = Math.floor(i / 27);
	return {x: (col - 13) * 2.05 + (rnd(i, 1) - 0.5) * 0.7, z: -40 - lin * 2.15 + (rnd(i, 2) - 0.5) * 0.7, k: lin / 37.2 + rnd(i, 3) * 0.03};
});
const alturaCampo = (x: number, z: number) => Math.sin(x * 0.09) * 0.5 + Math.sin(z * 0.07) * 0.6 - Math.pow(x / 30, 2) * 0.6;

export const CampoVelas: React.FC<{s: number; acesas: number}> = ({s, acesas}) => {
	const cruz = useMemo(() => mergeGeometries([new THREE.BoxGeometry(0.09, 1.0, 0.09).translate(0, 0.5, 0), new THREE.BoxGeometry(0.5, 0.09, 0.09).translate(0, 0.72, 0)]), []);
	const cruzes = useMemo(() => {
		const m = new THREE.InstancedMesh(cruz, new THREE.MeshStandardMaterial({color: '#6b4a30', roughness: 0.9, emissive: '#ff8a2a', emissiveIntensity: 0.05}), VELAS.length);
		VELAS.forEach((v, i) => {
			M4.position.set(v.x, alturaCampo(v.x, v.z) - 0.05, v.z);
			M4.rotation.set((rnd(i, 6) - 0.5) * 0.12, (rnd(i, 4) - 0.5) * 0.5, (rnd(i, 5) - 0.5) * 0.16);
			M4.scale.setScalar(0.85 + rnd(i, 7) * 0.35);
			M4.updateMatrix();
			m.setMatrixAt(i, M4.matrix);
		});
		m.frustumCulled = false;
		return m;
	}, [cruz]);
	const chao = useMemo(() => {
		const g = new THREE.PlaneGeometry(260, 140, 90, 60).rotateX(-Math.PI / 2).translate(0, 0, -80);
		const p = g.attributes.position;
		for (let i = 0; i < p.count; i++) p.setY(i, alturaCampo(p.getX(i), p.getZ(i)));
		g.computeVertexNormals();
		return g;
	}, []);
	// chamas: um ponto de brilho por vela (cor por vértice = acesa ou não)
	const pts = useMemo(() => {
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute(VELAS.flatMap((v) => [v.x + 0.1, alturaCampo(v.x, v.z) + 0.3, v.z + 0.28]), 3));
		g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(VELAS.length * 3), 3));
		return g;
	}, []);
	const ref = useRef({s, acesas});
	ref.current = {s, acesas};
	useFrame(() => {
		const c = pts.attributes.color as THREE.BufferAttribute;
		VELAS.forEach((v, i) => {
			const a = L((ref.current.acesas * 1.08 - v.k) / 0.05) * (0.8 + 0.2 * Math.sin(ref.current.s * (9 + (i % 7)) + i * 3));
			c.setXYZ(i, a * 2.4, a * 1.15, a * 0.32);
		});
		c.needsUpdate = true;
	});
	return (
		<group>
			<mesh geometry={chao}><meshStandardMaterial color="#1a1512" roughness={1} /></mesh>
			<primitive object={cruzes} />
			<points geometry={pts} frustumCulled={false}><pointsMaterial map={brilhoTex()} vertexColors size={0.42} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></points>
			<points geometry={pts} frustumCulled={false}><pointsMaterial map={brilhoTex()} vertexColors size={2.6} opacity={0.16} transparent blending={THREE.AdditiveBlending} depthWrite={false} /></points>
		</group>
	);
};

// ---------------------------------------------------------------- casario
type CasaT = {x: number; z: number; l: number; h: number; p: number; lado: number};
const CASAS: CasaT[] = [];
for (let f = 0; f < 3; f++)
	for (let i = 0; i < 13; i++)
		for (const lado of [-1, 1]) {
			const id = CASAS.length;
			CASAS.push({x: lado * (8.6 + f * 11 + rnd(id, 1) * 0.8), z: 62 - i * 6.6 + rnd(id, 2), l: 5.7, h: 3.4 + rnd(id, 3) * 2.2 + f * 0.5, p: 6, lado});
		}
const PAREDES = ['#4b3a4e', '#3a4a5c', '#5a4338', '#36505a', '#5a4d38'];

const Casario: React.FC<{s: number; T: D}> = ({s, T}) => {
	const obj = useMemo(() => {
		const caixa = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({roughness: 0.9}), CASAS.length);
		const forma = new THREE.Shape([new THREE.Vector2(-0.56, 0), new THREE.Vector2(0.56, 0), new THREE.Vector2(0, 0.42)]);
		const tel = new THREE.InstancedMesh(new THREE.ExtrudeGeometry(forma, {depth: 1.04, bevelEnabled: false}).translate(0, 0, -0.52), new THREE.MeshStandardMaterial({color: '#5e2c1c', roughness: 0.9, flatShading: true}), CASAS.length);
		const jan = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.85, 1.25), new THREE.MeshBasicMaterial({toneMapped: false}), CASAS.length * 3);
		const mold = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.15, 1.55), new THREE.MeshStandardMaterial({color: '#cdbfa8', roughness: 0.9}), CASAS.length * 3);
		CASAS.forEach((c, i) => {
			M4.rotation.set(0, 0, 0); M4.position.set(c.x, 0, c.z); M4.scale.set(c.p, c.h, c.l); M4.updateMatrix(); caixa.setMatrixAt(i, M4.matrix);
			caixa.setColorAt(i, new THREE.Color(PAREDES[i % 5]));
			M4.position.set(c.x, c.h, c.z); M4.scale.set(c.p, 4, c.l); M4.updateMatrix(); tel.setMatrixAt(i, M4.matrix);
			for (let j = 0; j < 3; j++) {
				M4.scale.set(1, j === 1 ? 1.55 : 1, 1); M4.rotation.set(0, -c.lado * Math.PI / 2, 0);
				const y = j === 1 ? 1.05 : 1.75;
				M4.position.set(c.x - c.lado * (c.p / 2 + 0.02), y, c.z + (j - 1) * 1.75); M4.updateMatrix(); mold.setMatrixAt(i * 3 + j, M4.matrix);
				M4.position.x -= c.lado * 0.03; M4.updateMatrix(); jan.setMatrixAt(i * 3 + j, M4.matrix);
				jan.setColorAt(i * 3 + j, new THREE.Color(1, 1, 1));
			}
		});
		[caixa, tel, jan, mold].forEach((m) => (m.frustumCulled = false));
		return {caixa, tel, jan, mold};
	}, []);
	const ref = useRef(s);
	ref.current = s;
	useFrame(() => {
		const c = new THREE.Color();
		for (let i = 0; i < CASAS.length * 3; i++) {
			const casa = CASAS[Math.floor(i / 3)];
			const acesa = rnd(i, 8) > 0.3 ? 1 : 0.05;
			// a varíola toma as janelas da entrada da rua até a igreja
			const doente = L((ref.current - (T.chegaV - 0.15 + ((62 - casa.z) / 86) * 0.75 + rnd(i, 9) * 0.2)) / 0.12);
			const pisca = 0.85 + 0.15 * Math.sin(ref.current * 7 + i);
			c.setRGB(lerp(1.15 * acesa, 3.1 * pisca, doente), lerp(0.52 * acesa, 0.05, doente), lerp(0.12 * acesa, 0.025, doente));
			obj.jan.setColorAt(i, c);
		}
		if (obj.jan.instanceColor) obj.jan.instanceColor.needsUpdate = true;
	});
	return (
		<group>
			<primitive object={obj.caixa} /><primitive object={obj.tel} /><primitive object={obj.mold} /><primitive object={obj.jan} />
		</group>
	);
};

const Igreja: React.FC<{vermelho: number}> = ({vermelho}) => {
	const luz = new THREE.Color(lerp(1.2, 3.1, vermelho), lerp(0.55, 0.05, vermelho), lerp(0.13, 0.025, vermelho));
	return (
		<group position={[0, 0, -26]}>
			<mesh position={[0, 4.6, -4]}><boxGeometry args={[9, 9.2, 10]} /><meshStandardMaterial color="#6a6070" roughness={0.9} /></mesh>
			<mesh position={[0, 9.2, 0.9]} rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[5.4, 5.4, 0.7]} /><meshStandardMaterial color="#7a7080" roughness={0.9} /></mesh>
			{[-1, 1].map((d) => (
				<group key={d} position={[d * 6.1, 0, 0]}>
					<mesh position={[0, 6.5, 0]}><boxGeometry args={[3.4, 13, 3.4]} /><meshStandardMaterial color="#6a6070" roughness={0.9} /></mesh>
					<mesh position={[0, 14.6, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[2.5, 3.4, 4]} /><meshStandardMaterial color="#4a3440" flatShading roughness={0.9} /></mesh>
					<mesh position={[0, 11, 1.73]}><planeGeometry args={[1.2, 2]} /><meshBasicMaterial color={luz} toneMapped={false} /></mesh>
				</group>
			))}
			<mesh position={[0, 2, 1.02]}><planeGeometry args={[2.4, 4]} /><meshBasicMaterial color={luz} toneMapped={false} /></mesh>
			<mesh position={[0, 7.6, 1.3]}><circleGeometry args={[1, 24]} /><meshBasicMaterial color={luz} toneMapped={false} /></mesh>
			<mesh position={[0, 14.1, 0.6]}><boxGeometry args={[0.18, 2, 0.18]} /><meshStandardMaterial color="#cdbfa8" /></mesh>
			<mesh position={[0, 14.4, 0.6]}><boxGeometry args={[1.1, 0.18, 0.18]} /><meshStandardMaterial color="#cdbfa8" /></mesh>
		</group>
	);
};

const N_GENTE = 1100;
const Multidao: React.FC<{s: number; T: D}> = ({s, T}) => {
	const ms = useMemo(() => {
		const c = (g: THREE.BufferGeometry, x: number, y: number, e = 1) => g.clone().scale(e, e, e).translate(x, y, 0);
		const homem = mergeGeometries([c(GEO_GENTE.perna, -0.1, 0.82), c(GEO_GENTE.perna, 0.1, 0.82), c(GEO_GENTE.tronco, 0, 1.1), c(GEO_GENTE.braco, -0.24, 1.36), c(GEO_GENTE.braco, 0.24, 1.36), c(GEO_GENTE.cabeca, 0, 1.58), c(GEO_GENTE.aba, 0, 1.67, 0.72).translate(0, 0, 0), c(GEO_GENTE.copa, 0, 1.74, 0.85)]);
		const mulher = mergeGeometries([c(GEO_GENTE.saia, 0, 0.5), c(GEO_GENTE.tronco, 0, 1.12), c(GEO_GENTE.braco, -0.23, 1.36), c(GEO_GENTE.braco, 0.23, 1.36), c(GEO_GENTE.cabeca, 0, 1.58, 1.12)]);
		return [homem, mulher].map((g, t) => {
			const i = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({roughness: 0.9, flatShading: true}), N_GENTE / 2);
			for (let k = 0; k < N_GENTE / 2; k++) i.setColorAt(k, new THREE.Color(['#8a6a50', '#b09a80', '#6a5a6e', '#94604a', '#5e6a72', '#c4b49a'][Math.floor(rnd(k, 30 + t) * 6)]));
			i.frustumCulled = false;
			return i;
		});
	}, []);
	const ref = useRef(s);
	ref.current = s;
	useFrame(() => {
		const t = ref.current;
		// poucos moradores; em "de repente" a rua enche da ponta até a igreja
		const cheio = eio((t - T.repente) / 1.5);
		for (let i = 0; i < N_GENTE; i++) {
			const morador = i < 70;
			const z = 66 - rnd(i, 11) * 88, x = (rnd(i, 12) - 0.5) * 10.2;
			const poco = Math.hypot(x - 2.4, z - 13) < 2.1 || (Math.abs(x) < 1.3 && z > 8 && z < 32);
			const k = poco ? 0 : morador ? 1 : L((cheio * 1.15 - rnd(i, 13)) / 0.12);
			M4.position.set(x, Math.abs(Math.sin(t * 5 + i)) * 0.06 - (1 - k) * 0.5, z);
			M4.rotation.set(0.06, Math.PI + (rnd(i, 14) - 0.5) * 0.8, Math.sin(t * 5 + i) * 0.05);
			M4.scale.setScalar(Math.max(0.0001, k * (0.72 + rnd(i, 15) * 0.4)));
			M4.updateMatrix();
			ms[i % 2].setMatrixAt(i >> 1, M4.matrix);
		}
		ms.forEach((m) => (m.instanceMatrix.needsUpdate = true));
	});
	return <>{ms.map((m, i) => <primitive key={i} object={m} />)}</>;
};

// poço seco no meio da rua, balde vazio balançando
const Poco: React.FC<{s: number}> = ({s}) => (
	<group position={[2.4, 0, 13]}>
		<mesh position={[0, 0.5, 0]}><cylinderGeometry args={[1.05, 1.15, 1, 14, 1, true]} /><meshStandardMaterial color="#8a7a70" roughness={1} flatShading side={THREE.DoubleSide} /></mesh>
		<mesh position={[0, 1, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.08, 0.12, 8, 20]} /><meshStandardMaterial color="#a08f80" roughness={1} flatShading /></mesh>
		<mesh position={[0, 0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.05, 20]} /><meshBasicMaterial color="#050304" /></mesh>
		{[-1, 1].map((d) => <mesh key={d} position={[d * 1.05, 1.8, 0]}><boxGeometry args={[0.13, 2.4, 0.13]} /><meshStandardMaterial color="#5a4030" /></mesh>)}
		<mesh position={[0, 2.95, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.09, 0.09, 2.5, 8]} /><meshStandardMaterial color="#5a4030" /></mesh>
		<group position={[0, 2.95, 0]} rotation={[0.1, 0, Math.sin(s * 3) * 0.22]}>
			<mesh position={[0, -0.5, 0]}><cylinderGeometry args={[0.018, 0.018, 1, 5]} /><meshStandardMaterial color="#cdbfa8" /></mesh>
			<mesh position={[0, -1.2, 0]} rotation={[0.35, 0, 0]}><cylinderGeometry args={[0.3, 0.22, 0.46, 12, 1, true]} /><meshStandardMaterial color="#8a5a34" side={THREE.DoubleSide} flatShading /></mesh>
		</group>
	</group>
);

export const Fortaleza: React.FC<{s: number; T: D; fog: string; dens: number; acesas: number}> = ({s, T, fog, dens, acesas}) => {
	const verm = L((s - T.chegaV - 0.1) / 0.3) * (s < T.cta - 0.5 ? 1 : 0);
	const cidade = s > T.fortaleza - 0.5 && s < T.so + 1;
	const gancho = s < T.mil;
	const mar = gancho ? 1 : s > T.cta - 0.5 ? eio((s - T.cta - 1) / (T.fim - T.cta - 1.1)) : 0;
	const cresce = gancho ? 1 + 0.55 * eo((s - T.voltou1 + 0.15) / 0.5) : 1;
	return (
		<group>
			<hemisphereLight args={['#6f86c8', '#2a1a14', cidade ? 1.0 : 0.55]} />
			<directionalLight position={[-30, 50, 60]} intensity={cidade ? 1.5 : 0.7} color="#9db4ff" />
			<directionalLight position={[10, 14, -120]} intensity={1.6} color={verm > 0.5 ? VERM : LARANJA} />
			<CampoVelas s={s} acesas={acesas} />
			{cidade && (
				<group>
					<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 20]}><planeGeometry args={[260, 124]} /><meshStandardMaterial color="#3b2f2c" roughness={1} /></mesh>
					<Casario s={s} T={T} />
					<Igreja vermelho={verm} />
					<Multidao s={s} T={T} />
					<Poco s={s} />
					<pointLight position={[0, 6, 20]} intensity={120} distance={45} color={verm > 0.5 ? '#ff4a30' : '#ffb060'} />
					<pointLight position={[3, 3.2, 17]} intensity={30} distance={14} color="#ffc080" />
					<Particulas s={s} n={90} caixa={[[-12, 0.5, -20], [12, 11, 60]]} cor={verm > 0.5 ? '#ff5a40' : '#ffb060'} tam={0.16} op={0.6} />
				</group>
			)}
			<Oceano s={s} pos={[0, -2.4, -300]} lado={[620, 330, 150]} fog={fog} dens={dens} calor={lerp(0.15, 1, mar)} foco={[0, 0, -390]} raio={250} alt={0.7} fria="#1a6f9c" />
			{/* o culpado: calor vermelho nascendo dentro do mar, no horizonte */}
			<Brilho pos={[0, 2, -420]} tam={lerp(120, 260 * cresce, mar)} cor={VERM} op={lerp(0.25, 0.75, mar)} />
			<Brilho pos={[0, 0, -415]} tam={lerp(40, 110 * cresce, mar)} cor="#ff7a34" op={lerp(0.3, 0.8, mar)} />
			{mar > 0 && <mesh position={[0, -4 - 30 * (1 - mar), -412]}><circleGeometry args={[26 * cresce, 64]} /><meshBasicMaterial color={[1.7, 0.36, 0.07]} toneMapped={false} fog={false} /></mesh>}
			<Particulas s={s} n={70} caixa={[[-26, 0.5, -120], [26, 9, -34]]} cor="#ffb050" tam={0.14} vel={[0.3, 0.7, 0]} op={0.7} />
		</group>
	);
};

// ---------------------------------------------------------------- sertão 1877 (origem em x = 1000)
export const XS = 1000;
let rachada: THREE.DataTexture | null = null;
const texRachada = () => {
	if (rachada) return rachada;
	const N = 768, C = 9, d = new Uint8Array(N * N * 4);
	const px = (cx: number, cy: number) => {
		const i = ((cx % C) + C) % C + (((cy % C) + C) % C) * C;
		return [cx + 0.12 + rnd(i, 1) * 0.76, cy + 0.12 + rnd(i, 2) * 0.76];
	};
	for (let y = 0; y < N; y++)
		for (let x = 0; x < N; x++) {
			const u = (x / N) * C, v = (y / N) * C, cx = Math.floor(u), cy = Math.floor(v);
			let a = 9, b = 9;
			for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
				const [qx, qy] = px(cx + i, cy + j), r = Math.hypot(qx - u, qy - v);
				if (r < a) { b = a; a = r; } else if (r < b) b = r;
			}
			const f = L(1 - (b - a) / 0.09), w = Math.round(Math.pow(f, 1.4) * 255);
			d.set([w, w, w, 255], (y * N + x) * 4);
		}
	rachada = new THREE.DataTexture(d, N, N, THREE.RGBAFormat);
	rachada.wrapS = rachada.wrapT = THREE.RepeatWrapping;
	rachada.repeat.set(13, 13);
	rachada.magFilter = THREE.LinearFilter;
	rachada.minFilter = THREE.LinearMipmapLinearFilter;
	rachada.generateMipmaps = true;
	rachada.anisotropy = 8;
	rachada.needsUpdate = true;
	return rachada;
};

const arvore = (sd: number) => {
	const gs: THREE.BufferGeometry[] = [];
	const ramo = (o: THREE.Vector3, dir: THREE.Vector3, comp: number, r: number, n: number, id: number) => {
		const fim = o.clone().addScaledVector(dir, comp);
		const g = new THREE.CylinderGeometry(r * 0.6, r, comp, 5).translate(0, comp / 2, 0);
		g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)).translate(o.x, o.y, o.z);
		gs.push(g);
		if (n === 0) return;
		for (let i = 0; i < 3; i++) {
			const q = id * 3 + i + 1;
			ramo(fim, dir.clone().add(new THREE.Vector3((rnd(q, sd) - 0.5) * 1.7, rnd(q, sd + 1) * 0.5 - 0.05, (rnd(q, sd + 2) - 0.5) * 1.5)).normalize(), comp * (0.62 + rnd(q, sd + 3) * 0.2), r * 0.6, n - 1, q);
		}
	};
	ramo(new THREE.Vector3(), new THREE.Vector3((rnd(1, sd) - 0.5) * 0.4, 1, 0).normalize(), 1.9, 0.2, 4, 1);
	return mergeGeometries(gs);
};

const Boi: React.FC<{cai: number; s: number}> = ({cai, s}) => {
	const m = <meshStandardMaterial color="#a88468" roughness={0.9} flatShading />;
	const passo = cai > 0 ? 0 : Math.sin(s * 3) * 0.05;
	return (
		<group position={[4.6, 0, -17]} rotation={[0, -0.55, 0]}>
			<pointLight position={[-0.5, 4.5, 5]} intensity={70} distance={16} color="#ffb27a" />
			<group position={[0, 0.38 * cai, 0]} rotation={[1.42 * cai, 0, 0]}>
				<mesh position={[0, 1.62, 0]} scale={[1.3, 0.56, 0.42]}><icosahedronGeometry args={[1, 3]} />{m}</mesh>
				<mesh position={[-0.72, 2.08, 0]} scale={[0.34, 0.27, 0.2]}><icosahedronGeometry args={[1, 1]} />{m}</mesh>
				{/* costelas aparentes */}
				{[-0.35, -0.1, 0.15, 0.4, 0.65].map((x) => <mesh key={x} position={[x, 1.62, 0]} rotation={[0, Math.PI / 2, 0]} scale={[0.41 * Math.sqrt(1 - Math.pow(x / 1.42, 2)), 0.55 * Math.sqrt(1 - Math.pow(x / 1.42, 2)), 1]}><torusGeometry args={[1, 0.045, 6, 26]} /><meshStandardMaterial color="#b8937a" roughness={0.8} /></mesh>)}
				<group position={[-1.3, 1.95, 0]} rotation={[0, 0.35, 0.12 + passo]}>
					<mesh position={[-0.1, 0, 0]} rotation={[0, 0, 0.9]}><cylinderGeometry args={[0.2, 0.3, 0.9, 8]} />{m}</mesh>
					<mesh position={[-0.42, 0.12, 0]} scale={[0.27, 0.27, 0.23]}><icosahedronGeometry args={[1, 1]} />{m}</mesh>
					<mesh position={[-0.72, -0.12, 0]} rotation={[0, 0, 2.15]}><cylinderGeometry args={[0.13, 0.2, 0.62, 8]} />{m}</mesh>
					<mesh position={[-0.95, -0.28, 0]} scale={[0.14, 0.13, 0.15]}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#3a2620" /></mesh>
					{[-1, 1].map((d) => (
						<group key={d}>
							<mesh position={[-0.36, 0.52, d * 0.36]} rotation={[d * 0.75, 0, 0.1]}><coneGeometry args={[0.07, 0.85, 7]} /><meshStandardMaterial color="#e0d2b8" /></mesh>
							<mesh position={[-0.28, 0.02, d * 0.33]} rotation={[d * 1.9, 0, 0]}><coneGeometry args={[0.1, 0.36, 6]} />{m}</mesh>
						</group>
					))}
				</group>
				{[[-0.85, 0.2], [-0.85, -0.2], [0.85, 0.2], [0.85, -0.2]].map(([x, z], i) => <mesh key={i} position={[x, 0.65, z]} rotation={[0, 0, (i % 2 ? 1 : -1) * 0.05 + passo]}><cylinderGeometry args={[0.13, 0.075, 1.3, 7]} />{m}</mesh>)}
				<mesh position={[1.4, 1.35, 0]} rotation={[0, 0, 0.2]}><cylinderGeometry args={[0.03, 0.05, 1, 5]} />{m}</mesh>
			</group>
		</group>
	);
};

const Nuvem: React.FC<{some: number; s: number}> = ({some, s}) => (
	<group position={[lerp(-6, 5, L(some * 0.5 + 0.2)) + s * 0.2, 25, -62]}>
		{Array.from({length: 11}).map((_, i) => {
			const k = 1 - eio(some * 1.7 - rnd(i, 3) * 0.7);
			return <mesh key={i} position={[(i - 5) * 2.4 + some * (i - 5) * 0.5, rnd(i, 4) * 2.4 + some * 5 * rnd(i, 6), rnd(i, 5) * 3]} scale={Math.max(0.001, (2 + rnd(i, 7) * 1.7) * k)}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color="#93a7d6" emissive="#4a66b8" emissiveIntensity={0.5} roughness={1} flatShading fog={false} /></mesh>;
		})}
	</group>
);

export const Sertao: React.FC<{s: number; T: D}> = ({s, T}) => {
	const chao = useMemo(() => {
		const g = new THREE.PlaneGeometry(320, 320, 80, 80).rotateX(-Math.PI / 2);
		const p = g.attributes.position;
		for (let i = 0; i < p.count; i++) {
			const x = p.getX(i), z = p.getZ(i), longe = L((Math.hypot(x, z + 20) - 45) / 60);
			p.setY(i, longe * (2 + Math.sin(x * 0.07) * 3 + Math.cos(z * 0.05 + x * 0.03) * 2) * (Math.abs(x) < 40 && z < -20 ? 0.15 : 1));
		}
		g.computeVertexNormals();
		return g;
	}, []);
	const arv = useMemo(() => [arvore(1), arvore(12), arvore(23)], []);
	const pulso = 0.8 + 0.2 * Math.sin(s * 2.2);
	return (
		<group position={[XS, 0, 0]}>
			<hemisphereLight args={['#6a4aa0', '#5a2008', 0.9]} />
			<directionalLight position={[0, 18, -120]} intensity={4.2} color="#ff8a3a" />
			<directionalLight position={[14, 16, 24]} intensity={0.7} color="#8a7aff" />
			<mesh geometry={chao}><meshStandardMaterial color="#4a2a18" roughness={0.95} emissive="#ff5a14" emissiveMap={texRachada()} emissiveIntensity={1.35 * pulso} bumpMap={texRachada()} bumpScale={-3} /></mesh>
			{/* sol-neon: vira portal para a cidade */}
			<mesh position={[0, 17, -150]}><circleGeometry args={[21, 72]} /><meshBasicMaterial color={[1.55, 0.42, 0.05]} toneMapped={false} fog={false} /></mesh>
			<mesh position={[0, 17, -149]}><torusGeometry args={[25 + Math.sin(s * 2) * 0.5, 0.35, 8, 100]} /><meshBasicMaterial color={[2, 0.4, 0.08]} toneMapped={false} fog={false} /></mesh>
			<Brilho pos={[0, 17, -152]} tam={130} cor="#ff5a14" op={0.42} />
			{Array.from({length: 15}).map((_, i) => {
				const lado = i % 2 ? 1 : -1;
				return <mesh key={i} geometry={arv[i % 3]} position={[lado * (9 + rnd(i, 1) * 26), 0, 2 - i * 6.2]} rotation={[0, rnd(i, 2) * 6, 0]} scale={0.95 + rnd(i, 3) * 0.7}><meshStandardMaterial color="#24140e" roughness={1} flatShading /></mesh>;
			})}
			{s < T.gado + 0.5 && <Nuvem s={s} some={L((s - T.chuva1) / 1.1)} />}
			{s > T.gado - 1.2 && <Boi s={s} cai={Math.pow(L((s - T.cai + 0.12) / 0.42), 2)} />}
			{s > T.cai && s < T.cai + 1.2 && <Brilho pos={[4.8, 0.4, -16]} tam={9 * eo((s - T.cai - 0.25) / 0.7)} cor="#c06a30" op={0.35 * L(1 - (s - T.cai - 0.25) / 0.9)} />}
			{/* retirantes atravessando na frente do sol */}
			{Array.from({length: 40}).map((_, i) => {
				const v = 1.5, x = -11 + i * 1.05 + rnd(i, 1) * 0.6 - (s - T.sertao) * v;
				const crianca = i % 5 === 3;
				return <Gente key={i} tipo={crianca ? 2 : i % 3 === 0 ? 0 : i % 2 ? 1 : 2} pos={[x, 0, -43 + rnd(i, 2) * 5]} rot={-Math.PI / 2} esc={crianca ? 0.95 : 1.35 + rnd(i, 3) * 0.2} fase={s * 6 + i * 1.7} cor="#120806" />;
			})}
			<Particulas s={s} n={150} caixa={[[-26, 0.2, -70], [26, 14, 8]]} cor="#ff9a4a" tam={0.17} vel={[2.4, 0.5, 0]} op={0.75} />
		</group>
	);
};
export {AMARELO, Letreiro};

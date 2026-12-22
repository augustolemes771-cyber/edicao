// estrela-belem · capítulo 4: por que um cometa perto da Terra pareceria parado (ele acompanha o giro do chão).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Brilho, D, L, Particulas, V3, chave, eo, rnd} from '../seca-1877/base';
import dados from '../seca-1877/terra.json';
import {AZUL, Cometa, OURO, Pessoa, RUIDO, useShader} from './kit';

const R = 10, TILT = Math.PI / 3, LAT = (31.7 * Math.PI) / 180, LONB = (35.2 * Math.PI) / 180, DIST = 17.4;
// ângulo do chão de Belém em volta do eixo (o planeta gira devagar e sem parar)
const chao = (s: number, T: D) => (152 + (s - T.cap4) * 8.2) * (Math.PI / 180);
const ponto = (ang: number, r: number): V3 => {
	const x = Math.cos(LAT) * Math.sin(ang), y = Math.sin(LAT), z = Math.cos(LAT) * Math.cos(ang);
	return [x * r, (y * Math.cos(TILT) - z * Math.sin(TILT)) * r, (y * Math.sin(TILT) + z * Math.cos(TILT)) * r];
};
export const belemEm = (s: number, T: D, r = R) => ponto(chao(s, T), r);
// o cometa anda em relação ao chão até "parado"; daí em diante gira junto com ele
export const cometaEm = (s: number, T: D) => ponto(chao(s, T) + chave(s, [[T.estudo, 0], [T.estudo + 0.9, 0.42], [T.parado, 0]]), DIST);

// campo terra/mar suavizado a partir dos pontos do Natural Earth (domínio público)
let campo: THREE.DataTexture | null = null;
const campoTex = () => {
	if (campo) return campo;
	const W = 720, H = 360, v = new Float32Array(W * H), sig = 1.15;
	const soma = (l: number[][], k: number) => {
		for (const [lo, la] of l) {
			const cx = (lo + 180) * 2, cy = (la + 90) * 2, ry = 6, est = Math.min(30, 1 / Math.max(0.03, Math.cos((la * Math.PI) / 180))), rx = Math.ceil(ry * est);
			for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(H - 1, cy + ry); y++)
				for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
					const dx = (x - cx) / est / 2, dy = (y - cy) / 2;
					v[y * W + (((x % W) + W) % W)] += k * Math.exp(-(dx * dx + dy * dy) / (2 * sig * sig));
				}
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

const Riscos: React.FC<{s: number; op: number; k: number}> = ({s, op, k}) => {
	const geo = useMemo(() => {
		const g = new THREE.BufferGeometry(), a: number[] = [], t: number[] = [];
		for (let i = 0; i < 520; i++) {
			const y = rnd(i, 1) * 1.9 - 0.95, r = Math.sqrt(1 - y * y), a0 = rnd(i, 2) * 6.283, N = 14;
			for (let j = 0; j < N; j++) for (const q of [j, j + 1]) {
				const an = a0 + (q / N) * 0.42;
				a.push(Math.sin(an) * r * 300, y * 300, Math.cos(an) * r * 300);
				t.push(q / N);
			}
		}
		g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
		g.setAttribute('uv', new THREE.Float32BufferAttribute(t.flatMap((x) => [x, 0]), 2));
		return g;
	}, []);
	const mat = useShader('uniform float uO,uK; varying vec2 vU; void main(){ if(vU.x>uK) discard; gl_FragColor=vec4(vec3(.62,.74,1.)*uO*(.25+.75*vU.x/max(uK,.01)),1.); }', {uO: op, uK: k}, {transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}, 'varying vec2 vU; void main(){ vU=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }');
	return op > 0.01 ? <group rotation={[TILT, 0, 0]}><group rotation={[0, -s * 0.09, 0]}><lineSegments geometry={geo} material={mat} frustumCulled={false} /></group></group> : null;
};

export const Terra: React.FC<{s: number; T: D}> = ({s, T}) => {
	const pb = belemEm(s, T), pc = cometaEm(s, T), n = new THREE.Vector3(...pb).normalize();
	const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
	const tex = useMemo(() => campoTex(), []);
	const mat = useMemo(() => new THREE.ShaderMaterial({
		uniforms: {tC: {value: tex}, uL: {value: new THREE.Vector3(-0.35, 0.75, 0.75).normalize()}},
		vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vP=position; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
		fragmentShader: `${RUIDO} uniform sampler2D tC; uniform vec3 uL; varying vec3 vP; varying vec3 vN; varying vec3 vW;
		void main(){ vec3 p=normalize(vP); float lon=atan(p.x,p.z),lat=asin(clamp(p.y,-1.,1.)); float c=texture2D(tC,vec2(lon/6.28318+.5,lat/3.14159+.5)).r+(fbm(p*22.)-.5)*.16; float t=smoothstep(.485,.525,c); float costa=smoothstep(.34,.5,c)*(1.-t)+exp(-pow((c-.505)/.02,2.))*.8;
		float f=fbm(p*9.); float al=abs(lat); vec3 terra=mix(vec3(.16,.34,.2),vec3(.72,.52,.28),smoothstep(.42,.6,f+.32*(1.-smoothstep(.08,.24,abs(al-.44))))); terra=mix(terra,vec3(.86,.92,1.),.72*smoothstep(1.3,1.5,al+f*.3));
		vec3 mar=mix(vec3(.012,.05,.17),vec3(.02,.12,.3),f); vec3 col=mix(mar,terra,t)+vec3(.1,.5,.85)*costa*.35;
		vec2 g=vec2(lon,lat)/.2618; vec2 l=abs(fract(g-.5)-.5)/fwidth(g); col+=vec3(.25,.55,1.)*(1.-min(min(l.x,l.y),1.))*.12*step(al,1.4);
		float nuv=smoothstep(.52,.75,fbm(p*5.+vec3(3.,0.,1.))); col=mix(col,vec3(.8,.86,1.),nuv*.5);
		float d=smoothstep(-.35,.9,dot(vN,uL)); vec3 v=normalize(cameraPosition-vW); float ri=pow(1.-max(dot(vN,v),0.),3.); gl_FragColor=vec4(pow(col,vec3(1.9))*(.25+1.3*d)+vec3(.12,.42,1.)*ri*.8,1.); }`,
	}), [tex]);
	const ar = useShader('varying vec3 vN; varying vec3 vW; void main(){ vec3 v=normalize(cameraPosition-vW); float m=max(-dot(normalize(vN),v),0.); gl_FragColor=vec4(vec3(.25,.55,1.)*pow(m,3.2)*2.6,1.); }', {}, {side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false});
	const giro = chao(s, T) - LONB, trava = eo((s - T.parado + 0.15) / 0.4), liga = eo((s - T.estudo - 0.3) / 0.6);
	const de = n.clone().multiplyScalar(R + 2.1), ate = new THREE.Vector3(...pc), dir = ate.clone().sub(de), comp = dir.length();
	const qv = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
	const cor = trava > 0.5 ? OURO : AZUL;
	const pedra = (r: number, k: number) => <mesh key={k} position={[Math.cos(k * 2.4) * 0.75, 0.02, Math.sin(k * 2.4) * 0.75]}><icosahedronGeometry args={[r, 0]} /><meshStandardMaterial color="#8a6a5a" flatShading /></mesh>;
	return (
		<group>
			<hemisphereLight args={['#9fb8ff', '#2a2440', 0.8]} />
			<directionalLight position={[-20, 40, 40]} intensity={1.8} color="#dfe6ff" />
			<directionalLight position={[pc[0], pc[1], pc[2]]} intensity={1.6} color="#bfe8ff" />
			<Riscos s={s} op={1.0 * L((s - T.cap4) / 0.4) * (1 - 0.72 * L((s - T.estudo) / 0.8))} k={L((s - T.cap4 + 0.4) / 1.8)} />
			<group rotation={[TILT, 0, 0]}><group rotation={[0, giro, 0]}><mesh material={mat}><sphereGeometry args={[R, 128, 96]} /></mesh></group></group>
			<mesh material={ar} scale={1.13}><sphereGeometry args={[R, 64, 48]} /></mesh>
			{/* quem olha do chão: gira junto com o planeta */}
			<group position={pb} quaternion={q}>
				<mesh position={[0, -0.16, 0]} scale={[1.5, 0.3, 1.5]}><sphereGeometry args={[1, 28, 14]} /><meshStandardMaterial color="#a8784a" roughness={1} /></mesh>
				{[0.14, 0.2, 0.11, 0.17, 0.12].map((r, i) => pedra(r, i))}
				<Pessoa pos={[0, 0.1, 0]} rot={Math.PI + 0.3} esc={0.98} cor="#5a3aa8" cor2="#ffce6a" chapeu="turbante" capa incl={-0.12} dir={[-2.75, 0, -0.1]} esq={[-0.2, 0, -0.15]} />
				<Brilho pos={[0, 0.3, 0]} tam={3.6} cor={cor} op={0.35 * liga} />
			</group>
			{liga > 0.01 && <group position={de} quaternion={qv}>
				{Array.from({length: 22}).map((_, i) => { const u = (i + 0.5) / 22; return u < liga ? <mesh key={i} position={[0, u * comp, 0]}><cylinderGeometry args={[0.055, 0.055, trava > 0.5 ? comp / 21 : comp / 40, 8]} /><meshBasicMaterial color={new THREE.Color(cor).multiplyScalar(1.4 + trava * 0.4)} toneMapped={false} fog={false} /></mesh> : null; })}
			</group>}
			{trava > 0.01 && [0, 1].map((i) => <mesh key={i} position={pc} scale={(2.6 + i * 0.7) * (2 - trava)}><torusGeometry args={[1, 0.03, 8, 80, i ? 4.6 : 6.3]} /><meshBasicMaterial color={new THREE.Color(OURO).multiplyScalar(1.7)} transparent opacity={trava} toneMapped={false} fog={false} /></mesh>)}
			<Cometa s={s} pos={pc} cauda={[0.75, 0.62, -0.5]} comp={13} r={0.62} k={0.35 + 0.65 * eo((s - T.estudo) / 0.8)} leque={0.17} op={0.85} />
			<Particulas s={s} n={200} caixa={[[-24, -20, -30], [24, 36, 30]]} cor="#bcd4ff" tam={0.16} vel={[0.3, 0.1, 0]} op={0.5} />
		</group>
	);
};

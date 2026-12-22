// lamarr-1942 · capítulo 1: o Atlântico à noite. O navio manda o sinal, o torpedo segue; o inimigo embaralha e o torpedo se perde.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Brilho, D, L, Oceano, Particulas, eio, eo, lerp, rnd} from '../seca-1877/base';
import {Anel, Navio, RUIM, Sinal, TURQ, Torpedo} from './kit';

export const XM = 1000;
// a superfície vista de baixo: malha de luz ondulando
const Teto: React.FC<{s: number; fog: string; dens: number}> = ({s, fog, dens}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({side: THREE.BackSide, uniforms: {uT: {value: 0}, uD: {value: 0}, uF: {value: new THREE.Color()}},
		vertexShader: 'varying vec3 vP; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
		fragmentShader: 'uniform float uT; uniform float uD; uniform vec3 uF; varying vec3 vP; void main(){ vec2 p=vec2(vP.x-1000.,vP.z-uT*5.)*.42; float c=0.; for(int i=0;i<4;i++){ float k=float(i); p+=vec2(sin(p.y*1.3+uT*.9+k),cos(p.x*1.2-uT*.7+k*1.7))*.55; c+=abs(sin(p.x)+cos(p.y)); } c=pow(clamp(1.25-c/4.,0.,1.),3.); vec3 col=vec3(.02,.09,.14)+vec3(.12,.75,.7)*c*1.5; float d=distance(cameraPosition,vP); gl_FragColor=vec4(mix(col,uF,1.-exp(-uD*uD*d*d)),1.); }'}), []);
	m.uniforms.uT.value = s; m.uniforms.uD.value = dens; m.uniforms.uF.value.set(fog);
	return <mesh material={m} position={[0, -0.35, -20]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[260, 260]} /></mesh>;
};

export const Mar: React.FC<{s: number; T: D; fog: string; dens: number}> = ({s, T, fog, dens}) => {
	const ruim = eo((s - T.inimigo) / 0.5), emb = eio((s - T.embaralha + 0.1) / 0.45), perde = L((s - T.perde1) / 1.25), p2 = perde * perde;
	const tz = 0.4, balanco = Math.sin(s * 2.1) * 0.05 + emb * Math.sin(s * 23) * 0.05;
	return (
		<group position={[XM, 0, 0]}>
			<hemisphereLight args={['#5ab0c8', '#04121c', 1.1]} />
			<directionalLight position={[-8, 14, 10]} intensity={1.6} color="#a8f4ff" />
			<Oceano s={s} pos={[0, 0, -30]} lado={[320, 320, 200]} fog={fog} dens={dens} fria="#1fb8b0" quente="#ff2f45" alt={0.32} />
			<Teto s={s} fog={fog} dens={dens} />
			<Navio pos={[-3.2, 0.1 + Math.sin(s * 1.2) * 0.08, 20]} rot={[0, 0, Math.sin(s * 0.9) * 0.02]} />
			{/* sinal do navio: anéis saindo do mastro */}
			{s < T.torpedo + 0.6 && [0, 1, 2, 3].map((i) => { const u = (s * 0.7 + i / 4) % 1; return <Anel key={i} pos={[-3.2, 9.3, 17.6]} r={0.6 + u * 9} rot={[Math.PI / 2 - 0.12, 0, 0]} cor={TURQ} op={(1 - u) * 0.8} esp={0.07} />; })}
			<group position={[p2 * 3.2, -3.1 - p2 * 6.5, tz - p2 * 5]} rotation={[-p2 * 0.95, -p2 * 0.9, balanco + p2 * 1.6]}>
				<Torpedo s={s} cor={emb > 0.5 ? RUIM : TURQ} liga={(1 - perde * 0.8) * (emb > 0.3 && s < T.perde1 + 0.6 ? (Math.floor(s * 22) % 3 ? 1 : 0.15) : 1)} giro={lerp(16, 3, perde)} />
				<Brilho pos={[0, 2.2, -0.4]} tam={2.4} cor={emb > 0.5 ? RUIM : TURQ} op={0.7 * (1 - perde)} />
			</group>
			{/* a onda de rádio que chega à antena: lisa; depois da interferência, vira ruído vermelho */}
			{s > T.torpedo - 0.9 && (
				<>
					<Sinal n={520} cor={TURQ} tam={0.17} op={0.95 * (1 - emb) * L((s - T.torpedo + 0.9) / 0.5)} f={(u) => [0, -0.9 + Math.sin(u * 46 + s * 13) * 0.38 * (0.35 + u), u * 17]} />
					<Sinal n={620} cor={RUIM} tam={0.19} op={0.95 * emb * (1 - perde)} f={(u, i) => [(rnd(i, Math.floor(s * 15)) - 0.5) * 0.5, -0.9 + (rnd(Math.floor(i / 4), Math.floor(s * 15) + 7) - 0.5) * 2.3 * (0.3 + u), u * 17 - 4]} />
				</>
			)}
			{/* inimigo: casco visto de baixo, luz vermelha e ondas contrárias */}
			<group>
				<Navio pos={[1.5, 0.1, -33]} rot={[0, Math.PI / 2, 0]} cor={RUIM} base="#2a1420" />
				<Brilho pos={[1.5, 1, -35]} tam={34} cor={RUIM} op={0.15 + 0.4 * ruim} />
				{ruim > 0 && Array.from({length: 7}).map((_, i) => { const u = ((s - T.inimigo) * 0.62 + i / 7) % 1; return u < (s - T.inimigo) * 0.62 + 0.02 && <Anel key={i} pos={[lerp(1.2, 0, u), lerp(-1.2, -2.6, u), lerp(-31, 5, u)]} r={lerp(0.6, 3.4, u)} cor={RUIM} op={0.85 * ruim * (1 - perde) * L((1 - u) * 5)} esp={0.06} />; })}
			</group>
			{/* bolhas do rastro e partículas passando: velocidade */}
			<Particulas s={s} n={260} caixa={[[-0.9, -4, 4.4], [0.9, -2.2, 22]]} cor="#bff8ff" tam={0.17} vel={[0.05, 0.3, 14]} op={0.75 * (1 - perde)} />
			<Particulas s={s} n={320} caixa={[[-14, -13, -26], [14, -0.8, 14]]} cor="#6fe6e0" tam={0.09} vel={[0.1, 0.05, 9]} op={0.7} />
		</group>
	);
};

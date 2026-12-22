// cooper-1971 · a floresta e o rio (1971 -> 1980, o menino e os maços) e o arquivo do caso.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Brilho, D, L, Letreiro, Particulas, V3, chave, eio, eo, lerp, rnd} from '../seca-1877/base';
import {AMBAR, AZUL, Boneco, Chuva, Maco, Mt, Nuvens, RUBRO, VERDE, tela} from './base';

export const XF = 3000, XE = 4000;
const O = new THREE.Object3D();
export const MENINO: V3 = [0.75, 0.36, -66];
const terreno = (x: number, z: number) => {
	const margem = L((z + 68.6 - Math.sin(x * 0.06) * 2) / 2.4); // 0 no rio, 1 em terra
	const colina = Math.sin(x * 0.045) * 2.4 + Math.cos(z * 0.06 + x * 0.02) * 2 + Math.pow(Math.abs(x) / 42, 2) * 5;
	const longe = L((-104 - z) / 14);
	return lerp(lerp(-1.6, 0.35, eio(margem)), Math.max(0.4, 2 + colina), eio((z + 58) / 16)) + longe * (6 + colina);
};
const pinheiro = () => {
	const pinta = (g: THREE.BufferGeometry, c: string) => { const k = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3), p = g.attributes.position; for (let i = 0; i < n; i++) { const l = 0.7 + 0.5 * L(p.getY(i) / 9); a.set([k.r * l, k.g * l, k.b * l], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; };
	const gs = [pinta(new THREE.CylinderGeometry(0.16, 0.3, 2.4, 7).translate(0, 1.2, 0), '#4a3428')];
	for (let i = 0; i < 6; i++) { const g = new THREE.ConeGeometry(2.3 - i * 0.34, 2.3, 11, 1, true); const p = g.attributes.position; for (let j = 0; j < p.count; j++) if (p.getY(j) < 0) { const q = 1 + (j % 2 ? -0.24 : 0.06); p.setX(j, p.getX(j) * q); p.setZ(j, p.getZ(j) * q); p.setY(j, p.getY(j) - (j % 2 ? 0 : 0.28)); } g.computeVertexNormals(); gs.push(pinta(g.translate(0, 2.5 + i * 1.18, 0), '#2f6a58')); }
	return mergeGeometries(gs);
};
const VA = 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }';
const FA = `uniform float t; uniform vec3 ceu; uniform vec3 luz; uniform vec3 fog; uniform float dens; uniform float verde; varying vec3 w;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ vec2 p=w.xz; float a=n(vec2(p.x*.35-t*.9,p.y*1.6+t*.12)), b=n(vec2(p.x*.9-t*1.6,p.y*4.2)); float r=a*.6+b*.4; float d=distance(cameraPosition,w);
 vec3 c=ceu*(.35+.5*r); float col=exp(-pow((p.x-3000.-1.)/(5.+max(0.,-p.y-68.)*.22),2.)); c+=luz*smoothstep(.56,.74,r)*(.18+.42*col); c+=vec3(.1,1.,.5)*verde*smoothstep(.5,.75,r)*exp(-distance(p,vec2(3000.75,-68.))*.35);
 float f=1.-exp(-dens*dens*d*d); gl_FragColor=vec4(mix(c,fog,f),1.); }`;
const Agua: React.FC<{s: number; fog: string; dens: number; dia: number; verde: number}> = ({s, fog, dens, dia, verde}) => {
	const m = useMemo(() => new THREE.ShaderMaterial({vertexShader: VA, fragmentShader: FA, uniforms: {t: {value: 0}, ceu: {value: new THREE.Color()}, luz: {value: new THREE.Color()}, fog: {value: new THREE.Color()}, dens: {value: 0}, verde: {value: 0}}}), []);
	const u = m.uniforms;
	u.t.value = s; u.dens.value = dens; u.fog.value.set(fog); u.verde.value = verde;
	u.ceu.value.set('#123a5c').lerp(new THREE.Color('#6a4a9a'), dia); u.luz.value.set('#9fd0ff').lerp(new THREE.Color('#ffc08a'), dia);
	return <mesh material={m} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, -88]}><planeGeometry args={[340, 46]} /></mesh>;
};
const Farol: React.FC<{de: V3; para: V3; cor?: string; op?: number; abre?: number}> = ({de, para, cor = '#dff0ff', op = 0.12, abre = 0.13}) => {
	const d = new THREE.Vector3(para[0] - de[0], para[1] - de[1], para[2] - de[2]), c = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize());
	return (
		<group>
			<group position={de} quaternion={q}>{[1, 0.6].map((k) => <mesh key={k} position={[0, -c / 2, 0]}><coneGeometry args={[c * abre * k, c, 28, 1, true]} /><meshBasicMaterial color={cor} transparent opacity={op} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} fog={false} /></mesh>)}</group>
			<Brilho pos={de} tam={2.2} cor={cor} op={0.9} />
			<Brilho pos={para} tam={c * abre * 3} cor={cor} op={op * 1.2} />
		</group>
	);
};
const Helicoptero: React.FC<{s: number; pos: V3; rot: number}> = ({s, pos, rot}) => (
	<group position={pos} rotation={[0.12, rot, 0]}>
		<mesh scale={[1, 0.95, 1.5]}><sphereGeometry args={[1.2, 24, 18]} /><Mt c="#5c7a8c" r={0.4} /></mesh>
		<mesh position={[0, 0.15, 0.75]} scale={[0.92, 0.8, 1.2]}><sphereGeometry args={[1.1, 24, 18]} /><Mt c="#0b1626" r={0.1} m={0.4} e="#2a5a8a" ei={0.5} /></mesh>
		<mesh position={[0, 0.35, -3.2]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.34, 0.14, 4.4, 12]} /><Mt c="#5c7a8c" r={0.4} /></mesh>
		<mesh position={[0, 0.9, -5.2]}><boxGeometry args={[0.1, 1.4, 0.7]} /><Mt c="#e8edf8" /></mesh>
		<mesh position={[0.12, 0.6, -5.3]} rotation={[s * 40, 0, 0]}><boxGeometry args={[0.05, 1.9, 0.13]} /><Mt c="#c8d2e6" /></mesh>
		<mesh position={[0, 1.4, 0]}><cylinderGeometry args={[0.1, 0.16, 0.6, 10]} /><Mt c="#30384a" /></mesh>
		<group position={[0, 1.7, 0]} rotation={[0, s * 23, 0]}>{[0, Math.PI / 2].map((r) => <mesh key={r} rotation={[0, r, 0]}><boxGeometry args={[9, 0.05, 0.28]} /><Mt c="#aab6cc" /></mesh>)}</group>
		<mesh position={[0, 1.7, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[4.5, 40]} /><meshBasicMaterial color="#8fb0d8" transparent opacity={0.1} depthWrite={false} side={THREE.DoubleSide} /></mesh>
		{[-1, 1].map((d) => <group key={d}><mesh position={[d * 0.85, -1.45, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.06, 0.06, 3.6, 8]} /><Mt c="#c8d2e6" /></mesh>{[-0.8, 0.8].map((z) => <mesh key={z} position={[d * 0.7, -1.15, z]} rotation={[0, 0, d * 0.4]}><cylinderGeometry args={[0.04, 0.04, 0.7, 6]} /><Mt c="#c8d2e6" /></mesh>)}</group>)}
		<Brilho pos={[0, -1.3, -1]} tam={1 + 3 * Math.pow(Math.max(0, Math.sin(s * 7)), 8)} cor="#ff3344" op={0.9} />
	</group>
);

export const Floresta: React.FC<{s: number; T: D; fog: string; dens: number}> = ({s, T, fog, dens}) => {
	const chao = useMemo(() => {
		const g = new THREE.PlaneGeometry(260, 230, 150, 150).rotateX(-Math.PI / 2).translate(0, 0, -30), p = g.attributes.position, c: number[] = [];
		const a = new THREE.Color('#3a6072'), b = new THREE.Color('#b89a72'), k = new THREE.Color();
		for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, terreno(x, z) + (rnd(i, 90) - 0.5) * (z > -56 ? 0.25 : 0.03)); k.copy(a).lerp(b, L((-54.5 + Math.sin(x * 0.3) - z) / 3) * L((z + 100) / 6)); c.push(k.r, k.g, k.b); }
		g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
		g.computeVertexNormals();
		return g;
	}, []);
	const mata = useMemo(() => {
		const l: V3[] = [];
		for (let i = 0; i < 2600 && l.length < 1000; i++) { const x = (rnd(i, 91) - 0.5) * 170, z = 60 - rnd(i, 92) * 190; if ((z < -53 && z > -108) || (Math.abs(x) < 8.5 && z < 36 && z > -60)) continue; l.push([x, terreno(x, z) - 0.2, z]); }
		const m = new THREE.InstancedMesh(pinheiro(), new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.9, side: THREE.DoubleSide}), l.length);
		l.forEach((p, i) => { O.position.set(...p); O.rotation.set((rnd(i, 93) - 0.5) * 0.06, rnd(i, 94) * 6, 0); const e = 0.8 + rnd(i, 95) * 0.8; O.scale.set(e, e * (0.95 + rnd(i, 96) * 0.4), e); O.updateMatrix(); m.setMatrixAt(i, O.matrix); });
		m.frustumCulled = false;
		return m;
	}, []);
	const dia = eio((s - T.ate) / (T.menino - T.ate)), busca = L((T.ate + 0.35 - s) / 0.5);
	const cava = eo((s - T.mexe) / 0.5), sobe = eo((s - T.acha + 0.1) / 0.6), perto = eio((s - T.cinco) / 1);
	const mao = Math.sin((s - T.mexe) * 9) * 0.22 * cava * (1 - sobe);
	const hel: V3 = [lerp(-15, 9, (s - T.fbi) / 3), 24 + Math.sin(s) * 0.6, lerp(4, -30, (s - T.fbi) / 3)];
	return (
		<group position={[XF, 0, 0]}>
			<hemisphereLight args={[dia > 0.5 ? '#c0a0e8' : '#7e9ae0', '#1a2a2a', lerp(2.3, 1.5, dia)]} />
			<directionalLight position={[-30, 40, 30]} intensity={1.5} color="#a8c4ff" />
			<directionalLight position={[8, 13, -140]} intensity={3.4 * dia} color="#ffa878" />
			<mesh geometry={chao}><meshStandardMaterial vertexColors roughness={1} /></mesh>
			<primitive object={mata} />
			<Agua s={s} fog={fog} dens={dens} dia={dia} verde={sobe} />
			{/* nove anos passam: a lua cruza e o sol nasce sobre o rio */}
			<group position={[lerp(-20, 20, eio((s - T.ate) / 1.2)), 36 - 40 * Math.pow((s - T.ate) / 1.7 - 0.2, 2), -150]}><mesh><circleGeometry args={[5, 48]} /><meshBasicMaterial color={[1.1, 1.2, 1.45]} toneMapped={false} fog={false} /></mesh><Brilho pos={[0, 0, -1]} tam={34} cor="#8fb0ff" op={0.45 * (1 - dia)} /></group>
			<group position={[1, lerp(-12, 11, eio((s - T.ate - 1) / 1.7)), -168]}><mesh><circleGeometry args={[9, 64]} /><meshBasicMaterial color={[2, 0.9, 0.55]} toneMapped={false} fog={false} /></mesh><Brilho pos={[0, 0, -1]} tam={110} cor="#ff7a6a" op={0.55 * dia} /></group>
			{busca > 0 && (
				<group>
					<Helicoptero s={s} pos={hel} rot={2.6} />
					<Farol de={[hel[0], hel[1] - 1.3, hel[2]]} para={[hel[0] + Math.sin(s * 2) * 6, 2, hel[2] - 9 + Math.cos(s * 1.6) * 4]} op={0.045 * busca} abre={0.17} />
					{Array.from({length: 9}).map((_, i) => { const x = [-3, 2.6, -1, 3.4, -3.6, 0.6, -2.2, 2.2, -0.6][i], z = -3 - i * 5.6 - (s - T.fbi) * 1.1, y = terreno(x, z), a = Math.PI + Math.sin(s * 1.7 + i * 2) * 0.7; return <group key={i}><Boneco pos={[x, y, z]} rot={[0, a, 0]} terno="#33486a" calca="#26324a" gravata={null} quepe="#33486a" pose={{...andarLento(s * 6 + i), bD: [-1.15, 0, 0.1], cD: -0.25}} luz={0.25} /><Farol de={[x + Math.sin(a) * 0.6, y + 1.2, z + Math.cos(a) * 0.6]} para={[x + Math.sin(a) * 9, y + 0.3, z + Math.cos(a) * 9]} op={0.055 * busca} abre={0.15} cor="#ffe9b8" /></group>; })}
				</group>
			)}
			{/* o menino na areia */}
			{s > T.oitenta - 0.15 && (
				<group>
					<Boneco pos={[MENINO[0], terreno(MENINO[0], MENINO[2]) - 0.4, MENINO[2] - 0.5]} rot={[0, 0.15, 0]} esc={0.78} terno="#e8b53a" calca="#2f5a9a" pele="#e0b08a" cabelo="#a8743a" gravata={null} luz={0.22} pose={{tronco: lerp(0.62, 0.3, sobe), pE: -1.0, jE: 2.25, pD: -1.0, jD: 2.25, bE: [lerp(-0.8, -1.25, sobe) + mao, 0, lerp(0.12, -0.35, sobe)], cE: -0.35, bD: [lerp(-0.8, -1.25, sobe) - mao, 0, lerp(-0.12, 0.35, sobe)], cD: -0.35, cab: [lerp(0.35, -0.05, sobe), 0, 0]}} />
					<pointLight position={[MENINO[0] - 1.6, 2.6, MENINO[2] + 2.6]} intensity={6} distance={8} color="#ffe2c4" />
					<group position={[MENINO[0], terreno(MENINO[0], MENINO[2] + 0.25), MENINO[2] + 0.25]}>
						<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={cava}><circleGeometry args={[0.36, 28]} /><meshBasicMaterial color="#2a1c14" /></mesh>
						{Array.from({length: 22}).map((_, i) => <mesh key={i} position={[Math.cos(i * 0.286) * 0.42, 0.02, Math.sin(i * 0.286) * 0.42]} scale={cava * (0.09 + rnd(i, 97) * 0.07)}><icosahedronGeometry args={[1, 1]} /><Mt c="#c4a67c" r={1} /></mesh>)}
						{s > T.mexe + 0.25 && [0, 1, 2].map((i) => <Maco key={i} velho={1} esc={0.36 + 0.1 * perto} pos={[(i - 1) * lerp(0.05, 0.34, sobe) , lerp(-0.12, 0.5 + (i === 1 ? 0.22 : 0), sobe) + Math.sin(s * 2 + i) * 0.02 * sobe, lerp(0, 0.35, sobe)]} rot={[lerp(0, 1.05, sobe), (i - 1) * -0.35 * sobe + Math.sin(s * 1.3 + i) * 0.1, (i - 1) * -0.14]} />)}
						{sobe > 0 && <pointLight position={[0, 0.4, 0.5]} intensity={0.6 * sobe} distance={4} color={VERDE} />}
						<Brilho pos={[0, 0.4, -0.1]} tam={2.6 * sobe} cor={VERDE} op={0.16 * sobe} />
						{s > T.mexe && Array.from({length: 26}).map((_, i) => { const u = ((s - T.mexe) * 1.7 + rnd(i, 98)) % 1; return s < T.acha + 0.4 ? <mesh key={i} position={[(rnd(i, 99) - 0.5) * 0.5 + (rnd(i, 100) - 0.5) * 1.3 * u, 0.1 + 1.1 * u - 1.25 * u * u, 0.1 + (rnd(i, 101) - 0.3) * u]}><sphereGeometry args={[0.013 + rnd(i, 102) * 0.012, 6, 5]} /><Mt c="#dcc094" /></mesh> : null; })}
					</group>
				</group>
			)}
			<Nuvens q={s} n={26} caixa={[[-60, 20, -60], [60, 62, 50]]} vel={[2, 0, 0]} tam={[16, 34]} vazio={7} cor="#4a62a0" op={0.5 * L((T.nada - s) / 1.2 + 0.2)} />
			<Nuvens q={s} n={20} caixa={[[-80, 0, -135], [80, 5, -96]]} vel={[1.6, 0, 0]} tam={[12, 26]} cor={dia > 0.5 ? '#c890b0' : '#4a62a0'} op={0.4} sd={5} />
			{busca > 0 && <Chuva q={s} n={260} centro={[0, 14, -14]} meia={[12, 16, 26]} vel={[-1.4, -15, 0]} op={0.28 * busca} />}
			<Particulas s={s} n={70} caixa={[[-7, 0.3, -72], [7, 5, -58]]} cor="#ffcf9a" tam={0.07} op={0.7 * dia} />
		</group>
	);
};
const andarLento = (f: number) => ({tronco: 0.12, pE: Math.sin(f) * 0.4, jE: Math.max(0, Math.cos(f)) * 0.6, pD: -Math.sin(f) * 0.4, jD: Math.max(0, -Math.cos(f)) * 0.6, bE: [0.2, 0, -0.1] as V3, cE: -0.4});

// ---------------------------------------------------------------- arquivo do caso (corredor em -z, mesa em z = -7, quadro na parede)
const silhueta = (c: CanvasRenderingContext2D, x: number, y: number, e: number, cor: string) => {
	c.save(); c.translate(x, y); c.scale(e, e);
	c.fillStyle = cor;
	c.beginPath(); c.moveTo(-150, 210); c.quadraticCurveTo(-140, 95, -42, 78); c.lineTo(42, 78); c.quadraticCurveTo(140, 95, 150, 210); c.fill();
	c.fillRect(-34, 30, 68, 60); c.beginPath(); c.ellipse(0, -30, 62, 84, 0, 0, 7); c.fill();
	c.fillStyle = '#0a0d16'; c.beginPath(); c.ellipse(0, -84, 66, 44, 0, Math.PI, 0); c.fill(); c.fillRect(-64, -90, 14, 48); c.fillRect(50, -90, 14, 48);
	c.beginPath(); c.roundRect(-54, -48, 48, 30, 11); c.fill(); c.beginPath(); c.roundRect(6, -48, 48, 30, 11); c.fill(); c.fillRect(-60, -45, 120, 6);
	c.fillStyle = '#eef2fa'; c.beginPath(); c.moveTo(-34, 84); c.lineTo(34, 84); c.lineTo(0, 190); c.fill(); c.fillStyle = '#0a0d16'; c.beginPath(); c.moveTo(-9, 88); c.lineTo(9, 88); c.lineTo(16, 180); c.lineTo(0, 200); c.lineTo(-16, 180); c.fill();
	c.restore();
};
const cartaz = () => tela('cartaz', 512, 680, (c) => {
	c.fillStyle = '#e6dcc2'; c.fillRect(0, 0, 512, 680); c.fillStyle = '#141824'; c.font = '900 74px "Arial Black", Arial'; c.textAlign = 'center'; c.fillText('PROCURADO', 256, 92, 460);
	c.fillStyle = '#93a0b8'; c.fillRect(56, 124, 400, 420); silhueta(c, 256, 330, 1.02, '#4e5a74'); c.fillStyle = '#e6dcc2'; c.fillRect(56, 540, 400, 140);
	c.fillStyle = '#141824'; c.font = '900 58px "Arial Black", Arial'; c.fillText('DAN COOPER', 256, 618, 420); c.strokeStyle = '#141824'; c.lineWidth = 6; c.strokeRect(14, 14, 484, 652);
});
const cartazinho = (i: number) => tela(`foto${i}`, 256, 256, (c) => {
	c.fillStyle = '#efe9da'; c.fillRect(0, 0, 256, 256); c.fillStyle = ['#23395c', '#3b2f4c', '#1f4a44', '#4a3a2a'][i % 4]; c.fillRect(16, 16, 224, 190);
	c.strokeStyle = '#cfe0ff'; c.fillStyle = '#cfe0ff'; c.lineWidth = 7; c.lineCap = 'round';
	if (i % 4 === 0) { c.beginPath(); c.moveTo(40, 120); c.lineTo(200, 104); c.stroke(); c.beginPath(); c.moveTo(110, 112); c.lineTo(160, 170); c.moveTo(188, 104); c.lineTo(214, 60); c.stroke(); }
	if (i % 4 === 1) { c.beginPath(); c.arc(128, 110, 60, Math.PI, 0); c.fill(); [-56, -20, 20, 56].forEach((x) => { c.beginPath(); c.moveTo(128 + x, 110); c.lineTo(128, 186); c.lineWidth = 3; c.stroke(); }); }
	if (i % 4 === 2) for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(40 + k * 34, 180); c.lineTo(58 + k * 34, 70 + (k % 3) * 18); c.lineTo(76 + k * 34, 180); c.fill(); }
	if (i % 4 === 3) { c.fillStyle = '#bcd8bd'; c.fillRect(48, 74, 160, 70); c.fillStyle = '#1f5a3c'; c.font = '900 48px Arial'; c.textAlign = 'center'; c.fillText('20', 128, 126); }
});
const jornal = () => tela('jornal', 1024, 1320, (c) => {
	c.fillStyle = '#ded6c0'; c.fillRect(0, 0, 1024, 1320); c.fillStyle = '#16130f'; c.textAlign = 'center';
	c.font = '900 84px Georgia'; c.fillText('JORNAL DA MANHÃ', 512, 110, 940); c.fillRect(50, 140, 924, 7); c.font = '32px Georgia'; c.fillText('NOVEMBRO DE 1971', 512, 188); c.fillRect(50, 206, 924, 4);
	c.font = '900 72px "Arial Black", Arial'; c.fillText('SEQUESTRADOR SALTA', 512, 300, 920); c.fillText('COM US$ 200 MIL', 512, 384, 920);
	c.fillStyle = '#8d8a80'; c.fillRect(60, 760, 440, 480); silhueta(c, 280, 990, 1.05, '#4a4a4c'); c.fillStyle = '#ded6c0'; c.fillRect(60, 1212, 440, 60);
	c.fillStyle = '#7a7466'; for (let i = 0; i < 22; i++) { c.fillRect(540, 770 + i * 22, i % 6 === 5 ? 250 : 424, 9); }
});
const pasta = () => tela('pasta', 1024, 1320, (c) => {
	c.fillStyle = '#c9a468'; c.fillRect(0, 0, 1024, 1320); c.fillStyle = '#3a2a16'; c.font = '900 92px "Arial Black", Arial'; c.textAlign = 'center'; c.fillText('CASO COOPER', 512, 210, 860); c.font = '900 60px Arial'; c.fillText('1971', 512, 300); c.strokeStyle = '#3a2a16'; c.lineWidth = 8; c.strokeRect(80, 90, 864, 250);
	c.lineWidth = 4; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(110, 470 + i * 62); c.lineTo(914, 470 + i * 62); c.stroke(); }
});
const carimbo = () => tela('carimbo', 1024, 420, (c) => {
	c.strokeStyle = '#e01230'; c.fillStyle = '#e01230'; c.lineWidth = 26; c.beginPath(); c.roundRect(24, 24, 976, 372, 36); c.stroke(); c.font = '900 168px "Arial Black", Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SEM SOLUÇÃO', 512, 220, 880);
});
export const fotoCeu = () => tela('fotoceu', 900, 900, (c) => {
	const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#16224a'); g.addColorStop(1, '#4b66ac'); c.fillStyle = '#f2efe6'; c.fillRect(0, 0, 900, 900); c.fillStyle = g; c.fillRect(40, 40, 820, 820);
	c.fillStyle = '#dfe8fa'; c.beginPath(); c.moveTo(130, 420); c.quadraticCurveTo(160, 340, 280, 336); c.lineTo(640, 330); c.lineTo(740, 170); c.lineTo(800, 170); c.lineTo(770, 350); c.quadraticCurveTo(700, 440, 560, 446); c.lineTo(200, 450); c.fill();
	c.fillStyle = '#9fb0d4'; c.beginPath(); c.moveTo(370, 420); c.lineTo(560, 610); c.lineTo(610, 600); c.lineTo(500, 420); c.fill(); c.fillStyle = '#c9182f'; c.beginPath(); c.moveTo(640, 330); c.lineTo(740, 170); c.lineTo(800, 170); c.lineTo(770, 350); c.fill();
	c.strokeStyle = '#ffc46b'; c.lineWidth = 12; c.beginPath(); c.moveTo(650, 440); c.lineTo(740, 540); c.stroke(); c.fillStyle = '#0c1020'; c.beginPath(); c.arc(752, 590, 13, 0, 7); c.fill(); c.fillRect(743, 602, 18, 40);
	for (let i = 0; i < 16; i++) { c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(230 + i * 24, 378, 6, 0, 7); c.fill(); }
});
export const Arquivo: React.FC<{s: number; T: D; luz: number}> = ({s, T, luz}) => {
	const car = L((s - T.parou + 0.16) / 0.16), jor = eo((s - T.nome + 0.05) / 0.5), foto = eo((s - T.imprensa) / 0.45), apaga = 1 - 0.55 * L((s - T.parou - 0.1) / 0.2) * L((T.nome + 0.1 - s) / 0.3);
	const treme = Math.max(0, 1 - Math.abs(s - T.parou - 0.05) / 0.12) * 0.03, dan = eo((s - T.real) / 0.25), db = eo((s - T.db + 0.06) / 0.25);
	const fotos = useMemo(() => Array.from({length: 14}, (_, i) => ({p: [[-2.5, 3.5], [-1.95, 2.55], [-2.55, 1.6], [2.5, 3.55], [1.95, 2.65], [2.55, 1.7], [-1.75, 4.3], [1.7, 4.35], [-3.6, 2.9], [3.6, 2.8], [-3.5, 4.2], [3.5, 4.2], [-3.7, 1.7], [3.7, 1.7]][i], r: (rnd(i, 103) - 0.5) * 0.3})), []);
	return (
		<group position={[XE, treme, 0]}>
			<hemisphereLight args={['#7f94d8', '#2a2028', 0.85]} />
			<pointLight position={[0, 4.2, -4.4]} intensity={17 * apaga} distance={16} color="#ffe0ac" />
			<pointLight position={[0, 3.4, 2]} intensity={16} distance={12} color="#8fb0ff" />
			<pointLight position={[1.25, 1.95, -7.5]} intensity={1.6 * apaga} distance={4} color={VERDE} />
			<mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[24, 40]} /><Mt c="#2a3248" r={0.5} /></mesh>
			<mesh position={[0, 3, -9.2]}><planeGeometry args={[24, 9]} /><Mt c="#34405e" /></mesh>
			<mesh position={[0, 6.2, -2]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[24, 40]} /><Mt c="#1a2034" /></mesh>
			{/* estantes de caixas */}
			{[-1, 1].map((d) => (
				<group key={d} position={[d * 4.6, 0, 0]}>
					{[0, 1, 2, 3].map((a) => <mesh key={a} position={[0, 0.3 + a * 1.35, 0.5]}><boxGeometry args={[1.3, 0.08, 17]} /><Mt c="#6a7896" m={0.3} r={0.5} /></mesh>)}
					{Array.from({length: 8}).map((_, i) => <mesh key={i} position={[-d * 0.6, 2.6, 8.8 - i * 2.4]}><boxGeometry args={[0.08, 5.2, 0.08]} /><Mt c="#6a7896" m={0.3} r={0.5} /></mesh>)}
					{Array.from({length: 60}).map((_, i) => { const a = i % 4, z = 8.2 - Math.floor(i / 4) * 1.12; return rnd(i, 104 + d) > 0.1 ? <group key={i} position={[-d * (0.05 + rnd(i, 105) * 0.1), 0.34 + a * 1.35 + 0.42, z]}><mesh><boxGeometry args={[1, 0.8, 0.92]} /><Mt c={['#a8845a', '#94704a', '#b8966a'][i % 3]} /></mesh><mesh position={[0, 0.34, 0]}><boxGeometry args={[1.05, 0.18, 0.97]} /><Mt c="#c4a274" /></mesh><mesh position={[-d * 0.505, -0.06, 0]} rotation={[0, -d * Math.PI / 2, 0]}><planeGeometry args={[0.46, 0.28]} /><meshBasicMaterial map={tela('etiq', 256, 156, (c) => { c.fillStyle = '#efe9da'; c.fillRect(0, 0, 256, 156); c.fillStyle = '#141824'; c.font = '900 84px Arial'; c.textAlign = 'center'; c.fillText('1971', 128, 106); })} /></mesh></group> : null; })}
				</group>
			))}
			{/* quadro do caso, com linha entre as pistas */}
			<mesh position={[0, 2.95, -9.12]}><boxGeometry args={[8.6, 4.4, 0.08]} /><Mt c="#8a5f3a" r={1} /></mesh>
			<mesh position={[0, 3.05, -9.03]}><planeGeometry args={[2.05, 2.72]} /><meshStandardMaterial map={cartaz()} roughness={0.8} /></mesh>
			{fotos.map(({p, r}, i) => (
				<group key={i}>
					<mesh position={[p[0], p[1], -9.04 + i * 0.001]} rotation={[0, 0, r]}><planeGeometry args={[0.82, 0.82]} /><meshStandardMaterial map={cartazinho(i)} roughness={0.7} /></mesh>
					<mesh position={[p[0], p[1] + 0.34, -8.99]}><sphereGeometry args={[0.045, 10, 8]} /><Mt c="#ff3050" e={RUBRO} ei={0.9} /></mesh>
					{(() => { const k = eo((s - T.ele - 0.1 - i * 0.05) / 0.5), x = 0 - p[0], y = 3.95 - p[1] - 0.34, c = Math.hypot(x, y); return k > 0 ? <mesh position={[p[0] + x * k / 2, p[1] + 0.34 + y * k / 2, -8.98]} rotation={[0, 0, Math.atan2(y, x)]}><boxGeometry args={[c * k, 0.018, 0.012]} /><meshBasicMaterial color={[1.9, 0.18, 0.32]} toneMapped={false} /></mesh> : null; })()}
				</group>
			))}
			<Letreiro texto="?" tam={1.9} pos={[0, 3.05, -8.6]} rot={[0, Math.sin(s * 2) * 0.35, 0]} cor={VERDE} forca={0.95} prof={0.2} escala={eo((s - T.sobreviveu) / 0.35) * L((T.em2016 + 0.4 - s) / 0.3)} />
			{/* mesa */}
			<mesh position={[0, 1.0, -6.6]}><boxGeometry args={[4.4, 0.12, 2.5]} /><Mt c="#6a4228" r={0.45} /></mesh>
			{[-1, 1].map((d) => <mesh key={d} position={[d * 1.7, 0.5, -6.6]}><boxGeometry args={[0.9, 1, 2.2]} /><Mt c="#553420" r={0.6} /></mesh>)}
			<group position={[1.62, 1.06, -7.3]}>
				<mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.17, 0.2, 0.06, 24]} /><Mt c="#d2a23a" m={0.6} r={0.3} /></mesh>
				<mesh position={[0, 0.32, 0]}><cylinderGeometry args={[0.025, 0.025, 0.6, 10]} /><Mt c="#d2a23a" m={0.6} r={0.3} /></mesh>
				<mesh position={[0, 0.62, 0.05]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.9]}><capsuleGeometry args={[0.13, 0.34, 8, 20]} /><Mt c="#0f8a56" e={VERDE} ei={0.75 * apaga} r={0.3} /></mesh>
			</group>
			<group position={[0, 1.07, -6.45]}>
				<mesh rotation={[-Math.PI / 2, 0, 0.03]} position={[0, 0.01, 0]}><planeGeometry args={[1.45, 1.87]} /><meshStandardMaterial map={pasta()} roughness={0.8} /></mesh>
				{car > 0 && <mesh rotation={[-Math.PI / 2, 0, 0.24]} position={[0, 0.02 + 1.6 * Math.pow(1 - car, 2), 0.32]} scale={1 + 0.7 * (1 - car)}><planeGeometry args={[1.32, 0.54]} /><meshBasicMaterial map={carimbo()} transparent opacity={car} color={[1.5, 1.2, 1.2]} toneMapped={false} /></mesh>}
				{/* a gravata de clipe que ele deixou no avião */}
				<group position={[-1.2, 0.02, 0.1]} rotation={[-Math.PI / 2, 0, 0.25]} scale={2.9}><mesh position={[0, 0.16, 0]}><extrudeGeometry args={[new THREE.Shape([[-0.02, 0], [0.02, 0], [0.042, -0.27], [0, -0.33], [-0.042, -0.27]].map(([x, y]) => new THREE.Vector2(x, y))), {depth: 0.008, bevelEnabled: false}]} /><Mt c="#07080c" r={0.5} /></mesh><mesh position={[0, 0.175, 0.006]}><boxGeometry args={[0.05, 0.036, 0.02]} /><Mt c="#07080c" r={0.5} /></mesh><mesh position={[0, 0.03, 0.012]}><boxGeometry args={[0.062, 0.011, 0.006]} /><Mt c="#ffd05a" m={0.7} r={0.25} e="#ffb030" ei={0.4} /></mesh></group>
				<Maco velho={1} pos={[1.22, 0.07, 0.3]} rot={[0, 0.5, 0]} esc={0.55} />
				{/* jornal com o nome trocado */}
				{jor > 0.01 && (
					<group position={[lerp(3.4, 0, jor), 0.05 + 0.5 * Math.sin(jor * Math.PI), lerp(1.6, 0.04, jor)]} rotation={[-Math.PI / 2, 0, lerp(-1.1, -0.03, jor)]}>
						<mesh><planeGeometry args={[1.62, 2.09]} /><meshStandardMaterial map={jornal()} roughness={0.9} side={THREE.DoubleSide} /></mesh>
						<Letreiro texto="DAN COOPER" tam={0.15} pos={[0, 0.17, 0.05]} cor="#ffffff" forca={0.12} prof={0.3} escala={dan * (1 - db)} />
						<Letreiro texto="D.B. COOPER" tam={0.15} pos={[0, 0.17, 0.07 + 0.3 * (1 - db)]} cor={RUBRO} forca={1.3} prof={0.3} escala={db * (1 + 0.6 * (1 - db))} />
						{s > T.erro && [0, 1].map((i) => <mesh key={i} position={[0, 0.17 - i * 0.0, 0.13]} rotation={[0, 0, i ? -0.13 : 0.13]}><boxGeometry args={[1.45 * eo((s - T.erro - i * 0.12) / 0.2), 0.028, 0.01]} /><meshBasicMaterial color={[0.2, 0.95, 0.5]} toneMapped={false} /></mesh>)}
					</group>
				)}
				{foto > 0.01 && <mesh position={[lerp(-2.6, 0, foto), 0.42 + 0.3 * Math.sin(foto * Math.PI), lerp(1.4, 0.05, foto)]} rotation={[-Math.PI / 2, 0, lerp(1, 0.05, foto)]}><planeGeometry args={[1.2, 1.2]} /><meshBasicMaterial map={fotoCeu()} color={[0.75 + luz * 0.6, 0.75 + luz * 0.6, 0.8 + luz * 0.7]} side={THREE.DoubleSide} /></mesh>}
			</group>
			<Particulas s={s} n={90} caixa={[[-3.5, 0.6, -8.6], [3.5, 4.8, 4]]} cor={AMBAR} tam={0.05} vel={[0.12, 0.08, 0]} op={0.6} />
			<Brilho pos={[0, 5.9, -5]} tam={6} cor={AZUL} op={0.18} />
		</group>
	);
};
export {chave};

// gorila-invisivel · cenários: o ginásio (gancho e chamada), o vídeo de 1999 visto pela TV, a sala de tomografia com a turma de
// radiologistas (o gorila escondido passa no corredor de vidro lá atrás) e o olho/cérebro. Quem monta é a orquestra (gorila.tsx).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RUIDO, useShader} from '../estrela-belem/kit';
import {Brilho, D, L, Particulas, V3, eio, eo, lerp, rnd} from '../seca-1877/base';
import {Bola, Cerebro, Feixe, Gorila, Icone, LILAS, LIMA, Olho, Pessoa, ROSA, SEGURA, SOLTO, ULTRA, lerpB, luzMat, mat} from './kit';

export const X1 = 1000, X2 = 2000, X3 = 3000, TURMA = 18, CER = 14, VIU = 28;

// ---------------------------------------------------------------- piso (madeira escura encerada com linhas de luz)
const Piso: React.FC<{pos?: V3; quadra?: number; tam?: [number, number]; brilho?: number; cor?: string}> = ({pos = [0, 0, 0], quadra = 1, tam = [60, 50], brilho = 1, cor = ULTRA}) => {
	const m = useShader(`${RUIDO} uniform float uQ,uB; uniform vec3 uC; varying vec3 vP; varying vec3 vW; float ln(float d,float w){ return smoothstep(w+.02,w,abs(d))+.28*exp(-abs(d)*7.); }
		void main(){ vec2 p=vP.xz; float tb=floor(p.x*2.2); float ju=smoothstep(.0,.03,abs(fract(p.x*2.2)-.5)*-1.+.5); float n=no(vec3(tb*3.1,p.y*.7+tb*5.,0.)); float g=fbm(vec3(p.x*9.,p.y*.9,2.)); vec3 c=mix(vec3(.05,.025,.12),vec3(.105,.055,.21),n*.6+g*.5)*ju;
		vec2 q=p-vec2(0.,-1.6); float r=length(q); float l=0.; if(uQ>.5){ l+=ln(r-2.75,.035); l+=ln(p.x-7.4,.04)+ln(p.x+7.4,.04); l+=ln(q.y,.03)*step(2.75,r)*.8; l+=ln(length(p-vec2(0.,-9.))-4.2,.035)*.8; } c+=vec3(.62,1.,.1)*l*.75*uB;
		float d=length(vW.xz-cameraPosition.xz); c+=uC*.10*exp(-r*r*.05); c+=uC*.05*pow(clamp(1.-abs(normalize(vW-cameraPosition).y),0.,1.),6.); c=mix(c,vec3(.022,.01,.055),1.-exp(-d*d*.0011)); gl_FragColor=vec4(c,1.); }`, {uQ: quadra, uB: brilho, uC: cor});
	return <mesh position={pos} material={m}><planeGeometry args={tam} onUpdate={(g) => { if (!g.userData.r) { g.rotateX(-Math.PI / 2); g.userData.r = 1; } }} /></mesh>;
};

// ---------------------------------------------------------------- ginásio
const geoRede = (() => { const l: THREE.Vector3[] = []; for (let i = 0; i < 12; i++) for (const d of [-1, 1]) for (let k = 0; k < 5; k++) { const f = (j: number) => { const a = (i / 12) * Math.PI * 2 + d * j * 0.26, r = 0.34 - j * 0.032; return new THREE.Vector3(Math.cos(a) * r, -j * 0.14, Math.sin(a) * r); }; l.push(f(k), f(k + 1)); } return new THREE.BufferGeometry().setFromPoints(l); })();
const Ginasio: React.FC<{s: number}> = ({s}) => (
	<group>
		<Piso />
		{/* fundo: arquibancada com frisos de luz */}
		{Array.from({length: 7}).map((_, i) => <group key={i} position={[0, 0.35 + i * 0.62, -10.5 - i * 0.95]}><mesh material={mat('#1b1138', 0.12)}><boxGeometry args={[34, 0.7, 1]} /></mesh><mesh position={[0, 0.36, 0.5]} material={luzMat(i % 3 === 1 ? ROSA : ULTRA, 0.75 - i * 0.06)}><boxGeometry args={[34, 0.035, 0.03]} /></mesh></group>)}
		<mesh position={[0, 7, -18]} material={mat('#140b2c', 0.15)}><boxGeometry args={[60, 18, 0.3]} /></mesh>
		{[-9, -4.5, 0, 4.5, 9].map((x) => <mesh key={x} position={[x, 8.6, -17.8]} material={luzMat(ULTRA, 0.7)}><boxGeometry args={[2.8, 0.09, 0.05]} /></mesh>)}
		{/* tabela */}
		<group position={[0, 4.5, -9.3]}><mesh material={mat('#2c1c56', 0.25)}><boxGeometry args={[2.3, 1.4, 0.08]} /></mesh>{([[0, 0.7, 2.36, 0.06], [0, -0.7, 2.36, 0.06], [1.15, 0, 0.06, 1.4], [-1.15, 0, 0.06, 1.4], [0, 0.16, 0.7, 0.045], [0, -0.36, 0.7, 0.045], [0.33, -0.1, 0.045, 0.5], [-0.33, -0.1, 0.045, 0.5]] as number[][]).map(([x, y, w, h], i) => <mesh key={i} position={[x, y, 0.06]} material={luzMat(LILAS, i < 4 ? 0.95 : 0.7)}><boxGeometry args={[w, h, 0.03]} /></mesh>)}
			<mesh position={[0, -0.42, 0.45]} rotation={[Math.PI / 2, 0, 0]} material={luzMat('#ff7a2e', 1.4)}><torusGeometry args={[0.35, 0.028, 8, 36]} /></mesh><lineSegments geometry={geoRede} position={[0, -0.42, 0.45]}><lineBasicMaterial color="#d8c8ff" transparent opacity={0.6} /></lineSegments>
			<mesh position={[0, -2.6, -0.4]} material={mat('#24163f', 0.15)}><boxGeometry args={[0.22, 4.4, 0.22]} /></mesh></group>
		{([[-4.4, ULTRA], [4.4, ROSA]] as [number, string][]).map(([x, c], i) => <React.Fragment key={x}><Feixe a={[x, 9, -5]} b={[x * 0.12 + Math.sin(s * 0.6 + i * 2) * 0.5, 0, -1.4]} r={2.7} cor={c} op={0.2} /><mesh position={[x, 9.05, -5]} material={luzMat(c, 1.6)}><sphereGeometry args={[0.24, 16, 12]} /></mesh></React.Fragment>)}
		<hemisphereLight args={['#a890ff', '#1c1030', 0.85]} />
		<directionalLight position={[-7, 9, -8]} intensity={2} color="#9a6cff" /><directionalLight position={[7, 7, -7]} intensity={1.5} color="#ff5aa8" /><directionalLight position={[2, 6, 10]} intensity={1.35} color="#fff0e4" />
		<Particulas s={s} n={150} caixa={[[-6, 0, -9], [6, 8, 6]]} cor="#c8a8ff" tam={0.06} vel={[0.15, 0.12, 0.05]} op={0.5} />
	</group>
);
// a roda: 3 de branco (trocam a bola) e 3 de escuro, andando devagar em círculo. Tudo função de s: serve negativo na chamada.
const PASSE = 0.92;
const lugar = (i: number, s: number): V3 => { const a = (i / 6) * Math.PI * 2 + s * 0.34 + 0.5; return [Math.cos(a) * 1.75, 0, -1.7 + Math.sin(a) * 1.35]; };
const Jogo: React.FC<{s: number; foco?: number; esc?: number}> = ({s, foco = 0}) => {
	const t = s / PASSE, n = Math.floor(t), q = t - n, m3 = (x: number) => ((x % 3) + 3) % 3, de = m3(n) * 2, para = m3(n + 1) * 2;
	const A = lugar(de, s), B = lugar(para, s), u = L((q - 0.22) / 0.62), frente = (P: V3, Q: V3): V3 => { const d = Math.hypot(Q[0] - P[0], Q[2] - P[2]); return [P[0] + ((Q[0] - P[0]) / d) * 0.5, 1.16, P[2] + ((Q[2] - P[2]) / d) * 0.5]; };
	const a = frente(A, B), b = frente(B, A), bola: V3 = [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * 0.42, lerp(a[2], b[2], u)];
	return (
		<>
			{[0, 1, 2, 3, 4, 5].map((i) => {
				const P = lugar(i, s), br = i % 2 === 0, alvo = i === de ? B : i === para ? A : bola, r = Math.atan2(alvo[0] - P[0], alvo[2] - P[2]), k = i === de ? 1 - eo((q - 0.5) / 0.4) * 0.75 : i === para ? eo((q - 0.15) / 0.4) : br ? 0.25 : 0.35;
				// quem escurece no destaque é o time de escuro
				return <React.Fragment key={i}><Pessoa pos={P} rot={r} s={s} i={i} camisa={br ? '#f6f2ff' : '#34225f'} brilho={br ? 0.2 + foco * 0.12 : 0.12} short={br ? '#6a48d8' : '#1a1032'} anda={0.55} fase={s * 5 + i * 1.3} dir={lerpB(SOLTO, SEGURA, k)} esq={lerpB(SOLTO, SEGURA, k)} />{br && foco > 0.01 && <mesh position={[P[0], 0.03, P[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={foco} material={luzMat(LIMA, 1.3)}><torusGeometry args={[0.44, 0.032, 8, 40]} /></mesh>}</React.Fragment>;
			})}
			<Bola pos={bola} r={0.16} giro={s * 7} />
		</>
	);
};

// ================================================================ gancho e chamada
export const Gancho: React.FC<{s: number; T: D; volta: boolean}> = ({s, T, volta}) => {
	// anda sempre na mesma velocidade: na chamada vem de x negativo e chega ao centro no último quadro (= quadro 0)
	const some = volta ? 0 : eio((s - T.nao + 0.75) / 0.8), x = s * 0.62, perto = s - T.passou + 0.55;
	return (
		<group>
			<Ginasio s={s} /><Jogo s={s} />
			<pointLight position={[0, 2.6, 4]} intensity={9} distance={9} color="#ffe0f0" />
			<Gorila pos={[x, 0, 1.15]} rot={0.42} esc={1.12} s={s} anda={0.8} fase={s * 5.2 + 0.9} rim={some > 0.3 ? LIMA : '#a878ff'} forca={1.5} luz={1.25} fantasma={some * 0.96} cabeca={[0, -0.32, 0]} />
			{!volta && perto > 0 && <Gorila pos={[-2.6 + perto * 2.6, 0.1, 3.4]} rot={1.25} esc={1.2} s={s} anda={1} fase={s * 7} rim={ROSA} fantasma={0.97} />}
		</group>
	);
};

// ================================================================ 1 · o vídeo de 1999, visto pela TV
const TV: V3 = [0, 2.35, 9];
const geoParede = (() => { const s = new THREE.Shape(); s.moveTo(-30, -6); s.lineTo(30, -6); s.lineTo(30, 26); s.lineTo(-30, 26); s.lineTo(-30, -6); const f = new THREE.Path(), w = 2.45, h = 1.85; f.moveTo(-w, -h); f.lineTo(-w, h); f.lineTo(w, h); f.lineTo(w, -h); f.lineTo(-w, -h); s.holes.push(f); return new THREE.ShapeGeometry(s); })();
const geoMoldura = (() => { const cx = (w: number, h: number, r: number, p: THREE.Path) => { p.moveTo(-w + r, -h); p.lineTo(w - r, -h); p.quadraticCurveTo(w, -h, w, -h + r); p.lineTo(w, h - r); p.quadraticCurveTo(w, h, w - r, h); p.lineTo(-w + r, h); p.quadraticCurveTo(-w, h, -w, h - r); p.lineTo(-w, -h + r); p.quadraticCurveTo(-w, -h, -w + r, -h); }; const s = new THREE.Shape(); cx(2.85, 2.3, 0.35, s); const f = new THREE.Path(); cx(2.3, 1.7, 0.4, f); s.holes.push(f); return new THREE.ExtrudeGeometry(s, {depth: 0.7, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 10}); })();
const Televisao: React.FC<{s: number; op: number}> = ({s, op}) => {
	const tela = useShader('uniform float uT,uO; varying vec2 vU; void main(){ float l=.5+.5*sin(vU.y*300.); float b=exp(-pow((fract(vU.y+uT*.35)-.5)/.05,2.)); vec2 c=abs(vU-.5)*2.; float v=smoothstep(.6,1.25,length(c)); gl_FragColor=vec4(mix(vec3(.5,.3,1.),vec3(.02,.0,.06),max(l*.8,v)),uO*(.1+.22*l+.5*v+.12*b)); }', {uT: s, uO: op}, {transparent: true, depthWrite: false});
	return (
		<group position={TV}>
			<mesh geometry={geoParede} position={[0, 0, 0]} material={mat('#1a1036', 0.22, 0.95, {side: THREE.DoubleSide})} />
			<mesh geometry={geoMoldura} material={mat('#3b2a63', 0.16, 0.45)} />
			<mesh position={[0, 0, 0.35]} material={tela}><planeGeometry args={[4.7, 3.5]} /></mesh>
			{[0, 1, 2].map((i) => <mesh key={i} position={[1.7 + i * 0.32, -2.0, 0.8]} rotation={[Math.PI / 2, 0, 0]} material={i === 2 ? luzMat(ROSA, 1.6) : mat('#c8b8f0', 0.3)}><cylinderGeometry args={[0.08, 0.08, 0.08, 16]} /></mesh>)}
			{[-1, 1].map((d) => <mesh key={d} position={[d * 0.55, 3.1, 0.3]} rotation={[0, 0, d * -0.6]} material={mat('#d8ccf4', 0.35, 0.3)}><cylinderGeometry args={[0.025, 0.03, 1.8, 8]} /></mesh>)}
			<mesh position={[0, 2.38, 0.3]} material={mat('#2a1c4c', 0.15)}><boxGeometry args={[0.9, 0.16, 0.5]} /></mesh>
			<mesh position={[0, -2.62, 0.5]} material={mat('#50307e', 0.14)}><boxGeometry args={[6.4, 0.28, 1.6]} /></mesh><mesh position={[0, -2.46, 1.32]} material={luzMat(ULTRA, 1.2)}><boxGeometry args={[6.4, 0.04, 0.03]} /></mesh>
			{[-7, 7].map((x) => <mesh key={x} position={[x, 3, 0.1]} material={luzMat(ROSA, 0.9)}><boxGeometry args={[0.08, 9, 0.05]} /></mesh>)}
		</group>
	);
};
export const Video99: React.FC<{s: number; T: D}> = ({s, T}) => {
	const entra = eo((s - T.alguem + 0.45) / (T.bate - T.alguem + 0.35)), sai = Math.max(0, s - T.vai - 0.05), gx = lerp(3.9, 0, L((s - T.alguem + 0.45) / (T.bate - T.alguem + 0.35))) - sai * 2.9, bate = eo((s - T.bate + 0.1) / 0.2) * L((T.vai + 0.2 - s) / 0.25), andando = s > T.alguem - 0.5 && (entra < 0.999 || sai > 0) ? 1 : 0;
	const foco = eo((s - T.contar + 0.5) / 0.5) * L((T.cerca - 0.2 - s) / 0.4), fora = L((s - T.mil) / 0.1) * (s < T.gente + 0.4 ? 1 : 0);
	return (
		<group position={[X1, 0, 0]}>
			<Ginasio s={s} /><Jogo s={s} foco={foco} />
			{s > T.alguem - 0.6 && s < T.vai + 3 && <Gorila pos={[gx, 0, 0.55]} rot={bate > 0.3 ? 0 : -1.25} esc={1.12} s={s} anda={andando} fase={s * 7} bate={bate} rim="#a878ff" forca={1.4} luz={1.15} />}
			<pointLight position={[0, 3, 5]} intensity={12} distance={10} color="#ffe6f2" />
			<Televisao s={s} op={s < T.tarefa || s > T.cerca - 0.6 ? 0.8 : 0} />
			<pointLight position={[0, 3, 12.5]} intensity={18} distance={13} color="#a47cff" /><pointLight position={[0, 5.5, 18]} intensity={22} distance={14} color="#ffb0d8" />
			{/* os dois psicólogos, sem retratar ninguém */}
			{fora > 0 && [-1, 1].map((d) => <Pessoa key={d} liso pos={[d * 1.42, 0, 13]} rot={d > 0 ? -0.55 : 0.55} esc={0.92} s={s} i={d > 0 ? 4 : 3} camisa={d > 0 ? '#7a4ae0' : '#d83a86'} short="#1c1230" oculos={d < 0} dir={d > 0 ? {o: [-0.35, 0, 0.2], c: -1.3} : {o: [-0.7, 0, 0.1], c: -1.2 + Math.sin(s * 5) * 0.2}} esq={d > 0 ? {o: [-0.5, 0, 1.2 + Math.sin(s * 3) * 0.06], c: -0.4} : SOLTO} />)}
			{/* a plateia: metade não viu */}
			{s > T.vai && [0, 1].map((f) => [0, 1, 2, 3, 4].map((c) => { const n = f * 5 + c, x = (c - 2) * 0.83 + (f ? 0.1 : -0.1), z = 14.4 + f * 1.9, viu = [1, 0, 1, 0, 0, 0, 1, 1, 0, 1][n] === 1, k = eo((s - T.cerca - 0.12 - n * 0.075) / 0.25); return <group key={n} position={[x, -0.6 + f * -0.05, z]}><Pessoa pos={[0, -0.42, 0]} rot={Math.PI} s={s} i={n} camisa={['#7a4ae0', '#d83a86', '#4a6ad8', '#b04ac8', '#6a3ac0'][(n * 2) % 5]} /><mesh position={[0, 0.5, 0.33]} material={mat('#2c1d52', 0.18)}><boxGeometry args={[0.66, 0.95, 0.09]} /></mesh><Icone pos={[0, 1.95, 0]} aberto={viu} tam={0.23 * k * (1 + 0.05 * Math.sin(s * 6 + n))} /></group>; }))}
		</group>
	);
};

// ================================================================ 2 · os especialistas
export const GCT: V3 = [0.98, 3.75, 0.16]; // gorila dentro do pulmão, no painel
const Tomografia: React.FC<{s: number}> = ({s}) => {
	const m = useShader(`${RUIDO} uniform float uT; varying vec2 vU; float el(vec2 p,vec2 c,vec2 r,float a){ p-=c; p=mat2(cos(a),-sin(a),sin(a),cos(a))*p; return length(p/r); }
		void main(){ vec2 p=(vU-.5)*2.; float w=(fbm(vec3(p*3.,1.))-.5)*.09; float corpo=el(p,vec2(0.,0.),vec2(.95,.76),0.)+w*.5; float n=fbm(vec3(p*14.,2.)); vec3 c=vec3(.012,.006,.035);
		float t=1.-smoothstep(.97,1.,corpo); c=mix(c,vec3(.12,.085,.21)*(.7+.6*n),t); float mus=1.-smoothstep(.86,.89,corpo); c=mix(c,vec3(.21,.16,.33)*(.7+.6*n),mus);
		for(int i=0;i<11;i++){ float a=-2.75+float(i)*.55; vec2 q=vec2(cos(a)*.81,sin(a)*.64); float b=el(p,q,vec2(.085,.032),-(a+1.57)); c=mix(c,vec3(.68,.6,.8),1.-smoothstep(.75,1.,b)); }
		float pe=el(p,vec2(-.43,.05),vec2(.345,.52),-.12)+w, pd=el(p,vec2(.43,.07),vec2(.345,.53),.12)+w; float pu=min(pe,pd); float pl=1.-smoothstep(.96,1.,pu);
		vec3 ar=vec3(.03,.018,.075)+vec3(.05,.03,.10)*fbm(vec3(p*7.,uT*.25)); float vz=0.; for(int k=0;k<2;k++){ float e=k==0?7.:13.; vec2 g=p*e, ig=floor(g); vec2 o=vec2(h31(vec3(ig,float(k)+1.)),h31(vec3(ig,float(k)+5.)))*.6+.2; float ra=.05+.17*h31(vec3(ig,float(k)+9.)); ra*=.8+.2*sin(uT*1.5+o.x*20.); vz+=smoothstep(ra,ra*.55,length(fract(g)-o))*.7; } vz=min(vz,.8)+smoothstep(.022,.0,abs(fbm(vec3(p*3.6,3.+uT*.05))-.5))*.32; ar+=vec3(.42,.34,.62)*vz; c=mix(c,ar,pl); c+=vec3(.56,.36,1.)*exp(-abs(pu-.98)*26.)*.5*t;
		float cor=el(p,vec2(-.04,.02),vec2(.17,.3),.25)+w; c=mix(c,vec3(.3,.22,.44)*(.75+.5*n),1.-smoothstep(.93,1.,cor)); float es=el(p,vec2(0.,-.5),vec2(.13,.11),0.); c=mix(c,vec3(.72,.64,.84),1.-smoothstep(.85,1.,es)); c=mix(c,vec3(.1,.06,.2),1.-smoothstep(.0,.35,es));
		c*=.93+.07*sin(vU.y*500.); float vr=exp(-pow((fract(uT*.22)-vU.y)/.012,2.)); c+=vec3(.6,1.,.15)*vr*.25; gl_FragColor=vec4(c*.95,1.); }`, {uT: s});
	return <mesh position={[0, 3.3, 0.06]} material={m}><planeGeometry args={[5, 5]} /></mesh>;
};
const PEQ = Array.from({length: 48}, (_, i) => ({x: (i % 6) * 0.155, y: Math.floor(i / 6) * 0.155}));
// a turma do estudo: 24 radiologistas, 20 não viram. "sc" é o relógio da cena (no replay, volta no tempo).
const VIRAM = [4, 11, 13, 20];
const GOR_V = 3.35;
export const gorilaX = (sc: number, T: D) => -4.9 + (sc - T.oit - 0.1) * GOR_V;
const Turma: React.FC<{s: number; sc: number; T: D; todos?: number}> = ({s, sc, T, todos = 0}) => (
	<>
		{Array.from({length: 24}).map((_, n) => {
			const f = Math.floor(n / 6), c = n % 6, viu = VIRAM.includes(n), k = eo((sc - T.oit - 0.25 - (n * 7 % 24) * 0.055) / 0.25), x = (c - 2.5) * 1.04 + (f % 2 ? 0.18 : -0.18), y = f * 0.42, z = 1.7 - f * 1.15;
			const cor = todos || viu || k < 0.5 ? '#ece6ff' : '#40305f';
			return <group key={n} position={[x, y, z]}><Pessoa pos={[0, 0, 0]} rot={-x * 0.04} s={s} i={n} jaleco oculos={n % 4 === 0} camisa={cor} brilho={todos || (viu && k > 0.5) ? 0.22 : 0.1} short="#241844" /><Icone pos={[0, 2.18, 0.05]} aberto={viu || todos > 0} tam={0.21 * (todos ? eo((todos * 2 - n * 0.045) / 0.3) : k)} /></group>;
		})}
		{[0, 1, 2, 3].map((f) => <group key={f} position={[0, f * 0.42 - 0.195, 1.7 - f * 1.15]}><mesh material={mat('#21143f', 0.16)}><boxGeometry args={[7.6, 0.42, 1.15]} /></mesh><mesh position={[0, 0.19, 0.58]} material={luzMat(todos ? LIMA : ULTRA, 0.9)}><boxGeometry args={[7.6, 0.03, 0.02]} /></mesh></group>)}
	</>
);
const Corredor: React.FC<{s: number; sc: number; T: D; mostra: number}> = ({s, sc, T, mostra}) => {
	const x = gorilaX(sc, T), para = eio((s - T.voce) / 0.35) * (mostra > 0 ? 1 : 0), dentro = x > -5.6 && x < 5.8;
	return (
		<group>
			<mesh position={[0, 5.0, -6.4]} material={mat('#50378f', 0.28)}><boxGeometry args={[14, 4, 0.1]} /></mesh>
			<mesh position={[0, 3.42, -5]} material={mat('#2c1b52', 0.2)}><boxGeometry args={[14, 0.12, 3]} /></mesh>
			{[-4.2, -1.4, 1.4, 4.2].map((d) => <group key={d} position={[d, 4.62, -6.3]}><mesh material={mat('#33215f', 0.2)}><boxGeometry args={[1.25, 2.3, 0.08]} /></mesh><mesh position={[0.45, -0.05, 0.08]} material={luzMat(LILAS, 0.7)}><sphereGeometry args={[0.05, 10, 8]} /></mesh><mesh position={[0, 0.6, 0.06]} material={mat('#8a68d8', 0.4)}><boxGeometry args={[0.6, 0.6, 0.02]} /></mesh></group>)}
			<pointLight position={[0, 6.2, -4.3]} intensity={16} distance={10} color="#b090ff" />
			{/* É ESTE: o gorila que passa de verdade enquanto a tela mostra os 83% */}
			{dentro && <Gorila pos={[x, 3.48, -5]} rot={lerp(1.3, 0, para)} esc={1.12} s={s} anda={1 - para} fase={x * 2.3} bate={0} acena={para} rim={mostra > 0.4 ? LIMA : '#8f6cf0'} forca={0.75 + mostra * 1.5} luz={0.95 + mostra * 0.7} />}
			{dentro && mostra > 0.01 && <><mesh position={[x, 4.62, -3.3]} scale={lerp(2, 1, mostra)} material={luzMat(LIMA, 1.4)}><torusGeometry args={[1.3, 0.042, 10, 64]} /></mesh><Brilho pos={[x, 4.6, -5.9]} tam={6 * mostra} cor={LIMA} op={0.4} /></>}
			{/* vidro: caixilhos */}
			{[-5.6, -2.8, 0, 2.8, 5.6].map((d) => <mesh key={d} position={[d, 4.95, -3.5]} material={mat('#6a4cc0', 0.3)}><boxGeometry args={[0.07, 3, 0.07]} /></mesh>)}
			{[3.48, 6.4].map((y) => <mesh key={y} position={[0, y, -3.5]} material={luzMat(ULTRA, 0.85)}><boxGeometry args={[11.2, 0.05, 0.08]} /></mesh>)}
		</group>
	);
};
export const Hospital: React.FC<{s: number; sc: number; T: D; mostra?: number}> = ({s, sc, T, mostra = 0}) => {
	const ap = eo((s - T.esc) / 0.6), q48 = L((s - T.q48 + 0.1) / 1.5), nod = eo((s - T.nod + 0.35) / 0.3), olhar = eio((s - T.emaior - 0.15) / 1.0), alvo = eo((s - T.olhou - 0.05) / 0.3), painel = mostra === 0;
	const cam = useMemo(() => new THREE.CatmullRomCurve3([[-1.7, 2.3, 0.3], [-0.6, 3.0, 0.3], [-1.4, 4.4, 0.3], [-0.5, 4.75, 0.3], [0.7, 2.4, 0.3], [1.55, 2.9, 0.3], [GCT[0], GCT[1] + 0.02, 0.3]].map((p) => new THREE.Vector3(...(p as V3)))), []);
	const trilha = useMemo(() => new THREE.TubeGeometry(cam, 160, 0.03, 6), [cam]);
	trilha.setDrawRange(0, Math.floor(olhar * 160) * 36);
	const pt = cam.getPoint(olhar);
	return (
		<group position={[X2, 0, 0]}>
			<Piso pos={[9, 0, 4]} quadra={0} tam={[60, 30]} />
			<hemisphereLight args={['#a890ff', '#1c1030', 0.8]} /><directionalLight position={[4, 9, 9]} intensity={1.25} color="#ffeef6" /><directionalLight position={[-8, 6, -4]} intensity={1.3} color="#8f5bff" />
			{/* parede em volta do vidro do corredor */}
			<mesh position={[2.4, 4.5, -3.7]} material={mat('#1a1036', 0.2)}><boxGeometry args={[20, 13, 0.2]} /></mesh><mesh position={[33.6, 4.5, -3.7]} material={mat('#1a1036', 0.2)}><boxGeometry args={[20, 13, 0.2]} /></mesh>
			<mesh position={[18, 1.65, -3.7]} material={mat('#1a1036', 0.2)}><boxGeometry args={[11.3, 3.7, 0.2]} /></mesh><mesh position={[18, 9.8, -3.7]} material={mat('#1a1036', 0.2)}><boxGeometry args={[11.3, 6.8, 0.2]} /></mesh>
			{/* luzes na parede entre o painel e a turma, para a panorâmica não passar no vazio */}
			{[4.2, 5.7, 7.2, 8.7, 10.2].map((x, i) => <mesh key={x} position={[x, 3.6, -3.55]} material={luzMat(i % 2 ? ROSA : ULTRA, 0.9)}><boxGeometry args={[0.07, 5.2 - (i % 2) * 1.4, 0.05]} /></mesh>)}
			{painel && (s < T.oit + 1 || s > T.emaior - 0.4) && <group>
				<mesh position={[0, 3.3, -0.12]} material={mat('#2d1f55', 0.15, 0.5)}><boxGeometry args={[5.5, 5.5, 0.3]} /></mesh>{[[0, 2.62, 5.3, 0.05], [0, -2.62, 5.3, 0.05], [2.62, 0, 0.05, 5.3], [-2.62, 0, 0.05, 5.3]].map(([x, y, w, h], i) => <mesh key={i} position={[x, 3.3 + y, 0.08]} material={luzMat(ULTRA, 1.4)}><boxGeometry args={[w, h, 0.04]} /></mesh>)}
				<Tomografia s={s} />
				<Brilho pos={[0, 3.3, -1.5]} tam={13} cor={ULTRA} op={0.35} /><pointLight position={[0, 3.3, 2]} intensity={13} distance={8} color="#a88cff" />
				{ap > 0.01 && <Gorila pos={[GCT[0], GCT[1] - 0.5 * ap, GCT[2]]} esc={[0.5 * ap, 0.5 * ap, 0.06]} s={s} rim={alvo > 0.5 ? LIMA : LILAS} forca={0.22 + alvo * 0.35} luz={1} cor={alvo > 0.5 ? '#7fae2a' : '#6d5f96'} bate={0.5} />}
				{/* o tamanho: 48 nódulos médios dão um gorila */}
				{s > T.q48 - 0.3 && s < T.emaior && <group position={[-1.42, 2.95, 0.28]}>{PEQ.map((p, i) => { const k = eo((q48 * 1.25 - i / 48) / 0.12); return k > 0.01 && <mesh key={i} position={[p.x, p.y + (1 - k) * 1.2, 0]} scale={0.068 * k} material={i === 0 && nod > 0.1 ? luzMat(LIMA, 1.7) : luzMat(ROSA, 1.05)}><sphereGeometry args={[1, 14, 10]} /></mesh>; })}{nod > 0.01 && <mesh scale={lerp(3, 1, nod)} material={luzMat(LIMA, 1.5)}><torusGeometry args={[0.15, 0.018, 8, 32]} /></mesh>}</group>}
				{s > T.emaior && <><mesh geometry={trilha} material={luzMat(ROSA, 1.3)} /><mesh position={pt} material={luzMat('#ffffff', 1.6)}><sphereGeometry args={[0.075, 16, 12]} /></mesh><Brilho pos={[pt.x, pt.y, 0.45]} tam={0.9} cor={ROSA} op={0.9} />{alvo > 0.01 && <mesh position={[GCT[0], GCT[1], 0.42]} scale={lerp(2.4, 1, alvo)} material={luzMat(LIMA, 1.5)}><torusGeometry args={[0.72, 0.03, 8, 56]} /></mesh>}</>}
				{[-1, 1].map((d) => <Pessoa key={d} pos={[d * 1.62, 0, 2.5]} rot={Math.PI + d * 0.75} esc={1.12} s={s} i={d > 0 ? 7 : 2} jaleco oculos camisa="#ece6ff" brilho={0.12} short="#241844" cabeca={[-0.22, 0, 0]} esq={d < 0 ? {o: [-1.5 + Math.sin(s * 2) * 0.05, 0, 0.1], c: -0.35} : {o: [-0.5, 0, -0.3], c: -1.8}} dir={d > 0 ? {o: [-0.6, 0, -0.35], c: -2.0} : SOLTO} />)}
			</group>}
			{(sc > T.oit - 0.8 || !painel) && <group position={[TURMA, 0, 0]}><Turma s={s} sc={sc} T={T} /><Corredor s={s} sc={sc} T={T} mostra={mostra} /><pointLight position={[0, 5, 6]} intensity={22} distance={13} color="#ffe6f4" /></group>}
			<Particulas s={s} n={90} caixa={[[-4, 0, 0], [24, 8, 8]]} cor="#c8a8ff" tam={0.05} vel={[0.12, 0.1, 0]} op={0.45} />
		</group>
	);
};

// ================================================================ 3 · o olho e o cérebro
const BOLAS = Array.from({length: 34}, (_, i) => ({x: (rnd(i, 1) - 0.5) * 7.6, z: -3.4 + rnd(i, 2) * 6.6, r: 0.2 + rnd(i, 3) * 0.12})).filter((b) => Math.hypot(b.x - 0.5, b.z - 0.6) > 1);
const EY: V3 = [0, 5.3, -3];
export const Mente: React.FC<{s: number; T: D}> = ({s, T}) => {
	const passa = L((s - T.olho + 0.25) / (T.mas2 - T.olho + 0.25)), alvo: V3 = [lerp(-3.6, 3.4, eio(passa)), 0, 0.4], feixe = eo((s - T.olho + 0.45) / 0.35), dx = alvo[0] - EY[0], olhando = eio((s - T.olho + 0.55) / 0.4);
	const viu = eo((s - T.avis + 0.1) / 0.35), pisca = Math.exp(-Math.pow((s - T.nome - 1.6) / 0.07, 2));
	return (
		<group position={[X3, 0, 0]}>
			<Piso pos={[14, 0, 0]} quadra={0} tam={[80, 40]} />
			<hemisphereLight args={['#a890ff', '#1c1030', 0.8]} /><directionalLight position={[-7, 9, -8]} intensity={1.5} color="#9a6cff" /><directionalLight position={[4, 7, 9]} intensity={1.1} color="#ffeef6" />
			{/* arcos de luz ao fundo, para o cenário ter profundidade */}
			{Array.from({length: 14}).map((_, i) => <mesh key={i} position={[-6 + i * 3.4, 0, -11 - (i % 3) * 3]} material={luzMat(i % 3 === 1 ? ROSA : ULTRA, 0.55)}><torusGeometry args={[4.2 + (i % 3) * 1.6, 0.035, 8, 60, Math.PI]} /></mesh>)}
			{s < T.cer + 0.8 && <group>
				<Brilho pos={[0, 5.3, -7]} tam={17} cor={ULTRA} op={0.32} />
				<Olho pos={EY} r={2.1} s={s} rot={[lerp(0.05, 0.72, olhando), Math.atan2(dx, 6) * olhando + Math.sin(s * 1.7) * 0.05 * (1 - olhando), 0]} pupila={lerp(0.19, 0.26, olhando) - pisca * 0.05} />
				<Feixe a={[EY[0] + dx * 0.12, EY[1] - 0.9, EY[2] + 1.7]} b={alvo} r={1.35} cor={LIMA} op={0.42 * feixe} />
				{feixe > 0.05 && <mesh position={[alvo[0], 0.02, alvo[2]]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.35, 48]} /><meshBasicMaterial color={LIMA} transparent opacity={0.2 * feixe} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>}
				{BOLAS.map((b, i) => { const k = feixe * L(1.5 - Math.hypot(b.x - alvo[0], b.z - alvo[2])); return <group key={i}><Bola pos={[b.x, b.r, b.z]} r={b.r} giro={i} halo={k * 0.8} />{k > 0.1 && <mesh position={[b.x, 0.03, b.z]} rotation={[-Math.PI / 2, 0, 0]} scale={k} material={luzMat(LIMA, 1.4)}><torusGeometry args={[b.r * 1.5, 0.025, 6, 32]} /></mesh>}</group>; })}
				<Gorila pos={[0.5, 0, 0.6]} esc={1.15} s={s} rim={ULTRA} fantasma={0.93} />
			</group>}
			{/* o cérebro deixa entrar só o que espera: as bolas passam pelo anel, o gorila é barrado */}
			{s > T.mas2 - 0.6 && s < T.avis + 0.5 && <group position={[CER, 0, 0]}>
				<Brilho pos={[0, 5, -3]} tam={13} cor={ROSA} op={0.35} />
				<Cerebro pos={[0, 4.75, -0.5]} esc={1.5} rot={[0.12, -1.05 + Math.sin(s * 0.9) * 0.12, 0]} s={s} pulso={0.5 + 0.5 * Math.sin(s * 9)} />
				<group position={[0, 2.95, 0.3]} rotation={[Math.PI / 2 - 0.35, 0, 0]}><mesh material={luzMat(LIMA, 1.5)}><torusGeometry args={[1.0, 0.055, 10, 56]} /></mesh><mesh material={luzMat(ULTRA, 1.1)}><torusGeometry args={[1.18, 0.025, 8, 56]} /></mesh></group>
				{Array.from({length: 7}).map((_, i) => { const t = ((s * 0.85 + i / 7) % 1 + 1) % 1, a = i * 2.4; return <Bola key={i} pos={[Math.cos(a) * 0.55 * (1 - t * 0.6), lerp(0.2, 4.5, t), 0.35 + Math.sin(a) * 0.4 * (1 - t)]} r={0.21 * L(t * 8) * L((1 - t) * 6) + 0.001} giro={s * 3 + i} halo={0.55} />; })}
				{[-1, 1].map((d) => { const t = L((s - T.so + 0.5 + (d > 0 ? -0.25 : 0)) / 0.55), v = Math.max(0, s - T.so - 0.05 - (d > 0 ? 0.25 : 0)); return <group key={d} position={[d * (0.95 + v * 0.55), lerp(0, 1.15, eo(t)) - Math.min(1.15, v * v * 2.6), 0.9]} rotation={[0, 0, -d * Math.min(0.5, v * 0.9)]}><Gorila pos={[0, 0, 0]} esc={0.72} s={s} rot={-d * 0.4} rim={ROSA} forca={1.6} luz={1.2} fantasma={L(v * 1.6) * 0.92} bate={0.3} /></group>; })}
				<pointLight position={[0, 3, 4]} intensity={14} distance={9} color="#ffd8f0" />
			</group>}
			{/* depois, avisados: todos viram */}
			{s > T.dep - 0.5 && <group position={[VIU, 0, 0]}>
				<group position={[0, 0, -2.6]}><Turma s={s} sc={0} T={T} todos={Math.max(0.001, L((s - T.todos + 0.15) / 0.9))} /></group>
				<Gorila pos={[0, 0, 2.4]} esc={1.15} s={s} rim={viu > 0.4 ? LIMA : ULTRA} forca={1 + viu * 0.9} luz={0.5 + viu * 1} fantasma={0.93 * (1 - viu)} bate={eo((s - T.todos + 0.05) / 0.2)} />
				<Feixe a={[0, 9.5, 3]} b={[0, 0, 2.5]} r={1.6} cor={LIMA} op={0.4 * viu} /><pointLight position={[0, 4, 5.5]} intensity={6 + 16 * viu} distance={10} color="#f4ffd8" />
			</group>}
			<Particulas s={s} n={160} caixa={[[-6, 0, -6], [34, 9, 6]]} cor="#c8a8ff" tam={0.06} vel={[0.15, 0.15, 0]} op={0.5} />
		</group>
	);
};

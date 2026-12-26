// Motor das jornadas "Você é..." (@lobaoooauauau): UMA maquete contínua, câmera sempre andando atrás do personagem,
// pílulas presas aos objetos, título no topo, CTA no fim e volta ao primeiro enquadramento. Ver src/projetos/voce-presente.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import type {Cena, Edit, Som} from '../../motor/plano';
import type {CenaPeca, Peca} from '../peca';
import {poppins} from '../../motor/tema';
import {Esf, rampa, suave, type Humor, type V3} from './kit';

type Palavra = {text: string; startMs: number; endMs: number; timestampMs: number | null; confidence: number | null};

// Tempo (segundos) de uma frase da narração: t('a campainha') = começo; t.fim('a campainha') = fim.
export const tempos = (palavras: Palavra[]) => {
	const limpa = (x: string) => x.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
	const lista = palavras.map((p) => limpa(p.text));
	const achar = (frase: string, n = 1) => {
		const alvo = frase.split(/\s+/).map(limpa).filter(Boolean);
		let vez = 0;
		for (let i = 0; i + alvo.length <= lista.length; i++) {
			if (alvo.every((a, k) => lista[i + k] === a) && ++vez === n) return [i, i + alvo.length - 1];
		}
		throw new Error(`Frase não encontrada na narração: "${frase}" (${n})`);
	};
	const t = (frase: string, n = 1) => palavras[achar(frase, n)[0]].startMs / 1000;
	t.fim = (frase: string, n = 1) => palavras[achar(frase, n)[1]].endMs / 1000;
	t.total = palavras[palavras.length - 1].endMs / 1000 + 0.45;
	return t;
};

// Chave de câmera: [segundo, posição, alvo, fov, 'g'?]. Com 'g', posição e alvo são relativos ao personagem (a câmera segue).
export type ChaveCam = [number, V3, V3, number] | [number, V3, V3, number, 'g'];
export type Pilula = {texto: string; de: number; ate: number; ponto: V3 | 'voce'; cor?: string};
export type Titulo = {texto: string; de: number; ate: number};
export type Mundo = {
	camera: ChaveCam[];
	trajeto: [number, V3][]; // onde o personagem está em cada segundo (repita a mesma posição para ele ficar parado)
	escala?: [number, number][];
	humor: [number, Humor][];
	estica?: [number, number][]; // >0 estica (queda, puxão), <0 achata (impacto)
	personagem: React.FC<{humor: Humor; q: number; s: number}>; // desenhado com o centro em (0,0,0), ~2 de altura, rosto para +z
	cenario: React.FC<{s: number; q: number}>; // a maquete inteira
	ceu: (s: number) => [string, string]; // cor de cima e de baixo do céu
	luz?: (s: number) => number; // 1 = dia; menor = noite/interior
	pilulas: Pilula[];
	titulos: Titulo[];
	cta: {de: number; pergunta: string};
};

// Hermite monotônico: passa pelas chaves sem tranco e sem ultrapassar (chaves iguais = parado).
export const hermite = (ks: [number, number][], s: number): number => {
	const n = ks.length;
	if (s <= ks[0][0]) return ks[0][1];
	if (s >= ks[n - 1][0]) return ks[n - 1][1];
	let i = 0;
	while (i < n - 2 && s > ks[i + 1][0]) i++;
	const d = (k: number) => (ks[k + 1][1] - ks[k][1]) / (ks[k + 1][0] - ks[k][0]);
	const tang = (k: number) => {
		if (k === 0 || k === n - 1) return 0;
		const a = d(k - 1);
		const b = d(k);
		return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
	};
	const h = ks[i + 1][0] - ks[i][0];
	const u = (s - ks[i][0]) / h;
	const u2 = u * u;
	const u3 = u2 * u;
	return (2 * u3 - 3 * u2 + 1) * ks[i][1] + (u3 - 2 * u2 + u) * tang(i) * h + (-2 * u3 + 3 * u2) * ks[i + 1][1] + (u3 - u2) * tang(i + 1) * h;
};
const hermite3 = (ks: [number, V3][], s: number): V3 => [0, 1, 2].map((c) => hermite(ks.map(([t, v]) => [t, v[c]]), s)) as V3;
const degrau = <T,>(ks: [number, T][], s: number): T => {
	let v = ks[0][1];
	for (const [t, x] of ks) if (s >= t) v = x;
	return v;
};
const somar = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export const cameraEm = (m: Mundo, s: number) => {
	const g = hermite3(m.trajeto, s);
	const abs = m.camera.map((c) => (c[4] === 'g' ? ([c[0], somar(g, c[1]), somar(g, c[2]), c[3]] as const) : c));
	const pos = hermite3(abs.map((c) => [c[0], c[1]]), s);
	const alvo = hermite3(abs.map((c) => [c[0], c[2]]), s);
	const fov = hermite(m.camera.map((c) => [c[0], c[3]]), s);
	// nunca parada: um balanço leve e contínuo por cima das chaves
	pos[0] += Math.sin(s * 0.7) * 0.25;
	pos[1] += Math.sin(s * 0.53 + 1) * 0.15;
	return {pos, alvo, fov, g};
};

const Cam: React.FC<{pos: V3; alvo: V3; fov: number}> = ({pos, alvo, fov}) => {
	const camera = useThree((st) => st.camera) as THREE.PerspectiveCamera;
	camera.position.set(...pos);
	camera.fov = fov;
	camera.near = 0.1;
	camera.far = 600;
	camera.updateProjectionMatrix();
	camera.lookAt(...alvo);
	return null;
};
const _cam = new THREE.PerspectiveCamera();
const projetar = (p: V3, pos: V3, alvo: V3, fov: number, w: number, h: number): [number, number, boolean] => {
	_cam.fov = fov;
	_cam.aspect = w / h;
	_cam.near = 0.1;
	_cam.far = 600;
	_cam.position.set(...pos);
	_cam.lookAt(...alvo);
	_cam.updateProjectionMatrix();
	_cam.updateMatrixWorld();
	const v = new THREE.Vector3(...p).project(_cam);
	return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h, v.z < 1];
};

const TituloTela: React.FC<{texto: string; p: number}> = ({texto, p}) => (
	<div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 24}px) scale(${0.85 + 0.15 * p})`}}>
		{texto.split('\n').map((l) => (
			<div key={l} style={{fontFamily: poppins, fontWeight: 900, fontSize: 68, lineHeight: 1.1, color: '#ffd23f', WebkitTextStroke: '12px #1d1d1d', paintOrder: 'stroke fill', textShadow: '0 8px 18px rgba(0,0,0,0.35)'}}>
				{l}
			</div>
		))}
	</div>
);
const PilulaTela: React.FC<{texto: string; x: number; y: number; p: number; cor: string}> = ({texto, x, y, p, cor}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -100%) scale(${0.6 + 0.4 * p})`, transformOrigin: '50% 100%', opacity: Math.min(1, p * 2)}}>
		<div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 24px 10px 18px', background: '#fff', border: '5px solid #1d1d1d', borderRadius: 40, fontFamily: poppins, fontWeight: 800, fontSize: 36, color: '#1d1d1d', whiteSpace: 'nowrap', boxShadow: '0 8px 18px rgba(0,0,0,0.25)'}}>
			<span style={{width: 18, height: 18, borderRadius: 9, background: cor, display: 'inline-block'}} />
			{texto}
		</div>
		<div style={{width: 0, height: 0, margin: '0 auto', borderLeft: '12px solid transparent', borderRight: '12px solid transparent', borderTop: '16px solid #1d1d1d'}} />
	</div>
);

// CTA do fim: cartão no topo (a legenda continua embaixo).
const Cta: React.FC<{p: number; pergunta: string}> = ({p, pergunta}) => (
	<div style={{position: 'absolute', top: 190, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, opacity: Math.min(1, p * 2), transform: `scale(${0.8 + 0.2 * p})`}}>
		<div style={{fontFamily: poppins, fontWeight: 900, fontSize: 50, color: '#1d1d1d', background: '#ffd23f', border: '6px solid #1d1d1d', borderRadius: 30, padding: '18px 36px', textAlign: 'center', boxShadow: '0 12px 30px rgba(0,0,0,0.35)'}}>
			SEGUE @lobaoooauauau
		</div>
		<div style={{fontFamily: poppins, fontWeight: 800, fontSize: 42, color: '#1d1d1d', background: '#fff', border: '5px solid #1d1d1d', borderRadius: 26, padding: '14px 30px', maxWidth: 880, textAlign: 'center', whiteSpace: 'pre-line'}}>{pergunta}</div>
	</div>
);

export const MundoNoTempo: React.FC<{m: Mundo; s: number; q: number}> = ({m, s, q}) => {
	const {width, height} = useVideoConfig();
	const {pos, alvo, fov, g} = cameraEm(m, s);
	const escala = m.escala ? hermite(m.escala, s) : 1;
	const estica = m.estica ? hermite(m.estica, s) : 0;
	const humor = degrau(m.humor, s);
	const andando = Math.hypot(...hermite3(m.trajeto, s + 0.1).map((v, i) => v - g[i]));
	const bob = Math.sin(q * 0.22) * 0.07 * escala;
	const giro = Math.atan2(pos[0] - g[0], pos[2] - g[2]) * 0.8;
	const ceu = m.ceu(s);
	const luz = m.luz ? m.luz(s) : 1;
	const Boneco = m.personagem;
	const Cenario = m.cenario;
	return (
		<AbsoluteFill style={{background: `linear-gradient(180deg, ${ceu[0]} 0%, ${ceu[1]} 75%)`}}>
			<ThreeCanvas width={width} height={height} gl={{alpha: true, antialias: true, preserveDrawingBuffer: true}} camera={{fov, position: pos, near: 0.1, far: 600}} style={{position: 'absolute', inset: 0}}>
				<Cam pos={pos} alvo={alvo} fov={fov} />
				<ambientLight intensity={0.95 * luz} />
				<hemisphereLight args={['#dff2ff', '#7a5a3a', 0.45 * luz]} />
				<directionalLight position={[18, 40, 30]} intensity={1.5 * luz} />
				<directionalLight position={[-30, 12, 20]} intensity={0.45 * luz} />
				<Cenario s={s} q={q} />
				<group position={[g[0], g[1] + bob, g[2]]} rotation={[0, giro, Math.sin(q * 0.25) * Math.min(0.14, andando * 0.12)]} scale={[escala * (1 - estica * 0.15), escala * (1 + estica * 0.35), escala * (1 - estica * 0.15)]}>
					<Boneco humor={humor} q={q} s={s} />
				</group>
				{/* rastro curto quando anda rápido */}
				{andando > 0.35
					? [1, 2, 3].map((i) => {
							const a = hermite3(m.trajeto, s - i * 0.07);
							return <Esf key={i} p={[a[0], a[1], a[2] - 0.2]} raio={escala * (0.42 - i * 0.09)} c="#ffffff" op={0.45 - i * 0.1} brilho={0.6} />;
						})
					: null}
			</ThreeCanvas>
			{m.pilulas
				.filter((p) => s >= p.de && s <= p.ate)
				.map((p) => {
					const ponto: V3 = p.ponto === 'voce' ? [g[0], g[1] + escala * 1.5, g[2]] : p.ponto;
					const [x, y, vis] = projetar(ponto, pos, alvo, fov, width, height);
					if (!vis) return null;
					const e = suave(Math.min(rampa(s, p.de, p.de + 0.3), 1 - rampa(s, p.ate - 0.2, p.ate)));
					const meia = (p.texto.length * 25 + 90) / 2 + 16;
					return <PilulaTela key={p.texto + p.de} texto={p.texto} x={Math.max(meia, Math.min(width - meia, x))} y={Math.max(440, Math.min(height * 0.66, y))} p={e} cor={p.cor ?? '#2f8fe0'} />;
				})}
			{m.titulos
				.filter((t) => s >= t.de && s <= t.ate)
				.map((t) => (
					<TituloTela key={t.texto} texto={t.texto} p={suave(Math.min(rampa(s, t.de, t.de + 0.35), 1 - rampa(s, t.ate - 0.2, t.ate)))} />
				))}
			{s >= m.cta.de ? <Cta p={suave(rampa(s, m.cta.de, m.cta.de + 0.4))} pergunta={m.cta.pergunta} /> : null}
		</AbsoluteFill>
	);
};

export const criarPeca = (m: Mundo): Peca => {
	const Jornada: React.FC<{cena: CenaPeca}> = ({cena}) => {
		const frame = useCurrentFrame();
		const {fps} = useVideoConfig();
		const s = cena.de + frame / fps;
		return <MundoNoTempo m={m} s={s} q={Math.round(s * fps)} />;
	};
	return Jornada;
};

// O Edit de uma jornada: uma cena só (a peça), legenda palavra por palavra, ambiente e um som discreto por evento.
export const criarEdit = (o: {projeto: string; peca: string; transcricao: Palavra[]; enfase: string[]; sons: [number, Som, number][]}): Edit => ({
	pasta: `projetos/${o.projeto}`,
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	legenda: {estilo: 'palavra', palavrasPorTela: 1, altura: 0.74, enfase: o.enfase.map((palavra) => ({palavra, estilo: 'cor' as const, cor: '#ffcf3a'}))},
	camera: () => [{tipo: 'foco', em: 0}],
	transcricao: o.transcricao,
	musica: {arquivo: 'ambiente.wav', volumeDb: -23},
	cortes: [],
	cenas: () => [{tipo: 'peca', nome: o.peca, modo: 'cheia', de: 0, ate: tempos(o.transcricao).total, dados: {}, sons: o.sons.map(([em, som, ganho]) => ({em, som, ganho}))} as Cena],
});

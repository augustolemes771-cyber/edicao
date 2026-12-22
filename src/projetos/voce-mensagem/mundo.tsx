// "Você é uma mensagem de Feliz Natal" (@lobaoooauauau): uma maquete só, do Brasil a Portugal pelo fundo do mar.
// Estações em x: 0 casa no Brasil, 14 antena, 15-31 fibra enterrada, 38 data center, 51 praia de Fortaleza,
// 56-108 oceano em corte, 112 Sines, 125 antena, 137 casa em Portugal.
import React from 'react';
import * as THREE from 'three';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Arvore, Bloco, Caixa, Casa, Cil, Esf, Fluxo, Nuvem, Pedra, Pessoa, Rosto, Toro, Tubo, lim01, mat, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const T = {
	oceano: t('E tem um oceano'),
	brasil: t('Alguém no Brasil'),
	aperta: t('aperta enviar'),
	deixa: t('Você deixa'),
	vira: t('vira sinal'),
	salta: t('Você salta'),
	antena: t('antena mais'),
	ar: t('pelo ar'),
	mergulha: t('você mergulha'),
	fibra: t('É a fibra'),
	cabelo: t('fina como'),
	corre: t('e você corre'),
	predio: t('Você passa'),
	cheio: t('cheio de máquinas'),
	servidor: t('Ali um servidor'),
	manda: t('e te manda'),
	soque: t('Só que'),
	fundo: t('E o caminho'),
	fortaleza: t('Em Fortaleza'),
	entra: t('você entra'),
	seismil: t('São quase'),
	acima: t('Acima de'),
	navios: t('navios'),
	lado: t('Do seu lado'),
	peixes: t('peixes'),
	excecao: t('E não é'),
	noventa: t('noventa'),
	satelite: t('não por satélite'),
	outro: t('Do outro lado'),
	praia: t('você sobe'),
	fibra2: t('corre por outra'),
	antena2: t('pula pra'),
	celular: t('O celular vibra'),
	chegou: t('Você chegou'),
	pior: t('E aí'),
	pessoa: t('A pessoa'),
	visualiza: t('visualiza'),
	naoResp: t('E não responde'),
	quem: t('Pra quem'),
	segue: t('E segue'),
	fim: t.total,
};
// janela que abre e fecha com suavidade
const janela = (s: number, a: number, b: number, d = 0.5) => suave(rampa(s, a, a + d)) * (1 - suave(rampa(s, b - d, b)));

// ---------------------------------------------------------------- peças próprias
const cacheTex = new Map<string, THREE.MeshBasicMaterial>();
// Placa com texto pintado (cartaz, tela).
const Placa: React.FC<{p: V3; r?: V3; larg: number; alt: number; texto: string; fundo?: string; cor?: string}> = ({p, r, larg, alt, texto, fundo = '#ffffff', cor = '#1d1d1d'}) => {
	const k = `${texto}|${larg}|${alt}|${fundo}|${cor}`;
	let m = cacheTex.get(k);
	if (!m) {
		const cv = document.createElement('canvas');
		cv.width = 512;
		cv.height = Math.round((512 * alt) / larg);
		const c = cv.getContext('2d')!;
		c.fillStyle = fundo;
		c.fillRect(0, 0, cv.width, cv.height);
		c.fillStyle = cor;
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		const ls = texto.split('\n');
		let tam = (cv.height / ls.length) * 0.78;
		c.font = `900 ${tam}px Arial, sans-serif`;
		tam *= Math.min(1, (cv.width * 0.9) / Math.max(...ls.map((l) => c.measureText(l).width)));
		c.font = `900 ${tam}px Arial, sans-serif`;
		ls.forEach((l, i) => c.fillText(l, cv.width / 2, ((i + 0.54) * cv.height) / ls.length));
		const tex = new THREE.CanvasTexture(cv);
		tex.colorSpace = THREE.SRGBColorSpace;
		m = new THREE.MeshBasicMaterial({map: tex});
		cacheTex.set(k, m);
	}
	return (
		<mesh position={p} rotation={r} material={m}>
			<planeGeometry args={[larg, alt]} />
		</mesh>
	);
};

const formaBalao = (l: number, a: number, r: number) => {
	const f = new THREE.Shape();
	const x = l / 2;
	const y = a / 2;
	f.moveTo(-x + r, -y);
	f.lineTo(-x + 0.35, -y);
	f.lineTo(-x + 0.05, -y - 0.42);
	f.lineTo(-x + 0.95, -y);
	f.lineTo(x - r, -y);
	f.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
	f.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
	f.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
	f.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.4, false);
	return f;
};
const geoBorda = new THREE.ExtrudeGeometry(formaBalao(2.3, 1.9, 0.45), {depth: 0.6, bevelEnabled: false, curveSegments: 8}).translate(0, 0, -0.35);
const geoMiolo = new THREE.ExtrudeGeometry(formaBalao(2.02, 1.62, 0.36), {depth: 0.62, bevelEnabled: false, curveSegments: 8}).translate(0, 0, -0.3);

const Gorro: React.FC<{p: V3; e?: number; q: number}> = ({p, e = 1, q}) => (
	<group position={p} scale={e} rotation={[0, 0, -0.28 + Math.sin(q * 0.15) * 0.05]}>
		<Cil p={[0, 0.02, 0]} raio={0.5} alt={0.2} c="#ffffff" brilho={0.2} />
		<Cil p={[0, 0.42, 0]} raio={0.44} topo={0.1} alt={0.7} c="#e5484d" brilho={0.15} />
		<Esf p={[0.06, 0.84, 0]} raio={0.16} c="#ffffff" brilho={0.3} />
	</group>
);

// Rosto triste (visualizou e não respondeu): sobrancelha caída, boca para baixo e uma lágrima.
const Triste: React.FC<{p: V3; e: number; q: number}> = ({p, e, q}) => {
	const v = (q % 50) / 50;
	return (
		<group position={p} scale={e}>
			{[-1, 1].map((l) => (
				<group key={l} position={[l * 0.3, 0.1, 0]}>
					<Esf raio={1} escala={[0.2, 0.23, 0.1]} c="#ffffff" brilho={0.25} />
					<Esf p={[0, -0.07, 0.08]} raio={1} escala={[0.12, 0.13, 0.05]} c="#1b2233" />
					<Esf p={[-0.04, 0, 0.13]} raio={1} escala={[0.04, 0.045, 0.02]} c="#ffffff" brilho={1} />
					<Caixa p={[0, 0.36, 0.02]} r={[0, 0, l * -0.5]} t={[0.3, 0.08, 0.06]} c="#2a1c14" />
				</group>
			))}
			<Toro p={[0, -0.4, 0.04]} raio={0.15} tubo={0.045} arco={Math.PI} c="#3a1f2b" />
			<Esf p={[0.42, -0.1 - v * 0.4, 0.1]} raio={1} escala={[0.07, 0.1, 0.05]} c="#4db8ff" brilho={0.5} />
		</group>
	);
};

// ---------------------------------------------------------------- você: balão de mensagem que vira pulso de luz
const Mensagem: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	const luz = suave(rampa(s, T.vira, T.vira + 0.45)) * (1 - suave(rampa(s, T.celular - 0.1, T.celular + 0.3)));
	const giro = luz > 0 && luz < 1 ? (1 - luz) * Math.PI * 2 : 0;
	return (
		<group>
			{luz < 0.95 ? (
				<group scale={1 - luz * 0.7} rotation={[0, giro, 0]}>
					<mesh geometry={geoBorda} material={mat('#e5484d')} />
					<mesh geometry={geoMiolo} material={mat('#fff3d6', {brilho: 0.12})} />
					{s > T.naoResp && s < T.quem + 0.3 ? <Triste p={[0, 0.2, 0.36]} e={1.08} q={q} /> : <Rosto p={[0, 0.2, 0.36]} e={1.08} humor={humor} q={q} />}
					<Placa p={[0, -0.6, 0.335]} larg={1.5} alt={0.3} texto="Feliz Natal!" fundo="#e5484d" cor="#ffffff" />
					<Gorro p={[0.55, 1.0, 0]} e={0.95} q={q} />
				</group>
			) : null}
			{luz > 0.05 ? (
				<group scale={luz}>
					<Esf raio={0.98} c="#ffd84a" brilho={0.55} />
					<Esf raio={1.22 + Math.sin(q * 0.4) * 0.06} c="#ffe98a" brilho={0.9} op={0.26} />
					<Rosto p={[0, 0.02, 0.97]} e={1.05} humor={humor} q={q} />
					<Gorro p={[0.28, 0.98, 0]} e={0.85} q={q} />
					{Array.from({length: 8}).map((_, i) => {
						const a = (i / 8) * Math.PI * 2 + q * 0.03;
						const r = 1.45 + Math.sin(q * 0.3 + i * 2) * 0.12;
						return <Caixa key={i} p={[Math.cos(a) * r, Math.sin(a) * r, -0.2]} r={[0, 0, a]} t={[0.3, 0.09, 0.09]} c="#fff3b0" brilho={1.2} />;
					})}
				</group>
			) : null}
			{/* letras se soltando */}
			{s > T.deixa && s < T.vira + 0.8
				? Array.from({length: 18}).map((_, i) => {
						const v = suave(rampa(s, T.deixa + i * 0.03, T.vira + 0.8));
						const a = i * 1.7 + v * 3;
						return <Caixa key={i} p={[Math.cos(a) * (0.9 + v * 1.7), Math.sin(a) * (0.7 + v * 1.7), 0.6]} r={[0, 0, a]} t={[0.2 * (1 - v * 0.5), 0.2 * (1 - v * 0.5), 0.1]} c={['#e5484d', '#ffd84a', '#3fb0ff'][i % 3]} brilho={0.7} />;
					})
				: null}
		</group>
	);
};

// Celular gigante de pé (sem marca), com conversa na tela. base no chão, centro em x.
const Celular: React.FC<{p: V3; q: number; tremor?: number; tipo: 'envia' | 'recebe'; s: number}> = ({p, q, tremor = 0, tipo, s}) => (
	<group position={[p[0] + Math.sin(q * 2.3) * 0.09 * tremor, p[1], p[2]]} rotation={[0, 0, Math.sin(q * 2.9) * 0.035 * tremor]}>
		<Caixa p={[0, 3.2, 0]} t={[3.7, 6.2, 0.35]} c="#23283a" />
		<Caixa p={[0, 3.2, 0.18]} t={[3.36, 5.8, 0.04]} c={tipo === 'envia' ? '#bfe3f5' : '#c9c4f2'} brilho={0.35} />
		<Caixa p={[0, 5.75, 0.22]} t={[3.36, 0.7, 0.04]} c="#4a63d6" brilho={0.2} />
		<Esf p={[-1.25, 5.75, 0.24]} raio={0.22} escala={[1, 1, 0.3]} c="#ffd9b8" />
		<Caixa p={[-0.2, 5.75, 0.26]} t={[1.3, 0.14, 0.02]} c="#ffffff" brilho={0.4} />
		<Caixa p={[-0.7, 5.02, 0.24]} t={[1.6, 0.42, 0.05]} c="#ffffff" />
		<Caixa p={[-0.75, 5.02, 0.28]} t={[1.1, 0.09, 0.02]} c="#a9b1c4" />
		<Caixa p={[-0.25, 0.68, 0.24]} t={[2.5, 0.5, 0.05]} c="#ffffff" />
		<Esf p={[1.33, 0.68, 0.26]} raio={0.32 * (tipo === 'envia' ? 1 - 0.3 * janela(s, T.aperta + 0.2, T.aperta + 0.7, 0.2) : 1)} escala={[1, 1, 0.3]} c="#2f8fe0" brilho={tipo === 'envia' && s > T.aperta ? 0.9 : 0.2} />
		<Cil p={[1.36, 0.68, 0.38]} r={[0, 0, -Math.PI / 2]} raio={0.15} topo={0.01} alt={0.26} lados={3} c="#ffffff" brilho={0.5} />
	</group>
);

const Ondas: React.FC<{p: V3; q: number; c?: string; e?: number; r?: V3}> = ({p, q, c = '#ffffff', e = 1, r}) => (
	<group position={p} rotation={r}>
		{[0, 1, 2].map((i) => {
			const v = (q * 0.025 + i / 3) % 1;
			return (
				<group key={i} scale={(0.6 + v * 2.2) * e}>
					<Toro raio={1} tubo={0.035} c={c} brilho={0.9} op={v > 0.7 ? 0.25 : 0.6} />
				</group>
			);
		})}
	</group>
);

const Torre: React.FC<{p: V3; q: number}> = ({p, q}) => (
	<group position={p}>
		<Caixa p={[0, 0.2, 0]} t={[3, 0.4, 3]} c="#9aa3b2" />
		{[
			[-1, -1],
			[1, -1],
			[-1, 1],
			[1, 1],
		].map(([a, b]) => (
			<Cil key={`${a}${b}`} p={[a * 0.75, 4.9, b * 0.75]} r={[-b * 0.075, 0, a * 0.075]} raio={0.1} alt={9.8} c="#e5484d" lados={6} />
		))}
		{Array.from({length: 8}).map((_, i) => {
			const l = 2.1 - i * 0.18;
			return (
				<group key={i} position={[0, 0.8 + i * 1.15, 0]}>
					{[-1, 1].map((k) => (
						<group key={k}>
							<Caixa p={[0, 0, (k * l) / 2]} t={[l, 0.09, 0.09]} c="#ffffff" />
							<Caixa p={[(k * l) / 2, 0, 0]} t={[0.09, 0.09, l]} c="#ffffff" />
							<Caixa p={[0, 0.55, (k * l) / 2]} r={[0, 0, i % 2 ? 0.52 : -0.52]} t={[l * 1.05, 0.08, 0.08]} c={i % 2 ? '#ffffff' : '#e5484d'} />
						</group>
					))}
				</group>
			);
		})}
		<Cil p={[0, 11, 0]} raio={0.1} alt={3} c="#c7ced9" />
		{[-1.15, 1.15].map((x) => (
			<Caixa key={x} p={[x, 10.3, 0]} t={[0.45, 2, 0.35]} c="#f4f6fa" />
		))}
		<Caixa p={[0, 9.8, 0]} t={[2.5, 0.16, 0.5]} c="#7c8798" />
		<Esf p={[0, 12.6, 0]} raio={0.2} c="#ff3b4d" brilho={q % 30 < 15 ? 1.6 : 0.3} />
	</group>
);

const Predio: React.FC<{p: V3; larg: number; alt: number; c: string; i: number; noite?: boolean}> = ({p, larg, alt, c, i, noite}) => (
	<group position={p}>
		<Caixa p={[0, alt / 2, 0]} t={[larg, alt, 2.6]} c={c} />
		<Caixa p={[0, alt + 0.1, 0]} t={[larg + 0.2, 0.25, 2.8]} c="#7c8798" />
		{Array.from({length: Math.floor(alt / 1.3)}).map((_, a) =>
			[-1, 0, 1].map((b) => <Caixa key={`${a}${b}`} p={[b * larg * 0.3, 0.9 + a * 1.25, 1.32]} t={[larg * 0.18, 0.65, 0.05]} c={rnd(a * 3 + b, i) > 0.5 ? '#ffe27a' : noite ? '#38507e' : '#8fd0f5'} brilho={rnd(a * 3 + b, i) > 0.5 ? 0.5 : 0.1} />),
		)}
	</group>
);

const Coqueiro: React.FC<{p: V3; e?: number; q: number}> = ({p, e = 1, q}) => (
	<group position={p} scale={e} rotation={[0, 0, 0.1 + Math.sin(q * 0.05 + p[0]) * 0.03]}>
		<Cil p={[0, 1.9, 0]} raio={0.2} topo={0.12} alt={3.8} c="#a07243" lados={7} />
		{Array.from({length: 7}).map((_, i) => (
			<group key={i} position={[0, 3.8, 0]} rotation={[0, (i / 7) * Math.PI * 2, 0]}>
				<Caixa p={[0.75, 0.1, 0]} r={[0, 0, -0.15]} t={[1.5, 0.08, 0.42]} c="#3f9d4a" />
				<Caixa p={[1.7, -0.3, 0]} r={[0, 0, -0.75]} t={[0.9, 0.07, 0.32]} c="#348a41" />
			</group>
		))}
		{[0, 2, 4].map((a) => (
			<Esf key={a} p={[Math.cos(a) * 0.25, 3.6, Math.sin(a) * 0.25]} raio={0.17} c="#7a4a26" />
		))}
	</group>
);

const Navio: React.FC<{p: V3; q: number}> = ({p, q}) => (
	<group position={[p[0], p[1] + Math.sin(q * 0.07) * 0.18, p[2]]} rotation={[0, 0, Math.sin(q * 0.06) * 0.07]}>
		<Caixa p={[0, 0.2, 0]} t={[7, 1.3, 2]} c="#c8433a" />
		<Caixa p={[0, -0.6, 0]} t={[6.2, 0.6, 1.7]} c="#7d2a26" />
		<Caixa p={[3.7, 0.4, 0]} r={[0, 0, 0.6]} t={[1.2, 0.9, 1.7]} c="#c8433a" />
		{Array.from({length: 8}).map((_, i) => (
			<Caixa key={i} p={[-0.7 + (i % 4) * 1.05, 1.2 + Math.floor(i / 4) * 0.72, 0]} t={[1, 0.68, 1.6]} c={['#3f86e8', '#ffcf3a', '#3dbb6a', '#ff9b33', '#f4f6fa'][(i * 2) % 5]} />
		))}
		<Caixa p={[-2.5, 1.8, 0]} t={[1.4, 2, 1.7]} c="#f4f6fa" />
		<Caixa p={[-2.5, 2.3, 0.88]} t={[1.1, 0.35, 0.05]} c="#ffe27a" brilho={0.9} />
		<Cil p={[-2.7, 3.2, 0]} raio={0.28} alt={0.9} c="#23283a" />
	</group>
);

const Peixe: React.FC<{p: V3; c: string; e?: number; q: number; dir?: number; lanterna?: boolean}> = ({p, c, e = 1, q, dir = 1, lanterna}) => (
	<group position={[p[0] + Math.sin(q * 0.025 + p[1]) * 0.5, p[1] + Math.sin(q * 0.06 + p[0]) * 0.15, p[2]]} scale={[e * dir, e, e]}>
		<Esf raio={0.6} escala={[1.15, lanterna ? 0.95 : 0.65, 0.5]} c={c} brilho={0.18} />
		<group position={[-0.68, 0, 0]} rotation={[0, Math.sin(q * 0.4) * 0.5, 0]}>
			<Caixa p={[-0.22, 0.18, 0]} r={[0, 0, -0.6]} t={[0.55, 0.22, 0.08]} c={c} brilho={0.18} />
			<Caixa p={[-0.22, -0.18, 0]} r={[0, 0, 0.6]} t={[0.55, 0.22, 0.08]} c={c} brilho={0.18} />
		</group>
		<Caixa p={[-0.05, 0.45, 0]} r={[0, 0, 0.35]} t={[0.5, 0.25, 0.07]} c={c} />
		<Esf p={[0.32, 0.14, 0.25]} raio={0.15} c="#ffffff" brilho={0.5} />
		<Esf p={[0.36, 0.14, 0.37]} raio={0.075} c="#111522" />
		{lanterna ? (
			<>
				<Caixa p={[0.45, -0.22, 0.05]} t={[0.5, 0.2, 0.5]} c="#160d20" />
				{[0, 1, 2, 3].map((i) => (
					<Cil key={i} p={[0.27 + i * 0.13, -0.17, 0.3]} r={[Math.PI, 0, 0]} raio={0.05} topo={0.005} alt={0.2} lados={4} c="#ffffff" brilho={0.6} />
				))}
				<Toro p={[0.45, 0.55, 0]} raio={0.42} tubo={0.035} arco={Math.PI} c={c} />
				<Esf p={[0.87, 0.5, 0]} raio={0.15} c="#7dffdf" brilho={1.6} />
				<Esf p={[0.87, 0.5, 0]} raio={0.36} c="#7dffdf" brilho={1} op={0.25} />
			</>
		) : null}
	</group>
);

const AguaViva: React.FC<{p: V3; q: number; c: string; e?: number}> = ({p, q, c, e = 1}) => (
	<group position={[p[0], p[1] + Math.sin(q * 0.05 + p[0]) * 0.35, p[2]]} scale={e}>
		<Esf raio={0.6} escala={[1, 0.65 + Math.sin(q * 0.12) * 0.08, 1]} c={c} brilho={0.7} op={0.75} />
		{[-0.35, -0.12, 0.12, 0.35].map((x, i) => (
			<Caixa key={x} p={[x + Math.sin(q * 0.1 + i) * 0.06, -0.8, 0]} r={[0, 0, Math.sin(q * 0.1 + i) * 0.15]} t={[0.06, 1.2, 0.06]} c={c} brilho={0.7} />
		))}
	</group>
);

const Tique: React.FC<{p: V3; e: number; c: string}> = ({p, e, c}) =>
	e > 0.01 ? (
		<group position={p} scale={e}>
			<Caixa p={[-0.26, -0.1, 0]} r={[0, 0, -0.78]} t={[0.52, 0.17, 0.12]} c={c} brilho={0.6} />
			<Caixa p={[0.2, 0.1, 0]} r={[0, 0, 0.88]} t={[0.98, 0.17, 0.12]} c={c} brilho={0.6} />
		</group>
	) : null;

// Coisas enterradas na face do corte (z = frente): cano, raízes, fósseis, formigueiro.
const Enterrado: React.FC<{x0: number; x1: number; z?: number; y0?: number; semente: number}> = ({x0, x1, z = 4.02, y0 = -5.8, semente}) => (
	<group>
		{Array.from({length: Math.round((x1 - x0) / 2.3)}).map((_, i) => {
			const x = x0 + 1 + i * 2.3 + rnd(i, semente) * 0.8;
			const y = y0 - rnd(i, semente + 1) * 3.4;
			const tipo = (i + semente) % 4;
			if (tipo === 0)
				return (
					<group key={i} position={[x, y, z]} rotation={[0, 0, rnd(i, 7) * 3]}>
						<Caixa t={[1.1, 0.16, 0.12]} c="#f1e6cf" />
						{[-0.55, 0.55].map((k) => [-0.1, 0.1].map((j) => <Esf key={`${k}${j}`} p={[k, j, 0]} raio={0.14} c="#f1e6cf" />))}
					</group>
				);
			if (tipo === 1)
				return (
					<group key={i} position={[x, y, z]}>
						<Toro raio={0.5} tubo={0.12} c="#d9b98a" />
						<Toro raio={0.24} tubo={0.1} c="#c9a26b" />
					</group>
				);
			if (tipo === 2)
				return (
					<group key={i} position={[x, y, z]}>
						{[0, 1, 2].map((k) => (
							<Pedra key={k} p={[k * 0.35 - 0.35, (k % 2) * 0.3, 0]} raio={0.3} c={['#7fd7e8', '#b48cf0', '#7fd7e8'][k]} brilho={0.35} />
						))}
					</group>
				);
			return <Pedra key={i} p={[x, y, z]} raio={0.45 + rnd(i, 3) * 0.3} c="#a08a70" />;
		})}
	</group>
);

// ---------------------------------------------------------------- caminhos dos cabos
const FIBRA_BR: V3[] = [
	[14, 9, 1.6],
	[14.1, 3, 2.6],
	[14.4, 0.6, 5.2],
	[15.6, -2.9, 5.6],
	[18, -3.2, 5.6],
	[28.5, -3.2, 5.6],
	[31, -2, 5.6],
	[33, 2, 5.4],
];
const CABO: V3[] = [
	[52, 1.7, 3],
	[55, 1.2, 3],
	[61, -3.6, 3],
	[66, -6.4, 3],
	[76, -6.5, 3],
	[88, -6.5, 3],
	[99, -6.4, 3],
	[106, -2.6, 3],
	[111, 1.4, 3],
];
const FIBRA_PT: V3[] = [
	[113, 1.4, 4],
	[114.4, 0.4, 5.4],
	[115.6, -2.6, 5.6],
	[117, -3, 5.6],
	[121, -3, 5.6],
	[123, -1.6, 5.6],
	[124.4, 1, 4.6],
	[125, 4, 2.4],
	[125, 9, 1.6],
];

// Brilhos do vidro: duas linhas claras que desenham a borda do tubo.
const Brilhos: React.FC<{pts: V3[]; d: number}> = ({pts, d}) => (
	<>
		{[1, -1].map((l) => {
			const linha = pts.map(([x, y, z], i): V3 => {
				const a = pts[Math.max(0, i - 1)];
				const b = pts[Math.min(pts.length - 1, i + 1)];
				const h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
				return [x - ((b[1] - a[1]) / h) * d * l, y + ((b[0] - a[0]) / h) * d * l, z];
			});
			return <Tubo key={l} pts={linha} raio={0.06} c="#e6fbff" brilho={0.7} />;
		})}
	</>
);

// Fundo do mar em corte: perfil (x, y) extrudado.
const perfil = (desl: number): THREE.ExtrudeGeometry => {
	const f = new THREE.Shape();
	const pts: [number, number][] = [
		[54, 0],
		[57, -1.6],
		[61, -5.2],
		[66, -7.9],
		...Array.from({length: 15}).map((_, i): [number, number] => [68 + i * 2.1, -7.9 - rnd(i, 8) * 0.5]),
		[99, -7.8],
		[106, -4.2],
		[109, -1.2],
		[110.5, 0],
	];
	f.moveTo(54, -18);
	pts.forEach(([x, y]) => f.lineTo(x, y - desl));
	f.lineTo(110.5, -18);
	return new THREE.ExtrudeGeometry(f, {depth: 15 + desl * 0.01, bevelEnabled: false}).translate(0, 0, -11);
};
const geoAreia = perfil(0);
const geoRocha = perfil(0.9);
const geoRocha2 = perfil(2.6);

const Oceano: React.FC<{s: number; q: number}> = ({s, q}) => {
	const raio = s > T.navios && s < T.lado + 0.3 && (Math.floor(q / 5) % 7 === 0 || Math.floor(q / 5) % 7 === 2);
	return (
		<group>
			<mesh geometry={geoAreia} material={mat('#c9ad74')} />
			<mesh geometry={geoRocha} material={mat('#6d5a5e')} position={[0, 0, 0.03]} />
			<mesh geometry={geoRocha2} material={mat('#4b3f50')} position={[0, 0, 0.06]} />
			<Caixa p={[82, -15, 4.1]} t={[56, 1.4, 0.1]} c="#ff7a2e" brilho={0.7} />
			<Enterrado x0={64} x1={102} z={4.15} y0={-9.9} semente={2} />
			{/* paredão de água ao fundo: claro em cima, escuro embaixo */}
			{['#3fa9dc', '#2b86c4', '#1d66a6', '#154b86', '#0f3565'].map((c, i) => (
				<Caixa key={c} p={[82, -1.5 - i * 1.7, -10.5]} t={[57, 1.72, 0.2]} c={c} brilho={0.3} />
			))}
			{/* superfície com ondas */}
			<Caixa p={[82.2, -0.75, -3.6]} t={[56, 0.1, 14.6]} c="#4fc3ee" op={0.6} brilho={0.15} />
			{Array.from({length: 40}).map((_, i) => (
				<Caixa key={i} p={[55.5 + ((rnd(i, 1) * 53 + q * 0.02) % 53), -0.62 + Math.sin(q * 0.08 + i) * 0.07, -10 + rnd(i, 2) * 13.5]} t={[1.6 + rnd(i, 3), 0.07, 0.18]} c="#e8f8ff" brilho={0.4} />
			))}
			<Caixa p={[82.2, -4.6, 3.7]} t={[56, 7.8, 0.02]} c="#2f8fd0" op={0.14} />
			{/* raios de sol na parte rasa */}
			{[58, 61, 64, 104, 101].map((x, i) => (
				<Caixa key={x} p={[x, -3, -5]} r={[0, 0, 0.3]} t={[0.7 + (i % 2) * 0.5, 5.4, 0.1]} c="#d8f6ff" op={0.18} brilho={0.7} />
			))}
			{/* montanhas submarinas */}
			{[66, 71, 75.5, 81, 86, 90.5, 96].map((x, i) => (
				<group key={x}>
					<Cil p={[x, -6.4 + (i % 3) * 0.6, -7.5]} raio={3.2} topo={0.3} alt={4 + (i % 3) * 1.2} lados={6} c={i % 2 ? '#34507a' : '#2c4468'} />
					<Cil p={[x + 2, -7.2, -4.6]} raio={1.6} topo={0.15} alt={2.4} lados={5} c="#466591" />
				</group>
			))}
			{/* chaminés quentes */}
			{[79.5, 92].map((x) => (
				<group key={x} position={[x, -8, -0.8]}>
					<Cil p={[0, 0.8, 0]} raio={0.6} topo={0.3} alt={1.8} lados={6} c="#5a4048" />
					<Esf p={[0, 1.7, 0]} raio={0.26} c="#ff7a2e" brilho={1.2} />
					{[0, 1, 2, 3].map((i) => {
						const v = (q * 0.012 + i / 4) % 1;
						return <Esf key={i} p={[Math.sin(v * 6 + i) * 0.3, 1.9 + v * 3, 0]} raio={0.2 + v * 0.35} c="#aebbd0" op={0.35} />;
					})}
				</group>
			))}
			{/* algas, corais e pedras */}
			{Array.from({length: 34}).map((_, i) => {
				const x = 64 + rnd(i, 21) * 37;
				const z = i % 3 ? -2.5 + rnd(i, 22) * 3 : 3.8;
				return i % 3 === 1 ? (
					<Pedra key={i} p={[x, -7.9, z]} raio={0.3 + rnd(i, 4) * 0.4} c="#7a8296" />
				) : (
					<group key={i} position={[x, -8, z]}>
						{[-0.2, 0, 0.2].map((k, j) => (
							<Caixa key={k} p={[k, 0.45, 0]} r={[0, 0, k * 1.6 + Math.sin(q * 0.06 + i + j) * 0.12]} t={[0.1, 0.8 + rnd(i, j) * 0.5, 0.1]} c={['#ff7fa8', '#46c98f', '#ffb04a', '#b48cf0'][i % 4]} brilho={0.25} />
						))}
					</group>
				);
			})}
			{/* cabos vizinhos */}
			{[1.2, 0.4, -0.4].map((z, i) => {
				const pts = CABO.map(([x, y]): V3 => [x, y - 1 + (i % 2) * 0.15, z]);
				return (
					<group key={z}>
						<Tubo pts={pts} raio={0.2} c={['#e5484d', '#3dbb6a', '#ff9b33'][i]} />
						{s > T.excecao - 0.5 && s < T.outro + 1 ? <Fluxo pts={pts.map(([x, y, zz]): V3 => [x, y + 0.25, zz])} n={26} q={q} vel={0.003} raio={0.16} c="#fff3b0" brilho={1.3} /> : null}
					</group>
				);
			})}
			{/* o cabo de vidro */}
			<Tubo pts={CABO} raio={1.18} c="#bfeaff" op={0.22} brilho={0.35} />
			<Brilhos pts={CABO} d={1.16} />
			<Fluxo pts={CABO} n={46} q={q} vel={0.0035} raio={0.08} c="#fff3b0" brilho={1.4} espalha={1.3} />
			{Array.from({length: 13}).map((_, i) => (
				<Toro key={i} p={[66 + i * 2.7, -6.45, 3]} r={[0, Math.PI / 2, -Math.PI / 2]} raio={1.2} tubo={0.09} arco={Math.PI} c="#2b3650" />
			))}
			{/* boca do cabo em corte, camadas */}
			<group position={[51.9, 1.7, 3]} rotation={[0, Math.PI / 2, 0.1]}>
				{[
					[1.24, '#23283a'],
					[1.4, '#ffcf3a'],
					[1.56, '#8b93a3'],
					[1.72, '#23283a'],
				].map(([r, c]) => (
					<Toro key={String(r)} raio={r as number} tubo={0.1} c={c as string} />
				))}
			</group>
			{/* navio, tempestade */}
			<Navio p={[74.5 + Math.max(-7, s - T.navios) * 1.1, 0, -2.5]} q={q} />
			{Array.from({length: 7}).map((_, i) => (
				<group key={i} position={[69 + i * 2.6, 4.9 + (i % 2) * 0.7, -4 - (i % 3)]} scale={1.2}>
					{[
						[0, 0, 1],
						[1, -0.2, 0.75],
						[-1, -0.15, 0.8],
					].map(([x, y, r]) => (
						<Pedra key={x} p={[x, y, 0]} raio={r} c={i % 2 ? '#4a5266' : '#5d667c'} />
					))}
				</group>
			))}
			{Array.from({length: 60}).map((_, i) => (
				<Caixa key={i} p={[67 + rnd(i, 1) * 19, 4 - ((rnd(i, 2) * 4.4 + q * 0.22) % 4.4), -4.5 + rnd(i, 3) * 5]} r={[0, 0, -0.15]} t={[0.04, 0.5, 0.04]} c="#bfe6ff" brilho={0.6} />
			))}
			{raio
				? [73, 79].map((x) => (
						<group key={x} position={[x, 2.4, -4]}>
							{[0, 1, 2].map((i) => (
								<Caixa key={i} p={[(i % 2) * 0.35, 1.2 - i * 0.95, 0]} r={[0, 0, i % 2 ? 0.5 : -0.5]} t={[0.18, 1.2, 0.1]} c="#fff6a8" brilho={2} />
							))}
						</group>
					))
				: null}
			{/* peixes: normais no raso, estranhos no fundo */}
			{Array.from({length: 12}).map((_, i) => (
				<Peixe key={i} p={[59 + i * 1.15 + rnd(i, 3), -2.2 - rnd(i, 4) * 1.8, -1.5 - rnd(i, 5) * 2]} c={['#ff9b33', '#ffcf3a', '#ff7fa8'][i % 3]} e={0.55} q={q + i * 20} />
			))}
			<Peixe p={[77.6, -3.1, 1.6]} c="#7a4fc0" e={1.35} q={q} lanterna dir={-1} />
			<Peixe p={[82.8, -3.6, 2]} c="#8a3f6b" e={1.5} q={q + 40} lanterna />
			<Peixe p={[87.5, -2.8, 1.2]} c="#3f8f8a" e={1.3} q={q + 90} lanterna dir={-1} />
			<AguaViva p={[80, -2, 0]} q={q} c="#ff8fe0" />
			<AguaViva p={[85.2, -2.2, -0.5]} q={q} c="#8fb8ff" e={1.2} />
			<AguaViva p={[90.5, -3, 0.6]} q={q} c="#ffb0d8" />
			<AguaViva p={[95, -3.1, 0]} q={q} c="#9dffd8" e={0.9} />
			{/* bolhas */}
			{Array.from({length: 40}).map((_, i) => (
				<Esf key={i} p={[62 + rnd(i, 31) * 40, -7.6 + ((rnd(i, 32) * 6.6 + q * 0.03) % 6.6), -2 + rnd(i, 33) * 5]} raio={0.06 + rnd(i, 34) * 0.08} c="#e8f8ff" op={0.6} brilho={0.4} />
			))}
			{/* satélite */}
			<group position={[101 + Math.max(-3, s - T.satelite) * 0.4, 3.5, -1]} rotation={[0.2, 0.3, 0.25]}>
				<Caixa t={[1.1, 1.3, 1]} c="#d9dee8" />
				<Caixa p={[0, 0, 0.52]} t={[0.7, 0.7, 0.05]} c="#ffcf3a" />
				{[-1, 1].map((l) => (
					<group key={l}>
						<Caixa p={[l * 1.75, 0, 0]} t={[2, 1, 0.1]} c="#2f5fd0" brilho={0.25} />
						{[-0.5, 0, 0.5].map((k) => (
							<Caixa key={k} p={[l * 1.75 + k, 0, 0.07]} t={[0.05, 1, 0.03]} c="#bcd2ff" />
						))}
					</group>
				))}
				<Cil p={[0, -0.95, 0]} raio={0.6} topo={0.15} alt={0.4} c="#f4f6fa" />
			</group>
		</group>
	);
};

const Rack: React.FC<{p: V3; q: number; i: number; alt?: number}> = ({p, q, i, alt = 4.6}) => (
	<group position={p}>
		<Caixa p={[0, alt / 2, 0]} t={[1.5, alt, 1.2]} c="#262d42" />
		{Array.from({length: Math.floor(alt / 0.55)}).map((_, a) => (
			<group key={a} position={[0, 0.4 + a * 0.55, 0.62]}>
				<Caixa t={[1.3, 0.42, 0.04]} c="#3a4463" />
				{[0, 1, 2, 3].map((b) => (
					<Caixa key={b} p={[-0.45 + b * 0.22, 0, 0.04]} t={[0.12, 0.12, 0.03]} c={['#3dff8a', '#3fb0ff', '#ffcf3a', '#ff5d6c'][(a + b + i) % 4]} brilho={Math.sin(q * 0.35 + a * 7 + b * 3 + i * 5) > 0 ? 1.5 : 0.15} />
				))}
				<Caixa p={[0.45, 0, 0.04]} t={[0.24, 0.06, 0.02]} c="#8b98c0" />
			</group>
		))}
	</group>
);

const DataCenter: React.FC<{s: number; q: number}> = ({s, q}) => {
	const abre = suave(rampa(s, T.cheio - 0.35, T.cheio + 0.5));
	const mapa = s > T.soque - 0.1;
	const le = s > T.servidor && s < T.manda + 0.6;
	return (
		<group>
			<Caixa p={[38.5, 4.1, -5]} t={[13, 8.2, 0.3]} c="#39435f" />
			<Caixa p={[32, 4.1, -0.6]} t={[0.4, 8.2, 8.8]} c="#aeb7c7" />
			<Caixa p={[45, 4.1, -0.6]} t={[0.4, 8.2, 8.8]} c="#aeb7c7" />
			<Caixa p={[38.5, 8.4, -0.8]} t={[13.8, 0.5, 9.2]} c="#7c8798" />
			<Caixa p={[38.5, 0.05, -0.6]} t={[12.6, 0.12, 8.8]} c="#56627f" />
			{Array.from({length: 7}).map((_, i) => (
				<Caixa key={i} p={[33 + i * 1.85, 0.13, 0.4]} t={[0.06, 0.04, 6.6]} c="#7f8db0" />
			))}
			{/* parede da frente (sem janelas) que desce */}
			{abre < 0.99 ? (
				<group position={[38.5, 4.1 - abre * 8.6, 3.6]}>
					<Caixa t={[12.6, 8.2, 0.3]} c="#c3cad6" />
					{Array.from({length: 6}).map((_, i) => (
						<Caixa key={i} p={[-5.2 + i * 2.1, 0, 0.17]} t={[0.1, 8, 0.06]} c="#9aa4b5" />
					))}
					<Caixa p={[0, 2.9, 0.19]} t={[12.4, 0.35, 0.06]} c="#4a63d6" />
				</group>
			) : null}
			{[0, 1, 2].map((i) => (
				<group key={i} position={[34.5 + i * 4, 9, -1]}>
					<Caixa t={[2.2, 0.9, 2]} c="#dfe5ee" />
					<Cil p={[0, 0.5, 0]} raio={0.7} alt={0.12} c="#4a566f" />
					<Caixa p={[0, 0.6, 0]} r={[0, q * 0.3, 0]} t={[1.2, 0.05, 0.18]} c="#dfe5ee" />
				</group>
			))}
			{Array.from({length: 7}).map((_, i) => (
				<Rack key={i} p={[33.2 + i * 1.75, 0.1, -3.6]} q={q} i={i} />
			))}
			<Rack p={[33.4, 0.1, 0.2]} q={q} i={11} alt={3.4} />
			<Rack p={[43.6, 0.1, 0.2]} q={q} i={14} alt={3.4} />
			{/* mesa do servidor aberto que lê o endereço */}
			<Caixa p={[38.5, 0.55, 1.4]} t={[4.4, 0.9, 2]} c="#2b3650" />
			{Array.from({length: 9}).map((_, i) => (
				<Caixa key={i} p={[36.7 + i * 0.45, 0.6, 2.43]} t={[0.24, 0.3, 0.05]} c={i % 2 ? '#3dff8a' : '#3fb0ff'} brilho={Math.sin(q * 0.4 + i * 4) > 0 ? 1.5 : 0.2} />
			))}
			{[36.3, 40.7].map((x) => (
				<Caixa key={x} p={[x, 2.3, 1]} t={[0.25, 2.8, 0.4]} c="#4a63d6" />
			))}
			{le ? <Caixa p={[38.5, 2.4 + Math.sin(q * 0.25) * 1, 1.4]} t={[4.2, 0.07, 1.9]} c="#3dff8a" brilho={1.5} op={0.5} /> : null}
			{/* telão */}
			<Caixa p={[38.5, 6, -1.4]} t={[5.7, 2.7, 0.2]} c="#151a2a" />
			{mapa ? (
				<group position={[38.5, 6, -1.25]}>
					<Caixa t={[5.4, 2.4, 0.04]} c="#2f8fd0" brilho={0.4} />
					{/* costas em blocos: América do Sul à esquerda, Europa/África à direita */}
					{[
						[-2.1, -0.1, 1.0, 1.1],
						[-1.7, -0.25, 1.1, 0.8],
						[-2.1, -0.75, 0.7, 0.7],
						[2.2, 0.85, 0.9, 0.55],
						[1.85, 0.7, 0.5, 0.5],
						[2.2, -0.45, 1.0, 1.2],
						[1.8, -0.1, 0.7, 0.6],
					].map(([x, y, a, b], i) => (
						<Caixa key={i} p={[x, y, 0.05]} t={[a, b, 0.06]} c="#5cc26a" brilho={0.3} />
					))}
					{Array.from({length: 15}).map((_, i) => {
						const u = i / 14;
						return u <= rampa(s, T.soque + 0.3, T.fundo) ? <Esf key={i} p={[-1.2 + u * 2.85, -0.1 + u * 0.75 - Math.sin(u * Math.PI) * 0.35, 0.14]} raio={0.07} c="#ffe27a" brilho={1.5} /> : null;
					})}
					<Esf p={[-1.25, -0.1, 0.14]} raio={0.14} c="#ff3b4d" brilho={1.2} />
					<Esf p={[1.68, 0.66, 0.14]} raio={0.14 + 0.05 * Math.sin(q * 0.3)} c="#ff3b4d" brilho={1.2} />
					<Placa p={[-1.75, 0.8, 0.16]} larg={1.5} alt={0.38} texto="BRASIL" />
					<Placa p={[0.6, 0.98, 0.16]} larg={1.7} alt={0.38} texto="PORTUGAL" />
				</group>
			) : (
				<Placa p={[38.5, 6, -1.27]} larg={5.4} alt={2.4} texto={le ? 'PARA:\nPORTUGAL' : 'LENDO\nENDEREÇO'} fundo="#0e2a20" cor="#5dffa0" />
			)}
		</group>
	);
};

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const vibra = janela(s, T.celular + 0.2, T.celular + 1.7, 0.2);
	const noite = suave(rampa(s, T.outro, T.praia + 0.4));
	const sai = suave(rampa(s, T.naoResp - 0.2, T.naoResp + 1.2));
	const digita = janela(s, T.visualiza + 0.45, T.naoResp + 0.3, 0.15);
	return (
		<group>
			{/* ---------------- Brasil */}
			<Bloco x={16} larg={62} fundo={-18} cor="#7fcf5a" />
			<Bloco x={50.5} larg={7} fundo={-18} cor="#f2dca0" camadas={['#e0c283', '#c9a566', '#a07b4c', '#7a5a3c']} />
			<Casa p={[0.2, 0, -2.4]} larg={9.4} alt={7.4} prof={4.4} parede="#ffd9a0" telhado="#c8553a" aberta />
			<Caixa p={[0.2, 3.7, -4.45]} t={[9.2, 7.3, 0.05]} c="#ffe6bd" />
			<Caixa p={[-3, 4.7, -4.3]} t={[1.9, 1.7, 0.1]} c="#7fd0f5" brilho={0.4} />
			<Caixa p={[-3, 4.7, -4.22]} t={[0.1, 1.7, 0.06]} c="#ffffff" />
			<Arvore p={[3.6, 0.1, -2]} e={1.25} natal q={q} />
			<Caixa p={[0, 0.12, 0.4]} t={[7, 0.06, 4]} c="#d8635f" />
			<Celular p={[0, 0.1, -0.7]} q={q} tipo="envia" s={s} />
			<Pessoa p={[-2.75, 0.1, 0.5]} e={1.5} roupa="#ffcf3a" bracoD={s > T.aperta - 0.3 && s < T.deixa ? 1.5 : 0.35} r={[0, 0.4, 0]} />
			{s > T.aperta + 0.25 && s < T.aperta + 1.4 ? <Ondas p={[1.33, 0.8, -0.2]} q={q} c="#2f8fe0" e={0.4} /> : null}
			{[-5.5, 6.3, 8.6].map((x, i) => (
				<Arvore key={x} p={[x, 0, 1.4 - i]} e={0.9 + i * 0.15} />
			))}
			{/* bairro e antena */}
			{[7.5, 10.8, 17.4, 20.8, 24.4, 28].map((x, i) => (
				<Predio key={x} p={[x, 0, -6 - (i % 2) * 1.5]} larg={2.7} alt={[5.5, 8, 7.4, 5, 6.6, 4.4][i]} c={['#f6c7b5', '#bfe0f0', '#f2e3c6', '#d5efc4', '#e3cdf0', '#f6c7b5'][i]} i={i} />
			))}
			{[8.8, 11.4, 17.2, 19.8, 22.8, 26, 29].map((x, i) => (
				<Casa key={x} p={[x, 0, -1.6]} larg={2.1} alt={1.7} prof={1.8} parede={i % 2 ? '#fff0d0' : '#cfe8f7'} telhado={i % 2 ? '#c8553a' : '#e08a3a'} />
			))}
			<Caixa p={[20, 0.03, 1.7]} t={[24, 0.05, 1.9]} c="#565c68" />
			{Array.from({length: 11}).map((_, i) => (
				<Caixa key={i} p={[9.2 + i * 2.2, 0.07, 1.7]} t={[0.9, 0.03, 0.12]} c="#ffffff" />
			))}
			{[0, 1, 2].map((i) => (
				<group key={i} position={[9 + ((i * 7 + q * 0.05) % 21), 0.05, 1.5]}>
					<Caixa p={[0, 0.42, 0]} t={[1.5, 0.5, 0.8]} c={['#e5484d', '#3f7fe0', '#ffcf3a'][i]} />
					<Caixa p={[0, 0.82, 0]} t={[0.8, 0.38, 0.7]} c="#bfe6ff" />
				</group>
			))}
			<Torre p={[14, 0, -0.6]} q={q} />
			{s > T.salta - 0.2 && s < T.mergulha + 0.4 ? <Ondas p={[14, 10.3, -0.9]} q={q} e={1.3} /> : null}
			{s > T.salta - 0.2 && s < T.antena ? <Ondas p={[0, 3.4, 0.2]} q={q} c="#ffe27a" /> : null}
			{[0, 1, 2].map((i) => (
				<group key={i} position={[8.5 + ((i * 3.4 + q * 0.04) % 13), 7.6 + i * 1.1, 0.4 - i]}>
					{[-1, 1].map((l) => (
						<Caixa key={l} p={[l * 0.24, 0, 0]} r={[0, 0, l * Math.sin(q * 0.35 + i) * 0.6]} t={[0.5, 0.06, 0.2]} c="#ffffff" />
					))}
				</group>
			))}
			{/* fibra enterrada: vala escura, tubo de vidro e canos vizinhos */}
			<Caixa p={[22.6, -3.2, 4.02]} t={[17, 3.1, 0.08]} c="#3f2616" />
			<Tubo pts={FIBRA_BR} raio={1.12} c="#8fdcff" op={0.3} brilho={0.4} />
			<Brilhos pts={FIBRA_BR} d={1.1} />
			<Fluxo pts={FIBRA_BR} n={34} q={q} vel={0.009} raio={0.08} c="#fff3b0" brilho={1.4} espalha={1.2} />
			{['#ff5d6c', '#3dbb6a', '#3fb0ff'].map((c, i) => (
				<Tubo key={c} pts={[[14, -5 - i * 0.32, 4.15], [20, -5.1 - i * 0.32, 4.2], [26, -4.95 - i * 0.32, 4.2], [32, -5.05 - i * 0.32, 4.15]]} raio={0.11} c={c} brilho={0.25} />
			))}
			<Tubo pts={[[-14, -7.9, 4.1], [4, -7.9, 4.1], [20, -7.9, 4.1], [46, -7.9, 4.1]]} raio={0.36} c="#7f8ea6" />
			{Array.from({length: 14}).map((_, i) => (
				<Cil key={i} p={[-12 + i * 4, -7.9, 4.1]} r={[0, 0, Math.PI / 2]} raio={0.46} alt={0.3} c="#5f6d85" />
			))}
			<Enterrado x0={-13} x1={46} y0={-8.9} semente={5} />
			<Enterrado x0={-6} x1={12} y0={-2.2} semente={3} />
			{Array.from({length: 11}).map((_, i) => (
				<group key={i} position={[8.4 + i * 2.1, -0.5, 4.05]}>
					{[-0.5, 0, 0.45].map((r, k) => (
						<Caixa key={k} p={[r * 0.6, -0.4, 0]} r={[0, 0, r]} t={[0.08, 0.7 + rnd(i, k) * 0.5, 0.06]} c="#d9b483" />
					))}
				</group>
			))}
			<Enterrado x0={31.5} x1={47} y0={-1.9} semente={9} />
			<Enterrado x0={47} x1={54} y0={-1.8} semente={4} />
			{/* some na abertura para o oceano aparecer lá na frente */}
			{s > T.aperta ? <DataCenter s={s} q={q} /> : null}
			{s > T.oceano - 0.3 && s < T.aperta
				? [[4, -13, 14, 2.2], [22, -9, 15, 2.6], [38, -15, 12, 3], [50, -9, 18, 3.2], [68, -14, 20, 3.6], [14, -19, 12, 2.6], [90, -10, 24, 4]].map(([x, y, z, e]) => <Nuvem key={x} p={[x + Math.sin(q * 0.01 + x) * 0.6, y, z]} e={e} />)
				: null}
			{/* praia de Fortaleza */}
			<Casa p={[48.4, 0, -4.2]} larg={3} alt={2.4} prof={2.4} parede="#ffffff" telhado="#3f86e8" />
			<Coqueiro p={[49.6, 0, -2.6]} e={1.25} q={q} />
			<Coqueiro p={[53, 0, -4.4]} e={1.5} q={q} />
			<Coqueiro p={[47, 0, -0.8]} e={1.1} q={q} />
			<Caixa p={[52, 1.6, -1.6]} t={[0.18, 3.2, 0.18]} c="#7a4a26" />
			<Placa p={[52, 3.7, -1.48]} larg={2.6} alt={0.7} texto="FORTALEZA" fundo="#ffcf3a" />
			<Caixa p={[52, 3.7, -1.56]} t={[2.8, 0.88, 0.12]} c="#7a4a26" />
			{/* jangada */}
			<group position={[58.6, -0.45 + Math.sin(q * 0.07) * 0.1, -3.5]} rotation={[0, 0, Math.sin(q * 0.05) * 0.06]}>
				<Caixa t={[2.8, 0.25, 1.1]} c="#a97b50" />
				<Cil p={[0, 1.7, 0]} raio={0.06} alt={3.2} c="#7a4a26" />
				<mesh position={[0.1, 0.4, 0.05]} material={mat('#ffffff', {brilho: 0.25})}>
					<shapeGeometry args={[new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(1.8, 0.2), new THREE.Vector2(0, 2.7)])]} />
				</mesh>
			</group>
			<Oceano s={s} q={q} />
			{/* ---------------- Portugal */}
			<Bloco x={112.6} larg={4.4} fundo={-18} cor="#efd9a4" camadas={['#dcc088', '#b99a68', '#8d7355', '#6b5746']} />
			<Bloco x={132.8} larg={36} fundo={-18} cor="#6fae62" camadas={['#94694a', '#7a5540', '#634638', '#4c3730']} />
			<Enterrado x0={115} x1={150} y0={-6.2} semente={6} />
			<Enterrado x0={126} x1={150} y0={-2.4} semente={8} />
			{/* farol */}
			<group position={[113, 0, -4]}>
				{[0, 1, 2, 3].map((i) => (
					<Cil key={i} p={[0, 0.8 + i * 1.5, 0]} raio={1 - i * 0.12} topo={0.88 - i * 0.12} alt={1.5} c={i % 2 ? '#e5484d' : '#ffffff'} />
				))}
				<Cil p={[0, 6.6, 0]} raio={0.5} alt={0.9} c="#fff3b0" brilho={1.4} />
				<Cil p={[0, 7.4, 0]} raio={0.7} topo={0.05} alt={0.7} c="#e5484d" />
				<group position={[0, 6.6, 0]} rotation={[0, q * 0.04, 0]}>
					<Caixa p={[3.2, 0, 0]} t={[5.6, 0.5, 0.4]} c="#fff3b0" brilho={1} op={0.25} />
				</group>
			</group>
			<Caixa p={[115.6, 0.8, 1]} t={[0.16, 1.6, 0.16]} c="#7a4a26" />
			<Caixa p={[115.6, 1.9, 1.04]} t={[2.2, 0.88, 0.12]} c="#7a4a26" />
			<Placa p={[115.6, 1.9, 1.12]} larg={2} alt={0.7} texto="SINES" fundo="#ffffff" cor="#2f5fd0" />
			{[117.6, 120.6, 123, 128, 130.4].map((x, i) => (
				<group key={x}>
					<Casa p={[x, 0, -3.4 - (i % 2)]} larg={2.6} alt={2.2 + (i % 2) * 0.7} prof={2} parede="#ffffff" telhado="#e0703a" luz />
					<Caixa p={[x, 0.2, -2.3 - (i % 2)]} t={[2.64, 0.4, 0.15]} c="#3f7fe0" />
				</group>
			))}
			{[119, 122, 127.6].map((x, i) => (
				<Predio key={x} p={[x, 0, -8]} larg={2.8} alt={5.4 + i * 1.1} c={['#8fa6d0', '#c6a6c8', '#a7bfd8'][i]} i={i + 9} noite />
			))}
			<Caixa p={[120.6, -3, 4.02]} t={[8.4, 3.1, 0.08]} c="#33221a" />
			<Tubo pts={FIBRA_PT} raio={1.12} c="#8fdcff" op={0.3} brilho={0.4} />
			<Brilhos pts={FIBRA_PT} d={1.1} />
			<Fluxo pts={FIBRA_PT} n={24} q={q} vel={0.012} raio={0.08} c="#fff3b0" brilho={1.4} espalha={1.2} />
			<Torre p={[125, 0, -0.6]} q={q} />
			{s > T.antena2 && s < T.celular + 0.6 ? <Ondas p={[125, 10.3, -0.9]} q={q} e={1.3} c="#ffe27a" /> : null}
			{/* casa de quem recebe */}
			<Casa p={[137.4, 0, -2.4]} larg={10} alt={7.6} prof={4.4} parede="#7d86c9" telhado="#b0492f" aberta />
			<Caixa p={[137.4, 3.8, -4.45]} t={[9.8, 7.5, 0.05]} c="#99a2de" />
			<Caixa p={[134, 4.9, -4.3]} t={[1.8, 1.8, 0.1]} c="#1c2c5c" brilho={0.3} />
			<Caixa p={[134, 4.9, -4.22]} t={[0.1, 1.8, 0.05]} c="#ffffff" />
			<Arvore p={[133.7, 0.1, -1.6]} e={1.35} natal q={q} />
			<Caixa p={[137.2, 0.12, 0.4]} t={[7.6, 0.06, 4]} c="#c0504d" />
			{/* pisca-pisca no alto da parede */}
			{Array.from({length: 17}).map((_, i) => (
				<Esf key={i} p={[132.9 + i * 0.56, 7 - Math.abs(Math.sin(i * 0.8)) * 0.5, -4.1]} raio={0.13} c={['#ff5d6c', '#ffcf3a', '#5dff9a', '#5db8ff'][i % 4]} brilho={(Math.floor(q / 9) + i) % 2 ? 1.5 : 0.3} />
			))}
			<Celular p={[137, 0.1, -0.7]} q={q} tremor={vibra} tipo="recebe" s={s} />
			{vibra > 0
				? [-1, 1].map((l) =>
						[0, 1, 2].map((i) => <Toro key={`${l}${i}`} p={[137 + l * (1.7 + i * 0.32), 5, -0.4]} r={[0, 0, l > 0 ? -0.7 : Math.PI - 0.7]} raio={0.6 + i * 0.25} tubo={0.06} arco={1.4} c="#ffe27a" brilho={(Math.floor(q / 3) + i) % 3 ? 1.2 : 0.2} />),
					)
				: null}
			{/* os dois tiques (cinza ao chegar, azuis ao visualizar) */}
			<Tique p={[137.75, 1.72, 0.7]} e={0.62 * suave(rampa(s, T.chegou, T.chegou + 0.3))} c={s > T.visualiza ? '#1f9bff' : '#8b93a3'} />
			<Tique p={[138.15, 1.72, 0.78]} e={0.62 * suave(rampa(s, T.chegou + 0.25, T.chegou + 0.55))} c={s > T.visualiza ? '#1f9bff' : '#8b93a3'} />
			{/* "digitando..." que aparece e some */}
			{digita > 0.02 ? (
				<group position={[136.3, 1.55, 0.3]} scale={digita}>
					<Caixa t={[1.3, 0.6, 0.12]} c="#ffffff" brilho={0.2} />
					{[-0.35, 0, 0.35].map((x, i) => (
						<Esf key={x} p={[x, Math.max(0, Math.sin(q * 0.4 - i)) * 0.12, 0.1]} raio={0.11} c="#5b6478" />
					))}
				</group>
			) : null}
			{/* a pessoa olha e vai embora */}
			<Pessoa p={[139.75 + sai * 1.5, 0.1, 0.5 - sai * 1.2]} e={1.5} roupa="#3dbb6a" cabelo="#2a1c14" bracoE={s > T.celular + 0.4 && s < T.naoResp ? 1.4 : 0.2} r={[0, -0.5 + sai * 2.4, 0]} />
			{[143.8, 146.4].map((x, i) => (
				<Arvore key={x} p={[x, 0, 0.5 - i * 2]} e={1.2} natal q={q + i * 8} />
			))}
			{/* céu: estrelas e lua em Portugal, nuvens de dia no Brasil */}
			{noite > 0.02 ? (
				<group>
					<Esf p={[129.5, 14.5, -14]} raio={1.4 * noite} c="#fff6d0" brilho={1} />
					{Array.from({length: 90}).map((_, i) => (
						<Esf key={i} p={[106 + rnd(i, 1) * 46, 4 + rnd(i, 2) * 20, -15 - rnd(i, 3) * 5]} raio={(0.05 + rnd(i, 4) * 0.09) * noite * (Math.floor(q / 7 + i) % 5 ? 1 : 1.6)} c="#ffffff" brilho={1.5} />
					))}
				</group>
			) : null}
			{[-5, 5, 11, 18, 27, 36, 49, 58].map((x, i) => (
				<Nuvem key={x} p={[x + Math.sin(q * 0.004 + i) * 1.5, 12.5 + (i % 3) * 1.3, -13]} e={1.2} />
			))}
		</group>
	);
};

// ---------------------------------------------------------------- céu que muda com o ambiente
const mistura = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
const CEUS: [number, string, string][] = [
	[0, '#4f9fe6', '#dff0fb'],
	[T.vira, '#4f9fe6', '#dff0fb'],
	[T.antena, '#3f8fe0', '#cfeaff'],
	[T.predio, '#4a86c8', '#c9dcf2'],
	[T.servidor, '#39558f', '#8fa9d6'],
	[T.fundo, '#4a9be0', '#d6f1fb'],
	[T.entra, '#34a7dd', '#c8f3f5'],
	[T.seismil, '#3c8fc8', '#a8d8ea'],
	[T.navios - 0.2, '#2a3148', '#66718c'],
	[T.excecao, '#1b2547', '#4a5c8c'],
	[T.satelite, '#1b1f55', '#6a5aa8'],
	[T.praia + 0.4, '#111a44', '#5a4f9c'],
	[T.fim, '#0f1840', '#584a94'],
];
const ceu = (s: number): [string, string] => {
	let i = 0;
	while (i < CEUS.length - 2 && s > CEUS[i + 1][0]) i++;
	const k = suave(rampa(s, CEUS[i][0], CEUS[i + 1][0]));
	return [mistura(CEUS[i][1], CEUS[i + 1][1], k), mistura(CEUS[i][2], CEUS[i + 1][2], k)];
};

const mundo: Mundo = {
	personagem: Mensagem,
	cenario: Cenario,
	ceu,
	luz: (s) => 1 - 0.22 * janela(s, T.cheio, T.fundo + 0.6) - 0.3 * janela(s, T.navios - 0.5, T.praia, 1) - 0.18 * suave(rampa(s, T.praia - 1, T.praia)),
	trajeto: [
		[0, [0, 3.2, 0.7]],
		[T.oceano, [0, 3.2, 0.7]],
		[T.oceano + 0.8, [-1, 5.4, 4]],
		[T.brasil - 0.2, [-1, 5.4, 4]],
		[T.aperta - 0.2, [0, 3.2, 0.7]],
		[T.vira, [0, 3.2, 0.7]],
		[T.salta, [0, 3.5, 0.9]],
		[T.salta + 0.9, [6.5, 9.4, 1.5]],
		[T.antena + 0.3, [14, 10.2, 1.6]],
		[T.mergulha, [14, 10.2, 1.6]],
		[T.mergulha + 0.55, [14.1, 3, 2.8]],
		[T.mergulha + 0.85, [14.5, 0.2, 5.3]],
		[T.mergulha + 1.4, [16, -3.2, 5.6]],
		[T.fibra, [18, -3.2, 5.6]],
		[T.corre, [22.5, -3.2, 5.6]],
		[T.predio - 0.4, [28.5, -3.2, 5.6]],
		[T.predio + 0.6, [33, 2, 5.4]],
		[T.cheio, [36.5, 2.6, 5.2]],
		[T.servidor - 0.2, [38.5, 2.75, 1.7]],
		[T.fundo - 0.2, [38.5, 2.75, 1.7]],
		[T.fundo + 0.7, [42.6, 2.4, 5]],
		[T.fortaleza, [48.6, 2.2, 4]],
		[T.entra, [50.6, 1.9, 3.2]],
		[T.entra + 0.7, [55, 1.2, 3]],
		[T.entra + 1.6, [61, -3.6, 3]],
		[T.seismil + 0.6, [66, -6.4, 3]],
		[T.navios, [74, -6.45, 3]],
		[T.lado, [78, -6.45, 3]],
		[T.excecao, [86, -6.45, 3]],
		[T.satelite - 0.6, [98.5, -6.4, 3]],
		[T.satelite + 0.5, [102.6, -4.6, 3]],
		[T.outro, [106, -2.6, 3]],
		[T.praia + 0.6, [112.6, 1.6, 3.7]],
		[T.fibra2 + 0.2, [115.8, -2.8, 5.6]],
		[T.antena2 - 0.1, [121.6, -2.7, 5.6]],
		[T.antena2 + 0.25, [124.4, 1, 4.6]],
		[T.antena2 + 0.8, [125, 10.2, 1.6]],
		[T.celular - 0.55, [125.6, 10.4, 1.8]],
		[T.celular + 0.2, [137, 3.3, 0.7]],
		[T.fim, [137, 3.3, 0.7]],
	],
	escala: [
		[0, 1.18],
		[T.oceano, 1.18],
		[T.oceano + 0.8, 2.1],
		[T.brasil - 0.2, 2.1],
		[T.aperta - 0.2, 1.18],
		[T.vira, 1.18],
		[T.salta, 1.05],
		[T.mergulha, 1.05],
		[T.mergulha + 0.6, 0.8],
		[T.predio, 0.8],
		[T.cheio, 1.05],
		[T.fortaleza, 1.05],
		[T.entra, 0.85],
		[T.outro, 0.85],
		[T.antena2, 0.85],
		[T.antena2 + 0.8, 1.05],
		[T.celular + 0.4, 1.15],
		[T.fim, 1.15],
	],
	humor: [
		[0, 'feliz'],
		[T.oceano, 'assustada'],
		[T.brasil, 'feliz'],
		[T.deixa, 'tonta'],
		[T.salta, 'assustada'],
		[T.antena + 0.3, 'feliz'],
		[T.mergulha, 'assustada'],
		[T.fibra, 'feliz'],
		[T.predio, 'assustada'],
		[T.servidor, 'feliz'],
		[T.soque, 'assustada'],
		[T.fortaleza, 'feliz'],
		[T.entra, 'assustada'],
		[T.seismil + 0.6, 'feliz'],
		[T.navios, 'assustada'],
		[T.excecao, 'feliz'],
		[T.antena2, 'assustada'],
		[T.celular + 0.4, 'tonta'],
		[T.chegou, 'feliz'],
		[T.pior, 'assustada'],
		[T.visualiza, 'feliz'],
		[T.naoResp, 'enjoada'],
		[T.quem + 0.3, 'aliviada'],
		[T.segue, 'feliz'],
	],
	estica: [
		[0, 0],
		[T.salta - 0.25, -0.35],
		[T.salta + 0.3, 0.4],
		[T.antena + 0.3, -0.3],
		[T.antena + 0.7, 0],
		[T.mergulha - 0.2, -0.3],
		[T.mergulha + 0.3, 0.5],
		[T.mergulha + 1.4, 0],
		[T.antena2, 0],
		[T.antena2 + 0.4, 0.4],
		[T.antena2 + 0.8, 0],
		[T.celular + 0.1, 0.4],
		[T.celular + 0.5, -0.4],
		[T.celular + 0.9, 0],
	],
	camera: [
		// Brasil: gancho de perto, depois o oceano à frente
		[0, [1.4, 3.8, 11.5], [0, 3.1, 0], 42],
		[T.oceano - 0.2, [-1.8, 4.6, 13], [0, 3.2, 0], 42],
		[T.oceano + 0.9, [-32, 27, 19], [36, -2, -3], 46],
		[T.brasil - 0.25, [-30, 26, 20], [36, -2, -3], 46],
		[T.aperta, [-1.5, 4.6, 14.5], [-0.5, 3, 0], 42],
		[T.deixa + 0.2, [1.6, 3.8, 12], [0, 3, 0], 42],
		[T.salta - 0.1, [-2, 4.2, 14], [0.4, 3.6, 0], 42],
		// antena
		[T.salta + 0.9, [-5, 2, 16], [2, -1, 0], 46, 'g'],
		[T.antena + 0.5, [3, 2.4, 15], [0, -1.2, 0], 44, 'g'],
		[T.mergulha - 0.1, [-3, 4, 16], [0, -1.6, 0], 44, 'g'],
		// fibra enterrada
		[T.mergulha + 1.4, [-3.5, 3, 13.5], [0.8, 0.3, 0], 44, 'g'],
		[T.cabelo, [2.5, 1.5, 11.5], [0.2, 0.2, 0], 42, 'g'],
		[T.corre + 0.5, [-4.5, 3, 13], [1.4, 0.3, 0], 44, 'g'],
		// data center
		[T.predio + 0.8, [-4, 4, 17], [2.4, 0.8, 0], 46, 'g'],
		[T.cheio + 0.8, [40.5, 5.6, 21], [38.3, 3.2, 0], 44],
		[T.servidor + 0.9, [36.6, 4.4, 17], [38.5, 3, 0], 42],
		[T.soque + 0.8, [39.8, 4.6, 16.5], [38.5, 3.1, 0], 42],
		[T.fundo - 0.2, [37.5, 4.6, 16.5], [38.7, 3.1, 0], 42],
		// praia e mergulho no cabo
		[T.fundo + 1, [-8, 6.5, 16], [4.5, -0.5, -1], 46, 'g'],
		[T.fortaleza + 0.4, [-3.5, 4, 14], [1, 0.4, 0], 44, 'g'],
		[T.entra + 0.4, [-5, 4.5, 15], [2, -0.8, 0], 46, 'g'],
		[T.seismil + 0.6, [-4, 4, 16], [1.2, 1, 0], 44, 'g'],
		[T.acima - 0.4, [3, 3, 14], [0, 0.9, 0], 42, 'g'],
		// navio e tempestade em cima
		[T.navios + 0.2, [-2, 5, 22.5], [0.6, 3, 0], 45, 'g'],
		[T.lado - 0.2, [1, 4.6, 22], [0.6, 2.9, 0], 45, 'g'],
		// peixes estranhos
		[T.lado + 1.3, [3, 2.2, 13.5], [0.4, 1.2, 0], 42, 'g'],
		[T.excecao, [-3, 2.8, 14], [0.6, 1.1, 0], 42, 'g'],
		// 99% por cabo; satélite lá em cima
		[T.noventa + 0.6, [-6, 5, 13.5], [1.6, 0.6, -0.8], 44, 'g'],
		[T.satelite - 0.7, [-2, 6, 17], [0.4, 1.6, -0.5], 46, 'g'],
		[T.satelite + 0.5, [-1, 5.5, 22], [-0.4, 2.7, 0], 46, 'g'],
		// Portugal
		[T.praia + 0.4, [-5, 4.5, 17], [1.4, 1, 0], 46, 'g'],
		[T.fibra2 + 0.4, [-3, 3.5, 14.5], [1, 0.8, 0], 44, 'g'],
		[T.antena2 + 0.8, [-4, 2, 16], [0.8, -1.4, 0], 46, 'g'],
		[T.celular + 0.5, [135, 4.6, 16.5], [137.6, 3.4, 0], 42],
		[T.chegou + 0.6, [138.6, 4, 13], [137.5, 3.2, 0], 42],
		[T.pior + 0.5, [135.6, 4.4, 15], [137.9, 3.2, 0], 42],
		[T.visualiza + 0.3, [138.6, 3.6, 13], [137.9, 3.1, 0], 42],
		[T.naoResp + 0.8, [136.4, 4, 14.5], [138, 3, 0], 42],
		[T.quem + 0.6, [137.6, 3.8, 12], [137.2, 3.1, 0], 42],
		[T.segue - 1, [136, 5, 17], [137.2, 3.6, 0], 44],
		[T.fim, [134.5, 7, 21], [137.2, 3.8, -0.5], 44],
	],
	pilulas: [
		{texto: 'VOCÊ', de: -0.5, ate: 2.1, ponto: 'voce', cor: '#e5484d'},
		{texto: 'OCEANO', de: T.oceano + 0.5, ate: T.brasil - 0.1, ponto: [72, 0.5, -3], cor: '#2f8fe0'},
		{texto: 'ENVIAR', de: T.aperta, ate: T.deixa, ponto: [1.33, 1.3, 0], cor: '#2f8fe0'},
		{texto: 'SINAL DE RÁDIO', de: T.vira + 0.4, ate: T.salta + 0.6, ponto: 'voce', cor: '#ffcf3a'},
		{texto: 'ANTENA', de: T.antena, ate: T.ar - 0.2, ponto: [14, 13, -0.6], cor: '#e5484d'},
		{texto: 'FIO DE VIDRO', de: T.mergulha + 1, ate: T.cabelo - 0.1, ponto: 'voce', cor: '#3fb0ff'},
		{texto: 'FINA COMO CABELO', de: T.cabelo, ate: T.corre, ponto: 'voce', cor: '#7a4a26'},
		{texto: 'VOCÊ = LUZ', de: T.corre + 0.2, ate: T.predio - 0.2, ponto: 'voce', cor: '#ffcf3a'},
		{texto: 'SERVIDOR', de: T.servidor, ate: T.manda + 0.8, ponto: [40.7, 3.9, 1], cor: '#3dbb6a'},
		{texto: 'CABO SUBMARINO', de: T.entra + 0.1, ate: T.seismil - 0.1, ponto: 'voce', cor: '#23283a'},
		{texto: 'QUASE 6.000 KM', de: T.seismil + 0.3, ate: T.acima - 0.2, ponto: 'voce', cor: '#ffcf3a'},
		{texto: 'VOCÊ', de: T.navios, ate: T.lado, ponto: 'voce', cor: '#e5484d'},
		{texto: 'SATÉLITE: MENOS DE 1%', de: T.satelite - 0.1, ate: T.outro + 0.1, ponto: [101.3, 4.7, -1], cor: '#e5484d'},
		{texto: 'OUTRA ANTENA', de: T.antena2 + 0.3, ate: T.celular - 0.5, ponto: 'voce', cor: '#e5484d'},
		{texto: 'MENOS DE 1 SEGUNDO', de: T.chegou + 0.1, ate: T.pior, ponto: 'voce', cor: '#3dbb6a'},
	],
	titulos: [
		{texto: 'VOCÊ É UMA\nMENSAGEM', de: -0.5, ate: T.oceano - 0.1},
		{texto: 'BRASIL', de: T.brasil, ate: T.deixa},
		{texto: 'VIROU SINAL', de: T.vira, ate: T.antena - 0.1},
		{texto: 'PELO AR', de: T.ar - 0.2, ate: T.mergulha},
		{texto: 'FIBRA ÓPTICA', de: T.mergulha + 0.9, ate: T.predio - 0.2},
		{texto: 'PRÉDIO SEM\nJANELAS', de: T.predio, ate: T.servidor - 0.2},
		{texto: 'DATA CENTER', de: T.servidor, ate: T.soque - 0.1},
		{texto: 'DESTINO:\nPORTUGAL', de: T.soque, ate: T.fundo + 0.2},
		{texto: 'FORTALEZA', de: T.fortaleza, ate: T.seismil - 0.2},
		{texto: 'FUNDO DO MAR', de: T.seismil, ate: T.navios - 0.2},
		{texto: 'TEMPESTADE', de: T.navios, ate: T.lado},
		{texto: 'ESCURIDÃO', de: T.lado + 0.4, ate: T.excecao - 0.1},
		{texto: 'MAIS DE 99%\nVAI POR CABO', de: T.noventa - 0.3, ate: T.satelite - 0.2},
		{texto: 'PORTUGAL', de: T.praia - 0.2, ate: T.celular},
		{texto: 'CHEGOU!', de: T.celular + 0.4, ate: T.pior},
		{texto: 'A PIOR PARTE', de: T.pior + 0.2, ate: T.visualiza},
		{texto: 'VISUALIZOU...', de: T.visualiza + 0.1, ate: T.naoResp},
		{texto: 'E NÃO\nRESPONDEU', de: T.naoResp + 0.2, ate: T.quem - 0.1},
		{texto: 'PRA QUEM\nVOCÊ MANDA?', de: T.quem + 0.1, ate: T.segue - 0.9},
	],
	cta: {de: T.segue - 0.8, pergunta: 'Pra quem vai o seu\nFeliz Natal? Comenta!'},
};

export const pecaMensagem = criarPeca(mundo);

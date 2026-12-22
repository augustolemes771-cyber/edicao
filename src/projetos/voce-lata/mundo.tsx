// "Você é uma latinha de alumínio" (@lobaoooauauau): uma maquete só, da festa de réveillon até a geladeira (e outra festa).
// Estações em x: 0 festa, 6 lixeira, 11-24 rua do catador, 27-46 cooperativa (ímã em 37), 50 prensa, 58-88 estrada,
// 95 picador, 105 tira tinta, 116 forno, 125 bloco, 131-135 laminadora, 143 rolo, 150-160 máquina de latas,
// 176 geladeira, 187 energia, 200 parede do Brasil, 214 festa de novo, 220 coleta seletiva.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {criarPeca, hermite, tempos, type Mundo} from '../../pecas/voce/motor';
import {Arvore, Bloco, Caixa, Casa, Cil, Esf, Fluxo, Nuvem, Pedra, Rosto, Toro, Tubo, lim01, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);
const COR = '#14b8a6'; // a cor lisa da nossa latinha
const PRATA = '#cfd6df';
const CORES = ['#e8604c', '#f4b63f', '#4b8df0', '#9b6be0', '#5fbf5a', '#f08bb4', '#14b8a6'];

const T = {
	jogar: t('acabaram de te'),
	gelada: t('Gelada'),
	aberta: t('aberta'),
	vazia: t('vazia'),
	acabado: t('Em poucos'),
	recolhe: t('te recolhe'),
	catador: t('Um catador'),
	coop: t('Na cooperativa'),
	ima: t('um ímã'),
	gruda: t('Alumínio não'),
	direto: t('passa direto'),
	prensa: t('Aí vem'),
	aperta: t('Você e centenas'),
	bloco: t('um bloco'),
	caminhao: t('O bloco segue'),
	anda: t('caminhão até'),
	picada: t('Você é picada'),
	pedacos: t('em pedaços'),
	tinta: t('perde toda'),
	forno: t('No forno'),
	derrete: t('derrete'),
	liquido: t('um líquido'),
	esfria: t('Depois esfria'),
	enorme: t('bloco enorme'),
	esmaga: t('esmagada'),
	fininha: t('ficar fininha'),
	rolo: t('vira um rolo'),
	maquina: t('Uma máquina'),
	corta: t('corta'),
	estica: t('te estica'),
	corpo: t('um corpo novo'),
	pintado: t('Pintado'),
	brilha: t('brilhando'),
	volta: t('E você volta'),
	sessenta: t('sessenta'),
	energia: t('Gastando'),
	brasil: t('No Brasil'),
	noventa: t('noventa e sete'),
	talvez: t('Talvez'),
	separa: t('Você separa'),
	comenta: t('Comenta'),
	segue: t('E segue'),
	fim: t.total,
};

const mix = (a: string, b: string, k: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), lim01(k)).getHexString()}`;

// ---------------------------------------------------------------- materiais lisos (metal curvo sem facetas)
const cacheLiso = new Map<string, THREE.MeshStandardMaterial>();
const liso = (cor: string, brilho = 0, rug = 0.28, metal = 0.25) => {
	const k = `${cor}|${brilho}|${rug}|${metal}`;
	let m = cacheLiso.get(k);
	if (!m) cacheLiso.set(k, (m = new THREE.MeshStandardMaterial({color: cor, roughness: rug, metalness: metal, emissive: cor, emissiveIntensity: brilho, side: THREE.DoubleSide})));
	return m;
};
const torno = (pts: [number, number][], n = 32) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);
const geoCorpo = torno([[0.52, -0.86], [0.62, -0.74], [0.62, 0.68], [0.52, 0.86]]);
const geoFundo = torno([[0, -0.9], [0.42, -0.95], [0.5, -0.92], [0.52, -0.85]]);
const geoTampa = torno([[0.52, 0.85], [0.55, 0.92], [0.5, 0.95], [0.46, 0.88], [0, 0.88]]);
const geoReflexo = new THREE.CylinderGeometry(0.63, 0.63, 1.3, 6, 1, true, -0.95, 0.22);
const geoCorpoS = torno([[0.52, -0.86], [0.62, -0.74], [0.62, 0.68], [0.52, 0.86]], 14);
const matReflexo = new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.45, depthWrite: false});

// Lata do cenário (sem rosto).
const Lata: React.FC<{p?: V3; r?: V3; e?: number; c: string; esc?: V3}> = ({p = [0, 0, 0], r, e = 1, c, esc = [1, 1, 1]}) => (
	<group position={p} rotation={r} scale={[e * esc[0], e * esc[1], e * esc[2]]}>
		<mesh geometry={geoCorpoS} material={liso(c)} />
		<mesh geometry={geoTampa} material={liso(PRATA)} />
		<mesh geometry={geoFundo} material={liso(PRATA)} />
	</group>
);

// ---------------------------------------------------------------- a latinha, em todas as formas
const Membros: React.FC<{q: number; humor: Humor; y?: number}> = ({q, humor, y = 0}) => {
	const alto = humor === 'assustada' ? 2.3 : humor === 'feliz' ? 1.5 : 0.5;
	return (
		<>
			{[-1, 1].map((l) => (
				<group key={l}>
					<group position={[l * 0.6, y - 0.05, 0.1]} rotation={[0, 0, l * (alto + Math.sin(q * 0.3 + l) * 0.18)]}>
						<Cil p={[0, -0.24, 0]} raio={0.055} alt={0.5} c="#2b3340" lados={8} />
						<Esf p={[0, -0.54, 0]} raio={0.13} c="#ffffff" brilho={0.15} />
					</group>
					<Esf p={[l * 0.26, -1.02, 0.12]} raio={1} escala={[0.2, 0.12, 0.28]} c="#2b3340" />
				</group>
			))}
		</>
	);
};

const LataViva: React.FC<{humor: Humor; q: number; cor: string; pintura?: number; aberta?: boolean; alt?: number; brilhante?: boolean}> = ({humor, q, cor, pintura = 1, aberta = false, alt = 1, brilhante = false}) => (
	<group>
		<group position={[0, (alt - 1) * 0.95, 0]} scale={[1, alt, 1]}>
			<mesh geometry={geoCorpo} material={liso(PRATA, 0.08)} />
			{pintura > 0.02 ? (
				<group position={[0, -0.86 * (1 - pintura), 0]} scale={[1.012, pintura, 1.012]}>
					<mesh geometry={geoCorpo} material={liso(cor, brilhante ? 0.28 : 0.12, 0.22)} />
				</group>
			) : null}
			<mesh geometry={geoFundo} material={liso(PRATA, 0.08)} />
			<mesh geometry={geoTampa} material={liso('#dfe5ec', 0.1)} />
			<mesh geometry={geoReflexo} material={matReflexo} />
			{/* anel e boca de beber */}
			{alt > 0.95 ? (
				<>
					<Toro p={[0, aberta ? 1.03 : 0.92, -0.05]} r={[aberta ? -0.5 : -Math.PI / 2, 0, 0]} raio={0.14} tubo={0.035} c="#aab3bf" />
					{aberta ? <Esf p={[0, 0.9, 0.24]} raio={1} escala={[0.17, 0.02, 0.13]} c="#1b2233" /> : null}
				</>
			) : null}
		</group>
		<Rosto p={[0, 0.08 + (alt - 1) * 0.95, 0.6]} e={0.95} humor={humor} q={q} />
		<Membros q={q} humor={humor} y={(alt - 1) * 0.95} />
	</group>
);

const Fardo: React.FC<{humor: Humor; q: number}> = ({humor, q}) => {
	const itens = useMemo(() => {
		const l: {p: V3; r: V3; t: V3; c: string}[] = [];
		for (let i = 0; i < 9; i++)
			for (let j = 0; j < 6; j++) {
				const x = -1.6 + i * 0.4;
				const y = -1.05 + j * 0.42;
				const k = i * 6 + j;
				const c = k % 4 === 0 ? PRATA : CORES[Math.floor(rnd(k, 7) * 6)];
				const r: V3 = [(rnd(k, 2) - 0.5) * 0.5, (rnd(k, 3) - 0.5) * 0.5, (rnd(k, 4) - 0.5) * 1.2];
				l.push({p: [x, y, 1.22], r, t: [0.4, 0.28 + rnd(k, 5) * 0.12, 0.2], c});
				if (j < 6) l.push({p: [x, 1.24, -1.05 + j * 0.42], r: [r[1], r[2], r[0]], t: [0.4, 0.2, 0.36], c: CORES[Math.floor(rnd(k, 9) * 6)]});
				if (i < 6) for (const lado of [-1, 1]) l.push({p: [lado * 1.8, y, -1.05 + i * 0.42], r, t: [0.2, 0.36, 0.38], c: k % 3 ? CORES[Math.floor(rnd(k + lado, 11) * 6)] : PRATA});
			}
		return l;
	}, []);
	return (
		<group>
			<Caixa t={[3.6, 2.5, 2.4]} c="#98a2b0" />
			{itens.map((o, i) => (
				<Caixa key={i} p={o.p} r={o.r} t={o.t} c={o.c} rug={0.4} metal={0.2} />
			))}
			{[-1.25, 1.25].map((x) => (
				<Caixa key={x} p={[x, 0, 0]} t={[0.12, 2.78, 2.78]} c="#2b3340" />
			))}
			{/* você, amassada, na frente do fardo */}
			<group position={[0, 0.05, 1.32]} rotation={[0, 0, -0.08]}>
				<mesh geometry={geoCorpo} material={liso(COR, 0.18)} scale={[1.45, 0.92, 0.35]} />
				<mesh geometry={geoTampa} material={liso('#dfe5ec', 0.1)} scale={[1.5, 0.95, 0.4]} rotation={[0, 0, 0.1]} />
				<Caixa p={[-0.5, -0.5, 0.17]} r={[0, 0, 0.6]} t={[0.5, 0.05, 0.05]} c="#0d8377" />
				<Caixa p={[0.5, 0.58, 0.17]} r={[0, 0, 0.4]} t={[0.45, 0.05, 0.05]} c="#0d8377" />
				<Caixa p={[0.5, -0.55, 0.17]} r={[0, 0, -0.5]} t={[0.4, 0.05, 0.05]} c="#0d8377" />
				<Rosto p={[0, 0.02, 0.26]} e={1.15} humor={humor} q={q} />
			</group>
		</group>
	);
};

const geoLasca = (() => {
	const f = new THREE.Shape();
	([[-0.95, -0.35], [-0.6, -0.8], [-0.1, -0.62], [0.35, -0.85], [0.9, -0.4], [0.75, 0.1], [1, 0.5], [0.4, 0.62], [0.1, 0.9], [-0.35, 0.6], [-0.85, 0.7], [-0.72, 0.15]] as [number, number][]).forEach(([x, y], i) => (i ? f.lineTo(x, y) : f.moveTo(x, y)));
	return new THREE.ExtrudeGeometry(f, {depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 1});
})();
const Pedacos: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	const semTinta = suave(rampa(s, T.tinta, t('No forno') - 0.25));
	const quente = suave(rampa(s, T.derrete - 1.6, T.derrete + 0.3));
	const cor = mix(mix(COR, PRATA, semTinta), '#ffb067', quente);
	const abre = suave(rampa(s, T.pedacos - 0.3, T.pedacos + 0.3));
	return (
		<group>
			<mesh geometry={geoLasca} material={liso(cor, 0.1 + quente * 0.2)} rotation={[0, 0, Math.sin(q * 0.12) * 0.08]} />
			<Rosto p={[0, 0, 0.2]} e={1} humor={humor} q={q} />
			{Array.from({length: 16}).map((_, i) => {
				const a = i * 2.4 + q * 0.012;
				const d = (1.25 + rnd(i, 3) * 0.6) * abre;
				return <Caixa key={i} p={[Math.cos(a) * d, Math.sin(a) * d * 0.7, -0.2 - rnd(i, 5) * 0.8]} r={[q * 0.05 + i, i, q * 0.03]} t={[0.3 + rnd(i, 1) * 0.2, 0.24, 0.05]} c={mix(mix(CORES[i % 7], PRATA, semTinta), '#ffb067', quente)} brilho={0.15} />;
			})}
		</group>
	);
};

const Gota: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	const frio = suave(rampa(s, T.liquido, T.liquido + 0.9));
	const c = mix('#ffa13d', '#e6ebf2', frio);
	const m = liso(c, 0.4 - frio * 0.3, 0.12, 0.2);
	const w = Math.sin(q * 0.2) * 0.07;
	return (
		<group>
			<mesh material={m} scale={[1.15 + w, 0.95 - w, 0.95]}>
				<sphereGeometry args={[1, 32, 24]} />
			</mesh>
			<mesh material={m} position={[0, 0.72 - w, 0]} scale={[0.42, 0.62, 0.42]}>
				<coneGeometry args={[1, 1.4, 24]} />
			</mesh>
			<Esf p={[-0.55, 0.42, 0.68]} raio={1} escala={[0.16, 0.24, 0.08]} c="#ffffff" brilho={1} op={0.8} />
			<Rosto p={[0, 0, 0.95]} e={1.1} humor={humor} q={q} />
			{[0, 1, 2, 3].map((i) => (
				<Esf key={i} p={[Math.cos(i * 1.8) * 1.5, -0.4 + Math.abs(Math.sin(q * 0.08 + i)) * 0.9, 0.3]} raio={0.13 + (i % 2) * 0.06} c={c} brilho={0.5} />
			))}
		</group>
	);
};

// Bloco de metal que vai virando chapa: esp = espessura.
const Lingote: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	const frio = suave(rampa(s, T.enorme - 0.3, T.esmaga));
	const esp = hermite([[T.esmaga, 1.6], [T.esmaga + 0.4, 0.8], [T.fininha - 0.1, 0.7], [T.fininha + 0.2, 0.12]], s);
	const comp = hermite([[T.esmaga, 3.4], [T.esmaga + 0.4, 4], [T.fininha + 0.2, 5.6]], s);
	const vira = suave(rampa(s, T.fininha - 0.05, T.fininha + 0.25));
	const cheio = 0.4 + 0.6 * suave(rampa(s, T.enorme - 0.7, T.enorme));
	return (
		<group position={[0, (esp - 1.6) / 2, 0]} scale={[cheio, cheio, cheio]}>
			<Caixa t={[comp, esp, 1.9]} c={mix('#ffb057', '#c9d1db', frio)} brilho={0.35 * (1 - frio) + 0.08} rug={0.3} metal={0.25} />
			<Caixa p={[0, esp / 2 + 0.01, -0.5]} t={[comp * 0.92, 0.02, 0.18]} c="#ffffff" op={0.5} brilho={0.4} />
			<group position={[0, vira * (esp / 2 + 0.62), 1.0 - vira * 0.3]} rotation={[-vira * 0.35, 0, 0]} scale={[1 + vira * 0.2, 1, 1]}>
				<Rosto e={1.15} humor={humor} q={q} />
			</group>
		</group>
	);
};

const Rolo: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	const r = 0.75 + 0.85 * suave(rampa(s, T.rolo, T.rolo + 0.9));
	const roda = q * 0.25 * (1 - rampa(s, T.maquina - 0.3, T.maquina));
	return (
		<group>
			<mesh rotation={[Math.PI / 2, 0, 0]} scale={[r, 1.7, r]} material={liso('#d5dce5', 0.1)}>
				<cylinderGeometry args={[1, 1, 1, 40]} />
			</mesh>
			{[0.55, 0.7, 0.85, 0.97].map((k) => (
				<Toro key={k} p={[0, 0, 0.85]} raio={Math.round(r * k * 40) / 40} tubo={0.025} c="#8f9bab" />
			))}
			<group rotation={[0, 0, -roda]}>
				{[0, 1, 2].map((i) => (
					<Caixa key={i} p={[Math.cos(i * 2.1) * r * 0.9, Math.sin(i * 2.1) * r * 0.9, 0.87]} r={[0, 0, i * 2.1]} t={[r * 0.18, 0.05, 0.03]} c="#ffffff" brilho={0.6} />
				))}
			</group>
			<Rosto p={[0, 0, 0.92]} e={1.15} humor={humor} q={q} />
		</group>
	);
};

const Disco: React.FC<{humor: Humor; q: number}> = ({humor, q}) => (
	<group>
		<mesh rotation={[Math.PI / 2, 0, 0]} material={liso('#dbe2ea', 0.12)}>
			<cylinderGeometry args={[1.05, 1.05, 0.14, 40]} />
		</mesh>
		<Toro p={[0, 0, 0.08]} raio={0.98} tubo={0.035} c="#9aa6b5" />
		<Rosto p={[0, 0, 0.14]} e={1.15} humor={humor} q={q} />
	</group>
);

const Brilhos: React.FC<{q: number}> = ({q}) => (
	<>
		{[0, 1, 2, 3, 4, 5].map((i) => {
			const v = Math.max(0, Math.sin(q * 0.16 + i * 1.9));
			const a = i * 1.05 + 0.4;
			return (
				<group key={i} position={[Math.cos(a) * 1.15, Math.sin(a) * 1.25, 0.6]} scale={v * 0.8} rotation={[0, 0, q * 0.02]}>
					<Caixa t={[0.5, 0.07, 0.04]} c="#fff6c8" brilho={1.4} />
					<Caixa t={[0.07, 0.5, 0.04]} c="#fff6c8" brilho={1.4} />
				</group>
			);
		})}
	</>
);

const Personagem: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	if (s < T.aperta + 1.15) {
		const giraVoo = suave(rampa(s, T.jogar + 0.2, T.jogar + 1.3)) * Math.PI * 2;
		const noLixo = suave(rampa(s, T.jogar + 1, T.jogar + 1.4)) * (1 - suave(rampa(s, T.recolhe, T.recolhe + 0.5)));
		const amassa = suave(rampa(s, T.aperta, T.aperta + 1.1));
		const pinga = s > T.vazia && s < T.vazia + 1.3;
		return (
			<group rotation={[0, 0, -giraVoo - noLixo * 0.3]} scale={[1 + amassa * 0.35, 1 - amassa * 0.5, 1]}>
				<LataViva humor={humor} q={q} cor={COR} aberta />
				{/* gelada: gotinhas; o frio vai embora */}
				{s < T.vazia + 1
					? Array.from({length: 14}).map((_, i) => {
							const a = -1.2 + rnd(i, 1) * 2.4;
							const y = -0.6 + rnd(i, 2) * 1.2;
							return Math.abs(a) < 0.75 && y > -0.42 ? null : <Esf key={i} p={[Math.sin(a) * 0.64, y, Math.cos(a) * 0.64]} raio={1} escala={[0.04, 0.06, 0.03]} c="#e8fbff" brilho={0.5} />;
						})
					: null}
				{pinga ? [0, 1, 2].map((i) => <Esf key={i} p={[0.5 + i * 0.12, 1 - ((q * 0.05 + i * 0.4) % 1.2), 0.5]} raio={0.09} c="#ffd98a" brilho={0.5} />) : null}
			</group>
		);
	}
	if (s < T.pedacos - 0.25) return <Fardo humor={humor} q={q} />;
	if (s < T.derrete + 0.25) return <Pedacos humor={humor} q={q} s={s} />;
	if (s < T.enorme - 0.55) return <Gota humor={humor} q={q} s={s} />;
	if (s < T.rolo + 0.1) return <Lingote humor={humor} q={q} s={s} />;
	if (s < T.corta) return <Rolo humor={humor} q={q} s={s} />;
	if (s < T.estica) return <Disco humor={humor} q={q} />;
	return (
		<group>
			<LataViva humor={humor} q={q} cor={COR} alt={0.45 + 0.55 * suave(rampa(s, T.estica, T.corpo + 0.1))} pintura={suave(rampa(s, T.pintado, T.pintado + 0.65))} brilhante={s > T.brilha} />
			{s > T.brilha ? <Brilhos q={q} /> : null}
		</group>
	);
};

// ---------------------------------------------------------------- gente
const Gente: React.FC<{p: V3; e?: number; ry?: number; roupa: string; pele?: string; cabelo?: string; bracoD?: number; bracoE?: number; passo?: number; bone?: string; colete?: boolean; vestido?: boolean; children?: React.ReactNode}> = ({p, e = 1.5, ry = 0, roupa, pele = '#b9794f', cabelo = '#2b1c14', bracoD = 0.25, bracoE = 0.25, passo = 0, bone, colete, vestido, children}) => (
	<group position={p} scale={e} rotation={[0, ry, 0]}>
		{[-1, 1].map((l) => (
			<group key={l} position={[l * 0.18, 0.9, 0]} rotation={[l * passo, 0, 0]}>
				<Caixa p={[0, -0.4, 0]} t={[0.26, 0.85, 0.28]} c={vestido ? pele : '#33456b'} />
				<Caixa p={[0, -0.84, 0.07]} t={[0.28, 0.14, 0.42]} c="#f4f4f4" />
			</group>
		))}
		{vestido ? <Cil p={[0, 0.95, 0]} raio={0.55} topo={0.36} alt={0.7} c={roupa} lados={10} /> : null}
		<Caixa p={[0, 1.35, 0]} t={[0.76, 0.95, 0.46]} c={roupa} />
		{colete ? (
			<>
				<Caixa p={[0, 1.35, 0]} t={[0.8, 0.9, 0.5]} c="#ff8a1f" brilho={0.12} />
				<Caixa p={[0, 1.2, 0]} t={[0.82, 0.12, 0.52]} c="#f5ff9a" brilho={0.6} />
				{[-0.24, 0.24].map((x) => (
					<Caixa key={x} p={[x, 1.5, 0]} t={[0.1, 0.6, 0.52]} c="#f5ff9a" brilho={0.6} />
				))}
			</>
		) : null}
		{([[-1, bracoE], [1, bracoD]] as const).map(([l, a]) => (
			<group key={l} position={[l * 0.48, 1.72, 0]} rotation={[-l * passo * 0.6, 0, l * a]}>
				<Caixa p={[0, -0.38, 0]} t={[0.2, 0.8, 0.22]} c={roupa} />
				<Esf p={[0, -0.88, 0]} raio={0.14} c={colete ? '#3f7fe0' : pele} />
			</group>
		))}
		<Cil p={[0, 1.88, 0]} raio={0.13} alt={0.2} c={pele} />
		<Esf p={[0, 2.22, 0]} raio={0.38} c={pele} />
		<Esf p={[0, 2.38, -0.08]} raio={0.4} escala={[1, 0.8, 1]} c={cabelo} />
		{bone ? (
			<>
				<Esf p={[0, 2.44, 0]} raio={0.42} escala={[1, 0.65, 1]} c={bone} />
				<Caixa p={[0, 2.42, 0.45]} r={[0.12, 0, 0]} t={[0.5, 0.06, 0.4]} c={bone} />
			</>
		) : null}
		{[-0.14, 0.14].map((x) => (
			<Esf key={x} p={[x, 2.22, 0.35]} raio={0.05} c="#1b2233" />
		))}
		<Toro p={[0, 2.12, 0.34]} r={[0.2, 0, Math.PI]} raio={0.1} tubo={0.022} arco={Math.PI} c="#5a2a1c" />
		{children}
	</group>
);

// ---------------------------------------------------------------- peças
const Esteira: React.FC<{x0: number; x1: number; y?: number; q: number; z?: number}> = ({x0, x1, y = 1.6, q, z = 0}) => {
	const larg = x1 - x0;
	const n = Math.round(larg / 0.9);
	const pes = Math.max(2, Math.floor(larg / 3));
	return (
		<group position={[0, 0, z]}>
			<Caixa p={[(x0 + x1) / 2, y - 0.2, 0]} t={[larg, 0.36, 2.3]} c="#3c4352" />
			{Array.from({length: n}).map((_, i) => (
				<Caixa key={i} p={[x0 + ((i * (larg / n) + q * 0.09) % larg), y - 0.01, 0]} t={[0.14, 0.04, 2.1]} c="#69748a" />
			))}
			{[-1.25, 1.25].map((k) => (
				<Caixa key={k} p={[(x0 + x1) / 2, y - 0.12, k]} t={[larg, 0.36, 0.2]} c="#ffcf3a" />
			))}
			{Array.from({length: Math.floor(larg / 1.2)}).map((_, i) => (
				<Cil key={i} p={[x0 + 0.6 + i * 1.2, y - 0.12, 1.36]} r={[Math.PI / 2, 0, 0]} raio={0.1} alt={0.06} c="#3c4352" lados={8} />
			))}
			{Array.from({length: pes}).map((_, i) => (
				<Caixa key={'p' + i} p={[x0 + 0.5 + (i * (larg - 1)) / (pes - 1), (y - 0.4) / 2, 0]} t={[0.3, y - 0.4, 1.8]} c="#7f899b" />
			))}
		</group>
	);
};

const Parede: React.FC<{x: number; larg: number; cor: string; faixa: string; alt?: number; janela?: string}> = ({x, larg, cor, faixa, alt = 11, janela = '#bfe6ff'}) => (
	<group>
		<Caixa p={[x, alt / 2, -5.6]} t={[larg, alt, 0.4]} c={cor} />
		<Caixa p={[x, 0.8, -5.35]} t={[larg, 1.6, 0.1]} c={faixa} />
		<Caixa p={[x, alt, -5.2]} t={[larg, 0.5, 1.4]} c={faixa} />
		{Array.from({length: Math.floor(larg / 4)}).map((_, i) => (
			<group key={i} position={[x - larg / 2 + 2 + i * 4, alt - 2.4, -5.35]}>
				<Caixa t={[2.3, 1.7, 0.1]} c="#ffffff" />
				<Caixa p={[0, 0, 0.05]} t={[2, 1.4, 0.1]} c={janela} brilho={0.35} />
				<Caixa p={[0, 0, 0.12]} t={[0.1, 1.4, 0.05]} c="#ffffff" />
			</group>
		))}
		{Array.from({length: Math.floor(larg / 4)}).map((_, i) => (
			<Caixa key={'v' + i} p={[x - larg / 2 + i * 4, alt / 2, -5.3]} t={[0.3, alt, 0.3]} c={faixa} />
		))}
	</group>
);

const Piso: React.FC<{x0: number; x1: number; a: string; b: string; lado?: number}> = ({x0, x1, a, b, lado = 1.6}) => {
	const nx = Math.round((x1 - x0) / lado);
	return (
		<group>
			<Caixa p={[(x0 + x1) / 2, 0.02, -0.5]} t={[x1 - x0, 0.06, 11]} c={a} />
			{Array.from({length: nx * 7}).map((_, k) => {
				const i = k % nx;
				const j = Math.floor(k / nx);
				return (i + j) % 2 ? null : <Caixa key={k} p={[x0 + (i + 0.5) * lado, 0.04, 4.8 - (j + 0.5) * 1.5]} t={[lado, 0.05, 1.5]} c={b} />;
			})}
		</group>
	);
};

// Coisas enterradas na face cortada da frente (canos, pedras, tampinhas): a metade de baixo nunca fica chapada.
const Enterrado: React.FC<{x0: number; x1: number; q: number; fabrica?: boolean}> = ({x0, x1, q, fabrica}) => {
	const pts: V3[] = [[x0, -2.1, 5.05], [(x0 + x1) / 2 - 1, -2.1, 5.05], [(x0 + x1) / 2, -2.9, 5.05], [x1, -2.9, 5.05]];
	return (
		<group>
			<Tubo pts={pts} raio={0.24} c={fabrica ? '#7f8ea3' : '#c9a27a'} />
			<Fluxo pts={pts.map(([x, y, z]) => [x, y, z + 0.27] as V3)} n={Math.round((x1 - x0) / 1.4)} q={q} vel={0.002} raio={0.08} c={fabrica ? '#ffb347' : '#6fc6ff'} />
			{Array.from({length: Math.round((x1 - x0) / 1.7)}).map((_, i) => {
				const p: V3 = [x0 + 0.8 + i * 1.7, -1.1 - rnd(i, x0 + 2) * 0.35, 5.05];
				return i % 3 === 0 ? <Lata key={i} p={p} r={[0.3, 0, 1.2 + i]} e={0.28} c={CORES[i % 6]} /> : i % 3 === 1 ? <Pedra key={i} p={p} raio={0.3} c="#d2b48c" /> : <Cil key={i} p={p} r={[Math.PI / 2, 0, 0]} raio={0.17} alt={0.12} c="#e9c14f" lados={12} />;
			})}
		</group>
	);
};

const Fogos: React.FC<{x: number; q: number; y?: number}> = ({x, q, y = 9.5}) => (
	<>
		{[[-3.4, 0.4, 0], [2.8, 1.6, 22], [-0.6, 3, 40], [4.8, -0.6, 55], [-5.6, 2.4, 68]].map(([dx, dy, f], k) => {
			const v = ((q + 34 + f) % 78) / 78;
			const r = 2.7 * (1 - Math.pow(1 - v, 3));
			return Array.from({length: 26}).map((_, i) => {
				const a = (i / 13) * Math.PI * 2;
				const m = i < 13 ? 1 : 0.55;
				return <Esf key={`${k}-${i}`} p={[x + dx + Math.cos(a) * r * m, y + dy + Math.sin(a) * r * m - v * v * 0.9, -13]} raio={0.15 * (1 - v) + 0.01} c={['#ffd34d', '#ff6b8b', '#6fd6ff', '#b58cff', '#8dff9a'][k]} brilho={1.5} />;
			});
		})}
	</>
);

const Festa: React.FC<{x: number; q: number; vazia?: boolean}> = ({x, q}) => {
	const d = (k: number) => Math.abs(Math.sin(q * 0.14 + k)) * 0.25;
	return (
		<group position={[x, 0, 0]}>
			<Fogos x={0} q={q} />
			{/* cidade à noite */}
			{Array.from({length: 13}).map((_, i) => {
				const h = 3 + rnd(i, 3) * 4;
				return (
					<group key={i} position={[-13 + i * 2.2, h / 2, -10]}>
						<Caixa t={[1.9, h, 1.5]} c={i % 2 ? '#2c3868' : '#36437a'} />
						{Array.from({length: Math.floor(h) * 2}).map((__, j) => (rnd(i * 9 + j, 4) > 0.35 ? <Caixa key={j} p={[j % 2 ? 0.42 : -0.42, -h / 2 + 0.7 + Math.floor(j / 2) * 0.95, 0.78]} t={[0.42, 0.45, 0.05]} c="#ffe08a" brilho={0.9} /> : null))}
					</group>
				);
			})}
			{/* parapeito e varal de luzes */}
			<Caixa p={[0, 1.9, -4.6]} t={[17, 0.22, 0.35]} c="#f2ead9" />
			{Array.from({length: 17}).map((_, i) => (
				<Caixa key={i} p={[-8 + i, 0.95, -4.6]} t={[0.16, 1.8, 0.16]} c="#f2ead9" />
			))}
			{[-7.5, 0, 7.5].map((px) => (
				<Cil key={px} p={[px, 3.6, -4.2]} raio={0.1} alt={7.2} c="#7a5a3a" lados={8} />
			))}
			{Array.from({length: 30}).map((_, i) => {
				const u = (i % 15) / 14;
				const px = (i < 15 ? -7.5 : 0) + u * 7.5;
				return <Esf key={i} p={[px, 7.1 - Math.sin(u * Math.PI) * 1.3, -4.1]} raio={0.15} c={['#ffdf7a', '#ff8f6b', '#7fe0ff'][i % 3]} brilho={(Math.floor(q / 10) + i) % 3 ? 1.3 : 0.5} />;
			})}
			{/* convidados de branco */}
			<Gente p={[-2.7, d(0), -2.6]} roupa="#ffffff" bracoE={2.6} bracoD={0.5} cabelo="#5a3418" pele="#e0a678" />
			<Gente p={[2.6, d(1.3), -2.7]} roupa="#ffe9a8" bracoD={2.7} vestido pele="#8a5636" />
			<Gente p={[-5.3, d(2), -3]} roupa="#d8ecff" bracoD={2.5} bracoE={2.5} pele="#8a5636" />
			<Gente p={[5.6, d(2.6), -3.1]} roupa="#ffffff" bracoE={2.4} cabelo="#6b2f1a" pele="#e8b48c" />
			<Gente p={[0.1, d(0.7), -3.6]} roupa="#f7c6d4" bracoD={2.8} bracoE={2.8} vestido cabelo="#1d1512" />
			{/* mesa */}
			<Caixa p={[0, 1.5, 0]} t={[7.4, 0.22, 3]} c="#ffffff" />
			<Caixa p={[0, 1.05, 1.52]} t={[7.4, 1, 0.06]} c="#f3efe6" />
			{Array.from({length: 10}).map((_, i) => (
				<Pedra key={i} p={[-3.3 + i * 0.74, 0.55, 1.54]} raio={0.24} c={i % 2 ? '#ffd34d' : '#f3efe6'} />
			))}
			{[-3.4, 3.4].map((px) => (
				<Caixa key={px} p={[px, 0.7, 0]} t={[0.2, 1.4, 2.4]} c="#8a5a30" />
			))}
			{/* garrafa, taças, panetone, uvas, velas */}
			<Cil p={[-2.1, 2.3, -0.5]} raio={0.33} alt={1.4} c="#2f7a4a" />
			<Cil p={[-2.1, 3.3, -0.5]} raio={0.3} topo={0.12} alt={0.6} c="#2f7a4a" />
			<Cil p={[-2.1, 3.75, -0.5]} raio={0.14} alt={0.4} c="#ffd34d" brilho={0.3} />
			{[[-1.35, 0.8], [1.5, 0.9], [3, -0.4]].map(([px, z], i) => (
				<group key={i} position={[px, 1.62, z]}>
					<Cil p={[0, 0.03, 0]} raio={0.2} alt={0.05} c="#e8f6ff" />
					<Cil p={[0, 0.3, 0]} raio={0.035} alt={0.55} c="#e8f6ff" lados={8} />
					<Cil p={[0, 0.8, 0]} raio={0.12} topo={0.2} alt={0.6} c="#ffe39a" brilho={0.35} op={0.85} />
				</group>
			))}
			<Cil p={[2.2, 2, -0.5]} raio={0.6} alt={0.75} c="#a8642f" />
			<Esf p={[2.2, 2.4, -0.5]} raio={0.68} escala={[1, 0.6, 1]} c="#c98242" />
			{[0, 1, 2, 3, 4].map((i) => (
				<Esf key={i} p={[2.2 + Math.cos(i * 1.3) * 0.35, 2.75, -0.5 + Math.sin(i * 1.3) * 0.35]} raio={0.08} c={i % 2 ? '#e5484d' : '#5fbf5a'} />
			))}
			<Cil p={[-2.8, 1.66, 0.8]} raio={0.6} alt={0.1} c="#d9e6f2" />
			{Array.from({length: 11}).map((_, i) => (
				<Esf key={i} p={[-2.8 + Math.cos(i * 2) * 0.3, 1.82 + (i % 3) * 0.14, 0.8 + Math.sin(i * 2) * 0.28]} raio={0.15} c="#7b3fa0" />
			))}
			{/* balões e chão da varanda */}
			{[-4.4, -4.9, 4.3].map((px, i) => (
				<group key={px} position={[px, 4.6 + i * 0.5 + Math.sin(q * 0.05 + i) * 0.15, 0.4 - i * 0.3]}>
					<Esf raio={0.6} escala={[1, 1.2, 1]} c={['#ffd34d', '#ffffff', '#ffd34d'][i]} brilho={0.2} />
					<Cil p={[0, -2, 0]} raio={0.015} alt={2.8} c="#ffffff" lados={5} />
				</group>
			))}
			<Piso x0={-9} x1={9} a="#8d6a8f" b="#a07fa3" />
			{Array.from({length: 34}).map((_, i) => (
				<Caixa key={i} p={[-7 + rnd(i, 1) * 14, 0.12, 2 + rnd(i, 2) * 2.7]} r={[0, i, 0]} t={[0.2, 0.03, 0.1]} c={CORES[i % 6]} brilho={0.4} />
			))}
			{/* confete caindo */}
			{Array.from({length: 26}).map((_, i) => (
				<Caixa key={'c' + i} p={[-5 + rnd(i, 7) * 10, 8 - ((q * 0.03 + rnd(i, 8) * 8) % 8), -1.5 - rnd(i, 9) * 2]} r={[q * 0.08 + i, q * 0.05, 0]} t={[0.15, 0.15, 0.02]} c={CORES[i % 6]} brilho={0.5} />
			))}
		</group>
	);
};

const Lixeira: React.FC<{p: V3}> = ({p}) => (
	<group position={p}>
		<Cil p={[0, 1.05, 0]} raio={1} topo={1.25} alt={2.1} c="#5b6b84" aberto lados={18} />
		<Cil p={[0, 1.75, 0]} raio={1.12} alt={0.1} c="#23262b" lados={18} />
		<Toro p={[0, 2.1, 0]} r={[Math.PI / 2, 0, 0]} raio={1.25} tubo={0.09} c="#8090aa" />
		{[-0.62, -0.2, 0.2, 0.62].map((x) => (
			<Caixa key={x} p={[x, 1.05, Math.sqrt(1.25 - x * x) + 0.02]} r={[0.12, x * 0.9, 0]} t={[0.09, 1.7, 0.05]} c="#45536a" />
		))}
		<Pedra p={[-0.6, 2, -0.45]} raio={0.6} c="#2f3644" />
		<Pedra p={[0.55, 1.95, -0.5]} raio={0.55} c="#3d4658" />
		<Cil p={[0.78, 2.2, 0.35]} r={[0, 0, -0.6]} raio={0.16} topo={0.22} alt={0.5} c="#ffffff" />
		<Cil p={[-0.8, 2.15, 0.35]} r={[0.3, 0, 0.5]} raio={0.16} topo={0.22} alt={0.5} c="#ff8f6b" />
		{/* sobras no chão */}
		<Pedra p={[1.9, 0.5, 0.5]} raio={0.65} c="#2f3644" />
		<Lata p={[-1.6, 0.35, 1.7]} r={[0, 0.6, 1.57]} e={0.5} c="#f4b63f" />
		<Cil p={[0.9, 0.2, 2.2]} r={[1.57, 0, 0.8]} raio={0.18} topo={0.25} alt={0.6} c="#ffffff" />
	</group>
);

const Carrinho: React.FC<{x: number; roda: number}> = ({x, roda}) => (
	<group position={[x, 0, 0]}>
		<Caixa p={[0, 1.15, 0]} t={[4, 0.2, 2.3]} c="#a8713a" />
		<Caixa p={[0, 1.7, 1.12]} t={[4, 0.24, 0.1]} c="#2f8f5b" />
		<Caixa p={[0, 2.2, 1.12]} t={[4, 0.24, 0.1]} c="#2f8f5b" />
		{[-1.95, -0.65, 0.65, 1.95].map((k) => (
			<Caixa key={k} p={[k, 1.85, 1.16]} t={[0.14, 1.4, 0.12]} c="#237047" />
		))}
		{[-1.95, 1.95].map((k) => (
			<Caixa key={k} p={[k, 1.8, 0]} t={[0.12, 1.3, 2.2]} c="#2f8f5b" />
		))}
		{/* carga organizada: papelão e latas */}
		{Array.from({length: 5}).map((_, i) => (
			<Caixa key={i} p={[-1.1, 1.35 + i * 0.22, 0]} t={[1.5, 0.16, 1.9]} c={i % 2 ? '#c99a63' : '#b5854f'} />
		))}
		{Array.from({length: 20}).map((_, i) => (
			<Lata key={i} p={[-0.05 + (i % 5) * 0.42, 1.6 + Math.floor(i / 10) * 0.6, 0.7 - (Math.floor(i / 5) % 2) * 0.8]} r={[rnd(i, 1), i, rnd(i, 2) * 1.6]} e={0.36} c={CORES[i % 6]} />
		))}
		<Caixa p={[0, 2.55, 0]} t={[3.7, 0.12, 1.9]} c="#c99a63" />
		<Lata p={[-1.35, 2.95, 0.2]} r={[0, 0, 0.1]} e={0.4} c="#f4b63f" />
		<Lata p={[1.4, 2.95, 0.3]} r={[0, 0, -0.1]} e={0.4} c="#e8604c" />
		{/* varais de puxar e rodas */}
		{[-0.7, 0.7].map((z) => (
			<Caixa key={z} p={[2.9, 1.35, z]} r={[0, 0, 0.12]} t={[2.2, 0.12, 0.12]} c="#7a4a26" />
		))}
		<group position={[-0.2, 0.85, 1.35]} rotation={[0, 0, -roda]}>
			<Toro raio={0.75} tubo={0.12} c="#23262b" />
			{[0, 1, 2, 3].map((i) => (
				<Caixa key={i} r={[0, 0, (i * Math.PI) / 4]} t={[1.4, 0.06, 0.06]} c="#d5dce5" />
			))}
			<Esf raio={0.14} c="#e5484d" />
		</group>
	</group>
);

const Caminhao: React.FC<{x: number; q: number; roda: boolean}> = ({x, q, roda}) => (
	<group position={[x, 0, 0]}>
		<Caixa p={[-1, 1.25, 0]} t={[8, 0.35, 3]} c="#2f6fd6" />
		<Caixa p={[-1, 1.62, 1.48]} t={[8, 0.4, 0.1]} c="#3f86e8" />
		{[-4.9, 2.9].map((k) => (
			<Caixa key={k} p={[k, 2.4, 0]} t={[0.18, 2, 2.9]} c="#2f6fd6" />
		))}
		{/* outros fardos */}
		{[-3.6, 1.9].map((k, i) => (
			<group key={k} position={[k, 2.35, -0.2]}>
				<Caixa t={[1.4, 1.8, 2]} c="#98a2b0" />
				{Array.from({length: 20}).map((_, j) => (
					<Caixa key={j} p={[-0.5 + (j % 4) * 0.33, -0.7 + Math.floor(j / 4) * 0.35, 1.02]} r={[0, 0, rnd(j, i + 3) * 2]} t={[0.32, 0.24, 0.12]} c={j % 3 ? CORES[Math.floor(rnd(j, i + 6) * 6)] : PRATA} />
				))}
			</group>
		))}
		<Caixa p={[4.2, 2.2, 0]} t={[2.1, 2.6, 2.8]} c="#f4b63f" />
		<Caixa p={[4.35, 2.75, 1.42]} t={[1.2, 0.95, 0.06]} c="#bfe6ff" brilho={0.25} />
		<Caixa p={[5.28, 2.75, 0]} t={[0.06, 1, 2.3]} c="#bfe6ff" brilho={0.25} />
		<Esf p={[5.3, 1.4, 1]} raio={0.2} c="#fff3b0" brilho={1} />
		{[-3.9, -2.2, 4.1].map((k) => (
			<group key={k} position={[k, 0.8, 1.45]} rotation={[0, 0, roda ? -q * 0.35 : 0]}>
				<Cil r={[Math.PI / 2, 0, 0]} raio={0.8} alt={0.4} c="#23262b" />
				<Cil p={[0, 0, 0.12]} r={[Math.PI / 2, 0, 0]} raio={0.4} alt={0.24} c="#d5dce5" />
				<Caixa p={[0, 0, 0.25]} t={[0.7, 0.12, 0.04]} c="#7f899b" />
				<Caixa p={[0, 0, 0.25]} t={[0.12, 0.7, 0.04]} c="#7f899b" />
			</group>
		))}
	</group>
);

const geoMeio = new THREE.CylinderGeometry(2.3, 2.3, 7, 28, 1, true, Math.PI * 0.62, Math.PI * 1.15);
const Chama: React.FC<{p: V3; e: number; q: number; k: number}> = ({p, e, q, k}) => {
	const v = 0.8 + Math.sin(q * 0.5 + k * 2) * 0.2;
	return (
		<group position={p} scale={[e, e * v, e]}>
			<Cil p={[0, 0.7, 0]} raio={0.42} topo={0.02} alt={1.5} c="#ff5a14" brilho={0.5} lados={8} />
			<Cil p={[0, 0.5, 0.12]} raio={0.26} topo={0.02} alt={1} c="#ffc531" brilho={0.7} lados={8} />
		</group>
	);
};

const Laminador: React.FC<{x: number; q: number; vao: number}> = ({x, q, vao}) => (
	<group position={[x, 0, 0]}>
		{[-1, 1].map((l) => (
			<Caixa key={l} p={[l * 1.15, 3.4, -1.9]} t={[0.5, 6.8, 1]} c="#2f5fb8" />
		))}
		<Caixa p={[0, 6.6, -1.4]} t={[3, 0.8, 2.4]} c="#2f5fb8" />
		<Cil p={[0, 5.7, -0.6]} raio={0.28} alt={1.4} c="#d5dce5" />
		{[1.6 + vao + 0.95, 1.5 - 0.95].map((y, i) => (
			<group key={i} position={[0, y, -0.75]} rotation={[0, 0, (i ? 1 : -1) * -q * 0.12]}>
				<Cil r={[Math.PI / 2, 0, 0]} raio={0.95} alt={3} c="#aeb9c8" lados={28} metal={0.2} rug={0.35} />
				<Cil p={[0, 0, 1.52]} r={[Math.PI / 2, 0, 0]} raio={0.5} alt={0.1} c="#e5484d" />
				<Caixa p={[0, 0, 1.6]} t={[0.8, 0.14, 0.06]} c="#ffffff" />
			</group>
		))}
	</group>
);

const Portico: React.FC<{x: number; cor: string; desce: number; children?: React.ReactNode}> = ({x, cor, desce, children}) => (
	<group position={[x, 0, -0.3]}>
		{[-1.5, 1.5].map((k) => (
			<Caixa key={k} p={[k, 3.2, -1.4]} t={[0.45, 6.4, 0.9]} c={cor} />
		))}
		<Caixa p={[0, 6.3, -0.8]} t={[3.6, 1.1, 2.3]} c={cor} />
		<Caixa p={[0, 6.3, 0.38]} t={[2.4, 0.5, 0.06]} c="#1f2a3d" />
		{[-0.7, 0, 0.7].map((k, i) => (
			<Esf key={k} p={[k, 6.3, 0.44]} raio={0.13} c={['#3dff8a', '#ffd34d', '#ff5a5a'][i]} brilho={1} />
		))}
		<Cil p={[0, 5.4 - desce * 0.5, -0.1]} raio={0.24} alt={1.4 + desce} c="#d5dce5" />
		{children}
	</group>
);

// ---------------------------------------------------------------- trajeto (o carrinho e o caminhão andam junto com você)
const CARRO = 11.5;
const trajeto: [number, V3][] = [
	[0, [0, 2.75, 0.4]],
	[T.jogar, [0, 2.75, 0.4]],
	[T.jogar + 0.6, [3, 4.9, 0.8]],
	[T.jogar + 1.25, [6.4, 2.75, 0.9]],
	[T.jogar + 1.5, [6.4, 2.9, 0.9]],
	[T.recolhe, [6.4, 2.9, 0.9]],
	[T.recolhe + 0.5, [8.4, 6.3, 1]],
	[T.catador + 0.1, [CARRO, 3.75, 0.5]],
	[T.catador + 0.8, [CARRO, 3.75, 0.5]],
	[T.coop - 0.2, [23.5, 3.75, 0.5]],
	[T.coop + 0.2, [24.2, 4.6, 0.4]],
	[T.coop + 0.75, [29, 2.7, 0.3]],
	[T.ima + 0.4, [32.5, 2.7, 0.3]],
	[T.gruda, [36.8, 2.7, 0.3]],
	[T.gruda + 0.6, [37.2, 3.0, 0.3]],
	[T.direto - 0.4, [37.6, 2.7, 0.3]],
	[T.prensa, [44.2, 2.7, 0.3]],
	[T.prensa + 0.5, [47.4, 5.2, 2.4]],
	[T.aperta - 0.2, [50, 2.0, 0.7]],
	[T.aperta, [50, 2.0, 0.7]],
	[T.aperta + 1.1, [50, 1.95, 0.4]],
	[T.bloco + 0.6, [50, 2.2, 0.4]],
	[T.caminhao - 0.1, [50, 2.2, 0.4]],
	[T.caminhao + 0.35, [54.5, 5.2, 0.3]],
	[T.caminhao + 0.85, [58, 2.95, 0]],
	[T.anda + 0.1, [58.4, 2.95, 0]],
	[T.picada - 0.75, [86, 2.95, 0]],
	[T.picada - 0.4, [88, 3.4, 0]],
	[T.picada, [95, 7.4, 0.8]],
	[T.pedacos - 0.25, [95, 4.4, 1]],
	[T.pedacos + 0.25, [96.6, 2.9, 0.8]],
	[T.tinta - 0.2, [101, 2.9, 0.6]],
	[T.forno - 0.4, [108.4, 2.9, 0.6]],
	[T.forno + 0.4, [113.4, 6.2, 0.6]],
	[T.forno + 1, [116, 5.4, 0.6]],
	[T.derrete - 0.3, [116, 4.9, 0.6]],
	[T.derrete + 0.5, [116, 3.0, 0.9]],
	[T.esfria - 0.1, [116.6, 3.0, 0.9]],
	[T.esfria + 0.5, [121, 2.9, 0.7]],
	[T.enorme - 0.3, [125, 2.4, 0]],
	[T.esmaga - 0.2, [125.4, 2.4, 0]],
	[T.esmaga + 0.35, [131, 2.4, 0]],
	[T.fininha, [135, 2.4, 0]],
	[T.fininha + 0.4, [137.6, 2.4, 0]],
	[T.rolo - 0.05, [139.4, 2.4, 0]],
	[T.rolo + 0.1, [142, 3.1, 0]],
	[T.rolo + 0.5, [143, 3.3, 0]],
	[T.maquina - 0.1, [143, 3.3, 0]],
	[T.corta - 0.15, [150, 2.75, 0.5]],
	[T.corta + 0.3, [150.2, 2.75, 0.5]],
	[T.estica + 0.1, [154, 2.75, 0.5]],
	[T.corpo + 0.4, [154.4, 2.75, 0.5]],
	[T.pintado, [158.6, 2.75, 0.5]],
	[T.brilha - 0.1, [159.2, 2.75, 0.5]],
	[T.brilha + 0.6, [163, 2.75, 0.6]],
	[T.volta, [164, 2.75, 0.6]],
	[T.volta + 0.7, [171, 6.4, 1.6]],
	[T.volta + 1.3, [176, 4.35, 0.2]],
	[T.energia - 0.3, [176, 4.35, 0.2]],
	[T.energia + 0.3, [181, 5.4, 1.8]],
	[T.energia + 0.9, [185.3, 1.85, 0.8]],
	[T.brasil - 0.3, [185.3, 1.85, 0.8]],
	[T.brasil + 0.3, [193, 4, 2]],
	[T.brasil + 0.9, [200, 2.75, 2.2]],
	[T.talvez - 0.3, [200, 2.75, 2.2]],
	[T.talvez + 0.35, [207, 6, 2.4]],
	[T.talvez + 0.9, [214, 4, 2.4]],
	[T.separa - 0.2, [214, 4, 2.4]],
	[T.separa + 0.3, [217.6, 5.2, 2]],
	[T.separa + 0.8, [221.1, 3.62, 1.2]],
	[T.fim, [221.1, 3.62, 1.2]],
];
const xVoce = (s: number) => hermite(trajeto.map(([a, v]) => [a, v[0]]), s);

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	const vx = xVoce(s);
	const perto = (a: number, b: number) => vx > a - 17 && vx < b + 17;
	// carrinho e catador
	const andando = s > T.catador + 0.8 && s < T.coop - 0.2;
	const cx = Math.max(CARRO, Math.min(23.5, s < T.catador + 0.8 ? CARRO : vx));
	const chega = suave(rampa(s, T.recolhe - 1.5, T.recolhe - 0.2));
	const vai = suave(rampa(s, T.recolhe + 0.45, T.catador + 0.7));
	const catX = s < T.recolhe + 0.45 ? 15.2 - 6.6 * chega : s < T.catador + 0.8 ? 8.6 + 6.6 * vai : cx + 3.7;
	const catZ = s < T.catador + 0.8 ? -1.9 * Math.sin(Math.PI * (vai > 0 ? vai : chega)) : 0;
	const passeia = andando || (chega > 0 && chega < 1) || (vai > 0 && vai < 1);
	const camX = s < T.anda ? 59 : Math.max(59, Math.min(87, vx + 0.6));
	const pistao = suave(rampa(s, T.aperta - 0.1, T.aperta + 1.1)) * (1 - suave(rampa(s, T.bloco, T.bloco + 0.6)));
	const pilha = 1 - 0.55 * suave(rampa(s, T.aperta - 0.1, T.aperta + 1.1));
	const prata = suave(rampa(s, T.liquido, T.liquido + 1));
	const corMetal = mix('#ff9a2e', '#f3dcc0', prata * 0.75);
	const luzPos: V3 = vx < 60 ? [vx, 7, 5] : vx < 150 ? [116, 5, 3] : [vx, 7, 5];
	const luzForca = vx < 10 || vx > 206 ? 60 : vx > 100 && vx < 130 ? 70 : 0;
	const poeNoite = 1 - suave(rampa(s, T.catador - 1, T.coop - 1));
	return (
		<group>
			<pointLight position={luzPos} intensity={luzForca} color="#ffb56b" distance={24} decay={2} />
			{/* base da maquete, em trechos */}
			{Array.from({length: 13}).map((_, i) => {
				const x = -10 + i * 20;
				const fab = x > 85 && x < 165;
				return perto(x - 10, x + 10) ? (
					<group key={i}>
						<Bloco x={x} larg={20} topo={-0.02} frente={5} prof={fab || i < 1 ? 12 : 16} cor={x < 5 || x > 205 ? '#6f8f6a' : '#8fce63'} />
						<Enterrado x0={x - 10} x1={x + 10} q={q} fabrica={fab} />
					</group>
				) : null;
			})}

			{/* 0: festa e lixeira */}
			{perto(-8, 10) ? (
				<>
					<Festa x={0} q={q} />
					<Lixeira p={[6.4, 0, 0.9]} />
				</>
			) : null}

			{/* rua do catador */}
			{perto(9, 26) ? (
				<group>
					<Caixa p={[17.5, 0.05, 0.2]} t={[17, 0.08, 5.4]} c="#6b7280" />
					<Caixa p={[17.5, 0.12, 3.9]} t={[17, 0.2, 2]} c="#c9c2b4" />
					<Caixa p={[17.5, 0.12, -3.4]} t={[17, 0.2, 1.8]} c="#c9c2b4" />
					{Array.from({length: 7}).map((_, i) => (
						<Caixa key={i} p={[10 + i * 2.5, 0.1, 0.4]} t={[1.2, 0.03, 0.16]} c="#ffffff" />
					))}
					{Array.from({length: 11}).map((_, i) => (
						<Caixa key={'g' + i} p={[9.5 + i * 1.55, 0.23, 3.9]} t={[0.06, 0.02, 2]} c="#a79f8f" />
					))}
					{[11, 15.2, 19.4, 23.6].map((x, i) => (
						<Casa key={x} p={[x, 0, -6]} larg={3.7} alt={3 + (i % 2) * 0.8} parede={['#f6c7b5', '#bfe0f0', '#f7e3a1', '#d5efc4'][i]} telhado={['#c8553a', '#8a3b2a', '#3f7fe0', '#c8553a'][i]} luz={poeNoite > 0.3} />
					))}
					{[10, 17.3, 24.6].map((x) => (
						<group key={x} position={[x, 0, -3]}>
							<Cil p={[0, 2.8, 0]} raio={0.09} alt={5.6} c="#3c4352" lados={8} />
							<Caixa p={[0.5, 5.6, 0.2]} t={[1.2, 0.12, 0.2]} c="#3c4352" />
							<Esf p={[1, 5.45, 0.2]} raio={0.2} c="#fff0b0" brilho={0.4 + poeNoite} />
						</group>
					))}
					{[13.2, 21.4].map((x) => (
						<Arvore key={x} p={[x, 0.1, -3.4]} e={0.9} />
					))}
					{[12, 16, 20.5].map((x, i) => (
						<group key={x} position={[x, 0.2, 4.3]}>
							<Caixa p={[0, 0.22, 0]} t={[1.6, 0.44, 0.6]} c="#b0674a" />
							{[-0.5, 0, 0.5].map((k) => (
								<group key={k}>
									<Pedra p={[k, 0.6, 0]} raio={0.3} c="#4f9f4a" />
									<Esf p={[k + 0.05, 0.86, 0.12]} raio={0.1} c={['#ff8fb0', '#ffd34d', '#ffffff'][i]} brilho={0.3} />
								</group>
							))}
						</group>
					))}
				</group>
			) : null}
			{s > T.recolhe - 4 && perto(8, 27) ? (
				<>
					<Carrinho x={cx} roda={(cx - CARRO) * 1.15} />
					<Gente
						p={[catX, passeia ? Math.abs(Math.sin(q * 0.3)) * 0.1 : 0, catZ]}
						e={1.75}
						ry={chega < 1 ? -0.7 : s < T.recolhe + 0.45 ? -0.2 : 0.75}
						roupa="#2f6fb0"
						colete
						bone="#2f8f5b"
						passo={passeia ? Math.sin(q * 0.3) * 0.55 : 0}
						bracoE={s > T.recolhe - 0.3 && s < T.recolhe + 0.7 ? 1.9 : 0.35}
						bracoD={s > T.coop - 0.3 ? 2.4 : 0.35}
					/>
				</>
			) : null}

			{/* cooperativa */}
			{perto(26, 54) ? (
				<group>
					<Parede x={40} larg={28} cor="#f2dfb8" faixa="#2f8f5b" />
					<Piso x0={26} x1={54} a="#c9ccd2" b="#b7bcc6" />
					<Esteira x0={27.5} x1={46} q={q} />
					{/* outras latas andando atrás de você */}
					{Array.from({length: 9}).map((_, i) => {
						const x = 27.8 + ((i * 2.05 + q * 0.09) % 18);
						return <Lata key={i} p={[x, 1.95, -0.75]} r={[0, 0, i % 2 ? 1.57 : 0.1]} e={0.4} c={CORES[i % 6]} />;
					})}
					{/* o ímã */}
					<group position={[37, 0, 0]}>
						{[-2.7, 2.7].map((k) => (
							<Caixa key={k} p={[k, 4.2, -2]} t={[0.4, 8.4, 0.5]} c="#3a5a9a" />
						))}
						<Caixa p={[0, 8.3, -1.4]} t={[6, 0.5, 1.4]} c="#3a5a9a" />
						<Cil p={[0, 7.8, -0.6]} raio={0.12} alt={1} c="#3c4352" />
						<group position={[0, 6.2, -0.5]}>
							<Toro raio={1.05} tubo={0.36} arco={Math.PI} c="#e5484d" />
							{[-1.05, 1.05].map((k) => (
								<group key={k}>
									<Cil p={[k, -0.3, 0]} raio={0.36} alt={0.6} c="#e5484d" />
									<Cil p={[k, -0.75, 0]} raio={0.37} alt={0.35} c="#eef2f7" />
								</group>
							))}
						</group>
						{s > T.ima - 0.2 && s < T.prensa
							? [0, 1, 2].map((i) => {
									const v = (q * 0.025 + i / 3) % 1;
									return <Toro key={i} p={[0, 5 - v * 1.6, -0.5]} r={[Math.PI / 2, 0, 0]} raio={Math.round((0.7 + v * 0.6) * 20) / 20} tubo={0.035} c="#7fd4ff" brilho={1} op={0.6} />;
								})
							: null}
						{/* latas de ferro voando para o ímã */}
						{Array.from({length: 8}).map((_, i) => {
							const sai = T.ima + 0.15 + i * 0.2;
							const v = suave(rampa(s, sai, sai + 0.45));
							const lado = i % 2 ? 1 : -1;
							const de: V3 = [-1.8 + i * 0.5, 2.0, 0.5 - (i % 3) * 0.5];
							const ate: V3 = [lado * 1.05 + (rnd(i, 1) - 0.5) * 0.9, 5 - Math.floor(i / 4) * 0.45, -0.3 + (rnd(i, 2) - 0.3) * 0.6];
							return (
								<group key={i} position={[de[0] + (ate[0] - de[0]) * v, de[1] + (ate[1] - de[1]) * v, de[2] + (ate[2] - de[2]) * v]} rotation={[v * 3 + i, 0, v * 4 * lado]}>
									<Cil raio={0.3} alt={0.62} c="#8b5e46" lados={12} />
									{[-0.15, 0.05, 0.22].map((k) => (
										<Cil key={k} p={[0, k, 0]} raio={0.33} alt={0.05} c="#6d4733" lados={12} />
									))}
								</group>
							);
						})}
					</group>
					<Gente p={[31.2, 0, -2.6]} roupa="#2f8f5b" bone="#ffcf3a" bracoD={1.2 + Math.sin(q * 0.2) * 0.3} bracoE={0.8} pele="#8a5636" />
					<Gente p={[42.6, 0, -2.6]} roupa="#2f8f5b" bracoE={1.2 + Math.sin(q * 0.2 + 1) * 0.3} bracoD={0.7} pele="#e0a678" cabelo="#5a3418" />
					{/* sacos e caixotes na frente */}
					{[28.5, 33.6, 39.6, 44].map((x, i) => (
						<group key={x} position={[x, 0, 3.4]}>
							<Caixa p={[0, 0.45, 0]} t={[2, 0.9, 1.4]} c={['#3f7fe0', '#e5484d', '#3dbb6a', '#ffcf3a'][i]} />
							<Caixa p={[0, 0.88, 0]} t={[1.8, 0.06, 1.2]} c="#2b3340" />
							{Array.from({length: 7}).map((_, j) => (
								<Lata key={j} p={[-0.65 + (j % 4) * 0.42, 1.05, -0.3 + Math.floor(j / 4) * 0.6]} r={[rnd(j, i), 0, rnd(j, i + 1) * 3]} e={0.27} c={i % 2 ? PRATA : CORES[j % 6]} />
							))}
						</group>
					))}
					{/* prensa */}
					<group position={[50, 0, 0]}>
						<Caixa p={[0, 0.4, 0]} t={[5.4, 0.8, 3.4]} c="#d8443c" />
						{Array.from({length: 7}).map((_, i) => (
							<Caixa key={i} p={[-2.3 + i * 0.77, 0.4, 1.72]} r={[0, 0, 0.5]} t={[0.3, 0.7, 0.04]} c="#ffcf3a" />
						))}
						{[-2.4, 2.4].map((k) => (
							<Caixa key={k} p={[k, 3.9, -0.3]} t={[0.5, 6.4, 2.6]} c="#d8443c" />
						))}
						<Caixa p={[0, 3.4, -1.6]} t={[4.6, 5.4, 0.2]} c="#8f2f2a" />
						<Caixa p={[0, 7.3, -0.3]} t={[5.6, 0.9, 2.8]} c="#d8443c" />
						<Cil p={[0, 6.6 - pistao * 1.5, -0.2]} raio={0.4} alt={1.4 + pistao * 3} c="#d5dce5" />
						<Caixa p={[0, 5.7 - pistao * 3, -0.1]} t={[4.1, 0.6, 2.6]} c="#5b6678" />
						{s < T.aperta + 1.15
							? Array.from({length: 34}).map((_, i) => (
									<Lata key={i} p={[-1.75 + (i % 7) * 0.58, 1.1 + Math.floor(i / 7) * 0.62 * pilha, -0.7 + (rnd(i, 3) - 0.5) * 0.7]} r={[rnd(i, 4), i, rnd(i, 5) * 3]} e={0.42} esc={[1, 0.5 + 0.5 * pilha, 1]} c={CORES[i % 6]} />
								))
							: null}
					</group>
				</group>
			) : null}

			{/* estrada */}
			{perto(54, 90) ? (
				<group>
					<Caixa p={[72, 0.05, 0.4]} t={[36, 0.08, 6]} c="#565c68" />
					{Array.from({length: 13}).map((_, i) => (
						<Caixa key={i} p={[55.5 + i * 2.8, 0.11, 2.5]} t={[1.3, 0.02, 0.2]} c="#ffffff" />
					))}
					{[60, 68, 77, 86].map((x, i) => (
						<Pedra key={x} p={[x, -1, -12]} raio={6 + (i % 2) * 2} c={i % 2 ? '#6fb85a' : '#5fa850'} />
					))}
					{Array.from({length: 13}).map((_, i) => (
						<Arvore key={i} p={[55.5 + i * 2.7, 0, -4.6 - rnd(i, 2) * 2]} e={1 + rnd(i, 4) * 0.7} />
					))}
					{Array.from({length: 14}).map((_, i) => (
						<group key={i} position={[55 + i * 2.5, 0, 4.4]}>
							<Pedra p={[0, 0.2, 0]} raio={0.42} c={i % 2 ? '#4f9f4a' : '#65b356'} />
							<Esf p={[0.2, 0.58, 0.2]} raio={0.1} c={CORES[i % 6]} brilho={0.3} />
						</group>
					))}
					<Caminhao x={camX} q={q} roda={s > T.anda && s < T.picada} />
				</group>
			) : null}

			{/* fábrica em corte */}
			{perto(90, 167)
				? [96.5, 109.5, 122.5, 135.5, 148.5, 161.5].map((x) =>
						perto(x - 6.5, x + 6.5) ? (
							<group key={x}>
								<Parede x={x} larg={13} cor="#c3d0e2" faixa="#40608f" />
								<Piso x0={x - 6.5} x1={x + 6.5} a="#8f9aad" b="#9fabbf" lado={1.625} />
								<Tubo pts={[[x - 6.5, 6.6, -4.9], [x, 6.6, -4.9], [x + 6.5, 6.6, -4.9]]} raio={0.22} c="#e58a3c" />
								<Tubo pts={[[x - 6.5, 5.9, -4.9], [x, 5.9, -4.9], [x + 6.5, 5.9, -4.9]]} raio={0.14} c="#5fb4d8" />
								{/* faixa de segurança e guarda-corpo na frente */}
								{Array.from({length: 13}).map((_, i) => (
									<Caixa key={i} p={[x - 6 + i, 0.09, 3.1]} t={[0.5, 0.03, 0.28]} c="#ffcf3a" />
								))}
								{[-5, -1.7, 1.7, 5].map((k, i) => (
									<group key={k} position={[x + k, 0, 4.2]}>
										<Cil p={[0, 0.4, 0]} raio={0.1} alt={0.8} c="#ffcf3a" lados={8} />
										<Caixa p={[1.6, 0.7, 0]} t={[3.3, 0.1, 0.1]} c="#ffcf3a" />
										{i % 2 ? <Cil p={[1.4, 0.45, -0.5]} raio={0.38} alt={0.9} c={i === 1 ? '#3f7fe0' : '#e5484d'} /> : null}
									</group>
								))}
							</group>
						) : null,
					)
				: null}
			{perto(92, 112) ? (
				<group>
					{/* picador: funil aberto na frente e rolos dentados */}
					<group position={[95, 0, 0]}>
						{[-1, 1].map((l) => (
							<group key={l}>
								<Caixa p={[l * 2.1, 5.6, -0.3]} r={[0, 0, -l * 0.5]} t={[0.25, 3, 2.6]} c="#e58a3c" />
								<Caixa p={[l * 2.3, 2.2, -0.6]} t={[0.5, 4.4, 2.2]} c="#c96f27" />
								<group position={[l * 0.95, 3.3, -0.7]} rotation={[0, 0, -l * q * 0.2]}>
									<Cil r={[Math.PI / 2, 0, 0]} raio={0.7} alt={1.8} c="#5b6678" />
									{Array.from({length: 8}).map((_, i) => (
										<Caixa key={i} p={[Math.cos(i * 0.785) * 0.8, Math.sin(i * 0.785) * 0.8, 0.5]} r={[0, 0, i * 0.785]} t={[0.4, 0.24, 0.7]} c="#d5dce5" />
									))}
								</group>
							</group>
						))}
						<Caixa p={[0, 4, -1.8]} t={[5, 6, 0.2]} c="#a3571b" />
					</group>
					{s > T.picada + 0.2 && s < T.tinta + 0.3
						? Array.from({length: 26}).map((_, i) => {
								const v = (rnd(i, 1) + q * 0.03) % 1;
								return <Caixa key={i} p={[94.2 + rnd(i, 2) * 1.6 + v * 1.2, 3.4 - v * 1.7, 0.1 + rnd(i, 3) * 0.9]} r={[q * 0.2 + i, i, 0]} t={[0.24, 0.18, 0.04]} c={CORES[i % 7]} brilho={0.2} />;
							})
						: null}
					<Esteira x0={94} x1={112} q={q} />
					{/* tambor de ar quente que tira a tinta (meio cilindro aberto) */}
					<mesh geometry={geoMeio} material={liso('#d9924a', 0.12, 0.6, 0.05)} position={[105, 3.3, -0.2]} rotation={[0, 0, Math.PI / 2]} />
					{[101.6, 105, 108.4].map((x) => (
						<Toro key={x} p={[x, 3.3, -0.35]} r={[0, -Math.PI / 2, Math.PI / 2]} raio={2.4} tubo={0.16} arco={Math.PI} c="#40608f" />
					))}
					{Array.from({length: 7}).map((_, i) => (
						<Chama key={i} p={[102 + i, 1.7, -1.3]} e={0.75} q={q} k={i} />
					))}
					{s > T.tinta - 0.3 && s < T.forno + 0.6
						? Array.from({length: 30}).map((_, i) => {
								const v = (rnd(i, 1) + q * 0.02) % 1;
								return <Esf key={i} p={[101.8 + rnd(i, 2) * 6.6, 3 + v * 4.4, -0.9 + rnd(i, 3) * 1.1]} raio={(0.1 + rnd(i, 4) * 0.16) * (1 - v * 0.6)} c={CORES[i % 7]} brilho={0.35} op={0.8} />;
							})
						: null}
				</group>
			) : null}
			{perto(110, 128) ? (
				<group>
					{/* forno em corte */}
					<group position={[116, 0, 0]}>
						<Caixa p={[0, 0.5, -0.4]} t={[8, 1, 4.6]} c="#7a3b2c" />
						<Caixa p={[0, 3.6, -2.6]} t={[8, 6.4, 0.5]} c="#8f4632" />
						{[-3.7, 3.7].map((k) => (
							<Caixa key={k} p={[k, k < 0 ? 2.3 : 2, -0.4]} t={[0.7, k < 0 ? 3 : 2.1, 4.6]} c="#a4533b" />
						))}
						{Array.from({length: 40}).map((_, i) => (
							<Caixa key={i} p={[-3.5 + (i % 8) + (Math.floor(i / 8) % 2) * 0.4, 3.6 + Math.floor(i / 8) * 0.62, -2.33]} t={[0.86, 0.48, 0.06]} c={i % 3 ? '#a4533b' : '#b9644a'} />
						))}
						<Caixa p={[0, 7, -1.9]} t={[8.4, 0.7, 2]} c="#5b6678" />
						<Cil p={[-2.6, 9.4, -2]} raio={0.7} alt={4.6} c="#8b93a3" />
						{/* metal líquido */}
						<Caixa p={[0, 1.7, -0.1]} t={[6.7, 1.5, 4.2]} c={corMetal} brilho={0.4} />
						<Caixa p={[0, 2.46, -0.1]} t={[6.7, 0.04, 4.2]} c={mix('#ffd070', '#eef1f5', prata)} brilho={0.35} />
						{Array.from({length: 9}).map((_, i) => {
							const v = (rnd(i, 1) + q * 0.018) % 1;
							return <Esf key={i} p={[-3 + rnd(i, 2) * 6, 1.1 + v * 1.4, 2.02]} raio={0.09 + rnd(i, 3) * 0.12} c="#fff0b8" brilho={1} />;
						})}
						{[0, 1, 2].map((i) => {
							const v = (q * 0.012 + i / 3) % 1;
							return <Toro key={i} p={[0, 2.5, 0.4]} r={[Math.PI / 2, 0, 0]} raio={Math.round((1 + v * 1.6) * 20) / 20} tubo={0.04} c="#ffffff" brilho={0.8} op={0.5} />;
						})}
						{[-2.8, -1.7, 1.7, 2.8].map((k, i) => (
							<Chama key={k} p={[k, 2.5, -1.7]} e={1.25} q={q} k={i} />
						))}
						{/* fagulhas */}
						{Array.from({length: 22}).map((_, i) => {
							const v = (rnd(i, 5) + q * 0.02) % 1;
							return <Esf key={i} p={[-3 + rnd(i, 6) * 6, 2.6 + v * 3.8, -0.8 + rnd(i, 7) * 1.4]} raio={0.06 * (1 - v) + 0.02} c="#ffc04d" brilho={1.5} />;
						})}
					</group>
					{/* canaleta até o molde */}
					<Caixa p={[121.4, 2.0, 0.4]} r={[0, 0, -0.08]} t={[3.4, 0.3, 1.4]} c="#5b6678" />
					{s > T.esfria - 0.2 && s < T.esmaga ? <Caixa p={[121.4, 2.2, 0.4]} r={[0, 0, -0.08]} t={[3.5, 0.14, 1]} c={corMetal} brilho={0.8} /> : null}
					<Caixa p={[121.4, 0.9, 0.4]} t={[0.4, 1.8, 0.9]} c="#40608f" />
				</group>
			) : null}
			{perto(122, 146) ? (
				<group>
					{/* mesa de roletes: do molde à bobinadeira */}
					<Caixa p={[132, 1.05, 0]} t={[17.4, 0.5, 2.6]} c="#40608f" />
					{Array.from({length: 24}).map((_, i) => (
						<Cil key={i} p={[123.7 + i * 0.72, 1.42, 0]} r={[Math.PI / 2, 0, 0]} raio={0.17} alt={2.5} c="#d5dce5" lados={10} />
					))}
					{[124.5, 129, 137, 140].map((x) => (
						<Caixa key={x} p={[x, 0.45, 0]} t={[0.5, 0.9, 2.2]} c="#2b3f63" />
					))}
					{/* molde com água */}
					{[122.95, 127.4].map((x) => (
						<Caixa key={x} p={[x, 2.1, -0.4]} t={[0.35, x > 125 && s > T.esmaga - 0.4 ? 0.3 : 1.6, 2.2]} c="#3f7fe0" />
					))}
					<Caixa p={[125.2, 2.4, -1.45]} t={[4.8, 2.2, 0.3]} c="#3f7fe0" />
					<Tubo pts={[[123, 5.4, -1], [125.2, 5.6, -1], [127.4, 5.4, -1]]} raio={0.14} c="#5fb4d8" />
					{s > T.esfria && s < T.esmaga + 0.2
						? Array.from({length: 24}).map((_, i) => {
								const v = (rnd(i, 1) + q * 0.03) % 1;
								return <Esf key={i} p={[123.4 + rnd(i, 2) * 3.8, 5.3 - v * 2.1, -0.8 + rnd(i, 3) * 0.5]} raio={0.08} c="#8fdcff" brilho={0.7} />;
							})
						: null}
					<Laminador x={131} q={q} vao={0.8} />
					<Laminador x={135} q={q} vao={0.12} />
					{/* chapa correndo para o rolo */}
					{s > T.rolo - 0.1 && s < T.maquina + 0.2 ? <Caixa p={[139, 1.64, 0]} t={[8.2, 0.1, 1.7]} c="#dbe2ea" brilho={0.15} /> : null}
					{/* bobinadeira e rolos prontos */}
					<Caixa p={[143, 1.8, -1.6]} t={[1, 3.6, 0.8]} c="#2f5fb8" />
					<Caixa p={[143, 0.4, 0]} t={[3.4, 0.8, 2.6]} c="#2b3f63" />
					{[[139.6, 1.3], [146.8, 1.3], [146, 3.6]].map(([x, y], i) => (
						<group key={i} position={[x, y, -3.6]} rotation={[Math.PI / 2, 0, 0]}>
							<Cil raio={1.25} alt={1.5} c="#cbd3dd" lados={24} />
							<Cil raio={0.45} alt={1.56} c="#5b6678" />
						</group>
					))}
				</group>
			) : null}
			{perto(147, 167) ? (
				<group>
					<Esteira x0={147} x1={166} q={q} />
					<Portico x={150.1} cor="#d8443c" desce={suave(rampa(s, T.corta - 0.3, T.corta)) * (1 - suave(rampa(s, T.corta + 0.1, T.corta + 0.4)))}>
						<Cil p={[0, 4.5 - suave(rampa(s, T.corta - 0.3, T.corta)) * (1 - suave(rampa(s, T.corta + 0.1, T.corta + 0.4))), -0.1]} raio={1} topo={0.6} alt={0.5} c="#eef2f7" />
					</Portico>
					<Portico x={154.2} cor="#2f6fd6" desce={1 - suave(rampa(s, T.estica, T.corpo))}>
						<Cil p={[0, 4 + suave(rampa(s, T.estica, T.corpo)) * 0.7, -0.1]} raio={0.5} alt={0.7} c="#eef2f7" />
					</Portico>
					<Portico x={158.8} cor="#9b6be0" desce={0}>
						{[-1, 1].map((l) => (
							<group key={l} position={[l * 1.25, 2.9, 0.4]}>
								<Cil raio={0.28} alt={1.9} c={COR} brilho={0.2} />
								<Cil p={[0, 1.05, 0]} raio={0.1} alt={0.5} c="#3c4352" />
							</group>
						))}
						{s > T.pintado - 0.1 && s < T.brilha
							? Array.from({length: 18}).map((_, i) => <Esf key={i} p={[(i % 2 ? 1 : -1) * (0.95 - ((q * 0.06 + rnd(i, 1)) % 0.35)), 2 + rnd(i, 2) * 1.7, 0.5 + rnd(i, 3) * 0.3]} raio={0.07} c={COR} brilho={0.7} />)
							: null}
					</Portico>
					{/* outras latas saindo da linha */}
					{Array.from({length: 8}).map((_, i) => (
						<Lata key={i} p={[160.6 + ((i * 0.75 + q * 0.03) % 5.6), 2.1, -0.75]} e={0.5} c={CORES[i % 6]} />
					))}
					{[148.6, 153, 157.4, 162].map((x, i) => (
						<group key={x} position={[x, 0, 2.6]}>
							<Caixa p={[0, 0.35, 0]} t={[2.2, 0.7, 1]} c="#c99a63" />
							{[0, 1, 2, 3].map((j) => (
								<Lata key={j} p={[-0.75 + j * 0.5, 0.98, 0]} e={0.33} c={i < 2 ? PRATA : CORES[(i + j) % 6]} />
							))}
						</group>
					))}
				</group>
			) : null}

			{/* mercado: geladeira e energia */}
			{perto(168, 193) ? (
				<group>
					<Parede x={180.5} larg={25} cor="#fff2d6" faixa="#e8604c" janela="#ffe9a8" />
					<Piso x0={168} x1={193} a="#f4f6f8" b="#cfe3ea" lado={1.5625} />
					<group position={[176, 0, -0.4]}>
						<Caixa p={[0, 4.3, -1.5]} t={[6.6, 8.6, 0.3]} c="#e9f7ff" brilho={0.35} />
						{[-3.3, 3.3].map((k) => (
							<Caixa key={k} p={[k, 4.3, -0.2]} t={[0.3, 8.6, 2.8]} c="#2b3340" />
						))}
						<Caixa p={[0, 8.7, -0.2]} t={[6.9, 1, 2.9]} c="#2f6fd6" />
						<Caixa p={[0, 8.7, 1.28]} t={[5.8, 0.6, 0.06]} c="#bfe9ff" brilho={0.9} />
						<Caixa p={[0, 0.35, -0.2]} t={[6.9, 0.7, 2.9]} c="#2b3340" />
						{Array.from({length: 9}).map((_, i) => (
							<Caixa key={i} p={[-2.4 + i * 0.6, 0.35, 1.28]} t={[0.4, 0.35, 0.04]} c="#5b6678" />
						))}
						{[0.78, 3.2, 5.7].map((y, a) => (
							<group key={y}>
								<Caixa p={[0, y, -0.1]} t={[6.4, 0.12, 2.6]} c="#ffffff" />
								<Caixa p={[0, y, 1.24]} t={[6.4, 0.24, 0.08]} c="#ffcf3a" />
								<Caixa p={[0, y + 2.1, -1.3]} t={[6.2, 0.08, 0.1]} c="#d8f4ff" brilho={1.2} />
								{Array.from({length: 10}).map((_, i) => {
									const x = -2.6 + (i % 5) * 1.3;
									const frente = i >= 5;
									if (a === 1 && Math.abs(x) < 1.1) return null;
									return <Lata key={i} p={[x, y + 0.95, frente ? 0.5 : -0.7]} e={0.9} c={CORES[(i * 2 + a * 3) % 6]} />;
								})}
							</group>
						))}
						{/* porta aberta */}
						<group position={[3.4, 4.3, 1.2]} rotation={[0, 0.5, 0]}>
							<Caixa p={[0, 0, 1.5]} t={[0.14, 7.6, 3]} c="#bfe9ff" op={0.22} brilho={0.3} />
						</group>
					</group>
					{/* cestinha e caixas na frente */}
					<Caixa p={[173.6, 0.5, 3.4]} t={[1.8, 0.9, 1.2]} c="#e5484d" />
					<Toro p={[173.6, 1, 3.4]} raio={0.7} tubo={0.06} arco={Math.PI} c="#2b3340" />
					{[177.6, 178.6].map((x, i) => (
						<Cil key={x} p={[x, 0.45, 3.6]} raio={0.45} alt={0.9} c={i ? '#5fbf5a' : '#f4b63f'} />
					))}
					{/* energia: 20 baterias (do zero) x 1 bateria (reciclada) = 5% */}
					<Caixa p={[185.3, 0.15, 0.6]} t={[2.7, 0.3, 2.6]} c="#2f8f5b" />
					<Caixa p={[185.3, 0.5, 0.6]} t={[2, 0.36, 1.8]} c="#4be08a" brilho={0.6} />
					<Caixa p={[189.2, 0.15, 0.2]} t={[2.7, 0.3, 2.6]} c="#8f2f2a" />
					{Array.from({length: 20}).map((_, i) => {
						const v = suave(rampa(s, T.energia + 0.3 + i * 0.08, T.energia + 0.5 + i * 0.08));
						return v > 0 ? <Caixa key={i} p={[189.2, 0.5 + i * 0.4, 0.2]} t={[2 * v, 0.34, 1.8]} c={mix('#ffb03a', '#e5484d', i / 19)} brilho={0.45} /> : null;
					})}
					{[182, 191.8].map((x) => (
						<group key={x} position={[x, 0, -3.6]}>
							{[0.6, 2.2, 3.8].map((y, a) => (
								<group key={y}>
									<Caixa p={[0, y, 0]} t={[3, 0.14, 1.2]} c="#8a5a30" />
									{[-1, -0.35, 0.35, 1].map((k, j) => (
										<Caixa key={k} p={[k, y + 0.55, 0]} t={[0.5, 0.95, 0.6]} c={CORES[(a * 2 + j) % 6]} />
									))}
								</group>
							))}
						</group>
					))}
				</group>
			) : null}

			{/* Brasil: 100 latas, 97 acesas */}
			{perto(193, 207) ? (
				<group>
					<Piso x0={193} x1={205} a="#3f9d5a" b="#4bb069" lado={1.5} />
					<Caixa p={[200, 6.1, -0.9]} t={[7.6, 5.8, 0.4]} c="#1f3a68" />
					<Caixa p={[200, 9.1, -0.8]} t={[8, 0.3, 0.8]} c="#ffcf3a" />
					{[-3.95, 3.95].map((k) => (
						<Caixa key={k} p={[200 + k, 4.6, -0.8]} t={[0.3, 9.2, 0.8]} c="#ffcf3a" />
					))}
					<Caixa p={[200, 1.6, -0.8]} t={[7.6, 3.2, 0.9]} c="#2f8f5b" />
					{Array.from({length: 100}).map((_, i) => {
						const col = i % 10;
						const lin = Math.floor(i / 10);
						const acesa = i < 97 && s > T.brasil + 0.5 + i * 0.036;
						return <Lata key={i} p={[196.9 + col * 0.69, 3.75 + lin * 0.53, -0.4]} e={0.26} c={acesa ? CORES[(col + lin) % 7] : '#56627a'} />;
					})}
					<Caixa p={[200, 0.8, 2.2]} t={[2.6, 1.6, 1.8]} c="#ffcf3a" />
					{[194.6, 196.6, 203.4, 205].map((x, i) => (
						<Arvore key={x} p={[x, 0, i % 2 ? 2.8 : -2.8]} e={i % 2 ? 0.7 : 1.3} />
					))}
				</group>
			) : null}

			{/* outra festa, a mão e a coleta seletiva */}
			{perto(206, 228) ? (
				<group>
					<Festa x={215} q={q + 20} />
					<Piso x0={224} x1={230} a="#8d6a8f" b="#a07fa3" />
					{(() => {
						const y = 4 - 8 * suave(rampa(s, T.separa - 0.1, T.separa + 0.6)) - 6 * (1 - suave(rampa(s, T.talvez + 0.1, T.talvez + 0.9)));
						const pele = '#c98a5e';
						return (
							<group position={[214, y, 2.4]}>
								{/* palma atrás, dedos abraçando pela direita, polegar pela esquerda, braço saindo para baixo */}
								<Caixa p={[0.1, -0.5, -0.8]} t={[1.6, 1.5, 0.4]} c={pele} />
								{[-0.78, -0.53, -0.28, -0.03].map((dy, i) => (
									<group key={dy}>
										<Caixa p={[0.86, dy - 0.1, -0.2]} t={[0.24, 0.23, 1.1]} c={pele} />
										<Caixa p={[0.68, dy - 0.1, 0.42]} r={[0, 0.6, 0]} t={[0.5 - i * 0.03, 0.22, 0.22]} c="#d4966a" />
									</group>
								))}
								<Caixa p={[-0.84, -0.4, -0.2]} t={[0.28, 0.32, 1.1]} c={pele} />
								<Caixa p={[-0.68, -0.36, 0.42]} r={[0, -0.6, 0]} t={[0.46, 0.3, 0.24]} c="#d4966a" />
								<group position={[0.4, -1.1, -0.7]} rotation={[0, 0, 0.42]}>
									<Cil p={[0, -0.8, 0]} raio={0.5} topo={0.42} alt={1.9} c={pele} />
									<Cil p={[0, -3.4, 0]} raio={0.95} topo={0.68} alt={3.6} c="#ffffff" />
									<Cil p={[0, -1.7, 0]} raio={0.74} alt={0.28} c="#ffd34d" />
								</group>
							</group>
						);
					})()}
					{/* azul papel, vermelho plástico, verde vidro, amarelo metal */}
					{['#2f6fd6', '#e5484d', '#35a853', '#ffcf3a'].map((c, i) => (
						<group key={c} position={[[217.9, 219.5, 222.7, 221.1][i], 0, 1.2]}>
							<Caixa p={[0, 1.1, 0]} t={[1.4, 2.2, 1.4]} c={c} />
							<Caixa p={[0, 2.35, 0]} t={[1.5, 0.3, 1.5]} c={mix(c, '#000000', 0.15)} />
							<Caixa p={[0, 1.75, 0.72]} t={[0.9, 0.22, 0.04]} c="#1f2a3d" />
							<group position={[0, 0.95, 0.72]}>
								{[0, 1, 2].map((k) => (
									<Caixa key={k} p={[Math.cos(k * 2.094 + 0.52) * 0.24, Math.sin(k * 2.094 + 0.52) * 0.24, 0]} r={[0, 0, k * 2.094 + 0.52 + Math.PI / 2]} t={[0.42, 0.11, 0.04]} c="#ffffff" brilho={0.3} />
								))}
							</group>
						</group>
					))}
				</group>
			) : null}

			{[18, 38, 62, 70, 79, 88, 174, 186, 197, 204].map((x, i) => (perto(x - 6, x + 6) ? <Nuvem key={x} p={[x + Math.sin(q * 0.004 + i) * 2, 13 + (i % 3) * 1.4, -14]} e={1.3} /> : null))}
		</group>
	);
};

// céu por horário: [segundo, cima, baixo]
const CEU: [number, string, string][] = [
	[0, '#141a4a', '#5a3f8c'],
	[T.recolhe - 1, '#141a4a', '#5a3f8c'],
	[T.catador + 0.8, '#4d6fc4', '#ffc59a'],
	[T.coop, '#58b0ee', '#ffeccb'],
	[T.prensa, '#4f9fe6', '#dff0fb'],
	[T.picada, '#4f9fe6', '#dff0fb'],
	[T.forno, '#5a4a7a', '#f0a070'],
	[T.esfria, '#5a4a7a', '#f0a070'],
	[T.esmaga, '#4f9fe6', '#dff0fb'],
	[T.brasil + 3, '#4f9fe6', '#dff0fb'],
	[T.talvez - 0.4, '#3a6fc0', '#ffc59a'],
	[T.talvez + 0.7, '#141a4a', '#5a3f8c'],
];
const noTempo = (s: number): [string, string] => {
	let i = 0;
	while (i < CEU.length - 2 && s > CEU[i + 1][0]) i++;
	const k = suave(rampa(s, CEU[i][0], CEU[i + 1][0]));
	return [mix(CEU[i][1], CEU[i + 1][1], k), mix(CEU[i][2], CEU[i + 1][2], k)];
};

const mundo: Mundo = {
	personagem: Personagem,
	cenario: Cenario,
	ceu: noTempo,
	luz: (s) => hermite([[0, 0.72], [T.recolhe - 0.8, 0.72], [T.coop - 1, 1], [T.forno - 0.4, 1], [T.forno + 0.6, 0.72], [T.esfria, 0.72], [T.enorme, 1], [T.talvez - 0.2, 1], [T.talvez + 0.8, 0.75]], s),
	trajeto,
	escala: [
		[0, 1],
		[T.picada - 0.2, 1],
		[T.pedacos - 0.3, 0.55],
		[T.pedacos + 0.1, 1.1],
		[T.forno, 1.1],
		[T.derrete, 1.05],
		[T.esmaga, 1],
		[T.fim, 1],
	],
	humor: [
		[0, 'feliz'],
		[T.jogar, 'assustada'],
		[T.gelada, 'enjoada'],
		[T.recolhe, 'assustada'],
		[T.catador, 'feliz'],
		[T.ima, 'assustada'],
		[T.gruda + 0.8, 'aliviada'],
		[T.direto, 'feliz'],
		[T.prensa, 'assustada'],
		[T.bloco, 'tonta'],
		[T.anda, 'feliz'],
		[T.picada - 0.2, 'assustada'],
		[T.pedacos, 'tonta'],
		[T.tinta + 0.8, 'aliviada'],
		[T.forno, 'assustada'],
		[T.liquido, 'aliviada'],
		[T.esmaga, 'assustada'],
		[T.fininha + 0.2, 'tonta'],
		[T.rolo + 0.7, 'feliz'],
		[T.corta - 0.2, 'assustada'],
		[T.corpo, 'feliz'],
	],
	estica: [
		[0, 0],
		[T.jogar, 0],
		[T.jogar + 0.4, 0.4],
		[T.jogar + 1.25, -0.4],
		[T.jogar + 1.6, 0],
		[T.recolhe, 0],
		[T.recolhe + 0.3, 0.35],
		[T.catador + 0.1, -0.3],
		[T.catador + 0.4, 0],
		[T.gruda, 0],
		[T.gruda + 0.5, 0.3],
		[T.gruda + 1.1, 0],
		[T.bloco, 0],
		[T.bloco + 0.25, 0.25],
		[T.bloco + 0.6, 0],
		[T.estica, 0],
		[T.estica + 0.3, 0.3],
		[T.corpo + 0.2, 0],
		[T.volta + 1.1, 0],
		[T.volta + 1.35, -0.3],
		[T.volta + 1.7, 0],
	],
	camera: [
		// festa: close na latinha
		[0, [1.6, 4.4, 11], [0, 2.6, 0], 42],
		[T.jogar - 0.1, [-1.2, 4.4, 12], [0.2, 2.7, 0], 42],
		[T.jogar + 1.2, [5, 5.6, 14.5], [5, 2.7, 0], 42],
		[T.gelada, [5.4, 5, 12.5], [6, 2.4, 0], 42],
		[T.acabado, [7.4, 5.4, 12.5], [6.3, 2.4, 0], 42],
		[T.recolhe - 0.8, [5.6, 6.5, 16], [7.2, 2.6, 0], 42],
		[T.catador + 0.3, [12, 5.4, 17], [12, 2.6, 0], 43],
		[T.catador + 1.4, [0, 2.6, 16.5], [1.5, -1.3, 0], 43, 'g'],
		[T.coop - 0.4, [4, 3, 17], [1.5, -1, 0], 43, 'g'],
		// cooperativa
		[T.coop + 1, [-3, 3.4, 14], [0.8, 0, 0], 42, 'g'],
		[T.ima + 0.6, [34.4, 5.6, 17.5], [35.8, 3.2, 0], 42],
		[T.gruda + 0.4, [38, 5, 15.5], [37, 3.2, 0], 42],
		[T.direto + 0.3, [-2.5, 3, 14], [1, 0.4, 0], 42, 'g'],
		[T.prensa + 0.25, [-1.5, 3, 16], [1, 0, 0], 42, 'g'],
		// prensa
		[T.aperta - 0.2, [48.4, 5.2, 16], [50, 2.8, 0], 42],
		[T.bloco, [51.2, 4.6, 14], [50, 2.6, 0], 42],
		[T.caminhao - 0.3, [48.6, 5.6, 14.5], [50, 2.2, 0], 42],
		// estrada
		[T.anda, [-2, 3.6, 18], [0.8, 0, 0], 43, 'g'],
		[T.picada - 0.9, [3, 4, 18], [1, 0, 0], 43, 'g'],
		// picador
		[T.picada + 0.1, [94, 6.6, 18.5], [95, 3.9, 0], 42],
		[T.pedacos + 0.2, [0.6, 2, 14], [-0.4, 0, 0], 42, 'g'],
		[T.tinta + 0.3, [-1.6, 2.4, 13.5], [0.4, 0, 0], 42, 'g'],
		[T.forno - 0.3, [-2.4, 3, 15], [0.8, 0.2, 0], 42, 'g'],
		// forno
		[T.forno + 1, [114.6, 7.4, 17], [116, 3.7, 0], 42],
		[T.derrete - 0.2, [117.4, 6.4, 14.5], [116, 3.5, 0], 42],
		[T.liquido + 0.5, [115.4, 6, 12.5], [116, 2.7, 0], 42],
		// bloco e laminadora
		[T.esfria + 0.5, [-1.6, 3.6, 14.5], [0.6, -0.2, 0], 42, 'g'],
		[T.enorme + 0.4, [126.4, 5.4, 14.5], [125.2, 2.4, 0], 42],
		[T.esmaga + 0.4, [129.6, 6.2, 16], [131.4, 2.6, 0], 42],
		[T.fininha + 0.2, [137.4, 6.4, 12.5], [136.8, 2.1, 0], 42],
		[T.rolo + 0.8, [141, 5.2, 14], [142.6, 2.7, 0], 42],
		[T.maquina - 0.2, [143.6, 5, 13.5], [143, 2.8, 0], 42],
		// máquina de latas
		[T.corta, [148.8, 5, 14], [150, 2.8, 0], 42],
		[T.estica + 0.4, [153.6, 5, 14], [154.2, 2.8, 0], 42],
		[T.pintado + 0.2, [157.6, 4.6, 12.5], [158.8, 2.7, 0], 42],
		[T.brilha + 0.5, [1.2, 1.6, 10.5], [0, 0, 0], 42, 'g'],
		// geladeira
		[T.volta + 0.6, [170, 6.4, 16], [172, 3.9, 0], 42],
		[T.volta + 1.8, [174.4, 5.4, 15], [176, 3.9, 0], 42],
		[T.energia - 0.4, [177.2, 5.2, 13], [176, 3.9, 0], 42],
		// energia
		[T.energia + 1.2, [186, 5.6, 19], [187.2, 3.4, 0], 42],
		[T.brasil - 0.4, [188.4, 6, 20], [187.2, 3.7, 0], 42],
		// Brasil
		[T.brasil + 1.1, [198.8, 6, 20], [200, 4.1, 0], 42],
		[T.talvez - 0.4, [201.2, 5.4, 18.5], [200, 4.2, 0], 42],
		// a mão e o fim
		[T.talvez + 1.1, [213, 5.2, 14.5], [214, 3.7, 1], 42],
		[T.separa - 0.3, [214.9, 4.8, 13], [214, 3.7, 1], 42],
		[T.separa + 0.9, [219.6, 5.8, 16.5], [220.7, 3.5, 0], 42],
		[T.fim, [221.8, 6, 18], [220.5, 3.9, 0], 42],
	],
	pilulas: [
		{texto: 'VOCÊ', de: 0.2, ate: T.jogar, ponto: 'voce', cor: COR},
		{texto: 'GELADA', de: T.gelada, ate: T.aberta, ponto: 'voce', cor: '#6fd6ff'},
		{texto: 'ABERTA', de: T.aberta, ate: T.vazia, ponto: 'voce', cor: '#ffcf3a'},
		{texto: 'VAZIA', de: T.vazia, ate: T.vazia + 1.6, ponto: 'voce', cor: '#e5484d'},
		{texto: 'CONHECE O SEU VALOR', de: t('conhece o seu'), ate: T.coop - 0.3, ponto: 'voce', cor: '#2f8f5b'},
		{texto: 'ÍMÃ', de: T.ima, ate: T.gruda, ponto: [39.2, 6.2, 0], cor: '#e5484d'},
		{texto: 'FERRO GRUDA', de: t('separa o que'), ate: T.gruda - 0.1, ponto: [35.5, 5.4, 0.4], cor: '#8b5e46'},
		{texto: 'ALUMÍNIO NÃO', de: T.gruda, ate: T.direto + 0.8, ponto: 'voce', cor: COR},
		{texto: 'CENTENAS DE LATAS', de: T.bloco, ate: T.caminhao - 0.1, ponto: [50, 3.9, 0.6], cor: '#f4b63f'},
		{texto: 'RUMO À FÁBRICA', de: T.anda, ate: T.picada - 0.7, ponto: 'voce', cor: '#2f6fd6'},
		{texto: 'PICADOR', de: T.picada, ate: T.tinta - 0.4, ponto: [97.2, 4.5, 1], cor: '#e58a3c'},
		{texto: 'TCHAU, TINTA', de: T.tinta, ate: T.forno - 0.2, ponto: 'voce', cor: '#9b6be0'},
		{texto: '+600 °C', de: t('mais de seiscentos'), ate: T.derrete + 0.2, ponto: [116, 7.4, 0], cor: '#ff7a1f'},
		{texto: 'ALUMÍNIO LÍQUIDO', de: T.liquido, ate: T.esfria - 0.1, ponto: 'voce', cor: '#aab3bf'},
		{texto: 'ESFRIANDO', de: T.enorme - 0.4, ate: T.esmaga - 0.1, ponto: 'voce', cor: '#6fd6ff'},
		{texto: 'FININHA', de: T.fininha, ate: T.rolo + 0.2, ponto: 'voce', cor: '#2f5fb8'},
		{texto: 'ROLO DE METAL', de: T.rolo + 0.5, ate: T.maquina, ponto: [143, 5.1, 0], cor: '#aab3bf'},
		{texto: 'CORTA', de: T.corta - 0.1, ate: T.estica - 0.05, ponto: 'voce', cor: '#d8443c'},
		{texto: 'ESTICA', de: T.estica, ate: T.corpo + 0.5, ponto: 'voce', cor: '#2f6fd6'},
		{texto: 'PINTA', de: T.pintado, ate: T.brilha, ponto: 'voce', cor: '#9b6be0'},
		{texto: 'NOVA DE NOVO', de: T.brilha, ate: T.volta + 0.1, ponto: 'voce', cor: COR},
		{texto: 'VOCÊ', de: T.volta + 1.4, ate: T.energia - 0.4, ponto: 'voce', cor: COR},
		{texto: 'RECICLADA', de: T.energia + 0.9, ate: T.brasil - 0.4, ponto: 'voce', cor: '#4be08a'},
		{texto: 'DO ZERO', de: T.energia + 1.9, ate: T.brasil - 0.4, ponto: [189.2, 5.4, 1.2], cor: '#e5484d'},
	],
	titulos: [
		{texto: 'VOCÊ É UMA\nLATINHA', de: -1, ate: T.gelada - 0.3},
		{texto: 'JOGADA FORA', de: T.gelada - 0.2, ate: T.recolhe - 0.5},
		{texto: 'O CATADOR', de: T.recolhe - 0.2, ate: T.coop - 0.2},
		{texto: 'COOPERATIVA', de: T.coop, ate: T.prensa - 0.1},
		{texto: 'A PRENSA', de: T.prensa, ate: T.caminhao - 0.1},
		{texto: 'NA ESTRADA', de: T.caminhao, ate: T.picada - 0.2},
		{texto: 'PICADA E\nSEM TINTA', de: T.picada, ate: T.forno - 0.2},
		{texto: 'O FORNO', de: T.forno, ate: T.esfria - 0.1},
		{texto: 'BLOCO DE\nALUMÍNIO', de: T.esfria, ate: T.esmaga - 0.1},
		{texto: 'LAMINADORA', de: T.esmaga, ate: T.maquina - 0.1},
		{texto: 'MÁQUINA\nDE LATAS', de: T.maquina, ate: T.volta - 0.1},
		{texto: 'DE VOLTA EM\n~60 DIAS', de: T.volta, ate: T.energia - 0.1},
		{texto: 'ATÉ 95% MENOS\nENERGIA', de: T.energia, ate: T.brasil - 0.1},
		{texto: 'BRASIL: 97%\nEM UM ANO', de: T.brasil, ate: T.talvez - 0.1},
		{texto: 'E A LATA NA\nSUA MÃO?', de: T.talvez, ate: T.separa - 0.1},
		{texto: 'VOCÊ SEPARA\nO SEU LIXO?', de: T.separa, ate: T.segue - 1.25},
	],
	cta: {de: T.segue - 1.2, pergunta: 'Você separa o seu lixo?\nComenta!'},
};

export const pecaLata = criarPeca(mundo);

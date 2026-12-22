// "Você é uma gota de sangue" (@lobaoooauauau): uma maquete só, um boneco gigante em corte.
// Coordenadas (x = direita da tela, y = altura): osso da coxa (-9,-40), coração (0,0), pulmão (11,1),
// cabeça (0,30), baço (10.5,-12). O personagem anda em z ~1.7, sempre na frente dos vasos cortados ao meio.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {criarPeca, tempos, type Mundo} from '../../pecas/voce/motor';
import {Caixa, Cil, Esf, Fluxo, Pedra, Rosto, Toro, lim01, rampa, rnd, suave, type Humor, type V3} from '../../pecas/voce/kit';
import transcricao from './transcricao.json';

const t = tempos(transcricao);

export const T = {
	trabalho: t('E o seu trabalho'),
	nasce: t('Você nasce'),
	medula: t('na medula'),
	ali: t('Ali, o corpo'),
	milhoes: t('dois milhões'),
	cai: t('Você cai'),
	sugado: t('sugado'),
	coracao: t('o coração'),
	empurrao: t('Um empurrão'),
	parar: t('vai parar'),
	pulmoes: t('pulmões'),
	la: t('Lá, em canos'),
	aperta: t('passa apertado'),
	oxi: t('o oxigênio'),
	gruda: t('gruda'),
	vivo: t('vermelho vivo'),
	carregado: t('Carregado'),
	volta1: t('volta pro coração'),
	tranco: t('tranco'),
	esquerdo: t('lado esquerdo'),
	dispara: t('Você dispara'),
	aorta: t('aorta'),
	onde: t('Pra onde'),
	cerebro: t('Pro cérebro'),
	lendo: t('lendo'),
	entrega: t('Ali você'),
	vazio: t('Vazio'),
	veias: t('volta pelas veias'),
	subindo: t('subindo'),
	novo: t('E começa'),
	uma: t('Uma volta'),
	minuto: t('um minuto', 2),
	faz: t('Você faz'),
	cento: t('cento'),
	velho: t('Até ficar'),
	baco: t('Aí o baço'),
	desmonta: t('desmonta'),
	ferro: t('guarda o seu'),
	construir: t('Pra construir'),
	desde: t('Desde o começo'),
	deu: t('já deu'),
	sentiu: t('Você sentiu'),
	segue: t('E segue'),
	fim: t.total,
};

// ---------------------------------------------------------------- materiais e formas próprias
const cacheD = new Map<string, THREE.MeshStandardMaterial>();
// Material liso dos dois lados (paredes cortadas, disco do personagem).
const matD = (c: string, brilho = 0, rug = 0.6) => {
	const k = `${c}|${brilho}|${rug}`;
	let m = cacheD.get(k);
	if (!m) cacheD.set(k, (m = new THREE.MeshStandardMaterial({color: c, roughness: rug, metalness: 0.02, side: THREE.DoubleSide, emissive: brilho ? c : '#000000', emissiveIntensity: brilho})));
	return m;
};
const curvaDe = (pts: V3[]) => new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v)), false, 'centripetal');

type P2 = [number, number];
const espelho = (p: P2[]): P2[] => p.map(([x, y]) => [-x, y] as P2).reverse();
const contorno = (pts: P2[], n = 6) => new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'centripetal').getPoints(pts.length * n).slice(0, -1);
const caminho2 = (pts: P2[]) => contorno(pts).map((v) => new THREE.Vector2(v.x, v.y));

// Placa recortada (com furos): a "fatia" de um órgão. z = face de trás.
const Placa: React.FC<{pts: P2[]; furos?: P2[][]; z: number; esp: number; c: string; brilho?: number}> = ({pts, furos = [], z, esp, c, brilho = 0}) => {
	const g = useMemo(() => {
		const f = new THREE.Shape(caminho2(pts));
		furos.forEach((h) => f.holes.push(new THREE.Path(caminho2(h))));
		return new THREE.ExtrudeGeometry(f, {depth: esp, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2, curveSegments: 1});
	}, [pts, furos.length, esp]);
	return <mesh geometry={g} position={[0, 0, z]} material={matD(c, brilho)} />;
};
// Borda arredondada em volta de um contorno.
const Borda: React.FC<{pts: P2[]; raio: number; z: number; c: string; ez?: number}> = ({pts, raio, z, c, ez = 1}) => {
	const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(contorno(pts, 4), true, 'centripetal'), pts.length * 8, raio, 10, true), [pts, raio]);
	return <mesh geometry={g} position={[0, 0, z]} scale={[1, 1, ez]} material={matD(c)} />;
};

// Vaso cortado ao meio: só a metade de trás, com as duas beiradas grossas.
const Calha: React.FC<{pts: V3[]; raio: number; c: string; borda: string; grossa?: number}> = ({pts, raio, c, borda, grossa = 0.2}) => {
	const [meia, b1, b2] = useMemo(() => {
		const curva = curvaDe(pts);
		const n = pts.length * 12;
		const m = 12;
		const pos: number[] = [];
		const idx: number[] = [];
		const lados: THREE.Vector3[][] = [[], []];
		for (let i = 0; i <= n; i++) {
			const p = curva.getPointAt(i / n);
			const tg = curva.getTangentAt(i / n);
			const nx = new THREE.Vector3(tg.y, -tg.x, 0).normalize();
			for (let j = 0; j <= m; j++) {
				const a = (j / m) * Math.PI;
				pos.push(p.x + Math.cos(a) * raio * nx.x, p.y + Math.cos(a) * raio * nx.y, p.z - Math.sin(a) * raio);
			}
			lados[0].push(p.clone().addScaledVector(nx, raio));
			lados[1].push(p.clone().addScaledVector(nx, -raio));
		}
		for (let i = 0; i < n; i++)
			for (let j = 0; j < m; j++) {
				const a = i * (m + 1) + j;
				idx.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1);
			}
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
		g.setIndex(idx);
		g.computeVertexNormals();
		const beira = (l: THREE.Vector3[]) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l), n, grossa, 8, false);
		return [g, beira(lados[0]), beira(lados[1])];
	}, [pts, raio, grossa]);
	return (
		<group>
			<mesh geometry={meia} material={matD(c, 0.12)} />
			<mesh geometry={b1} material={matD(borda, 0.08)} />
			<mesh geometry={b2} material={matD(borda, 0.08)} />
		</group>
	);
};

// Cano fechado e liso.
const Cano: React.FC<{pts: V3[]; raio: number; c: string; brilho?: number}> = ({pts, raio, c, brilho = 0.05}) => {
	const g = useMemo(() => new THREE.TubeGeometry(curvaDe(pts), pts.length * 10, raio, 12, false), [JSON.stringify(pts), raio]);
	return <mesh geometry={g} material={matD(c, brilho)} />;
};

// Glóbulo: disco bicôncavo (eixo z).
const PERFIL = ([[0, 0.2], [0.35, 0.22], [0.6, 0.36], [0.82, 0.38], [0.96, 0.24], [1, 0], [0.96, -0.24], [0.82, -0.38], [0.6, -0.36], [0.35, -0.22], [0, -0.2]] as P2[]).map(([x, y]) => new THREE.Vector2(x, y));
const geoDisco = new THREE.LatheGeometry(PERFIL, 20);
const FATIAS = 6;
const geoFatias = Array.from({length: FATIAS}).map((_, i) => new THREE.LatheGeometry(PERFIL, 7, (i * Math.PI * 2) / FATIAS, (Math.PI * 2) / FATIAS));

const Globulo: React.FC<{p: V3; e: number; c: string; r?: V3}> = ({p, e, c, r = [Math.PI / 2, 0, 0]}) => <mesh position={p} rotation={r} scale={e} geometry={geoDisco} material={matD(c, 0.18)} />;

// Glóbulos correndo pelo vaso, atrás do personagem.
const Corrente: React.FC<{pts: V3[]; n: number; q: number; vel?: number; e?: number; c: string; espalha?: number; z?: number}> = ({pts, n, q, vel = 0.004, e = 0.42, c, espalha = 1.5, z = -0.5}) => {
	const curva = useMemo(() => curvaDe(pts), [pts]);
	return (
		<>
			{Array.from({length: n}).map((_, i) => {
				const u = (((i + rnd(i, 8) * 0.6) / n + q * vel) % 1 + 1) % 1;
				const v = curva.getPointAt(u);
				return <Globulo key={i} p={[v.x + (rnd(i, 2) - 0.5) * espalha, v.y + (rnd(i, 3) - 0.5) * espalha, v.z + z - rnd(i, 4) * 0.4]} e={e * (0.8 + rnd(i, 5) * 0.4)} c={c} r={[1.2 + q * 0.03 + i, q * 0.02 + i * 2, 0]} />;
			})}
		</>
	);
};

// Batida do coração (tum-tum): 0..1.
const batida = (s: number) => {
	const f = (s / 0.86) % 1;
	const g = (c: number, l: number) => Math.exp(-(((f - c) / l) ** 2));
	const forte = Math.exp(-(((s - T.empurrao - 0.25) / 0.16) ** 2)) + Math.exp(-(((s - T.tranco - 0.2) / 0.18) ** 2)) * 1.6;
	return g(0.14, 0.08) + 0.6 * g(0.36, 0.08) + forte;
};

// ---------------------------------------------------------------- o personagem
const PEGA = T.gruda - 0.35;
const grudou = (i: number) => PEGA + i * 0.34;
const soltou = (i: number) => T.entrega + 0.55 + i * 0.42;
// quanto cada bolinha de oxigênio está presa em você
const bolha = (i: number, s: number) => {
	if (s < T.nasce - 0.6) return 1;
	if (s < soltou(i)) return suave(rampa(s, grudou(i) - 0.5, grudou(i)));
	if (s < T.velho) return suave(rampa(s, T.faz + 0.3 + i * 0.08, T.faz + 0.7 + i * 0.08)) * (1 - rampa(s, T.velho - 0.4, T.velho - 0.1));
	return suave(rampa(s, T.desde + 0.4 + i * 0.1, T.desde + 0.9 + i * 0.1));
};
const ESCURO = new THREE.Color('#8c1c46');
const VIVO = new THREE.Color('#ff2a2a');
const VELHO = new THREE.Color('#b0786c');
const Gota: React.FC<{humor: Humor; q: number; s: number}> = ({humor, q, s}) => {
	const o2 = Array.from({length: FATIAS}).reduce<number>((a, _, i) => a + bolha(i, s), 0) / FATIAS;
	const idade = rampa(s, T.velho, T.velho + 1) * (1 - rampa(s, T.construir, T.construir + 0.4));
	const novo = rampa(s, T.construir + 0.2, T.construir + 0.7);
	const cor = '#' + ESCURO.clone().lerp(VIVO, Math.round(Math.max(o2, novo) * 12) / 12).lerp(VELHO, Math.round(idade * 8) / 10).getHexString();
	const solta = suave(rampa(s, T.desmonta, T.desmonta + 0.5)) * (1 - suave(rampa(s, T.construir, T.construir + 0.6)));
	const pedaco = 1 - solta * 0.45;
	return (
		<group>
			{geoFatias.map((g, i) => {
				const a = ((i + 0.5) * Math.PI * 2) / FATIAS;
				const d = solta * (1.05 + 0.12 * Math.sin(q * 0.12 + i));
				return (
					<group key={i} position={[Math.sin(a) * d, -Math.cos(a) * d, 0]} rotation={[0, 0, solta * Math.sin(q * 0.07 + i) * 0.5]} scale={pedaco}>
						<mesh geometry={g} rotation={[Math.PI / 2, 0, 0]} material={matD(cor, 0.28, 0.4)} />
					</group>
				);
			})}
			{solta < 0.05 ? (
				<>
					<Toro p={[0, 0, -0.12]} raio={1} tubo={0.1} c="#ffe3d6" brilho={0.35} />
					<Rosto p={[0, 0.06, 0.4]} e={1.25} humor={humor} q={q} />
					{[-1, 1].map((l) => (
						<group key={l}>
							<Esf p={[l * 1.16, -0.12 + Math.sin(q * 0.2 + l) * 0.12, 0.2]} raio={0.2} c="#fff4ea" brilho={0.2} />
							<Esf p={[l * 0.4, -1.12, 0.12]} raio={0.22} escala={[1.15, 0.75, 1.3]} c="#fff4ea" brilho={0.2} />
						</group>
					))}
					{/* rugas da velhice */}
					{idade > 0.4 ? [[-0.62, -0.32, 0.5], [0.62, -0.32, -0.5], [0, 0.68, 0]].map(([x, y, a]) => <Caixa key={x} p={[x, y, 0.4]} r={[0, 0, a]} t={[0.34, 0.05, 0.05]} c="#6b4038" />) : null}
				</>
			) : (
				<group rotation={[0.25, q * 0.05, 0]} scale={0.4 + solta * 0.6}>
					<Caixa t={[0.85, 0.85, 0.85]} c="#b9c7d6" brilho={0.25} metal={0.5} rug={0.3} />
					{[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((r) => (
						<group key={r} rotation={[0, r, 0]}>
							<Caixa p={[-0.24, 0, 0.44]} t={[0.09, 0.5, 0.04]} c="#1d2a3a" />
							<Caixa p={[-0.11, 0.2, 0.44]} t={[0.26, 0.09, 0.04]} c="#1d2a3a" />
							<Caixa p={[-0.14, 0, 0.44]} t={[0.2, 0.08, 0.04]} c="#1d2a3a" />
							<Toro p={[0.18, -0.1, 0.44]} r={[0, 0, 0.3]} raio={0.12} tubo={0.04} arco={5} c="#1d2a3a" />
							<Caixa p={[0.18, -0.1, 0.44]} t={[0.22, 0.06, 0.04]} c="#1d2a3a" />
						</group>
					))}
				</group>
			)}
			{Array.from({length: FATIAS}).map((_, i) => {
				const b = bolha(i, s);
				if (b < 0.02) return null;
				const a = 0.5 + (i * Math.PI * 2) / FATIAS;
				const d = 1.12 + (1 - b) * 2.2;
				return <Esf key={i} p={[Math.cos(a) * d, Math.sin(a) * d, 0.28]} raio={0.24 * Math.min(1, b * 2)} c="#7be8ff" brilho={0.75} />;
			})}
		</group>
	);
};

// ---------------------------------------------------------------- contornos do corpo
const MEIO: P2[] = [[5, 39.6], [8.7, 36], [9.9, 30.5], [9.1, 25], [6.8, 20.6], [4.9, 18.4], [4.9, 14.6], [9, 13], [16, 11.6], [20.5, 7.4], [22.6, 0], [23.6, -10], [24.6, -20], [25.2, -27], [23.2, -29.8], [21, -27], [20.4, -18], [19.4, -6], [18.2, 1], [17, -8], [15.9, -16], [16.8, -24], [16.4, -34], [14.8, -46], [13.8, -54], [15, -59.5], [12.5, -61.6], [5.5, -61.6], [4, -59], [4, -53], [3, -44], [2.4, -34]];
const CORPO: P2[] = [[0, 40.6], ...MEIO, [0, -29.8], ...espelho(MEIO)];
const PULMAO: P2[] = [[8.8, 10.2], [11.4, 9.8], [14, 6.6], [15.6, 1], [15.9, -5], [14, -7.2], [10, -6], [7.3, -4.4], [6.9, 0], [7, 6]];
const PULMAO_E = espelho(PULMAO);
const CORACAO: P2[] = [[-0.2, 4.7], [-2.4, 5.1], [-4.3, 3.8], [-4.8, 1], [-4.1, -1.8], [-2.2, -4.2], [0.8, -6], [3.2, -4.6], [4.5, -1.6], [4.8, 1.2], [4.3, 3.9], [2.4, 5.1]];
const CAM_D: P2[] = [[-3.75, 2.6], [-2.6, 3.95], [-1.1, 3.5], [-0.75, 2], [-1.3, 0.6], [-0.6, -0.6], [-0.3, -2.4], [-0.6, -3.9], [-2, -3], [-3.3, -1], [-2.9, 0.6], [-3.6, 1.5]];
const CAM_E: P2[] = [[1.1, 3.7], [2.6, 4], [3.8, 2.8], [3.65, 1.4], [3.05, 0.6], [3.45, -0.8], [3, -2.9], [1.4, -4.5], [0.5, -3], [0.55, -0.8], [1.4, 0.6], [0.75, 1.8]];
const CEREBRO: P2[] = [[0, 36.6], [2.4, 37], [4.6, 35.8], [6.2, 34], [6.6, 31.6], [5.8, 29.2], [3.8, 28], [1.6, 27.6], [0.7, 26], [-0.7, 26], [-1.6, 27.6], [-3.8, 28], [-5.8, 29.2], [-6.6, 31.6], [-6.2, 34], [-4.6, 35.8], [-2.4, 37]];
const FIGADO: P2[] = [[-14, -9], [-9, -7.6], [-3, -8.4], [1, -10], [-2, -12.6], [-8, -15.6], [-13, -16], [-14.8, -13]];
const ESTOMAGO: P2[] = [[2.6, -7.6], [5.4, -8.4], [6.6, -11.4], [5.4, -15], [1.6, -16.6], [-2, -16], [-2.2, -14.4], [1, -14], [2.4, -11.6]];
const BACO: P2[] = [[8.6, -7.8], [12, -7.2], [14.6, -9.4], [15.2, -13], [13.6, -16.4], [10.4, -17.2], [8, -15.6], [7.6, -11.8]];
const BACO_IN: P2[] = [[9.2, -8.8], [11.8, -8.2], [13.8, -10], [14.3, -13], [12.9, -15.6], [10.5, -16.2], [8.8, -14.9], [8.4, -11.8]];

// ---------------------------------------------------------------- vasos
const K = 1.15; // escala do coração
const AZUL = {c: '#6d83d6', borda: '#a9b8f5'};
const VERM = {c: '#f79a86', borda: '#ffd2c2'};
const V_CAVA: V3[] = [[-8, -39, 0.4], [-6, -36.4, 0.6], [-4.2, -32, 0], [-3.4, -26, 0], [-3.8, -18, 0], [-5.2, -11.5, 0], [-6, -6, 0], [-6, -1, 0], [-5.2, 1.8, 0]];
const V_JUGULAR: V3[] = [[-4, 31, 0], [-6.6, 29, 0], [-7, 25, 0], [-4.6, 20.5, 0], [-2.8, 16.5, 0], [-4.4, 12.4, 0], [-8, 8, 0], [-9, 2, 0], [-9, -5, 0], [-8.3, -9.5, 0], [-6.5, -13, -0.3], [-4.7, -16.4, -0.7]];
const V_PULM: V3[] = [[0.1, 5.2, 0], [0.7, 6.3, 0], [3, 7.6, 0], [6, 7.2, 0], [8.2, 5.6, 0]];
const V_CAPILAR: V3[] = [[8, 5.8, 0], [9.6, 4.2, 0], [11.6, 3.2, 0], [12.3, 1.2, 0], [12.1, -1, 0], [10.8, -2.8, 0], [8.6, -2.4, 0]];
const V_VEIAP: V3[] = [[8.9, -2.5, 0], [7.2, -1, 0], [6.1, 1, 0], [5.1, 2.4, 0]];
const V_AORTA: V3[] = [[-0.4, 5.1, 0], [-0.7, 6.4, 0], [-0.8, 9, 0], [0.6, 12.4, 0], [1.6, 16, 0], [1.5, 20, 0], [0.7, 24, 0], [0, 28.5, 0]];
const V_DESCE: V3[] = [[-0.4, 9.6, -0.6], [2.4, 11.2, -0.6], [5.4, 9.8, -0.8], [6.3, 5, -1], [6.2, -2, -1], [6.6, -6, -1.4], [7.6, -8.4, -2.4]];
const OSSO: V3[] = [[-9.3, -30.5, -0.6], [-9, -38, -0.6], [-9, -46, -0.6], [-9.2, -54, -0.6]];

const Coracao: React.FC<{s: number; q: number}> = ({s, q}) => {
	const b = batida(s);
	const e = K * (1 + b * 0.045);
	return (
		<group scale={[e, e, 1]}>
			<Placa pts={CORACAO} z={-2} esp={0.7} c="#5b6fcb" brilho={0.1} />
			{/* fundo do lado esquerdo do coração: sangue com oxigênio */}
			<Placa pts={CAM_E} z={-1.2} esp={0.1} c="#ffb3a0" brilho={0.15} />
			<Placa pts={CORACAO} furos={[CAM_D, CAM_E]} z={-1.1} esp={1.7} c="#c9304a" />
			<Borda pts={CAM_D} raio={0.13} z={0.72} c="#ffb9b0" />
			<Borda pts={CAM_E} raio={0.13} z={0.72} c="#ffe0d2" />
			{/* válvulas abrindo e fechando */}
			{[-2.1, 2.22].map((x) =>
				[-1, 1].map((l) => (
					<group key={x + '' + l} position={[x + l * 0.8, 0.6, 0]} rotation={[0, 0, l * (0.25 + 0.75 * Math.max(0, 1 - b))]}>
						<Caixa p={[-l * 0.32, 0, 0]} t={[0.7, 0.14, 1]} c="#fff0d8" brilho={0.15} />
					</group>
				)),
			)}
			{/* coronárias */}
			<Cano pts={[[-0.1, 4.6, 0.75], [0.2, 3.2, 0.8], [-0.2, 1.8, 0.8], [0.3, 0.2, 0.8], [-0.05, -1.4, 0.8], [0.25, -3, 0.8], [0.5, -4.8, 0.75]]} raio={0.13} c="#ffcf6a" />
			<Cano pts={[[0.2, 0.7, 0.8], [-0.3, 0.3, 0.8], [-0.5, -0.1, 0.8]]} raio={0.09} c="#ffcf6a" />
			<Cano pts={[[4.3, 3.4, 0.75], [4.5, 2, 0.8], [4.2, 0.6, 0.8], [4.2, -1, 0.8], [3.7, -2.4, 0.8], [3.2, -3.6, 0.8], [2, -4.9, 0.75]]} raio={0.12} c="#ffcf6a" />
			<Cano pts={[[-4.4, 2.8, 0.75], [-4.1, 1.2, 0.8], [-4.2, -0.2, 0.8], [-3.5, -1.6, 0.8], [-2.9, -3, 0.8], [-1, -4.6, 0.75]]} raio={0.12} c="#7f95ea" />
			{/* redemoinho dentro das câmaras */}
			{Array.from({length: 22}).map((_, i) => {
				const esq = i % 2;
				const cima = i % 4 < 2;
				const a = q * 0.05 + i * 1.7;
				const r = 0.35 + rnd(i, 4) * 0.75;
				return <Globulo key={i} p={[(esq ? (cima ? 2.3 : 2) : cima ? -2.3 : -1.8) + Math.cos(a) * r, (cima ? 2.4 : -1.9) + Math.sin(a) * r, -0.6]} e={0.3} c={esq ? '#f23a3a' : '#8c1c46'} r={[1 + a, i, 0]} />;
			})}
		</group>
	);
};

// Alvéolo: bolsinha cortada ao meio, com oxigênio dentro.
const geoMeia = new THREE.SphereGeometry(1, 22, 12, 0, Math.PI);
const Alveolo: React.FC<{p: V3; raio: number; q: number; i: number}> = ({p, raio, q, i}) => (
	<group position={p}>
		<mesh geometry={geoMeia} rotation={[0, Math.PI, 0]} scale={raio} material={matD('#ffb8c4', 0.15)} />
		<Toro raio={raio} tubo={0.16} c="#fff0ee" brilho={0.15} />
		{Array.from({length: 7}).map((_, k) => {
			const a = k * 2.4 + q * 0.02 * (k % 2 ? 1 : -1);
			const r = raio * (0.2 + 0.5 * rnd(k, i));
			return <Esf key={k} p={[Math.cos(a) * r, Math.sin(a) * r, -0.1 + Math.sin(q * 0.05 + k) * 0.2]} raio={0.2} c="#7be8ff" brilho={0.7} />;
		})}
	</group>
);
const ALVEOLOS: [V3, number][] = [
	[[9.8, 1, -0.2], 1.45],
	[[14, 2.6, -0.2], 1.2],
	[[14.1, -0.4, -0.2], 1.25],
	[[13.2, -3.4, -0.2], 1.35],
	[[12.8, 5.6, -0.2], 1.3],
	[[10.2, 7.2, -0.4], 1.1],
	[[9.9, -5, -0.4], 0.8],
];
const Pulmoes: React.FC<{s: number; q: number}> = ({s, q}) => {
	const ar = Math.sin(s * 1.5) * 0.5 + 0.5;
	return (
		<group>
			{[PULMAO, PULMAO_E].map((p, i) => (
				<group key={i} position={[0, 0, -0.3 * ar]}>
					<Placa pts={p} z={-3} esp={0.8} c="#d8637a" />
					<Borda pts={p} raio={0.42} z={-1.9} ez={1.6} c="#ffb0b8" />
				</group>
			))}
			{/* traqueia e brônquios */}
			<Cano pts={[[-0.4, 21, -2.4], [-0.4, 12, -2.4]]} raio={1.2} c="#cfe6ee" />
			{Array.from({length: 9}).map((_, i) => (
				<Toro key={i} p={[-0.4, 12.4 + i, -2.4]} r={[Math.PI / 2, 0, 0]} raio={1.22} tubo={0.16} c="#ffffff" />
			))}
			{[1, -1].map((l) => (
				<group key={l}>
					<Cano pts={[[-0.4, 12.4, -2.3], [l * 4, 9.4, -2.2], [l * 8.6, 7, -1.9], [l * 11.6, 3, -1.8], [l * 12.6, -4, -1.8]]} raio={0.5} c="#cfe6ee" />
					{[[8.8, 6.8, 9.4, 8.8], [10, 5.2, 13, 7], [11.4, 3.2, 14.6, 2], [12, 0, 14.6, -2], [11.8, 1.4, 9, -1.4], [12.4, -3, 9.4, -4.4]].map(([a, b, c, d], i) => (
						<Cano key={i} pts={[[l * a, b, -1.9], [l * (a + c) / 2, (b + d) / 2 + 0.2, -1.8], [l * c, d, -1.8]]} raio={0.26} c="#cfe6ee" />
					))}
				</group>
			))}
			{/* pulmão da esquerda da tela: cachos de alvéolos fechados */}
			{Array.from({length: 40}).map((_, i) => {
				const x = -10.4 - rnd(i, 2) * 4;
				const y = -5 + rnd(i, 3) * 12.5;
				return <Esf key={i} p={[Math.max(x, y > 6 ? -12 : -14.4), y, -1.6]} raio={(0.45 + rnd(i, 4) * 0.4) * (1 + ar * 0.08)} c={i % 3 ? '#ff9fae' : '#ffc2c9'} />;
			})}
			{ALVEOLOS.map(([p, r], i) => (
				<Alveolo key={i} p={p} raio={r * (1 + ar * 0.05)} q={q} i={i} />
			))}
			{/* oxigênio atravessando a parede e vindo até você */}
			{s > T.la && s < T.volta1
				? ALVEOLOS.slice(0, 4).map(([p], i) => <Fluxo key={i} pts={[[p[0], p[1], 0.7], [(p[0] + 12.2) / 2, (p[1] + 0.4) / 2 + 0.2, 1.1], [12.2, 0.4, 0.9]]} n={4} q={q + i * 13} vel={0.012} raio={0.15} c="#7be8ff" brilho={0.9} />)
				: null}
		</group>
	);
};

const NEURONIOS: V3[] = [[2.7, 32.9, 0.4], [0.2, 34.9, 0.4], [-2.8, 33.4, 0.4], [-3.3, 30.4, 0.4], [-2, 28.6, 0.6], [3.1, 29.8, 0.4]];
const NO_CEREBRO: V3 = [0, 31.5, 1.8];
const Neuronio: React.FC<{p: V3; aceso: number; i: number; q: number}> = ({p, aceso, i, q}) => {
	const c = aceso > 0.5 ? '#ffd84a' : '#8e5bb8';
	return (
		<group position={p} scale={1 + 0.35 * Math.sin(aceso * Math.PI) + aceso * 0.12} rotation={[0, 0, i]}>
			<Esf raio={0.55} c={c} brilho={aceso > 0.5 ? 0.8 : 0.15} />
			{Array.from({length: 6}).map((_, k) => (
				<group key={k} rotation={[0, 0, (k * Math.PI) / 3]}>
					<Cil p={[0, 0.85, 0]} raio={0.17} topo={0.04} alt={0.9} lados={7} c={c} brilho={aceso > 0.5 ? 0.6 : 0.12} />
				</group>
			))}
			<Esf p={[0, 0, 0.42]} raio={0.24} c={aceso > 0.5 ? '#ffffff' : '#c79be6'} brilho={0.5 + 0.3 * Math.sin(q * 0.2 + i)} />
		</group>
	);
};
const Cabeca: React.FC<{s: number; q: number}> = ({s, q}) => {
	const olhar = Math.sin(q * 0.11) * 0.42; // lendo da esquerda para a direita
	return (
		<group>
			<Placa pts={CEREBRO} z={-2.4} esp={1} c="#e88aa4" brilho={0.1} />
			<Borda pts={CEREBRO} raio={0.55} z={-1.2} c="#ffb7c8" />
			{/* dobras do cérebro */}
			{[1, -1].map((l) =>
				[
					[[0.6, 35.6], [2, 34.6], [1.4, 33.4], [3.2, 33.6], [4.4, 34.6], [5.2, 33.2]],
					[[0.6, 32.4], [2, 31.8], [2.8, 32.6], [4, 31.6], [5.4, 32], [5.8, 30.8]],
					[[0.7, 30.6], [1.8, 29.8], [2.8, 30.6], [4, 29.6], [5, 30]],
					[[0.8, 28.9], [2, 28.6], [3.2, 29], [4.4, 28.8]],
				].map((g, i) => <Cano key={l + '' + i} pts={g.map(([x, y]) => [x * l, y, -1.25] as V3)} raio={0.42} c={i % 2 ? '#ffa9bd' : '#ffc0cd'} />),
			)}
			{/* ligações entre os neurônios, com impulsos */}
			{NEURONIOS.map((n, i) => {
				const m = NEURONIOS[(i + 1) % NEURONIOS.length];
				const pts: V3[] = [[n[0], n[1], 0.1], [(n[0] + m[0]) / 2 + 0.3, (n[1] + m[1]) / 2 + 0.3, 0], [m[0], m[1], 0.1]];
				return (
					<group key={i}>
						<Cano pts={pts} raio={0.09} c="#8e5bb8" />
						{s > T.cerebro - 1.5 ? <Fluxo pts={pts} n={2} q={q + i * 9} vel={0.02} raio={0.14} c="#fff3a0" brilho={1.2} /> : null}
					</group>
				);
			})}
			{NEURONIOS.map((n, i) => (
				<Neuronio key={i} p={n} i={i} q={q} aceso={rampa(s, soltou(i) + 0.35, soltou(i) + 0.6)} />
			))}
			{/* oxigênio saindo de você, célula por célula */}
			{NEURONIOS.map((n, i) => {
				const u = 0.42 + 0.58 * suave(rampa(s, soltou(i), soltou(i) + 0.45));
				if (u <= 0.42 || u >= 1) return null;
				return <Esf key={i} p={[NO_CEREBRO[0] + (n[0] - NO_CEREBRO[0]) * u, NO_CEREBRO[1] + (n[1] - NO_CEREBRO[1]) * u, 2.4 - u]} raio={0.3} c="#7be8ff" brilho={1} />;
			})}
			{/* rosto do boneco: os olhos leem a frase */}
			{[-1, 1].map((l) => (
				<group key={l} position={[l * 3.6, 23.6, -1.6]}>
					<Esf raio={1.35} escala={[1, 1, 0.6]} c="#ffffff" brilho={0.15} />
					<Esf p={[olhar, -0.05, 0.62]} raio={0.72} escala={[1, 1, 0.45]} c="#3a7fb8" />
					<Esf p={[olhar, -0.05, 0.88]} raio={0.36} escala={[1, 1, 0.4]} c="#141a26" />
					<Esf p={[olhar - 0.2, 0.2, 1.02]} raio={0.13} c="#ffffff" brilho={1} />
					<Cano pts={[[-1.4, 1.6, 0.3], [0, 2.05, 0.4], [1.4, 1.6, 0.3]]} raio={0.24} c="#5a2f22" />
				</group>
			))}
			<Cano pts={[[-2.6, 20.6, -1.6], [-1, 19.9, -1.4], [1, 19.9, -1.4], [2.6, 20.6, -1.6]]} raio={0.32} c="#ff8f86" />
		</group>
	);
};

const Osso: React.FC<{s: number; q: number}> = ({s, q}) => (
	<group>
		{/* parede do osso cortada, com o tutano dentro */}
		<Calha pts={OSSO} raio={3.5} c="#e6d3ae" borda="#fff3d8" grossa={0.55} />
		<Calha pts={OSSO} raio={2.75} c="#d9566a" borda="#ff9aa4" grossa={0.2} />
		<Esf p={[-6.8, -28.4, -4]} raio={2.5} c="#f6e8c9" />
		<Esf p={[-11.8, -29, -1]} raio={2} c="#f6e8c9" />
		<Esf p={[-7.4, -55, -1]} raio={2.4} c="#f6e8c9" />
		<Esf p={[-11, -55, -1]} raio={2.4} c="#f6e8c9" />
		{/* malha esponjosa e células-mãe */}
		{Array.from({length: 70}).map((_, i) => {
			const y = -32 - (i / 70) * 21;
			const x = -9 + (rnd(i, 2) - 0.5) * 4.8;
			return <Esf key={i} p={[x, y, -2.5 + Math.abs(x + 9) * 0.55]} raio={0.3 + rnd(i, 4) * 0.35} c={['#ff8b96', '#ffc27a', '#f06f86', '#ffe0a6'][i % 4]} brilho={0.12} />;
		})}
		{[[-10.7, -37.3], [-7.3, -42.2], [-10.8, -42.6], [-7.6, -34.4], [-10.4, -47.5]].map(([x, y], i) => {
			const f = (q * 0.025 + i * 0.37) % 1;
			return (
				<group key={i} position={[x, y, 0]}>
					<Esf raio={0.75 * (1 + 0.08 * Math.sin(q * 0.2 + i))} c="#ffd0da" brilho={0.15} />
					<Esf p={[0.05, 0.05, 0.42]} raio={0.42} c="#b05bb0" brilho={0.15} />
					{/* recém-nascidos saindo */}
					{[0, 0.33, 0.66].map((d, k) => {
						const u = (f + d) % 1;
						const a = i * 2 + k * 2.1;
						return <Globulo key={k} p={[Math.cos(a) * u * 1.6, Math.sin(a) * u * 1.6 + u * 0.8, 0.5]} e={0.36 * Math.sin(u * Math.PI)} c="#e33a48" r={[1.2 + u * 4, a, 0]} />;
					})}
				</group>
			);
		})}
		{/* dois milhões por segundo: a fila que sobe */}
		{s > T.ali - 0.5 && s < T.coracao ? <Corrente pts={[[-10, -52, 0.6], [-8.4, -46, 0.4], [-10, -41, 0.2], [-8, -36, 0.3], [-9.4, -31, 0.2]]} n={46} q={q} vel={0.007} e={0.34} c="#e8323f" espalha={3} z={0} /> : null}
	</group>
);

const Baco: React.FC<{s: number; q: number}> = ({s, q}) => {
	const pega = suave(rampa(s, T.baco + 0.5, T.desmonta));
	const lupa = s > T.baco + 0.5 && s < T.desmonta;
	return (
		<group>
			<Placa pts={BACO} z={-2.2} esp={0.7} c="#e2b2dd" brilho={0.1} />
			<Placa pts={BACO} furos={[BACO_IN]} z={-1.4} esp={1.6} c="#8d3f86" />
			<Borda pts={BACO_IN} raio={0.15} z={0.3} c="#f0c4ea" />
			{Array.from({length: 34}).map((_, i) => {
				const a = i * 2.4;
				const r = Math.sqrt(i / 34);
				return <Esf key={i} p={[11.3 + Math.cos(a) * r * 2.6, -12.2 + Math.sin(a) * r * 3.6, -1.35]} raio={0.3 + rnd(i, 3) * 0.3} c={['#c98ac6', '#f3cdee', '#b56bb4'][i % 3]} />;
			})}
			{/* célula faxineira (macrófago) */}
			<group position={[13 - pega * 0.4, -10.4 + Math.sin(q * 0.08) * 0.12, 0.6]}>
				{Array.from({length: 9}).map((_, i) => {
					const a = (i * Math.PI * 2) / 9;
					return <Esf key={i} p={[Math.cos(a) * 1, Math.sin(a) * 1, -0.1]} raio={0.42 + 0.08 * Math.sin(q * 0.15 + i)} c="#8fe3c2" />;
				})}
				<Esf raio={1.12} escala={[1, 1, 0.7]} c="#a9f0d3" brilho={0.1} />
				<Rosto p={[0, 0.1, 0.8]} e={0.95} humor="feliz" q={q + 40} />
				<Cano pts={[[-0.8, -0.5, 0.4], [-1.3 - pega * 0.3, -0.9, 0.9], [-1.5 - pega * 0.6, -1 - pega * 0.2, 1.2]]} raio={0.24} c="#8fe3c2" />
			</group>
			{lupa ? <Toro p={[10.2, -12.3, 2.6]} raio={1.75 + 0.12 * Math.sin(q * 0.3)} tubo={0.09} c="#ffd23f" brilho={1} /> : null}
			{/* outros glóbulos velhos esperando */}
			{[[9.6, -9.6], [9.4, -15], [12.6, -14.6], [13.4, -13.2]].map(([x, y], i) => <Globulo key={i} p={[x, y + Math.sin(q * 0.06 + i) * 0.15, -0.3]} e={0.5} c="#a5665e" r={[1.3, i, 0]} />)}
		</group>
	);
};

const Recheio: React.FC = React.memo(() => (
	<group>
		{/* corpo cortado: carne no fundo, pele em volta */}
		<Placa pts={CORPO} z={-7} esp={1.4} c="#7c2c40" />
		<Borda pts={CORPO} raio={1.15} z={-4.2} ez={2.4} c="#f0a77f" />
		<Borda pts={CORPO} raio={0.5} z={-1.6} c="#ffd0ae" />
		{/* carne: gomos em tons diferentes, no corpo inteiro */}
		{Array.from({length: 330}).map((_, i) => {
			const y = -58 + (i / 330) * 96;
			const lado = i % 2 ? 1 : -1;
			const perna = y < -30;
			const max = y > 20 ? 8 : y > 13 ? 3.8 : 15;
			const x = perna ? lado * (4.6 + rnd(i, 2) * 8.6) : lado * rnd(i, 2) * max;
			return <Esf key={i} p={[x, y, -5.4]} raio={0.7 + rnd(i, 3) * 0.9} escala={perna ? [0.7, 2.4, 0.5] : [1.2, 0.8, 0.5]} r={[0, 0, (rnd(i, 5) - 0.5) * 0.5]} c={['#8f3448', '#9d3d50', '#6c2437', '#a8485a'][i % 4]} />;
		})}
		{/* braços */}
		{[-1, 1].map((l) => (
			<group key={l}>
				<Cano pts={[[l * 19.6, 6, -3.6], [l * 20.8, -6, -3.6], [l * 22, -16, -3.6], [l * 23, -25, -3.6]]} raio={0.8} c="#f6e8c9" />
				<Cano pts={[[l * 14, 10.6, -2.6], [l * 19, 7.4, -2.6], [l * 21.4, -5, -2.6], [l * 23.4, -24, -2.6]]} raio={0.36} c="#ff5a52" brilho={0.25} />
				<Cano pts={[[l * 13, 9.6, -2.6], [l * 18.4, 5.4, -2.6], [l * 20.2, -6, -2.6], [l * 22.2, -24, -2.6]]} raio={0.36} c="#6d83d6" brilho={0.25} />
			</group>
		))}
		{/* coluna e costelas */}
		{Array.from({length: 26}).map((_, i) => (
			<Caixa key={i} p={[0, 18 - i * 1.75, -4.4]} t={[2.3, 1.25, 1.2]} c={i % 2 ? '#f0dfbd' : '#f8ebcf'} />
		))}
		{[-1, 1].map((l) =>
			Array.from({length: 8}).map((_, i) => <Cano key={l + '' + i} pts={[[l * 1, 11 - i * 2.4, -4.2], [l * 8, 11.6 - i * 2.5, -4], [l * (13.4 + Math.min(i, 2) * 1), 9 - i * 2.5, -3.8], [l * (14.6 + Math.min(i, 2) * 0.6), 7 - i * 2.4, -3.4]]} raio={0.42} c="#ecd9b4" />),
		)}
		{/* bacia */}
		{[-1, 1].map((l) => (
			<Esf key={l} p={[l * 7.6, -25.6, -4.2]} raio={5} escala={[1.15, 0.75, 0.3]} r={[0, 0, l * 0.5]} c="#ecd9b4" />
		))}
		{/* fígado, estômago e intestino */}
		<group position={[0, 0, -1.2]}>
		<Placa pts={FIGADO} z={-2.6} esp={1} c="#a8402f" />
		<Borda pts={FIGADO} raio={0.3} z={-1.5} c="#d0644c" />
		<Placa pts={ESTOMAGO} z={-2.4} esp={1.1} c="#f08c72" />
		<Borda pts={ESTOMAGO} raio={0.3} z={-1.2} c="#ffb79c" />
		<Cano pts={[[-9, -24, -2.4], [-9.6, -18.4, -2.4], [-4, -17.8, -2.3], [4, -18, -2.3], [9.8, -18.8, -2.4], [9.6, -24, -2.4], [6, -26.4, -2.4]]} raio={1.15} c="#e0787a" />
		{[0, 1, 2].map((i) => (
			<Cano key={i} pts={Array.from({length: 9}).map((_, k) => [-6.4 + k * 1.6, -20.6 - i * 2 + (k % 2 ? 0.7 : -0.5), -2.2 + (k % 2) * 0.3] as V3)} raio={0.8} c={i % 2 ? '#ff9d96' : '#ffb3a4'} />
		))}
		</group>
		{/* perna direita da tela: osso fechado; vasos das duas pernas */}
		<Cano pts={[[9, -30, -3], [9, -56, -3]]} raio={1.7} c="#f6e8c9" />
		{[[7, -29.6], [11, -30], [7.6, -56], [10.6, -56]].map(([x, y]) => (
			<Esf key={x + '' + y} p={[x, y, -3]} raio={2.1} c="#f6e8c9" />
		))}
		<Cano pts={[[1.4, -14, -2.8], [1.6, -26, -1.6], [5, -33, -1.4], [6, -45, -1.4], [6.4, -58, -1.4]]} raio={0.5} c="#ff5a52" brilho={0.25} />
		<Cano pts={[[-1, -26, -1.6], [2.4, -30, -1.4], [4.4, -40, -1.4], [4.8, -58, -1.4]]} raio={0.5} c="#6d83d6" brilho={0.25} />
		<Cano pts={[[1.4, -14, -2.8], [0, -28, -1.4], [-4, -40, -1.6], [-4.6, -58, -1.6]]} raio={0.45} c="#ff5a52" brilho={0.25} />
		{/* base da maquete */}
		<Cil p={[0, -64, -4]} raio={27} topo={25} alt={2.6} lados={40} c="#e9c79a" />
		<Cil p={[0, -66, -4]} raio={29} alt={1.6} lados={40} c="#a5643f" />
	</group>
));

const Cenario: React.FC<{s: number; q: number}> = ({s, q}) => {
	return (
		<group>
			<Recheio />
			<Osso s={s} q={q} />
			<Pulmoes s={s} q={q} />
			{/* vasos cortados ao meio */}
			<Calha pts={V_DESCE} raio={1.25} {...VERM} />
			<Corrente pts={V_DESCE} n={18} q={q} vel={0.006} c="#f23a3a" espalha={1.1} />
			<Calha pts={V_CAVA} raio={1.4} {...AZUL} />
			<Corrente pts={V_CAVA} n={44} q={q} vel={0.0035} c="#8c1c46" espalha={1.3} />
			<Calha pts={V_JUGULAR} raio={1.35} {...AZUL} />
			<Corrente pts={V_JUGULAR} n={42} q={q} vel={0.002} c="#8c1c46" espalha={1.2} />
			<Calha pts={V_PULM} raio={1.3} {...AZUL} />
			<Corrente pts={V_PULM} n={12} q={q} vel={0.008} c="#8c1c46" espalha={1} />
			<Calha pts={V_VEIAP} raio={1.15} {...VERM} />
			<Corrente pts={V_VEIAP} n={8} q={q} vel={0.01} c="#f23a3a" espalha={0.8} />
			<Calha pts={V_CAPILAR} raio={0.95} c="#e7a0c0" borda="#ffe1ec" grossa={0.15} />
			<Corrente pts={V_CAPILAR} n={9} q={q} vel={0.003} e={0.5} c="#d8324a" espalha={0.1} z={-0.35} />
			<Calha pts={V_AORTA} raio={1.5} {...VERM} grossa={0.26} />
			<Corrente pts={V_AORTA} n={38} q={q} vel={0.007} c="#f23a3a" espalha={1.4} />
			<Coracao s={s} q={q} />
			<Cabeca s={s} q={q} />
			<Baco s={s} q={q} />
			{/* gancho: glóbulos voando em volta de você */}
			{s < T.nasce + 0.4
				? Array.from({length: 26}).map((_, i) => {
						const y = ((rnd(i, 2) * 18 + q * 0.07 * (0.6 + rnd(i, 6))) % 18) - 10;
						const l = i % 2 ? 1 : -1;
						return <Globulo key={i} p={[l * (2 + rnd(i, 3) * 2.6), y, 1.8 + rnd(i, 4) * 2.4]} e={0.3 + rnd(i, 5) * 0.22} c={i % 3 ? '#f0323a' : '#ff6a5e'} r={[1 + q * 0.04 + i, i, 0]} />;
					})
				: null}
			{/* 120 dias: marcas de volta em torno do coração */}
			{s > T.uma && s < T.velho
				? Array.from({length: 24}).map((_, i) => {
						const a = Math.PI / 2 - (i / 24) * Math.PI * 2;
						const on = rampa(s, T.uma, T.cento + 0.6) * 24 > i;
						return <Pedra key={i} p={[Math.cos(a) * 4.5, Math.sin(a) * 6.6 - 0.2, 2]} raio={on ? 0.22 : 0.12} c={on ? '#ffd23f' : '#fff0d8'} brilho={on ? 1 : 0.2} />;
					})
				: null}
			{/* poeira quente no ar */}
			{Array.from({length: 50}).map((_, i) => (
				<Esf key={i} p={[(rnd(i, 1) - 0.5) * 90, -60 + rnd(i, 2) * 110 + Math.sin(q * 0.01 + i) * 1.5, -14 - rnd(i, 3) * 16]} raio={0.3 + rnd(i, 4) * 0.7} c={i % 2 ? '#a8403f' : '#d9774f'} brilho={0.4} op={0.6} />
			))}
		</group>
	);
};

const Z = 1.8;
const mundo: Mundo = {
	personagem: Gota,
	cenario: Cenario,
	ceu: () => ['#3a1220', '#7a2c2c'],
	luz: () => 1.02,
	trajeto: [
		[0, [0, -0.6, 4]],
		[T.trabalho + 1.6, [0, -0.6, 4]],
		[T.nasce + 0.5, [-9, -39.6, Z]],
		[T.ali + 0.4, [-9, -39.6, Z]],
		[T.milhoes + 1.4, [-8.9, -38.6, Z]],
		[T.cai, [-8, -38.4, Z]],
		[T.cai + 0.7, [-4.4, -32.4, Z]],
		[T.sugado + 0.5, [-3.8, -18, Z]],
		[T.sugado + 1.1, [-6, -5, Z]],
		[T.coracao + 0.1, [-5.4, 1.8, Z]],
		[T.coracao + 0.5, [-2.7, 2.8, Z]],
		[T.empurrao - 0.1, [-2.1, -2.2, Z]],
		[T.empurrao + 0.25, [-2, -2.5, Z]],
		[T.empurrao + 0.7, [-0.2, 4.4, Z]],
		[T.parar, [3, 7.6, Z]],
		[T.pulmoes + 0.3, [9.4, 4.4, Z]],
		[T.la + 0.4, [11.4, 3.2, Z]],
		[T.aperta + 0.6, [12.3, 0.9, Z]],
		[T.vivo + 0.2, [12.2, 0, Z]],
		[T.carregado + 0.4, [10.8, -2.7, Z]],
		[T.volta1, [7.4, -1.2, Z]],
		[T.volta1 + 0.8, [2.8, 2.8, Z]],
		[T.tranco - 0.5, [2.4, -2.2, Z]],
		[T.esquerdo + 0.6, [2.3, -2.5, Z]],
		[T.dispara + 0.2, [0.4, 2.6, Z]],
		[T.aorta + 0.2, [-0.7, 8, Z]],
		[T.onde - 0.4, [1.4, 15, Z]],
		[T.cerebro - 0.2, [0.9, 23.4, Z]],
		[T.cerebro + 0.7, NO_CEREBRO],
		[T.vazio + 0.1, NO_CEREBRO],
		[T.vazio + 0.9, [-6.4, 29, Z]],
		[T.veias, [-6.2, 23.4, Z]],
		[T.veias + 0.9, [-3, 16.6, Z]],
		[T.subindo - 0.4, [-8.8, 5, Z]],
		[T.subindo + 0.9, [-8.4, -9.8, Z]],
		[T.subindo + 1.3, [-6.8, -11.3, Z]],
		[T.novo + 0.1, [-5.9, -7, Z]],
		[T.novo + 1, [-5.4, 1.8, Z]],
		[T.uma - 0.2, [-2.7, 2.8, Z]],
		[T.uma + 1, [-2.1, -2.2, Z]],
		[T.minuto - 0.2, [-1.8, -2.4, Z]],
		[T.faz, [0.3, 3, Z]],
		[T.cento, [2.8, 2.8, Z]],
		[T.velho - 0.6, [2.3, -2.3, Z]],
		[T.velho + 0.2, [-0.3, 6, Z]],
		[T.velho + 0.7, [2.6, 11, Z]],
		[T.velho + 1.4, [6.3, 2, Z]],
		[T.baco + 0.1, [8.4, -10.4, Z]],
		[T.baco + 0.5, [10.2, -12.3, Z]],
		[T.desde, [10.2, -12.3, Z]],
		[T.desde + 1.6, [0, 1, 14]],
		[T.fim, [0, 1, 14]],
	],
	escala: [
		[0, 1.25],
		[T.trabalho + 1.6, 1.25],
		[T.nasce, 1.1],
		[T.nasce + 0.4, 0.3],
		[T.nasce + 0.9, 1.05],
		[T.ali, 1.05],
		[T.sugado + 1, 0.95],
		[T.pulmoes, 0.92],
		[T.la + 1, 0.86],
		[T.carregado, 0.95],
		[T.onde, 1],
		[T.cerebro + 1, 1.05],
		[T.baco, 1.05],
		[T.desmonta, 1],
		[T.construir, 0.8],
		[T.construir + 0.8, 1.1],
		[T.desde + 0.2, 1.1],
		[T.desde + 1.8, 5],
		[T.fim, 5],
	],
	humor: [
		[0, 'feliz'],
		[T.trabalho, 'assustada'],
		[T.nasce, 'feliz'],
		[T.cai, 'assustada'],
		[T.coracao + 0.6, 'tonta'],
		[T.empurrao, 'assustada'],
		[T.la, 'enjoada'],
		[T.gruda, 'feliz'],
		[T.tranco - 0.3, 'assustada'],
		[T.onde, 'feliz'],
		[T.vazio, 'enjoada'],
		[T.novo, 'feliz'],
		[T.velho, 'tonta'],
		[T.baco, 'assustada'],
		[T.construir, 'feliz'],
	],
	estica: [
		[0, 0],
		[T.cai, 0],
		[T.sugado + 0.3, 0.6],
		[T.coracao + 0.3, 0],
		[T.empurrao, -0.4],
		[T.empurrao + 0.4, 0.6],
		[T.pulmoes, 0],
		[T.la + 0.6, 0],
		[T.aperta, 0.75],
		[T.oxi, 0.6],
		[T.gruda + 0.6, 0],
		[T.tranco - 0.2, 0],
		[T.tranco + 0.2, -0.6],
		[T.dispara - 0.2, -0.3],
		[T.dispara + 0.4, 0.7],
		[T.onde, 0.3],
		[T.cerebro + 0.9, 0],
		[T.fim, 0],
	],
	camera: [
		// gancho: você na frente do coração batendo
		[0, [1.6, 0.6, 17], [0, 0.2, 0], 42],
		[T.trabalho + 1.2, [-1.6, 0, 20], [0, 0.4, 0], 42],
		// osso
		[T.trabalho + 1.6, [-1.2, 0.8, 15.5], [0, 0.6, 0], 42, 'g'],
		[T.nasce + 0.5, [1.6, 1.2, 12.5], [0.2, -0.3, 0], 42, 'g'],
		[T.ali, [-1.6, 1.5, 15], [0, -0.2, 0], 42, 'g'],
		[T.milhoes + 1, [1.8, -1.5, 18], [0.2, 0, 0], 43, 'g'],
		// sugado
		[T.cai + 0.6, [1.5, -3, 15], [0.4, 0.8, 0], 44, 'g'],
		[T.sugado + 0.7, [2, -3.5, 16], [0.6, 1.2, 0], 46, 'g'],
		// coração
		[T.sugado + 1.1, [2, -1, 17], [1.2, 0.3, 0], 45, 'g'],
		[T.coracao + 0.1, [-3.4, 1.4, 20], [-3, 0.4, 0], 42],
		[T.coracao + 0.8, [-1.6, 0.6, 21], [-1.2, -0.6, 0], 42],
		[T.empurrao, [0.6, -0.6, 19], [-0.8, -1.4, 0], 42],
		[T.parar, [-2, 0.5, 16], [0.6, -0.6, 0], 44, 'g'],
		// pulmão
		[T.la + 0.2, [10.4, 3, 16], [11.8, 1.6, 0], 42],
		[T.oxi, [13.4, 1.4, 13], [12, 0.5, 0], 42],
		[T.vivo, [11.2, 0.2, 12], [12, 0, 0], 42],
		[T.volta1 - 0.3, [1.5, 1.8, 16], [-0.6, 0, 0], 42, 'g'],
		// coração de novo
		[T.volta1 + 0.4, [4.6, 1, 18], [3.6, 0.6, 0], 42],
		[T.volta1 + 1.3, [2.6, 0.4, 19], [1.4, -0.6, 0], 42],
		[T.esquerdo, [0.6, -2.4, 16], [1.8, -2.6, 0], 42],
		// aorta
		[T.dispara + 0.6, [-1.5, -4, 15], [0.2, 0.8, 0], 45, 'g'],
		[T.onde - 0.4, [1.8, -3, 16], [0, 1, 0], 44, 'g'],
		// cérebro
		[T.cerebro - 0.1, [1, 0.5, 18], [0, 1, 0], 43, 'g'],
		[T.cerebro + 1, [1.4, 31.4, 20], [0, 30.6, 0], 42],
		[T.lendo + 0.5, [-1.6, 30, 24], [0, 29.4, 0], 42],
		[T.entrega + 0.8, [-1, 32.4, 18], [0, 31, 0], 42],
		[T.vazio, [1.4, 31.6, 16.5], [-0.2, 31, 0], 42],
		// veias
		[T.veias, [1.8, 2, 16], [0.4, -0.8, 0], 42, 'g'],
		[T.subindo, [-1.8, 3, 17], [0.6, -1.2, 0], 44, 'g'],
		[T.subindo + 1.3, [1.6, 2, 16], [0.6, 0, 0], 44, 'g'],
		// outra volta
		[T.novo + 0.9, [-3.6, 1.4, 20], [-3.2, 0.4, 0], 42],
		[T.uma + 0.6, [-1.2, 0, 21.5], [-0.4, -1.2, 0], 42],
		[T.cento, [1.8, 0.4, 22.5], [0.2, 0, 0], 42],
		[T.velho + 0.2, [1, -0.6, 18], [0, 0, 0], 43, 'g'],
		[T.velho + 1.4, [-1, 0.6, 17], [0.4, -0.2, 0], 43, 'g'],
		[T.baco + 0.1, [1, 0.6, 16], [1, -0.4, 0], 42, 'g'],
		// baço
		[T.baco + 0.6, [10.2, -10.4, 17], [11.2, -12.2, 0], 42],
		[T.desmonta + 0.3, [12.4, -11.6, 14.5], [11, -12.2, 0], 42],
		[T.construir + 0.4, [10, -11.2, 13], [10.8, -12.3, 0], 42],
		// o corpo inteiro
		[T.desde + 1.8, [8, 6, 120], [0, 4, 0], 44],
		[T.deu + 0.6, [-8, 6, 140], [0, 5.6, 0], 44],
		[T.sentiu + 0.4, [3, 4, 84], [0, 1.6, 0], 42],
		[T.fim, [-3, 4, 70], [0, 1.4, 0], 42],
	],
	pilulas: [
		{texto: 'VOCÊ', de: -1, ate: 2.4, ponto: 'voce', cor: '#ff2a2a'},
		{texto: 'VOCÊ NASCE AQUI', de: T.nasce + 0.8, ate: T.ali - 0.1, ponto: 'voce', cor: '#ff2a2a'},
		{texto: '2 MILHÕES POR SEGUNDO', de: T.milhoes, ate: T.cai, ponto: [-9, -35.2, 1], cor: '#e33a48'},
		{texto: 'LADO DIREITO', de: T.coracao + 0.5, ate: T.empurrao + 0.3, ponto: 'voce', cor: '#6d83d6'},
		{texto: 'ALVÉOLO', de: T.la + 0.3, ate: T.oxi - 0.1, ponto: [9.8, 2.5, 0.2], cor: '#ff9fae'},
		{texto: 'OXIGÊNIO', de: T.oxi, ate: T.vivo - 0.1, ponto: 'voce', cor: '#7be8ff'},
		{texto: 'LADO ESQUERDO', de: T.tranco, ate: T.dispara, ponto: 'voce', cor: '#ff5a52'},
		{texto: 'NEURÔNIO', de: T.entrega, ate: T.vazio, ponto: [2.7, 33.9, 0.4], cor: '#ffd84a'},
		{texto: 'SEM OXIGÊNIO', de: T.vazio + 0.2, ate: T.veias + 0.8, ponto: 'voce', cor: '#8c1c46'},
		{texto: '120 DIAS', de: T.cento, ate: T.velho, ponto: 'voce', cor: '#ffd23f'},
		{texto: 'VELHO DEMAIS', de: T.velho + 0.4, ate: T.baco, ponto: 'voce', cor: '#b0786c'},
		{texto: 'CÉLULA FAXINEIRA', de: T.baco + 0.4, ate: T.desmonta + 0.1, ponto: [12.6, -8.9, 0.6], cor: '#8fe3c2'},
		{texto: 'SEU FERRO', de: T.ferro, ate: T.construir, ponto: 'voce', cor: '#b9c7d6'},
		{texto: 'O PRÓXIMO', de: T.construir + 0.5, ate: T.desde, ponto: 'voce', cor: '#ff2a2a'},
	],
	titulos: [
		{texto: 'VOCÊ É UMA\nGOTA DE SANGUE', de: -1, ate: 4},
		{texto: 'MEDULA\nDO OSSO', de: T.nasce + 0.5, ate: T.cai},
		{texto: 'CORAÇÃO', de: T.sugado + 0.4, ate: T.empurrao + 0.6},
		{texto: 'PULMÕES', de: T.parar, ate: T.carregado},
		{texto: 'CORAÇÃO,\nDE NOVO', de: T.volta1, ate: T.dispara - 0.1},
		{texto: 'AORTA', de: T.dispara, ate: T.onde},
		{texto: 'CÉREBRO', de: T.cerebro, ate: T.vazio},
		{texto: 'VEIAS', de: T.vazio + 0.5, ate: T.novo},
		{texto: '1 VOLTA =\n1 MINUTO', de: T.uma, ate: T.velho},
		{texto: 'BAÇO', de: T.baco, ate: T.desde},
		{texto: 'A VOLTA\nINTEIRA', de: T.deu, ate: T.sentiu - 0.4},
	],
	cta: {de: T.segue - 1.9, pergunta: 'Você sentiu o seu\ncoração? Comenta!'},
};

export const pecaSangue = criarPeca(mundo);

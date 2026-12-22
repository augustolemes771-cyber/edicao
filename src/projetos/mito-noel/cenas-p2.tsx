// mito-noel · parte 2: a versão real (21 a 51 s). Nomes das peças: mn13..mn28.
import React from 'react';
import type {CenaPeca, Pecas} from '../../pecas/peca';
import {
	Aurora, Boneco, COR, Camada, Carimbo, Carro, CidadeAntiga, Colina, Estante, Estrelas, Etiqueta, Folha, Halo, Janela, Jornal, L, LivroAberto, Lua, MaoEscreve, Mesa, Neve, Nuvem, Numero, Pinheiro, Poeira, Poste, Predios, Presente, Quadro, Raios, Sala, Selo, Tique, Vela, eio, eo, mix, rnd, useMito, useUid,
} from '../../pecas/mito';
import {Comitiva, Medalhao, Noel} from './arte';

type P = React.FC<{cena: CenaPeca}>;
const V: React.FC<{t: number; vira?: boolean}> = (p) => <Selo {...p} fase="verdade" />;

// 13. "O Papai Noel já era vermelho": neve de dia, ele chega andando; carimbo VERDADE.
const mn13: P = ({cena}) => {
	const {t, m} = useMito(cena);
	return (
		<Quadro cena={cena} ceu="frio" de={[540, 960, 1]} para={[540, 920, 1.13]} entra="papel" corEntra={COR.creme} tremor={m(0) + 0.1} vinheta={0.35} texto={<><V t={t} vira /><Carimbo tipo="VERDADE" t={t} em={m(0)} x={520} y={450} s={0.78} rot={-7} /></>}>
			<Camada k={0.2}><Raios y={820} giro={t * 8} cor="#fff" opacity={0.16} /><Nuvem x={200} y={380} s={0.8} opacity={0.6} /><Nuvem x={900} y={620} s={0.7} opacity={0.6} /></Camada>
			<Camada k={0.4}><Colina y={960} cor="#a9c8ee" alt={90} semente={4} /><Colina y={1080} cor="#c3dbf6" alt={50} semente={8} /></Camada>
			<Camada k={0.7}><Halo y={900} r={560} cor="#fff" /><Pinheiro x={110} y={1250} s={1.5} /><Pinheiro x={960} y={1220} s={1.7} /><Pinheiro x={280} y={1200} s={0.9} cor="#2f7a72" /><Colina y={1240} cor="#e9f2ff" alt={20} semente={2} /></Camada>
			<Camada>
				<g transform={`translate(${-60 + eo(t / 1.1) * 60} 0)`}>
					<ellipse cx={730} cy={1090} rx={150} ry={190} fill="#a8703a" /><path d="M640 920 Q730 850 800 930 L770 980 H680Z" fill="#7d4f28" /><path d="M770 930 C880 990 890 1180 820 1270 L760 1270 C840 1150 820 1010 770 930Z" fill="#7d4f28" opacity={0.7} />
					<Noel x={530} y={1560} s={1.34} t={t} expressao="alegre" anda={t * 7} bracoD={[80, 84]} bracoE={[130 + Math.sin(t * 9) * 16, 24]} />
				</g>
			</Camada>
			<Camada k={1.4}><Colina y={1410} cor="#8aa6dc" alt={24} semente={9} borda="#e9f2ff" /></Camada>
			<Neve t={t} n={60} />
		</Quadro>
	);
};

// 14. "muito antes disso.": o relógio volta e os retratos do Noel vermelho somem no passado.
const mn14: P = ({cena}) => {
	const {t, dur} = useMito(cena);
	return (
		<Quadro cena={cena} ceu="roxo" de={[540, 940, 1]} para={[540, 900, 1.25]} sai="circulo" corSai={COR.ouro} texto={<V t={t} />}>
			<Camada k={0.2}><Raios y={840} giro={-t * 60} cor={COR.ouro} opacity={0.12} n={22} /></Camada>
			<Camada k={0.6}>
				<g transform="translate(540 840)">
					<circle r={420} fill={COR.tinta} opacity={0.4} cy={14} /><circle r={410} fill={COR.ouro2} /><circle r={376} fill={COR.creme} /><circle r={340} fill="#f8dfae" />
					{Array.from({length: 12}, (_, i) => <rect key={i} x={-9} y={-330} width={18} height={i % 3 ? 34 : 62} rx={6} fill={COR.tinta} transform={`rotate(${i * 30})`} />)}
					<g transform={`rotate(${-t * 240})`}><rect x={-13} y={-200} width={26} height={226} rx={12} fill={COR.tinta} /></g>
					<g transform={`rotate(${-t * 1300})`}><rect x={-8} y={-300} width={16} height={340} rx={8} fill={COR.vermelho} /></g>
					<circle r={24} fill={COR.tinta} />
				</g>
			</Camada>
			<Camada>
				{Array.from({length: 6}, (_, i) => {
					// cada retrato nasce perto da lente e recua em espiral
					const u = (t + 0.55 - i * 0.28) / 1.15;
					if (u <= 0 || u >= 1) return null;
					const e = eo(u);
					const a = i * 2.2 - e * 1.6;
					const r = mix(470, 60, e);
					return <g key={i} opacity={L((1 - u) * 5)}><Medalhao x={540 + Math.cos(a) * r} y={840 + Math.sin(a) * r} s={mix(1.5, 0.16, e)} rot={-u * 40 + i * 9} t={t} sepia={0.25 + u * 0.35} /></g>;
				}).reverse()}
			</Camada>
			<Poeira t={t * 2} n={40} />
		</Quadro>
	);
};

// 15. "Ele nasceu de São Nicolau": vitral e o bispo.
const Vitral: React.FC<{t: number; x: number; s?: number}> = ({t, x, s = 1}) => {
	const id = useUid();
	const c = ['#e2574c', '#f0b23e', '#3f8fd0', '#41a878', '#9a5fc0', '#ef8a4a'];
	return (
		<g transform={`translate(${x} 300) scale(${s})`}>
			<clipPath id={id}><path d="M-190 1000 V150 C-190 20 -80 -60 0 -120 C80 -60 190 20 190 150 V1000Z" /></clipPath>
			<path d="M-216 1020 V150 C-216 4 -96 -84 0 -156 C96 -84 216 4 216 150 V1020Z" fill="#2c1a3c" />
			<g clipPath={`url(#${id})`}>{Array.from({length: 5 * 15}, (_, i) => { const cx = i % 5; const r = Math.floor(i / 5); return <path key={i} d={`M${-190 + cx * 76} ${-130 + r * 76} l${70 + rnd(i) * 10} ${rnd(i + 2) * 18 - 9} l${rnd(i + 4) * 10 - 5} ${72} l-72 4Z`} fill={c[Math.floor(rnd(i * 3 + 1) * 6)]} opacity={0.62 + 0.3 * Math.sin(t * 2 + i)} />; })}</g>
			<circle cy={130} r={92} fill="#2c1a3c" /><circle cy={130} r={78} fill="#ffe39a" />{Array.from({length: 8}, (_, i) => <ellipse key={i} cy={90} rx={15} ry={36} fill={c[i % 6]} transform={`rotate(${i * 45 + t * 10} 0 130)`} />)}
		</g>
	);
};
const mn15: P = ({cena}) => {
	const {t, m} = useMito(cena);
	return (
		<Quadro cena={cena} ceu="roxo" de={[540, 980, 1.05]} para={[540, 900, 1.16]} entra="circulo" corEntra={COR.ouro} texto={<><V t={t} /><Etiqueta nome="SÃO NICOLAU" t={t} em={m(0) - 0.1} y={278} /></>}>
			<Camada k={0.45}><rect x={-400} y={-400} width={1900} height={2400} fill="#43305e" />{Array.from({length: 40}, (_, i) => <rect key={i} x={-300 + (i % 8) * 220 + (Math.floor(i / 8) % 2) * 110} y={-100 + Math.floor(i / 8) * 300} width={206} height={286} rx={8} fill="#4d386b" />)}<Vitral t={t} x={150} s={0.95} /><Vitral t={t + 2} x={930} s={0.95} /><Vitral t={t + 4} x={540} s={1.15} /></Camada>
			<Camada k={0.7}><path d="M540 240 L60 1500 H1020Z" fill="#ffe8b0" opacity={0.16} /><Halo y={860} r={540} /></Camada>
			<Camada>
				<circle cx={540} cy={800} r={236} fill={COR.ouro} opacity={0.35} /><circle cx={540} cy={800} r={214} fill="none" stroke={COR.ouro} strokeWidth={8} />
				<Boneco x={540} y={1710} s={1.5} t={t} roupa="bispo" cor={COR.vermelho} barba="noel" barbaTam={0.86} corBarba="#e9e3da" chapeu="mitra" corChapeu={COR.vermelho} pele="#d9a07a" expressao="sorriso" bracoE={[52, 104]} bracoD={[40, 70]}
					maoD={<g><rect x={-9} y={-330} width={18} height={760} rx={8} fill={COR.ouro2} /><path d="M0 -320 C-6 -440 110 -450 108 -366 C106 -306 40 -314 48 -356" fill="none" stroke={COR.ouro} strokeWidth={22} strokeLinecap="round" /></g>} />
			</Camada>
			<Camada k={1.4}><path d="M-300 1420 H1400 V2400 H-300Z" fill="#2a1b40" /><path d="M-300 1420 H1400" stroke={COR.ouro2} strokeWidth={14} />{[60, 1010].map((x) => <Vela key={x} x={x} y={1430} s={0.9} t={t + x} />)}</Camada>
			<Poeira t={t} n={34} />
		</Quadro>
	);
};

// 16. "um bispo que viveu há 1.700 anos": ele anda pela cidade antiga.
const mn16: P = ({cena}) => {
	const {t, m, dur} = useMito(cena);
	return (
		<Quadro cena={cena} ceu="entardecer" de={[430, 960, 1.04]} para={[620, 940, 1.12]} sai="papel" corSai={COR.papel} texto={<><V t={t} /><Numero valor="1.700" t={t} em={m(0)} y={262} tam={250} sub="ANOS ATRÁS" /></>}>
			<Camada k={0.2}><Halo x={330} y={830} r={620} cor="#ffe7ad" opacity={0.9} /><circle cx={330} cy={830} r={120} fill="#fff3cf" /><Nuvem x={820 + t * 14} y={720} s={0.7} cor="#ffd0b0" opacity={0.6} /></Camada>
			<Camada k={0.35}><rect x={-400} y={960} width={1900} height={400} fill="#4f7fb0" />{Array.from({length: 12}, (_, i) => <rect key={i} x={rnd(i) * 1000 + Math.sin(t * 2 + i) * 20} y={980 + i * 15} width={90 + rnd(i + 3) * 120} height={5} rx={3} fill="#ffe0b0" opacity={0.6} />)}
				<g transform={`translate(${60 + t * 26} ${985 + Math.sin(t * 2) * 5})`}><path d="M-70 0 H70 L46 34 H-46Z" fill="#7a4428" /><path d="M0 -6 V-150 L74 -20Z" fill={COR.creme} /><path d="M-8 -6 V-130 L-54 -20Z" fill="#e6c899" /></g>
			</Camada>
			<Camada k={0.65}><CidadeAntiga y={1200} semente={3} /></Camada>
			<Camada><rect x={-400} y={1270} width={2000} height={900} fill="#c99a66" /><path d="M-400 1270 H1600" stroke="#f0cf98" strokeWidth={14} />
				<Boneco x={mix(330, 660, t / dur)} y={1340} s={0.94} t={t} anda={t * 7} roupa="bispo" cor={COR.vermelho} barba="noel" barbaTam={0.86} corBarba="#e9e3da" chapeu="mitra" corChapeu={COR.vermelho} pele="#d9a07a" olhar={1} bracoE={[20, 30]} bracoD={[44, 60]} maoD={<g><rect x={-9} y={-330} width={18} height={620} rx={8} fill={COR.ouro2} /><path d="M0 -320 C-6 -440 110 -450 108 -366 C106 -306 40 -314 48 -356" fill="none" stroke={COR.ouro} strokeWidth={22} strokeLinecap="round" /></g>} />
			</Camada>
			<Camada k={1.45}><path d="M-300 1430 C200 1390 800 1470 1400 1420 V2400 H-300Z" fill="#6b3f4c" />{[-30, 1090].map((x) => <g key={x} transform={`translate(${x} 1450)`}><rect x={-64} y={-900} width={128} height={1300} fill="#8a5a5c" /><rect x={14} y={-900} width={50} height={1300} fill="#6b3f4c" /><rect x={-92} y={-930} width={184} height={50} rx={8} fill="#a87068" /></g>)}</Camada>
			<Poeira t={t} />
		</Quadro>
	);
};

// 17. "Em 1823": escrivaninha, vela e pena.
const mn17: P = ({cena}) => {
	const {t, m} = useMito(cena);
	const linhas = 7;
	const e = L((t + 0.25) / 1.9) * linhas;
	const li = Math.min(linhas - 1, Math.floor(e));
	const larg = (i: number) => 250 + rnd(i + 5) * 130;
	return (
		<Quadro cena={cena} ceu="oficina" de={[540, 960, 1.02]} para={[520, 1000, 1.14]} entra="papel" corEntra={COR.papel} texto={<><V t={t} /><Numero valor="1823" t={t} em={m(0)} y={262} tam={300} /></>}>
			<Camada k={0.5}><Sala parede="#3d2846" yChao={1000} /><Janela x={870} y={650} t={t} s={0.72} cortina="#8a3a4c" /><Estante x={110} y={560} n={3} w={300} semente={4} /></Camada>
			<Camada k={0.9}><Mesa y={960} cor="#6b3a28" /><Halo x={150} y={860} r={520} cor="#ffb65a" /></Camada>
			<Camada>
				<Vela x={150} y={1100} s={1.05} t={t} />
				<g transform="translate(890 1050)"><path d="M-50 0 C-60 -60 60 -60 50 0 Q0 22 -50 0Z" fill="#22183c" /><rect x={-22} y={-74} width={44} height={36} rx={6} fill="#3b2c5c" /></g>
				<g transform="translate(500 1210) rotate(-3)"><path d="M-300 -240 L280 -250 L330 260 L-340 270Z" fill={COR.tinta} opacity={0.3} transform="translate(10 18)" /><path d="M-300 -240 L280 -250 L330 260 L-340 270Z" fill={COR.creme} />
					{Array.from({length: linhas}, (_, i) => { const w = larg(i); const k = L(e - i); return <path key={i} d={`M-220 ${-180 + i * 56} q16 -22 32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0 t32 0`} stroke={COR.tinta} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={`${w * 1.25 * k} 2000`} opacity={k > 0 ? 0.85 : 0} />; })}
				</g>
				<MaoEscreve x={286 + larg(li) * L(e - li) * 0.98} y={1040 + li * 56 + Math.sin(t * 22) * 9} s={0.9} pena manga="#2f4a66" />
			</Camada>
			<Poeira t={t} />
		</Quadro>
	);
};

// 18. "um poema deu a ele um trenó e renas.": o trenó salta do livro para a lua.
const mn18: P = ({cena}) => {
	const {t, m} = useMito(cena);
	const u = eo((t - 0.35) / 1.5);
	const v = Math.max(0, t - 0.35);
	return (
		<Quadro cena={cena} ceu="noite" de={[540, 1010, 1.12]} para={[540, 930, 1.04]} sai="tinta" corSai={COR.tinta} texto={<V t={t} />}>
			<Camada k={0.15}><Estrelas t={t} ate={1300} n={100} /><Lua x={560} y={620} s={2.5} /></Camada>
			<Camada k={0.4}><Colina y={1150} cor="#33438c" semente={5} /><Nuvem x={130 - t * 20} y={930} s={0.9} cor="#7d8fd6" opacity={0.7} /><Nuvem x={960 - t * 26} y={420} s={0.8} cor="#7d8fd6" opacity={0.55} /></Camada>
			<Camada>
				<path d={`M540 1130 C420 1020 300 940 ${mix(540, 300, u)} ${mix(1130, 720, u)}`} stroke={COR.ouro} strokeWidth={70} opacity={0.14} fill="none" strokeLinecap="round" />
				{Array.from({length: 34}, (_, i) => { const k = (rnd(i) + t * 0.6) % 1; return <circle key={i} cx={540 - k * 230 + Math.sin(i * 4 + t * 3) * 70} cy={1120 - k * 420 + Math.cos(i * 3) * 40} r={4 + rnd(i + 5) * 8} fill={COR.ouro} opacity={(1 - k) * 0.95} />; })}
				<Comitiva x={mix(540, 270, u) + v * 34} y={mix(1110, 700, u) - v * 14} s={mix(0.08, 0.86, u)} rot={mix(-30, -13, u)} t={t} n={3} />
				<Halo x={540} y={1130} r={400} cor="#ffd873" opacity={0.8} />
				<LivroAberto x={540} y={1240} s={0.95} />
			</Camada>
			<Camada k={1.25}><Mesa y={1420} cor="#3a2348" /></Camada>
			<Neve t={t} n={40} />
		</Quadro>
	);
};

// 19. "Depois, o desenhista Thomas Nast": boneco genérico na prancheta.
const mn19: P = ({cena}) => {
	const {t, m} = useMito(cena);
	return (
		<Quadro cena={cena} ceu="oficina" de={[580, 960, 1.02]} para={[500, 940, 1.13]} entra="tinta" corEntra={COR.tinta} texto={<><V t={t} /><Etiqueta nome="THOMAS NAST" sub="DESENHISTA" t={t} em={m(0) - 0.15} y={272} cor={COR.verde2} /></>}>
			<Camada k={0.55}><Sala parede="#31576a" yChao={1300} /><Estante x={930} y={620} n={4} w={330} semente={2} /><Janela x={170} y={860} t={t} s={0.78} cortina="#c9803f" />
				{[[420, 700, -6], [620, 640, 5]].map(([x, y, r], i) => <Folha key={i} x={x} y={y} w={170} h={220} rot={r} ><g style={{filter: 'grayscale(1) sepia(.5)'}}><Noel x={0} y={150} s={0.32} t={0} sombra={false} /></g></Folha>)}
				<Halo x={600} y={880} r={560} cor="#ffcf80" />
			</Camada>
			<Camada><Boneco x={600} y={1640} s={1.36} t={t} roupa="colete" cor2="#6e3b46" cabelo="lado" corCabelo="#3a2a2c" barba="cheia" corBarba="#4a3430" expressao="neutro" olhar={-0.7} olharY={0.9} cabeca={-7} bracoE={[34 + Math.sin(t * 9) * 5, 34 + Math.sin(t * 9) * 8]} bracoD={[24, -40]} maoE={<g transform="rotate(200)"><rect x={-7} y={-20} width={14} height={130} rx={5} fill={COR.ouro} /></g>} /></Camada>
			<Camada k={1.2}>
				<path d="M60 1330 L880 1240 L1010 1700 L-60 1760Z" fill="#8a5636" /><path d="M60 1330 L880 1240 L886 1262 L56 1354Z" fill="#c98a55" />
				<g transform="translate(430 1390) rotate(-6) skewX(-8)"><rect x={-240} y={-90} width={480} height={420} fill={COR.creme} /><path d="M-130 200 C-130 60 -90 -20 0 -20 C90 -20 130 60 130 200" stroke="#6b4a3a" strokeWidth={7} fill="none" /><path d="M-60 -10 C-50 -60 40 -70 60 -20" stroke="#6b4a3a" strokeWidth={7} fill="none" /></g>
				<g transform="translate(860 1250)"><path d="M-46 0 L-36 -110 H36 L46 0Z" fill="#c9674a" /><path d="M8 0 L12 -110 H36 L46 0Z" fill="#98422f" />{[-24, 0, 22].map((x, i) => <rect key={x} x={x - 6} y={-190 + i * 12} width={12} height={100} rx={5} fill={[COR.ouro, COR.verde, COR.vermelho][i]} transform={`rotate(${x * 0.6} ${x} -90)`} />)}</g>
			</Camada>
			<Poeira t={t} />
		</Quadro>
	);
};

const TRACO = 'grayscale(1) sepia(.42) contrast(1.12) brightness(1.12)';
// 20. "passou décadas criando a imagem dele.": as folhas vão se empilhando, o desenho evolui.
const mn20: P = ({cena}) => {
	const {t} = useMito(cena);
	const n = Math.min(6, Math.floor((t + 0.12) / 0.36));
	return (
		<Quadro cena={cena} ceu="oficina" de={[540, 960, 1.14]} para={[540, 950, 1.02]} texto={<V t={t} />} vinheta={0.6}>
			<Camada k={0.8}><rect x={-400} y={-400} width={1900} height={2800} fill="#6b3f2e" />{Array.from({length: 14}, (_, i) => <path key={i} d={`M-400 ${-100 + i * 150} C200 ${-140 + i * 150} 700 ${-60 + i * 150} 1500 ${-110 + i * 150}`} stroke="#532e26" strokeWidth={8} fill="none" />)}</Camada>
			<Camada>
				{Array.from({length: n + 1}, (_, i) => {
					const k = eo((t + 0.12 - i * 0.36) / 0.26);
					const g = i / 6;
					return (
						<g key={i} transform={`translate(0 ${(1 - k) * -900})`}>
							<Folha x={500 + Math.sin(i * 2.1) * 90} y={800 + Math.cos(i * 1.7) * 60} w={600} h={780} rot={(rnd(i + 2) - 0.5) * 22 + (1 - k) * 20} cor={i % 2 ? '#fbe9c6' : COR.creme}>
								<clipPath id={`mn20${i}`}><rect x={-280} y={-370} width={560} height={740} /></clipPath>
								<g clipPath={`url(#mn20${i})`} style={{filter: TRACO}}><Noel x={0} y={620} s={1.12} t={t} fase={i} gordo={g} barbaTam={0.35 + g * 0.65} expressao={i % 2 ? 'alegre' : 'sorriso'} bracoE={[20 + i * 8, 20 + i * 10]} bracoD={[60 - i * 8, 30]} sombra={false} /></g>
							</Folha>
						</g>
					);
				})}
				<MaoEscreve x={610 + Math.sin(t * 13) * 46} y={960 + Math.cos(t * 9) * 60} s={1.05} manga="#fff3df" />
			</Camada>
			<Poeira t={t} />
		</Quadro>
	);
};

// 21 a 24: o desenho ganha cada detalhe falado; na última palavra a tinta vermelha toma o casaco.
const Papel: React.FC = () => (
	<Camada k={0.5}>
		<rect x={-500} y={-500} width={2100} height={3000} fill="#f3deb4" />
		{Array.from({length: 26}, (_, i) => <path key={i} d={`M-500 ${-400 + i * 110} H1600 M${-450 + i * 110} -500 V2500`} stroke="#e2c48e" strokeWidth={4} />)}
	</Camada>
);
// Laço de lápis que circula o detalhe.
const Laco: React.FC<{x: number; y: number; rx: number; ry: number; p: number}> = ({x, y, rx, ry, p}) => (
	<path d={`M${x - rx} ${y + 20} C${x - rx * 1.05} ${y - ry * 1.2} ${x + rx * 0.9} ${y - ry * 1.35} ${x + rx} ${y - 10} C${x + rx * 1.05} ${y + ry * 1.25} ${x - rx * 0.8} ${y + ry * 1.3} ${x - rx * 1.06} ${y - 30} C${x - rx} ${y - ry * 0.8} ${x - rx * 0.4} ${y - ry * 1.2} ${x} ${y - ry * 1.12}`} pathLength={100} strokeDasharray={`${p * 100} 200`} stroke={COR.vermelho} strokeWidth={15} strokeLinecap="round" fill="none" />
);
const mn21: P = ({cena}) => {
	const {t} = useMito(cena);
	const q = Math.sin(t * 15) * Math.exp(-t * 1.6);
	return (
		<Quadro cena={cena} ceu="papel" de={[540, 960, 1.18]} para={[540, 950, 1.04]} vinheta={0.35} base={0.72} texto={<V t={t} />}>
			<Papel />
			<Camada><g transform={`translate(540 940) scale(${1 + q * 0.05} ${1 - q * 0.04}) translate(-540 -940)`} style={{filter: TRACO}}><Noel x={540} y={1690} s={2.2} t={t} gordo={1.1} expressao="alegre" bracoE={[52, -96]} bracoD={[52, -96]} sombra={false} /></g><Laco x={540} y={1050} rx={420} ry={270} p={eo((t - 0.35) / 0.5)} /></Camada>
			<MaoEscreve x={mix(300, 640, eo((t - 0.35) / 0.5))} y={1350} s={0.95} manga="#fff3df" />
		</Quadro>
	);
};
const mn22: P = ({cena}) => {
	const {t} = useMito(cena);
	const b = eo((t - 0.05) / 0.6);
	return (
		<Quadro cena={cena} ceu="papel" de={[540, 900, 1.02]} para={[540, 950, 1.16]} vinheta={0.35} base={0.72} sai="empurra" texto={<V t={t} />}>
			<Papel />
			<Camada><g style={{filter: TRACO}}><Noel x={540} y={2020} s={2.25} t={t} barbaTam={mix(0.3, 1.02, b)} expressao="sorriso" cabeca={Math.sin(t * 6) * 3} sombra={false} /></g></Camada>
			<MaoEscreve x={mix(330, 720, (Math.sin(t * 9) + 1) / 2)} y={mix(900, 1180, b)} s={1.05} manga="#fff3df" />
		</Quadro>
	);
};
// Cabana-oficina no gelo.
const Cabana: React.FC<{t: number; x: number; y: number; s?: number}> = ({t, x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-300} y={-330} width={600} height={330} fill="#8a4a30" />{Array.from({length: 6}, (_, i) => <rect key={i} x={-300} y={-330 + i * 55} width={600} height={8} fill="#5c2f28" />)}
		<rect x={150} y={-330} width={150} height={330} fill={COR.tinta} opacity={0.2} />
		<rect x={150} y={-600} width={84} height={200} fill="#6a5a78" />{[0, 1, 2].map((i) => { const k = (t * 0.5 + i / 3) % 1; return <circle key={i} cx={192 + k * 70} cy={-620 - k * 190} r={24 + k * 46} fill="#dfe9ff" opacity={0.55 * (1 - k)} />; })}
		<path d="M-380 -310 L0 -590 L380 -310 L330 -280 L0 -510 L-330 -280Z" fill={COR.neve} /><path d="M-330 -290 L0 -520 L330 -290Z" fill="#6b3428" /><path d="M0 -590 L380 -310 L330 -280 L0 -510Z" fill={COR.neve2} />
		{[-200, 200].map((wx) => <g key={wx}><rect x={wx - 66} y={-220} width={132} height={120} rx={10} fill="#ffd36b" /><circle cx={wx} cy={-160} r={130} fill="#ffd36b" opacity={0.18} /><path d={`M${wx} -220 V-100 M${wx - 66} -160 H${wx + 66}`} stroke="#5c2f28" strokeWidth={10} /><rect x={wx - 80} y={-104} width={160} height={24} rx={12} fill={COR.neve} /></g>)}
		<path d="M-64 0 V-170 Q0 -240 64 -170 V0Z" fill={COR.vermelho} /><path d="M10 0 V-204 Q46 -194 64 -170 V0Z" fill={COR.vermelho2} /><circle cx={36} cy={-90} r={9} fill={COR.ouro} />
		<g transform="translate(0 -350)"><rect x={-140} y={-44} width={280} height={84} rx={12} fill={COR.creme} /><text textAnchor="middle" y={26} fontFamily="Anton" fontSize={64} fill={COR.vermelho}>OFICINA</text></g>
	</g>
);
const mn23: P = ({cena}) => {
	const {t} = useMito(cena);
	return (
		<Quadro cena={cena} ceu="aurora" de={[540, 960, 1]} para={[500, 1000, 1.18]} entra="empurra" sai="faixas" corSai={COR.vermelho} texto={<V t={t} />}>
			<Camada k={0.15}><Estrelas t={t} /><g transform="translate(0 -40)"><Aurora t={t} /></g></Camada>
			<Camada k={0.4}><path d="M-300 1130 L-60 800 L120 1010 L330 740 L560 1040 L800 780 L1000 1000 L1300 720 V1500 H-300Z" fill="#6f93d2" /><path d="M330 740 L560 1040 L440 1100 L390 960Z M800 780 L1000 1000 L880 1060Z M-60 800 L120 1010 L20 1050Z" fill="#4b6cb4" /><path d="M330 740 L262 830 L310 812 L346 846 L396 826Z M800 780 L730 860 L780 846 L818 872 L872 858Z" fill="#fff" /></Camada>
			<Camada k={0.7}><Colina y={1150} cor="#a9c4f0" alt={30} semente={3} /><Pinheiro x={90} y={1210} s={1.1} /><Pinheiro x={1010} y={1200} s={1.2} /></Camada>
			<Camada><Colina y={1270} cor="#d5e4fb" alt={16} semente={7} /><Halo x={480} y={1100} r={460} cor="#ffd36b" opacity={0.5} /><Cabana t={t} x={470} y={1280} s={1.02} />
				<g transform="translate(880 1330)"><rect x={-20} y={-420} width={40} height={430} rx={16} fill="#fff" />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M-20 ${-30 - i * 84} L20 ${-66 - i * 84} V${-30 - i * 84} L-20 ${6 - i * 84}Z`} fill={COR.vermelho} />)}<circle cy={-440} r={38} fill={COR.ouro} /><g transform="translate(-10 -330) rotate(-5)"><path d="M-150 -44 H120 L160 0 L120 44 H-150Z" fill={COR.madeira} /><text x={-10} textAnchor="middle" y={20} fontFamily="Anton" fontSize={54} fill={COR.creme} textLength={236}>POLO NORTE</text></g></g>
				<Boneco x={200} y={1370} s={0.72} t={t} crianca roupa="tunica" cor="#2f9e6b" cor2={COR.vermelho} chapeu="gorro" corChapeu="#2f9e6b" corCabelo="#c9803f" expressao="alegre" bracoE={[24, 20]} bracoD={[130 + Math.sin(t * 12) * 20, 10]} />
				<Presente x={690} y={1370} s={0.62} cor={COR.vermelho} /><Presente x={330} y={1375} s={0.5} cor={COR.azul} />
			</Camada>
			<Camada k={1.4}><Colina y={1420} cor="#7d9add" alt={20} semente={4} borda="#e9f2ff" /></Camada>
			<Neve t={t} n={70} />
		</Quadro>
	);
};
const mn24: P = ({cena}) => {
	const {t, m} = useMito(cena);
	const r = eio((t - m(0) + 0.15) / 0.55);
	const id = useUid();
	const raio = r * 1150;
	const noel = {x: 540, y: 1640, s: 1.5, t, expressao: 'alegre' as const, bracoE: [58, -100] as [number, number], bracoD: [58, -100] as [number, number]};
	return (
		<Quadro cena={cena} ceu="papel" de={[540, 960, 1.02]} para={[540, 910, 1.16]} entra="faixas" corEntra={COR.vermelho} sai="papel" corSai="#f8ebcf" vinheta={0.35} base={0.72} texto={<V t={t} />}>
			<Papel />
			<Camada k={0.6}><g opacity={r}><Raios y={860} giro={t * 14} cor={COR.vermelho} opacity={0.3} /><Halo y={860} r={620} cor="#fff" opacity={0.7} /></g></Camada>
			<Camada>
				<g style={{filter: TRACO}}><Noel {...noel} /></g>
				<clipPath id={id}><circle cx={540} cy={1080} r={raio} /></clipPath>
				<g clipPath={`url(#${id})`}><Noel {...noel} /></g>
				{r > 0 && r < 1 && Array.from({length: 20}, (_, i) => <circle key={i} cx={540 + Math.cos(i * 0.314) * raio * 0.72} cy={1080 + Math.sin(i * 0.314) * raio * 0.72} r={(16 + rnd(i) * 30) * (1 - r)} fill={COR.vermelho} />)}
			</Camada>
		</Quadro>
	);
};

// 25. "Em 1927": rua e jornaleiro.
const mn25: P = ({cena}) => {
	const {t, m} = useMito(cena);
	return (
		<Quadro cena={cena} ceu="dia" de={[600, 970, 1.02]} para={[500, 940, 1.12]} entra="papel" corEntra="#f8ebcf" vinheta={0.35} texto={<><V t={t} /><Numero valor="1927" t={t} em={m(0)} y={262} tam={320} /></>}>
			<Camada k={0.2}><Nuvem x={180 + t * 16} y={640} s={0.8} /><Nuvem x={900 + t * 12} y={560} s={0.6} /></Camada>
			<Camada k={0.45}><Predios y={1300} cor="#a5b9cc" alt={520} semente={8} luz="#e8f4fb" /></Camada>
			<Camada k={0.7}><Predios y={1300} cor="#b9705a" alt={400} semente={3} n={6} luz="#ffe9b8" /></Camada>
			<Camada><rect x={-400} y={1240} width={1900} height={1000} fill="#6d6a86" /><rect x={-400} y={1240} width={1900} height={18} fill="#a9a6c2" /><Poste x={940} y={1250} s={0.9} /><Carro x={1200 - t * 210} y={1270} s={0.62} cor="#2f6b5e" t={t} />
				<Boneco x={360} y={1500} s={1.42} t={t} crianca roupa="colete" cor2="#5a6a8a" chapeu="boina" corChapeu="#5a6a8a" corCabelo="#a8602c" expressao="alegre" fala olhar={0.5} bracoD={[150 + Math.sin(t * 10) * 14, 10]} bracoE={[20, 90]} maoD={<g transform="rotate(-12)"><rect x={-90} y={-130} width={180} height={140} fill="#f8ebcf" /><path d="M-74 -104 H74 M-74 -90 H74" stroke={COR.tinta} strokeWidth={9} /><rect x={-74} y={-72} width={64} height={66} fill="#c9a877" /><path d="M6 -62 H74 M6 -42 H74 M6 -22 H60" stroke="#8f7a5c" strokeWidth={7} /></g>} />
				<g transform="translate(610 1400)">{[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x={-100 + (i % 2) * 8} y={-34 - i * 30} width={200} height={32} rx={5} fill={i % 2 ? '#e6d2a8' : '#f8ebcf'} /><rect x={-100 + (i % 2) * 8} y={-14 - i * 30} width={200} height={6} fill="#bfa67c" /></g>)}</g>
			</Camada>
			<Camada k={1.4}><path d="M-300 1420 H1400 V2400 H-300Z" fill="#3a3350" /><path d="M-300 1420 H1400" stroke="#8f8bb0" strokeWidth={14} /></Camada>
		</Quadro>
	);
};

// 26. "o jornal The New York Times já dizia": o jornal chega girando (nome em fonte comum).
const mn26: P = ({cena}) => {
	const {t, dur} = useMito(cena);
	const k = eo(t / 0.5);
	return (
		<Quadro cena={cena} ceu="oficina" de={[540, 940, 1]} para={[540, 860, 1.14]} tremor={0.36} texto={<V t={t} />}>
			<Camada k={0.4}><Raios y={820} giro={t * 16} opacity={0.13} n={20} /></Camada>
			<Camada k={0.7}>{[[170, 640, -24], [930, 760, 18], [160, 1220, 14], [900, 1240, -12]].map(([x, y, r], i) => <g key={i} opacity={0.55}><Folha x={x} y={y + t * 20} w={300} h={400} rot={r + t * 4} linhas={8} cor="#e6d2a8" /></g>)}</Camada>
			<Camada><Halo r={640} y={820} /><Jornal x={540} y={840 + (1 - k) * 300} s={mix(0.1, 1.04, k)} rot={-3 + (1 - k) * -540 + t * 1} nome="THE NEW YORK TIMES" manchete={['PAPAI NOEL:', 'SEMPRE IGUAL']}><g style={{filter: 'grayscale(.75) sepia(.35)'}}><Noel x={-10} y={420} s={0.86} t={t} sombra={false} /></g></Jornal></Camada>
			<Camada k={1.4}><Mesa y={1440} cor="#4c2a34" /></Camada>
			<Poeira t={t} />
		</Quadro>
	);
};

// 27. "que o Papai Noel vinha sempre igual:": fila de Noéis idênticos marchando.
const mn27: P = ({cena}) => {
	const {t} = useMito(cena);
	const a = t * 7.5;
	return (
		<Quadro cena={cena} ceu="frio" de={[620, 960, 1.04]} para={[460, 930, 1.1]} vinheta={0.35} texto={<V t={t} />}>
			<Camada k={0.4}><Predios y={1200} cor="#7f9fd0" alt={480} semente={6} luz="#ffeec2" t={t} /></Camada>
			<Camada k={0.6}><Colina y={1150} cor="#c3dbf6" alt={14} semente={2} />{[0, 1, 2, 3, 4, 5, 6].map((i) => <Noel key={i} x={-140 + i * 205 - ((t * 60) % 205)} y={1210} s={0.52} t={t} anda={a} bracoE={[20 + Math.sin(a) * 16, 20]} bracoD={[20 - Math.sin(a) * 16, 20]} />)}</Camada>
			<Camada><Colina y={1285} cor="#e9f2ff" alt={10} semente={5} />{[0, 1, 2, 3, 4].map((i) => <Noel key={i} x={-210 + i * 330 + ((t * 80) % 330)} y={1370} s={0.92} t={t} anda={a} bracoE={[24 + Math.sin(a) * 18, 24]} bracoD={[24 - Math.sin(a) * 18, 24]} />)}</Camada>
			<Camada k={1.4}><Colina y={1430} cor="#7d9add" alt={16} semente={9} borda="#e9f2ff" /></Camada>
			<Neve t={t} n={60} />
		</Quadro>
	);
};

// 28. "roupa vermelha e bigode branco.": ficha com dois tiques.
const mn28: P = ({cena}) => {
	const {t, m, mola} = useMito(cena);
	const chip = (x: number, y: number, txt: string, k: number, w: number) => (
		<g transform={`translate(${x} ${y}) scale(${k})`}><rect x={-w / 2} y={-52} width={w} height={112} rx={24} fill={COR.papel2} /><rect x={-w / 2} y={-60} width={w} height={108} rx={24} fill={COR.creme} /><text textAnchor="middle" y={22} x={44} fontFamily="Anton" fontSize={72} fill={COR.tinta}>{txt}</text><Tique x={-w / 2 + 66} y={-6} s={0.68} p={k} /></g>
	);
	return (
		<Quadro cena={cena} ceu="verde" de={[540, 960, 1]} para={[540, 900, 1.14]} entra="corte" sai="circulo" corSai={COR.vermelho} texto={<V t={t} />}>
			<Camada k={0.2}><Raios giro={t * 10} opacity={0.12} /></Camada>
			<Camada k={0.6}><Halo y={900} r={660} /></Camada>
			<Camada><Noel x={540} y={1770} s={1.62} t={t} expressao="alegre" cabeca={Math.sin(t * 5) * 3} bracoE={[36, 118]} bracoD={[36, 118]} /></Camada>
			<Camada k={1.15}>{chip(330, 390, 'ROUPA', mola(m(0), 230, 14), 380)}{chip(740, 390, 'BIGODE', mola(m(1), 230, 14), 400)}</Camada>
			<Camada k={1.4}><path d="M-300 1430 C200 1380 900 1380 1400 1430 V2400 H-300Z" fill="#123a3a" /></Camada>
			<Neve t={t} n={30} />
		</Quadro>
	);
};

export const pecasP2: Pecas = {mn13, mn14, mn15, mn16, mn17, mn18, mn19, mn20, mn21, mn22, mn23, mn24, mn25, mn26, mn27, mn28};

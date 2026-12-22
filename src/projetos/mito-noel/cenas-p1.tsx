// mito-noel · parte 1: o mito (0 a 21 s). Nomes das peças: mn01..mn12.
import React from 'react';
import type {CenaPeca, Pecas} from '../../pecas/peca';
import {
	Balao, Boneco, COR, Camada, Carimbo, Carro, Colina, Cortina, Estrelas, Globo, Halo, Janela, L, LataTinta, Neve, Numero, Pinheiro, Plateia, Poeira, Poste, Predios, Quadro, Quadro3, Raios, Rolo, Sala, Sanefa, Selo, Titulo, claro, eio, eo, escuro, mix, rnd, useMito,
} from '../../pecas/mito';
import {AZUL, Cabide, Garrafa, MARROM, Noel, NoelPintado, VERDE} from './arte';

type P = React.FC<{cena: CenaPeca}>;

// Borda de tinta na vertical: tudo à direita de x está pintado.
const direitaDe = (x: number, t: number) => {
	let d = `M1500 -200 L${x} -200`;
	for (let i = 0; i <= 14; i++) d += ` Q${x + (i % 2 ? 34 : -34) + Math.sin(t * 6 + i) * 8} ${-130 + i * 150} ${x + Math.sin(i * 2.3) * 20} ${-60 + i * 150}`;
	return `${d} L1500 2200Z`;
};
// Borda de tinta escorrendo: tudo acima de y está pintado.
const acimaDe = (y: number) => {
	let d = `M-200 -400 L-200 ${y}`;
	for (let i = 0; i < 16; i++) {
		const x = -200 + i * 94;
		const h = 30 + rnd(i + 4) * 90;
		d += ` C${x + 14} ${y} ${x + 14} ${y + h} ${x + 46} ${y + h} S${x + 80} ${y} ${x + 94} ${y}`;
	}
	return `${d} L1400 -400Z`;
};

// 1. Gancho: o Noel meio verde, meio vermelho, com o rolo no meio do caminho. É também o último quadro do vídeo.
export const Gancho: P = ({cena}) => {
	const {t, dur} = useMito(cena);
	const x = 545 - eio(t / dur) * 230;
	return (
		<Quadro cena={cena} ceu="noite" de={[540, 940, 1]} para={[520, 1000, 1.14]} sai="empurra" entra="empurra"
			texto={<><Selo t={t} fase="mito" /><Titulo ja t={t} y={268} linhas={[{t: 'QUEM PINTOU O NOEL', tam: 112}, {t: 'DE VERMELHO?', tam: 146, caixa: COR.vermelho, cor: '#fff'}]} /></>}>
			<Camada k={0.2}><Estrelas t={t} /><Raios y={900} giro={t * 7} opacity={0.1} cor={COR.ouro} /></Camada>
			<Camada k={0.4}><Colina y={1060} cor="#4c5cb0" alt={60} semente={3} /><Pinheiro x={90} y={1130} s={0.9} cor="#2a4a80" /><Pinheiro x={980} y={1110} s={1.05} cor="#2a4a80" /></Camada>
			<Camada k={0.65}><Halo y={980} r={680} cor="#ffc26a" /><Colina y={1220} cor="#8ea4e0" alt={50} semente={6} /><Pinheiro x={-20} y={1330} s={1.5} cor="#1f5560" /><Pinheiro x={1100} y={1300} s={1.5} cor="#1f5560" /></Camada>
			<Camada>
				<NoelPintado x={540} y={1870} s={1.62} t={t} area={direitaDe(x, t)} expressao="surpreso" olhar={-0.5} olharY={0.5} bracoE={[34, 116]} bracoD={[34, 116]} />
				<Rolo x={x - 20} y={1330 + Math.sin(t * 7) * 46} s={0.95} rot={-8} />
			</Camada>
			<Camada k={1.4}><Colina y={1420} cor="#5a6cba" alt={26} semente={9} borda="#7f92d8" /></Camada>
			<Neve t={t} n={50} />
		</Quadro>
	);
};
const mn01 = Gancho;

// 2. "por causa da Coca-Cola": a garrafa gigante cai no meio da cena; o Noel aponta.
const mn02: P = ({cena}) => {
	const {t, mola} = useMito(cena);
	const k = mola(0.05, 220, 13);
	return (
		<Quadro cena={cena} ceu="vermelho" de={[560, 940, 1.02]} para={[590, 880, 1.16]} entra="empurra" tremor={0.18} sai="circulo" texto={<Selo t={t} fase="mito" />}>
			<Camada k={0.2}><Raios x={640} y={820} giro={t * 12} opacity={0.2} /></Camada>
			<Camada k={0.5}>{Array.from({length: 22}, (_, i) => <circle key={i} cx={rnd(i) * 1200 - 60} cy={1700 - ((t * (160 + rnd(i) * 200) + rnd(i + 9) * 1700) % 1700)} r={12 + rnd(i + 4) * 34} fill="none" stroke={COR.creme} strokeWidth={6} opacity={0.35} />)}</Camada>
			<Camada><Halo x={680} y={860} r={560} /><Garrafa x={730} y={1430 - (1 - k) * 1400} s={1.72} rot={6 - (1 - k) * 20} t={t} /></Camada>
			<Camada k={1.15}><Noel x={280} y={1650} s={1.2} t={t} expressao="convencido" olhar={1} cabeca={-4} bracoD={[112, -6]} bracoE={[34, 60]} /></Camada>
			<Camada k={1.4}><path d={`M-300 1440 Q120 ${1380 + Math.sin(t * 3) * 14} 540 1430 T1400 1410 V2400 H-300Z`} fill={COR.vermelho2} /><path d={`M-300 1440 Q120 ${1380 + Math.sin(t * 3) * 14} 540 1430 T1400 1410`} stroke="#ff8d70" strokeWidth={12} fill="none" /></Camada>
		</Quadro>
	);
};

// 3. "Te contaram isso, né?": o tio conta para a criança; a série entra carimbada.
const mn03: P = ({cena}) => {
	const {t, m, mola} = useMito(cena);
	return (
		<Quadro cena={cena} ceu="oficina" de={[540, 960, 1]} para={[540, 930, 1.12]} entra="circulo" sai="tinta" tremor={m(0) + 0.1}
			texto={<><Selo t={t} fase="mito" /><Titulo t={t} y={268} linhas={[{t: 'TE CONTARAM', tam: 128, em: 0.12}, {t: 'ERRADO', tam: 178, em: m(0), caixa: COR.vermelho, cor: '#fff'}]} /></>}>
			<Camada k={0.6}><Sala parede="#6d3150" padrao="losango" yChao={1300} /><Janela x={130} y={760} t={t} s={0.86} cortina="#c9603f" /><Halo x={840} y={1000} r={520} /></Camada>
			<Camada>
				<Balao x={610} y={830} w={440} h={300} s={0.94} p={mola(0.12)} bico={-1}>
					<Garrafa x={-104} y={112} s={0.36} t={t} /><path d="M-22 -10 h44 M-22 14 h44" stroke={COR.tinta} strokeWidth={13} strokeLinecap="round" />
					<g transform="translate(116 0)"><Noel x={0} y={232} s={0.38} t={t} sombra={false} /></g>
				</Balao>
				<Boneco x={250} y={1660} s={1.12} t={t} roupa="sueter" cor="#3b6fb5" cor2="#e0a13a" cabelo="careca" corCabelo="#6b4a3a" barba="bigode" corBarba="#6b4a3a" gordo={0.55} fala oculos olhar={1} cabeca={5} bracoD={[70, 62]} bracoE={[20, 20]} />
				<Boneco x={770} y={1560} s={1.3} t={t} fase={1} crianca roupa="camisa" cor="#e6a23c" cor2="#7a3f6e" cabelo="cachos" corCabelo="#3a2230" pele="#c98a62" expressao="surpreso" olhar={-1} olharY={-0.7} cabeca={-6} bracoE={[40, 90]} bracoD={[40, 90]} />
			</Camada>
			<Camada k={1.35}><path d="M-300 1420 C0 1360 1000 1360 1400 1420 V2400 H-300Z" fill="#432038" /><path d="M-300 1420 C0 1360 1000 1360 1400 1420" stroke="#a85a4a" strokeWidth={14} fill="none" /></Camada>
			<Poeira t={t} />
		</Quadro>
	);
};

// 4. "A história é assim.": teatro, a cortina abre.
const mn04: P = ({cena}) => {
	const {t, dur} = useMito(cena);
	const a = eio((t - 0.1) / 0.75);
	return (
		<Quadro cena={cena} ceu="teatro" de={[540, 960, 1]} para={[540, 860, 1.25]} entra="tinta" texto={<><Selo t={t} fase="mito" /><Titulo t={t} y={400} linhas={[{t: 'ERA UMA VEZ...', tam: 132, em: 0.3, cor: COR.ouro}]} /></>}>
			<Camada k={0.4}><Colina y={940} cor="#27336b" semente={2} /><Estrelas t={t} ate={900} /><Colina y={1090} cor="#4a5aa8" semente={5} alt={50} />{[120, 330, 780, 960].map((x, i) => <Pinheiro key={x} x={x} y={1180 + (i % 2) * 20} s={1.1} />)}</Camada>
			<Camada k={0.8}><rect x={-300} y={1170} width={1700} height={900} fill="#7a4428" />{Array.from({length: 13}, (_, i) => <path key={i} d={`M${540 + (i - 6) * 110} 1170 L${540 + (i - 6) * 260} 1900`} stroke="#4f2a22" strokeWidth={8} />)}</Camada>
			<Camada><path d="M540 -300 L200 1270 H880Z" fill="#fff0c0" opacity={0.2} /><ellipse cx={540} cy={1270} rx={340} ry={50} fill="#fff0c0" opacity={0.35} /><Noel x={540} y={1275} s={0.95 + 0.03 * Math.sin(t * 3)} t={t} cor={VERDE} expressao="alegre" bracoE={[40 + 60 * a, 30]} bracoD={[40 + 60 * a, 30]} /></Camada>
			<Camada k={1.15}><Cortina abre={a} t={t} /></Camada>
			<Camada k={1.2}><Sanefa y={56 - 30 * L(t / dur)} /></Camada>
			<Camada k={1.5}><Plateia t={t} y={1440} /></Camada>
		</Quadro>
	);
};

// 5. "Antes, o bom velhinho usava": camarim, o Noel escolhe entre três casacos.
const mn05: P = ({cena}) => {
	const {t} = useMito(cena);
	return (
		<Quadro cena={cena} ceu="oficina" de={[600, 960, 1.1]} para={[470, 930, 1.12]} texto={<Selo t={t} fase="mito" />}>
			<Camada k={0.6}><Sala parede="#2f5a5c" yChao={1320} /><Halo x={300} y={760} r={560} />
				<Quadro3 x={250} y={820} w={330} h={640} fundo="#9cc9d6"><path d="M-160 -320 L40 -320 L-160 200Z" fill="#fff" opacity={0.35} /><Noel x={20} y={470} s={0.9} t={t} vira cor="#e7dcc6" expressao="desconfiado" olhar={-0.6} /></Quadro3>
				{[-200, -100, 0, 100, 200].map((dx) => [-1].map((s) => <circle key={dx} cx={250 + dx * 0.9} cy={410} r={20} fill="#fff1b8" opacity={0.7 + 0.3 * Math.sin(t * 9 + dx)} />))}
			</Camada>
			<Camada k={0.85}>
				<path d="M560 560 H1130 M590 560 V1400 M1100 560 V1400" stroke="#c9d3e6" strokeWidth={16} strokeLinecap="round" />
				{[VERDE, MARROM, AZUL].map((c, i) => <Cabide key={c} x={690 + i * 165} y={630} s={0.98} cor={c} rot={Math.sin(t * 3 + i) * 3.4} />)}
			</Camada>
			<Camada k={1.1}><Noel x={440} y={1690} s={1.18} t={t} cor="#e7dcc6" expressao="desconfiado" olhar={1} olharY={-0.2} cabeca={6 * Math.sin(t * 2.4)} bracoD={[96, 14]} bracoE={[26, 128]} /></Camada>
			<Camada k={1.4}><path d="M-300 1410 H1400 V2400 H-300Z" fill="#3b2032" /><path d="M-300 1410 H1400" stroke="#8a5636" strokeWidth={20} /></Camada>
			<Poeira t={t} />
		</Quadro>
	);
};

// 6. "verde, marrom, azul.": três painéis, um por palavra.
const mn06: P = ({cena}) => {
	const {t, m, mola} = useMito(cena);
	const it: [string, string, 'alegre' | 'desconfiado' | 'sorriso'][] = [[VERDE, '#bfe3b4', 'sorriso'], [MARROM, '#f0cf96', 'desconfiado'], [AZUL, '#b9d7f5', 'alegre']];
	return (
		<Quadro cena={cena} ceu="roxo" de={[540, 950, 1]} para={[540, 930, 1.1]} sai="faixas" corSai={COR.ouro} texto={<Selo t={t} fase="mito" />}>
			<Camada k={0.2}><Raios giro={t * 10} opacity={0.08} /></Camada>
			{it.map(([c, f, e], i) => {
				const k = i === 0 ? 1 : mola(m(i), 190, 15);
				const pop = Math.exp(-Math.max(0, t - m(i)) * 7) * (t >= m(i) ? 1 : 0);
				const x = 215 + i * 325;
				return (
					<Camada key={c} k={0.95 + i * 0.05}>
						<g transform={`translate(${x} ${840 + (1 - k) * 1500}) scale(${1 + pop * 0.05})`}>
							<clipPath id={`mn06${i}`}><rect x={-152} y={-520} width={304} height={1200} rx={34} /></clipPath>
							<rect x={-166} y={-534} width={332} height={1240} rx={44} fill={COR.creme} />
							<g clipPath={`url(#mn06${i})`}>
								<rect x={-160} y={-530} width={320} height={1220} fill={f} />
								<Raios x={0} y={-60} giro={-t * 14} opacity={0.4} cor="#fff" n={12} />
								<Noel x={0} y={720} s={1.12} t={t} fase={i} cor={c} expressao={e} olhar={Math.sin(t * 2 + i)} cabeca={Math.sin(t * 5 + i) * 4} bracoE={[16, 10]} bracoD={[16, 10]} />
							</g>
						</g>
					</Camada>
				);
			})}
		</Quadro>
	);
};

// 7. "Aí, em 1931": a cidade, o ano rola.
const mn07: P = ({cena}) => {
	const {t, m, dur} = useMito(cena);
	return (
		<Quadro cena={cena} ceu="entardecer" de={[500, 980, 1.02]} para={[580, 930, 1.12]} entra="faixas" corEntra={COR.ouro} texto={<><Selo t={t} fase="mito" /><Numero valor="1931" t={t} em={m(0)} y={262} tam={330} /></>}>
			<Camada k={0.25}><Halo x={760} y={900} r={620} cor="#ffe0a0" opacity={0.9} /><circle cx={760} cy={900} r={130} fill="#fff0c0" /></Camada>
			<Camada k={0.4}><Predios y={1330} cor="#a2486e" alt={560} semente={2} t={t} luz="#ffb27a" /></Camada>
			<Camada k={0.7}><Predios y={1330} cor="#5f2c62" alt={400} semente={5} t={t} n={7} /></Camada>
			<Camada><rect x={-400} y={1290} width={1900} height={900} fill="#34204a" /><rect x={-400} y={1290} width={1900} height={16} fill="#8a4f7a" /><Poste x={150} y={1300} s={0.95} /><Poste x={960} y={1300} s={0.95} />
				<Carro x={mix(-200, 830, t / dur)} y={1350} s={0.72} cor="#c24a3e" t={t} />
				<Boneco x={330 + t * 24} y={1370} s={0.66} t={t} anda={t * 8} roupa="casaco" cor="#3f5a8a" cor2="#c98a3a" chapeu="fedora" corChapeu="#4a3a52" barba="bigode" olhar={1} />
				<Boneco x={620 - t * 18} y={1376} s={0.64} t={t} fase={2} anda={t * 8 + 1} roupa="vestido" cor="#b8456a" cor2="#f0c060" cabelo="ondas" corCabelo="#7a4422" olhar={-1} expressao="sorriso" />
			</Camada>
			<Camada k={1.5}><path d="M-300 1470 H1400 V2400 H-300Z" fill="#21142f" /></Camada>
		</Quadro>
	);
};

// 8. "a Coca-Cola mandou pintar ele de vermelho": o chefe aponta, o pintor passa o rolo.
const mn08: P = ({cena}) => {
	const {t, m, mola} = useMito(cena);
	const y = mix(430, 1500, eio((t - m(0)) / (m(1) - m(0) + 0.45)));
	return (
		<Quadro cena={cena} ceu="oficina" de={[500, 960, 1.02]} para={[580, 930, 1.12]} sai="tinta" texto={<Selo t={t} fase="mito" />}>
			<Camada k={0.55}><Sala parede="#8a4a3a" padrao="tabua" yChao={1330} /><Janela x={800} y={620} t={t} s={0.8} noite={false} neve={false} /><Halo x={560} y={800} r={620} />
				<g transform="translate(200 560) rotate(-3)"><rect x={-130} y={-120} width={260} height={210} fill={COR.creme} /><path d="M-100 60 L-40 0 L10 24 L96 -80" stroke={COR.vermelho} strokeWidth={14} fill="none" /><path d="M96 -80 l-40 6 l28 28Z" fill={COR.vermelho} /></g>
			</Camada>
			<Camada>
				<Boneco x={870} y={1440} s={1.12} t={t} roupa="colete" cor="#fff3df" cor2="#5a6a4a" cabelo="curto" corCabelo="#5a3422" chapeu="boina" corChapeu="#5a6a4a" pele="#b97a54" olhar={-1} bracoE={[118 - eio((y - 430) / 1100) * 60, 10]} bracoD={[14, 20]} maoE={<Rolo rot={-14} s={0.72} />} />
				<NoelPintado x={560} y={1480} s={1.12} t={t} area={acimaDe(y)} expressao="surpreso" olhar={-0.6} bracoE={[44, 20]} bracoD={[30, 14]} />
			</Camada>
			<Camada k={1.2}>
				<LataTinta x={770} y={1440} s={0.9} />
				<Boneco x={180} y={1700} s={1.3} t={t} roupa="terno" cor="#3a3358" cabelo="lado" corCabelo="#2c2030" expressao="convencido" fala olhar={1} cabeca={4} bracoD={[92 + Math.sin(t * 9) * 5, 4]} bracoE={[34, 110]} />
			</Camada>
			<Camada k={1.4}><path d="M-300 1430 H1400 V2400 H-300Z" fill="#3b2032" /><path d="M-300 1430 H1400" stroke="#8a5636" strokeWidth={16} /></Camada>
			<Camada k={1.1}>
				<Balao x={330} y={600} w={440} h={170} p={mola(0.7)} bico={-1}><text textAnchor="middle" y={34} fontFamily="Anton" fontSize={96} fill={COR.vermelho} textLength={350} lengthAdjust="spacingAndGlyphs">VERMELHO!</text></Balao>
			</Camada>
		</Quadro>
	);
};

// 9. "a cor da marca.": garrafa = casaco, o mesmo vermelho.
const mn09: P = ({cena}) => {
	const {t, mola} = useMito(cena);
	const a = mola(0.02, 200, 15), b = mola(0.14, 200, 15), c = mola(0.3, 240, 12);
	return (
		<Quadro cena={cena} ceu="papel" de={[540, 960, 1.02]} para={[540, 920, 1.13]} entra="tinta" sai="empurra" vinheta={0.3} base={0.75} texto={<Selo t={t} fase="mito" />}>
			<Camada k={0.2}><Raios giro={-t * 9} cor={COR.vermelho} opacity={0.14} /></Camada>
			<Camada k={0.9}>
				<g transform={`translate(${(1 - a) * -600} 0)`}><circle cx={275} cy={860} r={262} fill={COR.vermelho} /><circle cx={275} cy={860} r={228} fill={claro(COR.vermelho, 0.12)} /></g>
				<g transform={`translate(${(1 - b) * 600} 0)`}><circle cx={775} cy={860} r={262} fill={COR.vermelho} /><circle cx={775} cy={860} r={228} fill={claro(COR.vermelho, 0.12)} /></g>
			</Camada>
			<Camada k={1.1}>
				<Garrafa x={275 + (1 - a) * -600} y={1230} s={1.18} rot={-5 + Math.sin(t * 5) * 2} t={t} />
				<g transform={`translate(${(1 - b) * 600} 0)`}><Noel x={775} y={1480} s={1.08} t={t} expressao="alegre" bracoE={[20, 120]} bracoD={[20, 120]} cabeca={-4} /></g>
				<g transform={`translate(525 860) scale(${c})`}><circle r={86} fill={COR.tinta} /><path d="M-38 -20 H38 M-38 20 H38" stroke={COR.ouro} strokeWidth={22} strokeLinecap="round" /></g>
			</Camada>
			<Camada k={1.4}><path d="M-300 1400 C100 1340 900 1340 1400 1400 V2400 H-300Z" fill={COR.vermelho2} /></Camada>
		</Quadro>
	);
};

// 10. "E o mundo inteiro copiou.": o globo se enche de Noéis vermelhos.
const mn10: P = ({cena}) => {
	const {t, mola} = useMito(cena);
	const vestido = mola(0.25, 120, 13);
	return (
		<Quadro cena={cena} ceu="noite" de={[540, 900, 1.2]} para={[540, 930, 1.02]} entra="empurra" texto={<Selo t={t} fase="mito" />}>
			<Camada k={0.2}><Estrelas t={t} ate={1900} n={110} /></Camada>
			<Camada k={0.5}><Halo y={880} r={760} cor="#6fb6ff" /></Camada>
			<Camada>
				{[-88, -58, -29, 0, 29, 58, 88].map((a, i) => {
					const k = mola(0.18 + Math.abs(i - 3) * 0.14, 190, 12);
					return <g key={a} transform={`translate(540 900) rotate(${a + Math.sin(t * 2) * 3})`}><Noel x={0} y={-270 + (1 - k) * 330} s={0.36} t={t} fase={i} sombra={false} expressao="alegre" bracoE={[120 + Math.sin(t * 10 + i) * 18, 20]} bracoD={[120 - Math.sin(t * 10 + i) * 18, 20]} /></g>;
				})}
				<Globo x={540} y={900} r={320} giro={-20 + t * 60} />
				<g transform={`translate(540 ${640 - (1 - vestido) * 700}) rotate(-9) scale(2.1)`} opacity={0} />
			</Camada>
			<Camada k={1.4}><Plateia t={t} y={1470} gorro /></Camada>
			<Neve t={t} n={40} />
		</Quadro>
	);
};

// 11 e 12. "Parece perfeito. / Mas está errado.": o quadro no museu, o carimbo MITO quebra o vidro.
const Museu: React.FC<{t: number; cai: number; quebra: number}> = ({t, cai, quebra}) => (
	<>
		<Camada k={0.5}><Sala parede={quebra ? '#5a1c30' : '#38305e'} padrao="losango" yChao={1330} /><path d="M540 -200 L120 1330 H960Z" fill="#fff0c0" opacity={quebra ? 0.08 : 0.2} /></Camada>
		<Camada>
			<Quadro3 x={540} y={830} w={560} h={720} rot={cai} fundo="#e8b04a">
				<Raios x={0} y={0} giro={t * 8} cor="#fff" opacity={0.25} />
				<Garrafa x={-170} y={330} s={0.82} rot={-6} t={t} /><Noel x={80} y={600} s={1.12} t={t} expressao={quebra ? 'surpreso' : 'alegre'} bracoE={[60, 40]} bracoD={[30, 120]} />
				<path d={`M${-500 + ((t * 420) % 1500)} -400 l120 0 l-260 800 l-120 0Z`} fill="#fff" opacity={0.25} />
				{quebra > 0 && <g stroke="#fff" strokeWidth={5} fill="none" opacity={0.85}>{Array.from({length: 13}, (_, i) => { const a = (i / 13) * 6.283 + rnd(i); const r = 520 * quebra; return <path key={i} d={`M0 -10 L${Math.cos(a) * r * 0.4 + 20 * rnd(i + 1)} ${Math.sin(a) * r * 0.4} L${Math.cos(a + 0.16) * r} ${Math.sin(a + 0.16) * r}`} />; })}<path d="M-90 -60 L-20 -110 L70 -80 L110 10 L50 80 L-60 70Z M-190 -120 L-30 -230 L170 -170 L220 20 L110 180 L-120 160Z" opacity={quebra} /></g>}
			</Quadro3>
		</Camada>
	</>
);
const mn11: P = ({cena}) => {
	const {t} = useMito(cena);
	return (
		<Quadro cena={cena} de={[540, 960, 1]} para={[540, 890, 1.15]} texto={<Selo t={t} fase="mito" />}>
			<Museu t={t} cai={-1.2 + Math.sin(t * 2) * 0.5} quebra={0} />
			<Camada>{[[230, 470], [860, 520], [820, 1160], [260, 1180]].map(([x, y], i) => { const a = Math.max(0, Math.sin(t * 5 - i * 1.4)); return <path key={i} transform={`translate(${x} ${y}) scale(${a}) rotate(${t * 40})`} d="M0 -56 Q6 -6 56 0 Q6 6 0 56 Q-6 6 -56 0 Q-6 -6 0 -56Z" fill="#fff6d0" />; })}</Camada>
			<Camada k={1.5}><Plateia t={t} y={1460} cor="#1c1536" /></Camada>
			<Poeira t={t} />
		</Quadro>
	);
};
const mn12: P = ({cena}) => {
	const {t, m} = useMito(cena);
	const q = L((t - m(0) - 0.1) / 0.16);
	return (
		<Quadro cena={cena} ceu="vermelho" de={[540, 890, 1.15]} para={[540, 860, 1.24]} tremor={m(0) + 0.12} vinheta={0.75} sai="papel" corSai={COR.creme} texto={<><Selo t={t} fase="mito" /><Carimbo tipo="MITO" t={t} em={m(0)} y={800} s={1.28} /></>}>
			<Museu t={t + 1.45} cai={-1.2 - 9 * eo((t - m(0) - 0.12) / 0.5) - Math.sin(t * 40) * 0.7 * L(1 - t / m(0))} quebra={q} />
			<Camada k={1.25}>{q > 0 && Array.from({length: 18}, (_, i) => { const u = t - m(0) - 0.1; const a = rnd(i) * 6.283; const v = 500 + rnd(i + 3) * 800; return <path key={i} transform={`translate(${540 + Math.cos(a) * v * u} ${820 + Math.sin(a) * v * u * 0.7 + 1500 * u * u}) rotate(${u * 500 * (rnd(i) - 0.5)})`} d="M-22 -16 L20 -26 L10 24Z" fill="#dff1ff" opacity={0.85} />; })}</Camada>
			<Camada k={1.5}><Plateia t={t * 2} y={1460} cor={escuro('#5a1c30', 0.6)} /></Camada>
		</Quadro>
	);
};

export const pecasP1: Pecas = {mn01, mn02, mn03, mn04, mn05, mn06, mn07, mn08, mn09, mn10, mn11, mn12};

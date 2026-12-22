// mito-noel · parte 3: a Coca entra na história, o resumo e o fechamento. Peças mn29..mn39.
import React from 'react';
import type {CenaPeca, Pecas} from '../../pecas/peca';
import {
	ArvoreNatal, Boneco, COR, Camada, Carimbo, CtaFinal, Etiqueta, Folha, Globo, Halo, Neve, Numero, Poeira, Presente, Quadro, Quadro3, Raios, Sala, Janela, Selo, Titulo, Mesa, Estrelas, eo, rnd, useMito,
} from '../../pecas/mito';
import {Garrafa, Noel} from './arte';

type P = React.FC<{cena: CenaPeca}>;
const V: React.FC<{t: number}> = ({t}) => <Selo t={t} fase="verdade" />;

// 29. "Só quatro anos depois": número.
const mn29: P = ({cena}) => {
	const {t} = useMito(cena);
	return (
		<Quadro cena={cena} ceu="roxo" de={[540, 960, 1]} para={[540, 900, 1.16]} entra="circulo" texto={<><V t={t} /><Numero valor="+4" t={t} y={420} tam={380} rotulo="SÓ DEPOIS" sub="ANOS" /></>}>
			<Camada k={0.2}><Estrelas t={t} /><Raios y={800} giro={t * 18} opacity={0.14} n={22} /></Camada>
			<Camada><Noel x={540} y={1750} s={1.15} t={t} expressao="surpreso" olharY={-1} /></Camada>
			<Neve t={t} n={30} />
		</Quadro>
	);
};

// 30. "a Coca-Cola entrou na história": a garrafa entra andando.
const mn30: P = ({cena}) => {
	const {t} = useMito(cena);
	const k = eo(t / 0.7);
	return (
		<Quadro cena={cena} ceu="vermelho" de={[500, 960, 1.04]} para={[590, 910, 1.16]} entra="faixas" corEntra={COR.vermelho} texto={<V t={t} />}>
			<Camada k={0.25}><Raios x={700} y={800} giro={t * 14} opacity={0.18} /></Camada>
			<Camada><Halo x={720} y={880} r={560} /><Noel x={300} y={1620} s={1.2} t={t} expressao="surpreso" olhar={1} bracoD={[70, 40]} /><Garrafa x={1400 - k * 650} y={1420 - Math.abs(Math.sin(t * 9)) * 30 * (1 - k)} s={1.55} rot={(1 - k) * -10 + Math.sin(t * 3) * 3} t={t} /></Camada>
			<Camada k={1.35}><Mesa y={1440} cor="#7a1d2a" /></Camada>
		</Quadro>
	);
};

// 31. "O ilustrador Haddon Sundblom": o ateliê.
const mn31: P = ({cena}) => {
	const {t} = useMito(cena);
	const pinta = Math.sin(t * 8) * 14;
	return (
		<Quadro cena={cena} ceu="oficina" de={[480, 970, 1.02]} para={[580, 930, 1.14]} entra="papel" corEntra="#f8ebcf" texto={<><V t={t} /><Etiqueta t={t} em={0.25} nome="SUNDBLOM" sub="ILUSTRADOR" y={300} /></>}>
			<Camada k={0.6}><Sala parede="#35506a" yChao={1310} padrao="tabua" /><Halo x={720} y={820} r={520} /></Camada>
			<Camada>
				<path d="M600 1500 L720 640 L840 1500" stroke={COR.madeira2} strokeWidth={24} fill="none" />
				<Quadro3 x={720} y={920} w={330} h={430} fundo="#f8ebcf"><Noel x={0} y={330} s={0.72} t={t} sombra={false} expressao="alegre" /></Quadro3>
				<Boneco x={300} y={1650} s={1.35} t={t} roupa="colete" cor="#d8c3a0" cor2="#5b6b8c" cabelo="lado" corCabelo="#8a5a34" olhar={1} cabeca={6} bracoD={[92 + pinta, 18]} bracoE={[24, 40]} expressao="sorriso" />
			</Camada>
			<Camada k={1.35}><Mesa y={1450} cor="#4c2a34" /></Camada>
			<Poeira t={t} />
		</Quadro>
	);
};

// 32. "pintou um Noel gordinho, sorridente e humano": retrato de perto com as três palavras.
const mn32: P = ({cena}) => {
	const {t, m} = useMito(cena);
	return (
		<Quadro cena={cena} ceu="papel" de={[540, 900, 1.08]} para={[540, 980, 1.2]} vinheta={0.35} base={0.72} texto={<><V t={t} /><Titulo t={t} y={262} linhas={[{t: 'GORDINHO', tam: 92, em: m(0), caixa: COR.vermelho, cor: '#fff'}, {t: 'SORRIDENTE', tam: 92, em: m(1), caixa: COR.tinta, cor: COR.ouro}, {t: 'HUMANO', tam: 92, em: m(2), caixa: COR.verde, cor: '#fff'}]} /></>}>
			<Camada k={0.4}><Raios y={1050} giro={t * 10} cor={COR.vermelho} opacity={0.18} /></Camada>
			<Camada><Quadro3 x={540} y={1090} w={620} h={620} fundo="#2f6b5e"><Noel x={0} y={500} s={1.4} t={t} sombra={false} expressao="alegre" cabeca={Math.sin(t * 3) * 5} bracoD={[100 + Math.sin(t * 9) * 20, 20]} /></Quadro3></Camada>
			<Camada k={1.4}><Mesa y={1500} cor="#7a4428" /></Camada>
		</Quadro>
	);
};

// 33. "Os anúncios rodaram o mundo": globo com cartazes em órbita.
const mn33: P = ({cena}) => {
	const {t} = useMito(cena);
	const cartaz = (i: number) => {
		const a = t * 1.5 + (i / 6) * Math.PI * 2;
		return {x: 540 + Math.cos(a) * 390, y: 860 + Math.sin(a) * 210, z: Math.sin(a), rot: Math.cos(a) * 10};
	};
	const lista = [0, 1, 2, 3, 4, 5].map(cartaz);
	const desenha = (c: (typeof lista)[number], i: number) => (
		<Folha key={i} x={c.x} y={c.y} s={0.8 + c.z * 0.22} w={200} h={260} rot={c.rot}><Noel x={0} y={140} s={0.42} t={t} sombra={false} /></Folha>
	);
	return (
		<Quadro cena={cena} ceu="noite" de={[540, 940, 1]} para={[540, 880, 1.16]} entra="empurra" sai="empurra" texto={<V t={t} />}>
			<Camada k={0.2}><Estrelas t={t} ate={1300} /></Camada>
			<Camada><Halo y={860} r={600} cor="#9fd0ff" />{lista.map((c, i) => (c.z < 0 ? desenha(c, i) : null))}<Globo x={540} y={880} r={290} giro={t * 70} />{lista.map((c, i) => (c.z >= 0 ? desenha(c, i) : null))}</Camada>
		</Quadro>
	);
};

// 34. "por mais de trinta anos": contador.
const mn34: P = ({cena}) => {
	const {t, dur} = useMito(cena);
	return (
		<Quadro cena={cena} ceu="teatro" de={[540, 960, 1]} para={[540, 880, 1.16]} entra="empurra" texto={<><V t={t} /><Numero valor="30" t={t} y={340} tam={430} rotulo="MAIS DE" sub="ANOS DE ANÚNCIO" /></>}>
			<Camada k={0.3}><Raios y={800} giro={t * 14} opacity={0.12} /></Camada>
			<Camada>{Array.from({length: 24}, (_, i) => <Folha key={i} x={rnd(i) * 1200 - 60} y={((rnd(i + 7) * 1500 + t * (220 + rnd(i) * 160)) % 1700) - 100} w={90} h={116} rot={rnd(i + 3) * 60 - 30 + t * 20} linhas={2} cor={i % 3 ? '#f8ebcf' : '#e6d2a8'} />)}</Camada>
			<Camada k={1.3}><Mesa y={1470 - 10 * (t / dur)} cor="#2c1622" /></Camada>
		</Quadro>
	);
};

// 35. "a Coca não inventou a roupa vermelha": carimbo.
const mn35: P = ({cena}) => {
	const {t, m} = useMito(cena);
	return (
		<Quadro cena={cena} ceu="papel" de={[540, 960, 1]} para={[540, 920, 1.14]} entra="faixas" corEntra={COR.verde} tremor={m(0)} vinheta={0.35} base={0.72} texto={<><V t={t} /><Titulo t={t} y={268} linhas={[{t: 'A COCA', tam: 118, em: 0.1}, {t: 'NÃO INVENTOU', tam: 138, em: m(0), caixa: COR.vermelho, cor: '#fff'}]} /><Carimbo texto="VERDADE" cor={COR.verde} t={t} em={m(1)} y={1090} s={0.8} rot={-9} /></>}>
			<Camada k={0.4}><Raios y={1000} giro={t * 9} cor={COR.verde} opacity={0.2} /></Camada>
			<Camada><Garrafa x={270} y={1420} s={1.15} rot={-6} t={t} /><Noel x={730} y={1560} s={1.18} t={t} expressao="convencido" olhar={-1} bracoE={[104, 8]} /></Camada>
			<Camada k={1.35}><Mesa y={1450} cor="#7a4428" /></Camada>
		</Quadro>
	);
};

// 36. "Ela fez essa versão ficar impossível de esquecer": parede de retratos iguais.
const mn36: P = ({cena}) => {
	const {t, mola} = useMito(cena);
	return (
		<Quadro cena={cena} ceu="roxo" de={[540, 900, 1.7]} para={[540, 960, 1]} texto={<V t={t} />}>
			<Camada>{Array.from({length: 20}, (_, i) => {
				const c = i % 4;
				const r = Math.floor(i / 4);
				const k = mola(Math.abs(c - 1.5) * 0.1 + Math.abs(r - 2) * 0.16, 190, 13);
				return <g key={i} transform={`translate(${150 + c * 260} ${420 + r * 300}) scale(${k})`}><Quadro3 w={180} h={210} fundo={i % 3 === 0 ? '#c5322f' : i % 3 === 1 ? '#2f6b5e' : '#2c3f78'} rot={rnd(i) * 8 - 4}><Noel x={0} y={172} s={0.44} t={t} sombra={false} expressao="alegre" /></Quadro3></g>;
			})}</Camada>
			<Poeira t={t} />
		</Quadro>
	);
};

// 37. "A própria empresa admite isso": documento com tique.
const mn37: P = ({cena}) => {
	const {t, m} = useMito(cena);
	return (
		<Quadro cena={cena} ceu="oficina" de={[540, 940, 1]} para={[540, 880, 1.16]} entra="tinta" corEntra={COR.vermelho} tremor={m(0)} texto={<><V t={t} /><Carimbo texto="ASSUMIDO" cor={COR.verde} t={t} em={m(0)} y={1110} s={0.78} rot={-11} /></>}>
			<Camada k={0.4}><Raios y={820} giro={t * 12} opacity={0.12} /></Camada>
			<Camada><Halo y={840} r={600} /><Folha x={540} y={840} w={620} h={840} rot={-2 + t}><Garrafa x={0} y={20} s={0.5} t={t} />{Array.from({length: 7}, (_, i) => <rect key={i} x={-230} y={90 + i * 40} width={460 * (0.65 + rnd(i) * 0.35)} height={12} rx={6} fill="#a48a62" />)}<text y={-320} textAnchor="middle" fontFamily="Anton" fontSize={66} fill={COR.tinta}>SITE DA PRÓPRIA MARCA</text></Folha></Camada>
			<Camada k={1.35}><Mesa y={1450} cor="#4c2a34" /></Camada>
			<Poeira t={t} />
		</Quadro>
	);
};

// 38. "Na sua casa, quem colocava o presente debaixo da árvore?"
const mn38: P = ({cena}) => {
	const {t, m} = useMito(cena);
	return (
		<Quadro cena={cena} ceu="oficina" de={[620, 960, 1.1]} para={[500, 1000, 1.2]} entra="circulo" corEntra={COR.verde2} texto={<Titulo t={t} y={250} linhas={[{t: 'NA SUA CASA,', tam: 112, em: 0.1}, {t: 'QUEM COLOCAVA', tam: 112, em: m(0)}, {t: 'O PRESENTE?', tam: 140, em: m(1), caixa: COR.vermelho, cor: '#fff'}]} />}>
			<Camada k={0.6}><Sala parede="#2b3a66" yChao={1330} padrao="losango" /><Janela x={180} y={890} t={t} s={0.85} cortina="#c9603f" /><Halo x={720} y={1000} r={560} /></Camada>
			<Camada>
				<ArvoreNatal x={730} y={1380} s={0.9} t={t} />
				<Presente x={560} y={1390} cor={COR.vermelho} w={170} h={140} /><Presente x={900} y={1400} cor={COR.azul} w={150} h={120} />
				<Presente x={720} y={1420} cor={COR.verde} fita={COR.ouro} w={130} h={100} />
				<Boneco x={280 + eo(t / 2) * 90} y={1640} s={1.05} t={t} crianca roupa="camisa" cor="#5a7ad0" cor2="#5a7ad0" cabelo="cachos" corCabelo="#3a2230" expressao="surpreso" olhar={1} olharY={-0.4} bracoD={[60, 70]} />
			</Camada>
			<Neve t={t} n={14} />
		</Quadro>
	);
};

// 39. "E segue o perfil...": chamada final.
const mn39: P = ({cena}) => {
	const {t} = useMito(cena);
	return (
		<Quadro cena={cena} ceu="vermelho" de={[540, 940, 1]} para={[540, 990, 1.12]} entra="faixas" corEntra={COR.verde2} texto={<CtaFinal t={t} em={0.1} toque={1.5} y={300} />}>
			<Camada k={0.25}><Raios y={1100} giro={t * 14} cor={COR.ouro} opacity={0.14} /></Camada>
			<Camada><Halo y={1150} r={520} /><Noel x={540} y={1850} s={1.3} t={t} expressao="alegre" bracoE={[50, 100]} bracoD={[120 + Math.sin(t * 8) * 18, 30]} /></Camada>
			<Neve t={t} n={40} />
		</Quadro>
	);
};

export const pecasP3: Pecas = {mn29, mn30, mn31, mn32, mn33, mn34, mn35, mn36, mn37, mn38, mn39};

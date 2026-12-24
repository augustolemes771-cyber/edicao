// Cenas do mito-raio (raio cai, sim, mais de uma vez no mesmo lugar).
import React from 'react';
import {Boneco, COR, Camada, Carro, Colina, Mar, Nuvem, Pinheiro, Placa, Predios, Tique, Txt, eo, rnd, serie} from '../../pecas/mito';

const Raio: React.FC<{x: number; y: number; h: number; t: number; fase?: number; s?: number}> = ({x, y, h, t, fase = 0, s = 1}) => {
	const k = (t * 0.9 + fase) % 1;
	const on = k < 0.45;
	const d = `M0 0 L${-50 * s} ${h * 0.34} L${24 * s} ${h * 0.4} L${-44 * s} ${h * 0.7} L${18 * s} ${h * 0.74} L0 ${h}`;
	return !on ? null : (
		<g transform={`translate(${x} ${y})`} opacity={k < 0.08 ? 1 : 1 - (k - 0.08) * 1.6}>
			<path d={d} stroke="#ffe98a" strokeWidth={46 * s} fill="none" opacity={0.3} />
			<path d={d} stroke="#fff8d0" strokeWidth={17 * s} fill="none" strokeLinejoin="round" />
			<circle cy={h} r={70 * s} fill="#fff1b8" opacity={0.6} />
		</g>
	);
};
const Chuva: React.FC<{t: number}> = ({t}) => (
	<g stroke="#bfe6ff" strokeWidth={5} opacity={0.45}>
		{Array.from({length: 90}, (_, i) => { const y = (rnd(i) * 2000 + t * 1500) % 2000 - 80; const x = rnd(i + 5) * 1400 - 200 - y * 0.15; return <path key={i} d={`M${x} ${y} l-9 56`} />; })}
	</g>
);
const Torre: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-150} y={-260} width={300} height={700} fill="#8d93a8" /><rect x={-105} y={-420} width={210} height={170} fill="#9aa1b8" /><rect x={-62} y={-540} width={124} height={130} fill="#a9b0c6" /><rect x={-9} y={-680} width={18} height={150} fill="#c9d3e6" />
		{Array.from({length: 9}, (_, r) => [-110, -40, 30, 92].map((c) => <rect key={`${r}${c}`} x={c} y={-230 + r * 66} width={24} height={40} fill="#ffd98a" opacity={rnd(r * 9 + c) > 0.4 ? 0.9 : 0.25} />))}
	</g>
);
const Nuvens: React.FC<{t: number}> = ({t}) => (<Camada k={0.4}><Nuvem x={220 + t * 14} y={640} s={1.7} cor="#4a5270" /><Nuvem x={830 - t * 10} y={590} s={2} cor="#3a4160" /></Camada>);

export const pecas = serie('mrai', [
	{ceu: 'noite', tremor: 'm0', titulo: [['O MESMO LUGAR', -1, undefined, 120], ['DE NOVO?', -1, COR.vermelho, 170]], art: ({t}) => (<><Nuvens t={t} /><Camada><Torre x={540} y={1400} /><Raio x={540} y={640} h={80} t={t} s={1.3} /><Raio x={540} y={640} h={80} t={t} fase={0.5} /><Chuva t={t} /></Camada></>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['TE CONTARAM', 0.05, undefined, 128], ['NUNCA 2 VEZES', 'm0', COR.tinta, 125]], art: ({t}) => (<Camada><Colina y={1220} cor="#3a2450" semente={2} /><Boneco x={540} y={1500} s={1.2} t={t} roupa="colete" cor="#3f5aa0" cabelo="lado" expressao="convencido" fala bracoD={[150, 20]} /></Camada>)},
	{ceu: 'frio', titulo: [['"AQUI JÁ', 0.05, undefined, 140], ['CAIU UM"', 'm0', COR.ouro2, 140]], art: ({t}) => (<><Nuvens t={t} /><Camada><Colina y={1250} cor="#2f5f55" semente={4} /><Pinheiro x={350} y={1280} s={1.5} neve={false} /><Boneco x={640} y={1430} s={1} t={t} roupa="camisa" cor="#dc3331" expressao="sorriso" bracoD={[30, 110]} /><Placa x={640} y={720} texto="SEGURO?" p={1} /><Chuva t={t} /></Camada></>)},
	{ceu: 'vermelho', tremor: 'm0', carimbo: {texto: 'MITO', em: 'm0', y: 900, s: 1.6}, titulo: [['E É PERIGOSO', 0.3, undefined, 125]], art: ({t}) => (<Camada><Pinheiro x={540} y={1330} s={2.2} neve={false} cor="#5a1f2b" /><Raio x={540} y={300} h={620} t={t} /></Camada>)},
	{ceu: 'noite', fase: 'verdade', titulo: [['ALTO E ISOLADO', 0.05, undefined, 115], ['ATRAI', 'm0', COR.ouro2, 170]], art: ({t}) => (<><Nuvens t={t} /><Camada><Colina y={1300} cor="#1d3355" semente={6} alt={40} /><Predios y={1310} cor="#27336b" alt={200} t={t} /><Torre x={540} y={1180} s={0.85} /><Raio x={540} y={620} h={-20 + 40} t={t} /></Camada></>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['CAIU HOJE?', 0.05, undefined, 130], ['PODE CAIR AMANHÃ', 'm0', COR.vermelho, 100]], art: ({t, m}) => (<><Nuvens t={t} /><Camada><Colina y={1260} cor="#2a1d55" semente={8} /><Pinheiro x={540} y={1280} s={1.7} neve={false} /><Raio x={540} y={620} h={260} t={t} />{t > m(0) && <Raio x={540} y={620} h={260} t={t} fase={0.5} />}<Chuva t={t} /></Camada></>)},
	{ceu: 'noite', fase: 'verdade', titulo: [['EMPIRE STATE', 0.05, undefined, 130], ['NOVA YORK', 0.3, COR.ouro2, 130]], art: ({t}) => (<><Nuvens t={t} /><Camada k={0.6}><Predios y={1330} cor="#1d2352" alt={420} t={t} /></Camada><Camada><Torre x={540} y={1330 - t * 12} s={1.05} /><Raio x={540} y={560} h={50} t={t} s={1.4} /></Camada></>)},
	{ceu: 'vermelho', fase: 'verdade', tremor: 'm0', numero: {valor: '20+', rotulo: 'NO MESMO PRÉDIO', sub: 'RAIOS POR ANO', y: 250, tam: 280}, art: ({t}) => (<Camada><Torre x={540} y={1450} s={0.7} /><Raio x={540} y={760} h={200} t={t} /><Raio x={540} y={760} h={200} t={t} fase={0.33} s={0.7} /></Camada>)},
	{ceu: 'verde', fase: 'verdade', titulo: [['NO BRASIL', 0.05, undefined, 150], ['LÍDER MUNDIAL', 'm0', COR.ouro2, 120]], art: ({t}) => (<Camada><g transform={`translate(540 990) scale(${1.15 + t * 0.03})`}><path d="M-120 -290 L20 -260 L90 -300 L130 -220 L300 -140 L270 -20 L190 40 L170 170 L60 210 L20 320 L-70 250 L-40 130 L-150 90 L-170 0 L-300 -50 L-270 -160 L-160 -170Z" fill="#2f9e6b" stroke={COR.ouro} strokeWidth={14} /></g>{[[420, 840], [660, 900], [540, 1080]].map(([x, y], i) => <Raio key={i} x={x} y={y - 260} h={260} t={t} fase={i * 0.33} s={0.6} />)}</Camada>)},
	{ceu: 'noite', fase: 'verdade', numero: {valor: '78', rotulo: 'CERCA DE', sub: 'MILHÕES DE RAIOS POR ANO', y: 250, tam: 310}, art: ({t}) => (<><Camada><Colina y={1230} cor="#1d3355" semente={9} />{[220, 470, 700, 900].map((x, i) => <Raio key={x} x={x} y={880} h={360} t={t} fase={i * 0.27} s={0.6} />)}<Txt x={540} y={1320} tam={52} cor={COR.creme}>ELAT / INPE</Txt></Camada></>)},
	{ceu: 'aurora', fase: 'verdade', titulo: [['A TEMPORADA', 0.05, undefined, 120], ['É AGORA', 'm0', COR.vermelho, 170]], art: ({t, mola, m}) => (<Camada><g transform={`translate(540 1020) rotate(${-2 + t})`}><rect x={-340} y={-300} width={680} height={560} rx={36} fill={COR.creme} /><rect x={-340} y={-300} width={680} height={130} rx={36} fill={COR.vermelho} /><Txt x={0} y={-205} tam={84} cor="#fff">VERÃO</Txt><Txt x={0} y={0} tam={120}>OUTUBRO</Txt><Txt x={0} y={90} tam={70} cor={COR.ouro2}>ATÉ</Txt><Txt x={0} y={215} tam={120}>MARÇO</Txt></g><Tique x={850} y={720} s={1.5} p={mola(m(0))} /></Camada>)},
	{ceu: 'frio', fase: 'verdade', tremor: 'm0', titulo: [['OUVIU TROVÃO?', 0.05, undefined, 115], ['SAIA!', 'm0', COR.vermelho, 190]], art: ({t, m}) => (<><Nuvens t={t} /><Camada><Mar y={1150} t={t} /><Boneco x={260 + Math.max(0, t - m(0)) * 190} y={1330} s={0.9} t={t} roupa="camisa" cor="#ffcf3a" expressao="surpreso" anda={t > m(0) ? t * 10 : 0} /><Raio x={180} y={640} h={520} t={t} /><Chuva t={t} /></Camada></>)},
	{ceu: 'entardecer', fase: 'verdade', titulo: [['LUGAR FECHADO', 0.05, undefined, 115], ['OU CARRO', 'm0', COR.verde2, 150]], art: ({t, mola, m}) => (<><Camada><Colina y={1260} cor="#3a2450" semente={11} /><g transform="translate(300 1250)"><rect x={-190} y={-320} width={380} height={320} fill="#f0d5a8" /><path d="M-230 -320 L0 -480 L230 -320Z" fill="#c9674a" /><rect x={-50} y={-170} width={100} height={170} fill={COR.madeira2} /></g><Carro x={780} y={1280} s={0.62} t={t} cor="#3d7fd6" /><Tique x={300} y={680} s={1.4} p={mola(0.3)} /><Tique x={800} y={860} s={1.4} p={mola(m(0))} /></Camada></>)},
	{ceu: 'noite', fase: 'verdade', numero: {valor: '30', rotulo: 'ESPERE', sub: 'MINUTOS APÓS O ÚLTIMO TROVÃO', y: 250, tam: 320}, art: ({t}) => (<Camada><g transform="translate(540 1110)"><circle r={200} fill={COR.creme} /><circle r={170} fill="#fff" /><path d="M0 0 V-140" stroke={COR.tinta} strokeWidth={18} strokeLinecap="round" transform={`rotate(${t * 120})`} /><path d="M0 0 H90" stroke={COR.vermelho} strokeWidth={22} strokeLinecap="round" transform={`rotate(${t * 20})`} /><circle r={20} fill={COR.tinta} /></g></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['JÁ VIU UM RAIO', 0.05, undefined, 110], ['CAIR PERTO?', 'm0', COR.vermelho, 130]], art: ({t}) => (<><Nuvens t={t} /><Camada><Boneco x={360} y={1600} s={1.35} t={t} roupa="sueter" cor="#2f7a63" expressao="surpreso" bracoD={[150, 30]} /><Raio x={820} y={640} h={620} t={t} /><Chuva t={t} /></Camada></>)},
	{ceu: 'vermelho', fase: '', cta: true, raios: COR.ouro, art: ({t}) => (<Camada><Torre x={540} y={1500} s={0.55} /><Raio x={540} y={830} h={290} t={t * 0.7} s={0.8} /></Camada>)},
]);

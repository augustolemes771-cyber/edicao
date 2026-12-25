// Cenas do mito-acucar (açúcar não deixa criança agitada). Personagens desenhados, sem pessoa real.
import React from 'react';
import {Boneco, COR, Camada, Folha, Jornal, Placa, Poeira, Presente, ArvoreNatal, Sala, Mesa, Tique, Txt, eo, eio, mix, serie} from '../../pecas/mito';

const Salao: React.FC<{cor?: string}> = ({cor = '#4a1430'}) => <Camada k={0.6}><Sala parede={cor} yChao={1330} padrao="losango" /></Camada>;
type K = {x: number; y: number; t: number; s?: number; cor?: string; e?: 'alegre' | 'sorriso' | 'surpreso' | 'triste' | 'neutro'; louco?: number; fase?: number};
const Kid: React.FC<K> = ({x, y, t, s = 1, cor = '#dc3331', e = 'alegre', louco = 0, fase = 0}) => (
	<Boneco x={x + Math.sin(t * 9 + fase) * 34 * louco} y={y - Math.abs(Math.sin(t * 8 + fase)) * 80 * louco} s={s} t={t} fase={fase} crianca roupa="camisa" cor={cor} cabelo="cachos" expressao={e}
		bracoD={louco ? [150, 30] : [14, 6]} bracoE={louco ? [145, 35] : [14, 6]} anda={louco ? t * 12 + fase : 0} fala={louco > 0} />
);
const Doce: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
	<g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
		<path d="M-70 0 L-150 -50 L-150 50Z M70 0 L150 -50 L150 50Z" fill={COR.ouro} />
		<circle r={80} fill={COR.vermelho} /><path d="M-60 -50 C10 -30 -10 40 55 55" stroke="#fff" strokeWidth={20} fill="none" />
	</g>
);
const Brigadeiro: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M-110 20 H110 L80 100 H-80Z" fill={COR.ouro} />
		<circle cy={-30} r={100} fill="#4a2618" />
		{Array.from({length: 22}, (_, i) => <rect key={i} x={Math.cos(i * 2.4) * (i % 5) * 18} y={-30 + Math.sin(i * 2.4) * (i % 5) * 18} width={22} height={8} rx={4} fill="#9b6340" transform={`rotate(${i * 37} ${Math.cos(i * 2.4) * (i % 5) * 18} ${-30 + Math.sin(i * 2.4) * (i % 5) * 18})`} />)}
	</g>
);
const Frasco: React.FC<{x: number; texto: string; cor: string; p?: number}> = ({x, texto, cor, p = 1}) => (
	<g transform={`translate(${x} 1200) scale(${p})`}>
		<rect x={-140} y={-320} width={280} height={320} rx={40} fill={COR.creme} /><rect x={-90} y={-370} width={180} height={60} rx={14} fill={cor} />
		<rect x={-140} y={-220} width={280} height={120} fill={cor} /><Txt x={0} y={-140} tam={56} cor="#fff">{texto}</Txt>
	</g>
);

export const pecas = serie('mac', [
	{ceu: 'teatro', titulo: [['AÇÚCAR DEIXA', -1, undefined, 130], ['ELÉTRICA?', -1, COR.vermelho, 160]], art: ({t}) => (<><Salao /><Camada><Kid x={540} y={1500} s={mix(1.1, 1.5, eio(t / 2))} t={t} louco={0.6} /><Doce x={210} y={800 + Math.sin(t * 4) * 20} s={0.9} rot={-15} /><Doce x={870} y={880 + Math.cos(t * 4) * 20} s={0.8} rot={20} /></Camada></>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['TE CONTARAM', 0.05, undefined, 128], ['LIGOU NO 220', 'm0', COR.tinta, 130]], art: ({t}) => (<Camada><Kid x={540} y={1360} s={1.15} t={t} louco={1} />{[0, 1, 2].map((i) => <path key={i} d="M0 -70 L-40 10 H0 L-20 80 L50 -20 H8 L30 -70Z" fill={COR.ouro} transform={`translate(${190 + i * 350} ${760 + Math.sin(t * 7 + i) * 40})`} />)}</Camada>)},
	{ceu: 'noite', titulo: [['E NO NATAL,', 0.05, undefined, 140], ['NINGUÉM SEGURA', 'm0', COR.vermelho, 110]], art: ({t}) => (<><Salao cor="#1c4a58" /><Camada><ArvoreNatal x={170} y={1330} s={0.8} t={t} /><Presente x={890} y={1340} /><Kid x={480} y={1340} s={0.9} t={t} louco={1} /><Kid x={760} y={1340} s={0.8} t={t} fase={2} cor="#3f5aa0" louco={1} /></Camada></>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, carimbo: {texto: 'MITO', em: 'm0', y: 900, s: 1.6}, titulo: [['A CIÊNCIA', 0.05, undefined, 150], ['TESTOU', 0.3, COR.tinta, 160]], art: ({t}) => (<Camada><Kid x={540} y={1400} s={1.2 + t * 0.04} t={t} e="surpreso" /></Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, titulo: [['1995', 0.05, COR.vermelho, 170], ['23 EXPERIMENTOS', 'm0', COR.tinta, 100]], art: ({t, mola, m}) => (<Camada><Jornal nome="JAMA" manchete={['REVISÃO SOBRE', 'AÇÚCAR']} x={540} y={960} s={0.95 + t * 0.012} rot={-3} />{Array.from({length: 23}, (_, i) => <g key={i} transform={`translate(${250 + (i % 8) * 82} ${1130 + Math.floor(i / 8) * 46}) scale(${mola(m(0) + i * 0.02)})`}><circle r={24} fill={COR.verde} /></g>)}</Camada>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['AÇÚCAR OU', 0.05, undefined, 140], ['ADOÇANTE?', 'm0', COR.ouro2, 150]], art: ({t, mola, m}) => (<Camada><Frasco x={300} texto="AÇÚCAR" cor={COR.vermelho} p={mola(0.2)} /><Frasco x={780} texto="ADOÇANTE" cor={COR.verde2} p={mola(m(0))} /><Txt x={540} y={1070 + Math.sin(t * 4) * 15} tam={150} cor={COR.creme}>?</Txt></Camada>)},
	{ceu: 'aurora', fase: 'verdade', tremor: 'm0', titulo: [['RESULTADO:', 0.05, undefined, 130], ['NADA MUDOU', 'm0', COR.vermelho, 140]], art: ({t, mola, m}) => (<Camada><Kid x={300} y={1340} s={0.95} t={t} e="sorriso" /><Kid x={780} y={1340} s={0.95} t={t} e="sorriso" cor="#3f5aa0" fase={0.1} /><Txt x={540} y={1100} tam={240} cor={COR.ouro}>=</Txt><Tique x={540} y={720} s={1.4} p={mola(m(0))} /></Camada>)},
	{ceu: 'frio', fase: 'verdade', raios: COR.creme, titulo: [['A MELHOR', 0.05, undefined, 150], ['PARTE É OUTRA', 'm0', COR.ouro2, 120]], art: ({t}) => (<Camada><g transform={`translate(540 1040) scale(${1 + t * 0.08})`}><circle r={190} fill="#bfe6ff" opacity={0.35} /><circle r={190} fill="none" stroke={COR.creme} strokeWidth={36} /><path d="M130 140 L270 290" stroke={COR.ouro2} strokeWidth={60} strokeLinecap="round" /><Txt x={0} y={60} tam={200} cor={COR.creme}>?</Txt></g></Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['1994', 0.05, COR.vermelho, 170], ['AS MÃES', 'm0', undefined, 130]], art: ({t}) => (<><Salao cor="#2a3d55" /><Camada><Boneco x={330} y={1340} s={0.95} t={t} roupa="vestido" cor="#8a4fa0" cabelo="longo" expressao="desconfiado" /><Boneco x={720} y={1340} s={0.95} t={t} roupa="vestido" cor="#2f7f74" cabelo="coque" expressao="neutro" fase={1} /><Kid x={525} y={1350} s={0.75} t={t} e="sorriso" /></Camada></>)},
	{ceu: 'vermelho', fase: 'verdade', titulo: [['"SEU FILHO', 0.05, undefined, 140], ['TOMOU AÇÚCAR!"', 'm0', COR.tinta, 110]], art: ({t, m}) => (<Camada><Boneco x={300} y={1340} s={0.95} t={t} roupa="casaco" cor="#e9f2ff" cor2="#3f5aa0" oculos expressao="neutro" fala bracoD={[100, 30]} /><Boneco x={770} y={1340} s={0.95} t={t} roupa="vestido" cor="#8a4fa0" cabelo="longo" expressao={t > m(0) ? 'surpreso' : 'neutro'} /><Doce x={540} y={760} s={0.5 + 0.9 * eo((t - m(0)) / 0.5)} rot={t * 20} /></Camada>)},
	{ceu: 'noite', fase: 'verdade', tremor: 'm0', carimbo: {texto: 'MENTIRA', em: 'm0', y: 760, s: 1.3}, titulo: [['ERA TUDO', 0.05, undefined, 140], ['ADOÇANTE', 'm0', COR.ouro2, 160]], art: ({t}) => (<Camada><Frasco x={540} texto="ADOÇANTE" cor={COR.verde2} p={1.15 + t * 0.03} /></Camada>)},
	{ceu: 'entardecer', fase: 'verdade', titulo: [['E MESMO ASSIM', 0.05, undefined, 120], ['"AGITADO!"', 'm0', COR.vermelho, 160]], art: ({t, m}) => (<><Salao cor="#5a2c33" /><Camada><Boneco x={270} y={1340} s={0.95} t={t} roupa="vestido" cor="#8a4fa0" cabelo="longo" expressao="surpreso" /><Kid x={730} y={1340} s={0.9} t={t} e="sorriso" /><g opacity={0.4 * eo((t - m(0)) / 0.3)}><Kid x={730} y={1340} s={0.9} t={t} louco={1.4} /></g></Camada></>)},
	{ceu: 'teatro', fase: 'verdade', titulo: [['VIGIARAM', 0.05, undefined, 140], ['E CRITICARAM', 'm0', COR.ouro2, 130]], art: ({t, m}) => (<><Salao /><Camada><Boneco x={mix(220, 390, eio(t / 2))} y={1360} s={1.05} t={t} roupa="vestido" cor="#8a4fa0" cabelo="longo" expressao="bravo" fala={t > m(0)} bracoD={t > m(0) ? [120, 20] : [14, 6]} /><Kid x={720} y={1350} s={0.85} t={t} e="triste" /></Camada></>)},
	{ceu: 'roxo', fase: 'verdade', titulo: [['ENTÃO POR QUE', 0.05, undefined, 120], ['A BAGUNÇA?', 'm0', COR.vermelho, 150]], art: ({t}) => (<><Salao cor="#2a1d55" /><Camada><Kid x={260} y={1340} s={0.8} t={t} louco={1} /><Kid x={545} y={1340} s={0.9} t={t} louco={1} fase={1.6} cor="#3f5aa0" /><Kid x={830} y={1340} s={0.75} t={t} louco={1} fase={3} cor="#2a8260" /></Camada></>)},
	{ceu: 'aurora', fase: 'verdade', titulo: [['PORQUE É', 0.05, undefined, 140], ['FESTA!', 'm0', COR.ouro2, 180]], art: ({t, mola, m}) => (<><Salao cor="#1c4a58" /><Camada><ArvoreNatal x={170} y={1330} s={0.75} t={t} /><g transform={`translate(900 1340) scale(${mola(m(0))})`}><Presente x={0} y={0} s={1.2} /></g><Kid x={520} y={1340} s={0.95} t={t} louco={1} />{t > m(1) && [0, 1, 2].map((i) => <circle key={i} cx={780} cy={800} r={((t * 130 + i * 70) % 210) + 20} fill="none" stroke={COR.creme} strokeWidth={10} opacity={0.6} />)}</Camada><Poeira t={t} /></>)},
	{ceu: 'papel', fase: 'verdade', claro: true, tremor: 'm0', titulo: [['O DOCE SÓ', 0.05, undefined, 140], ['LEVOU A CULPA', 'm0', COR.vermelho, 120]], art: ({t}) => (<Camada><Doce x={540} y={1030} s={2 + t * 0.06} rot={Math.sin(t * 3) * 5} /><Placa x={540} y={1190} texto="INOCENTE" /></Camada>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['MAS SEM', 0.05, undefined, 140], ['EXAGERO', 'm0', COR.vermelho, 170]], art: ({t, mola, m}) => (<Camada><Frasco x={330} texto="AÇÚCAR" cor={COR.vermelho} p={1.05} /><g transform={`translate(770 1040) scale(${mola(m(0))})`}><path d="M-110 -100 C-60 -160 60 -160 110 -100 C160 -20 90 120 60 130 C30 140 30 30 0 30 C-30 30 -30 140 -60 130 C-90 120 -160 -20 -110 -100Z" fill="#fff" /><circle cx={30} cy={-60} r={34} fill="#5a3a22" /></g><Txt x={770} y={1220} tam={80} cor={COR.creme}>CÁRIE</Txt></Camada>)},
	{ceu: 'verde', fase: '', titulo: [['QUEM CULPA O', 0.05, undefined, 120], ['BRIGADEIRO?', 'm0', COR.vermelho, 140]], art: ({t}) => (<><Salao cor="#1c6650" /><Camada><Mesa y={1230} />{[0, 1, 2].map((i) => <Brigadeiro key={i} x={260 + i * 280} y={1130 + Math.sin(t * 4 + i) * 10} s={i === 1 ? 1.35 : 0.9} />)}</Camada></>)},
	{ceu: 'vermelho', fase: '', cta: true, raios: COR.ouro, art: ({t}) => (<Camada><Kid x={540} y={1340} s={0.75} t={t} louco={0.5} /></Camada>)},
]);

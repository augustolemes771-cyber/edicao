// "O ano sempre começou em janeiro?" · mito x verdade (@augusto7kkkkk). Personagens desenhados.
import React from 'react';
import {Boneco, COR, Camada, Colina, Fogos, Folha, Nuvem, Placa, Predios, Tique, Txt, serie} from '../../pecas/mito';

// Folha de calendário: faixa do mês em cima, dia grande embaixo.
const Cal: React.FC<{x: number; y: number; s?: number; mes: string; dia: string; rot?: number; cor?: string}> = ({x, y, s = 1, mes, dia, rot = 0, cor = COR.vermelho}) => (
	<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
		<rect x={-230} y={-230} width={460} height={490} rx={40} fill={COR.tinta} opacity={0.25} transform="translate(14 18)" />
		<rect x={-230} y={-230} width={460} height={490} rx={40} fill={COR.creme} />
		<path d="M-230 -80 V-190 Q-230 -230 -190 -230 H190 Q230 -230 230 -190 V-80 Z" fill={cor} />
		{[-130, 130].map((a) => <rect key={a} x={a - 16} y={-266} width={32} height={90} rx={16} fill="#8d8aa8" />)}
		<Txt x={0} y={-126} tam={92} cor={COR.creme}>{mes}</Txt>
		<Txt x={0} y={180} tam={270} cor={COR.tinta}>{dia}</Txt>
	</g>
);
const Londres: React.FC<{t: number}> = ({t}) => (
	<g>
		<Nuvem x={((t * 60) % 1300) - 100} y={690} s={0.7} opacity={0.7} />
		<Predios y={1270} cor="#3b3266" semente={4} alt={300} t={t} />
		<g><rect x={760} y={720} width={130} height={560} fill="#c9a060" /><path d="M750 720 L825 600 L900 720Z" fill="#5a4a7a" /><circle cx={825} cy={800} r={46} fill={COR.creme} /><path d={`M825 800 v-30 M825 800 l${Math.cos(t * 2) * 26} ${Math.sin(t * 2) * 26}`} stroke={COR.tinta} strokeWidth={8} /></g>
		<Colina y={1330} cor="#2d2650" semente={6} />
	</g>
);

export const pecas = serie('mano', [
	{ceu: 'noite', fase: '', titulo: [['ANO NOVO', -1, undefined, 190], ['EM MARÇO!', -1, COR.vermelho, 170]], art: ({t, mola}) => (<Camada><Fogos t={t} n={7} /><Cal x={540} y={1010 + Math.sin(t * 3) * 16} s={0.92 + 0.08 * mola(0)} mes="MARÇO" dia="25" rot={Math.sin(t * 2.4) * 4} /></Camada>)},
	{ceu: 'frio', fase: '', tremor: 'm0', titulo: [['SEMPRE FOI', 0.05, undefined, 150], ['EM JANEIRO?', 'm0', COR.tinta, 160]], art: ({t, m}) => (<Camada><Cal x={400} y={900} s={0.8} mes="JANEIRO" dia="1" rot={-6 + Math.sin(t * 3) * 3} cor="#3f5aa0" /><Boneco x={830} y={1360} s={0.75} t={t} roupa="sueter" cor={COR.azul} expressao={t > m(0) ? 'desconfiado' : 'sorriso'} /></Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['NA INGLATERRA', 0.05, undefined, 140], ['COMEÇAVA EM MARÇO', 'm0', COR.vermelho, 105]], art: ({t, mola, m}) => (<Camada><Londres t={t} /><Cal x={330} y={920} s={0.62 * mola(m(0))} mes="MARÇO" dia="25" rot={-5} /></Camada>)},
	{ceu: 'roxo', fase: '', titulo: [['DIA 24:', 0.05, undefined, 180], ['ANO VELHO', 'm0', COR.tinta, 165]], art: ({t, mola, m}) => (<Camada><Cal x={540} y={920 + Math.sin(t * 2.6) * 14} mes="MARÇO" dia="24" rot={-3} cor="#6b5a8a" /><Placa x={540} y={1180} texto="ANO VELHO" p={mola(m(0))} /></Camada>)},
	{ceu: 'dia', fase: '', tremor: 'm0', titulo: [['DIA 25:', 0.05, undefined, 180], ['VIROU O ANO', 'm0', COR.vermelho, 150]], art: ({t, mola}) => (<Camada><Fogos t={t} n={4} /><Cal x={540 - 700 * Math.min(1, t / 0.9)} y={900} mes="MARÇO" dia="24" rot={-30 * Math.min(1, t)} cor="#6b5a8a" /><Cal x={540} y={920} s={0.4 + 0.6 * mola(0.3)} mes="MARÇO" dia="25" rot={Math.sin(t * 3) * 3} /></Camada>)},
	{ceu: 'papel', fase: '', claro: true, numero: {valor: '1752', tam: 280, y: 290}, art: ({t, mola, m}) => (<Camada><Folha x={540} y={940 + Math.sin(t * 2.4) * 12} w={520} h={520} linhas={7} rot={-3}><Txt x={0} y={-160} tam={90}>LEI</Txt></Folha><g transform={`translate(720 1090) scale(${mola(m(0))}) rotate(-12)`}><circle r={120} fill={COR.vermelho} /><Txt x={0} y={24} tam={70} cor={COR.creme}>JAN 1</Txt></g></Camada>)},
	{ceu: 'aurora', fase: '', titulo: [['JANEIRO É', 0.05, undefined, 160], ['DE JÚLIO CÉSAR', 'm0', COR.ouro2, 130]], art: ({t, mola}) => (<Camada><Colina y={1300} cor="#3c5a7a" semente={2} /><Boneco x={330} y={1360} s={0.85} t={t} roupa="toga" chapeu="louros" expressao="convencido" /><Cal x={760} y={950} s={0.55 * mola(0.4)} mes="JANEIRO" dia="1" rot={6 + Math.sin(t * 3) * 3} /></Camada>)},
	{ceu: 'verde', fase: '', titulo: [['CADA LUGAR', 0.05, undefined, 150], ['CONTAVA DE UM JEITO', 'm0', COR.tinta, 98]], art: ({t, mola}) => (<Camada>{[['DEZEMBRO', '25', 260, 820], ['MARÇO', '1', 800, 870], ['MARÇO', '25', 520, 1060]].map(([mes, dia, x, y], i) => <Cal key={String(x)} x={Number(x)} y={Number(y) + Math.sin(t * 3 + i * 2) * 18} s={0.52 * mola(0.15 + i * 0.35)} mes={String(mes)} dia={String(dia)} rot={(i - 1) * 7} cor={['#3c7a4a', '#3f5aa0', COR.vermelho][i]} />)}</Camada>)},
	{ceu: 'entardecer', fase: '', titulo: [['E O SEU ANO', 0.05, undefined, 150], ['COMEÇA QUANDO?', 'm0', COR.vermelho, 125]], art: ({t}) => (<Camada><Cal x={430} y={920} s={0.8} mes="?" dia="?" rot={Math.sin(t * 2.5) * 6} /><Boneco x={850} y={1360} s={0.68} t={t} roupa="casaco" cor={COR.ouro2} expressao="surpreso" /></Camada>)},
	{ceu: 'noite', fase: '', cta: true, linha: 'PARA O PRÓXIMO', raios: COR.ouro, art: ({t, mola}) => (<Camada><Fogos t={t} n={5} /><Cal x={480} y={1000} s={0.6} mes="MARÇO" dia="25" rot={Math.sin(t * 3) * 5} /><Tique x={830} y={860} s={1.2} p={mola(1.4)} /></Camada>)},
]);

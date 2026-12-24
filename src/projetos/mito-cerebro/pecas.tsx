// Cenas do mito-cerebro (não usamos só 10% do cérebro).
import React from 'react';
import {Balao, Boneco, COR, Camada, Estrelas, Folha, LivroAberto, Lua, Mesa, Placa, Poeira, Sala, Tique, Txt, Zzz, eo, rnd, serie} from '../../pecas/mito';

// acesa: fração das bolinhas ligadas; dano: buraco escuro.
const Cerebro: React.FC<{x: number; y: number; s?: number; t: number; acesa?: number; dano?: boolean; dorme?: boolean}> = ({x, y, s = 1, t, acesa = 1, dano, dorme}) => (
	<g transform={`translate(${x} ${y}) scale(${s * (1 + Math.sin(t * 3) * 0.012)})`}>
		<path d="M-60 -250 C-190 -290 -330 -190 -310 -70 C-390 0 -340 140 -230 140 C-210 230 -80 240 -30 180 C20 250 170 240 200 160 C310 170 380 40 310 -50 C350 -170 210 -290 70 -250 C40 -290 -30 -290 -60 -250Z" fill={acesa > 0.5 ? '#ff8fb0' : '#7d7f99'} />
		<path d="M60 180 C70 260 110 290 150 300 L180 250 L150 170Z" fill="#c96a86" />
		<path d="M-10 -255 C30 -160 -50 -100 0 -20 C40 50 -40 110 -30 180 M-310 -70 C-220 -110 -170 -30 -190 40 M-230 140 C-190 70 -110 90 -100 30 M-150 -230 C-120 -150 -190 -150 -180 -110 M310 -50 C220 -90 170 -10 190 60 M200 160 C190 90 110 100 110 40 M140 -250 C100 -180 190 -140 170 -100" stroke={COR.tinta} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.3} />
		{Array.from({length: 46}, (_, i) => {
			const a = rnd(i) * 6.283;
			const r = Math.sqrt(rnd(i + 5));
			const on = (i * 37) % 46 < 46 * acesa;
			return on ? <circle key={i} cx={Math.cos(a) * r * 270} cy={-30 + Math.sin(a) * r * 185} r={9 + rnd(i + 2) * 9} fill={dorme ? '#9fd0ff' : '#ffe27a'} opacity={0.35 + 0.65 * Math.abs(Math.sin(t * (dorme ? 1.5 : 4) + i))} /> : null;
		})}
		{dano && <g><circle cx={150} cy={-90} r={84} fill={COR.tinta} opacity={0.85} /><path d="M110 -130 L190 -50 M190 -130 L110 -50" stroke={COR.vermelho} strokeWidth={24} strokeLinecap="round" /></g>}
	</g>
);
const Escritorio: React.FC<{cor?: string}> = ({cor = '#35506a'}) => <Camada k={0.6}><Sala parede={cor} yChao={1330} /></Camada>;

export const pecas = serie('mcer', [
	{ceu: 'roxo', titulo: [['VOCÊ USA SÓ', -1, undefined, 130], ['10%?', -1, COR.vermelho, 210]], art: ({t}) => (<Camada><Cerebro x={540} y={1060} s={1.15} t={t} acesa={1 - 0.9 * eo(t / 1.6)} /></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, titulo: [['TE CONTARAM', 0.05, undefined, 128], ['90% DORMINDO', 'm0', COR.tinta, 125]], art: ({t}) => (<Camada><Cerebro x={540} y={1050} t={t} acesa={0.1} /><Zzz x={720} y={780} t={t} /></Camada>)},
	{ceu: 'teatro', titulo: [['VIROU FILME', 0.05, undefined, 130], ['E CURSO', 'm0', COR.ouro2, 160]], art: ({t, mola, m}) => (<Camada><g transform={`translate(540 960) scale(${1 + t * 0.03})`}><rect x={-380} y={-270} width={760} height={480} rx={30} fill="#11132a" /><Txt x={0} y={-90} tam={88} cor={COR.ouro}>DESPERTE OS</Txt><Txt x={0} y={90} tam={160} cor="#fff">90%</Txt></g><Placa x={540} y={1280} s={1.1} texto="INSCREVA-SE" cor={COR.vermelho} tinta="#fff" p={mola(m(0))} /></Camada>)},
	{ceu: 'vermelho', tremor: 'm0', raios: COR.creme, carimbo: {texto: 'MITO', em: 'm0', y: 900, s: 1.6}, titulo: [['SÓ QUE', 0.05, undefined, 150]], art: ({t}) => (<Camada><Cerebro x={540} y={1040} s={1 + t * 0.04} t={t} acesa={0.1} /></Camada>)},
	{ceu: 'noite', fase: 'verdade', titulo: [['O EXAME MOSTRA', 0.05, undefined, 115], ['ATÉ DORMINDO', 'm0', COR.ouro2, 130]], art: ({t, m}) => (<><Camada k={0.3}><Estrelas t={t} /><Lua x={880} y={660} s={0.6} /></Camada><Camada><Cerebro x={540} y={1060} s={1.1} t={t} dorme={t > m(0)} />{t > m(0) && <Zzz x={760} y={760} t={t} />}</Camada></>)},
	{ceu: 'frio', fase: 'verdade', titulo: [['OUTRA PROVA', 0.05, undefined, 130], ['SE SOBRASSE...', 'm0', COR.vermelho, 115]], art: ({t, m}) => (<Camada><Cerebro x={540} y={1050} s={1.05} t={t} dano={t > m(0)} /></Camada>)},
	{ceu: 'noite', fase: 'verdade', tremor: 'm0', titulo: [['QUASE TODA LESÃO', 0.05, undefined, 105], ['TEM PERDA', 'm0', COR.vermelho, 150]], art: ({t}) => (<Camada><Cerebro x={540} y={1050} s={1.05} t={t} dano acesa={0.8} />{['FALA', 'MEMÓRIA', 'MOVIMENTO'].map((tx, i) => <Placa key={tx} x={235 + i * 290} y={720 + (i % 2) * 500} s={0.85} texto={tx} p={eo((t - 0.3 - i * 0.3) / 0.3)} />)}</Camada>)},
	{ceu: 'papel', fase: 'verdade', claro: true, numero: {valor: '2%', rotulo: 'O CÉREBRO É SÓ', sub: 'DO SEU PESO', y: 250, tam: 280}, art: ({t}) => (<Camada><g transform={`translate(540 1180) rotate(${Math.sin(t * 2) * 5 - 6})`}><rect x={-380} y={-14} width={760} height={28} rx={14} fill={COR.madeira2} /><rect x={-360} y={-200} width={200} height={190} rx={40} fill="#3f5aa0" /><g transform="translate(270 -90) scale(0.3)"><Cerebro x={0} y={0} t={t} /></g></g><path d="M540 1190 L470 1320 H610Z" fill={COR.madeira} /></Camada>)},
	{ceu: 'vermelho', fase: 'verdade', numero: {valor: '20%', rotulo: 'MAS GASTA', sub: 'DA ENERGIA DO CORPO', y: 250, tam: 280}, art: ({t}) => (<Camada><Cerebro x={540} y={1120} s={0.72} t={t} />{[0, 1, 2, 3].map((i) => <path key={i} transform={`translate(${170 + i * 245} ${1280 - ((t * 120 + i * 90) % 280)})`} d="M14 -60 L-30 16 H0 L-12 70 L34 -10 H4Z" fill={COR.ouro} />)}</Camada>)},
	{ceu: 'verde', fase: 'verdade', titulo: [['TANTA ENERGIA', 0.05, undefined, 120], ['PRA DESLIGAR?', 'm0', COR.vermelho, 120]], art: ({t, mola, m}) => (<Camada><Cerebro x={540} y={1050} s={1.05} t={t} /><Tique x={840} y={780} s={1.8} x2 p={mola(m(0))} /></Camada>)},
	{ceu: 'oficina', fase: 'verdade', titulo: [['E O NÚMERO?', 0.05, undefined, 140], ['NINGUÉM SABE', 'm0', COR.ouro2, 120]], art: ({t}) => (<Camada><Txt x={540} y={1150} tam={460} cor={COR.creme}>10</Txt><Txt x={840 + Math.sin(t * 3) * 14} y={820} tam={240} cor={COR.ouro}>?</Txt><Poeira t={t} /></Camada>)},
	{ceu: 'oficina', fase: 'verdade', numero: {valor: '1936', rotulo: 'O PREFÁCIO DE UM LIVRO', sub: 'DE AUTOAJUDA ESPALHOU', y: 250, tam: 270}, art: ({t}) => (<><Escritorio cor="#5a2c33" /><Camada><Mesa y={1270} /><LivroAberto x={540} y={1110 - t * 6} s={0.82} /><Poeira t={t} /></Camada></>)},
	{ceu: 'aurora', fase: 'verdade', numero: {valor: '59%', rotulo: 'PESQUISA NO RIO', sub: 'COM FACULDADE ACREDITAVAM', y: 250, tam: 270}, art: ({t}) => (<Camada>{[0, 1, 2, 3, 4].map((i) => <Boneco key={i} x={160 + i * 190} y={1390} s={0.62} t={t} fase={i} roupa={i % 2 ? 'camisa' : 'terno'} cor={i < 3 ? '#dc3331' : '#596184'} expressao={i < 3 ? 'convencido' : 'desconfiado'} />)}</Camada>)},
	{ceu: 'verde', fase: 'verdade', raios: COR.creme, titulo: [['CÉREBRO INTEIRO', 0.05, undefined, 110], ['MUDA O TREINO', 'm0', COR.ouro2, 120]], art: ({t}) => (<><Camada><Cerebro x={540} y={1000} s={0.95 + t * 0.02} t={t} /><g transform={`translate(540 ${1280 - Math.abs(Math.sin(t * 4)) * 60})`}><rect x={-260} y={-14} width={520} height={28} fill="#c9d3e6" />{[-1, 1].map((l) => <g key={l} transform={`translate(${l * 260} 0)`}><rect x={-30} y={-80} width={60} height={160} rx={18} fill={COR.tinta} /></g>)}</g></Camada></>)},
	{ceu: 'roxo', fase: '', titulo: [['VOCÊ', 0.05, undefined, 150], ['ACREDITAVA?', 'm0', COR.vermelho, 130]], art: ({t, mola, m}) => (<><Escritorio /><Camada><Boneco x={350} y={1660} s={1.45} t={t} roupa="sueter" cor="#2f7a63" expressao="surpreso" bracoD={[40, 120]} /><Balao x={760} y={860} w={380} h={300} p={mola(m(0))}><g transform="scale(0.34)"><Cerebro x={0} y={0} t={t} /></g></Balao></Camada></>)},
	{ceu: 'vermelho', fase: '', cta: true, raios: COR.ouro, art: ({t}) => (<Camada><Cerebro x={540} y={1120} s={0.6} t={t} /></Camada>)},
]);

// Três vídeos da bolsa térmica 23 L (rascunhos da conta nova): desafio, leve de casa, parece pequena.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Pecas} from '../../pecas/peca';
import {anton, poppins} from '../../motor/tema';
import {Aviso, BOCA, BolsaFrente, BolsaFundo, C, Cozinha, Defs, Fecho, Garrafa, Gelo, Lanche, Lata, Legendas, Praia, Sombra, Titulo, k, pop, posVoo, tempoDe, useT, type Voo} from './kit';
import tr1 from './transcricao.json';
import tr2 from '../bolsa-termica-2/transcricao.json';
import tr3 from '../bolsa-termica-3/transcricao.json';

const g = (cor?: string) => <Garrafa cor={cor} />;

// Itens no chão/mesa que voam para dentro. Os que já entraram ficam com o topo aparecendo, atrás da frente da bolsa.
const BolsaCheia: React.FC<{t: number; voos: Voo[]; aberta: number; x: number; y: number; e: number; pulo?: number}> = ({t, voos, aberta, x, y, e, pulo = 0}) => {
	const estado = voos.map((v) => ({v, ...posVoo(v, t)}));
	const item = (s: (typeof estado)[number], i: number) => (
		<g key={i} transform={`translate(${s.x} ${s.y}) rotate(${s.rot}) scale(${s.v.e ?? 1})`}>
			{s.v.el}
		</g>
	);
	// batida da bolsa quando um item chega
	let bate = 0;
	for (const v of voos) {
		const d = t - (v.em + 0.65);
		if (d > 0 && d < 0.35) bate = Math.max(bate, Math.sin((d / 0.35) * Math.PI) * 0.045);
	}
	return (
		<>
			<Sombra x={x} y={y + 6} rx={320 * e} />
			{estado.filter((s) => s.p === 0).map((s, i) => (
				<Sombra key={i} x={x + s.x * e} y={y + s.y * e + 4} rx={70 * e} o={0.22} />
			))}
			<g transform={`translate(${x} ${y - pulo}) scale(${e})`}>
				<g transform={`scale(${1 + bate} ${1 - bate})`}>
					<BolsaFundo aberta={aberta} />
				</g>
				{aberta > 0.5 ? estado.filter((s) => s.p >= 0.85).map(item) : null}
				<g transform={`scale(${1 + bate} ${1 - bate})`}>
					<BolsaFrente aberta={aberta} />
				</g>
				{estado.filter((s) => s.p < 0.85).map(item)}
			</g>
		</>
	);
};

// ================================================================ 1) Será que cabe tudo?
const Video1: React.FC = () => {
	const t = useT();
	const T = tempoDe(tr1);
	const essa = T('Essa é');
	const garrafas = T('Primeiro entram');
	const latas = T('Depois as');
	const lanche = T('Agora o');
	const gelo = T('E o gelo');
	const fecha = T('Fecha o');
	const fim = T('Na sua');
	const sac = T('Toque na');
	const voos: Voo[] = [
		{em: garrafas + 0.5, de: [-430, -40], para: [-120, BOCA + 120], el: g()},
		{em: garrafas + 1.5, de: [430, -40], para: [130, BOCA + 120], el: g('#4b8df0'), rot: -14},
		{em: latas + 0.1, de: [-300, 80], para: [-200, BOCA + 80], el: <Lata />},
		{em: latas + 0.75, de: [-130, 115], para: [-60, BOCA + 90], el: <Lata cor="#9b6be0" />},
		{em: latas + 1.4, de: [60, 115], para: [60, BOCA + 90], el: <Lata cor="#f2a12e" />},
		{em: latas + 2.05, de: [220, 80], para: [200, BOCA + 80], el: <Lata />},
		{em: lanche + 0.4, de: [360, 140], para: [-60, BOCA + 30], e: 0.95, el: <Lanche />},
		{em: lanche + 1.1, de: [-380, 150], para: [90, BOCA + 25], e: 0.95, el: <Lanche />, rot: -18},
		...[0, 1, 2, 3, 4, 5].map((i): Voo => ({em: gelo + 1.2 + i * 0.22, de: [i % 2 ? 760 : -760, -520 - i * 20], para: [-190 + i * 76, BOCA + 45 + (i % 2) * 14], el: <Gelo />})),
	];
	const aberta = k(t, essa + 1.2, essa + 1.8) * (1 - k(t, fecha + 0.35, fecha + 0.9));
	// Gancho: mesa cheia e bolsa; depois a câmera aproxima da bolsa.
	const zoom = 1 + 0.07 * k(t, garrafas, garrafas + 1) - 0.07 * k(t, fecha - 0.2, fecha + 0.6);
	const pulo = 90 * Math.sin(Math.PI * k(t, fecha + 1.6, fecha + 2.3));
	return (
		<AbsoluteFill>
			<svg width={1080} height={1920}>
				<Defs />
				<g transform={`translate(540 1100) scale(${zoom}) translate(-540 -1100)`}>
					<Cozinha t={t} />
					{/* itens esperando: pulam um a um quando são citados */}
					<BolsaCheia t={t} voos={voos} aberta={aberta} x={540} y={1240} e={0.86} pulo={pulo} />
				</g>
				{[0, 1, 2, 3, 4, 5].map((i) => {
					const p = k(t, fecha + 1.0 + i * 0.05, fecha + 1.9 + i * 0.05);
					const a = (i / 6) * Math.PI * 2;
					return p > 0 && p < 1 ? <circle key={i} cx={540 + Math.cos(a) * (300 + p * 180)} cy={900 + Math.sin(a) * (300 + p * 180)} r={16 * (1 - p)} fill={C.sol} /> : null;
				})}
			</svg>
			<Titulo t={t} de={0} ate={essa} linhas={['Será que', 'cabe tudo?']} tam={140} y={230} />
			<Titulo t={t} de={essa} ate={garrafas} linhas={['Bolsa térmica', '23 litros']} tam={120} y={220} />
			<Titulo t={t} de={garrafas} ate={latas} linhas={['1. Garrafas']} y={220} />
			<Titulo t={t} de={latas} ate={lanche} linhas={['2. Latinhas']} y={220} />
			<Titulo t={t} de={lanche} ate={gelo} linhas={['3. Lanche']} y={220} />
			<Titulo t={t} de={gelo} ate={fecha} linhas={['4. E o gelo?']} y={220} />
			<Titulo t={t} de={fecha} ate={fim} linhas={['Fechou!', 'É só levar']} y={220} />
			<Titulo t={t} de={fim} ate={sac} linhas={['O que não', 'pode faltar', 'na sua?']} y={160} tam={96} />
			<Aviso />
			<Fecho t={t} de={sac} pergunta="O que não pode faltar na sua? Comenta!" />
			<Legendas tr={tr1} y={1480} ate={sac - 0.1} />
		</AbsoluteFill>
	);
};

// ================================================================ 2) Leve sua bebida de casa
const Video2: React.FC = () => {
	const t = useT();
	const T = tempoDe(tr2);
	const assim = T('Assim você');
	const essa = T('Essa é');
	const casa = T('Em casa');
	const fechou = T('Fechou é');
	const praia = T('Lá na');
	const abrir = T('é abrir');
	const naoso = T('E não');
	const passeio = T('passeio no');
	const pique = T('piquenique e');
	const trab = T('trabalho Qual') - 0.0;
	const qual = T('Qual é');
	const sac = T('Toque na');
	const voos: Voo[] = [
		...[0, 1, 2, 3].map((i): Voo => ({em: T('gelo as') - 0.1 + i * 0.12, de: [-760, -620 + i * 40], para: [-150 + i * 100, BOCA + 50], el: <Gelo />})),
		{em: T('as latinhas') + 0.1, de: [-360, 90], para: [-190, BOCA + 75], el: <Lata />},
		{em: T('as latinhas') + 0.4, de: [-200, 120], para: [-70, BOCA + 85], el: <Lata cor="#f2a12e" />},
		{em: T('as garrafas') + 0.1, de: [400, -20], para: [110, BOCA + 120], el: g(), rot: -14},
		{em: T('o lanche') + 0.1, de: [330, 140], para: [40, BOCA + 30], e: 0.95, el: <Lanche />},
	];
	const aberta = k(t, casa - 0.4, casa + 0.1) * (1 - k(t, fechou, fechou + 0.45));
	const aberta2 = k(t, abrir, abrir + 0.5) * (1 - k(t, naoso - 0.4, naoso));
	// A bolsa sai de cena andando até a praia.
	const anda = k(t, fechou + 0.9, praia + 0.35);
	const sobe = (em: number) => -110 * Math.sin(Math.PI * k(t, em, em + 0.55));
	const locais = [
		{em: passeio, nome: 'Passeio', cor: '#4b8df0'},
		{em: pique, nome: 'Piquenique', cor: '#3fae4a'},
		{em: trab, nome: 'Trabalho', cor: '#9b6be0'},
	];
	return (
		<AbsoluteFill>
			<svg width={1080} height={1920}>
				<Defs />
				{t < praia ? (
					<g>
						{t < essa ? (
							<g>
								<Praia t={t} />
								<g transform={`translate(640 1250) scale(${0.75 * pop(t + 0.3, 0)})`}>
									<BolsaFundo aberta={0} />
									<BolsaFrente aberta={0} />
								</g>
							</g>
						) : (
							<g>
								<Cozinha t={t} />
								<BolsaCheia t={t} voos={voos} aberta={aberta} x={540 + anda * anda * 1100} y={1240} e={0.86} pulo={Math.abs(Math.sin(anda * Math.PI * 4)) * 70 * (anda > 0 ? 1 : 0)} />
							</g>
						)}
					</g>
				) : (
					<g>
						<g transform={`translate(540 1100) scale(${1 + 0.08 * k(t, abrir, abrir + 2)}) translate(-540 -1100)`}>
							<Praia t={t} />
							<Sombra x={640} y={1262} rx={250} />
							<g transform={`translate(${640 - 1000 * (1 - k(t, praia, praia + 0.8))} 1255) scale(0.75)`}>
								<BolsaFundo aberta={aberta2} />
								{aberta2 > 0.5 ? (
									<g>
										<g transform={`translate(-130 ${BOCA + 80 + sobe(abrir + 0.7)})`}>
											<Lata />
										</g>
										<g transform={`translate(120 ${BOCA + 110 + sobe(abrir + 1.0)})`}>
											<Garrafa />
										</g>
										{[-200, -40, 40, 200].map((x) => (
											<g key={x} transform={`translate(${x} ${BOCA + 45})`}>
												<Gelo s={0.8} />
											</g>
										))}
									</g>
								) : null}
								<BolsaFrente aberta={aberta2} />
							</g>
						</g>
					</g>
				)}
			</svg>
			{t >= naoso && t < qual ? (
				<AbsoluteFill style={{background: `rgba(11,42,58,${0.92 * k(t, naoso, naoso + 0.3)})`}}>
					<div style={{position: 'absolute', top: 540, left: 120, right: 120, display: 'flex', flexDirection: 'column', gap: 44}}>
						{locais.map((l) => (
							<div key={l.nome} style={{transform: `scale(${pop(t, l.em - 0.1)})`, background: l.cor, border: `8px solid ${C.creme}`, borderRadius: 40, padding: '34px 0 44px', textAlign: 'center', fontFamily: anton, fontSize: 108, color: '#fff', textTransform: 'uppercase', boxShadow: '0 16px 0 rgba(0,0,0,0.25)'}}>
								{l.nome}
							</div>
						))}
					</div>
				</AbsoluteFill>
			) : null}
			<Titulo t={t} de={0} ate={assim} linhas={['Vai pra praia?', 'Leva de casa']} tam={118} y={230} />
			<Titulo t={t} de={assim} ate={essa} linhas={['Sem depender', 'de comprar lá']} y={230} />
			<Titulo t={t} de={essa} ate={casa} linhas={['Bolsa térmica', '23 litros']} tam={120} y={220} />
			<Titulo t={t} de={casa} ate={fechou} linhas={['Prepara', 'em casa']} y={220} />
			<Titulo t={t} de={fechou} ate={praia} linhas={['Fechou!', 'É só levar']} y={220} />
			<Titulo t={t} de={praia} ate={naoso} linhas={['É abrir', 'e pegar']} y={220} />
			<Titulo t={t} de={naoso} ate={qual} linhas={['Não é', 'só praia']} y={180} tam={104} />
			<Titulo t={t} de={qual} ate={sac} linhas={['Qual é o', 'próximo', 'passeio?']} y={160} tam={96} />
			<Aviso />
			<Fecho t={t} de={sac} pergunta="Qual é o seu próximo passeio? Comenta!" />
			<Legendas tr={tr2} y={1480} ate={sac - 0.1} />
		</AbsoluteFill>
	);
};

// ================================================================ 3) Parece pequena, mas...
const Video3: React.FC = () => {
	const t = useT();
	const T = tempoDe(tr3);
	const olha = T('Então olha');
	const pensa = T('Pensa assim');
	const claro = T('Claro que');
	const mas = T('Mas já');
	const essa = T('É uma');
	const pra = T('Pra praia');
	const ai = T('E aí');
	const sac = T('Toque na');
	const contaIni = T('é o');
	const n = Math.floor(23 * k(t, contaIni, claro - 0.3, (x) => x));
	const cresce = 0.42 + 0.53 * k(t, olha + 0.8, olha + 1.6);
	const voos: Voo[] = [
		{em: T('bebidas latinhas') - 0.1, de: [-430, -20], para: [-120, BOCA + 120], el: g('#4b8df0')},
		{em: T('latinhas garrafas') + 0.0, de: [-340, 120], para: [-200, BOCA + 80], el: <Lata />},
		{em: T('latinhas garrafas') + 0.3, de: [-160, 140], para: [200, BOCA + 80], el: <Lata cor="#9b6be0" />},
		{em: T('garrafas e') + 0.0, de: [430, -20], para: [110, BOCA + 120], el: g(), rot: -14},
		{em: T('e lanche') + 0.1, de: [320, 140], para: [0, BOCA + 30], e: 0.95, el: <Lanche />},
	];
	const aberta = k(t, essa, essa + 0.5) * (1 - k(t, pra - 0.1, pra + 0.4));
	const grade = t >= pensa && t < essa - 0.05;
	const lugares = [
		{em: T('Pra praia'), nome: 'Praia', cor: C.coral},
		{em: T('passeio piquenique'), nome: 'Passeio', cor: '#4b8df0'},
		{em: T('piquenique ou'), nome: 'Piquenique', cor: '#3fae4a'},
		{em: T('trabalho E'), nome: 'Trabalho', cor: '#9b6be0'},
	];
	return (
		<AbsoluteFill>
			<svg width={1080} height={1920}>
				<Defs />
				<rect width={1080} height={1920} fill={C.coral} />
				<g transform={`translate(540 1000) rotate(${t * 4})`} opacity={0.12}>
					{Array.from({length: 16}, (_, i) => (
						<path key={i} d="M0 0 L-130 -1500 L130 -1500 Z" fill="#fff" transform={`rotate(${i * 22.5})`} />
					))}
				</g>
				<ellipse cx={540} cy={1180} rx={460} ry={80} fill={C.creme} />
				{grade ? (
					<g>
						<rect x={90} y={480} width={900} height={865} rx={50} fill={C.noite} stroke={C.creme} strokeWidth={10} />
						{Array.from({length: 23}, (_, i) => {
							const col = i % 6;
							const lin = Math.floor(i / 6);
							const s = i < n ? pop(t, contaIni + (i / 23) * (claro - 0.3 - contaIni), 13) : 0;
							const x = 180 + col * 144 + (lin === 3 ? 72 : 0);
							const y = 680 + lin * 165;
							return (
								<g key={i}>
									<rect x={x - 48} y={y - 140} width={96} height={146} rx={22} fill="none" stroke="#fff" strokeOpacity={0.18} strokeWidth={4} strokeDasharray="10 8" />
									<g transform={`translate(${x} ${y}) scale(${0.44 * s})`}>
										<Garrafa cor={C.mar} />
									</g>
								</g>
							);
						})}
						<text x={540} y={1300} textAnchor="middle" fontFamily={anton} fontSize={76} fill={C.sol}>
							{n} × 1 LITRO
						</text>
					</g>
				) : (
					<BolsaCheia t={t} voos={t >= essa ? voos : []} aberta={aberta} x={540} y={1180} e={t < essa ? cresce : 0.92 - 0.18 * k(t, pra - 0.2, pra + 0.3) * (1 - k(t, ai - 0.3, ai))} pulo={70 * Math.sin(Math.PI * k(t, pra + 0.45, pra + 1)) + (t >= ai ? Math.abs(Math.sin((t - ai) * 4)) * 24 : 0)} />
				)}
				{t < olha + 0.8 ? (
					<text x={820 + Math.sin(t * 9) * 8} y={900} textAnchor="middle" fontFamily={anton} fontSize={240} fill={C.sol} stroke={C.tinta} strokeWidth={10} opacity={pop(t + 0.3, 0)}>
						?
					</text>
				) : null}
			</svg>
			{t >= pra && t < ai ? (
				<div style={{position: 'absolute', top: 370, left: 90, right: 90, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 28}}>
					{lugares.map((l) => (
						<div key={l.nome} style={{transform: `scale(${pop(t, l.em)})`, background: C.noite, border: `7px solid ${C.creme}`, borderRadius: 30, padding: '10px 0 18px', width: 420, textAlign: 'center', fontFamily: anton, fontSize: 66, color: '#fff', textTransform: 'uppercase'}}>
							{l.nome}
						</div>
					))}
				</div>
			) : null}
			<Titulo t={t} de={0} ate={olha} linhas={['Parece', 'pequena?']} tam={150} y={230} />
			<Titulo t={t} de={olha} ate={pensa} linhas={['São', '23 litros']} tam={160} y={230} />
			<Titulo t={t} de={pensa} ate={claro} linhas={['Em volume,', 'é como...']} y={140} tam={104} />
			<Titulo t={t} de={claro} ate={essa} linhas={['A arrumação', 'muda com o formato']} y={220} tam={76} />
			<Titulo t={t} de={essa} ate={pra} linhas={['Gelados', 'aí dentro']} y={170} tam={100} />
			<Titulo t={t} de={pra} ate={ai} linhas={['Pra onde levar']} y={180} tam={100} />
			<Titulo t={t} de={ai} ate={sac} linhas={['Achava que', 'era menor?']} y={180} tam={104} />
			{t >= mas && t < essa ? <div style={{position: 'absolute', top: 1372, width: '100%', textAlign: 'center', fontFamily: poppins, fontWeight: 900, fontSize: 46, color: C.tinta}}>Dá pra ter uma ideia do espaço</div> : null}
			<Aviso />
			<Fecho t={t} de={sac} pergunta="Você achava que era menor? Responde nos comentários!" />
			<Legendas tr={tr3} y={1480} ate={sac - 0.1} />
		</AbsoluteFill>
	);
};

export const pecas: Pecas = {bolsaTermica1: Video1, bolsaTermica2: Video2, bolsaTermica3: Video3};

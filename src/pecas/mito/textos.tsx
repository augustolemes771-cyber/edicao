// Kit "mito x verdade" · tipografia e marcas da série (HTML por cima do desenho; passe em <Quadro texto={...}>).
// Faixa segura: y 190..1320, x 60..940 (a coluna da direita e a base são da interface do TikTok).
import React from 'react';
import {anton, inter, poppins} from '../../motor/tema';
import {COR, L, eo, escuro, mix, rnd, useUid} from './base';

const sombraTxt = (n = 8) => `${Array.from({length: n}, (_, i) => `0 ${i + 1}px 0 ${COR.tinta}`).join(',')}, 0 ${n + 6}px 26px rgba(20,10,40,.55)`;

export type Linha = {t: string; cor?: string; tam?: number; caixa?: string; em?: number};
// Título de impacto: cada linha entra por baixo no seu tempo (em, segundos locais); caixa = tarja colorida atrás.
// em negativo ou `ja` = já está na tela no quadro 0.
export const Titulo: React.FC<{linhas: Linha[]; t: number; y?: number; x?: number; ja?: boolean; alinhar?: 'center' | 'left'; sai?: number}> = ({linhas, t, y = 290, x = 0, ja, alinhar = 'center', sai}) => {
	const fora = sai === undefined ? 0 : L((t - sai) / 0.15);
	return (
		<div style={{position: 'absolute', top: y, left: 60 + x, width: 960, textAlign: alinhar, fontFamily: anton, opacity: 1 - fora, transform: `translateY(${-fora * 40}px)`}}>
			{linhas.map((l, i) => {
				const k = ja ? 1 : eo((t - (l.em ?? i * 0.12)) / 0.32);
				if (k <= 0) return <div key={i} style={{fontSize: l.tam ?? 118, lineHeight: 1.16, visibility: 'hidden'}}>{l.t}</div>;
				return (
					<div key={i} style={{fontSize: l.tam ?? 118, lineHeight: 1.16, opacity: L(k * 3), transform: `translateY(${(1 - k) * 70}px) rotate(${l.caixa ? -2 : 0}deg) scale(${mix(0.86, 1, k)})`}}>
						<span style={{display: 'inline-block', color: l.cor ?? COR.creme, letterSpacing: '0.01em', padding: l.caixa ? '0 0.2em' : 0, background: l.caixa, borderRadius: 14, boxShadow: l.caixa ? `0 10px 0 ${escuro(l.caixa, 0.4)}, 0 20px 34px rgba(20,10,40,.4)` : undefined, textShadow: l.caixa ? `0 5px 0 ${escuro(l.caixa, 0.35)}` : sombraTxt(), WebkitTextStroke: l.caixa ? undefined : `10px ${COR.tinta}`, paintOrder: 'stroke fill'}}>{l.t}</span>
					</div>
				);
			})}
		</div>
	);
};

// Número/ano gigante: os algarismos rolam e travam um a um. rotulo em cima, sub embaixo.
export const Numero: React.FC<{valor: string; t: number; em?: number; y?: number; tam?: number; cor?: string; rotulo?: string; sub?: string}> = ({valor, t, em = 0, y = 280, tam = 300, cor = COR.ouro, rotulo, sub}) => {
	const k0 = eo((t - em) / 0.25);
	const chip: React.CSSProperties = {display: 'inline-block', fontFamily: poppins, fontWeight: 800, fontSize: 44, letterSpacing: '0.06em', color: COR.tinta, background: COR.creme, padding: '4px 30px', borderRadius: 12, boxShadow: `0 8px 0 ${COR.papel2}, 0 16px 26px rgba(20,10,40,.35)`};
	return (
		<div style={{position: 'absolute', top: y, left: 0, width: 1080, textAlign: 'center', fontFamily: anton, opacity: L(k0 * 2)}}>
			{rotulo && <div style={{...chip, transform: `translateY(${(1 - k0) * 30}px) rotate(-2deg)`, marginBottom: 14}}>{rotulo}</div>}
			<div style={{display: 'flex', justifyContent: 'center', height: tam * 1.2, lineHeight: 1.2, fontSize: tam, transform: `scale(${mix(0.8, 1, k0) + Math.max(0, t - em) * 0.008})`}}>
				{valor.split('').map((c, i) => {
					const n = parseInt(c, 10);
					const estilo: React.CSSProperties = {color: cor, WebkitTextStroke: `${tam * 0.06}px ${COR.tinta}`, paintOrder: 'stroke fill', textShadow: sombraTxt(Math.round(tam / 24))};
					if (Number.isNaN(n)) return <span key={i} style={estilo}>{c}</span>;
					const k = eo((t - em - i * 0.05) / 0.5);
					const pos = (1 - k) * (7 + i * 2);
					const atual = n - pos;
					const base = Math.floor(atual);
					const frac = atual - base;
					const d = (v: number) => ((v % 10) + 10) % 10;
					return (
						<span key={i} style={{position: 'relative', display: 'inline-block', filter: k < 0.9 ? `blur(${(1 - k) * 5}px)` : undefined}}>
							<span style={{visibility: 'hidden'}}>{c}</span>
							<span style={{...estilo, position: 'absolute', left: 0, right: 0, top: 0, transform: `translateY(${-frac * 100}%)`, opacity: frac > 0.01 ? 1 - frac * 0.7 : 1}}>{d(base)}</span>
							{frac > 0.01 && <span style={{...estilo, position: 'absolute', left: 0, right: 0, top: 0, transform: `translateY(${(1 - frac) * 100}%)`, opacity: frac}}>{d(base + 1)}</span>}
						</span>
					);
				})}
			</div>
			{sub && <div style={{...chip, transform: `translateY(${(1 - k0) * -20}px) rotate(1.5deg)`, marginTop: 8}}>{sub}</div>}
		</div>
	);
};

// Carimbo de borracha: bate em `em` (segundos locais). tipo MITO (vermelho), VERDADE (verde) ou texto livre.
export const Carimbo: React.FC<{tipo?: 'MITO' | 'VERDADE'; texto?: string; cor?: string; t: number; em?: number; x?: number; y?: number; s?: number; rot?: number}> = ({tipo = 'MITO', texto, cor, t, em = 0, x = 540, y = 820, s = 1, rot = -12}) => {
	const id = useUid();
	if (t < em) return null;
	const k = L((t - em) / 0.13);
	const esc = mix(2.7, 1, k * k) + (k >= 1 ? 0.07 * Math.exp(-(t - em - 0.13) * 11) * Math.cos((t - em) * 38) : 0);
	const c = cor ?? (tipo === 'MITO' ? COR.vermelho : COR.verde);
	const txt = texto ?? tipo;
	const w = Math.max(420, txt.length * 128 + 110);
	const onda = L((t - em - 0.1) / 0.45);
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
			<defs>
				<mask id={id}>
					<rect x={-w} y={-300} width={w * 2} height={600} fill="#fff" />
					{Array.from({length: 46}, (_, i) => <circle key={i} cx={(rnd(i + 1) - 0.5) * w} cy={(rnd(i + 60) - 0.5) * 300} r={1.5 + rnd(i + 9) ** 3 * 13} fill="#000" />)}
				</mask>
			</defs>
			<g transform={`translate(${x} ${y})`}>
				{onda > 0 && onda < 1 && Array.from({length: 14}, (_, i) => { const a = (i / 14) * 6.283; const r = (w / 2) * s * mix(0.75, 1.35, eo(onda)); return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r * 0.62} r={24 * (1 - onda) * (0.6 + rnd(i))} fill={COR.creme} opacity={0.8} />; })}
				<g transform={`rotate(${rot}) scale(${esc * s})`} opacity={L(k * 2)}>
					<rect x={-w / 2 - 14} y={-150} width={w + 28} height={300} rx={34} fill={COR.creme} />
					<g mask={`url(#${id})`}>
						<rect x={-w / 2} y={-136} width={w} height={272} rx={26} fill="none" stroke={c} strokeWidth={18} />
						<rect x={-w / 2 + 24} y={-112} width={w - 48} height={224} rx={14} fill="none" stroke={c} strokeWidth={6} />
						<text textAnchor="middle" y={80} fontFamily={anton} fontSize={216} fill={c} textLength={w - 110} lengthAdjust="spacingAndGlyphs">{txt}</text>
					</g>
				</g>
			</g>
		</svg>
	);
};

// Selo fixo da série (canto de cima). fase: 'mito' = O QUE CONTAM, 'verdade' = O QUE ACONTECEU. vira: anima a troca no começo da cena.
export const Selo: React.FC<{t: number; fase: 'mito' | 'verdade'; vira?: boolean}> = ({t, fase, vira}) => {
	const k = vira ? eo(t / 0.4) : 1;
	const c = fase === 'mito' ? COR.vermelho : COR.verde;
	const base: React.CSSProperties = {fontFamily: poppins, fontWeight: 800, fontSize: 29, letterSpacing: '0.04em', lineHeight: '54px', padding: '0 20px', whiteSpace: 'nowrap'};
	return (
		<div style={{position: 'absolute', top: 188, left: 60, display: 'flex', borderRadius: 14, overflow: 'hidden', boxShadow: `0 6px 0 ${COR.tinta}, 0 14px 24px rgba(20,10,40,.4)`}}>
			<div style={{...base, background: COR.tinta, color: COR.creme}}>TE CONTARAM <span style={{color: COR.ouro}}>ERRADO</span></div>
			<div style={{...base, background: c, color: '#fff', transform: `translateY(${(1 - k) * -54}px)`}}>{fase === 'mito' ? 'A VERSÃO QUE CONTAM' : 'O QUE ACONTECEU'}</div>
		</div>
	);
};

// Etiqueta com nome (personagem, lugar): tarja creme com a segunda linha colorida.
export const Etiqueta: React.FC<{nome: string; sub?: string; t: number; em?: number; y?: number; x?: number; cor?: string}> = ({nome, sub, t, em = 0, y = 300, x = 60, cor = COR.vermelho}) => {
	const k = eo((t - em) / 0.35);
	const k2 = eo((t - em - 0.12) / 0.35);
	if (k <= 0) return null;
	return (
		<div style={{position: 'absolute', top: y, left: x, transform: 'rotate(-2deg)', transformOrigin: 'left top'}}>
			<div style={{clipPath: `inset(-40px ${(1 - k) * 100}% -40px -40px)`}}>
				<span style={{display: 'inline-block', fontFamily: anton, fontSize: 96, lineHeight: 1.24, padding: '0 28px', background: COR.creme, color: COR.tinta, borderRadius: 12, boxShadow: `0 10px 0 ${COR.papel2}, 0 20px 30px rgba(20,10,40,.4)`}}>{nome}</span>
			</div>
			{sub && <div style={{clipPath: `inset(-40px ${(1 - k2) * 100}% -40px -40px)`, marginTop: 2, marginLeft: 26}}><span style={{display: 'inline-block', fontFamily: poppins, fontWeight: 800, fontSize: 42, letterSpacing: '0.05em', padding: '4px 24px', background: cor, color: '#fff', borderRadius: 10}}>{sub}</span></div>}
		</div>
	);
};

// Chamada final: "SIGA para o próximo mito" + botão com o @ que é apertado em `toque`.
export const CtaFinal: React.FC<{t: number; arroba?: string; em?: number; toque?: number; y?: number; linha?: string}> = ({t, arroba = '@augusto7kkkkk', em = 0, toque = 1.3, y = 280, linha = 'PARA O PRÓXIMO MITO'}) => {
	const k = eo((t - em) / 0.35);
	const k2 = eo((t - em - 0.15) / 0.35);
	const ap = t < toque ? 0 : Math.exp(-(t - toque) * 9);
	const seguindo = t > toque + 0.05;
	const pulsa = 1 + Math.sin(t * 6) * 0.015;
	return (
		<div style={{position: 'absolute', top: y, left: 0, width: 1080, textAlign: 'center'}}>
			<div style={{fontFamily: anton, fontSize: 230, lineHeight: 1.12, color: COR.ouro, WebkitTextStroke: `16px ${COR.tinta}`, paintOrder: 'stroke fill', textShadow: sombraTxt(10), opacity: L(k * 2), transform: `scale(${mix(0.6, 1, k) * pulsa})`}}>SIGA</div>
			<div style={{fontFamily: anton, fontSize: 84, lineHeight: 1.15, color: COR.creme, WebkitTextStroke: `10px ${COR.tinta}`, paintOrder: 'stroke fill', textShadow: sombraTxt(6), opacity: L(k2 * 2), transform: `translateY(${(1 - k2) * 40}px)`}}>{linha}</div>
			<div style={{marginTop: 26, opacity: L(k2 * 2), transform: `scale(${(1 - ap * 0.1) * mix(0.8, 1, k2)})`}}>
				<span style={{display: 'inline-flex', alignItems: 'center', gap: 22, background: COR.creme, borderRadius: 60, padding: '14px 18px 14px 40px', boxShadow: `0 10px 0 ${COR.papel2}, 0 22px 36px rgba(20,10,40,.45)`}}>
					<span style={{fontFamily: inter, fontWeight: 800, fontSize: 52, color: COR.tinta}}>{arroba}</span>
					<span style={{fontFamily: poppins, fontWeight: 800, fontSize: 40, color: '#fff', background: seguindo ? COR.verde : COR.vermelho, borderRadius: 40, padding: '10px 30px', minWidth: 170}}>{seguindo ? '✓' : 'Seguir'}</span>
				</span>
			</div>
		</div>
	);
};

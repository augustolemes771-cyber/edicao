// Fábrica de cenas da série "mito x verdade": cada vídeo descreve as cenas como dados + desenho.
import React from 'react';
import type {CenaPeca, Pecas} from '../peca';
import {Camada, COR, Halo, Quadro, Raios, useMito, type Ceu, type Passagem, type Ponto, type Tempo} from './base';
import {Carimbo, CtaFinal, Etiqueta, Numero, Selo, Titulo} from './textos';

export type Spec = {
	ceu: Ceu;
	de?: Ponto;
	para?: Ponto;
	entra?: Passagem;
	fase?: 'mito' | 'verdade' | '';
	// [texto, quando (s locais; negativo = já na tela; "m0" = marco), cor da tarja, tamanho]
	titulo?: [string, number | string, string?, number?][];
	ty?: number;
	numero?: {valor: string; rotulo?: string; sub?: string; y?: number; tam?: number};
	carimbo?: {texto: string; verde?: boolean; em?: number | string; y?: number; x?: number; s?: number};
	etiqueta?: {nome: string; sub?: string; y?: number};
	cta?: boolean;
	linha?: string; // texto sob o SIGA
	tremor?: number | string;
	raios?: string;
	halo?: number; // altura do halo
	claro?: boolean; // fundo claro: vinheta leve
	art: (c: Tempo) => React.ReactNode;
};

const CICLO: Passagem[] = ['empurra', 'faixas', 'corte', 'circulo', 'papel', 'corte', 'tinta'];
const CORES = [COR.vermelho, COR.verde2, COR.tinta, COR.ouro2, COR.noite2];

export const serie = (prefixo: string, specs: Spec[]): Pecas => {
	const passagem = (i: number): Passagem => specs[i]?.entra ?? (i === 0 ? 'corte' : CICLO[i % CICLO.length]);
	const pecas: Pecas = {};
	specs.forEach((s, i) => {
		const C: React.FC<{cena: CenaPeca}> = ({cena}) => {
			const c = useMito(cena);
			const {t} = c;
			const q = (v: number | string | undefined, d: number) => (v === undefined ? d : typeof v === 'number' ? v : c.m(Number(v.slice(1))));
			const fase = s.fase ?? 'mito';
			const sai = i + 1 < specs.length ? passagem(i + 1) : 'corte';
			return (
				<Quadro
					cena={cena}
					ceu={s.ceu}
					de={s.de ?? [540, 960, i % 2 ? 1.14 : 1]}
					para={s.para ?? [i % 3 === 0 ? 500 : 580, 920, i % 2 ? 1.02 : 1.16]}
					entra={passagem(i)}
					sai={sai}
					corEntra={CORES[i % CORES.length]}
					corSai={CORES[(i + 1) % CORES.length]}
					tremor={s.tremor === undefined ? undefined : q(s.tremor, 0)}
					vinheta={s.claro ? 0.3 : 0.5}
					base={s.claro ? 0.72 : 0.6}
					texto={
						<>
							{fase && <Selo t={t} fase={fase} vira={fase === 'verdade' && specs[i - 1]?.fase !== 'verdade'} />}
							{s.titulo && <Titulo t={t} y={s.ty ?? 268} linhas={s.titulo.map(([tx, em, caixa, tam], j) => ({t: tx, em: q(em, j * 0.12) < 0 ? -1 : q(em, j * 0.12), tam: tam ?? 110, caixa, cor: caixa ? (caixa === COR.creme ? COR.tinta : '#fff') : undefined}))} />}
							{s.numero && <Numero valor={s.numero.valor} t={t} em={0.1} y={s.numero.y ?? 280} tam={s.numero.tam ?? 320} rotulo={s.numero.rotulo} sub={s.numero.sub} />}
							{s.etiqueta && <Etiqueta t={t} em={0.2} nome={s.etiqueta.nome} sub={s.etiqueta.sub} y={s.etiqueta.y ?? 300} />}
							{s.carimbo && <Carimbo texto={s.carimbo.texto} cor={s.carimbo.verde ? COR.verde : COR.vermelho} t={t} em={q(s.carimbo.em, 0.2)} x={s.carimbo.x ?? 540} y={s.carimbo.y ?? 900} s={s.carimbo.s ?? 0.9} />}
							{s.cta && <CtaFinal t={t} em={0.1} toque={1.5} y={300} linha={s.linha} />}
						</>
					}
				>
					{s.raios && (
						<Camada k={0.25}>
							<Raios y={900} giro={t * 11} cor={s.raios} opacity={0.17} />
						</Camada>
					)}
					{s.halo !== undefined && (
						<Camada k={0.6}>
							<Halo y={s.halo} r={640} />
						</Camada>
					)}
					{s.art(c)}
				</Quadro>
			);
		};
		pecas[`${prefixo}${String(i + 1).padStart(2, '0')}`] = C;
	});
	return pecas;
};

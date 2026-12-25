// monalisa-1911 · orquestra: âncoras na narração, câmera, textos e sons.
import React from 'react';
import type {Busca} from '../../motor/palavras';
import type {Cena, Som} from '../../motor/plano';
import type {CenaPeca} from '../../pecas/peca';
import {D, V3} from '../seca-1877/base';
import {Palco, Plano, cenasHistoria} from '../hist-comum/ui';
import {Bau, CIANO, FOG, Florenca, Galeria, Multidao, OURO, Paris, Policia, ROXO, VERM} from './mundos';

// cenários: 0 galeria, 1 Paris, 2 polícia e jornais, 3 baú, 4 Florença, 5 multidão
const P0: V3 = [1.4, 3.4, 12], A0: V3 = [0, 3.9, 0];
const planos = (T: D): Plano[] => [
	[0, 0, 0.45, [[0, P0, A0], [T.sumiu, [0, 3.6, 10], [0, 4, 0]], [T.eMuseu, [-3, 3, 10], [0, 3.6, 0]], [T.noFinal - 0.1, [-1, 3.4, 8], [0, 3.8, 0]]]],
	[T.noFinal, 0, 0.45, [[T.noFinal, [6, 5, 13], [0, 3.4, 0]], [T.esse, [2, 3, 10], [0, 3.8, 0]], [T.paris, [-2, 2.4, 9], [0, 3.6, 0]]]],
	[T.paris, 1, 0.55, [[T.paris, [-6, 8, 20], [0, 3.5, -6]], [T.homem, [-3, 3, 11], [-0.4, 2.2, 0]], [T.sai, [1.5, 2.2, 8.5], [0.8, 2.2, 0]], [T.pintura, [3.2, 2.0, 6.5], [2, 1.9, 0]], [T.vincenzo, [1, 2.4, 6.5], [2.6, 2.2, 0]], [T.trabalhado, [7, 3.2, 10], [2, 3, -3]], [T.outro, [8, 5, 13], [1, 3.4, -5]]]],
	[T.outro, 0, 0.45, [[T.outro, [-6, 4, 12], [0, 3.6, 0]], [T.pintor, [-2, 3.4, 10], [0, 3.8, 0]], [T.vazia, [0, 3.6, 8], [0, 3.9, 0]], [T.policia, [0.6, 3.8, 7], [0, 4, 0]]]],
	[T.policia, 2, 0.55, [[T.policia, [0, 4, 13], [0, 3, 0]], [T.poeta, [-2.6, 2.6, 8.5], [-1.4, 2.4, 0]], [T.picasso, [2.6, 2.6, 8.5], [1.4, 2.4, 0]], [T.jornais - 0.3, [0, 3.2, 12], [0, 3, 0]], [T.rosto, [0.6, 3, 9], [0, 3.2, 0]], [T.ela, [0, 3, 8], [0, 3.2, 0]]]],
	[T.ela, 3, 0.45, [[T.ela, [-4, 4.5, 11], [0, 1.6, 0]], [T.bau - 0.4, [0, 3.2, 8], [0, 1.6, 0]], [T.emParis, [2.2, 3.6, 6.6], [0, 1.8, 0]], [T.anos, [-1.5, 3, 9], [0, 2.4, 0]], [T.ate, [0, 3.6, 10], [0, 2.4, 0]]]],
	[T.ate, 4, 0.5, [[T.ate, [8, 7, 17], [-1, 5, -10]], [T.florenca, [3, 4.5, 13], [-1.5, 4.5, -10]], [T.assinou, [1.2, 5, 5.4], [0, 1.6, 0]], [T.leonardo, [0.6, 3.6, 3.8], [0.1, 1.2, 0.3]], [T.comerciante - 0.2, [-3, 3.4, 8], [0, 2.4, 0]], [T.diretor, [-1.4, 2.8, 6.8], [0, 2.6, 0]], [T.original, [0.3, 2.8, 5.4], [0, 2.8, 0]], [T.eAPolicia, [3, 3.6, 8.5], [0, 2.6, 0]], [T.disse, [-2.5, 3, 9], [0, 2.6, 0]], [T.ficou - 0.3, [0, 2.8, 8.5], [0, 2.5, 0]], [T.eOQuadro, [1.6, 2.6, 9.5], [0, 2.6, 0]]]],
	[T.eOQuadro, 5, 0.5, [[T.eOQuadro, [0, 5, 8], [0, 3.6, 0]], [T.sumiu2, [-4, 6, 11], [0, 3.2, 1]], [T.virou, [5, 7, 13], [0, 2.8, 1]], [T.quer, [0, 6.5, 14], [0, 2.8, 0]], [T.asVezes, [0, 4.4, 11], [0, 3.4, 0]]]],
	[T.asVezes, 0, 0.45, [[T.asVezes, [-4, 4, 10], [0, 3.8, 0]], [T.enxerga, [0, 3.8, 8], [0, 3.9, 0]], [T.cta, [1, 3.6, 8.6], [0, 3.9, 0]]]],
	[T.cta, 0, 0.45, [[T.cta, [-5, 5, 14], [0, 3.4, 0]], [T.cta + 1.2, [-1, 3.8, 12.5], [0, 3.8, 0]], [T.fim, P0, A0]]],
];

export const monalisa: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const T = (cena.dados as {T: D}).T;
	const mundo = (m: number, s: number) => {
		if (m === 0) {
			// depois do roubo a parede continua vazia; em "Às vezes" o quadro some de novo; no fim (s negativo) está lá
			const em = s > T.asVezes - 0.1 && s < T.cta ? T.enxerga : s >= T.outro - 0.1 && s < T.asVezes - 0.1 ? -99 : s >= T.cta ? 9999 : T.sumiu;
			return <Galeria s={s} T={{...T, sumiu: em}} />;
		}
		return m === 1 ? <Paris s={s} T={T} /> : m === 2 ? <Policia s={s} T={T} /> : m === 3 ? <Bau s={s} T={T} /> : m === 4 ? <Florenca s={s} T={T} /> : <Multidao s={s} T={T} />;
	};
	return (
		<Palco cena={cena} h={{
			T, fog: FOG, planos: planos(T), mundo,
			gancho: {cima: 'A MONA LISA', meio: 'SUMIU', baixo: 'DA PAREDE', cor: VERM, tam: 280, ate: T.noFinal - 0.1},
			caps: [[T.paris + 0.08, T.homem - 0.1, 'O ROUBO', OURO], [T.policia + 0.08, T.poeta - 0.3, 'OS SUSPEITOS', VERM], [T.ela + 0.08, T.bau - 0.15, 'O ESCONDERIJO', ROXO], [T.ate + 0.08, T.florenca - 0.1, 'A VENDA', CIANO], [T.eOQuadro + 0.08, T.sumiu2 - 0.15, 'A FAMA', OURO]],
			frases: [
				[T.noFinal, T.esse - 0.08, 'O ROUBO', CIANO, 230, 'NO FINAL'],
				[T.esse, T.paris - 0.1, <>MUDOU<br />O QUADRO?</>, OURO, 180, 'O QUE ELE'],
				[T.homem - 0.05, T.sai - 0.08, 'PARIS', OURO, 290, undefined, '1911'],
				[T.sai, T.pintura - 0.08, 'AVENTAL', CIANO, 250, 'UM HOMEM DE', 'BRANCO'],
				[T.pintura, T.vincenzo - 0.1, 'ESCONDIDA', OURO, 210, 'COM A PINTURA'],
				[T.vincenzo, T.trabalhado - 0.08, 'PERUGGIA', CIANO, 230, 'VINCENZO'],
				[T.trabalhado, T.outro - 0.1, <>TRABALHOU<br />NO MUSEU</>, OURO, 170, 'ELE JÁ'],
				[T.outro + 0.05, T.vazia - 0.1, <>NO OUTRO<br />DIA</>, CIANO, 180],
				[T.vazia - 0.05, T.policia - 0.1, 'VAZIA', VERM, 320, 'SÓ A PAREDE'],
				[T.poeta - 0.25, T.picasso - 0.45, 'UM POETA', ROXO, 220, 'PRENDERAM'],
				[T.picasso - 0.4, T.jornais - 0.1, 'PICASSO', CIANO, 270, 'CHAMARAM ATÉ', 'PARA DEPOR'],
				[T.rosto - 0.05, T.ela - 0.1, <>NO MUNDO<br />TODO</>, OURO, 180, 'AQUELE ROSTO'],
				[T.bau - 0.1, T.emParis - 0.08, 'NUM BAÚ', OURO, 240, 'ESCONDIDA'],
				[T.emParis, T.anos - 0.55, 'EM PARIS', ROXO, 230],
				[T.anos - 0.5, T.ate - 0.1, '2 ANOS', VERM, 300, 'POR MAIS DE'],
				[T.florenca - 0.05, T.assinou - 0.08, 'FLORENÇA', CIANO, 220, 'TENTOU VENDER EM'],
				[T.assinou, T.comerciante - 0.15, '“LEONARDO”', OURO, 180, 'ASSINOU COMO'],
				[T.comerciante, T.original - 0.25, <>UM DIRETOR<br />DE MUSEU</>, CIANO, 160, 'CHAMARAM'],
				[T.original - 0.2, T.eAPolicia - 0.08, 'ORIGINAL', '#50ffb0', 240, 'ERA O'],
				[T.eAPolicia, T.disse - 0.08, 'POLÍCIA', VERM, 260, 'E VEIO A'],
				[T.disse, T.ficou - 0.1, <>AMOR À<br />ITÁLIA</>, OURO, 210, '“FOI POR'],
				[T.ficou, T.eOQuadro - 0.1, 'POUCOS', CIANO, 260, 'FICOU PRESO', 'MESES'],
				[T.sumiu2 - 0.1, T.virou - 0.08, 'SUMIU', VERM, 300, 'O QUADRO QUE'],
				[T.virou, T.asVezes - 0.1, <>TODO MUNDO<br />QUER VER</>, OURO, 160, 'VIROU O QUE'],
				[T.asVezes, T.enxerga - 0.08, 'ÀS VEZES', ROXO, 230],
				[T.enxerga, T.cta - 0.1, 'O QUE PERDE', OURO, 160, 'A GENTE SÓ ENXERGA'],
			],
		}} />
	);
};

export const cenasMonalisa = (b: Busca): Cena[] => {
	const i = (f: string) => b.say(f).inicio;
	const T: D = {
		sumiu: b.at('sumiu'), eMuseu: i('E o museu'), noFinal: i('No final') - 0.12, esse: i('o que esse'),
		paris: b.at('Paris') - 0.16, homem: i('Um homem'), sai: b.at('avental'), pintura: i('com a pintura'), vincenzo: b.at('Vincenzo') - 0.1, trabalhado: b.at('trabalhado'),
		outro: i('No outro') - 0.14, pintor: b.at('pintor'), vazia: b.at('vazia'),
		policia: i('A polícia prendeu') - 0.14, poeta: b.at('poeta'), picasso: b.at('Picasso'), jornais: b.at('jornais'), rosto: i('aquele rosto'),
		ela: i('E ela') - 0.14, bau: b.at('baú'), emParis: i('em Paris'), anos: i('dois anos'),
		ate: i('Até que') - 0.14, florenca: b.at('Florença'), assinou: b.at('Assinou'), leonardo: b.at('Leonardo'), comerciante: b.at('comerciante'), diretor: b.at('diretor'), original: b.at('original'), eAPolicia: i('E a polícia'), disse: i('Ele disse'), ficou: b.at('Ficou'),
		eOQuadro: i('E o quadro') - 0.14, sumiu2: i('que sumiu'), virou: b.at('virou'), quer: b.at('quer'),
		asVezes: i('Às vezes') - 0.14, enxerga: b.at('enxerga'),
		cta: i('Segue Histórias') - 0.12, handle: b.at('Motions'), fim: b.say('pra ver a próxima').fim + 0.45,
	};
	const sons: [number, Som, number][] = [
		[0, 'grave', 0.5], [T.sumiu, 'pro_whoosh', 0.55], [T.noFinal - 0.3, 'pro_whoosh_curto', 0.4], [T.esse, 'pro_pulso', 0.4],
		[T.paris - 0.3, 'pro_whoosh', 0.45], [T.sai, 'pro_swipe', 0.35], [T.vincenzo, 'pro_frase', 0.35],
		[T.outro - 0.3, 'pro_whoosh', 0.45], [T.vazia, 'boom', 0.45],
		[T.policia - 0.3, 'pro_whoosh', 0.45], [T.poeta, 'pro_pouso', 0.45], [T.picasso, 'pro_pouso', 0.45], [T.jornais - 0.3, 'pro_swipe', 0.5],
		[T.ela - 0.3, 'pro_whoosh', 0.45], [T.bau - 0.5, 'subida', 0.4], [T.anos - 0.5, 'pro_tick', 0.45],
		[T.ate - 0.3, 'pro_whoosh', 0.45], [T.assinou, 'pro_digita', 0.35], [T.original - 0.15, 'pro_pop', 0.5], [T.eAPolicia, 'pro_pulso', 0.45], [T.ficou - 0.2, 'pro_pouso', 0.55],
		[T.eOQuadro - 0.3, 'pro_whoosh', 0.45], [T.sumiu2, 'subida', 0.4], [T.quer, 'pro_pop', 0.4],
		[T.asVezes - 0.3, 'pro_whoosh', 0.4], [T.enxerga, 'apagao', 0.4], [T.cta - 0.3, 'pro_whoosh', 0.4], [T.handle, 'pro_pop', 0.45],
	];
	return cenasHistoria('monalisaRoubo', T, sons);
};

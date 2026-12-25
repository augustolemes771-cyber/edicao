// melado-1919 · orquestra: âncoras na narração, câmera, textos e sons.
import React from 'react';
import type {Busca} from '../../motor/palavras';
import type {Cena, Som} from '../../motor/plano';
import type {CenaPeca} from '../../pecas/peca';
import {D, V3} from '../seca-1877/base';
import {Palco, Plano, cenasHistoria} from '../hist-comum/ui';
import {AMBAR, Armadilha, Bairro, CIANO, Estouro, FOG, Pintura, RuaOnda, Tribunal, VERM} from './mundos';

// cenários: 0 rua e onda, 1 bairro, 2 pintura, 3 estouro, 4 armadilha, 5 tribunal
const P0: V3 = [1.2, 3.2, 13], A0: V3 = [0, 3, -4];
const planos = (T: D): Plano[] => [
	[0, 0, 0.55, [[0, P0, A0], [T.eNao, [-1.2, 2.2, 11], [0, 2.6, -3]], [T.noFinal - 0.1, [0.5, 1.6, 9.5], [0, 2.4, 0]]]],
	[T.noFinal, 0, 0.55, [[T.noFinal, [8, 9, 14], [0, 1.5, -2]], [T.boston, [2, 11, 17], [0, 1.5, -4]]]],
	[T.boston, 1, 0.55, [[T.boston, [12, 10, 20], [0, 4, -3]], [T.tanque, [4, 4, 15], [0, 4.6, -3]], [T.nove, [-6, 6, 13], [0, 4.4, -3]], [T.ele, [-7, 3, 11], [0, 4, -3]], [T.rangia, [-3, 2.4, 10], [0, 4, -3]], [T.vazava, [1.5, 4, 8.5], [0, 3.6, -1]], [T.moradores, [4.6, 2.0, 8.5], [0.4, 1.3, 0]], [T.solucao, [-3.5, 1.8, 8], [0, 1.6, 0]]]],
	[T.solucao, 2, 0.5, [[T.solucao, [5.5, 3, 11], [0, 2.6, -2]], [T.pintar, [1, 2.4, 9.5], [0, 2.4, -2]], [T.assim, [-5, 5, 12], [0, 4, -3]], [T.dia, [0, 6, 17], [0, 4.4, -3]]]],
	[T.dia, 3, 0.55, [[T.dia, [0, 6, 6], [0, 4, -16]], [T.estourou, [1.5, 10.5, 5], [0, 2, -14]], [T.onda, [-2, 9, 15], [0, 1.5, -10]], [T.arrancou, [3, 3.4, 11], [-1, 1.8, -3]], [T.trem, [-7, 6, 9], [0, 3.4, -7]], [T.noFrio, [-2, 3, 12], [0, 2.4, -4]]]],
	[T.noFrio, 4, 0.5, [[T.noFrio, [6, 6, 12], [0, 0.5, -3]], [T.engrossava, [3, 2.4, 6], [1, 0.6, 0]], [T.quem, [-2.5, 2.6, 6.5], [-0.2, 0.9, -0.5]], [T.vinte, [0, 1.8, 4.6], [-0.1, 0.5, -0.6]], [T.cerca, [1, 7, 11], [0, 0.6, -3]], [T.empresa, [0, 9, 13], [0, 0.6, -4]]]],
	[T.empresa, 5, 0.5, [[T.empresa, [-5, 3, 9], [-1, 2.4, -1]], [T.bomba, [-2.6, 2.6, 6.5], [-1.5, 2.3, 0]], [T.seis, [5, 5, 12], [0, 3, -2]], [T.decisao, [0, 4, 10.5], [0, 3.4, -2]], [T.culpa, [2.4, 3.2, 7.5], [0.6, 2.6, -1]], [T.tem, [0, 4, 11], [0, 3, -2]]]],
	[T.tem, 2, 0.5, [[T.tem, [-6, 4, 12], [0, 3.6, -3]], [T.alguem, [-1, 3, 10.5], [0, 3, -2]], [T.cta, [2, 3.4, 10], [0, 3.4, -2]]]],
	[T.cta, 0, 0.55, [[T.cta, [-5, 7, 17], [0, 2, -4]], [T.cta + 1.4, [-1.5, 4.5, 15], [0, 2.6, -4]], [T.fim, P0, A0]]],
];

export const melado: React.FC<{cena: CenaPeca}> = ({cena}) => {
	const T = (cena.dados as {T: D}).T;
	// no trecho final da pintura o relógio volta para o tanque já pintado
	const mundo = (m: number, s: number) =>
		m === 0 ? <RuaOnda s={s} T={T} /> : m === 1 ? <Bairro s={s} T={T} /> : m === 2 ? <Pintura s={s} T={T} /> : m === 3 ? <Estouro s={s} T={T} /> : m === 4 ? <Armadilha s={s} T={T} /> : <Tribunal s={s} T={T} />;
	return (
		<Palco cena={cena} h={{
			T, fog: FOG, planos: planos(T), mundo,
			gancho: {cima: 'UMA ONDA DE', meio: '8 METROS', baixo: 'DE MELADO', cor: AMBAR, tam: 250, ate: T.noFinal - 0.1},
			caps: [[T.boston + 0.08, T.tanque - 0.1, 'O TANQUE', AMBAR], [T.solucao + 0.05, T.pintar - 0.08, 'A TINTA', AMBAR], [T.dia + 0.08, T.aco - 0.1, 'O ESTOURO', VERM], [T.noFrio + 0.08, T.engrossava - 0.1, 'A ARMADILHA', CIANO], [T.empresa + 0.08, T.bomba - 0.3, 'A CULPA', '#a78bff']],
			frases: [
				[T.noFinal, T.escondia - 0.1, 'A EMPRESA', CIANO, 180, 'NO FINAL'],
				[T.escondia - 0.05, T.boston - 0.1, 'ESCONDIA', VERM, 230, 'COMO ELA'],
				[T.tanque - 0.9, T.nove - 0.08, 'BOSTON', CIANO, 270, 'JANEIRO', '1919'],
				[T.nove - 0.03, T.ele - 0.1, '9 MILHÕES', AMBAR, 210, 'QUASE', 'DE LITROS'],
				[T.ele, T.vazava - 0.08, 'RANGIA', CIANO, 270, 'O TANQUE'],
				[T.vazava, T.moradores - 0.08, 'VAZAVA', AMBAR, 280],
				[T.moradores, T.solucao - 0.1, 'RECOLHIAM', AMBAR, 200, 'OS VIZINHOS', 'O MELADO'],
				[T.pintar, T.assim - 0.08, <>PINTAR<br />DE MARROM</>, AMBAR, 190, 'A SOLUÇÃO'],
				[T.assim, T.dia - 0.1, 'NINGUÉM', VERM, 250, 'ASSIM', 'VIA O VAZAMENTO'],
				[T.aco - 0.05, T.onda - 0.1, 'ESTOUROU', VERM, 230, 'O AÇO'],
				[T.onda, T.arrancou - 0.08, '56 km/h', AMBAR, 250, 'A ONDA CORREU A'],
				[T.arrancou, T.trem - 0.2, <>ARRANCOU<br />CASAS</>, AMBAR, 190],
				[T.trem - 0.15, T.noFrio - 0.1, 'O TREM', CIANO, 250, 'ENTORTOU', 'ELEVADO'],
				[T.engrossava - 0.05, T.quem - 0.08, 'MAIS GROSSO', CIANO, 170, 'NO FRIO'],
				[T.quem, T.vinte - 0.08, 'NÃO SAÍA', CIANO, 240, 'QUEM CAÍA'],
				[T.vinte, T.cerca - 0.08, '21', VERM, 360, undefined, 'PESSOAS MORRERAM'],
				[T.cerca, T.empresa - 0.1, '150', AMBAR, 340, 'CERCA DE', 'FERIDAS'],
				[T.bomba - 0.25, T.seis - 0.08, '“UMA BOMBA”', VERM, 170, 'A DESCULPA'],
				[T.seis, T.decisao - 0.08, '6 ANOS', CIANO, 280, undefined, 'DEPOIS'],
				[T.decisao, T.culpa - 0.08, 'A DECISÃO', CIANO, 210],
				[T.culpa, T.tem - 0.1, <>A CULPA<br />ERA DELA</>, VERM, 190],
				[T.tem, T.alguem - 0.08, 'AVISA', AMBAR, 290, 'TEM TRAGÉDIA QUE', 'ANTES'],
				[T.alguem, T.cta - 0.1, 'TINTA', AMBAR, 290, 'E ALGUÉM SÓ PASSA', 'POR CIMA'],
			],
		}} />
	);
};

export const cenasMelado = (b: Busca): Cena[] => {
	const i = (f: string) => b.say(f).inicio;
	const T: D = {
		eNao: i('E não'), noFinal: i('No final') - 0.12, escondia: b.at('escondia'),
		boston: b.at('Boston') - 0.16, tanque: i('Um tanque'), nove: b.at('nove'), ele: i('Ele rangia') - 0.1, rangia: b.at('rangia'), vazava: b.at('vazava'), moradores: b.at('Moradores'),
		solucao: i('A solução') - 0.14, pintar: b.at('Pintar'), assim: b.at('Assim'), ninguem: b.at('ninguém'),
		dia: i('No dia') - 0.14, aco: i('o aço'), estourou: b.at('estourou'), onda: i('A onda'), arrancou: b.at('Arrancou'), trem: b.at('Entortou'),
		noFrio: i('No frio') - 0.14, engrossava: b.at('engrossava'), quem: b.at('Quem'), vinte: b.at('Vinte'), cerca: b.at('Cerca'),
		empresa: i('A empresa culpou') - 0.16, bomba: b.at('bomba'), seis: i('Seis anos'), decisao: b.at('decisão'), culpa: i('a culpa'),
		tem: i('Tem tragédia') - 0.14, alguem: i('E alguém'),
		cta: i('Segue Histórias') - 0.12, handle: b.at('Motions'), fim: b.say('pra ver a próxima').fim + 0.45,
	};
	const sons: [number, Som, number][] = [
		[0, 'boom', 0.5], [T.eNao, 'pro_swipe', 0.4], [T.noFinal - 0.3, 'pro_whoosh', 0.4], [T.escondia, 'pro_pulso', 0.4],
		[T.boston - 0.3, 'pro_whoosh', 0.45], [T.nove, 'pro_pouso', 0.4], [T.rangia, 'grave', 0.5], [T.vazava, 'pro_pop', 0.4], [T.moradores, 'pro_swipe', 0.35],
		[T.solucao - 0.3, 'pro_whoosh', 0.45], [T.pintar, 'pro_swipe', 0.45], [T.ninguem, 'apagao', 0.4],
		[T.dia - 0.3, 'pro_whoosh', 0.45], [T.aco - 0.4, 'subida', 0.45], [T.estourou, 'boom', 0.6], [T.arrancou, 'pro_quebra', 0.45], [T.trem, 'grave', 0.5],
		[T.noFrio - 0.3, 'vento', 0.45], [T.quem, 'pro_pulso', 0.4], [T.vinte, 'coracao', 0.5],
		[T.empresa - 0.3, 'pro_whoosh', 0.45], [T.bomba - 0.25, 'pro_pop', 0.45], [T.seis, 'pro_tick', 0.4], [T.culpa, 'pro_pouso', 0.55],
		[T.tem - 0.3, 'pro_whoosh', 0.4], [T.alguem, 'pro_swipe', 0.4], [T.cta - 0.3, 'pro_whoosh', 0.4], [T.handle, 'pro_pop', 0.45],
	];
	return cenasHistoria('meladoBoston', T, sons);
};

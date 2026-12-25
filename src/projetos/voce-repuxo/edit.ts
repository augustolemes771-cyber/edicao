import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// "Você é um banhista numa corrente de retorno" (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceRepuxo = criarEdit({
	projeto: 'voce-repuxo',
	peca: 'voceRepuxo',
	transcricao,
	enfase: ['calmo', 'armadilha.', 'segredo.', 'voltar.', 'canal', 'retorno.', 'sumiu.', 'longe.', 'olímpico.', 'afoga.', 'virada.', 'pare.', 'Boie.', 'socorro.', 'lado,', 'paralelo', 'guarda-vidas,', 'Comenta.', 'segue,'],
	sons: [
		[0.1, 'pro_pop', 0.6],
		[t('É a armadilha'), 'pro_quebra', 0.45],
		[t('Embaixo de você'), 'pro_frase', 0.45],
		[t('As ondas empurram'), 'pro_swipe', 0.5],
		[t('Isso é'), 'pro_pulso', 0.55],
		[t('Quando percebe'), 'pro_whoosh', 0.55],
		[t('Ela pode chegar'), 'pro_digita', 0.35],
		[t('Nadar contra'), 'pro_tick', 0.6],
		[t('Aqui vem'), 'pro_whoosh', 0.5],
		[t('Boie'), 'pro_pouso', 0.55],
		[t('Se souber'), 'pro_swipe', 0.5],
		[t('Depois'), 'pro_frase', 0.45],
		[t('E segue'), 'pro_logo', 0.5],
	],
});

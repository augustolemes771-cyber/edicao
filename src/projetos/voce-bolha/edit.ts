import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// "Você é uma bolha de champanhe" (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceBolha = criarEdit({
	projeto: 'voce-bolha',
	peca: 'voceBolha',
	transcricao,
	enfase: ['bolha', 'segundos.', 'preso.', 'cinco', 'pneu', 'rolha', 'cinquenta', 'sozinho.', 'fibra', 'você.', 'trinta', 'engorda,', 'rápido.', 'milhão', 'estoura.', 'aroma', 'brinde', 'virada?', 'segue,'],
	sons: [
		[0.1, 'pro_pop', 0.6],
		[t('Dissolvido'), 'pro_frase', 0.45],
		[t('A pressão aqui'), 'pro_tick', 0.6],
		[t('Meia-noite'), 'pro_pulso', 0.55],
		[t('A rolha voa'), 'pro_quebra', 0.5],
		[t('Precisa de um'), 'pro_swipe', 0.5],
		[t('e nasce você'), 'pro_pop', 0.6],
		[t('Agora você sobe'), 'pro_whoosh', 0.55],
		[t('Uma taça pode'), 'pro_digita', 0.35],
		[t('você estoura'), 'pro_pop', 0.7],
		[t('Ou seja'), 'pro_pouso', 0.55],
		[t('E segue'), 'pro_logo', 0.5],
	],
});

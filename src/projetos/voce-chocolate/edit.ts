import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceChocolate = criarEdit({
	projeto: 'voce-chocolate',
	peca: 'voceChocolate',
	transcricao,
	enfase: ['derreter.', 'chocolate,', 'pior.', 'presa.', 'onze', 'derreter.', 'nada.', 'setenta', 'poça.', 'criança.', 'cachorro.'],
	sons: [
		[0.1, 'pro_whoosh', 0.6],
		[t('Você é um'), 'pro_pop', 0.55],
		[t('A luz'), 'pro_swipe', 0.4],
		[t('Em dez'), 'pro_pulso', 0.5],
		[t('Janela'), 'pro_pop', 0.4],
		[t('E você vira'), 'pro_quebra', 0.4],
		[t('Agora troque'), 'pro_logo', 0.5],
	],
});

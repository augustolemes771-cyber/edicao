import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceTerra = criarEdit({
	projeto: 'voce-terra',
	peca: 'voceTerra',
	transcricao,
	enfase: ['caindo', 'Sol.', 'Terra.', 'perto', 'julho.', 'rápido', 'nevando.', 'inclinação.', 'perto?'],
	sons: [
		[0.1, 'pro_whoosh', 0.6],
		[t('Você é a'), 'pro_pop', 0.55],
		[t('São cento'), 'pro_pulso', 0.5],
		[t('Mas lá'), 'pro_quebra', 0.4],
		[t('É a sua'), 'pro_swipe', 0.45],
		[t('Você achava'), 'pro_logo', 0.5],
	],
});

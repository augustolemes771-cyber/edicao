import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceNeve = criarEdit({
	projeto: 'voce-neve',
	peca: 'voceNeve',
	transcricao,
	enfase: ['escuro.', 'neve', 'derrete.', 'esmaga,', 'bolha.', 'broca', 'virada:', 'trezentas', 'quatrocentas', 'vinte.', 'velho,', 'bolha?'],
	sons: [
		[0.1, 'pro_whoosh', 0.55],
		[t('Você pousa'), 'pro_pop', 0.45],
		[t('O peso'), 'pro_pulso', 0.5],
		[t('Um pouco'), 'pro_frase', 0.45],
		[t('Até que uma'), 'pro_swipe', 0.45],
		[t('A virada'), 'pro_quebra', 0.45],
		[t('Hoje'), 'pro_pulso', 0.5],
		[t('Comenta'), 'pro_logo', 0.5],
	],
});

import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceMosquito = criarEdit({
	projeto: 'voce-mosquito',
	peca: 'voceMosquito',
	transcricao,
	enfase: ["esperar.", "secou.", "não.", "ano.", "acorda.", "larva,", "pupa,", "asas.", "fêmea.", "sangue.", "dia,", "virada:", "bucha.", "baixo.", "Comenta.", "segue,"],
	sons: [
		[0.1, 'pro_pop', 0.6],
		[t('Depois a água'), 'pro_swipe', 0.5],
		[t('Até que'), 'pro_frase', 0.45],
		[t('A água sobe'), 'pro_pouso', 0.55],
		[t('Vira uma'), 'pro_pop', 0.6],
		[t('Depois vira'), 'pro_pop', 0.6],
		[t('Em cerca'), 'pro_whoosh', 0.5],
		[t('Mas você'), 'pro_pulso', 0.55],
		[t('E aqui vem'), 'pro_quebra', 0.45],
		[t('Ou guardar'), 'pro_swipe', 0.5],
		[t('E segue'), 'pro_logo', 0.5],
	],
});

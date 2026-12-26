import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceGranizo = criarEdit({
	projeto: 'voce-granizo',
	peca: 'voceGranizo',
	transcricao,
	enfase: ["pedra.", "gelo.", "gigante:", "líquida.", "congelar.", "novo.", "branca.", "transparente.", "cebola.", "hora.", "virada:", "despenca", "granizo,", "gelo?", "Comenta.", "segue,"],
	sons: [
		[0.1, 'pro_pop', 0.6],
		[t('Mas o ar'), 'pro_whoosh', 0.55],
		[t('Você passa'), 'pro_swipe', 0.5],
		[t('Você bate'), 'pro_quebra', 0.45],
		[t('Ele joga'), 'pro_whoosh', 0.5],
		[t('Por isso'), 'pro_frase', 0.45],
		[t('Para segurar'), 'pro_tick', 0.6],
		[t('E aqui vem'), 'pro_pulso', 0.55],
		[t('No chão'), 'pro_pouso', 0.55],
		[t('Se cair'), 'pro_frase', 0.45],
		[t('E segue'), 'pro_logo', 0.5],
	],
});

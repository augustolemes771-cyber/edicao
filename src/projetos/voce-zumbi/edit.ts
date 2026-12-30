import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceZumbi = criarEdit({
	projeto: 'voce-zumbi',
	peca: 'voceZumbi',
	transcricao,
	enfase: ['pernas.', 'fungo', 'dentro.', 'subir.', 'É', 'ele.', 'morder.', 'solta.', 'cabeça.', 'virada:', 'Dez', 'meses', 'ninguém', 'formigas.', 'levaria?'],
	sons: [
		[0.1, 'pro_whoosh', 0.55],
		[t('um esporo'), 'pro_pop', 0.5],
		[t('Até que'), 'pro_swipe', 0.45],
		[t('morder'), 'pro_quebra', 0.45],
		[t('uma haste'), 'pro_pulso', 0.5],
		[t('A virada'), 'pro_quebra', 0.45],
		[t('Dez meses'), 'pro_frase', 0.45],
		[t('Segue'), 'pro_logo', 0.5],
	],
});

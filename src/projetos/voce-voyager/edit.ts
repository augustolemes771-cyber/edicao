import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceVoyager = criarEdit({
	projeto: 'voce-voyager',
	peca: 'voceVoyager',
	transcricao,
	enfase: ['voz,', 'distante', 'Voyager', 'Saturno.', 'parou.', 'bilhões', 'dia-luz.', 'errado.', 'sumiram.', 'vazio.', 'dia', 'ciência.', 'dourado,', 'português.', 'Paz', 'felicidade'],
	sons: [
		[0.1, 'pro_whoosh', 0.6],
		[t('Você é a'), 'pro_pop', 0.55],
		[t('Saiu'), 'pro_swipe', 0.4],
		[t('Em novembro'), 'pro_pulso', 0.5],
		[t('No dia'), 'pro_quebra', 0.4],
		[t('Um comando'), 'pro_pulso', 0.4],
		[t('Primeiro'), 'pro_pop', 0.45],
		[t('Um disco'), 'pro_logo', 0.5],
	],
});

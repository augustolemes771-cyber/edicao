import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceBalao = criarEdit({
	projeto: 'voce-balao',
	peca: 'voceBalao',
	transcricao,
	enfase: ['estouro', 'balão,', 'incha.', 'borracha', 'mar.', 'água-viva.', 'comida.', 'cuspir.', 'amarrado?'],
	sons: [
		[0.3, 'pro_quebra', 0.45],
		[t('Você é um'), 'pro_pop', 0.55],
		[t('Você sobe'), 'pro_swipe', 0.45],
		[t('Só que'), 'pro_quebra', 0.45],
		[t('Robôs'), 'pro_pulso', 0.45],
		[t('Na sua'), 'pro_logo', 0.5],
	],
});

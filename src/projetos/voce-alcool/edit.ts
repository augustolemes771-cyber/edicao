import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceAlcool = criarEdit({
	projeto: 'voce-alcool',
	peca: 'voceAlcool',
	transcricao,
	enfase: ['fígado', 'desmontar.', 'espumante', 'sangue.', 'acetaldeído.', 'tóxico', 'acetato.', 'água', 'fila.', 'hora.'],
	sons: [
		[0.1, 'pro_whoosh', 0.6],
		[t('Você é um'), 'pro_pop', 0.55],
		[t('Você passa'), 'pro_swipe', 0.45],
		[t('Lá uma'), 'pro_quebra', 0.4],
		[t('Outra enzima'), 'pro_whoosh', 0.45],
		[t('Em média'), 'pro_pulso', 0.5],
		[t('Quantos'), 'pro_logo', 0.5],
	],
});

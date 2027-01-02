import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceRaio = criarEdit({
	projeto: 'voce-raio',
	peca: 'voceRaio',
	transcricao,
	enfase: ['explodir', 'raio.', 'carga', 'ziguezague.', 'cima.', 'baixo', 'Sol.', 'trovão.', 'alcance.'],
	sons: [
		[0.05, 'pro_quebra', 0.6],
		[t('Você é um'), 'pro_pop', 0.55],
		[t('Aí você'), 'pro_swipe', 0.4],
		[t('Lá embaixo'), 'pro_pulso', 0.45],
		[t('E o clarão'), 'pro_whoosh', 0.6],
		[t('É o trovão'), 'pro_quebra', 0.5],
		[t('Quem ouve'), 'pro_logo', 0.5],
	],
});

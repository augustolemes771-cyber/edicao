import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceMeteoro = criarEdit({
	projeto: 'voce-meteoro',
	peca: 'voceMeteoro',
	transcricao,
	enfase: ['fogo.', 'areia.', 'quarenta', 'um', 'brilha.', 'cadente!', 'virada:', 'poeira.', 'asteroide.', 'janeiro,', 'Quadrântidas.', 'norte.', 'faria?'],
	sons: [
		[0.1, 'pro_whoosh', 0.55],
		[t('E a Terra'), 'pro_pulso', 0.55],
		[t('O ar'), 'pro_swipe', 0.5],
		[t('estrela cadente'), 'pro_pop', 0.55],
		[t('A virada'), 'pro_quebra', 0.45],
		[t('Na madrugada'), 'pro_frase', 0.45],
		[t('Segue'), 'pro_logo', 0.5],
	],
});

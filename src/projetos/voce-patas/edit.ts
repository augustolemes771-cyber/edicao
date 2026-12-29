import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const vocePatas = criarEdit({
	projeto: 'voce-patas',
	peca: 'vocePatas',
	transcricao,
	enfase: ['fritando.', 'cachorro', 'cinco', 'asfalto,', 'dois.', 'minuto.', 'pula,', 'puxa.', 'virada:', 'nada.', 'sete', 'passear.', 'teste?', 'Segue,'],
	sons: [
		[0.1, 'pro_pop', 0.6],
		[t('Só que o'), 'pro_quebra', 0.45],
		[t('Nesse calor'), 'pro_tick', 0.6],
		[t('Você pula'), 'pro_swipe', 0.5],
		[t('A virada'), 'pro_pulso', 0.55],
		[t('Então encoste'), 'pro_frase', 0.45],
		[t('Segue'), 'pro_logo', 0.5],
	],
});

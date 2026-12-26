import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceSuor = criarEdit({
	projeto: 'voce-suor',
	peca: 'voceSuor',
	transcricao,
	enfase: ["vida.", "subir.", "pele.", "evaporar.", "junto.", "saída.", "úmido.", "esquentando.", "está.", "desmaiar.", "virada:", "emergência.", "dois.", "sombra,", "Comenta.", "segue,"],
	sons: [
		[0.1, 'pro_pop', 0.6],
		[t('No cérebro'), 'pro_pulso', 0.55],
		[t('Você sobe'), 'pro_swipe', 0.5],
		[t('Você precisa'), 'pro_frase', 0.45],
		[t('Quando vira'), 'pro_whoosh', 0.45],
		[t('Só que hoje'), 'pro_quebra', 0.45],
		[t('Numa insolação'), 'pro_tick', 0.6],
		[t('Aqui vem'), 'pro_pulso', 0.55],
		[t('Enquanto o'), 'pro_swipe', 0.5],
		[t('E antes'), 'pro_frase', 0.45],
		[t('E segue'), 'pro_logo', 0.5],
	],
});

import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceCecilia = criarEdit({
	projeto: 'voce-cecilia',
	peca: 'voceCecilia',
	transcricao,
	enfase: ['desabando', 'cecília.', 'anfíbio,', 'sapo,', 'nova', 'fome.', 'pele', 'colher.', 'sete', 'três', 'leite.', 'capacete.'],
	sons: [
		[0.1, 'pro_quebra', 0.45],
		[t('Você é um'), 'pro_pop', 0.55],
		[t('Parece cobra'), 'pro_swipe', 0.45],
		[t('No fim'), 'pro_pulso', 0.5],
		[t('E a comida'), 'pro_whoosh', 0.45],
		[t('E um estudo'), 'pro_pop', 0.45],
		[t('Você toparia'), 'pro_logo', 0.5],
	],
});

import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceRolha = criarEdit({
	projeto: 'voce-rolha',
	peca: 'voceRolha',
	transcricao,
	enfase: ['olho', 'rolha', 'pressão', 'cinquenta', 'retina.', 'virada:', 'gelada,', 'pano', 'devagar.', 'casa?'],
	sons: [
		[0.1, 'pro_whoosh', 0.55],
		[t('O arame'), 'pro_pop', 0.6],
		[t('Médicos'), 'pro_pulso', 0.5],
		[t('A virada'), 'pro_quebra', 0.45],
		[t('pano por'), 'pro_swipe', 0.45],
		[t('Quem abre'), 'pro_logo', 0.5],
	],
});

import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const vocePiramide = criarEdit({
	projeto: 'voce-piramide',
	peca: 'vocePiramide',
	transcricao,
	enfase: ['quebrada', 'pirâmide', 'Sahuré.', 'entulho.', 'granito', 'antessala.', 'oeste,', 'basalto.', 'ladrões', 'certo.', 'areia?'],
	sons: [
		[0.1, 'pro_quebra', 0.45],
		[t('Você é quem'), 'pro_pop', 0.55],
		[t('Por fora'), 'pro_whoosh', 0.5],
		[t('Passa por'), 'pro_swipe', 0.45],
		[t('Mas não foi'), 'pro_pulso', 0.5],
		[t('Você abre'), 'pro_quebra', 0.35],
		[t('No chão'), 'pro_pop', 0.45],
		[t('O que você acha'), 'pro_logo', 0.5],
	],
});

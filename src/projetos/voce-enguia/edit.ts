import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceEnguia = criarEdit({
	projeto: 'voce-enguia',
	peca: 'voceEnguia',
	transcricao,
	enfase: ['enguia,', 'prateada.', 'crescem.', 'encolhe.', 'quilômetros.', 'Sargaços,', 'estranha.', 'ninguém', 'ovo.', 'momento?'],
	sons: [
		[0.15, 'pro_whoosh', 0.55],
		[t('Você é uma'), 'pro_pop', 0.55],
		[t('Você fica'), 'pro_pulso', 0.5],
		[t('cai no'), 'pro_swipe', 0.45],
		[t('O destino'), 'pro_whoosh', 0.4],
		[t('E aqui'), 'pro_quebra', 0.4],
		[t('um navio'), 'pro_pulso', 0.45],
		[t('Será que'), 'pro_logo', 0.5],
	],
});

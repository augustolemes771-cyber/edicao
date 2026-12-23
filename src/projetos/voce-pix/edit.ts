import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// "Você é um Pix" (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const vocePix = criarEdit({
	projeto: 'voce-pix',
	peca: 'vocePix',
	transcricao,
	enfase: ['Pix.', 'nascer:', 'dono', 'porta', 'chave?', 'DICT,', 'túnel.', 'embaralhado,', 'SPI,', 'Natal.', 'hora.', 'trezentos', 'milhões', 'Recorde:', 'chegou.', 'ceia', 'quem?', 'segue,'],
	sons: [
		[0.1, 'pro_pop', 0.6],
		[t('apertou'), 'pro_tick', 0.7],
		[t('Primeiro'), 'pro_digita', 0.35],
		[t('a porta abre'), 'pro_whoosh_curto', 0.55],
		[t('Quem responde'), 'pro_swipe', 0.55],
		[t('Agora você'), 'pro_whoosh', 0.55],
		[t('No fim'), 'pro_pouso', 0.5],
		[t('Na hora'), 'carimbo', 0.45],
		[t('E olha'), 'pro_whoosh', 0.5],
		[t('Recorde'), 'pro_frase', 0.5],
		[t('um celular'), 'pro_pulso', 0.55],
		[t('E o recado'), 'pro_pop', 0.5],
		[t('E segue'), 'pro_logo', 0.5],
	],
});

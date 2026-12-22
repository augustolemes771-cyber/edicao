import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// "Você é uma mensagem de Feliz Natal" (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceMensagem = criarEdit({
	projeto: 'voce-mensagem',
	peca: 'voceMensagem',
	transcricao,
	enfase: ['mensagem', 'oceano', 'enviar.', 'sinal.', 'antena', 'vidro', 'óptica,', 'luz.', 'janelas,', 'servidor', 'Portugal.', 'mar.', 'Fortaleza,', 'submarino.', 'Sines.', 'tempestades.', 'estranhos.', 'noventa', 'satélite.', 'vibra.', 'segundo.', 'visualiza.', 'responde.', 'segue,'],
	sons: [
		[0.1, 'pro_pop', 0.6],
		[t('E tem um oceano'), 'pro_whoosh', 0.5],
		[t('aperta enviar') + 0.3, 'pro_tick', 0.65],
		[t('vira sinal'), 'pro_pulso', 0.5],
		[t('Você salta'), 'pro_whoosh_curto', 0.55],
		[t('antena mais') + 0.3, 'pro_pop', 0.5],
		[t('você mergulha'), 'pro_whoosh', 0.55],
		[t('e você corre'), 'pro_swipe', 0.45],
		[t('cheio de máquinas'), 'pro_pouso', 0.45],
		[t('lê o endereço'), 'pro_digita', 0.35],
		[t('Só que'), 'pro_frase', 0.4],
		[t('você entra'), 'pro_whoosh_curto', 0.55],
		[t('navios'), 'pro_pouso', 0.5],
		[t('peixes'), 'pro_pop', 0.45],
		[t('noventa'), 'pro_pulso', 0.5],
		[t('você sobe'), 'pro_swipe', 0.5],
		[t('pula pra'), 'pro_whoosh_curto', 0.55],
		[t('O celular vibra') + 0.4, 'pro_pouso', 0.5],
		[t('visualiza'), 'pro_tick', 0.65],
		[t('E não responde'), 'pro_frase', 0.4],
		[t('E segue'), 'pro_logo', 0.5],
	],
});

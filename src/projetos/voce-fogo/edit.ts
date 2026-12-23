import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// "Você é um fogo de Réveillon" (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceFogo = criarEdit({
	projeto: 'voce-fogo',
	peca: 'voceFogo',
	transcricao,
	enfase: ['Réveillon.', 'segundos.', 'estrelas.', 'metal.', 'balsa,', 'explode', 'pavio', 'relógio.', 'abre.', 'segredo', 'vermelho.', 'verde.', 'amarelo.', 'azul,', 'luz.', 'depois', 'estrondo', 'virada?', 'segue,'],
	sons: [
		[0.1, 'pro_pop', 0.6],
		[t('Cada estrela'), 'pro_tick', 0.6],
		[t('Colocam'), 'pro_swipe', 0.55],
		[t('Meia-noite'), 'pro_pulso', 0.55],
		[t('uma carga explode'), 'pro_whoosh', 0.6],
		[t('um pavio'), 'pro_digita', 0.35],
		[t('você se abre'), 'pro_quebra', 0.4],
		[t('Quem tem'), 'pro_pop', 0.5],
		[t('Bário'), 'pro_pop', 0.5],
		[t('Sódio'), 'pro_pop', 0.5],
		[t('E cobre'), 'pro_pop', 0.5],
		[t('O calor'), 'pro_frase', 0.45],
		[t('Quando o seu estrondo'), 'pro_pouso', 0.55],
		[t('E segue'), 'pro_logo', 0.5],
	],
});

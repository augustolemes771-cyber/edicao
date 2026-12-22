import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// "Você é uma gota de sangue" (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceSangue = criarEdit({
	projeto: 'voce-sangue',
	peca: 'voceSangue',
	transcricao,
	enfase: ['sangue.', 'osso,', 'medula.', 'milhões', 'coração.', 'empurrão,', 'pulmões.', 'oxigênio', 'vivo.', 'tranco', 'aorta,', 'cérebro,', 'oxigênio,', 'veias,', 'minuto.', 'vinte', 'baço', 'ferro.', 'segue,'],
	sons: [
		[0.1, 'coracao', 0.6],
		[t('Você nasce') - 0.4, 'pro_whoosh', 0.5],
		[t('na medula'), 'pro_pop', 0.5],
		[t('dois milhões'), 'pro_digita', 0.3],
		[t('sugado'), 'pro_whoosh', 0.55],
		[t('o coração'), 'coracao', 0.65],
		[t('Um empurrão') + 0.2, 'pro_whoosh_curto', 0.55],
		[t('passa apertado'), 'pro_swipe', 0.45],
		[t('gruda'), 'pro_pop', 0.55],
		[t('volta pro coração'), 'pro_swipe', 0.4],
		[t('tranco'), 'coracao', 0.7],
		[t('Você dispara'), 'pro_whoosh', 0.6],
		[t('Pro cérebro'), 'pro_pulso', 0.45],
		[t('Ali você') + 0.55, 'pro_pop', 0.5],
		[t('Vazio'), 'pro_swipe', 0.45],
		[t('Uma volta'), 'coracao', 0.5],
		[t('cento'), 'pro_tick', 0.5],
		[t('Até ficar'), 'pro_whoosh_curto', 0.4],
		[t('desmonta'), 'pro_quebra', 0.35],
		[t('Pra construir') + 0.3, 'pro_pop', 0.55],
		[t('Desde o começo'), 'pro_whoosh', 0.5],
		[t('E segue'), 'pro_logo', 0.45],
	],
});

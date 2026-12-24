import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// "Você é uma mala despachada" (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceMala = criarEdit({
	projeto: 'voce-mala',
	peca: 'voceMala',
	transcricao,
	enfase: ['mala', 'nunca', 'dez', 'parede.', 'quilômetros', 'raio', 'abrem', 'Guarulhos,', 'contêiner.', 'porão.', 'último,', 'primeiro.', 'conexão.', 'tempo.', 'cinco', 'respira.', 'mala?', 'segue,'],
	sons: [
		[0.1, 'pro_pop', 0.6],
		[t('colam em você'), 'pro_tick', 0.6],
		[t('A esteira'), 'pro_swipe', 0.55],
		[t('Leitores'), 'pro_digita', 0.35],
		[t('Agora vem'), 'pro_pulso', 0.55],
		[t('te abrem'), 'pro_quebra', 0.35],
		[t('Em avião grande'), 'pro_swipe', 0.5],
		[t('Uma plataforma'), 'pro_frase', 0.45],
		[t('O avião pousa'), 'pro_whoosh', 0.6],
		[t('Você precisa trocar'), 'pro_tick', 0.6],
		[t('o mundo teve'), 'pro_pop', 0.5],
		[t('Você aparece'), 'pro_pouso', 0.55],
		[t('E segue'), 'pro_logo', 0.5],
	],
});

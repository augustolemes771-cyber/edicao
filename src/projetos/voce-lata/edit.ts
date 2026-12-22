import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// "Você é uma latinha de alumínio" (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceLata = criarEdit({
	projeto: 'voce-lata',
	peca: 'voceLata',
	transcricao,
	enfase: ['latinha', 'alumínio.', 'festa', 'vazia.', 'catador,', 'valor', 'ímã', 'ferro.', 'prensa.', 'gigante.', 'caminhão', 'picada', 'tinta.', 'seiscentos', 'derrete', 'prateado.', 'enorme,', 'fininha', 'rolo', 'novo.', 'brilhando.', 'geladeira', 'sessenta', 'noventa', 'cinco', 'sete', 'energia', 'Brasil,', 'lixo?', 'Comenta.', 'segue,'],
	sons: [
		[0.1, 'pro_pop', 0.6],
		[t('acabaram de te'), 'pro_whoosh_curto', 0.55],
		[t('acabaram de te') + 1.2, 'pro_pouso', 0.5],
		[t('te recolhe'), 'pro_swipe', 0.5],
		[t('Um catador'), 'pro_pouso', 0.45],
		[t('Na cooperativa'), 'pro_whoosh_curto', 0.5],
		[t('separa o que'), 'pro_tick', 0.6],
		[t('passa direto'), 'pro_swipe', 0.5],
		[t('Aí vem'), 'pro_pulso', 0.5],
		[t('Você e centenas') + 0.8, 'pro_quebra', 0.35],
		[t('caminhão até'), 'pro_whoosh', 0.55],
		[t('em pedaços') - 0.2, 'pro_quebra', 0.35],
		[t('perde toda'), 'pro_swipe', 0.45],
		[t('No forno'), 'pro_whoosh', 0.45],
		[t('derrete'), 'pro_pouso', 0.45],
		[t('Depois esfria'), 'pro_swipe', 0.4],
		[t('esmagada'), 'carimbo', 0.45],
		[t('vira um rolo'), 'pro_whoosh_curto', 0.5],
		[t('corta'), 'pro_tick', 0.65],
		[t('te estica'), 'pro_swipe', 0.45],
		[t('Pintado'), 'pro_whoosh_curto', 0.4],
		[t('brilhando'), 'pro_frase', 0.45],
		[t('E você volta'), 'pro_whoosh', 0.5],
		[t('Gastando') + 0.4, 'pro_digita', 0.35],
		[t('noventa e sete'), 'pro_pop', 0.5],
		[t('Talvez'), 'pro_whoosh_curto', 0.5],
		[t('Você separa') + 0.7, 'pro_pouso', 0.45],
		[t('E segue'), 'pro_logo', 0.5],
	],
});

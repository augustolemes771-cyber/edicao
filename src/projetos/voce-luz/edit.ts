import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// "Você é um raio de sol" (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
const base = criarEdit({
	projeto: 'voce-luz',
	peca: 'voceLuz',
	transcricao,
	enfase: ['raio', 'sol.', 'preso', 'quinze', 'energia.', 'nasce.', 'partícula.', 'multidão', 'milhares', 'cem', 'pirâmides.', 'bolhas', 'superfície.', 'Silêncio.', 'trezentos', 'oito', 'vinte', 'nuvem,', 'rosto', 'verão.', 'cortina.', 'isso.', 'Comenta.', 'segue,'],
	sons: [
		[0.1, 'pro_pop', 0.6],
		[t('preso no'), 'pro_pouso', 0.5],
		[t('quinze milhões'), 'pro_tick', 0.55],
		[t('viram energia'), 'pro_pulso', 0.55],
		[t('Você tenta'), 'pro_whoosh_curto', 0.5],
		[t('bate numa'), 'pro_pouso', 0.5],
		[t('Bate de novo'), 'pro_pop', 0.5],
		[t('E de novo'), 'pro_pop', 0.5],
		[t('Pra atravessar'), 'pro_swipe', 0.45],
		[t('cem mil'), 'pro_tick', 0.55],
		[t('as pirâmides') - 0.5, 'pro_pouso', 0.45],
		[t('bolhas gigantes'), 'pro_whoosh', 0.5],
		[t('a superfície'), 'pro_whoosh_curto', 0.55],
		[t('Agora nada'), 'pro_whoosh', 0.6],
		[t('trezentos mil'), 'pro_pop', 0.5],
		[t('levaria anos'), 'pro_swipe', 0.45],
		[t('oito minutos'), 'pro_tick', 0.6],
		[t('uma nuvem'), 'pro_whoosh_curto', 0.45],
		[t('desvia de'), 'pro_swipe', 0.5],
		[t('no rosto'), 'pro_pop', 0.5],
		[t('fecha a'), 'pro_whoosh_curto', 0.55],
		[t('pra isso'), 'pro_frase', 0.4],
		[t('E segue'), 'pro_logo', 0.5],
	],
});
// No núcleo o fundo já é amarelo: ali o destaque da legenda sai em branco.
const NO_NUCLEO = ['preso', 'quinze', 'energia.', 'nasce.'];
export const voceLuz: typeof base = {
	...base,
	legenda: base.legenda && {...base.legenda, enfase: base.legenda.enfase?.map((e) => (NO_NUCLEO.includes(e.palavra) ? {...e, cor: '#ffffff'} : e))},
};

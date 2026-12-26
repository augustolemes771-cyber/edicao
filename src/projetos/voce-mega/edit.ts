import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceMega = criarEdit({
	projeto: 'voce-mega',
	peca: 'voceMega',
	transcricao,
	enfase: ["reais.", "lacrada,", "maciça.", "vantagem.", "lacres.", "gira.", "seis", "milhões.", "segundo", "virada:", "memória.", "igual", "primeiro,", "acumula.", "Comenta.", "segue,"],
	sons: [
		[0.1, 'pro_pop', 0.6],
		[t('Abrem os'), 'pro_quebra', 0.45],
		[t('Você cai'), 'pro_whoosh', 0.55],
		[t('O globo'), 'pro_swipe', 0.5],
		[t('Só seis'), 'pro_tick', 0.6],
		[t('Quantos jogos'), 'pro_digita', 0.35],
		[t('Acertar'), 'pro_pulso', 0.55],
		[t('E aqui vem'), 'pro_whoosh', 0.5],
		[t('Neste ano'), 'pro_frase', 0.45],
		[t('E se ninguém'), 'pro_pouso', 0.55],
		[t('E segue'), 'pro_logo', 0.5],
	],
});

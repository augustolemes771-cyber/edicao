import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceDente = criarEdit({
	projeto: 'voce-dente',
	peca: 'voceDente',
	transcricao,
	enfase: ['mar.', 'mamute,', 'setecentos', 'gigante', 'capim.', 'ralador.', 'seis', 'cai.', 'não.', 'lama', 'gelo', 'Europa.', "d'água.", 'Inglaterra.', 'estranha.', 'listras', 'estepe,', 'virada:', 'espécie.', 'comentários.'],
	sons: [
		[0.1, 'pro_whoosh', 0.55],
		[t('Volte comigo'), 'pro_swipe', 0.5],
		[t('E você não'), 'pro_frase', 0.45],
		[t('Um dia o'), 'pro_quebra', 0.45],
		[t('Eras de'), 'pro_pulso', 0.5],
		[t('O gelo derrete'), 'pro_whoosh', 0.45],
		[t('Uma menina de'), 'pro_pop', 0.55],
		[t('Cientistas'), 'pro_frase', 0.45],
		[t('A virada'), 'pro_pulso', 0.55],
		[t('E segue'), 'pro_logo', 0.5],
	],
});

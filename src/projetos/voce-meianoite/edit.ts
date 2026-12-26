import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// Jornada "Você é..." (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceMeianoite = criarEdit({
	projeto: 'voce-meianoite',
	peca: 'voceMeianoite',
	transcricao,
	enfase: ["meia-noite", "mundo.", "Kiritimati.", "primeiro.", "Sydney.", "Japão.", "Londres.", "Brasil.", "virada:", "diferença.", "Baker.", "horas.", "Comenta.", "segue,"],
	sons: [
		[0.1, 'pro_pop', 0.6],
		[t('Você corre'), 'pro_whoosh', 0.55],
		[t('Às dez'), 'pro_quebra', 0.4],
		[t('Ao meio-dia'), 'pro_swipe', 0.5],
		[t('Às nove'), 'pro_tick', 0.6],
		[t('Fernando'), 'pro_swipe', 0.5],
		[t('Você passa'), 'pro_whoosh', 0.5],
		[t('Aqui vem'), 'pro_pulso', 0.55],
		[t('Sua última'), 'pro_frase', 0.45],
		[t('Quando você chega'), 'pro_pouso', 0.55],
		[t('E segue'), 'pro_logo', 0.5],
	],
});

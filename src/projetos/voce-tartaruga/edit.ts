import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// "Você é uma tartaruga recém-nascida" (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceTartaruga = criarEdit({
	projeto: 'voce-tartaruga',
	peca: 'voceTartaruga',
	transcricao,
	enfase: ['tartaruga', 'mil,', 'areia,', 'temperatura', 'fêmea.', 'macho.', 'elevador', 'noite.', 'horizonte', 'mar.', 'armadilha.', 'errado.', 'impossível.', 'nasceu.', 'ninho.', 'agora.', 'Tamar.', 'segue,'],
	sons: [
		[0.1, 'pro_pop', 0.6],
		[t('a temperatura'), 'pro_tick', 0.6],
		[t('Agora seus'), 'pro_swipe', 0.55],
		[t('Lá em cima'), 'pro_pouso', 0.5],
		[t('o brilho do céu'), 'pro_frase', 0.45],
		[t('Mas tem'), 'pro_pulso', 0.55],
		[t('Se escapar'), 'pro_whoosh_curto', 0.55],
		[t('Você bate'), 'pro_whoosh', 0.55],
		[t('Passam'), 'pro_digita', 0.35],
		[t('Você volta'), 'pro_whoosh', 0.55],
		[t('E no Brasil'), 'pro_pop', 0.5],
		[t('E segue'), 'pro_logo', 0.5],
	],
});

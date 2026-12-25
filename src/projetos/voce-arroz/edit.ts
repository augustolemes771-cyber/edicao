import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// "Você é o arroz que sobrou da ceia" (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const voceArroz = criarEdit({
	projeto: 'voce-arroz',
	peca: 'voceArroz',
	transcricao,
	enfase: ['arroz.', 'ceia', 'dormindo.', 'esporo,', 'não.', 'acorda.', 'dobrar', 'vinte', 'milhares.', 'toxina.', 'duas', 'uma.', 'geladeira,', 'virada.', 'resistir.', 'três', 'Lixo.', 'Comenta.', 'segue,'],
	sons: [
		[0.1, 'pro_pop', 0.6],
		[t('Mas dentro'), 'pro_frase', 0.45],
		[t('A panela'), 'pro_swipe', 0.5],
		[t('Agora a ceia'), 'pro_whoosh', 0.5],
		[t('O esporo acorda'), 'pro_pulso', 0.55],
		[t('Uma vira duas'), 'pro_tick', 0.6],
		[t('Sem cheiro'), 'pro_quebra', 0.4],
		[t('Por isso'), 'pro_digita', 0.35],
		[t('Depois disso'), 'pro_swipe', 0.5],
		[t('Aqui vem'), 'pro_whoosh', 0.55],
		[t('Passou a madrugada'), 'pro_pouso', 0.55],
		[t('E segue'), 'pro_logo', 0.5],
	],
});

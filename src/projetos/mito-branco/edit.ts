import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

// "De onde vem o branco do Réveillon?" · mito x verdade (@augusto7kkkkk).
export const mitoBranco = mitoEdit({
	projeto: 'mito-branco',
	prefixo: 'mb',
	transcricao,
	enfase: ['branco', 'paz', 'errado', 'brasileira', 'terreiros', 'Iemanjá', 'Tancredo', 'Copacabana', 'setenta', 'afro-brasileira'],
	cenas: [
		[0],
		['E quase ninguém'],
		['Te contaram', ['!assim']],
		['A gente veste', ['paz']],
		['É um costume', ['mundo']],
		['Parece perfeito', ['!errado']],
		['Em muitos países', ['cores', 'costumes']],
		['O branco em massa', ['brasileira']],
		['E a origem', ['terreiros']],
		['No Rio', ['umbanda', 'candomblé']],
		['iam à praia', ['Iemanjá']],
		['Vestidos', ['flores', 'velas']],
		['Um líder', ['Tancredo']],
		['ajudou a', ['Copacabana']],
		['Aquela noite'],
		['Aos poucos', ['vestir']],
		['Nos anos', ['setenta']],
		['Depois a festa', ['fogos', 'milhões']],
		['E os terreiros'],
		['Ou seja'],
		['repete um gesto', ['!afro']],
		['Agora me conta', ['cor']],
		['E segue'],
	],
});

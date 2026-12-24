import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

// "Napoleão era baixinho?" · mito x verdade (@augusto7kkkkk).
export const mitoNapoleao = mitoEdit({
	projeto: 'mito-napoleao',
	prefixo: 'mnap',
	transcricao,
	enfase: ['Napoleão', 'baixinho', 'errado', 'comum', 'régua', 'piada', 'Boney', 'lápis', 'não'],
	cenas: [
		[0],
		['Te contaram', ['!minúsculo']],
		['Até inventaram', ['complexo']],
		['Mas está', ['!errado']],
		['Ele media', ['francês']],
		['Então como', ['anão']],
		['Primeiro', ['cinco']],
		['Só que o pé', ['maiores']],
		['Quem leu', ['menor']],
		['Depois', ['guerra']],
		['E um desenhista', ['pequeno']],
		['um Napoleão do tamanho', ['!chilique']],
		['As charges', ['grudou']],
		['Duzentos', ['desenho']],
		['Ou seja', ['lápis']],
		['Me conta', ['Marca']],
		['E segue'],
	],
});

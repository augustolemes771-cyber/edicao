import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

// "Manga com leite faz mal?" · mito x verdade (@augusto7kkkkk).
export const mitoManga = mitoEdit({
	projeto: 'mito-manga',
	prefixo: 'mman',
	transcricao,
	enfase: ['manga', 'leite', 'veneno', 'errado', 'não', 'escravidão', 'prove', 'vitamina', 'matar'],
	cenas: [
		[0],
		['Te contaram', ['!veneno']],
		['E a avó', ['sério']],
		['Mas está', ['!errado']],
		['Não existe', ['envenene']],
		['Manga é', ['estômago']],
		['Claro', ['passaria']],
		['Então de', ['medo']],
		['A explicação', ['escravidão']],
		['Manga tinha', ['Leite']],
		['Para ninguém', ['matavam']],
		['Só tem', ['!prove']],
		['O que se sabe', ['boca']],
		['E a manga', ['susto']],
		['Hoje', ['vitamina']],
		['Me conta', ['podia']],
		['E segue'],
	],
});

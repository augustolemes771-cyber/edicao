import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoUvas = mitoEdit({
	projeto: 'mito-uvas',
	prefixo: 'muva',
	transcricao,
	enfase: ['uvas', 'deboche', 'ricos', 'moda', 'doze'],
	cenas: [[0], ['Dizem', ['nove']], ['Sobrou', ['sorte']], ['Só que', ['!oitocentos']], ['Uma versão', ['deboche']], ['Eles', ['champanhe']], ['A safra', ['moda']], ['E aí', ['quinta']], ['Segue']],
});

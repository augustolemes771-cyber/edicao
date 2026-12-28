import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoPreta = mitoEdit({
	projeto: 'mito-preta',
	prefixo: 'mpre',
	transcricao,
	enfase: ['preta', 'preto', 'branco', 'mesmo', 'formato', 'largo', 'chaminé', 'atenção'],
	cenas: [
[0],
['Te contaram', ['mal']], ['E é', ['luz']], ['Só que', ['história']], ['Cientistas', ['Neguev']], ['Voluntários', ['meio-dia']], ['Uns de', ['branco']], ['O calor', ['!mesmo']], ['O estudo saiu', ['Nature']], ['O segredo', ['formato']], ['O manto', ['largo']], ['O tecido', ['fora']], ['Mas o ar', ['embora']], ['É como', ['chaminé']], ['Mas atenção', ['!atenção']], ['O estudo testou', ['justa']], ['Ou seja', ['importa']], ['No calor', ['água']], ['Me conta', ['usa']], ['E segue'],
	],
});

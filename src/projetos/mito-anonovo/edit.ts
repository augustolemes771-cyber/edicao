import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoAnonovo = mitoEdit({
	projeto: 'mito-anonovo',
	prefixo: 'mano',
	transcricao,
	enfase: ['março', 'janeiro', 'Inglaterra', 'velho', 'mudava', 'lei', 'Júlio', 'César', 'jeito'],
	cenas: [[0], ['E você', ['janeiro']], ['Na Inglaterra', ['começava']], ['Então', ['velho']], ['No dia', ['mudava']], ['Só em', ['janeiro']], ['A data', ['Júlio']], ['Mas muita', ['contava']], ['Em que', ['começaria']], ['Segue']],
});

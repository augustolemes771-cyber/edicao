import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

// "Você usa só 10% do cérebro?" · mito x verdade (@augusto7kkkkk).
export const mitoCerebro = mitoEdit({
	projeto: 'mito-cerebro',
	prefixo: 'mcer',
	transcricao,
	enfase: ['cérebro', 'errado', 'todo', 'perda', 'energia', 'vinte', 'treino', 'inteiro'],
	cenas: [
		[0],
		['Te contaram', ['!noventa']],
		['Já virou', ['curso']],
		['Só que', ['!errado']],
		['Os exames', ['dorme']],
		['E tem outra', ['lesão']],
		['Mas quase', ['!perda']],
		['E o cérebro'],
		['Mesmo assim'],
		['O corpo não', ['desligado']],
		['Então de', ['Ninguém']],
		['Mas em'],
		['E ela'],
		['A verdade', ['treino']],
		['Me conta', ['acreditava']],
		['E segue'],
	],
});

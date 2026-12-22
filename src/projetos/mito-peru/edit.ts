import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

// "O peru da ceia dá sono?" · mito x verdade (@augusto7kkkkk).
export const mitoPeru = mitoEdit({
	projeto: 'mito-peru',
	prefixo: 'mp',
	transcricao,
	enfase: ['culpado', 'triptofano', 'sono', 'errado', 'frango', 'queijo', 'salmão', 'ceia', 'alcoólica', 'meia-noite'],
	cenas: [
		[0],
		['Pode tirar'],
		['Te contaram', ['!assim']],
		['O peru tem', ['triptofano']],
		['Triptofano ajuda'],
		['Logo', ['apagou']],
		['Parece perfeito', ['!errado']],
		['Uma porção', ['mesma']],
		['do frango', ['frango', 'boi']],
		['E ninguém'],
		['Tem queijo', ['queijo']],
		['E o salmão'],
		['Então de onde'],
		['Da ceia', ['ceia#2']],
		['Muita comida'],
		['Arroz', ['arroz', 'farofa', 'pão', 'sobremesa']],
		['Pratos'],
		['E para muita', ['bebida']],
		['Some a isso', ['jantar']],
		['O seu corpo', ['cama']],
		['Ou seja', ['!continua']],
		['Agora me conta', ['meia-noite']],
		['Marca essa'],
		['E segue'],
	],
});

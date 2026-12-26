import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoNublado = mitoEdit({
	projeto: 'mito-nublado',
	prefixo: 'mnub',
	transcricao,
	enfase: ['queima', 'errado', 'ultravioleta', 'sombra', 'três', 'refletem'],
	cenas: [
[0],
['Te contaram', ['proteção']], ['Céu cinza', ['praia']], ['Mas está', ['!errado']], ['O que queima', ['ultravioleta']], ['E ela', ['sente']], ['Segundo a', ['nuvens']], ['Por isso', ['aviso']], ['E tem outra', ['refletem']], ['Ou seja', ['baixo']], ['O que fazer', ['!sombra']], ['Use roupa', ['óculos']], ['No que', ['protetor']], ['Vale para', ['chegando']], ['Vale olhar', ['índice']], ['A partir', ['recomendada']], ['Então céu', ['!livre']], ['Me conta', ['vermelho']], ['E segue'],
	],
});

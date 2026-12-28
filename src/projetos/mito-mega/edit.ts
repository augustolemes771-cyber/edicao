import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoMega = mitoEdit({
	projeto: 'mito-mega',
	prefixo: 'mmeg',
	transcricao,
	enfase: ['errado', 'zero', 'falácia', 'metade', 'mesma', 'dividido', 'minúscula'],
	cenas: [
[0],
['Te contaram', ['aparecer']], ['Aí muita', ['sumidos']], ['Mas está', ['!errado']], ['Cada sorteio', ['zero']], ['As bolinhas', ['lembram']], ['Isso tem', ['falácia']], ['Pensa numa', ['cinco']], ['Na sexta', ['metade']], ['Na Mega', ['sessenta']], ['São mais', ['milhões']], ['E cada', ['mesma']], ['Até a', ['seis']], ['Só que', ['detalhe']], ['Se muita', ['!dividido']], ['Então a', ['ganhar']], ['Ela pode', ['pessoas']], ['E a chance', ['minúscula']], ['Me conta', ['sempre']], ['E segue'],
	],
});

import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoRessaca = mitoEdit({
	projeto: 'mito-ressaca',
	prefixo: 'mres',
	transcricao,
	enfase: ['ressaca', 'errado', 'Cambridge', 'ordem', 'menos', 'Noventa'],
	cenas: [
[0],
['Te contaram', ['ordem']], ['Cerveja e depois', ['!contrário']], ['Mas está', ['!errado']], ['Pesquisadores', ['testaram']], ['Noventa', ['três']], ['Um bebeu', ['vinho']], ['Outro fez', ['contrário']], ['O terceiro', ['só']], ['Uma semana', ['inverteram']], ['E o resultado', ['!diferença']], ['O que pesou', ['vomitar']], ['Só tem', ['branco']], ['Ele não', ['destilados']], ['Mas trocar', ['excesso']], ['No Réveillon', ['!menos']], ['Me conta', ['aprendeu']], ['E segue'],
	],
});

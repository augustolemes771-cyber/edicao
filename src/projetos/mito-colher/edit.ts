import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoColher = mitoEdit({
	projeto: 'mito-colher',
	prefixo: 'mcol',
	transcricao,
	enfase: ['gás', 'errado', 'colher', 'tampar', 'frio', 'Stanford'],
	cenas: [
[0],
['Te contaram', ['colher']], ['Aí a', ['borbulhando']], ['Mas está', ['!errado']], ['Um químico', ['testar']], ['Ele abriu', ['geladeira']], ['Algumas com', ['sem']], ['Depois de', ['prova']], ['As garrafas', ['!bolhas']], ['Na França', ['testaram']], ['A garrafa aberta', ['pressão']], ['O que segurou', ['!tampar']], ['E o frio', ['ajuda']], ['Quanto mais', ['guardar']], ['O próprio', ['gelado']], ['Uma colher', ['saindo']], ['Então neste', ['gaveta']], ['Tampe a', ['geladeira']], ['Me conta', ['penduram']], ['E segue'],
	],
});

import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

// "Raio não cai duas vezes no mesmo lugar?" · mito x verdade (@augusto7kkkkk).
export const mitoRaio = mitoEdit({
	projeto: 'mito-raio',
	prefixo: 'mrai',
	transcricao,
	enfase: ['raio', 'mesmo', 'errado', 'perigoso', 'vinte', 'mundial', 'agora', 'trovão', 'árvore'],
	cenas: [
		[0],
		['Te contaram', ['!nunca']],
		['Tem gente', ['seguro']],
		['Isso está', ['!errado']],
		['O raio procura', ['encurta']],
		['Então se', ['outro']],
		['Em Nova'],
		['Vinte', ['!mesmo']],
		['E no Brasil', ['líder']],
		['São cerca'],
		['E a temporada', ['agora']],
		['Ouviu', ['!Saia']],
		['Procure', ['carro']],
		['E espere'],
		['Me conta', ['cair']],
		['E segue'],
	],
});

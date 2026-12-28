import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoCafe = mitoEdit({
	projeto: 'mito-cafe',
	prefixo: 'mcaf',
	transcricao,
	enfase: ['errado', 'sono', 'álcool', 'perigo', 'sóbria', 'tempo', 'dirija'],
	cenas: [
[0],
['Te contaram', ['sóbria']], ['É o', ['virada']], ['Mas está', ['!errado']], ['A cafeína', ['sono']], ['Só que o', ['álcool']], ['A decisão', ['prejudicadas']], ['Quem avisa', ['instituto']], ['Em dois', ['camundongos']], ['Com cafeína', ['alertas']], ['Mas continuaram', ['dificuldade']], ['E aí', ['perigo']], ['A pessoa', ['acordada']], ['Só que acordada', ['!sóbria']], ['Não existe', ['atalho']], ['O que', ['tempo']], ['O fígado', ['ritmo']], ['Então', ['dirija']], ['Chame um', ['carona']], ['Me conta', ['cafezinho']], ['E segue'],
	],
});

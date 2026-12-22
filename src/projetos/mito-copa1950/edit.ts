import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

// "A Índia ficou fora da Copa de 1950 porque queria jogar descalça?" · mito x verdade (@augusto7kkkkk).
export const mitoCopa1950 = mitoEdit({
	projeto: 'mito-copa1950',
	prefixo: 'mc',
	transcricao,
	enfase: ['descalça', 'errado', 'desistiu', 'cara', 'Olimpíada', 'Manna', 'esconder', 'dinheiro', 'prioridade'],
	cenas: [
		[0],
		['Te contaram', ['!isso']],
		['A história é'],
		['Mil novecentos', ['mil novecentos']],
		['A Índia tinha'],
		['Os jogadores só'],
		['A Fifa', ['!proibiu']],
		['E a seleção'],
		['Parece perfeito', ['!errado']],
		['A federação', ['desistiu']],
		['No aviso', ['falta', 'informação', 'problema']],
		['A palavra', ['!descalço']],
		['Tinha mais'],
		['A viagem', ['longa', 'cara']],
		['E naquela', ['Olimpíada']],
		['E quem seria'],
		['Anos depois', ['!esconder']],
		['Só que a lenda'],
		['Na Olimpíada', ['mil novecentos#2']],
		['E foi aí'],
		['Ou seja', ['dinheiro', 'tempo#2', 'prioridade']],
		['E a Índia nunca'],
		['Agora me conta'],
		['E segue'],
	],
});

import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

// "Einstein repetiu em matemática?" · mito x verdade (@augusto7kkkkk).
export const mitoEinstein = mitoEdit({
	projeto: 'mito-einstein',
	prefixo: 'me',
	transcricao,
	enfase: ['nunca', 'errado', 'gênio', 'recuperação', 'cálculo', 'riu', 'não', 'geral', 'impressionou', 'conta'],
	cenas: [
		[0],
		['Te contaram', ['!errado']],
		['O maior gênio', ['péssimo']],
		['Então, se', ['recuperação']],
		['É bonito', ['!não']],
		['Na escola', ['matemática']],
		['Antes dos', ['cálculo']],
		['Isso é'],
		['E em mil', ['recorte']],
		['O título', ['reprovado']],
		['Ele riu', ['respondeu', '!nunca']],
		['Então de onde'],
		['Aos dezesseis', ['universidade']],
		['Era dois'],
		['E não passou', ['!passou']],
		['Mas o problema', ['geral']],
		['Em matemática e física', ['impressionou']],
		['Ele fez', ['entrou']],
		['Ou seja', ['!conta']],
		['Agora me conta', ['recuperação']],
		['Marca quem'],
		['E segue'],
	],
});

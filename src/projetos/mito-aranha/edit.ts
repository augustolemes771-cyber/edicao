import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

// "Engolimos 8 aranhas por ano dormindo?" · mito x verdade (@augusto7kkkkk).
export const mitoAranha = mitoEdit({
	projeto: 'mito-aranha',
	prefixo: 'ma',
	transcricao,
	enfase: ['oito', 'aranhas', 'aranha', 'errado', 'cama', 'vibração', 'terremoto', 'ronca', 'raríssimo', 'medo'],
	cenas: [
		[0],
		['Pode respirar'],
		['Te contaram', ['!assim']],
		['Você pega', ['boca']],
		['Uma aranha', ['entra']],
		['Oito vezes'],
		['Dá arrepio', ['!errado']],
		['Não existe'],
		['E ninguém', ['oito']],
		['Primeiro', ['cama']],
		['Segundo', ['vibração']],
		['E você', ['terremoto']],
		['Seu coração', ['peito']],
		['Às vezes', ['ronca']],
		['Para ela', ['pior']],
		['É impossível', ['!Não']],
		['Mas os especialistas', ['raríssimo']],
		['Ou seja', ['medo']],
		['Agora me conta', ['leva', 'correndo']],
		['Marca quem'],
		['E segue'],
	],
});

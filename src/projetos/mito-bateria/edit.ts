import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

// "Carregar a noite toda vicia a bateria?" · mito x verdade (@augusto7kkkkk).
export const mitoBateria = mitoEdit({
	projeto: 'mito-bateria',
	prefixo: 'mbat',
	transcricao,
	enfase: ['vicia', 'bateria', 'errado', 'corta', 'calor', 'Samsung', 'Apple', 'lítio', 'não', 'sofre'],
	cenas: [
		[0],
		['Te contaram', ['!sim']],
		['Que depois', ['estragar']],
		['Aí você', ['tirar']],
		['Mas isso', ['!errado']],
		['O celular atual', ['corta']],
		['A Samsung', ['sobrecarrega']],
		['O tal', ['antigas']],
		['A bateria de hoje', ['lítio']],
		['Só que', ['!calor']],
		['A Apple'],
		['Então olha', ['Debaixo']],
		['É aí', ['!sofre']],
		['Deixe em', ['ligue']],
		['Ganhou', ['Natal']],
		['Me conta', ['passa']],
		['E segue'],
	],
});

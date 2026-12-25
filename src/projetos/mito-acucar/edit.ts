import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

// "Açúcar deixa criança elétrica?" · mito x verdade (@augusto7kkkkk).
export const mitoAcucar = mitoEdit({
	projeto: 'mito-acucar',
	prefixo: 'mac',
	transcricao,
	enfase: ['elétrica', 'ciência', 'não', 'mentira', 'adoçante', 'agitados', 'festa', 'culpa', 'brigadeiro'],
	cenas: [
		[0],
		['Te contaram', ['!duzentos']],
		['E no Natal', ['segura']],
		['Mas a ciência', ['!não']],
		['Em 1995', ['vinte']],
		['Umas crianças', ['adoçante']],
		['Resultado', ['!não']],
		['Mas a melhor', ['outra']],
		['Em 1994', ['sensível']],
		['E avisaram', ['enorme']],
		['Era mentira', ['!adoçante']],
		['Mesmo assim', ['agitados']],
		['Elas também', ['criticaram']],
		['Então por que', ['bagunça']],
		['Porque', ['presente', 'barulho']],
		['O doce', ['!culpa']],
		['Isso não', ['cárie']],
		['Me conta', ['brigadeiro']],
		['E segue'],
	],
});

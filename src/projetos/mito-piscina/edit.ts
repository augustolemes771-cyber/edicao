import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

// "Entrar na água depois de comer afoga?" · mito x verdade (@augusto7kkkkk).
export const mitoPiscina = mitoEdit({
	projeto: 'mito-piscina',
	prefixo: 'mpis',
	transcricao,
	enfase: ['afoga', 'hora', 'errado', 'nenhum', '1908', 'enjoo', 'bebida', 'álcool', 'criança'],
	cenas: [
		[0],
		['Te contaram', ['!afunda']],
		['A explicação', ['pernas']],
		['Mas está', ['!errado']],
		['O corpo', ['sobra']],
		['Em 2011', ['revisaram']],
		['E não acharam', ['!nenhum']],
		['Então de onde', ['medo']],
		['Um dos primeiros', ['escoteiros']],
		['Ele mandava', ['meia']],
		['O aviso', ['toalha']],
		['Só tem', ['enjoo']],
		['E o perigo', ['!bebida']],
		['O álcool', ['afogamentos']],
		['Neste verão', ['!Bebeu']],
		['E criança', ['adulto']],
		['Me conta', ['mandava']],
		['E segue'],
	],
});

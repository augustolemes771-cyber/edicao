import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoVaca = mitoEdit({
	projeto: 'mito-vaca',
	prefixo: 'mvac',
	transcricao,
	enfase: ['vassoura', 'burra', 'cerdas', 'cabo', 'dois', 'chimpanzés', 'uma', 'bicho'],
	cenas: [[0], ['E você', ['!burra']], ['O nome', ['Áustria']], ['Cientistas', ['observaram']], ['Na pele', ['cerdas']], ['Nas partes', ['cabo']], ['Uma ferramenta', ['dois']], ['Fora', ['chimpanzés']], ['É uma vaca', ['todas']], ['Qual', ['aberta']], ['Segue']],
});

import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoGordura = mitoEdit({
	projeto: 'mito-gordura',
	prefixo: 'mgor',
	transcricao,
	enfase: ['respiração', 'suor', 'calor', 'matéria', 'átomos', 'oito', 'água', 'emagrece', 'gasta'],
	cenas: [[0], ['Muita', ['suor', 'calor']], ['Mas a', ['some']], ['Dois', ['átomos']], ['De cada', ['!oito']], ['O resto', ['água']], ['Só que', ['emagrece']], ['O corpo', ['gasta']], ['Para onde', ['ia']], ['Segue']],
});

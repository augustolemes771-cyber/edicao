import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoChiclete = mitoEdit({
	projeto: 'mito-chiclete',
	prefixo: 'mchi',
	transcricao,
	enfase: ['embora', 'sete', 'borracha', 'preso', 'dias', 'antigo', 'risco', 'criança', 'entupir'],
	cenas: [[0], ['Mas te', ['!sete']], ['É verdade', ['digere']], ['Só que', ['ficar']], ['O intestino', ['poucos']], ['Médicos', ['acham']], ['O risco', ['engole']], ['Quantos', ['engoliu']], ['Segue']],
});

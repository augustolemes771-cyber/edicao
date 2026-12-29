import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoModoaviao = mitoEdit({
	projeto: 'mito-modoaviao',
	prefixo: 'mavi',
	transcricao,
	enfase: ['acidente', 'avião', 'sinal', 'precaução', 'tripulação'],
	cenas: [[0], ['Mesmo', ['modo']], ['Fora', ['sinal']], ['O medo', ['instrumentos']], ['Ou seja', ['!precaução']], ['Na Europa', ['5G']], ['Mas no', ['tripulação']], ['Você já', ['ligado']], ['Segue']],
});

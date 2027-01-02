import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoMegapixel = mitoEdit({
	projeto: 'mito-megapixel',
	prefixo: 'mpix',
	transcricao,
	enfase: ['ganhar', 'pontinhos', 'luz', 'baldes', 'sensor', 'água', 'chuvisco', 'tamanho', 'quatro', 'megapixels'],
	cenas: [[0], ['Megapixel', ['pontinhos']], ['Não diz', ['luz']], ['Pense', ['chuva']], ['O sensor', ['quintal']], ['Se você', ['menor']], ['E balde', ['pouca']], ['Na foto', ['chuvisco']], ['Por isso', ['sensor']], ['A lente', ['processamento']], ['Muitos', ['quatro']], ['Quantos', ['Comenta']], ['Segue']],
});

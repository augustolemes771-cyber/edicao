import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoTouro = mitoEdit({
	projeto: 'mito-touro',
	prefixo: 'mtou',
	transcricao,
	enfase: ['vermelho', 'errado', 'movimento', 'ignorou', 'tradição', 'público'],
	cenas: [
[0],
['Te contaram', ['furioso']], ['Está no', ['brincadeira']], ['Mas está', ['!errado']], ['O boi', ['menos']], ['Ele tem', ['dois']], ['Para ele', ['salta']], ['O que chama', ['movimento']], ['Um programa', ['testou']], ['Colocaram', ['branco']], ['O touro atacou', ['último']], ['Depois', ['parada']], ['Outras', ['mexendo']], ['O touro correu', ['mexia']], ['A pessoa', ['!ignorou']], ['Então por', ['vermelha']], ['Principalmente', ['tradição']], ['Quem vê', ['público']], ['Me conta', ['achava']], ['E segue'],
	],
});

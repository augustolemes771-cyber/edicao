import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoViking = mitoEdit({
	projeto: 'mito-viking',
	prefixo: 'mvik',
	transcricao,
	enfase: ['chifres', 'errado', 'nunca', 'Wagner', 'bronze', 'real'],
	cenas: [
[0],
['Te contaram', ['chifres']], ['Está no', ['torcida']], ['Mas está', ['!errado']], ['Os textos', ['!nunca']], ['E os poucos', ['nenhum']], ['Então de', ['imagem']], ['Ela ganhou', ['força']], ['As óperas', ['Wagner']], ['Numa montagem', ['palco']], ['O figurino', ['repetiu']], ['Só que', ['!verdade']], ['Na Dinamarca', ['bronze']], ['Mas eles', ['novecentos']], ['Muito, muito', ['viking']], ['Ou seja', ['!errado']], ['Me conta', ['imaginava']], ['E segue'],
	],
});

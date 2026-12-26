import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoAguaviva = mitoEdit({
	projeto: 'mito-aguaviva',
	prefixo: 'magv',
	transcricao,
	enfase: ['piorar', 'errado', 'urina', 'vinagre', 'caravela', 'veneno'],
	cenas: [
[0],
['Te contaram', ['!urinar']], ['Muita gente', ['praia']], ['Mas está', ['!errado']], ['Os bombeiros', ['!nunca']], ['Ela não', ['irritar']], ['Água doce', ['veneno']], ['Gelo direto', ['álcool']], ['O certo', ['salva-vidas']], ['Depois, vinagre', ['minutos']], ['Lave com', ['esfregar']], ['Se sobrar', ['pinça']], ['Só que', ['!caravela']], ['Parece água-viva', ['piorar']], ['Então, se', ['pergunte']], ['Febre', ['Ligue']], ['Me conta', ['mandaram']], ['E segue'],
	],
});

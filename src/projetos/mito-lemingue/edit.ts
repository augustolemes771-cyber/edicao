import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoLemingue = mitoEdit({
	projeto: 'mito-lemingue',
	prefixo: 'mlem',
	transcricao,
	enfase: ['jogou', 'lemingues', 'Disney', 'Oscar', 'armada', 'comprados', 'rio', 'jogou', 'nadar', 'armada'],
	cenas: [[0], ['Você já', ['matam']], ['Um vai', ['outros']], ['A história', ['apelido']], ['Muita gente', ['Disney']], ['Era vendido', ['documentário']], ['E o filme', ['Oscar']], ['Só que', ['!armada']], ['Segundo', ['comprados']], ['A filmagem', ['longe']], ['O tal', ['rio']], ['E a própria', ['jogou']], ['Então de', ['ideia']], ['A população', ['sobe']], ['Quando tem', ['muitos']], ['No caminho', ['atravessar']], ['Eles sabem', ['alguns']], ['Isso é', ['plano']], ['O mito', ['imagem']], ['A gente', ['vê']], ['Que cena', ['jurava']], ['Segue']],
});

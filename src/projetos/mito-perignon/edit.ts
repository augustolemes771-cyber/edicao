import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoPerignon = mitoEdit({
	projeto: 'mito-perignon',
	prefixo: 'mdom',
	transcricao,
	enfase: ['inventou', 'errado', 'problema', 'evitar', 'Inglaterra', 'Merret', 'francês'],
	cenas: [
[0],
['Te contaram', ['bolhas']], ['E que ele', ['estrelas']], ['Mas está', ['!errado']], ['Na época', ['problema']], ['O monge', ['evitar']], ['A frase', ['anúncio']], ['A lenda', ['força']], ['Agora olha', ['Inglaterra']], ['Em mil', ['médico']], ['O nome', ['Merret']], ['Ele descreveu', ['açúcar']], ['Isso foi', ['antes']], ['Então o', ['inglês']], ['O vinho', ['francês']], ['E o trabalho', ['melhorar']], ['Só não', ['!inventou']], ['Me conta', ['brindar']], ['E segue'],
	],
});

import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoResolucao = mitoEdit({
	projeto: 'mito-resolucao',
	prefixo: 'mreso',
	transcricao,
	enfase: ['metade', 'estudo', 'contrário', 'oito', 'prove', 'Suécia', 'janeiro', 'sete', 'seis', 'parte', 'começar', 'parar', 'fruta', 'páginas', 'falhar', 'meta', 'vou'],
	cenas: [[0], ['É o que', ['estudo']], ['Só que', ['contrário']], ['Que quase', ['ninguém']], ['Que só', ['!oito']], ['Esse número', ['janeiro']], ['Mas é', ['prove']], ['Então cientistas', ['Suécia']], ['No estudo', ['mês']], ['No fim de janeiro', ['oito']], ['Em abril', ['sete']], ['Em dezembro', ['seis']], ['Isso contando', ['parte']], ['E foi', ['ninguém']], ['O mesmo', ['mil']], ['Meta de', ['parar']], ['Em vez de cortar', ['fruta']], ['Em vez de largar', ['páginas']], ['E outro', ['falhar']], ['Qual é', ['vou']], ['Segue']],
});

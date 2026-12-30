import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoBug = mitoEdit({
	projeto: 'mito-bug',
	prefixo: 'mbug',
	transcricao,
	enfase: ['falhou', 'mentira', 'falso', 'real', 'zero', 'bilhões', 'escaparam', 'errado', 'prevenção', 'perigo'],
	cenas: [[0], ['E muita', ['!mentira']], ['A história', ['simples']], ['Disseram', ['dinheiro']], ['Deu meia', ['continuou']], ['Conclusão', ['!falso']], ['Só que', ['real']], ['Para economizar', ['dois']], ['Depois do', ['zero']], ['E a máquina', ['novecentos']], ['Estimativas', ['trezentos']], ['Mesmo', ['escaparam']], ['No Japão', ['parou', 'sem']], ['Nos Estados', ['travou']], ['E na', ['pior']], ['Um sistema', ['errado']], ['Cento', ['!errado']], ['Então', ['exagero']], ['Teve', ['demais']], ['Mas mentira', ['!não']], ['Quando', ['parece']], ['Você lembra', ['nascido']], ['Segue']],
});

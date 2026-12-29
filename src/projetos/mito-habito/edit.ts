import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoHabito = mitoEdit({
	projeto: 'mito-habito',
	prefixo: 'mhab',
	transcricao,
	enfase: ['automático', 'problema', 'mínimo', 'regra', 'sessenta', 'começo', 'março'],
	cenas: [[0], ['Bem longe', ['prometeram']], ['Você conhece', ['três']], ['Aí chega', ['academia']], ['No dia', ['difícil']], ['E você acha', ['problema']], ['Agora olha', ['número']], ['Em mil', ['livro']], ['Ele via', ['rosto']], ['E escreveu', ['!mínimo']], ['Não era', ['pesquisa']], ['De boca', ['regra']], ['Décadas', ['medir']], ['Noventa', ['hábito']], ['E repetiram', ['semanas']], ['Em média', ['!sessenta']], ['Mas variou', ['dezoito', 'duzentos']], ['E tem', ['boa']], ['Falhar', ['quase']], ['Então', ['desista']], ['Talvez', ['começo']], ['Qual', ['março']], ['Segue']],
});

import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoLua = mitoEdit({
	projeto: 'mito-lua',
	prefixo: 'mlua',
	transcricao,
	enfase: ['sol', 'escuro', 'nunca', 'mesma', 'iluminado', 'soviética', 'fotos', 'diferente', 'crateras', 'grossa', 'chinesa', 'Ártemis', 'contato', 'escondido'],
	cenas: [[0], ['A gente', ['escuro']], ['Não existe', ['existe']], ['O que existe', ['nunca']], ['A Lua gira', ['mesmo']], ['Por isso', ['mesma']], ['Mas o', ['Sol']], ['Enquanto', ['luz']], ['Na lua', ['!iluminado']], ['Ninguém', ['cinquenta']], ['Foi quando', ['fotos']], ['E veio', ['diferente']], ['Tem muito', ['manchas']], ['A casca', ['motivo']], ['Em janeiro', ['chinesa']], ['E no ano', ['viram']], ['Por uns', ['contato']], ['Então esse', ['escondido']], ['Na janela', ['esperava']], ['Segue']],
});

import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoReis = mitoEdit({
	projeto: 'mito-reis',
	prefixo: 'mrei',
	transcricao,
	enfase: ['três', 'reis', 'magos', 'quantos', 'nome', 'presentes', 'doze', 'coroa', 'séculos', 'presépio'],
	cenas: [[0], ['O texto', ['magos']], ['Não diz', ['!reis']], ['Não diz#2', ['quantos']], ['E não', ['nome']], ['O três', ['presentes']], ['Ouro', ['incenso', 'mirra']], ['Três presentes', ['imaginaram']], ['Em algumas', ['tradições']], ['A coroa', ['depois']], ['Gaspar', ['Melchior', 'Baltazar']], ['Esses', ['séculos']], ['Você', ['Conta']], ['Segue']],
});

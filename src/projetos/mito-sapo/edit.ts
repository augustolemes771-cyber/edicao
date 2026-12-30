import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoSapo = mitoEdit({
	projeto: 'mito-sapo',
	prefixo: 'msap',
	transcricao,
	enfase: ['pula', 'contrário', 'cozido', 'morre', 'agitado', 'cérebro', 'rejeitam', 'panela', 'demais'],
	cenas: [[0], ['É o contrário', ['contrário']], ['A história', ['assim']], ['Na água fervendo', ['salta']], ['Na água fria', ['!cozido']], ['Virou', ['namoro', 'promessa']], ['Agora olha', ['biólogos']], ['Um professor', ['!não']], ['Ele morre', ['morre']], ['Já na', ['embora']], ['O zoólogo', ['calor']], ['Ele explica', ['agitado']], ['E salta', ['como']], ['Então', ['mito']], ['De experiências', ['cem']], ['Em mil', ['alemão']], ['O sapo que', ['!cérebro']], ['O sapo inteiro', ['fugir']], ['Três', ['lento']], ['Foi essa', ['pegou']], ['Zoólogos', ['!rejeitam']], ['O sapo percebe', ['perigo']], ['Quem', ['panela']], ['O que você', ['demais']], ['Segue']],
});

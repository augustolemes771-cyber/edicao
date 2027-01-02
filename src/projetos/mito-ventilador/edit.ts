import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

export const mitoVentilador = mitoEdit({
	projeto: 'mito-ventilador',
	prefixo: 'mvent',
	transcricao,
	enfase: ['ventilador', 'ar', 'suor', 'calor', 'pele', 'dentro', 'idosos', 'umidade', 'água', 'banho', 'socorro'],
	cenas: [[0], ['Ele não', ['ar']], ['Um quarto', ['continua']], ['O que ele', ['suor']], ['E é o', ['evapora']], ['Por isso', ['gelado']], ['Só que', ['detalhe']], ['A sua', ['!trinta']], ['Se o ar', ['dentro']], ['Aí vira', ['disputa']], ['De um', ['suor']], ['Do outro', ['quente']], ['Quem sua', ['perdendo']], ['É o caso', ['idosos']], ['E os', ['umidade']], ['Então', ['fazer']], ['Molhe', ['vento']], ['Tome', ['fresco']], ['Beba', ['sede']], ['E passe', ['fresco']], ['Se alguém', ['socorro']], ['Aí na', ['ligado']], ['Manda', ['segue']]],
});

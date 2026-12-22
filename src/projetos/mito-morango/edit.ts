import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

// "O morango não é bem uma fruta" · mito x verdade (@augusto7kkkkk).
export const mitoMorango = mitoEdit({
	projeto: 'mito-morango',
	prefixo: 'mm',
	transcricao,
	enfase: ['fruta', 'errado', 'ovário', 'receptáculo', 'sementes', 'aquênio', 'duzentos', 'duzentas', 'pseudofruto', 'engordou'],
	cenas: [
		[0],
		['Parece loucura'],
		['Te contaram', ['!assim']],
		['Morango é uma fruta', ['vermelha', 'sementinhas']],
		['Simples'],
		['Tão famoso', ['cravejado']],
		['Parece perfeito', ['!errado']],
		['Para a botânica', ['ovário']],
		['E a parte vermelha', ['!não']],
		['Ela vem', ['receptáculo']],
		['Depois da', ['incha', 'doce', 'cor']],
		['E aquelas'],
		['Não são sementes', ['!sementes#1']],
		['Cada pontinho', ['aquênio']],
		['E dentro', ['semente']],
		['Um morango médio', ['duzentos']],
		['Então'],
		['está comendo', ['duzentas']],
		['Por isso', ['!pseudofruto']],
		['Um falso'],
		['Na feira'],
		['Na ciência', ['engordou']],
		['Agora me conta', ['chocolate']],
		['E segue'],
	],
});

import {mitoEdit} from '../../pecas/mito/edit-base';
import transcricao from './transcricao.json';

// "A Muralha da China é vista do espaço?" · mito x verdade (@augusto7kkkkk).
export const mitoMuralha = mitoEdit({
	projeto: 'mito-muralha',
	prefixo: 'mu',
	transcricao,
	enfase: ['muralha', 'espaço', 'Lua', 'errado', 'estreita', 'cor', 'não', 'certeza', 'cidades', 'vista'],
	cenas: [
		[0],
		['Te contaram', ['!assim']],
		['É a única', ['cima']],
		['Tem gente', ['Lua']],
		['Parece lógico', ['!errado']],
		['A muralha é muito', ['estreita']],
		['E foi feita', ['cor']],
		['Da Lua', ['nenhuma']],
		['Um astronauta da Apollo', ['esfera']],
		['Mais perto', ['difícil']],
		['Em dois mil', ['astronauta']],
		['Voltou', ['!não']],
		['No ano seguinte', ['fotografou', 'lente']],
		['E nem ele', ['certeza']],
		['Sabe o que'],
		['Cidades', ['Aeroportos', 'Represas', 'Estradas']],
		['Ou seja', ['!vista']],
		['Agora me conta', ['escola']],
		['Marca quem'],
		['E segue'],
	],
});

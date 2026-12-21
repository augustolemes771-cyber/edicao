// Peças do aftermovie do DJ Gabriel Allves. Versão limpa de 21/12 (pecas-clean.tsx); a dourada ficou em
// edit-v1-dourado.ts.bak com as peças antigas de pecas-base/marca/fx/luz (fora do registro).
import type {Pecas} from '../../pecas/peca';
import {pecas as clean} from './pecas-clean';
import {pecas as marca} from './pecas-marca';

export const pecas: Pecas = {
	festaBase: clean.festaBase,
	festaNome: clean.festaNome,
	festaLogo: marca.festaLogo,
};

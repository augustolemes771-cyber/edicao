// Peças do aftermovie do DJ Gabriel Allves (ver plano.json).
import type {Pecas} from '../../pecas/peca';
import {pecas as base} from './pecas-base';
import {pecas as marca} from './pecas-marca';
import {pecas as fx} from './pecas-fx';
import {pecas as luz} from './pecas-luz';

export const pecas: Pecas = {
	festaBase: base.festaBase,
	festaTransicoes: base.festaTransicoes,
	festaNome: marca.festaNome,
	festaCoroa: marca.festaCoroa,
	festaLogo: marca.festaLogo,
	festaOnda: fx.festaOnda,
	festaConfete: fx.festaConfete,
	festaLasers: fx.festaLasers,
	festaEq: luz.festaEq,
	festaPoeira: luz.festaPoeira,
};

// Peças do mito-noel (ilustração 2D em código, kit em src/pecas/mito).
import type {Pecas} from '../../pecas/peca';
import {pecasP1} from './cenas-p1';
import {pecasP2} from './cenas-p2';
import {pecasP3} from './cenas-p3';

export const pecas: Pecas = {...pecasP1, ...pecasP2, ...pecasP3};

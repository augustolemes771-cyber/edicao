import type {Edit} from '../motor/plano';
import {festa21120122} from './festa-2112-0122/edit';
import {fe1612Ad04} from './fe-1612-ad04/edit';
import {le1612Ad01} from './le-1612-ad01/edit';
import {fe1612Ad07} from './fe-1612-ad07/edit';
import {fe1612Ad05} from './fe-1612-ad05/edit';
import {le1612Ad02} from './le-1612-ad02/edit';
import {criadoras2112} from './criadoras-2112/edit';

export const projetos: Record<string, Edit> = {
	'festa-2112-0122': festa21120122,
	'fe-1612-ad04': fe1612Ad04,
	'le-1612-ad01': le1612Ad01,
	'fe-1612-ad07': fe1612Ad07,
	'fe-1612-ad05': fe1612Ad05,
	'le-1612-ad02': le1612Ad02,
	'criadoras-2112': criadoras2112,
};

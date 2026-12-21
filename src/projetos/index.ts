import type {Edit} from '../motor/plano';
import {djFesta} from './dj-festa/edit';
import {festa21120122} from './festa-2112-0122/edit';

export const projetos: Record<string, Edit> = {
	'dj-festa': djFesta,
	'festa-2112-0122': festa21120122,
};

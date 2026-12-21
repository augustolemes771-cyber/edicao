import type {Edit} from '../motor/plano';
import {djFesta} from './dj-festa/edit';

export const projetos: Record<string, Edit> = {
	'dj-festa': djFesta,
};

import type {Edit} from '../../motor/plano';
import transcricao from './transcricao.json';

export const revV2811Ad07: Edit = {
	pasta: 'projetos/rev-v2811-ad07',
	video: 'video.mp4',
	// Trilha em public/projetos/rev-v2811-ad07/ (npm run musica -- rev-v2811-ad07 <arquivo>).
	// musica: {arquivo: 'musica.m4a'},
	transcricao,
	// Notas faladas para a IA, no tempo original. Ex.: (o) => [[o.say('abre nota').inicio, o.say('fecha nota').fim]]
	cortes: [],
	cenas: (b) => [],
};

import type {Edit} from '../../motor/plano';
import transcricao from './transcricao.json';

export const li041201: Edit = {
	pasta: 'projetos/li-0412-01',
	video: 'video.mp4',
	// Trilha em public/projetos/li-0412-01/ (npm run musica -- li-0412-01 <arquivo>).
	// musica: {arquivo: 'musica.m4a'},
	transcricao,
	// Notas faladas para a IA, no tempo original. Ex.: (o) => [[o.say('abre nota').inicio, o.say('fecha nota').fim]]
	cortes: [],
	cenas: (b) => [],
};

import type {Edit} from '../../motor/plano';
import transcricao from './transcricao.json';
import {cenasAgua} from './agua';

// "O animal que volta a ser jovem": a água-viva Turritopsis dohrnii (perfil @historiascommotions, capítulos cinematográficos).
// Narração neural (scripts/narrar.py) com as pausas apertadas por preparar.py. O último quadro emenda no primeiro.
export const aguaViva: Edit = {
	pasta: 'projetos/agua-viva',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	legenda: {
		estilo: 'palavra',
		palavrasPorTela: 1,
		altura: 0.74,
		enfase: ['jovem.', 'unha.', 'fraco.', 'oitenta.', 'pólipos:', 'adultas.', 'encolhe,', 'bolinha.', 'dias,', 'lagarta.', 'segredo?', 'extras', 'DNA.', 'células', 'mistério', 'invencível.', 'come.', 'também.', 'recomeçar,'].map((palavra) => ({palavra, estilo: 'cor' as const, cor: '#ffcf3a'})),
	},
	camera: () => [{tipo: 'foco', em: 0}],
	transcricao,
	musica: {arquivo: 'ambiente.wav', volumeDb: -21},
	cortes: [],
	cenas: (b) => cenasAgua(b),
};

import type {Edit} from '../../motor/plano';
import transcricao from './transcricao.json';
import {cenasTregua} from './tregua';

// "Inimigos de guerra cantaram juntos": a trégua de Natal de 1914 (perfil @historiascommotions, capítulos cinematográficos).
// Narração neural (scripts/narrar.py, +18%) com as pausas apertadas por preparar.py. O último quadro emenda no primeiro.
export const tregua1914: Edit = {
	pasta: 'projetos/tregua-1914',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	legenda: {
		estilo: 'palavra',
		palavrasPorTela: 1,
		altura: 0.74,
		enfase: ['Inimigos', 'juntos.', 'verdade.', 'repetiu.', 'catorze.', 'frio', 'ninguém.', 'papa', 'velas', 'árvores', 'cantar.', 'cantando', 'mãos.', 'cigarros,', 'bebida,', 'botões', 'futebol.', 'cem', 'mortes', 'horrorizados.', 'proibido', 'repetir.', 'generais.', 'lama.'].map((palavra) => ({palavra, estilo: 'cor' as const, cor: '#ffcf3a'})),
	},
	camera: () => [{tipo: 'foco', em: 0}],
	transcricao,
	musica: {arquivo: 'ambiente.wav', volumeDb: -15},
	cortes: [],
	cenas: (b) => cenasTregua(b),
};

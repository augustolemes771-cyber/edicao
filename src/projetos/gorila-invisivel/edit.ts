import type {Edit} from '../../motor/plano';
import {cenasGorila} from './gorila';
import transcricao from './transcricao.json';

// "Um gorila atravessa a cena e metade não vê": cegueira por desatenção (perfil @historiascommotions, capítulos cinematográficos).
// Um gorila passa de verdade no corredor de vidro durante os 83%, sem aviso, e o fim do vídeo mostra o replay do mesmo trecho.
// Narração neural (scripts/narrar.py, +12%) com as pausas apertadas por preparar.py. O último quadro emenda no primeiro.
export const gorilaInvisivel: Edit = {
	pasta: 'projetos/gorila-invisivel',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	legenda: {
		estilo: 'palavra',
		palavrasPorTela: 1,
		altura: 0.74,
		enfase: ['gorila', 'metade', 'você.', 'final,', 'frente.', 'nove.', 'psicólogos', 'passes', 'branco.', 'peito', 'especialista?', 'treze,', 'tomografias', 'pulmão,', 'quarenta', 'oito', 'Oitenta', 'oitenta', 'três', 'cento', 'cento,', 'radiologistas', 'maioria', 'cegueira', 'desatenção.', 'cérebro', 'espera.', 'todos', 'atrás.', 'viu?'].map((palavra) => ({palavra, estilo: 'cor' as const, cor: '#ffcf3a'})),
	},
	camera: () => [{tipo: 'foco', em: 0}],
	transcricao,
	musica: {arquivo: 'ambiente.wav', volumeDb: -15},
	cortes: [],
	cenas: (b) => cenasGorila(b),
};

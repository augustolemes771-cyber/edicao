import type {Edit} from '../../motor/plano';
import transcricao from './transcricao.json';
import {cenasNyos} from './nyos';

// "Um lago matou 1.746 pessoas": a erupção límnica do lago Nyos, Camarões, 21/08/1986 (perfil @historiascommotions).
// Narração neural (scripts/narrar.py, +22%) com as pausas apertadas por preparar.py. O último quadro emenda no primeiro.
export const lagoNyos: Edit = {
	pasta: 'projetos/lago-nyos',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	legenda: {
		estilo: 'palavra',
		palavrasPorTela: 1,
		altura: 0.74,
		enfase: ['lago', 'pessoas.', 'casas', 'pé.', 'segura', 'Camarões.', 'Nyos', 'calmo.', 'explode', 'espuma.', 'nuvem', 'carbônico.', 'pesada', 'vales,', 'chão.', 'aldeias.', 'respira,', 'desmaia.', 'animais', 'vermelha.', 'ferro,', 'magma,', 'preso', 'pressão,', 'refrigerante', 'garrafa', 'abriu.', 'tubo', 'chafariz.', 'bomba:', 'próprio', 'matou,', 'salvar.'].map((palavra) => ({palavra, estilo: 'cor' as const, cor: '#ffcf3a'})),
	},
	camera: () => [{tipo: 'foco', em: 0}],
	transcricao,
	musica: {arquivo: 'ambiente.wav', volumeDb: -15},
	cortes: [],
	cenas: (b) => cenasNyos(b),
};

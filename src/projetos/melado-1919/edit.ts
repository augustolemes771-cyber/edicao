import type {Edit} from '../../motor/plano';
import transcricao from './transcricao.json';
import {cenasMelado} from './melado';

// "Uma onda de melado": Boston, 15/01/1919 (perfil @historiascommotions). Narração neural (scripts/narrar.py, +22%)
// com as pausas apertadas por hist-comum/preparar.py. O último quadro emenda no primeiro. Fontes em fontes.txt.
export const melado1919: Edit = {
	pasta: 'projetos/melado-1919',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	legenda: {
		estilo: 'palavra',
		palavrasPorTela: 1,
		altura: 0.74,
		enfase: ['onda', 'melado.', 'escondia', 'tanque', 'milhões', 'rangia.', 'vazava.', 'marrom.', 'vazamento.', 'estourou.', 'casas.', 'elevado.', 'engrossava.', 'morreram.', 'bomba.', 'culpa', 'tinta'].map((palavra) => ({palavra, estilo: 'cor' as const, cor: '#ffcf3a'})),
	},
	camera: () => [{tipo: 'foco', em: 0}],
	transcricao,
	musica: {arquivo: 'ambiente.wav', volumeDb: -16},
	cortes: [],
	cenas: (b) => cenasMelado(b),
};

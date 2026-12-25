import type {Edit} from '../../motor/plano';
import transcricao from './transcricao.json';
import {cenasMonalisa} from './monalisa';

// "A Mona Lisa sumiu": o roubo de 1911 (perfil @historiascommotions). Narração neural (scripts/narrar.py, +22%)
// com as pausas apertadas por hist-comum/preparar.py. O último quadro emenda no primeiro. Fontes em fontes.txt.
export const monalisa1911: Edit = {
	pasta: 'projetos/monalisa-1911',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	legenda: {
		estilo: 'palavra',
		palavrasPorTela: 1,
		altura: 0.74,
		enfase: ['sumiu', 'parede.', 'roubo', 'avental', 'escondida.', 'vazia.', 'poeta.', 'Picasso', 'jornais', 'baú,', 'anos.', 'Florença.', 'Leonardo.', 'original.', 'Itália.', 'preso.', 'perde.'].map((palavra) => ({palavra, estilo: 'cor' as const, cor: '#ffcf3a'})),
	},
	camera: () => [{tipo: 'foco', em: 0}],
	transcricao,
	musica: {arquivo: 'ambiente.wav', volumeDb: -16},
	cortes: [],
	cenas: (b) => cenasMonalisa(b),
};

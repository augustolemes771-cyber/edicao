import type {Edit} from '../../motor/plano';
import transcricao from './transcricao.json';
import {cenasEstrela} from './estrela';

// "A Estrela de Belém existiu?" (perfil @historiascommotions, formato capítulos cinematográficos).
// Narração neural (scripts/narrar.py) com as pausas apertadas por preparar.py. O último quadro emenda no primeiro.
export const estrelaBelem: Edit = {
	pasta: 'projetos/estrela-belem',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	legenda: {
		estilo: 'palavra',
		palavrasPorTela: 1,
		altura: 0.74,
		enfase: ['anda', 'para.', 'Belém.', 'explicação.', 'luz', 'três', 'Kepler', 'duas', 'luas', 'cheias.', 'China,', 'vassoura,', 'setenta', 'cometa.', 'nova:', 'acende', 'apaga.', 'certo.', 'céu?', 'parado', 'Prova?', 'astro,', 'milagre,', 'leste.', 'Vênus.'].map((palavra) => ({palavra, estilo: 'cor' as const, cor: '#ffcf3a'})),
	},
	camera: () => [{tipo: 'foco', em: 0}],
	transcricao,
	musica: {arquivo: 'ambiente.wav', volumeDb: -21},
	cortes: [],
	cenas: (b) => cenasEstrela(b),
};

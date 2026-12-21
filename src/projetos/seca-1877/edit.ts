import type {Edit} from '../../motor/plano';
import transcricao from './transcricao.json';
import {cenasSeca} from './seca';

// "O Dia dos Mil Mortos": a Grande Seca de 1877 e o El Niño (perfil @historiascommotions, formato capítulos cinematográficos).
// Narração neural (scripts/narrar.py) com as pausas apertadas por preparar.py. O último quadro emenda no primeiro.
export const seca1877: Edit = {
	pasta: 'projetos/seca-1877',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	legenda: {
		estilo: 'palavra',
		palavrasPorTela: 1,
		altura: 0.74,
		enfase: ['pessoas.', 'mar.', 'voltou.', 'chuva', 'andar,', 'repente,', 'varíola.', 'Mortos.', 'China', 'África.', 'ligado.', 'Pacífico', 'inteiro.', 'Niño.', 'forte.', 'viu'].map((palavra) => ({palavra, estilo: 'cor' as const, cor: '#ffcf3a'})),
	},
	camera: () => [{tipo: 'foco', em: 0}],
	transcricao,
	musica: {arquivo: 'ambiente.wav', volumeDb: -21},
	cortes: [],
	cenas: (b) => cenasSeca(b),
};

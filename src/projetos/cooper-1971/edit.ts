import type {Edit} from '../../motor/plano';
import transcricao from './transcricao.json';
import {cenasCooper} from './cooper';

// "O homem que sumiu no ar": D.B. Cooper, 1971 (perfil @historiascommotions, formato capítulos cinematográficos).
// Narração neural (scripts/narrar.py) com as pausas apertadas por preparar.py. O último quadro emenda no primeiro.
export const cooper1971: Edit = {
	pasta: 'projetos/cooper-1971',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	legenda: {
		estilo: 'palavra',
		palavrasPorTela: 1,
		altura: 0.74,
		enfase: ['pulou', 'dólares.', 'visto.', 'devolveu.', 'terno', 'ida.', 'Cooper.', 'bomba', 'paraquedas.', 'tudo.', 'passageiros.', 'traseira.', 'pula.', 'FBI', 'Nada.', 'menino', 'areia', 'resgate.', 'sobreviveu?', 'Ninguém', 'procurar.', 'erro'].map((palavra) => ({palavra, estilo: 'cor' as const, cor: '#ffcf3a'})),
	},
	camera: () => [{tipo: 'foco', em: 0}],
	transcricao,
	musica: {arquivo: 'ambiente.wav', volumeDb: -21},
	cortes: [],
	cenas: (b) => cenasCooper(b),
};

import type {Edit} from '../../motor/plano';
import transcricao from './transcricao.json';
import {cenasPetrov} from './petrov';

// "Cinco mísseis nucleares a caminho": o alarme falso de 26/09/1983 e o oficial Stanislav Petrov (perfil @historiascommotions).
// Narração neural (scripts/narrar.py, +24%) com as pausas apertadas por preparar.py. O último quadro emenda no primeiro.
export const petrov1983: Edit = {
	pasta: 'projetos/petrov-1983',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	legenda: {
		estilo: 'palavra',
		palavrasPorTela: 1,
		altura: 0.74,
		enfase: ['cinco', 'nucleares', 'verdade.', 'enganou', 'máquina.', 'Guerra', 'Fria.', 'bunker', 'Petrov', 'satélite,', 'americanos.', 'meia-noite,', 'sirene', 'lançamento.', 'míssil.', 'quatro.', 'confirmar,', 'revidar.', 'estranha.', 'só', 'radares', 'nada.', 'alarme', 'falso.', 'cai.', 'Sol.', 'nuvens', 'altas,', 'reflexo', 'interrogado', 'prêmio', 'noventa.', 'evitado', 'certeza.', 'dúvida.'].map((palavra) => ({palavra, estilo: 'cor' as const, cor: '#ffcf3a'})),
	},
	camera: () => [{tipo: 'foco', em: 0}],
	transcricao,
	musica: {arquivo: 'ambiente.wav', volumeDb: -15},
	cortes: [],
	cenas: (b) => cenasPetrov(b),
};

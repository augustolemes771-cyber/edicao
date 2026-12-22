import type {Edit} from '../../motor/plano';
import {cenasLamarr} from './lamarr';
import transcricao from './transcricao.json';

// "Ela era atriz. E inventora.": Hedy Lamarr e o salto de frequência (perfil @historiascommotions, capítulos cinematográficos).
// Narração neural (scripts/narrar.py) com as pausas apertadas por preparar.py. O último quadro emenda no primeiro.
export const lamarr1942: Edit = {
	pasta: 'projetos/lamarr-1942',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	legenda: {
		estilo: 'palavra',
		palavrasPorTela: 1,
		altura: 0.74,
		enfase: ['Hollywood.', 'torpedos.', 'ouvido.', 'fraco:', 'embaralha', 'perde.', 'Lamarr', 'parado?', 'Antheil,', 'automático.', 'juntos:', 'frequências,', 'piano.', 'aprovada.', 'gaveta,', 'lucraram', 'Wi-Fi?', 'Não.', 'Bluetooth,', 'segundo.', 'prêmio.', 'hora.'].map((palavra) => ({palavra, estilo: 'cor' as const, cor: '#ffcf3a'})),
	},
	camera: () => [{tipo: 'foco', em: 0}],
	transcricao,
	musica: {arquivo: 'ambiente.wav', volumeDb: -21},
	cortes: [],
	cenas: (b) => cenasLamarr(b),
};

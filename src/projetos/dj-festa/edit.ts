import type {Edit} from '../../motor/plano';
import transcricao from './transcricao.json';

// Vídeo da festa (DJ): a montagem inteira é feita por montar.py (cortes na batida, som das filmagens, textos).
// Aqui só se mostra o resultado no painel; para mudar a montagem, edite montar.py e rode de novo.
export const djFesta: Edit = {
	pasta: 'projetos/dj-festa',
	video: 'video.mp4',
	formato: 'vertical',
	verificarCurva: false,
	regraCamera: false,
	legenda: {estilo: 'palavra', enfase: []},
	camera: () => [{tipo: 'foco', em: 0}],
	transcricao,
	cortes: [],
	cenas: () => [],
};

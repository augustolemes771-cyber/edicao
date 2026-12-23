import type {Edit, Som} from '../../motor/plano';
import transcricao from './transcricao.json';
import {tempoDe} from '../../pecas/venda2d/base';

const t = tempoDe(transcricao);
const s = (frase: string, som: Som, ganho = 0.5, d = 0) => ({em: Math.max(0, t(frase) + d), som, ganho});

export const vendaMicroondas: Edit = {
	pasta: 'projetos/venda-microondas',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	camera: () => [],
	transcricao,
	cortes: [],
	cenas: () => [{tipo: 'peca', nome: 'vendaMicroondas', modo: 'cheia', de: 0, ate: 51.600, dados: {}, sons: [
		s('Minha esposa', 'pro_pop', 0.6, 0.1), s('O motivo', 'pro_whoosh_curto'), s('O prédio', 'pro_swipe'), s('Era noite', 'pro_swipe'), s('esqueci a', 'pro_quebra', 0.35), s('A fumaça', 'pro_whoosh'), s('O vizinho', 'pro_pouso', 0.7), s('de hoje', 'carimbo', 0.45), s('Aí eu', 'pro_logo', 0.6), s('Tem tecla', 'pro_pop'), s('São mil', 'pro_pop'), s('Tem função', 'pro_pop'), s('apertei a', 'pro_tick', 0.7), s('Agora sim', 'pro_frase', 0.6), s('Quer ver', 'pro_whoosh'), s('Confere a', 'pro_pop', 0.6),
	]}],
};

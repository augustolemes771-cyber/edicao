import type {Edit, Som} from '../../motor/plano';
import transcricao from './transcricao.json';
import {tempoDe} from '../../pecas/venda2d/base';

const t = tempoDe(transcricao);
const s = (frase: string, som: Som, ganho = 0.5, d = 0) => ({em: Math.max(0, t(frase) + d), som, ganho});

export const vendaGrill: Edit = {
	pasta: 'projetos/venda-grill',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	camera: () => [],
	transcricao,
	cortes: [],
	cenas: () => [{tipo: 'peca', nome: 'vendaGrill', modo: 'cheia', de: 0, ate: 54.667, dados: {}, sons: [
		s('Minha irmã', 'pro_pop', 0.6, 0.1), s('Tudo por', 'pro_whoosh_curto'), s('Era tarde', 'pro_swipe'), s('Virei uma', 'pro_whoosh_curto', 0.6), s('Virei duas', 'pro_whoosh_curto', 0.6), s('Quando vi', 'pro_whoosh'), s('e o queijo', 'pro_tick', 0.7), s('como você', 'carimbo', 0.45), s('Então fui', 'pro_logo', 0.6), s('Placas antiaderentes', 'pro_pop'), s('A tampa', 'pro_pop'), s('A alça', 'pro_pop'), s('e tem trava', 'pro_pop'), s('E a luzinha', 'pro_pop'), s('Na noite', 'pro_swipe'), s('Agora sim', 'pro_frase', 0.6), s('Quer ver', 'pro_whoosh'), s('Confere a', 'pro_pop', 0.6),
	]}],
};

import type {Edit, Som} from '../../motor/plano';
import transcricao from './transcricao.json';
import {tempoDe} from '../../pecas/venda2d/base';

const t = tempoDe(transcricao);
const s = (frase: string, som: Som, ganho = 0.5, d = 0) => ({em: Math.max(0, t(frase) + d), som, ganho});

export const vendaLiquidificador: Edit = {
	pasta: 'projetos/venda-liquidificador',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	camera: () => [],
	transcricao,
	cortes: [],
	cenas: () => [{tipo: 'peca', nome: 'vendaLiquidificador', modo: 'cheia', de: 0, ate: 54.933, dados: {}, sons: [
		s('Minha sogra', 'pro_pop', 0.6, 0.1), s('E o motivo', 'pro_whoosh_curto'), s('Era domingo', 'pro_swipe'), s('Ele ligou', 'pro_robo', 0.35), s('O copo', 'pro_pouso'), s('Mastigou Tinha', 'pro_tick', 0.7), s('Tinha meia', 'pro_quebra', 0.35), s('é salada', 'carimbo', 0.5), s('Naquele dia', 'pro_whoosh'), s('Olha o', 'pro_logo', 0.6), s('Liquidificador Electrolux', 'pro_pop'), s('Cinco velocidades', 'pro_pop'), s('Quatro lâminas', 'pro_pop'), s('Jarra de', 'pro_pop'), s('No domingo', 'pro_swipe'), s('Agora sim', 'pro_frase', 0.6), s('Quer ver', 'pro_whoosh'), s('Confere a', 'pro_pop', 0.6),
	]}],
};

// Aftermovie do DJ Gabriel Allves (PROJETO C.A). video.mp4 = cortes na grade (montar.py) + remix (mix.py).
// Aqui ficam só as camadas; as janelas são em batidas (135 BPM).
import type {Edit, Cena} from '../../motor/plano';
import transcricao from './transcricao.json';

const s = (batida: number) => Math.round((batida * 60 * 30) / 135) / 30;
const p = (nome: string, de: number, ate: number, modo: 'sobre' | 'cheia' = 'sobre'): Cena => ({tipo: 'peca', nome, modo, de: s(de), ate: s(ate), som: null, dados: {mistura: true}});

// Na mesma batida de início, a ordem desta lista é a ordem das camadas (a última fica por cima).
// Versão limpa (21/12): a festaBase (pecas-clean.tsx) desenha o vídeo e faz punch/tremor pelo grave real, transições na
// batida e o salto do DJ (recorte RVM). Por cima só a logo da C.A (aprovada) e o nome.
const cenas: Cena[] = [
	p('festaBase', 0, 128, 'cheia'),
	p('festaLogo', 4, 6),
	p('festaLogo', 120, 128),
	...[[2, 3.75], [72, 76], [121.5, 128]].map(([a, b]) => p('festaNome', a, b)),
];

export const festa21120122: Edit = {
	pasta: 'projetos/festa-2112-0122',
	video: 'video.mp4',
	formato: 'vertical',
	verificarCurva: false,
	regraCamera: false,
	transcricao,
	cortes: [],
	cenas: () => cenas,
};

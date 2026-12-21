// Aftermovie do DJ Gabriel Allves (PROJETO C.A). video.mp4 = cortes na grade (montar.py) + remix (mix.py).
// Aqui ficam só as camadas; as janelas são em batidas (135 BPM).
import type {Edit, Cena} from '../../motor/plano';
import transcricao from './transcricao.json';

const s = (batida: number) => Math.round((batida * 60 * 30) / 135) / 30;
const p = (nome: string, de: number, ate: number, modo: 'sobre' | 'cheia' = 'sobre'): Cena => ({tipo: 'peca', nome, modo, de: s(de), ate: s(ate), som: null, dados: {mistura: true}});

// Na mesma batida de início, a ordem desta lista é a ordem das camadas (a última fica por cima).
const cenas: Cena[] = [
	p('festaBase', 0, 128, 'cheia'),
	...[[0, 1], [16, 17], [40, 41], [52, 53], [88, 89]].map(([a, b]) => p('festaOnda', a, b)),
	...[[16, 20], [52, 56], [88, 92]].map(([a, b]) => p('festaConfete', a, b)),
	...[[20, 26], [40, 44], [92, 94]].map(([a, b]) => p('festaLasers', a, b)),
	p('festaEq', 56, 60),
	...[[6, 8], [35, 40], [68, 70], [98, 100], [116, 128]].map(([a, b]) => p('festaPoeira', a, b)),
	p('festaLogo', 4, 6),
	p('festaLogo', 120, 128),
	...[[2, 4], [20, 26], [117, 128]].map(([a, b]) => p('festaNome', a, b)),
	p('festaCoroa', 4, 6),
	p('festaCoroa', 15.5, 16.1),
	p('festaCoroa', 120, 121.5),
	...[
		[3.5, 4.1], [14, 16], [30, 32], [39.5, 40.1], [47, 48.5], [51.5, 52], [54.5, 56.5], [60.5, 62.5], [78.5, 80.5],
		[87, 88], [103, 104.5], [119.5, 121], [123.5, 125], [127.5, 128],
	].map(([a, b]) => p('festaTransicoes', a, b)),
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

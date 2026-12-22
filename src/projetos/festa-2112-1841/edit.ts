// Trailer do DJ Gabriel Allves (PROJETO C.A). video.mp4 = cortes e rampas (montar.py) + trilha (mix.py).
// Aqui ficam só as camadas; janelas em batidas (135 BPM). Sem legenda.
import type {Edit, Cena} from '../../motor/plano';
import transcricao from './transcricao.json';

const s = (batida: number) => Math.round((batida * 60 * 30) / 135) / 30;
const p = (nome: string, de: number, ate: number, modo: 'sobre' | 'cheia' = 'sobre', dados: Record<string, unknown> = {}): Cena => ({tipo: 'peca', nome, modo, de: s(de), ate: s(ate), som: null, dados: {mistura: true, ...dados}});

const cenas: Cena[] = [
	p('trailerBase', 0, 132, 'cheia'),
	p('trailerArroba', 0, 13.5, 'sobre', {texto: '@djgabrielallves', cy: 0.14, larg: 0.86}),
	p('trailerLogo', 20, 24, 'sobre', {cy: 0.62, larg: 0.66}),
	p('trailerLogo', 128, 132, 'sobre', {cy: 0.12, larg: 0.38}),
];

export const festa21121841: Edit = {
	pasta: 'projetos/festa-2112-1841',
	video: 'video.mp4',
	formato: 'vertical',
	verificarCurva: false,
	regraCamera: false,
	transcricao,
	cortes: [],
	cenas: () => cenas,
};

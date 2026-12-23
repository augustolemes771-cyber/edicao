import type {Edit} from '../../motor/plano';
import transcricao from './transcricao.json';

// Bolsa térmica 23 L, vídeo 2: motion original em tela cheia (kit e peças em ../bolsa-termica-1).
export const bolsaTermica2: Edit = {
	pasta: 'projetos/bolsa-termica-2',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	transcricao,
	cenas: () => [
		{tipo: 'peca', nome: 'bolsaTermica2', modo: 'sobre', de: 0, ate: 35.61, sons: [{em: 11.97, som: 'pro_pop', ganho: 0.4}, {em: 13.19, som: 'pro_pop', ganho: 0.4}, {em: 13.49, som: 'pro_pop', ganho: 0.4}, {em: 14.11, som: 'pro_pop', ganho: 0.4}, {em: 14.87, som: 'pro_pop', ganho: 0.4}, {em: 24.39, som: 'pro_pop', ganho: 0.4}, {em: 25.17, som: 'pro_pop', ganho: 0.4}, {em: 26.17, som: 'pro_pop', ganho: 0.4}, {em: 7.06, som: 'pro_whoosh_curto', ganho: 0.45}, {em: 16.28, som: 'pro_whoosh_curto', ganho: 0.45}, {em: 17.75, som: 'pro_whoosh_curto', ganho: 0.45}, {em: 22.91, som: 'pro_whoosh_curto', ganho: 0.45}, {em: 31.83, som: 'pro_whoosh_curto', ganho: 0.45}]},
	],
};

import type {Edit} from '../../motor/plano';
import transcricao from './transcricao.json';

// Bolsa térmica 23 L, vídeo 1: motion original em tela cheia (kit e peças em ../bolsa-termica-1).
export const bolsaTermica1: Edit = {
	pasta: 'projetos/bolsa-termica-1',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	transcricao,
	cenas: () => [
		{tipo: 'peca', nome: 'bolsaTermica1', modo: 'sobre', de: 0, ate: 38.03, sons: [{em: 12.03, som: 'pro_pop', ganho: 0.4}, {em: 13.03, som: 'pro_pop', ganho: 0.4}, {em: 15.219999999999999, som: 'pro_pop', ganho: 0.4}, {em: 15.87, som: 'pro_pop', ganho: 0.4}, {em: 16.52, som: 'pro_pop', ganho: 0.4}, {em: 17.17, som: 'pro_pop', ganho: 0.4}, {em: 19.290000000000003, som: 'pro_pop', ganho: 0.4}, {em: 19.990000000000002, som: 'pro_pop', ganho: 0.4}, {em: 23.46, som: 'pro_pop', ganho: 0.4}, {em: 23.91, som: 'pro_pop', ganho: 0.4}, {em: 24.360000000000003, som: 'pro_pop', ganho: 0.4}, {em: 7.61, som: 'pro_whoosh_curto', ganho: 0.45}, {em: 26.36, som: 'pro_whoosh_curto', ganho: 0.45}, {em: 34.25, som: 'pro_whoosh_curto', ganho: 0.45}]},
	],
};

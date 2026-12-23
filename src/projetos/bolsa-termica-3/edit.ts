import type {Edit} from '../../motor/plano';
import transcricao from './transcricao.json';

// Bolsa térmica 23 L, vídeo 3: motion original em tela cheia (kit e peças em ../bolsa-termica-1).
export const bolsaTermica3: Edit = {
	pasta: 'projetos/bolsa-termica-3',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	transcricao,
	cenas: () => [
		{tipo: 'peca', nome: 'bolsaTermica3', modo: 'sobre', de: 0, ate: 35.13, sons: [{em: 18.47, som: 'pro_pop', ganho: 0.4}, {em: 19.27, som: 'pro_pop', ganho: 0.4}, {em: 20.07, som: 'pro_pop', ganho: 0.4}, {em: 20.78, som: 'pro_pop', ganho: 0.4}, {em: 22.62, som: 'pro_pop', ganho: 0.4}, {em: 23.46, som: 'pro_pop', ganho: 0.4}, {em: 24.26, som: 'pro_pop', ganho: 0.4}, {em: 24.89, som: 'pro_pop', ganho: 0.4}, {em: 2.69, som: 'pro_whoosh_curto', ganho: 0.45}, {em: 5.25, som: 'pro_whoosh_curto', ganho: 0.45}, {em: 16.9, som: 'pro_whoosh_curto', ganho: 0.45}, {em: 31.35, som: 'pro_whoosh_curto', ganho: 0.45}]},
	],
};

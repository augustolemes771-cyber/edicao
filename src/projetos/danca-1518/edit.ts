import type {Edit} from '../../motor/plano';
import transcricao from './transcricao.json';
import {cenasDanca} from './danca';

// "Uma mulher começou a dançar e não parou mais": a praga da dança de Estrasburgo, 1518 (perfil @historiascommotions).
// Narração neural (scripts/narrar.py, +22%) com as pausas apertadas por preparar.py. O último quadro emenda no primeiro.
export const danca1518: Edit = {
	pasta: 'projetos/danca-1518',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	legenda: {
		estilo: 'palavra',
		palavrasPorTela: 1,
		altura: 0.74,
		enfase: ['dançar', 'parou', 'centenas.', 'causado', 'Troffea', 'sozinha,', 'música.', 'cair.', 'recomeça.', 'trinta.', 'quatrocentas.', 'cura', 'mais.', 'palcos', 'músicos.', 'piorou.', 'mortes,', 'quantas.', 'proibiram', 'santuário', 'vermelhos.', 'passou.', 'veneno?', 'fungo', 'rejeita.', 'histeria', 'coletiva:', 'fome,', 'doente,', 'medo', 'maldição', 'alegria.', 'medo.'].map((palavra) => ({palavra, estilo: 'cor' as const, cor: '#ffcf3a'})),
	},
	camera: () => [{tipo: 'foco', em: 0}],
	transcricao,
	musica: {arquivo: 'ambiente.wav', volumeDb: -15},
	cortes: [],
	cenas: (b) => cenasDanca(b),
};

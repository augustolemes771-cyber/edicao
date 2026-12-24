import type {Edit} from '../../motor/plano';
import transcricao from './transcricao.json';
import {cenasApollo} from './apollo';

// "Três homens sumiram atrás da Lua": Apollo 8, 24/12/1968, e a foto Earthrise (perfil @historiascommotions).
// Narração neural (scripts/narrar.py, +18%) com as pausas apertadas por preparar.py. O último quadro emenda no primeiro.
// Fontes em fontes.txt.
export const apollo1968: Edit = {
	pasta: 'projetos/apollo-1968',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	legenda: {
		estilo: 'palavra',
		palavrasPorTela: 1,
		altura: 0.74,
		enfase: ['Três', 'Lua,', 'Natal.', 'acharam', 'Apollo', 'Terra', 'longe.', 'trás', 'mudo.', 'nada.', 'fotografar', 'cinza.', 'quarta', 'janela.', 'aquilo!', 'azul', 'Terra.', 'Inteira.', 'Pequena.', 'escuro.', 'câmera', 'vivo', 'Bíblia', 'explorar', 'descobrimos'].map((palavra) => ({palavra, estilo: 'cor' as const, cor: '#ffcf3a'})),
	},
	camera: () => [{tipo: 'foco', em: 0}],
	transcricao,
	musica: {arquivo: 'ambiente.wav', volumeDb: -16},
	cortes: [],
	cenas: (b) => cenasApollo(b),
};

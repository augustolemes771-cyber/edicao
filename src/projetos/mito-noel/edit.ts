import type {Busca} from '../../motor/palavras';
import type {Edit, Som} from '../../motor/plano';
import transcricao from './transcricao.json';

// "O Papai Noel é vermelho por causa da Coca-Cola?" · série TE CONTARAM ERRADO (@augusto7kkkkk), 1 de 5.
// Primeiro o mito (selo vermelho), depois a versão real (selo verde). Tudo em código com o kit src/pecas/mito.
// Cada cena vai do começo da sua frase até a próxima; o último quadro é o primeiro (o gancho congelado atrás do círculo).
type Item = [nome: string, de: number, marcos?: number[], sons?: [em: number, som: Som, ganho: number][]];
const roteiro = (b: Busca): Item[] => {
	const at = b.at;
	const say = (f: string, n = 1) => b.say(f, n).inicio;
	return [
		['mn01', 0, [], [[0.02, 'pro_swipe', 0.5]]],
		['mn02', at('por', 1), [], [[say('causa da'), 'pro_pouso', 0.8]]],
		['mn03', say('Te contaram'), [at('isso', 1)], [[at('isso', 1), 'carimbo', 0.55]]],
		['mn04', say('A história é'), [], [[say('A história é'), 'pro_whoosh', 0.5]]],
		['mn05', at('Antes', 1), [], [[at('Antes', 1), 'pro_whoosh_curto', 0.4]]],
		['mn06', at('verde'), [at('verde'), at('marrom'), at('azul')], [[at('verde'), 'pro_pop', 0.6], [at('marrom'), 'pro_pop', 0.6], [at('azul'), 'pro_pop', 0.6]]],
		['mn07', at('Aí'), [say('mil novecentos', 1)], [[at('Aí'), 'pro_swipe', 0.5], [say('mil novecentos', 1), 'pro_digita', 0.35]]],
		['mn08', say('a Coca-Cola mandou'), [at('pintar'), at('vermelho', 2)], [[at('pintar'), 'pro_swipe', 0.6]]],
		['mn09', say('a cor da'), [], [[say('a cor da') + 0.3, 'pro_pop', 0.6]]],
		['mn10', say('E o mundo'), [], [[say('E o mundo'), 'pro_whoosh', 0.45]]],
		['mn11', at('Parece'), [], []],
		['mn12', say('Mas está'), [at('errado')], [[at('errado') + 0.1, 'carimbo', 1], [at('errado') + 0.12, 'pro_quebra', 0.4]]],
	];
};
const ENFASE: [string, number?][] = [['vermelho', 1], ['Coca-Cola', 1], ['verde'], ['azul'], ['vermelho', 2], ['mundo', 1], ['perfeito'], ['errado']];

export const mitoNoel: Edit = {
	pasta: 'projetos/mito-noel',
	video: 'video.mp4',
	formato: 'vertical',
	escalaFinal: 1,
	verificarCurva: false,
	regraCamera: false,
	legenda: {
		estilo: 'palavra',
		altura: 0.76,
		palavrasPorTela: 3,
		enfase: ENFASE.map(([palavra, ocorrencia]) => ({palavra, ocorrencia, estilo: 'grande' as const, cor: '#ffcf3a'})),
	},
	camera: () => [],
	transcricao,
	musica: {arquivo: 'ambiente.wav', volumeDb: -21},
	cortes: [],
	cenas: (b) => {
		const seq = roteiro(b);
		const fim = 79.15; // duração do video.mp4
		return seq.map(([nome, de, marcos = [], sons = []], i) => ({
			tipo: 'peca' as const,
			nome,
			modo: 'cheia' as const,
			de,
			ate: i + 1 < seq.length ? seq[i + 1][1] : fim,
			dados: {marcos},
			sons: sons.map(([em, som, ganho]) => ({em, som, ganho})),
		}));
	},
};

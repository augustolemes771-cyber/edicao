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
		// A versão real
		['mn13', say('O Papai Noel já'), [at('vermelho', 3)], [[at('vermelho', 3), 'carimbo', 0.8]]],
		['mn14', say('muito antes'), [], [[say('muito antes'), 'pro_whoosh', 0.5]]],
		['mn15', say('Ele nasceu'), [say('São Nicolau')], [[say('São Nicolau'), 'pro_swipe', 0.4]]],
		['mn16', say('um bispo que'), [say('mil e setecentos')], [[say('mil e setecentos'), 'pro_digita', 0.35]]],
		['mn17', say('Em mil oitocentos'), [say('mil oitocentos')], [[say('Em mil oitocentos'), 'pro_swipe', 0.4], [say('mil oitocentos'), 'pro_digita', 0.3]]],
		['mn18', say('um poema deu'), [], [[say('um poema deu') + 0.4, 'pro_whoosh', 0.6]]],
		['mn19', at('Depois'), [say('Thomas Nast')], [[say('Thomas Nast') - 0.1, 'pro_swipe', 0.4]]],
		['mn20', say('passou décadas'), [], [0, 0.72, 1.44].map((d) => [say('passou décadas') + d, 'swish', 0.45])],
		['mn21', at('Barriga'), [], [[at('Barriga'), 'pro_pop', 0.6]]],
		['mn22', at('barba'), [], [[at('barba'), 'pro_whoosh_curto', 0.4]]],
		['mn23', at('oficina'), [], [[at('oficina'), 'pro_whoosh', 0.45]]],
		['mn24', say('E casaco'), [at('vermelho', 4)], [[at('vermelho', 4) - 0.1, 'pro_swipe', 0.7]]],
		['mn25', say('Em mil novecentos e vinte'), [say('mil novecentos', 2)], [[say('mil novecentos', 2), 'pro_digita', 0.35]]],
		['mn26', say('o jornal'), [], [[say('o jornal'), 'pro_whoosh', 0.5], [say('o jornal') + 0.36, 'pro_pouso', 0.5]]],
		['mn27', say('que o Papai Noel'), [], [[say('que o Papai Noel'), 'pro_whoosh_curto', 0.4]]],
		['mn28', at('roupa', 1), [at('roupa', 1) + 0.1, at('bigode')], [[at('roupa', 1) + 0.1, 'pro_pop', 0.6], [at('bigode'), 'pro_pop', 0.6]]],
		['mn29', say('Só quatro'), [], [[say('Só quatro'), 'pro_whoosh', 0.5]]],
		['mn30', say('a Coca-Cola entrou'), [], [[say('a Coca-Cola entrou') + 0.1, 'pro_swipe', 0.5]]],
		['mn31', say('O ilustrador'), [], [[say('O ilustrador'), 'pro_whoosh_curto', 0.4]]],
		['mn32', say('pintou um Noel'), [at('gordinho'), at('sorridente'), at('humano')], [[at('gordinho'), 'pro_pop', 0.6], [at('sorridente'), 'pro_pop', 0.6], [at('humano'), 'pro_pop', 0.6]]],
		['mn33', say('Os anúncios'), [], [[say('Os anúncios'), 'pro_whoosh', 0.5]]],
		['mn34', say('por mais de'), [], [[say('por mais de'), 'pro_digita', 0.35]]],
		['mn35', say('Ou seja'), [at('inventou'), say('a roupa vermelha')], [[at('inventou'), 'carimbo', 0.7], [say('a roupa vermelha'), 'carimbo', 0.8]]],
		['mn36', say('Ela fez'), [], [[say('Ela fez'), 'pro_whoosh', 0.5]]],
		['mn37', say('A própria empresa'), [at('admite')], [[at('admite'), 'carimbo', 0.85]]],
		['mn38', say('Agora me conta'), [at('colocava'), at('presente')], [[say('Agora me conta'), 'pro_swipe', 0.5], [at('presente'), 'pro_pop', 0.6]]],
		['mn39', say('E segue'), [], [[say('E segue'), 'pro_whoosh', 0.5], [say('E segue') + 1.5, 'pro_pop', 0.6]]],
	];
};
const ENFASE: [string, number?][] = [['vermelho', 1], ['Coca-Cola', 1], ['verde'], ['azul'], ['vermelho', 2], ['mundo', 1], ['perfeito'], ['errado'], ['antes', 2], ['Nicolau'], ['anos', 1], ['renas'], ['Nast'], ['décadas'], ['grande'], ['branca'], ['Norte'], ['vermelho', 4], ['Times'], ['igual'], ['vermelha', 1], ['branco']];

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

// Edit padrão da série "mito x verdade": cada cena começa numa frase falada e vai até a próxima.
// Item: [frase de início (0 = começo), marcos (frases; "!" na frente = som de carimbo)]. "frase#2" = 2ª ocorrência.
import type {Busca} from '../../motor/palavras';
import type {Edit, Som} from '../../motor/plano';

export type ItemMito = [de: string | 0, marcos?: string[]];
const ENTRADAS: Som[] = ['pro_swipe', 'pro_whoosh', 'pro_whoosh_curto'];

export const mitoEdit = (o: {projeto: string; prefixo: string; transcricao: Edit['transcricao']; enfase: string[]; cenas: ItemMito[]}): Edit => {
	const pal = o.transcricao as {endMs: number}[];
	const fim = Math.round(pal[pal.length - 1].endMs + 450) / 1000;
	const onde = (b: Busca, f: string) => {
		const [frase, n] = f.replace(/^!/, '').split('#');
		return b.say(frase, n ? Number(n) : 1).inicio;
	};
	return {
		pasta: `projetos/${o.projeto}`,
		video: 'video.mp4',
		formato: 'vertical',
		escalaFinal: 1,
		verificarCurva: false,
		regraCamera: false,
		legenda: {estilo: 'palavra', altura: 0.76, palavrasPorTela: 3, enfase: o.enfase.map((palavra) => ({palavra, estilo: 'grande' as const, cor: '#ffcf3a'}))},
		camera: () => [],
		transcricao: o.transcricao,
		musica: {arquivo: 'ambiente.wav', volumeDb: -21},
		cortes: [],
		cenas: (b) => {
			// Início de cena: a primeira ocorrência da frase DEPOIS da cena anterior.
			const tempos: number[] = [];
			for (const [de] of o.cenas) {
				const antes = tempos.length ? tempos[tempos.length - 1] : -1;
				let em = de === 0 ? 0 : onde(b, de);
				for (let n = 2; em <= antes && typeof de === 'string'; n++) em = onde(b, `${de.split('#')[0]}#${n}`);
				tempos.push(em);
			}
			return o.cenas.map(([, marcos = []], i) => {
				const ms = marcos.map((m) => onde(b, m));
				return {
					tipo: 'peca' as const,
					nome: `${o.prefixo}${String(i + 1).padStart(2, '0')}`,
					modo: 'cheia' as const,
					de: tempos[i],
					ate: i + 1 < tempos.length ? tempos[i + 1] : fim,
					dados: {marcos: ms},
					sons: [
						{em: tempos[i] + 0.02, som: ENTRADAS[i % 3], ganho: 0.4},
						...ms.map((em, j) => ({em, som: (marcos[j].startsWith('!') ? 'carimbo' : 'pro_pop') as Som, ganho: marcos[j].startsWith('!') ? 0.7 : 0.5})),
					],
				};
			});
		},
	};
};

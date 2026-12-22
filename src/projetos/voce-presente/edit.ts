import {criarEdit, tempos} from '../../pecas/voce/motor';
import transcricao from './transcricao.json';

// "Você é um presente de Natal" (@lobaoooauauau). Sons: um discreto por evento.
const t = tempos(transcricao);
export const vocePresente = criarEdit({
	projeto: 'voce-presente',
	peca: 'vocePresente',
	transcricao,
	enfase: ['presente', 'comprar.', 'luz', 'barras', 'esteira.', 'cinco', 'CEP.', 'DHL', 'milhões', 'noite', 'milha.', 'campainha', 'porta', 'porta-retrato,', 'avó', 'segue,'],
	sons: [
		[0.1, 'pro_pop', 0.6],
		[t('uma luz'), 'pro_tick', 0.6],
		[t('Uma mão'), 'pro_whoosh_curto', 0.55],
		[t('cola uma'), 'carimbo', 0.45],
		[t('Agora você'), 'pro_whoosh', 0.55],
		[t('cinco lados'), 'pro_digita', 0.35],
		[t('um braço'), 'pro_swipe', 0.6],
		[t('Lá embaixo'), 'pro_pouso', 0.5],
		[t('trinta'), 'pro_pop', 0.55],
		[t('Você viaja'), 'pro_whoosh', 0.55],
		[t('Amanhece'), 'pro_swipe', 0.45],
		[t('a última'), 'pro_pulso', 0.5],
		[t('cachorro'), 'pro_pop', 0.5],
		[t('A campainha') + 0.4, 'pro_tick', 0.7],
		[t('a porta abre'), 'pro_whoosh_curto', 0.5],
		[t('A caixa rasga'), 'pro_quebra', 0.35],
		[t('Tem um'), 'pro_frase', 0.45],
		[t('E segue'), 'pro_logo', 0.5],
	],
});

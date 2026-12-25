// Fisgadas na batida (tema Pesca). video.mp4 = cortes, rampas e música (montar.py); aqui só as camadas.
import type {Edit, Cena, Som} from '../../motor/plano';
import transcricao from './transcricao.json';
import {b, BEAT, DROP} from './pecas';

const p = (nome: string, de: number, ate: number, modo: 'sobre' | 'cheia' = 'sobre', dados: Record<string, unknown> = {}): Cena => ({
	tipo: 'peca', nome, modo, de, ate, som: null, dados: {mistura: true, ...dados},
});
const texto = (de: number, ate: number, txt: string, estilo: 'calma' | 'golpe' | 'grito', pequeno?: string) => p('pescaTexto', de, ate, 'sobre', {texto: txt, estilo, pequeno});
const som = (em: number, s: Som, ganho: number) => ({em, som: s, ganho});

const sons = [
	...[0.7, 2.55, 4.4, 5.35, 6.25].map((t) => som(t, 'coracao', 0.9)),
	som(DROP - 1.6, 'subida', 0.7),
	som(DROP, 'boom', 1),
	...[5, 9, 14, 17, 21, 27].map((n) => som(b(n), 'impacto', 0.7)),
	...[4, 8, 12, 16, 20, 26, 30, 36].map((n) => som(b(n) - 0.12, 'pro_whoosh_curto', 0.6)),
];

const cenas: Cena[] = [
	{...p('pescaBase', 0, b(46), 'cheia'), sons},
	p('pescaMira', 0, b(30)),
	// suspense
	texto(0.4, 2.2, 'calma que vai comer…', 'calma'),
	texto(4.35, DROP - 0.1, 'espera…', 'calma'),
	// placar e gritos
	texto(b(0) + 0.05, b(2.6), 'FISGOU!', 'golpe'),
	texto(b(5), b(7), 'FISGOU!', 'golpe', 'FISGADA Nº 2'),
	texto(b(9), b(11), 'MAIS UM!', 'golpe', 'FISGADA Nº 3'),
	texto(b(12), b(12) + 1.3, 'vai na saideira!', 'grito'),
	texto(b(15), b(16), 'PEGOU!', 'golpe', 'FISGADA Nº 4'),
	texto(b(17), b(19), 'FISGOU!', 'golpe', 'FISGADA Nº 5'),
	texto(b(21), b(22.8), 'NA VARA!', 'golpe', 'FISGADA Nº 6'),
	texto(b(23), b(23) + 1.4, 'que que é isso, pai?', 'grito'),
	texto(b(27), b(29), 'OUTRO!', 'golpe', 'FISGADA Nº 7'),
	texto(b(36) + 0.2, b(36) + 1.3, 'chama!', 'grito'),
	texto(b(36) + 1.7, b(36) + 3.4, 'tá moendo demais!', 'grito'),
];

export const aleatorios24122313: Edit = {
	pasta: 'projetos/aleatorios-2412-2313',
	video: 'video.mp4',
	formato: 'vertical',
	verificarCurva: false,
	regraCamera: false,
	transcricao,
	cortes: [],
	cenas: () => cenas,
};
export const BATIDA = BEAT;

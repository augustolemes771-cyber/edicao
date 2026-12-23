# Briefing: vídeos de 23/12 do @historiascommotions (um agente por vídeo)

Perfil de histórias 100% motion (Remotion). Regras: `C:/Users/vanus/postagem/RECEITA_HISTORIAS_MOTION.md` (ler),
e a base do projeto (`CLAUDE.md`, `docs/estilo-do-usuario.md`). Modelo pronto do mesmo formato: `src/projetos/agua-viva/`
(edit.ts, roteiro.txt, preparar.py, agua.tsx = orquestra, bichos/mundos.tsx = cenários, pecas.tsx) e a base
`src/projetos/seca-1877/base.tsx` (Diretor, Trecho3D, chave...). Registro: `src/projetos/index.ts` e `src/pecas/registro.ts`.

## O que entregar
1. `src/projetos/<p>/roteiro.txt` (130 a 165 palavras, frases curtas, vídeo final de 45 a 58 s).
2. Narração: `python scripts/narrar.py src/projetos/<p>/roteiro.txt public/projetos/<p>/narracao.mp3 src/projetos/<p>/transcricao-original.json`
   e um `preparar.py` (como o da água-viva: aperta pausas, gera video.mp4 e um ambiente.wav PRÓPRIO do tema).
3. Cenas 3D em capítulos (gancho + 4 ou 5 capítulos), cada um num cenário 3D escuro com destaque neon (paleta própria
   deste vídeo, diferente dos anteriores), câmera atravessando de um cenário ao outro, sempre andando; algo novo na tela
   no máximo a cada 3 s; tipografia animada com as palavras-chave; sons discretos por evento (sem sino/plim/moeda);
   virada no fim; CTA nos últimos 3 a 5 s falado ("Segue Histórias com Motions pra ver a próxima história.") e
   escrito na tela com **@historiascommotions**; a última frase emenda no começo e o último quadro emenda no primeiro.
   Gancho visual e texto grande já no quadro 0 a 2 s. Legenda palavra a palavra, altura ~0,74, ênfase `#ffcf3a`.
   Sem rosto/voz de pessoa real: personagens desenhados, estilizados. Sem violência gráfica.
4. `src/projetos/<p>/edit.ts` (já existe vazio, criado pelo painel: substituir), `pecas.tsx`, registro em `index.ts`
   (se já não estiver) e em `registro.ts`. Só mexa no seu projeto e nessas duas linhas de registro.
5. Conferir: `npx tsc --noEmit` limpo, `npm run conferir -- <p>`, e stills em vários momentos (no mínimo 10, incluindo
   quadro 0, cada capítulo, passagens e o final): `npm run still -- <p> --quadro N --saida out/still-<p>-N.jpg`.
   OLHE cada still e corrija o que estiver: texto cortado/sobreposto à legenda ou fora da área segura do Reels, cena
   escura/vazia, objeto irreconhecível, câmera dentro de objeto.
6. Em `C:/Users/vanus/edicao-painel/out/entrega-<p>/`: `legenda.txt` (gancho + resumo curto + pergunta para comentar +
   linha em branco + a chamada: "Gostou dessa história? Segue @historiascommotions e vem comigo na próxima. Qual assunto
   você quer ver? Comenta aqui." + linha em branco + "Música sugerida: ..."; sem hashtags, sem falar de IA) e
   `fontes.txt` (fontes com link, o que cada uma sustenta, cuidados).

## Não fazer
Não renderizar o vídeo final (nada de `remotion render` nem painel-edicao renderizar), não publicar, não rodar
cli.mjs buscar, não criar agentes, não deixar processo em segundo plano. Só fatos abaixo (ou que você confira em fonte
confiável e anote). Ao terminar, responda em poucas linhas: duração, título (1ª frase), o que conferiu e dúvidas.

## Fatos conferidos

### tregua-1914 (postar até 25/12)
24 a 26/12/1914, Frente Ocidental. Cerca de 100 mil soldados britânicos e alemães (estimativa) em cessar-fogos não
oficiais. Alemães acenderam velas e árvores nas trincheiras e cantaram; britânicos responderam cantando. Encontros na
terra de ninguém, troca de presentes, cigarros, bebida. Há relatos de futebol (o "grande jogo" é incerto: dizer "há
relatos"). Não valeu em todo lugar: houve mortos no Natal. Comandantes ficaram horrorizados. O papa Bento XV tinha
pedido trégua e os governos não a fizeram (a Alemanha aceitou a ideia, os outros não).
Fontes: iwm.org.uk/history/the-real-story-of-the-christmas-truce ; worldhistory.org/The_Christmas_Truce/ ;
history.com/topics/christmas-truce-1914-world-war-i-soldier-accounts

### gorila-invisivel
Simons e Chabris, 1999: voluntários contam passes de bola; alguém fantasiado de gorila atravessa, bate no peito e sai;
cerca de metade não vê. 2013 (Drew, Võ, Wolfe, Psychological Science): gorila inserido em tomografias de pulmão, 48
vezes maior que um nódulo médio; 83% dos radiologistas não viram, e a maioria que não viu olhou direto para o lugar.
Depois, avisados, todos viram. Nome do fenômeno: cegueira por desatenção. Fontes:
pmc.ncbi.nlm.nih.gov/articles/PMC3964612 ; npr.org/sections/health-shots/2013/02/11/171409656 ;
theinvisiblegorilla.com. Ideia: começar desafiando quem assiste (mas sem prometer o que o vídeo não faz).

### danca-1518
Julho de 1518, Estrasburgo: uma mulher chamada nas crônicas de Frau Troffea começa a dançar na rua e não para. Outras
pessoas entram; até cerca de 400 no fim de agosto (números variam: "segundo os relatos"). Autoridades acharam que a
cura era dançar mais e montaram espaço com músicos (Public Domain Review); depois levaram os dançarinos a um santuário
de São Vito, e o surto passou. Há relatos de mortes, total desconhecido. Explicação mais aceita (historiador John
Waller): histeria coletiva num povo com fome, doença e medo da maldição de São Vito; a tese do fungo do centeio
(ergot) ele rejeita. Fontes: publicdomainreview.org/essay/the-dancing-plague-of-1518/ ;
history.com/news/what-was-the-dancing-plague-of-1518 ; en.wikipedia.org/wiki/Dancing_plague_of_1518

### petrov-1983
26/09/1983, Guerra Fria, centro de comando do sistema soviético de satélites Oko. O oficial de plantão Stanislav Petrov
recebe alerta de míssil dos EUA, depois mais (até cinco no total: "cinco mísseis"). Ele decidiu que era alarme falso
(um ataque real não começaria com tão poucos; e radares em terra não confirmavam) e informou defeito. Causa: luz do
Sol refletida em nuvens altas, lida pelo satélite como lançamento. Não foi premiado na época; foi muito interrogado.
A história só ficou pública nos anos 1990. Morreu em 2017. Não afirmar que foi punido. Dizer "pode ter evitado".
Fontes: aps.org/apsnews/2026/09/1983-averting-potential-nuclear-war ;
en.wikipedia.org/wiki/1983_Soviet_nuclear_false_alarm_incident ; armscontrolcenter.org/the-soviet-false-alarm-incident-and-able-archer-83/

### lago-nyos
21/08/1986, Camarões, à noite: o lago Nyos solta de repente uma nuvem enorme de gás carbônico (erupção límnica). Mais
pesado que o ar, desce pelos vales. 1.746 pessoas e cerca de 3.500 animais de criação mortos. O gás vinha de magma bem
abaixo e ficava dissolvido, preso no fundo pela pressão (como refrigerante fechado). Desde 2001 há tubos que puxam a
água do fundo e soltam o gás aos poucos, num chafariz. Não citar profundidade do magma. Fontes:
en.wikipedia.org/wiki/Lake_Nyos_disaster ; scientificamerican.com/blog/history-of-geology/august-21-1986-the-lake-nyos-catastrophe/ ;
usgs.gov/media/images/exploding-lakes-cameroon

// Transcreve o vídeo palavra por palavra e salva em src/projetos/<projeto>/transcricao.json.
// Uso: npm run transcrever -- <projeto> [arquivo]   (arquivo padrão: o "video" do edit.ts, em public/)
//
// Com ELEVENLABS_API_KEY no ambiente usa o ElevenLabs Scribe (o mesmo da skill original).
// Sem a chave, usa o whisper.cpp local: grátis, roda no seu computador, baixa o modelo uma vez.
//
// 02/12, caminho da placa NVIDIA (whisper-cli 1.7.6):
//  - COM_VAD=1 liga o VAD Silero (EXPERIMENTAL, desligado por padrão; modelo ggml-silero-v5.1.2.bin, 885 KB, baixado uma vez
//    para ~/.cache/edicao/whisper.cpp/). Melhora o tempo das palavras (erro > 0,4 s: al-1611-ad04 27% -> 7%, al-1611-ad03
//    40% -> 22%), MAS no teste de 02/12 engoliu tomadas repetidas (al-1611-ad03: "Bom, o magnésio está diretamente ligado
//    ao..." e 3 tomadas de "Então, eu vou deixar o link aqui"; al-1311-ad03: "Clica no link aqui abaixo"), esticando as palavras
//    que sobram por cima das tomadas. Por isso não é padrão. SEM_VAD=1 força desligado. Se o download falhar, segue sem VAD.
//    A fase do log diz qual caminho rodou: "transcrevendo na placa de vídeo (NVIDIA, VAD)".
//  - Fila: só WHISPER_VAGAS (padrão 3) whisper-cli carregados ao mesmo tempo entre todos os agentes (scripts/vaga.mjs, mesmo
//    protocolo do scripts/vaga.py). A vaga é pega em cada tentativa e solta antes da espera de 30 s. -t 4 na placa.
//  - Ao gravar, avisa palavras suspeitas de alucinação (confiança < 0,2, < 0,2 s, no meio de pausa >= 0,6 s do silencios.json):
//    só lista para o agente cortar, não apaga nada.
import {execFileSync, spawnSync} from 'node:child_process';
import {createWriteStream, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [projeto, arquivoArg] = process.argv.slice(2);
if (!projeto) {
	console.error('Uso: npm run transcrever -- <projeto> [arquivo de vídeo]');
	process.exit(1);
}
const raiz = path.resolve(import.meta.dirname, '..');
const pastaProjeto = path.join(raiz, 'src', 'projetos', projeto);
if (!existsSync(pastaProjeto)) {
	console.error(`Não achei ${pastaProjeto}. Crie com: npm run novo -- ${projeto}`);
	process.exit(1);
}
const arquivo = arquivoArg ?? path.join(raiz, 'public', 'projetos', projeto, 'video.mp4');
if (!existsSync(arquivo)) {
	console.error(`Vídeo não encontrado: ${arquivo}`);
	process.exit(1);
}

const cache = path.join(os.homedir(), '.cache', 'edicao');

// whisper.cpp com CUDA para Windows (versão oficial, já traz as DLLs da CUDA; ~440 MB, baixado uma vez para ~/.cache/edicao).
// Só com placa NVIDIA (nvidia-smi responde). SEM_GPU=1 desliga. Devolve a pasta (com build/bin/whisper-cli.exe) ou null.
const VERSAO_CUDA = '1.7.6';
const URL_CUDA = `https://github.com/ggml-org/whisper.cpp/releases/download/v${VERSAO_CUDA}/whisper-cublas-12.4.0-bin-x64.zip`;
const whisperCuda = async () => {
	if (process.platform !== 'win32' || process.env.SEM_GPU) return null;
	const pasta = path.join(cache, `whisper-cuda-${VERSAO_CUDA}`);
	const exe = path.join(pasta, 'build', 'bin', 'whisper-cli.exe');
	if (existsSync(path.join(pasta, 'falhou.txt'))) return null;
	if (existsSync(exe)) return pasta;
	if (spawnSync('nvidia-smi', ['-L'], {windowsHide: true}).status !== 0) return null;
	try {
		mkdirSync(path.join(pasta, 'build'), {recursive: true});
		const zip = path.join(pasta, 'whisper-cuda.zip.parte');
		const r = await fetch(URL_CUDA);
		if (!r.ok || !r.body) throw new Error(`download ${r.status}`);
		const total = Number(r.headers.get('content-length')) || 443e6;
		let recebido = 0, ultimo = -1;
		const arq = createWriteStream(zip);
		for await (const pedaco of r.body) {
			recebido += pedaco.length;
			if (!arq.write(pedaco)) await new Promise((ok) => arq.once('drain', ok));
			const pct = Math.floor((recebido / total) * 100);
			if (pct !== ultimo) { ultimo = pct; console.log(JSON.stringify({fase: `baixando o whisper para a placa NVIDIA (${Math.round(total / 1e6)} MB, só da primeira vez)`, pct})); }
		}
		await new Promise((ok, falha) => arq.end((e) => (e ? falha(e) : ok())));
		console.log(JSON.stringify({fase: 'instalando o whisper para a placa NVIDIA', pct: null}));
		// tar do Windows 10+ abre zip; se não abrir, PowerShell.
		const destino = path.join(pasta, 'build');
		// O Expand-Archive só aceita extensão .zip (12/11: falhava com ".parte" e cada transcrição baixava tudo de novo).
		const zipOk = zip.replace(/\.parte$/, '');
		renameSync(zip, zipOk);
		if (spawnSync('tar', ['-xf', zipOk, '-C', destino], {windowsHide: true}).status !== 0) {
			execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `Expand-Archive -Force -LiteralPath '${zipOk.replace(/'/g, "''")}' -DestinationPath '${destino.replace(/'/g, "''")}'`], {windowsHide: true});
		}
		renameSync(path.join(destino, 'Release'), path.join(destino, 'bin'));
		rmSync(zipOk, {force: true});
		return existsSync(exe) ? pasta : null;
	} catch (e) {
		console.log(JSON.stringify({aviso: `Não instalei o whisper da placa NVIDIA (${String(e?.message ?? e).slice(0, 160)}): transcrevendo na CPU.`}));
		rmSync(pasta, {recursive: true, force: true});
		return null;
	}
};
// Modelo do VAD (Silero) para o whisper-cli 1.7.6. Download com .parte + rename: 12 agentes podem chamar ao mesmo tempo.
const URL_VAD = 'https://huggingface.co/ggml-org/whisper-vad/resolve/main/ggml-silero-v5.1.2.bin';
const modeloVad = async () => {
	if (!process.env.COM_VAD || process.env.SEM_VAD) return null;
	const destino = path.join(cache, 'whisper.cpp', 'ggml-silero-v5.1.2.bin');
	if (existsSync(destino)) return destino;
	const parte = `${destino}.${process.pid}.parte`;
	try {
		mkdirSync(path.dirname(destino), {recursive: true});
		const r = await fetch(URL_VAD);
		if (!r.ok) throw new Error(`download ${r.status}`);
		const buf = Buffer.from(await r.arrayBuffer());
		if (buf.length < 500e3) throw new Error(`arquivo pequeno demais (${buf.length} bytes)`);
		writeFileSync(parte, buf);
		if (!existsSync(destino)) renameSync(parte, destino); else rmSync(parte, {force: true});
		return destino;
	} catch (e) {
		rmSync(parte, {force: true});
		if (existsSync(destino)) return destino; // outro agente terminou o download no meio tempo
		console.log(JSON.stringify({aviso: `Não baixei o modelo do VAD (${String(e?.message ?? e).slice(0, 160)}): transcrevendo sem VAD.`}));
		return null;
	}
};
// Palavras curtas de baixa confiança dentro de pausa longa (ex.: "Obrigado." 0,14 s, p 0,05 no fim): só aviso.
const avisarSuspeitas = (captions) => {
	let pausas = [];
	try {
		const s = JSON.parse(readFileSync(path.join(pastaProjeto, 'silencios.json'), 'utf8'));
		pausas = (Array.isArray(s) ? s : s.silencios ?? s.pausas ?? []).map((x) => (Array.isArray(x) ? x : [x.inicio ?? x.a ?? x.start, x.fim ?? x.b ?? x.end])).filter(([a, b]) => b - a >= 0.6);
	} catch {}
	if (!pausas.length) return;
	const sus = captions.filter((c) => {
		const a = c.startMs / 1000, b = c.endMs / 1000, m = (a + b) / 2;
		return c.text.trim() && (c.confidence ?? 1) < 0.2 && b - a < 0.2 && pausas.some(([pa, pb]) => pa <= m && m <= pb);
	});
	for (const c of sus) console.log(JSON.stringify({aviso: `palavra suspeita de alucinação "${c.text.trim()}" em ${(c.startMs / 1000).toFixed(2)}-${(c.endMs / 1000).toFixed(2)} s (confiança ${(c.confidence ?? 0).toFixed(2)}, dentro de pausa): confira e corte se não for fala.`}));
};
mkdirSync(cache, {recursive: true});
const saida = path.join(pastaProjeto, 'transcricao.json');

// Trava: duas transcrições do mesmo projeto ao mesmo tempo se atrapalham (cada uma fica ~2x mais lenta).
const trava = path.join(cache, `${projeto}.transcrevendo`);
if (existsSync(trava)) {
	const pid = Number(readFileSync(trava, 'utf8'));
	let viva = false;
	try { process.kill(pid, 0); viva = pid !== process.pid; } catch {}
	if (viva) {
		console.error(`Já existe uma transcrição de "${projeto}" rodando (processo ${pid}). Espere ela terminar em vez de iniciar outra.`);
		process.exit(1);
	}
}
writeFileSync(trava, String(process.pid));
const soltarTrava = () => { try { rmSync(trava, {force: true}); } catch {} };
process.on('exit', soltarTrava);
process.on('SIGINT', () => process.exit(1));
process.on('SIGTERM', () => process.exit(1));

if (process.env.ELEVENLABS_API_KEY) {
	const audio = path.join(cache, `${projeto}.mp3`);
	execFileSync('ffmpeg', [
		'-hide_banner',
		'-loglevel',
		'error',
		'-y',
		'-i',
		arquivo,
		'-vn',
		'-ac',
		'1',
		'-b:a',
		'96k',
		audio,
	]);
	console.log('Enviando para o ElevenLabs Scribe…');
	const form = new FormData();
	form.append('file', new Blob([readFileSync(audio)]), 'audio.mp3');
	form.append('model_id', 'scribe_v2');
	form.append('timestamps_granularity', 'word');
	form.append('language_code', 'por');
	form.append('tag_audio_events', 'false');
	const resposta = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {
		method: 'POST',
		headers: {'xi-api-key': process.env.ELEVENLABS_API_KEY},
		body: form,
	});
	if (!resposta.ok) {
		console.error(`Scribe respondeu ${resposta.status}: ${await resposta.text()}`);
		process.exit(1);
	}
	writeFileSync(saida, JSON.stringify(await resposta.json(), null, 1));
} else {
	// 1º tenta o servidor de GPU (pod ativo nas Preferências): ~segundos em vez de minutos. Se falhar, transcreve neste PC.
	let feito = false;
	let podCfg = null;
	try { podCfg = JSON.parse(readFileSync(path.join(raiz, '.painel/config.json'), 'utf8')).pod; } catch {}
	if (podCfg?.ativo && podCfg.host && !process.env.SEM_POD) {
		try {
			const wavPod = path.join(cache, `${projeto}.wav`);
			execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', arquivo, '-vn', '-ar', '16000', '-ac', '1', wavPod]);
			const {transcreverNoPod} = await import('./transcrever-pod.mjs');
			const captions = await transcreverNoPod({
				podCfg,
				projeto,
				wav: wavPod,
				aoProgresso: (fase, pct) => console.log(JSON.stringify({fase, pct})),
			});
			if (!captions.length) throw new Error('transcrição vazia');
			writeFileSync(saida, JSON.stringify(captions, null, 1));
			console.log(JSON.stringify({fase: 'transcrição pronta (GPU do servidor)', pct: 100}));
			feito = true;
		} catch (e) {
			console.log(JSON.stringify({aviso: `Servidor de GPU indisponível (${String(e.message).slice(0, 200)}). Transcrevendo neste PC.`}));
		}
	}
	if (!feito) {
	const {downloadWhisperModel, installWhisperCpp, toCaptions, transcribe} =
		await import('@remotion/install-whisper-cpp');
	const versao = '1.5.5';
	const modelo = process.env.WHISPER_MODELO ?? 'large-v3-turbo';
	const pastaWhisper = path.join(cache, 'whisper.cpp');
	console.log(`Sem ELEVENLABS_API_KEY: usando whisper.cpp local (modelo ${modelo}).`);
	// A versão da CPU fica instalada sempre (é pequena): é a reserva se a da placa falhar e a pasta onde fica o modelo.
	await installWhisperCpp({to: pastaWhisper, version: versao});
	await downloadWhisperModel({folder: pastaWhisper, model: modelo});
	const wav = path.join(cache, `${projeto}.wav`);
	execFileSync('ffmpeg', [
		'-hide_banner',
		'-loglevel',
		'error',
		'-y',
		'-i',
		arquivo,
		'-vn',
		'-ar',
		'16000',
		'-ac',
		'1',
		wav,
	]);
	const opcoes = {
		inputPath: wav,
		model: modelo,
		modelFolder: pastaWhisper,
		tokenLevelTimestamps: false,
		// O whisper.cpp usa 4 núcleos se ninguém disser o contrário: usa quase todos (deixa 2 livres para o Windows).
		additionalArgs: ['-t', String(Math.max(4, os.cpus().length - 2))],
		onProgress: (p) => console.log(JSON.stringify({fase: 'transcrevendo', pct: Math.round(p * 100)})),
		language: 'pt',
		splitOnWord: true,
	};
	// A biblioteca grava o JSON temporário em <pasta atual>/tmp: com duas transcrições ao mesmo tempo, uma sobrescrevia a
	// outra. Cada projeto usa a própria pasta (todos os caminhos acima já são absolutos).
	const pastaTmp = path.join(cache, `tmp-${projeto}`);
	mkdirSync(pastaTmp, {recursive: true});
	process.chdir(pastaTmp);
	let resultado = null;
	// Windows com placa NVIDIA: whisper.cpp com CUDA (a RTX transcreve em segundos). Se der erro, volta para a CPU.
	const pastaCuda = await whisperCuda();
	if (pastaCuda) {
		const {pegarVaga} = await import('./vaga.mjs');
		const vad = await modeloVad();
		// Flags do VAD medidos em 02/12 (vsd 400 / vp 150 foi pior). -t 4: a placa faz o trabalho, CPU livre para os outros.
		// WHISPER_VAD_ARGS="-vt 0.5 -vsd 250 -vp 60 ..." troca os parâmetros do VAD (só para experimentos).
		const parVad = (process.env.WHISPER_VAD_ARGS ?? '-vt 0.5 -vsd 250 -vp 60').trim().split(/\s+/).filter(Boolean);
		const argsPlaca = ['-t', '4', ...(vad ? ['--vad', '-vm', vad, ...parVad] : [])];
		const fase = `transcrevendo na placa de vídeo (NVIDIA${vad ? ', VAD' : ''})`;
		// 02/12: com 12 agentes transcrevendo ao mesmo tempo a placa fica sem memória; antes isso caía na CPU (25 min cada, 41 GB de
		// RAM, PC travado). Agora ESPERA a placa (até 30 tentativas de 30 s) em vez de ir para a CPU; só desiste depois disso.
		// Nunca mais grava falhou.txt sozinho: uma falha momentânea de memória não é defeito da placa.
		for (let tentativa = 1; tentativa <= 30 && !resultado; tentativa++) {
			const soltar = await pegarVaga('whisper', {aviso: (m) => console.log(JSON.stringify({fase: m, pct: null}))});
			try {
				console.log(JSON.stringify({fase, pct: 0}));
				const r = await transcribe({...opcoes, additionalArgs: argsPlaca, whisperPath: pastaCuda, whisperCppVersion: VERSAO_CUDA, onProgress: (p) => console.log(JSON.stringify({fase, pct: Math.round(p * 100)}))});
				// Confere a saída aqui dentro: se o formato não servir, tenta de novo.
				if (!toCaptions({whisperCppOutput: r}).captions.length) throw new Error('transcrição vazia');
				resultado = r;
				soltar();
			} catch (e) {
				soltar();
				const msg = String(e?.message ?? e).slice(0, 160);
				if (tentativa < 30) {
					console.log(JSON.stringify({aviso: `A placa NVIDIA não respondeu (${msg}); tentativa ${tentativa}/30, esperando 30 s a vez da placa.`}));
					await new Promise((ok) => setTimeout(ok, 30000));
				} else {
					console.log(JSON.stringify({aviso: `A transcrição na placa NVIDIA falhou 30 vezes (${msg}). Usando a CPU (lento).`}));
				}
			}
		}
	}
	if (!resultado) {
		resultado = await transcribe({...opcoes, whisperPath: pastaWhisper, whisperCppVersion: versao});
	}
	const {captions} = toCaptions({whisperCppOutput: resultado});
	writeFileSync(saida, JSON.stringify(captions, null, 1));
	avisarSuspeitas(captions);
	}
}
console.log(`Transcrição salva em ${path.relative(raiz, saida)}. Próximo passo: npm run roteiro -- ${projeto}`);

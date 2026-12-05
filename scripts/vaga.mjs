// Fila por arquivo-trava entre agentes, versão Node do scripts/vaga.py (MESMO formato de arquivo: out/.gpu/<fila>/vagaK com
// "pid inicio"). Usado pelo transcrever.mjs em volta do whisper-cli da placa.
//   import {pegarVaga} from './vaga.mjs';
//   const soltar = await pegarVaga('whisper');  try { ... } finally { soltar(); }
// A vaga também é solta no process.on('exit'). Vaga ocupada há mais de 20 s é conferida (dono morto ou PID reutilizado -> apagada)
// chamando `python scripts/vaga.py --vivo PID INICIO`; mais de 2 h é apagada de qualquer jeito. WHISPER_VAGAS / GPU_VAGAS mudam o nº.
import {spawnSync} from 'node:child_process';
import {closeSync, mkdirSync, openSync, readFileSync, rmSync, statSync, writeSync} from 'node:fs';
import path from 'node:path';

const raiz = path.resolve(import.meta.dirname, '..');
const base = path.join(raiz, 'out', '.gpu');
const padrao = {gpu: ['GPU_VAGAS', 3], whisper: ['WHISPER_VAGAS', 3]};
const inicioMeu = Date.now() / 1000 - process.uptime();
const minhas = new Set();
process.on('exit', () => { for (const f of minhas) { try { rmSync(f, {force: true}); } catch {} } });

const pasta = (fila) => { const d = fila === 'gpu' ? base : path.join(base, fila); mkdirSync(d, {recursive: true}); return d; };
const nVagas = (fila, n) => {
	if (n) return Math.max(1, n);
	const [env, pad] = padrao[fila] ?? [`${fila.toUpperCase()}_VAGAS`, 3];
	return Math.max(1, Number(process.env[env]) || pad);
};
const ler = (f) => { try { const [p, i] = readFileSync(f, 'utf8').trim().split(/\s+/); return [Number(p) || null, i ? Number(i) : null]; } catch { return [null, null]; } };

const esquecida = (f) => {
	let idade;
	try { idade = (Date.now() - statSync(f).mtimeMs) / 1000; } catch { return false; }
	if (idade < 20) return false;
	if (idade > 7200) return true;
	const [pid, ini] = ler(f);
	if (!pid) return idade > 60;
	try { process.kill(pid, 0); } catch (e) { if (e.code === 'ESRCH') return true; }
	if (ini == null) return false;
	// Vivo: confere se é o mesmo processo (PID reutilizado no Windows) pelo horário de início, no vaga.py.
	const r = spawnSync('python', [path.join(raiz, 'scripts', 'vaga.py'), '--vivo', String(pid), String(ini)], {windowsHide: true});
	return r.status === 1;
};

const tentar = (fila, n) => {
	const d = pasta(fila);
	for (let k = 0; k < n; k++) {
		const f = path.join(d, `vaga${k}`);
		for (let i = 0; i < 2; i++) {
			try {
				const fd = openSync(f, 'wx');
				writeSync(fd, `${process.pid} ${inicioMeu.toFixed(3)}`);
				closeSync(fd);
				return f;
			} catch (e) {
				if (e.code === 'EEXIST' && esquecida(f)) { try { rmSync(f, {force: true}); } catch {} continue; }
				break;
			}
		}
	}
	return null;
};

export const pegarVaga = async (fila = 'whisper', {n, aviso} = {}) => {
	const total = nVagas(fila, n);
	const t0 = Date.now();
	let ultimo = t0, f = tentar(fila, total);
	while (!f) {
		await new Promise((ok) => setTimeout(ok, 1500));
		if (Date.now() - ultimo >= 30000) {
			ultimo = Date.now();
			const pids = [...Array(total).keys()].map((k) => ler(path.join(pasta(fila), `vaga${k}`))[0]).filter(Boolean);
			const msg = `esperando vaga do ${fila} (${total}/${total} ocupadas, PIDs ${pids.join(', ')}; ${Math.round((Date.now() - t0) / 1000)} s)`;
			(aviso ?? ((m) => console.error(m)))(msg);
		}
		f = tentar(fila, total);
	}
	minhas.add(f);
	let solta = false; // idempotente: soltar duas vezes não pode apagar a vaga que outro agente pegou depois
	return () => { if (solta) return; solta = true; minhas.delete(f); try { rmSync(f, {force: true}); } catch {} };
};

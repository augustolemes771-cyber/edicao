# Trilha do trailer: músicas das próprias filmagens na grade de 135 BPM, com transições de DJ.
# Uso: python src/projetos/festa-2112-1841/mix.py   -> out/trailer/mix.wav
import json, os, subprocess, sys
import numpy as np
from scipy import signal
from scipy.ndimage import minimum_filter1d

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
A48 = os.path.join(RAIZ, 'out/trailer/a48')
SAIDA = os.path.join(RAIZ, 'out/trailer/mix.wav')
SR, BPM, FPS, QUADROS = 48000, 135.0, 30, 1760
T = 60.0 / BPM                       # 0,4444 s por batida
N = round(QUADROS / FPS * SR)        # 2 731 200 amostras
rng = np.random.default_rng(2112)

def s(b):  # batida -> amostra
    return int(round(b * T * SR))

def db(x):
    return 10 ** (x / 20)

# ---------------------------------------------------------------- fontes
# Fase real do ataque do bumbo em relação às batidas de batidas.json (medida no domínio do tempo, bandas 150-1500 e
# 1500-10000 Hz, todas as batidas do clipe): a análise usa STFT de 2048 sem centrar e marca as batidas ~20-50 ms antes
# do ataque. Sem esta correção os bumbos caem 25-50 ms depois da grade.
FASE = {'IMG_1860': 0.049, 'IMG_1859': 0.037, 'IMG_1864': 0.034, 'IMG_1863': 0.023, 'IMG_1858': 0.034, 'IMG_1851': 0.046}

def carregar(clipe, fonte_ini, stretch, b0, ba, bb, ajuste=None):
    """Trecho do clipe que toca entre as batidas ba..bb do mix, com o mapeamento do bloco
    (fonte = fonte_ini + (t_mix - b0*T)*stretch). ffmpeg atempo = stretch."""
    n = s(bb) - s(ba)
    if ajuste is None:
        ajuste = FASE.get(clipe, 0.0)
    src0 = fonte_ini + ajuste + (s(ba) / SR - b0 * T) * stretch
    pad = 0
    if src0 < 0:
        pad = int(round(-src0 / stretch * SR)); src0 = 0.0
    dur = n / SR * stretch + 0.3
    cmd = ['ffmpeg', '-v', 'error', '-ss', f'{src0:.6f}', '-t', f'{dur:.6f}', '-i', os.path.join(A48, clipe + '.wav'),
           '-af', f'atempo={stretch:.6f}', '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-']
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    x = np.concatenate([np.zeros((pad, 2)), x])
    if len(x) < n:
        x = np.concatenate([x, np.zeros((n - len(x), 2))])
    return x[:n]

# ---------------------------------------------------------------- filtros
def biquad(kind, fc, q=0.7071):
    w = 2 * np.pi * min(fc, SR * 0.45) / SR
    c, sn = np.cos(w), np.sin(w)
    al = sn / (2 * q)
    if kind == 'lp':
        b = [(1 - c) / 2, 1 - c, (1 - c) / 2]
    else:
        b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]
    a = [1 + al, -2 * c, 1 - al]
    return np.array(b) / a[0], np.array(a) / a[0]

def fixo(x, kind, fc, ordem=4):
    sos = signal.butter(ordem, fc, btype='low' if kind == 'lp' else 'high', fs=SR, output='sos')
    return signal.sosfilt(sos, x, axis=0)

def variavel(x, kind, fc_ini, fc_fim, curva=1.0, bloco=128):
    """Filtro de 4ª ordem (2 biquads) com corte deslizando em escala log de fc_ini a fc_fim ao longo de x."""
    y = np.empty_like(x)
    zi = np.zeros((2, 2, x.shape[1]))
    if kind == 'lp':  # parte do estado estacionário: sem degrau quando o filtro entra no meio da música
        b, a = biquad(kind, fc_ini)
        zi[:] = signal.lfilter_zi(b, a)[None, :, None] * x[0][None, None, :]
    n = len(x)
    for i in range(0, n, bloco):
        f = (i + bloco / 2) / n
        fc = fc_ini * (fc_fim / fc_ini) ** (f ** curva)
        b, a = biquad(kind, fc)
        sos = np.array([np.r_[b, a], np.r_[b, a]])
        seg = x[i:i + bloco]
        for k in range(2):
            seg, zi[k] = signal.lfilter(sos[k, :3], sos[k, 3:], seg, axis=0, zi=zi[k])
        y[i:i + bloco] = seg
    return y

def eco(envio, atraso, fb, n_total):
    """Eco de realimentação (só molhado): y[n] = envio[n-D] + fb*y[n-D]."""
    D = int(round(atraso * SR))
    x = np.zeros((n_total, 2)); x[:len(envio)] = envio[:n_total]
    y = np.zeros_like(x)
    for i in range(D, n_total, D):
        j = min(i + D, n_total)
        y[i:j] = x[i - D:j - D] + fb * y[i - D:j - D]
    return y

def reverb(x, dur=2.6, mistura=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.exp(-6.9 * t / dur)
    ir = rng.standard_normal((n, 2)) * env[:, None]
    ir = fixo(ir, 'lp', 7000, 2)
    ir[:int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))[:, None]
    ir /= np.sqrt((ir ** 2).sum(0))
    y = np.stack([signal.fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in range(2)], 1)
    return y * mistura

def rampa(n, a, b, forma='lin'):
    t = np.linspace(0, 1, n, endpoint=False)
    if forma == 'pot_in':
        return np.sin(t * np.pi / 2) * (b - a) + a
    if forma == 'pot_out':
        return np.cos(t * np.pi / 2) * (a - b) + b
    if forma == 'exp':
        return a * (b / a) ** t
    return a + (b - a) * t

def varispeed(buf, p0, taxa):
    """Lê buf na posição p0 (amostras) com taxa variável (1 = normal, negativa = para trás)."""
    pos = p0 + np.concatenate([[0], np.cumsum(taxa[:-1])])
    pos = np.clip(pos, 0, len(buf) - 1)
    return np.stack([np.interp(pos, np.arange(len(buf)), buf[:, c]) for c in range(2)], 1)

# ---------------------------------------------------------------- sons sintetizados
def env_exp(n, tau):
    return np.exp(-np.arange(n) / SR / tau)

def estereo(m, largura=0.0):
    if largura <= 0:
        return np.stack([m, m], 1)
    d = int(largura * SR)
    return np.stack([m, np.r_[np.zeros(d), m[:-d]]], 1)

def sub_boom(f0=90, f1=45, dur=1.1, tau=0.45):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.06)
    ph = 2 * np.pi * np.cumsum(f) / SR
    m = np.sin(ph) * env_exp(n, tau)
    m[:96] *= np.linspace(0, 1, 96)
    m = np.tanh(m * 1.6) / np.tanh(1.6)
    return estereo(m)

def sub_drop(f0=80, f1=32, dur=1.6):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f0 * (f1 / f0) ** (t / dur)
    m = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.01) * (1 - t / dur) ** 1.5
    return estereo(m)

def prato(dur=1.6, tau=0.5):
    n = int(dur * SR)
    x = rng.standard_normal((n, 2))
    x = fixo(x, 'hp', 4500, 4)
    t = np.arange(n) / SR
    met = sum(np.sin(2 * np.pi * f * t + p) for f, p in [(5310, 0), (6870, 1), (8190, 2), (9630, 3)]) * 0.08
    x = x + met[:, None]
    return x * env_exp(n, tau)[:, None] * np.minimum(1, t / 0.002)[:, None] * 0.5

def clique(dur=0.03):
    n = int(dur * SR)
    x = fixo(rng.standard_normal((n, 2)), 'hp', 1500, 2)
    return x * env_exp(n, 0.006)[:, None]

def palma():
    n = int(0.35 * SR); m = np.zeros(n)
    for k, d in enumerate([0, 0.011, 0.022]):
        i = int(d * SR); r = n - i
        m[i:] += rng.standard_normal(r) * env_exp(r, 0.006 if k < 2 else 0.11)
    m = signal.sosfilt(signal.butter(2, [900, 2600], 'bandpass', fs=SR, output='sos'), m)
    return estereo(m / np.abs(m).max(), 0.0007)

def impacto(forca=1.0, com_palma=False):
    a = np.zeros((int(1.6 * SR), 2))
    for comp, g in [(sub_boom(), 0.9), (prato(), 0.35), (clique(), 0.4)]:
        a[:len(comp)] += comp * g
    if com_palma:
        p = palma(); a[:len(p)] += p * 0.45
        b = sub_drop(90, 30, 1.1); a[:len(b)] += b * 0.5
    return a * forca

def caixa():
    n = int(0.16 * SR); t = np.arange(n) / SR
    ru = signal.sosfilt(signal.butter(2, [250, 7000], 'bandpass', fs=SR, output='sos'), rng.standard_normal(n))
    m = ru * env_exp(n, 0.045) + np.sin(2 * np.pi * 185 * t) * env_exp(n, 0.03) * 0.7
    m[:24] *= np.linspace(0, 1, 24)
    return estereo(m / np.abs(m).max())

def rufo(b_ini, grades, b_fim):
    """grades: [(batida_inicial, passo_em_batidas)], vai até b_fim, crescendo."""
    x = np.zeros((s(b_fim) - s(b_ini) + int(0.2 * SR), 2))
    marcas = []
    for k, (b0, passo) in enumerate(grades):
        b1 = grades[k + 1][0] if k + 1 < len(grades) else b_fim
        b = b0
        while b < b1 - 1e-6:
            marcas.append(b); b += passo
    c = caixa()
    for b in marcas:
        g = 0.35 + 0.65 * (b - b_ini) / (b_fim - b_ini)
        i = s(b) - s(b_ini)
        x[i:i + len(c)] += c[:len(x) - i] * g
    return x

def riser(batidas, f0=300, f1=6000, tom=True):
    n = s(batidas); t = np.arange(n) / n
    ru = rng.standard_normal((n, 2))
    ru = variavel(ru, 'hp', f0, f1 * 0.5, curva=1.5)
    ru = variavel(ru, 'lp', f0 * 4, min(f1 * 3, 20000), curva=1.0)
    x = ru * 0.9
    if tom:
        f = 110 * (8) ** (t ** 1.6)
        ph = 2 * np.pi * np.cumsum(f) / SR
        saw = sum(np.sin(k * ph) / k for k in range(1, 7))
        x = x + estereo(saw * 0.25, 0.004)
    return x * (t ** 2.2)[:, None]

def prato_reverso(batidas):
    p = prato(dur=s(batidas) / SR + 0.05, tau=0.35)[:s(batidas)]
    return p[::-1]

def whoosh(batidas):
    n = s(batidas); t = np.arange(n) / n
    ru = rng.standard_normal((n, 2))
    ru = variavel(ru, 'lp', 400, 9000, curva=0.7)
    ru = variavel(ru, 'hp', 150, 1500, curva=1.0)
    return ru * (np.sin(np.pi * np.minimum(1, t * 1.15)) ** 2)[:, None] * 0.8

def brilho(dur=2.0):
    n = int(dur * SR); t = np.arange(n) / SR
    m = sum(np.sin(2 * np.pi * f * t) * env_exp(n, tau) for f, tau in [(2093, 0.9), (3136, 0.7), (4186, 0.6), (5274, 0.5), (6272, 0.4), (7459, 0.3)])
    m *= np.minimum(1, t / 0.003)
    return estereo(m / np.abs(m).max(), 0.009)

def scratch(buf, p0, batidas, golpes):
    """Baby scratch: posição vai e volta 'golpes' vezes em 'batidas'."""
    n = s(batidas); t = np.arange(n) / n
    amp = int(0.11 * SR)
    pos = p0 + amp * np.sin(np.pi * golpes * t) ** 2
    taxa = np.diff(np.r_[pos, pos[-1]])
    x = varispeed(buf, p0, taxa)
    x = signal.sosfilt(signal.butter(2, [250, 5000], 'bandpass', fs=SR, output='sos'), x, axis=0)
    g = np.minimum(1, np.abs(taxa) / 0.6)  # o som some quando o disco para
    f = np.ones(n); f[:96] = np.linspace(0, 1, 96); f[-96:] = np.linspace(1, 0, 96)
    return x * (g * f)[:, None]

# ---------------------------------------------------------------- loudness (BS.1770-4)
KB1, KA1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585]
KB2, KA2 = [1.0, -2.0, 1.0], [1, -1.99004745483398, 0.99007225036621]

def lufs(x):
    y = signal.lfilter(KB2, KA2, signal.lfilter(KB1, KA1, x, axis=0), axis=0)
    blk, hop = int(0.4 * SR), int(0.1 * SR)
    p = np.array([(y[i:i + blk] ** 2).mean(0).sum() for i in range(0, len(y) - blk + 1, hop)])
    if len(p) == 0:
        return -99.0
    l = -0.691 + 10 * np.log10(p + 1e-12)
    p = p[l > -70]
    if len(p) == 0:
        return -99.0
    rel = -0.691 + 10 * np.log10(p.mean()) - 10
    p = p[-0.691 + 10 * np.log10(p) > rel]
    return -0.691 + 10 * np.log10(p.mean())

def pico_verdadeiro(x):
    up = signal.resample_poly(x, 4, 1, axis=0)
    return 20 * np.log10(np.abs(up).max() + 1e-12)

def limitar(x, teto_db, olhar=0.003, soltar=0.08):
    teto = db(teto_db)
    L = int(olhar * SR); C = 32
    pk = np.abs(x).max(1)
    g = np.minimum(1.0, teto / np.maximum(pk, 1e-9))
    g = minimum_filter1d(g, 2 * L + 1)
    nb = len(g) // C + 1
    gp = np.pad(g, (0, nb * C - len(g)), constant_values=1.0).reshape(nb, C).min(1)
    gp = np.minimum(np.minimum(gp, np.r_[gp[1:], 1.0]), np.r_[1.0, gp[:-1]])
    a = np.exp(-C / (soltar * SR))
    out = np.empty_like(gp); cur = 1.0
    for i, v in enumerate(gp):  # ataque instantâneo (já antecipado), soltura exponencial
        cur = v if v < cur else v + (cur - v) * a
        out[i] = cur
    out = np.minimum(out, gp)
    ge = np.interp(np.arange(len(x)), np.arange(nb) * C + C / 2, out)
    ge = np.minimum(ge, 1.0)
    ge = np.convolve(ge, np.ones(L) / L, mode='same')  # suaviza; continua <= teto pela janela 2L do mínimo
    return x * ge[:, None]

# ---------------------------------------------------------------- montagem
def fase(clipe, perto, stretch=134.8 / 135):
    """Início de compasso mais próximo de 'perto' (s): fase do bumbo por dobra na grade e o tempo 1 pelo grave mais forte."""
    import wave
    with wave.open(os.path.join(A48, clipe + '.wav')) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2).mean(1) / 32768
    g = signal.sosfiltfilt(signal.butter(4, [40, 160], 'bandpass', fs=SR, output='sos'), x)
    env = np.sqrt(np.convolve(g ** 2, np.ones(480) / 480, 'same'))
    on = np.maximum(0, np.diff(np.log(env[::48] + 1e-4), prepend=0))  # 1 ms
    per = T * stretch * 1000
    a, b = int(max(0, perto - 3) * 1000), int(min(len(on) / 1000, perto + 9) * 1000)
    offs = np.arange(0, per, 2.0)
    sc = [on[np.clip((np.arange(a + o, b, per)).astype(int), 0, len(on) - 1)].sum() for o in offs]
    o = offs[int(np.argmax(sc))] + a
    bats = o + per * np.arange(int((perto * 1000 - o) / per) - 2, int((perto * 1000 - o) / per) + 3)
    bats = bats[bats >= 0]
    forca = [np.mean([env[min(len(env) - 1, int((t + k * 4 * per) * 48 + d))] for k in range(4) for d in (960, 2880)]) for t in bats]
    return float(bats[int(np.argmax(forca))]) / 1000

def montar():
    st = 134.8 / 135
    ST = 135 / 132.98          # as três músicas do DJ estão a 132,98 BPM
    fontes = {'festa': ('IMG_1959', 28.6), 'virada': ('IMG_1940', 6.0), 'galera': ('IMG_1955', 18.0), 'respiro': ('IMG_1959', 7.4), 'festa0': ('IMG_1959', 7.4)}
    ini = {k: fase(c, t) for k, (c, t) in fontes.items()}
    musica = np.zeros((N + 2 * SR, 2)); sfx = np.zeros((N + 3 * SR, 2))

    def bloco(k, ba, bb, alvo=-16.0, b0=None):   # som das filmagens
        x = carregar(fontes[k][0], ini[k], st, ba if b0 is None else b0, ba, bb, 0.0)
        return x * db(float(np.clip(alvo - lufs(x), -10, 12)))

    def faixa(k, ataque, b0, ba, bb, alvo):      # música do DJ: o ataque (s no arquivo) cai na batida b0
        x = carregar('MUS_' + k, ataque, ST, b0, ba, bb, 0.0)
        return x * db(float(np.clip(alvo - lufs(x), -12, 14)))

    def put(buf, b, x):
        i = s(b); j = min(i + len(x), len(buf)); buf[i:j] += x[:j - i]

    def fade(x, a=240, f=240):
        x = x.copy(); x[:a] *= np.linspace(0, 1, a)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]; return x

    # abertura: o refrão de PUXA O LANÇA já no primeiro segundo (a base entra na batida 8), alternando o volume
    x = faixa('B', 46.94, 8, 0, 33, -15)
    pontos = [(0, 2), (4, 4), (7, -1), (8, 0), (12, -3), (16, 0), (20, -3), (24, -1), (28, 0), (33, 0)]
    env = np.interp(np.arange(len(x)) / SR / T, [p[0] for p in pontos], [p[1] for p in pontos])
    x = variavel(x, 'lp', 3500, 18000, curva=1.0) * db(env)[:, None]
    # a PUXA O LANÇA tem um trecho quase mudo antes de a base entrar (1,8 a 3,4 s): levanta só o que cai, para a música
    # nunca sumir no começo (ganho suave, medido em janelas de 50 ms, até a batida 8)
    passo = SR // 20
    nivel = np.array([20 * np.log10(np.sqrt((x[i:i + passo] ** 2).mean()) + 1e-9) for i in range(0, len(x), passo)])
    alvo = np.median(nivel[:int(1.6 * 20)])
    ganho = np.clip(alvo - nivel, 0, 14)
    ganho[int(8 * T * 20):] = 0
    ganho = np.convolve(np.pad(ganho, 2, mode='edge'), np.ones(5) / 5, 'valid')
    x = x * db(np.interp(np.arange(len(x)) / passo, np.arange(len(ganho)) + 0.5, ganho))[:, None]
    put(musica, 0, fade(x, SR // 8, SR // 5))
    # o som original da festa entra bem baixinho por baixo da música, vai crescendo e sobe de vez na virada (batida 32)
    x = bloco('festa0', 0, 32, -17)
    sobe = np.interp(np.arange(len(x)) / SR / T, [0, 8, 16, 24, 30, 32], [-22, -15, -10, -6, -2, 0])
    put(musica, 0, fade(x * db(sobe)[:, None], SR // 2, 960))
    for b, g in [(0, .5), (8, .7), (16, .45), (20, .5)]:
        put(sfx, b, impacto(g))
    put(sfx, 24, riser(7) * .25)
    put(sfx, 26, rufo(26, [(26, .5), (29, .25), (30, .125)], 31) * .55)
    put(sfx, 31, fixo(prato_reverso(.75), 'lp', 9000, 2) * .3)

    def troca(ant, b):                           # virada de DJ entre as músicas
        put(musica, b, fixo(eco(ant, T / 2, .45, s(5)), 'hp', 300, 2) * .4)
        put(sfx, b - 1, whoosh(1.0) * .5); put(sfx, b, impacto(.8))

    # As músicas do DJ são só trechos curtos: PUXA O LANÇA na introdução (acima), um pedaço de DE NOVIN no meio e
    # BAGUNCEIRA na despedida. O resto é o som das próprias filmagens.
    # virada 1: som da filmagem, alto
    put(musica, 32, fade(bloco('virada', 32, 64, -13.5), 96, 2400))
    put(sfx, 32, impacto(1.1, com_palma=True)); put(sfx, 32, sub_drop() * .5)
    put(sfx, 40, impacto(.5))
    # meio: trecho curto de DE NOVIN SÓ TEM NOME (7 s)
    troca(bloco('virada', 63, 64, -14), 64)
    put(musica, 64, fade(faixa('C', 54.14, 64, 64, 80, -12.5), 96, 1200))
    put(musica, 64, fade(bloco('galera', 64, 80, -28), 960, 1200))
    troca(faixa('C', 54.14, 64, 79, 80, -14), 80)
    x = bloco('galera', 80, 96, -14)
    x = x * db(np.interp(np.arange(len(x)) / SR / T, [0, 8, 10, 16], [0, 0, 4, 5]))[:, None]      # a galera não murcha no fim
    put(musica, 80, fade(x, 96, 2400))
    put(sfx, 95, whoosh(1.0) * .5)
    # respiro: a festa abafada, antes da última virada
    x = variavel(bloco('respiro', 96, 104, -18), 'lp', 3000, 700, curva=.8)
    x *= np.interp(np.arange(len(x)) / SR / T, [0, 3, 4, 5.5, 8], [1, 1, .45, .6, .8])[:, None]
    x[s(7.5):] = 0
    put(musica, 96, fade(x))
    put(sfx, 100, riser(3.5, 300, 7000) * .18)
    put(sfx, 102, rufo(102, [(102, .25), (103, .125)], 103.5) * .2)
    # virada final: som da filmagem
    put(musica, 104, fade(bloco('festa', 104, 112, -13.5), 96, 1200))
    put(sfx, 104, impacto(1.15, com_palma=True)); put(sfx, 104, sub_drop() * .55)
    # despedida: BAGUNCEIRA
    troca(bloco('festa', 111, 112, -14), 112)
    put(musica, 112, fade(faixa('A', 43.32, 112, 112, 132, -12.5), 96, 4800))
    put(musica, 112, fade(bloco('galera', 112, 132, -29), 960, 4800))
    put(sfx, 120, impacto(.8)); put(sfx, 128, impacto(.9))
    put(sfx, 128, brilho() * .25)

    mix = musica[:N] + sfx[:N] * 0.5                  # efeitos pela metade (-6 dB): estavam estourando
    g = np.ones(N)
    for a, c in [(103.6, 104)]:
        i, j = s(a), s(c); g[i:j] = 0; g[i - 96:i] = np.linspace(1, 0, 96); g[j:j + 24] = np.linspace(0, 1, 24)
    i = s(130); g[i:] *= np.cos(np.linspace(0, np.pi / 2, N - i)) ** 2
    g[:96] *= np.linspace(0, 1, 96)
    return mix * g[:, None], g

def masterizar(x):
    x = fixo(x, 'hp', 25, 2)
    G = -14 - lufs(x)
    for _ in range(8):
        y = limitar(x * db(G), -1.6)
        tp = pico_verdadeiro(y)
        if tp > -1.0:
            y = limitar(y, -1.6 - (tp + 1.0) - 0.1); tp = pico_verdadeiro(y)
        l = lufs(y)
        if abs(l + 14) < 0.05 and tp <= -1.0:
            break
        G += -14 - l
    for _ in range(4):
        if tp <= -1.0:
            break
        y = limitar(y, -1.6 - (tp + 1.0) - 0.15); tp = pico_verdadeiro(y)
    if tp > -1.0:  # o limitador pode estacionar acima do teto: o ganho final garante o pico e sempre termina
        y = y * db(-1.01 - tp); tp = pico_verdadeiro(y)
    l = lufs(y)
    return y, l, tp

def gravar(x, caminho):
    import wave
    pcm = (np.clip(x, -1, 1) * 32767).round().astype('<i2')
    tmp = caminho + '.tmp'
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    os.replace(tmp, caminho)

def ler(caminho):
    import wave
    with wave.open(caminho, 'rb') as w:
        return np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').reshape(-1, 2) / 32768.0


if __name__ == '__main__':
    mix, g = montar()
    y, l, tp = masterizar(mix)
    gravar(y * g[:, None], SAIDA)
    print('lufs', round(l, 2), 'pico', round(tp, 2), 'amostras', len(y))

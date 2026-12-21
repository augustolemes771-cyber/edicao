# Remix do aftermovie (plano.json "mix"): transições de DJ na grade de 135 BPM, 1707 quadros a 30 fps.
# Uso: python src/projetos/festa-2112-0122/mix.py [--medir]
# Saída: out/gusta/mix.wav (48 kHz estéreo, -14 LUFS, pico verdadeiro <= -1 dBTP).
import json, os, subprocess, sys
import numpy as np
from scipy import signal
from scipy.ndimage import minimum_filter1d

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
A48 = os.path.join(RAIZ, 'out/gusta/a48')
SAIDA = os.path.join(RAIZ, 'out/gusta/mix.wav')
SR, BPM, FPS, QUADROS = 48000, 135.0, 30, 1707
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
    for comp, g in [(sub_boom(), 0.9), (prato(), 0.55), (clique(), 0.4)]:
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
def montar():
    plano = json.load(open(os.path.join(os.path.dirname(__file__), 'plano.json'), encoding='utf-8'))
    mx = plano['mix']
    pos, b = [], 0
    for m in mx:
        pos.append(b); b += m['batidas']
    assert b == 128, b
    musica = np.zeros((N + SR, 2))
    sfx = np.zeros((N + 3 * SR, 2))
    envio_rev = np.zeros((N + SR, 2))
    # ajuste fino de fase (s) por bloco, pela dobra na grade medida no mix (1860 do drop 2 e 1851 chegavam 12-13 ms cedo)
    AJ = {4: 0.038, 6: 0.035, 7: 0.035, 8: 0.035}

    def blk(i, ba, bb):
        m = mx[i]
        return carregar(m['clipe'], m['fonte_ini'], m['stretch'], pos[i], ba, bb, AJ.get(i))

    def norm(i, ba, bb, alvo=-17.0, maxg=12.0):
        x = blk(i, ba, bb)
        l = lufs(x)
        return float(np.clip(alvo - l, -6, maxg)), l

    def put(buf, b, x):
        i = s(b); j = min(i + len(x), len(buf))
        buf[i:j] += x[:j - i]

    def fade(x, ini=96, fim=96):
        x = x.copy()
        if ini: x[:ini] *= np.linspace(0, 1, ini)[:, None]
        if fim: x[-fim:] *= np.linspace(1, 0, fim)[:, None]
        return x

    ganhos = {}
    for i, (ba, bb) in enumerate([(0, 4), (4, 16), (16, 32), (32, 48), (52, 80), (88, 104), (104, 120), (120, 124)]):
        ganhos[i], _ = norm(i, ba, bb)
    ganhos[8] = ganhos[7]
    G = {k: db(v) for k, v in ganhos.items()}

    # --- 0) batidas 0-4: IMG_1860 seco no drop; saída tape-stop + rewind 3,5-4
    x = blk(0, 0, 4) * G[0]
    corpo = x[:s(3.5)]
    buf = x  # material para o varispeed
    n1, n2 = s(3.78) - s(3.5), s(4) - s(3.78)
    tt = np.linspace(0, 1, n1, endpoint=False)
    ts = varispeed(buf, s(3.5), (1 - tt) ** 2)
    p_fim = s(3.5) + np.sum((1 - tt) ** 2)
    tr = np.linspace(0, 1, n2, endpoint=False)
    rw = varispeed(buf, p_fim, -4.5 * np.sin(np.pi * tr) ** 0.7)
    rw = fixo(rw, 'hp', 180, 2)
    saida = np.concatenate([ts, rw])
    saida[-192:] *= np.linspace(1, 0, 192)[:, None]
    put(musica, 0, np.concatenate([fade(corpo, 0, 0), saida]))
    put(sfx, 0, impacto(1.0))

    # --- 1) batidas 4-16: build IMG_1859 com passa-altas 700->40, riser 8-16, rufo 12-16, pré-rolo 1864 14-16, vácuo 15,75
    x = blk(1, 4, 16) * G[1]
    x = variavel(x, 'hp', 700, 40, curva=0.8)
    put(musica, 4, fade(x, 96, 0))
    m2 = mx[2]
    pre = carregar(m2['clipe'], m2['fonte_ini'], m2['stretch'], pos[2], 14, 16) * G[2]
    pre = fixo(pre, 'hp', 150) * rampa(len(pre), 0, 0.85, 'pot_in')[:, None]
    put(musica, 14, pre)
    put(sfx, 8, riser(8) * 0.5)
    put(sfx, 12, rufo(12, [(12, 0.5), (13, 0.25), (14, 0.125)], 15.75) * 0.55)
    put(sfx, 14.75, prato_reverso(1.0) * 0.8)

    # --- 2) batidas 16-32: DROP 1 IMG_1864; saída 28-32 passa-altas até 500 + eco 1/2 batida fb 45%
    x = blk(2, 16, 32) * G[2]
    duck = np.ones(len(x)); nd = int(6 / FPS * SR)
    duck[:nd] = db(-3); duck[nd:nd + 480] = np.linspace(db(-3), 1, 480)
    x = x * duck[:, None]
    k = s(28) - s(16)
    sai = variavel(x[k:], 'hp', 30, 500, curva=1.3)
    x = np.concatenate([x[:k], sai])
    put(musica, 16, fade(x, 0, 96))
    env = sai * rampa(len(sai), 0.15, 0.8)[:, None]
    e = eco(env, T / 2, 0.45, len(sai) + s(4))
    put(musica, 28, fixo(e, 'hp', 200, 2) * 0.55)
    put(sfx, 16, impacto(1.0))
    put(sfx, 16, sub_drop() * 0.6)

    # --- 3) batidas 32-48: IMG_1863; crossfade 28-32 (pré-rolo sem graves); break 36-40 passa-baixas + riser; mudo 39,75; drop 40
    pre = blk(3, 28, 32)
    pre = fixo(pre, 'hp', 150) * rampa(len(pre), 0, 0.9, 'pot_in')[:, None] * G[3]
    put(musica, 28, pre)
    x = blk(3, 32, 48) * G[3]
    a, bq = s(36) - s(32), s(40) - s(32)
    x[a:bq] = variavel(x[a:bq], 'lp', 9000, 1800, curva=0.7)
    put(musica, 32, fade(x[:a], 0, 0)); put(musica, 36, fade(x[a:bq], 0, 0)); put(musica, 40, fade(x[bq:], 0, 0))
    put(sfx, 36, riser(4, 400, 7000) * 0.45)
    put(sfx, 40, impacto(1.0))
    # eco do 1863 começa na 47 e fica por cima da entrada do 1860
    env = x[s(47) - s(32):]
    env = env * rampa(len(env), 0, 1)[:, None]
    e = eco(env, T / 2, 0.5, s(5))
    e = variavel(e, 'hp', 150, 2500, curva=1.0)
    put(musica, 47, e * 0.7)

    # --- 4) batidas 48-80: IMG_1860 (59,6 quase silêncio), riser 48-52, scratch 51, mudo 51,75, DROP 2 na 52
    x = blk(4, 48, 80) * G[4]
    k1, k2 = s(76) - s(48), s(80) - s(48)
    x[k1:k2] = variavel(x[k1:k2], 'lp', 20000, 400, curva=0.6)
    put(musica, 48, fade(x, 96, 96))
    put(sfx, 48, riser(4, 250, 8000) * 0.55)
    m3 = mx[3]
    disco = carregar(m3['clipe'], m3['fonte_ini'], m3['stretch'], pos[3], 46, 48) * G[3]
    put(sfx, 51, scratch(disco, s(1.0), 0.5, 4) * 1.1)
    put(sfx, 52, impacto(1.35, com_palma=True))

    # --- 5) batidas 80-104: IMG_1858; crossfade 76-80 (pré-rolo sem graves) + whoosh 79-80; break 80-88; riser+rufo 84-88; mudo 87,75; DROP 3
    pre = blk(5, 76, 80)
    pre = fixo(pre, 'hp', 150) * rampa(len(pre), 0, 0.9, 'pot_in')[:, None] * G[5]
    put(musica, 76, pre)
    put(sfx, 79, whoosh(1.0) * 0.5)
    x = blk(5, 80, 104) * G[5]
    put(musica, 80, x)
    put(sfx, 84, riser(4, 300, 7000) * 0.5)
    put(sfx, 84, rufo(84, [(84, 0.5), (86, 0.25), (87, 0.125)], 87.75) * 0.5)
    put(sfx, 88, impacto(1.0))
    # saída 100-104: eco 1/2 batida + scratch curto na 103,5
    env = x[s(102) - s(80):]
    env = env * rampa(len(env), 0, 0.8)[:, None]
    e = eco(env, T / 2, 0.45, len(env) + s(4))
    put(musica, 102, fixo(e, 'hp', 250, 2) * 0.6)
    put(sfx, 103.5, scratch(x, s(102.5) - s(80), 0.25, 2) * 0.9)

    # --- 6) batidas 104-120: IMG_1851; crossfade 100-104; impacto leve na 104
    pre = blk(6, 100, 104)
    pre = fixo(pre, 'hp', 150) * rampa(len(pre), 0, 0.9, 'pot_in')[:, None] * G[6]
    put(musica, 100, pre)
    h = 240 / (T * SR)                  # 5 ms em batidas: emenda 6->7 (continuação sem corte) em 10 ms
    x6 = blk(6, 104, 120 + h) * G[6]
    x6[-480:] *= np.linspace(1, 0, 480)[:, None]
    put(musica, 104, x6)
    put(sfx, 104, impacto(0.55))

    # --- 7) batidas 120-124: continuação direta; sub-boom; envio para delay + reverb
    x = blk(7, 120 - h, 124) * G[7]
    x[:480] *= np.linspace(0, 1, 480)[:, None]
    put(musica, 120 - h, fade(x, 0, 240))
    put(sfx, 120, sub_boom(85, 40, 1.4, 0.6) * 0.9)
    env7 = x * rampa(len(x), 0.1, 0.6)[:, None]

    # --- 8) batidas 124-128: mesmo compasso a -9 dB como material do eco; passa-baixas 8k->400; reverb; brilho; fade
    x8 = blk(8, 124, 128) * G[8] * db(-9)
    x8 = variavel(x8, 'lp', 8000, 400, curva=0.8)
    put(musica, 124, fade(x8, 240, 0))
    env = np.concatenate([env7, x8 * 1.4])
    e = eco(env, T / 2, 0.55, len(env) + s(2))
    e[s(4):] = variavel(e[s(4):], 'lp', 8000, 400, curva=0.8)
    put(musica, 120, e * 0.5)
    put(envio_rev, 120, env * 0.6 + e[:len(env)] * 0.4)
    put(sfx, 124, brilho() * 0.35)
    rv = reverb(envio_rev[s(119):s(128) + SR], 3.2)
    put(musica, 119, rv * 0.5)

    mix = musica[:N] + sfx[:N]
    # silêncios planejados (vácuo antes dos drops): 1/4 de batida, bordas de 2 ms
    silencios = [(15.75, 16), (39.75, 40), (51.75, 52), (87.75, 88)]
    g = np.ones(N); r = 96
    for a, bq in silencios:
        i, j = s(a), s(bq)
        g[i:j] = 0; g[i - r:i] = np.linspace(1, 0, r); g[j:j + 24] = np.linspace(0, 1, 24)
    # fim: some até o último quadro
    i = s(126); g[i:] *= np.cos(np.linspace(0, np.pi / 2, N - i)) ** 2
    g[:96] *= np.linspace(0, 1, 96)
    mix *= g[:, None]
    return mix, silencios, ganhos, g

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
    while tp > -1.0:
        y = limitar(y, -1.6 - (tp + 1.0) - 0.15); tp = pico_verdadeiro(y)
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

# ---------------------------------------------------------------- medição
def medir(x, silencios):
    r = {'amostras': len(x), 'duracao_s': len(x) / SR, 'esperado_s': QUADROS / FPS, 'lufs': round(lufs(x), 2),
         'pico_verdadeiro_dbtp': round(pico_verdadeiro(x), 2)}
    m = x.mean(1)
    grave = signal.sosfilt(signal.butter(4, 120, 'low', fs=SR, output='sos'), m)
    def gdb(b0, b1):
        return 10 * np.log10((grave[s(b0):s(b1)] ** 2).mean() + 1e-12)
    r['drops_grave_db'] = {str(d): {'antes': round(gdb(d - 1, d - 0.25) if d else -99, 1), 'depois': round(gdb(d, d + 1), 1),
                                    'por_batida': [round(gdb(d + k, d + k + 1), 1) for k in range(4)]} for d in [0, 16, 40, 52, 88]}
    # bumbos: ataque (envelope 5 ms, filtro de fase zero) nas bandas 150-1500 e 1500-10000 Hz; fase de cada bloco por
    # dobra na grade (só batidas sem impacto sintetizado nem silêncio) e desvio batida a batida onde o ataque é nítido
    def ataque(lo, hi):
        bb = signal.sosfiltfilt(signal.butter(4, [lo, hi], 'bandpass', fs=SR, output='sos'), m)
        env = np.sqrt(np.convolve(bb ** 2, np.ones(240) / 240, 'same'))
        d = np.r_[0, np.maximum(0, np.diff(np.log(env + 1e-4)))]
        return d[:len(d) // 48 * 48].reshape(-1, 48).sum(1)  # 1 ms
    on = ataque(150, 1500) + ataque(1500, 10000)
    impactos = {0, 16, 40, 52, 88, 104, 120, 124}
    blocos = [(0, 4), (4, 16), (16, 32), (32, 48), (48, 80), (80, 104), (104, 120), (120, 128)]
    offs = np.arange(-60, 61)
    fase, desv = {}, {}
    def ms(b):
        return int(round(s(b) / SR * 1000))
    for a, c in blocos:
        bs = [b for b in range(a, c) if b not in impactos and not any(x0 - 0.3 <= b < x1 for x0, x1 in silencios)]
        sc = np.array([sum(on[ms(b) + o - 1:ms(b) + o + 2].sum() for b in bs) for o in offs])
        fase[f'{a}-{c}'] = {'ms': int(offs[sc.argmax()]), 'contraste': round(float(sc.max() / np.median(sc)), 2)}
        for b in bs:
            seg = on[ms(b) - 60:ms(b) + 61]
            k = int(np.argmax(seg))
            if seg[k] > 3 * np.median(on[ms(b) - 220:ms(b) + 220]):
                desv[b] = k - 60
    v = np.array(list(desv.values()))
    r['bumbos'] = {'fase_por_bloco_ms': fase, 'batidas_com_ataque_nitido': len(v), 'mediana_ms': float(np.median(v)),
                   'p90_abs_ms': float(np.percentile(np.abs(v), 90)), 'fora_30ms': {b: d for b, d in desv.items() if abs(d) > 30}}
    # cliques: picos de alta frequência isolados (1 ms) muito acima do entorno (50 ms)
    hf = signal.sosfilt(signal.butter(4, 9000, 'high', fs=SR, output='sos'), m)
    w1 = 48
    pk = np.abs(hf[:len(hf) // w1 * w1]).reshape(-1, w1).max(1)
    loc = np.convolve(pk, np.ones(50) / 50, 'same') + 1e-6
    cand = np.where((pk / loc > 8) & (pk > 0.02))[0]
    r['cliques_suspeitos_s'] = [round(i * w1 / SR, 3) for i in cand][:30]
    # buracos: 20 ms abaixo de -50 dBFS fora dos silêncios e do fim
    w2 = int(0.02 * SR)
    rms = np.sqrt((m[:len(m) // w2 * w2].reshape(-1, w2) ** 2).mean(1))
    bur = []
    for i in np.where(20 * np.log10(rms + 1e-9) < -50)[0]:
        t = i * w2 / SR
        if any(s(a) / SR - 0.03 <= t <= s(c) / SR + 0.01 for a, c in silencios) or t > s(127) / SR:
            continue
        bur.append(round(t, 3))
    r['buracos_s'] = bur
    return r

if __name__ == '__main__':
    if '--medir' in sys.argv:
        x = ler(SAIDA)
        print(json.dumps(medir(x, [(15.75, 16), (39.75, 40), (51.75, 52), (87.75, 88)]), indent=1, ensure_ascii=False))
        sys.exit()
    mix, sil, ganhos, g = montar()
    y, l, tp = masterizar(mix)
    y *= g[:, None]  # o passa-altas e o limitador não podem vazar para dentro dos silêncios
    gravar(y, SAIDA)
    print('ganhos por bloco (dB):', {k: round(v, 1) for k, v in ganhos.items()})
    print(json.dumps(medir(ler(SAIDA), sil), indent=1, ensure_ascii=False))

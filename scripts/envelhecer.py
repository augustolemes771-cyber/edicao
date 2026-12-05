# Envelhece a foto da criadora localmente (Stable Diffusion img2img, RTX 5070). Gera variações para escolher.
# Uso: HF_HOME=~/.cache/edicao/hf ~/.cache/edicao/venv-ia/Scripts/python scripts/envelhecer.py <entrada.jpg> <pasta_saida> [forca1,forca2,...] [seed1,seed2,...]
import os, sys, torch
from PIL import Image
from diffusers import StableDiffusionImg2ImgPipeline, AutoencoderKL, DPMSolverMultistepScheduler

ent, saida = sys.argv[1], sys.argv[2]
forcas = [float(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '0.38,0.46,0.54').split(',')]
seeds = [int(x) for x in (sys.argv[4] if len(sys.argv) > 4 else '11,23').split(',')]
os.makedirs(saida, exist_ok=True)

vae = AutoencoderKL.from_pretrained('stabilityai/sd-vae-ft-mse', torch_dtype=torch.float16)
pipe = StableDiffusionImg2ImgPipeline.from_pretrained('SG161222/Realistic_Vision_V5.1_noVAE', vae=vae,
                                                      torch_dtype=torch.float16, safety_checker=None)
pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config, use_karras_sigmas=True,
                                                         algorithm_type='dpmsolver++', final_sigmas_type='sigma_min')
# 02/12 (R5): vaga da placa + 5,5 GB de VRAM antes de carregar na GPU (espera Whisper/NVENC liberarem); solta no fim, mesmo com erro.
# Chamado via gpu-vez (GPU_VEZ_DENTRO=1) não pega outra vaga.
import atexit, contextlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vram import vaga_gpu
_vaga = contextlib.ExitStack(); _vaga.enter_context(vaga_gpu(gb=float(os.environ.get('ENVELHECER_GB', 5.5)))); atexit.register(_vaga.close)
pipe = pipe.to('cuda')

img = Image.open(ent).convert('RGB').resize((768, 1024), Image.LANCZOS)
# IDADE=45 SUAVE=1: envelhecimento leve (linhas finas, pele cansada), sem cabelo branco (01/12: "ficou muito velha").
IDADE = os.environ.get('IDADE', '60')
if os.environ.get('CANSADA'):
    # CANSADA=1 (02/12, Vanessa 26/11 AD 06: "em vez de envelhecer, apenas aparencia de cansada"): mesma idade, sem rugas;
    # olheiras, olhos inchados/avermelhados, pele opaca e palida, cabelo levemente desarrumado.
    rugas = ('exhausted, sleep-deprived, dark circles under eyes, puffy eyes, slightly red tired eyes, pale dull lifeless skin, '
             'greasy uneven skin, slightly messy hair, no makeup, ')
elif os.environ.get('SUAVE'):
    rugas = ('fine lines on forehead, light crow\'s feet, soft nasolabial folds, slightly tired skin, mild under-eye bags, '
             'dull skin texture, ')
else:
    rugas = ('aged skin, deep wrinkles on forehead, crow\'s feet, nasolabial folds, sagging skin, under-eye bags, dull dry skin, '
             'age spots, some gray strands in dark hair, ')
idade_txt = 'the same woman, same age, ' if os.environ.get('CANSADA') else f'the same woman aged {IDADE} years old, '
prompt = ('RAW photo, selfie of ' + idade_txt + rugas +
          'tired look, same pose, same black t-shirt, white wall, natural light, realistic skin texture, 8k uhd, dslr')
negativo = ('young, smooth skin, makeup, beauty filter, cartoon, painting, cgi, 3d, deformed, distorted face, '
            'extra eyes, bad anatomy, blurry, lowres, watermark, text')
if os.environ.get('CANSADA'):
    negativo += ', wrinkles, old, aged, elderly, gray hair, white hair, sagging skin, glowing skin, fresh, rested, happy'
elif os.environ.get('SUAVE'):
    negativo += ', gray hair, white hair, elderly, old woman, deep wrinkles, sagging skin'
for f in forcas:
    for s in seeds:
        g = torch.Generator('cuda').manual_seed(s)
        r = pipe(prompt=prompt, negative_prompt=negativo, image=img, strength=f, guidance_scale=6.5,
                 num_inference_steps=40, generator=g).images[0]
        nome = os.path.join(saida, f"{'cansada' if os.environ.get('CANSADA') else 'velha'}-f{int(f * 100)}-s{s}.jpg")
        r.save(nome, quality=95)
        print('ok', nome, flush=True)

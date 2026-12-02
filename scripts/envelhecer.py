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
pipe = pipe.to('cuda')

img = Image.open(ent).convert('RGB').resize((768, 1024), Image.LANCZOS)
# IDADE=45 SUAVE=1: envelhecimento leve (linhas finas, pele cansada), sem cabelo branco (01/12: "ficou muito velha").
IDADE = os.environ.get('IDADE', '60')
if os.environ.get('SUAVE'):
    rugas = ('fine lines on forehead, light crow\'s feet, soft nasolabial folds, slightly tired skin, mild under-eye bags, '
             'dull skin texture, ')
else:
    rugas = ('aged skin, deep wrinkles on forehead, crow\'s feet, nasolabial folds, sagging skin, under-eye bags, dull dry skin, '
             'age spots, some gray strands in dark hair, ')
prompt = (f'RAW photo, selfie of the same woman aged {IDADE} years old, ' + rugas +
          'tired look, same pose, same black t-shirt, white wall, natural light, realistic skin texture, 8k uhd, dslr')
negativo = ('young, smooth skin, makeup, beauty filter, cartoon, painting, cgi, 3d, deformed, distorted face, '
            'extra eyes, bad anatomy, blurry, lowres, watermark, text')
if os.environ.get('SUAVE'):
    negativo += ', gray hair, white hair, elderly, old woman, deep wrinkles, sagging skin'
for f in forcas:
    for s in seeds:
        g = torch.Generator('cuda').manual_seed(s)
        r = pipe(prompt=prompt, negative_prompt=negativo, image=img, strength=f, guidance_scale=6.5,
                 num_inference_steps=40, generator=g).images[0]
        nome = os.path.join(saida, f'velha-f{int(f * 100)}-s{s}.jpg')
        r.save(nome, quality=95)
        print('ok', nome, flush=True)

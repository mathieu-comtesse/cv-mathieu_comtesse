"""BUILD.md : conversion déterministe des images du film.

Les dioramas des projets (assets/dioramas-v2/*.png, rendus propres au dépôt) sont convertis en WebP
pour les fenêtres narratives. Idempotent : une image déjà à jour n'est pas réécrite.
Usage : python -I tools/build-md/prepare_images.py
"""
from pathlib import Path
import hashlib, io, sys
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'assets' / 'dioramas-v2'
OUT = ROOT / 'bmd' / 'img' / 'dioramas'
IDS = ['cerfa', 'finance', 'gares', 'moteur44', 'pa', 'powerbi', 'studio', 'suivi', 'vmvre', 'vre']

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    wrote = 0
    for i in IDS:
        im = Image.open(SRC / f'{i}.png').convert('RGBA')
        # fond crème des fenêtres : les dioramas ont un fond transparent
        bg = Image.new('RGBA', im.size, (236, 230, 218, 255))
        bg.alpha_composite(im)
        buf = io.BytesIO()
        bg.convert('RGB').save(buf, 'WEBP', quality=82, method=6)
        data = buf.getvalue()
        dst = OUT / f'{i}.webp'
        if dst.exists() and dst.read_bytes() == data:
            continue
        dst.write_bytes(data)
        wrote += 1
        print(f'{dst.relative_to(ROOT)}  {len(data)//1024} Ko  {hashlib.sha256(data).hexdigest()[:12]}')
    print(f'{wrote} image(s) écrite(s), {len(IDS)} au total')

if __name__ == '__main__':
    sys.exit(main())

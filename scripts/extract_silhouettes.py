"""Generate red silhouettes from licensed reference photographs using local Rembg.
Install with: python -m pip install 'rembg[cpu]' pillow
The model may download on its first run. No API key is needed.
The selection file records which results passed visual review. All other nodes
use original schematic drawings, so no misleading cutout is shown.
"""
from pathlib import Path
import sys, json
from PIL import Image
from rembg import new_session,remove
R=Path(__file__).resolve().parents[1]
OUT=R/'assets/extracted';OUT.mkdir(exist_ok=True)
session=new_session('u2netp',providers=['CPUExecutionProvider'])
for path in sorted((R/'assets/photos').glob('*.jpg')):
    try:
        image=Image.open(path).convert('RGB')
        image.thumbnail((500,500))
        result=remove(image,session=session).convert('RGBA')
        a=result.getchannel('A').point(lambda v:255 if v>=150 else 0)
        bbox=a.getbbox()
        if not bbox:continue
        a=a.crop(bbox)
        if min(a.size)<15:continue
        silhouette=Image.new('RGBA',a.size,(255,0,0,255));silhouette.putalpha(a)
        silhouette.thumbnail((320,320))
        silhouette.save(OUT/(path.stem+'.png'))
        print(path.stem,flush=True)
    except Exception as exc:print('FAILED',path.name,exc,flush=True)

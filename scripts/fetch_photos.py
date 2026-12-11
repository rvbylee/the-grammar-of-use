"""Re-download missing approved reference photographs through the Commons API.

The bundled, verified photo-credits.json is the authoritative manifest. This
script never replaces that manifest with unreviewed search results.
Network is required only if you choose to run it; the website runs offline.
"""
import urllib.request, urllib.parse, json, io, time
from pathlib import Path
from PIL import Image
R=Path(__file__).resolve().parents[1]
credits=json.loads((R/'assets/photo-credits.json').read_text())
HEAD={'User-Agent':'GrammarOfUseAtlas/1.0 (educational design research)'}
def read(url):
    with urllib.request.urlopen(urllib.request.Request(url,headers=HEAD),timeout=30) as r:return r.read()
for key,entry in credits.items():
    dest=R/entry['path']
    if dest.exists():continue
    try:
        url='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',format='json',titles='File:'+entry['title'],prop='imageinfo',iiprop='url',iiurlwidth=500))
        q=json.loads(read(url))['query']['pages']
        info=next(iter(q.values()))['imageinfo'][0]
        im=Image.open(io.BytesIO(read(info.get('thumburl') or info['url'])))
        if im.mode=='RGBA':
            bg=Image.new('RGB',im.size,'white');bg.paste(im,mask=im.getchannel('A'));im=bg
        else:im=im.convert('RGB')
        im.thumbnail((650,650));dest.parent.mkdir(parents=True,exist_ok=True);im.save(dest,quality=88)
        print('Restored',key)
    except Exception as e:print('Not restored',key,e)
    time.sleep(.5)

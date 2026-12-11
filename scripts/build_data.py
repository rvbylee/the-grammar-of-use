"""Compile the human-readable TSV + source manifest into offline JS and JSON."""
from pathlib import Path
import json,re
R=Path(__file__).resolve().parents[1]
rows=[l.split('\t') for l in (R/'scripts/artifacts.tsv').read_text().splitlines()]
credits=json.loads((R/'assets/photo-credits.json').read_text())
selected=set(json.loads((R/'assets/selected-masks.json').read_text()))
records=[]
for i,(name,category,lookup,actions,purpose,condition,deviation,consequence) in enumerate(rows,1):
 id=re.sub(r'[^a-z0-9]+','-',name.lower()).strip('-')
 ext=id in selected and (R/'assets/extracted'/f'{id}.png').exists()
 records.append(dict(id=id,no=f'{i:02d}',name=name,category=category,actions=actions.split(','),purpose=purpose,condition=condition,deviation=deviation,consequence=consequence,photo=credits.get(id),extracted=ext,silhouette=f'assets/extracted/{id}.png' if ext else f'assets/silhouettes/{id}.svg'))
assert len(records)==50 and len(set(r['id'] for r in records))==50
payload=json.dumps(records,ensure_ascii=False,indent=2)
(R/'data.json').write_text(payload+'\n')
(R/'data.js').write_text('window.GRAMMAR_ARTIFACTS = '+payload+';\n')
print(len(records),'artifacts,',sum(r['photo'] is not None for r in records),'reference images,',sum(r['extracted'] for r in records),'photo-derived silhouettes')

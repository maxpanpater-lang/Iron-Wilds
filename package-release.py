"""Build standalone HTML and the itch.io archive from an already built dist/."""
from pathlib import Path
import base64, re, zipfile, json
root=Path(__file__).resolve().parent
dist=root/'dist'
out=root.parent/'deliverables'
out.mkdir(exist_ok=True)
assets={p.name:'data:image/'+('webp' if p.suffix=='.webp' else 'png')+';base64,'+base64.b64encode(p.read_bytes()).decode() for p in (dist/'assets').iterdir() if p.suffix in ['.png','.webp']}
for p in (dist/'assets').glob('*.mp3'):assets[p.name]='data:audio/mpeg;base64,'+base64.b64encode(p.read_bytes()).decode()
css=next((dist/'assets').glob('index-*.css')).read_text(encoding='utf-8')
js=next((dist/'assets').glob('index-*.js')).read_text(encoding='utf-8')
for filename,data in assets.items():
    css=css.replace('../assets/'+filename,data).replace('./assets/'+filename,data)
    js=js.replace('./assets/'+filename,data)
    # Vite 8 emits imported images relative to the JS module, rather than ./assets/.
    # Once embedded into HTML, import.meta.url refers to the HTML itself.
    js=re.sub(r'new URL\([`\'\"]'+re.escape(filename)+r'[`\'\"],\s*import\.meta\.url\)\.href',lambda _:json.dumps(data),js)
js=re.sub(r'</script',r'<\\/script',js,flags=re.I)
license=(root/'PHASER-LICENSE.md').read_text(encoding='utf-8')
html='<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#101917"><title>Iron Wilds — Frontier Protocol</title><style>'+css+'</style></head><body><div id="game"></div><div id="ui"></div><script type="module">'+js+'</script><!--\nPhaser license:\n'+license.replace('--','—')+'\n--></body></html>'
(out/'Iron-Wilds.html').write_text(html,encoding='utf-8')
# Also stage the standalone file under Vite's public root for release smoke tests.
(root/'public'/'Iron-Wilds.html').write_text(html,encoding='utf-8')
(dist/'README.md').write_text((root/'README.md').read_text(encoding='utf-8'),encoding='utf-8')
(dist/'V2-GUIDE.md').write_text((root/'V2-GUIDE.md').read_text(encoding='utf-8'),encoding='utf-8')
(dist/'PHASER-LICENSE.md').write_text(license,encoding='utf-8')
archive=out/'Iron-Wilds-itchio-v3.5.0.zip'
temporary=root/'.qa'/'release-v3.5.0.zip'
temporary.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(temporary,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for p in sorted(dist.rglob('*')):
        if p.is_file() and p.name!='Iron-Wilds.html':z.write(p,p.relative_to(dist))
with zipfile.ZipFile(temporary) as z:
    assert z.testzip() is None
    assert 'index.html' in z.namelist()
import shutil
shutil.copyfile(temporary,archive)
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
print('Standalone and itch.io ZIP prepared and verified.')

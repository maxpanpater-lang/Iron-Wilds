from pathlib import Path
import zipfile
root=Path(__file__).resolve().parents[1]
out=root.parent/'deliverables'/'Iron-Wilds-Source-v3.5.0.zip'
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for p in sorted(root.rglob('*')):
  r=p.relative_to(root)
  if not p.is_file() or r.parts[0] not in {'.github','src','scripts','tests','public','art'} and not (len(r.parts)==1 and (p.suffix in {'.md','.json','.ts','.py','.html','.mjs'} or p.name=='.gitignore')):continue
  if p.suffix=='.blend1' or p.name=='Iron-Wilds.html' or '__pycache__' in r.parts:continue
  z.write(p,'Iron-Wilds-Source/'+r.as_posix())
with zipfile.ZipFile(out) as z:
 assert z.testzip() is None
 assert all('Iron-Wilds-Source/'+x in z.namelist() for x in ['src/command.ts','.github/workflows/build.yml','package-lock.json','scripts/verify-210.ts'])
 print(len(z.namelist()),'files OK')

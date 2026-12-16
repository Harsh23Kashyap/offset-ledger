from pathlib import Path
import json,hashlib,subprocess,tempfile
R=Path(__file__).resolve().parents[1]
for name,sha in json.loads((R/'SCIENTIFIC_SEALS.json').read_text()).items():assert hashlib.sha256((R/name).read_bytes()).hexdigest()==sha,name
assert (R/'site/study.json').read_bytes()==(R/'analysis/study.json').read_bytes()
assert (R/'site/study.sha256').read_text().strip()==hashlib.sha256((R/'site/study.json').read_bytes()).hexdigest()
with tempfile.TemporaryDirectory() as d:
 subprocess.run(['python3',str(R/'scripts/collect.py'),'--out',d],check=True,stdout=subprocess.DEVNULL)
 for name in ('study.json','invalid-inputs.json'):assert (Path(d)/name).read_bytes()==(R/'analysis'/name).read_bytes(),name
subprocess.run(['python3',str(R/'scripts/check.py'),str(R/'analysis/study.json')],check=True,stdout=subprocess.DEVNULL)
print('Science seals, full projection, independent checker and exact fresh repeat pass')

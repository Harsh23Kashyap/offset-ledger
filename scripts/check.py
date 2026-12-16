"""Independent Decimal/corner audit; does not import the collector."""
from decimal import Decimal as D
from itertools import product
import json,sys
from pathlib import Path
p=Path(sys.argv[1] if len(sys.argv)>1 else 'analysis/study.json');data=json.loads(p.read_text())
expected=list(product([(0,0),(20,-20),(-20,20),(100,100)],[(0,0),(1,1),(10,2),(60,60)],[(0,0),(1,1),(5,2)],[(0,0),(1,1),(10,3)],[-100,-20,-1,0,1,20,100]))
assert len(data['cases'])==len(expected)==1008
methods=['raw','point','certificate','interval_control'];totals={m:dict(decisions=0,unsafe_cases=0,world_errors=0) for m in methods}
ages={str(list(a)):dict(cases=0,certified=0) for a in [(0,0),(1,1),(10,2),(60,60)]}
def direction(x):return 'after' if x>0 else 'before' if x<0 else 'unresolved'
for i,(case,(z,a,r,m,gap)) in enumerate(zip(data['cases'],expected),1):
 assert case['id']==f'case-{i:04d}'
 assert (case['offsets'],case['ages'],case['drift_bounds'],case['measurement_bounds'],case['observed_gap'])==(list(z),list(a),list(r),list(m),gap)
 limits=[]
 for j in (0,1):
  observation=D(z[j]);uncertainty=D(m[j])+D(a[j])*D(r[j]);limits.append((observation-uncertainty,observation+uncertainty))
 corners=[D(gap)-eb+ea for ea,eb in product(*limits)];lower,upper=min(corners),max(corners)
 center=(lower+upper)/2;radius=(upper-lower)/2
 cert='after' if lower>0 else 'before' if upper<0 else 'unresolved'
 assert case['certificate']==dict(center=float(center),radius=float(radius),lower=float(lower),upper=float(upper),direction=cert)
 assert case['error_intervals']==[[float(x) for x in pair] for pair in limits]
 world_values=[]
 grid=[(lo,(lo+hi)/2,hi) for lo,hi in limits]
 for saved,(ea,eb) in zip(case['worlds'],product(*grid)):
  true=D(gap)-eb+ea;assert saved=={'errors':[float(ea),float(eb)],'true_gap':float(true),'direction':direction(true)};world_values.append(direction(true))
 assert len(case['worlds'])==9
 dirs=dict(raw=direction(D(gap)),point=direction(D(gap)-D(z[1])+D(z[0])),certificate=cert,interval_control=cert)
 assert case['directions']==dirs
 for method,pred in dirs.items():
  claimed=pred!='unresolved';errors=sum(claimed and truth!=pred for truth in world_values)
  assert case['unsafe'][method]==bool(errors)
  assert case['world_errors'][method]==errors
  totals[method]['decisions']+=claimed;totals[method]['unsafe_cases']+=bool(errors);totals[method]['world_errors']+=errors
 group=ages[str(list(a))];group['cases']+=1;group['certified']+=cert!='unresolved'
summary=dict(cases=1008,worlds=9072,control_disagreements=0,methods=totals,age_groups=ages)
assert data['summary']==summary
assert totals['certificate']['unsafe_cases']==0
print(json.dumps({'pass':True,'cases':1008,'worlds':9072,'all_bounds_and_outcomes_independently_checked':True,'summary':summary},indent=2))

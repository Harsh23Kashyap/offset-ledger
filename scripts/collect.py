"""Finite authored census for event ordering under explicit clock-error bounds."""
import hashlib, itertools, json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
OFFSETS=((0,0),(20,-20),(-20,20),(100,100))
AGES=((0,0),(1,1),(10,2),(60,60))
DRIFT=((0,0),(1,1),(5,2))
ERROR=((0,0),(1,1),(10,3))
GAPS=(-100,-20,-1,0,1,20,100)
def sign(x):return 'after' if x>0 else 'before' if x<0 else 'unresolved'
def certificate(z,a,r,m,d):
    if any(v is None or not isinstance(v,(float,int)) or not __import__('math').isfinite(v) for v in (*z,*a,*r,*m,d)):
        return {'direction':'unavailable'}
    if min(*a,*r,*m)<0:return {'direction':'unavailable'}
    center=d-(z[1]-z[0]); radius=sum(m)+sum(v*t for v,t in zip(r,a))
    lo,hi=center-radius,center+radius
    return {'center':center,'radius':radius,'lower':lo,'upper':hi,'direction':'after' if lo>0 else 'before' if hi<0 else 'unresolved'}
def generate():
    cases=[]
    for z,a,r,m,d in itertools.product(OFFSETS,AGES,DRIFT,ERROR,GAPS):
        c=certificate(z,a,r,m,d)
        bounds=[(zi-mi-ri*ai,zi+mi+ri*ai) for zi,mi,ri,ai in zip(z,m,r,a)]
        worlds=[{'errors':[ea,eb],'true_gap':d-eb+ea,'direction':sign(d-eb+ea)} for ea,eb in itertools.product(*[(lo,(lo+hi)/2,hi) for lo,hi in bounds])]
        corners=[d-eb+ea for ea,eb in itertools.product(*bounds)]
        control='after' if min(corners)>0 else 'before' if max(corners)<0 else 'unresolved'
        directions={'raw':sign(d),'point':sign(c['center']),'certificate':c['direction'],'interval_control':control}
        unsafe={method:direction not in ('unresolved','unavailable') and any(w['direction']!=direction for w in worlds) for method,direction in directions.items()}
        errors={method:sum(direction not in ('unresolved','unavailable') and w['direction']!=direction for w in worlds) for method,direction in directions.items()}
        cases.append({'id':f'case-{len(cases)+1:04d}','offsets':z,'ages':a,'drift_bounds':r,'measurement_bounds':m,'observed_gap':d,'error_intervals':bounds,'certificate':c,'directions':directions,'worlds':worlds,'unsafe':unsafe,'world_errors':errors})
    summary={'cases':len(cases),'worlds':sum(len(c['worlds']) for c in cases),'control_disagreements':sum(c['directions']['certificate']!=c['directions']['interval_control'] for c in cases),'methods':{method:{'decisions':sum(c['directions'][method]!='unresolved' for c in cases),'unsafe_cases':sum(c['unsafe'][method] for c in cases),'world_errors':sum(c['world_errors'][method] for c in cases)} for method in ('raw','point','certificate','interval_control')},'age_groups':{str(list(age)):{'cases':sum(tuple(c['ages'])==age for c in cases),'certified':sum(tuple(c['ages'])==age and c['directions']['certificate']!='unresolved' for c in cases)} for age in AGES}}
    return {'schema':1,'study_kind':'authored finite census; not EtherTime trace replay','units':{'offset':'microseconds','age':'seconds','drift':'microseconds per second'},'summary':summary,'cases':cases}
def write(out):
    out.mkdir(parents=True,exist_ok=True)
    data=generate();p=out/'study.json';p.write_text(json.dumps(data,separators=(',',':'),allow_nan=False)+'\n')
    fixtures=[]
    for name,z,a,r,m,d in [('missing offset',(None,0),(1,1),(1,1),(1,1),1),('missing age',(0,0),(None,1),(1,1),(1,1),1),('unknown drift',(0,0),(1,1),(None,1),(1,1),1),('negative age',(0,0),(-1,1),(1,1),(1,1),1),('negative measurement',(0,0),(1,1),(1,1),(-1,1),1),('negative drift',(0,0),(1,1),(-1,1),(1,1),1),('nonfinite gap',(0,0),(1,1),(1,1),(1,1),float('inf'))]:
        result=certificate(z,a,r,m,d);assert result=={'direction':'unavailable'};fixtures.append({'name':name,'direction':result['direction']})
    (out/'invalid-inputs.json').write_text(json.dumps(fixtures,indent=2)+'\n')
    return data['summary']
if __name__=='__main__':
    import argparse
    p=argparse.ArgumentParser();p.add_argument('--out',type=Path,default=ROOT/'analysis');args=p.parse_args()
    print(json.dumps(write(args.out),indent=2))

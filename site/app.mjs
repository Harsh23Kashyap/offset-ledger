const $=id=>document.getElementById(id);
const labels={after:'B after A',before:'B before A',unresolved:'Unresolved',unavailable:'Unavailable'};
const offsets=[[0,0],[20,-20],[-20,20],[100,100]], ages=[[0,0],[1,1],[10,2],[60,60]], drifts=[[0,0],[1,1],[5,2]], errors=[[0,0],[1,1],[10,3]], gaps=[-100,-20,-1,0,1,20,100];
let data=null,index=9,world=0,playing=null,noteBefore='',saved=null,restoring=false;
const key='offset-ledger-review-v1';
function readSaved(){try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}}
function stop(){clearInterval(playing);playing=null;if($('play')){$('play').textContent='Play nine worlds';$('play').setAttribute('aria-pressed','false');}}
function current(){return data.cases[index];}
function choices(){
 $('ages').innerHTML=ages.map((a,i)=>`<button data-age="${i}" type="button">${a.join(' / ')}</button>`).join('');
 for(const [id,list,name]of[['drifts',drifts,'drift'],['errors',errors,'error']])$(id).innerHTML=list.map((a,i)=>`<label><input type="radio" name="${name}" value="${i}" ${i===0?'checked':''}>${a.join(' / ')}</label>`).join('');
 $('gaps').innerHTML=gaps.map((g,i)=>`<button data-gap="${i}" type="button">${g>0?'+':''}${g}</button>`).join('');
}
function selectedIndex(){const a=Number(document.querySelector('[data-age][aria-pressed=true]')?.dataset.age||0),z=Number($('offsets').value),r=Number(document.querySelector('[name=drift]:checked')?.value||0),m=Number(document.querySelector('[name=error]:checked')?.value||0),g=Number(document.querySelector('[data-gap][aria-pressed=true]')?.dataset.gap||0);return ((((z*4+a)*3+r)*3+m)*7+g);}
function select(i){stop();index=Math.max(0,Math.min(1007,i));world=0;render();}
function fmt(n){return String(Object.is(n,-0)?0:n);}
function ruler(c){
 const lo=c.certificate.lower,hi=c.certificate.upper,center=c.certificate.center;
 const max=Math.max(10,Math.abs(lo),Math.abs(hi),Math.abs(c.observed_gap))*1.2;
 const width=innerWidth<600?320:720,pad=width===320?24:64;
 const x=n=>pad+(n+max)/(2*max)*(width-2*pad);
 $('interval').setAttribute('viewBox',`0 0 ${width} 180`);
 let grid='';for(let i=0;i<=8;i++){const v=-max+i*max/4;grid+=`<line x1="${x(v)}" y1="24" x2="${x(v)}" y2="142" stroke="#bcb5a2" opacity=".45"/>`;}
 $('interval').innerHTML=`<title id="interval-title">Possible true event gap from ${lo} to ${hi} microseconds</title>${grid}<line x1="${x(0)}" x2="${x(0)}" y1="12" y2="150" stroke="#773e4a" stroke-width="2"/><text x="${x(0)}" y="172" text-anchor="middle" fill="currentColor" font-size="15">0: simultaneous</text><line x1="${pad}" x2="${width-pad}" y1="82" y2="82" stroke="currentColor"/><line x1="${x(lo)}" x2="${x(hi)}" y1="82" y2="82" stroke="#a97080" stroke-width="26" stroke-linecap="round"/><circle cx="${x(center)}" cy="82" r="6" fill="#302e2a"/><text x="${pad}" y="22" fill="currentColor" font-size="15">B before A</text><text x="${width-pad}" y="22" text-anchor="end" fill="currentColor" font-size="15">B after A</text><text x="${x(lo)}" y="126" text-anchor="middle" fill="currentColor" font-size="15">${lo}</text>${hi!==lo?`<text x="${x(hi)}" y="126" text-anchor="middle" fill="currentColor" font-size="15">${hi}</text>`:''}`;
 $('interval-text').textContent=`True gap ∈ [${lo}, ${hi}] µs. Corrected center ${center} µs; combined uncertainty radius ${c.certificate.radius} µs.`;
}
function render(){
 if(!data)return;const c=current();
 $('offsets').value=offsets.findIndex(x=>x.join()==c.offsets.join());
 document.querySelectorAll('[data-age]').forEach(b=>b.setAttribute('aria-pressed',ages[Number(b.dataset.age)].join()==c.ages.join()?'true':'false'));
 for(const [name,list,arr]of[['drift',drifts,c.drift_bounds],['error',errors,c.measurement_bounds]])document.querySelectorAll(`[name=${name}]`).forEach(r=>r.checked=list[Number(r.value)].join()==arr.join());
 document.querySelectorAll('[data-gap]').forEach(b=>b.setAttribute('aria-pressed',gaps[Number(b.dataset.gap)]===c.observed_gap?'true':'false'));
 $('case-id').value=index+1;$('case-label').textContent=`${c.id} · fixed authored census`;
 $('raw').textContent=labels[c.directions.raw];$('point').textContent=labels[c.directions.point];$('certified').textContent=labels[c.directions.certificate];
 ruler(c);
 $('explanation').textContent=c.unsafe.point?'Point correction claims a strict order, but at least one admissible world contradicts it. Choose a world below to inspect the exact witness.':c.directions.certificate==='unresolved'?'The interval touches or crosses zero. Keep the order unresolved under these bounds.':'The entire interval has one strict sign. This decision agrees with the conventional interval control, conditional on every supplied bound.';
 $('worlds').innerHTML=c.worlds.map((w,i)=>`<button data-world="${i}" aria-pressed="${i===world}">${i+1}<small>${fmt(w.errors[0])} / ${fmt(w.errors[1])} µs</small></button>`).join('');
 $('world-table').innerHTML=c.worlds.map((w,i)=>`<tr><th scope="row">${i+1}</th><td>${fmt(w.errors[0])}</td><td>${fmt(w.errors[1])}</td><td>${fmt(w.true_gap)}</td><td>${labels[w.direction]}</td></tr>`).join('');
 $('formula').textContent=`Clock A error ∈ [${c.error_intervals[0].join(', ')}] µs; B ∈ [${c.error_intervals[1].join(', ')}] µs. True gap = observed gap − error B + error A. Touching zero is unresolved.`;
 renderWorld();
}
function renderWorld(){const c=current(),w=c.worlds[world];$('true-gap').textContent=`${fmt(w.true_gap)} µs`;$('world-direction').textContent=labels[w.direction];$('world-detail').textContent=`World ${world+1}: ${c.observed_gap} − (${fmt(w.errors[1])}) + (${fmt(w.errors[0])}) = ${fmt(w.true_gap)} µs. ${c.directions.point!=='unresolved'&&c.directions.point!==w.direction?'This contradicts the point-corrected strict order.':'This world is consistent with the point result, or that result is unresolved.'}`;document.querySelectorAll('[data-world]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.world)===world?'true':'false'));}
async function load(){stop();data=null;$('evidence').hidden=true;$('error').hidden=true;$('loading').hidden=false;$('counter').disabled=true;try{
 const [res,hashres]=await Promise.all([fetch('study.json',{cache:'no-store'}),fetch('study.sha256',{cache:'no-store'})]);if(!res.ok||!hashres.ok)throw Error('Saved evidence is unavailable.');
 const buffer=await res.arrayBuffer(),expected=(await hashres.text()).trim(),digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer)),x=>x.toString(16).padStart(2,'0')).join('');if(digest!==expected)throw Error('Saved evidence failed its integrity check.');
 data=JSON.parse(new TextDecoder().decode(buffer));if(data.cases.length!==1008||data.summary.control_disagreements!==0)throw Error('Unexpected study schema.');choices();render();$('evidence').hidden=false;$('counter').disabled=false;$('loading').hidden=true;
 }catch(e){$('loading').hidden=true;$('error').hidden=false;$('error-message').textContent=e.message+' Numerical evidence and export remain hidden until verification succeeds.';}}
function status(text){$('note-status').textContent=text;}
function saveNote(){saved={case_id:current().id,index,world,note:$('review-note').value};try{localStorage.setItem(key,JSON.stringify(saved));status('Review saved in this browser.');}catch{status('Browser storage is unavailable. Export JSON to keep the review.');}}
function exportReview(){const c=current(),obj={study:'Offset Ledger — authored finite census',case_id:c.id,case:c,selected_world:world+1,review_note:$('review-note').value,assumptions:'Known bounded measurement error and drift; known sample ages. Not physically validated. No causal inference.',source_sha256:STUDY_HASH};const blob=new Blob([JSON.stringify(obj,null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`offset-ledger-${c.id}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('Review exported with assumptions and saved evidence.');}
const STUDY_HASH='261793b7a3470eea1d060b4a3bf426a663430a6426b34f00cfaad25a6f333500';
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.id==='retry'){load();return;}if(t.id==='theme'){const dark=document.documentElement.dataset.theme!=='dark';document.documentElement.dataset.theme=dark?'dark':'light';t.setAttribute('aria-pressed',String(dark));t.textContent=dark?'Light view':'Dark view';return;}if(!data)return;
 if(t.hasAttribute('data-age')){document.querySelectorAll('[data-age]').forEach(b=>b.setAttribute('aria-pressed',String(b===t)));select(selectedIndex());}
 if(t.hasAttribute('data-gap')){document.querySelectorAll('[data-gap]').forEach(b=>b.setAttribute('aria-pressed',String(b===t)));select(selectedIndex());}
 if(t.hasAttribute('data-world')){stop();world=Number(t.dataset.world);renderWorld();}
 if(t.id==='counter'){let next=data.cases.findIndex((c,i)=>i>index&&c.unsafe.point);if(next<0)next=data.cases.findIndex(c=>c.unsafe.point);select(next);world=current().worlds.findIndex(w=>w.direction!==current().directions.point);renderWorld();}
 if(t.id==='next'){stop();world=(world+1)%9;renderWorld();}
 if(t.id==='play'){if(playing){stop();return;}if(matchMedia('(prefers-reduced-motion:reduce)').matches){world=(world+1)%9;renderWorld();return;}world=0;renderWorld();t.textContent='Stop worlds';t.setAttribute('aria-pressed','true');playing=setInterval(()=>{world++;if(world>=9){world=8;stop();}renderWorld();},900);}
 if(t.id==='save-note')saveNote();if(t.id==='restore-note'){saved=readSaved();if(saved&&Number.isInteger(saved.index)&&saved.index>=0&&saved.index<1008){select(saved.index);world=Math.max(0,Math.min(8,saved.world||0));renderWorld();$('review-note').value=saved.note||'';status('Saved case and note restored.');}else status('No saved review is available.');}
 if(t.id==='undo-note'){const now=$('review-note').value;$('review-note').value=noteBefore;noteBefore=now;status('Note edit undone.');}
 if(t.id==='clear-note'){try{localStorage.removeItem(key);saved=null;noteBefore=$('review-note').value;$('review-note').value='';status('Saved review cleared.');}catch{status('Browser storage could not be cleared.');}}
 if(t.id==='export')exportReview();
});
document.addEventListener('change',e=>{if(!data)return;if(e.target.id==='offsets'||e.target.name==='drift'||e.target.name==='error')select(selectedIndex());if(e.target.id==='case-id'){const v=Number(e.target.value);if(Number.isInteger(v)&&v>=1&&v<=1008)select(v-1);else{e.target.value=index+1;status('Use a case number from1 to1008.');}}});
document.addEventListener('focusin',e=>{if(e.target.id==='review-note')noteBefore=e.target.value;});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
const observer=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop();},{threshold:.1});
observer.observe($('worlds'));
document.addEventListener('study:restore',()=>{if(restoring)return;restoring=true;stop();if(data){choices();render();observer.disconnect();observer.observe($('worlds'));}restoring=false;});
$('hero-grid').innerHTML=Array.from({length:22},(_,i)=>`<line x1="${24+i*20}" y1="55" x2="${24+i*20}" y2="218"/>`).join('');
$('age-chart').innerHTML=Object.entries({'0 / 0':210,'1 / 1':196,'10 / 2':156,'60 / 60':76}).map(([a,n])=>`<div class="bar-row"><span>${a}s</span><div class="bar-track" aria-hidden="true"><div class="bar-fill" style="width:${n/252*100}%"></div></div><span>${n} /252</span></div>`).join('');
load();

addEventListener('resize',()=>{if(data)ruler(current());});

let editorNote='';
document.addEventListener('click',e=>{if(e.target.closest('#edit-btn'))editorNote=$('review-note')?.value||'';},true);
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='e')editorNote=$('review-note')?.value||'';},true);
document.addEventListener('study:restore',()=>{if($('review-note'))$('review-note').value=editorNote;});

const $=id=>document.getElementById(id), key='formate-one-v1', day=(d=new Date)=>new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
let data=JSON.parse(localStorage.getItem(key)||'[]'),tab='Habits',editing,ctx,until=0,left=1500
const types={Habits:['Habit'],Work:['Task','Project'],Money:['Description','Amount (₹)','Expense|Income'],Gym:['Exercise','Sets','Reps','Weight (kg)'],Sleep:['Bedtime','Wake time','Notes'],Distractions:['Distraction','Minutes','Trigger'],Alarms:['Reminder','Time'],Notes:['Note']}
const repeat=t=>['Habits','Alarms'].includes(t), date=$('date')
date.value=day()
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{alert('Storage unavailable. Export a backup now.')}render()}
function duration(a,b){let mins=s=>Number(s.slice(0,2))*60+Number(s.slice(3));return (mins(b)-mins(a)+1440)%1440}
function hm(m){return Math.floor(m/60)+'h '+m%60+'m'}
function render(){
let d=date.value,rows=data.filter(r=>repeat(r.t)?r.d<=d:r.d===d),hab=rows.filter(r=>r.t==='Habits'),done=r=>r.done.includes(d),sum=(t,f)=>rows.filter(r=>r.t===t).reduce((a,r)=>a+f(r.v),0)
$('heading').textContent=d===day()?'Today':'Daily log'
$('stats').innerHTML=[['Habits',hab.filter(done).length+' / '+hab.length],['Spent','₹'+sum('Money',v=>v[2]==='Expense'?+v[1]:0).toLocaleString('en-IN')],['Sleep',hm(sum('Sleep',v=>duration(...v))) ]].map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')
$('tabs').innerHTML=Object.keys(types).map(t=>'<button class="'+(t===tab?'hot':'')+'">'+t+'</button>').join('')
$('title').textContent=tab
$('hint').textContent=({Habits:'Repeats daily from the selected date.',Alarms:'Daily from the selected date · device time · tap Test sound first.',Sleep:'Log on the day you woke up.',Distractions:sum(tab,v=>+v[1])+' minutes logged',Money:'Income ₹'+sum(tab,v=>v[2]==='Income'?+v[1]:0)})[tab]||''
$('list').innerHTML=rows.filter(r=>r.t===tab).map(r=>{let v=r.v,i=data.indexOf(r),sub=tab==='Gym'?v[1]+' sets × '+v[2]+' reps · '+v[3]+' kg':tab==='Sleep'?hm(duration(...v))+' · '+v[2]:tab==='Money'?v[2]+' · ₹'+v[1]:tab==='Distractions'?v[1]+' min · '+v[2]:v.slice(1).join(' · ')
return '<article>'+(['Habits','Work'].includes(tab)?'<button aria-label="Toggle completion" data-done="'+i+'" class="'+(done(r)?'hot':'')+'">'+(done(r)?'✓':'○')+'</button>':'')+'<div>'+esc(tab==='Sleep'?v[0]+' – '+v[1]:v[0])+'<small>'+esc(sub)+'</small></div><button data-edit="'+i+'">Edit</button></article>'}).join('')||'<p>No entries yet. Tap + Add to begin.</p>'
}
date.onchange=()=>{if(!date.value)date.value=day();render()}
$('tabs').onclick=e=>{if(e.target.tagName==='BUTTON'){tab=e.target.textContent;render()}}
$('list').onclick=e=>{let {done,edit}=e.target.dataset;if(edit!=null)openForm(+edit);if(done!=null){let r=data[done],d=date.value;r.done=r.done.includes(d)?r.done.filter(x=>x!==d):r.done.concat(d);save()}}
function openForm(i){
editing=i;let r=data[i]
$('caption').textContent=(r?'Edit ':'Add ')+tab
$('fields').innerHTML=types[tab].map((n,j)=>{let v=r?.v[j]??'',num=/Amount|Sets|Reps|Weight|Minutes/.test(n),time=/^(Time|Bedtime|Wake time)$/.test(n)
return '<label>'+(n.includes('|')?'Type':n)+(n.includes('|')?'<select>'+n.split('|').map(x=>'<option '+(x===v?'selected':'')+'>'+x+'</option>').join('')+'</select>':'<input maxlength=250 '+(num?'type=number min=0 step='+(/Sets|Reps|Minutes/.test(n)?1:0.01):time?'type=time':'')+' value="'+esc(v)+'" '+(['Notes','Project','Trigger'].includes(n)?'':'required')+'>')+'</label>'}).join('')
$('remove').hidden=!r;$('modal').showModal()
}
$('add').onclick=()=>openForm(-1)
$('cancel').onclick=()=>$('modal').close()
$('remove').onclick=()=>{if(confirm('Delete this entry including any linked history?')){data.splice(editing,1);save();$('modal').close()}}
$('form').onsubmit=e=>{e.preventDefault();let v=[...$('fields').querySelectorAll('input,select')].map(el=>el.value.trim())
if(editing<0)data.push({t:tab,v,d:date.value,done:[]});else data[editing].v=v
$('modal').close();save()}
$('backup').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,data})],{type:'application/json'}));a.download='F1-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
$('restore').onclick=()=>$('file').click()
$('file').onchange=async e=>{try{let obj=JSON.parse(await e.target.files[0].text());if(obj.version!==1||!obj.data.every(r=>Object.hasOwn(types,r.t)&&Array.isArray(r.v)&&r.v.length===types[r.t].length&&r.v.every(v=>typeof v==='string')&&Array.isArray(r.done)&&typeof r.d==='string'))throw Error();if(confirm('Replace local records with this backup? Export current records first.')){data=obj.data;save()}}catch{alert('Invalid backup')}e.target.value=''}
function sound(){ctx??=new AudioContext();ctx.resume();let o=ctx.createOscillator(),g=ctx.createGain();o.connect(g).connect(ctx.destination);g.gain.value=.12;o.start();o.stop(ctx.currentTime+.6)}
$('test').onclick=sound
$('start').onclick=()=>{if(until){left=Math.max(1,Math.ceil((until-Date.now())/1000));until=0}else{ctx??=new AudioContext();ctx.resume();until=Date.now()+left*1000}tick()}
$('reset').onclick=()=>{until=0;left=1500;tick()}
function notify(msg){$('ring').hidden=false;$('ring').textContent=msg+' · Tap to dismiss';sound()}
$('ring').onclick=()=>$('ring').hidden=true
function tick(){let now=new Date(),t=now.toTimeString().slice(0,5)
if(until){left=Math.ceil((until-Date.now())/1000);if(left<=0){until=0;left=1500;notify('Focus session complete')}}
$('start').textContent=until?'Pause':'Start';$('clock').textContent=[Math.floor(left/60),left%60].map(n=>String(n).padStart(2,'0')).join(':')
let due=data.filter(r=>r.t==='Alarms'&&r.d<=day()&&r.v[1]===t&&r.last!==day());if(due.length){due.forEach(r=>r.last=day());save();notify(due.map(r=>r.v[0]).join(' · '))}}
setInterval(tick,500);render()
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js')

// Only static, trusted code goes into the exported script. User text stays in the markup.
export const offline = `
document.title=document.querySelector('h1').textContent;
const paper=document.querySelector('.paper');
const tasks=[...paper.querySelectorAll('.task input')];
function update(){
 const done=tasks.filter(t=>t.checked).length;
 document.getElementById('count').textContent=done+' / '+tasks.length+' done';
 paper.style.setProperty('--progress',done/tasks.length*100+'%');
 paper.querySelectorAll('.stop').forEach((stop,i)=>{
  stop.dataset.complete=[...paper.querySelectorAll('ol li')[i].querySelectorAll('.task input')].every(t=>t.checked)
 });
}
document.addEventListener('change',e=>{
 const input=e.target;
 if(input.dataset.link)paper.querySelectorAll('[data-link]').forEach(t=>{
  if(t.dataset.link===input.dataset.link)t.checked=input.checked
 });
 update()
});
window.addEventListener('pageshow',update);
paper.querySelectorAll('.fold').forEach(btn=>btn.onclick=()=>{
 const open=btn.getAttribute('aria-expanded')!=='true';
 btn.setAttribute('aria-expanded',open);btn.textContent=open?'Hide':'Show'
});
paper.querySelectorAll('.stop').forEach((stop,i)=>stop.onclick=()=>{
 const row=paper.querySelectorAll('ol li')[i],btn=row.querySelector('.fold');
 if(btn.getAttribute('aria-expanded')==='false')btn.click();
 btn.focus({preventScroll:true});row.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
});
const dock=paper.querySelector('.dock');
if(dock){
 const tab=dock.querySelector('.tab'),panel=dock.querySelector('.drawer'),list=dock.querySelector('.reminders'),form=dock.querySelector('form');
 let pinned=false;
 function toggle(open){panel.hidden=!open;tab.setAttribute('aria-expanded',open);if(!open)pinned=false}
 dock.onpointerenter=e=>{if(e.pointerType==='mouse')toggle(true)};
 dock.onpointerleave=()=>{if(!pinned&&!dock.querySelector("form input:focus"))toggle(false)};
 tab.onclick=()=>{pinned=!pinned;toggle(pinned)};
 dock.onfocusout=e=>{if(!dock.contains(e.relatedTarget))toggle(false)};
 dock.onkeydown=e=>{if(e.key==='Escape'){toggle(false);tab.focus()}};
 panel.querySelector('.drawerHead button').onclick=()=>{toggle(false);tab.focus()};
 list.onclick=e=>{if(e.target.tagName==='BUTTON'){form.querySelector('input').focus();e.target.parentNode.remove();form.querySelector('button').disabled=false}};
 form.onsubmit=e=>{
  e.preventDefault();
  const field=form.querySelector('input');
  if(!field.value.trim()||list.children.length>=20)return;
  const row=document.createElement('div'),label=document.createElement('label'),box=document.createElement('input'),text=document.createElement('span'),remove=document.createElement('button');
  row.className='reminder';box.type='checkbox';text.textContent=field.value.trim();remove.textContent='×';remove.setAttribute('aria-label','Remove reminder');
  label.append(box,text);row.append(label,remove);list.append(row);field.value='';field.focus();
  form.querySelector('button').disabled=list.children.length>=20;
 };
}
`;
export const practiceOffline = `
const deadline=paper.querySelector('[data-deadline]');
if(deadline){
 function refresh(){
 const now=new Date(),days=(Date.parse(deadline.dataset.deadline)-Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/86400000;
 deadline.textContent=days===0?'Today':days===1?'1 day left':days>0?days+' days left':'Target passed';
 }
 refresh();setInterval(refresh,60000)
}
const topics=[...paper.querySelectorAll('[data-topic]')];
for(const topic of topics){
 const dots=[...topic.querySelectorAll('button')];
 dots.forEach((dot,i)=>dot.onclick=()=>{
  const level=dot.getAttribute('aria-pressed')==='true'?0:i+1;
  dots.forEach((d,j)=>{d.dataset.filled=j<level;d.setAttribute('aria-pressed',j+1===level)});
  const subject=[...paper.querySelectorAll('[data-subject]')].find(s=>s.dataset.subject===topic.dataset.topic);
  const group=topics.filter(t=>t.dataset.topic===topic.dataset.topic);
  const values=group.map(t=>t.querySelectorAll('[data-filled=true]').length).filter(Boolean);
  const avg=values.reduce((a,b)=>a+b,0)/(values.length||1);
  subject.querySelector('progress').value=avg;
  subject.querySelector('small').textContent=(values.length?avg.toFixed(1)+' / 5':'Unrated')+' · '+values.length+' of '+group.length+' rated'
 })
}
const watch=paper.querySelector('.rehearsal');
if(watch){
 const button=watch.querySelector('button'),output=watch.querySelector('output'),log=paper.querySelector('.runLog'),slot=Number(watch.dataset.slot)*60;
 const clock=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
 let start=null,id;
 const elapsed=()=>Math.min(86400,Math.max(0,Math.floor((Date.now()-start)/1000)));
 button.onclick=()=>{
 if(start===null){start=Date.now();button.textContent='Stop and log';id=setInterval(()=>output.textContent=clock(elapsed()),250);return}
 const s=elapsed(),row=document.createElement('div');
 row.textContent=clock(s)+(slot?s===slot?' · On time':' · '+clock(Math.abs(slot-s))+(s>slot?' over':' under'):'');
 log.prepend(row);if(log.children.length>30)log.lastChild.remove();
 clearInterval(id);start=null;output.textContent='00:00';button.textContent='Start rehearsal'
 }
}
`;

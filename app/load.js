import {courses,url,offline} from './hub.js';
import {loaded,markLoaded} from './loaded.js';
const $=s=>document.querySelector(s),all=await courses().catch(()=>[]);
/** Finds personal links anywhere in the pasted text. The key is only handed to the course and never stored by the hub. */
const find=text=>{const m=new Map();for(const [,id,key] of text.matchAll(/([\w-]+)\/open\.html#([\w-]+)/g))if(all.some(c=>c.id===id))m.set(id,key);return m};
const rows=new Map(all.map(c=>{const li=document.createElement('li'),n=document.createElement('span'),s=document.createElement('span');n.textContent=c.name;li.append(n,s);$('#state').append(li);return [c.id,s]}));
const mark=async()=>{const done=await loaded(all);for(const [id,s] of rows)s.textContent=done.includes(id)?'נטען במכשיר הזה':'';return done};
mark();
/** Opens the personal link of the course out of sight and waits for the course itself to report. */
async function load(c,key){
  if(!navigator.onLine) return 'אין חיבור לרשת';
  const f=document.createElement('iframe');f.className='work';f.tabIndex=-1;f.src=`${url(c)}open.html#${key}`;document.body.append(f);
  try{
    for(let end=Date.now()+45e3;Date.now()<end;await new Promise(r=>setTimeout(r,100))){
      const d=f.contentDocument;if(!d)return 'אין חיבור לרשת';
      const t=d.querySelector('#toast')?.textContent||'',m=d.querySelector('#m')?.textContent||'';
      if(t.includes('אין מקום'))return 'אין מספיק מקום פנוי במכשיר';
      if(t.includes('נטענו')){markLoaded(c.id);return t}
      if(t.includes('לא תקין'))return 'הקישור לא תקין, או שאין חיבור לרשת';
      if(m.includes('אין חיבור'))return 'אין חיבור לרשת';
    }
    return 'לא נטען. נסו שוב';
  }catch{return 'לא נטען. נסו שוב'}finally{f.remove()}
}
async function run(m){
  if(!m.size){$('#msg').textContent='לא נמצא כאן קישור אישי. קישור כזה מכיל open.html# ואחריו רצף תווים.';return}
  if(!navigator.onLine){$('#msg').textContent='אין חיבור לרשת. התחברו ולחצו שוב על טעינה.';return}
  $('#go').disabled=true;$('#msg').textContent='טוען. נשארים במסך הזה עד הסוף.';
  for(const id of m.keys())rows.get(id).textContent='ממתין';
  let ok=0;for(const [id,key] of m){rows.get(id).textContent='טוען';const r=await load(all.find(c=>c.id===id),key);rows.get(id).textContent=r;if(/נטענו \d/.test(r))ok++}
  const have=(await loaded(all)).length;
  $('#msg').textContent=ok<m.size?`נטענו ${ok} מתוך ${m.size} קישורים.`:have>=all.length?'השאלות נטענו בכל הקורסים.':`במכשיר הזה יש שאלות ב־${have} מתוך ${all.length} קורסים. את השאר אפשר להוסיף כאן.`;
  if(ok===m.size)$('#text').value='';$('#go').disabled=false;
}
$('#go').onclick=()=>run(find($('#text').value));
/** One personal link for everything: load.html#<course>=<key>&<course>=<key>. The keys leave the address bar and the history at once. */
function fromLink(){
  const m=new Map([...new URLSearchParams(location.hash.slice(1))].filter(([id,key])=>all.some(c=>c.id===id)&&/^[\w-]+$/.test(key)));
  if(!location.hash)return;
  history.replaceState(null,'',location.pathname);if(!$('#go').disabled)run(m);
}
addEventListener('hashchange',fromLink);fromLink();
offline();

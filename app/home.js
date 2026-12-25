import {courses,icon,last,offline} from './hub.js';
import {loaded} from './loaded.js';
import {today} from './data.js';
import {warm,exportAll,importAll} from './backup.js';
const $=s=>document.querySelector(s);
let all=[];
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
const days=n=>n===0?'הבחינה היום':n===1?'הבחינה מחר':`${n} ימים לבחינה`;
/** The card opens the course; the chips under it go straight to what is waiting there. */
function card(c,t,isLast){
  const box=el('div','card'+(isLast?' last':'')),a=el('a','course'),i=new Image(56,56),s=el('span');
  const href='course.html?c='+encodeURIComponent(c.id),to=h=>href+'&to='+encodeURIComponent(h);
  a.href=href;i.onerror=()=>{i.onerror=null;i.src='icons/icon.svg'};i.src=icon(c);i.alt='';s.append(el('b','',c.name));
  if(t.exam!==null)s.append(el('small','exam',days(t.exam)));
  if(isLast)s.append(el('small','','הקורס האחרון שפתחת'));
  a.append(i,s);box.append(a);
  const chips=el('div','chips'),chip=(text,h)=>{const x=el('a','chip',text);x.href=to(h);x.setAttribute('aria-label',`${text}, ${c.name}`);chips.append(x)};
  if(t.due)chip(t.due===1?'טעות אחת לחזרה':`${t.due} טעויות לחזרה`,'#/errors');
  if(t.open)chip('להמשיך שאלה','#/');
  if(chips.children.length)box.append(chips);
  return box;
}
async function draw(){
  try{all=await courses()}
  catch{$('#msg').textContent='רשימת הקורסים לא נטענה. בדקו את החיבור לרשת ופתחו שוב.';return}
  const id=last(),rows=all.map(c=>[c,today(c)]);
  // The nearest exam comes first; courses without a date keep their order after them.
  rows.sort((a,b)=>(a[1].exam??Infinity)-(b[1].exam??Infinity)||0);
  $('#list').replaceChildren(...rows.map(([c,t])=>card(c,t,c.id===id)));$('#msg').textContent='';
  $('#dates').hidden=rows.every(([,t])=>t.exam!==null);
  $('#backup').hidden=false;warm(all);
  const done=await loaded(all);$('#load').classList.toggle('main',!all.every(c=>done.includes(c.id)));
}
draw();
// Coming back from a course may restore this page from memory, with old numbers and old copies of the courses' data.
addEventListener('pageshow',e=>e.persisted&&location.reload());
const say=t=>{$('#backmsg').textContent=t};
$('#export').onclick=async()=>{
  try{
    const f=await exportAll(all);
    if(navigator.canShare?.({files:[f]})&&matchMedia('(pointer:coarse)').matches){
      try{await navigator.share({files:[f]});return say('הגיבוי נשלח.')}catch(e){if(e.name==='AbortError')return}
    }
    const a=el('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4);say(`הקובץ ${f.name} נשמר בהורדות.`);
  }catch{say('הגיבוי לא נוצר. בדקו את החיבור לרשת ונסו שוב.')}
};
$('#import').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    const {n,failed}=await importAll(all,await f.text());
    await draw();say(`עודכנו ${n} רשומות.`+(failed.length?` לא נטען: ${failed.join(', ')}.`:''));
  }catch{say('זה לא קובץ גיבוי של קורסילי. קובץ של קורס אחד מייבאים מתוך הקורס.')}
};
const installed=matchMedia('(display-mode:standalone)').matches||navigator.standalone;
let ask;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;$('#install').hidden=false});
addEventListener('appinstalled',()=>{$('#install').hidden=true});
$('#install').onclick=()=>{ask?.prompt();$('#install').hidden=true};
$('#ios').hidden=installed||!('standalone' in navigator)||!navigator.maxTouchPoints;
offline();

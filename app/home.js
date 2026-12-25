import {courses,icon,last,offline} from './hub.js';
import {loaded} from './loaded.js';
const $=s=>document.querySelector(s);
function card(c,isLast){
  const a=document.createElement('a'),i=new Image(56,56),t=document.createElement('span'),n=document.createElement('b');
  a.className='course';a.href='course.html?c='+encodeURIComponent(c.id);
  i.onerror=()=>{i.onerror=null;i.src='icons/icon.svg'};i.src=icon(c);i.alt='';n.textContent=c.name;t.append(n);
  if(isLast){a.classList.add('last');const s=document.createElement('small');s.textContent='הקורס האחרון שפתחת';t.append(s)}
  a.append(i,t);return a;
}
async function draw(){
  try{const all=await courses(),id=last();$('#list').replaceChildren(...all.map(c=>card(c,c.id===id)));$('#msg').textContent='';
    const done=loaded();$('#load').classList.toggle('main',!all.every(c=>done.includes(c.id)))}
  catch{$('#msg').textContent='רשימת הקורסים לא נטענה. בדקו את החיבור לרשת ופתחו שוב.'}
}
draw();
// Coming back from a course may restore this page from memory, with the previous course still marked.
addEventListener('pageshow',e=>e.persisted&&draw());
const installed=matchMedia('(display-mode:standalone)').matches||navigator.standalone;
let ask;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;$('#install').hidden=false});
addEventListener('appinstalled',()=>{$('#install').hidden=true});
$('#install').onclick=()=>{ask?.prompt();$('#install').hidden=true};
$('#ios').hidden=installed||!('standalone' in navigator)||!navigator.maxTouchPoints;
offline();

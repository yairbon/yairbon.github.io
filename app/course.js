import {courses,url,remember,offline} from './hub.js';
const $=s=>document.querySelector(s);
/** Colours the bar like the course, which may have its own light or dark setting. */
function dress(doc){
  const s=getComputedStyle(doc.body),bar=getComputedStyle(doc.documentElement).getPropertyValue('--bar').trim(),own=document.documentElement.style;
  own.setProperty('--bg',s.backgroundColor);own.setProperty('--ink',s.color);own.setProperty('--act',s.color);own.setProperty('--foot',bar||s.backgroundColor);
  for(const m of document.querySelectorAll('meta[name=theme-color]'))m.content=s.backgroundColor;
}
function open(c){
  remember(c.id);document.title=c.name;$('#name').textContent=c.name;
  const f=document.createElement('iframe');f.title=c.name;
  f.onload=()=>{
    let doc;try{doc=f.contentDocument}catch{}
    // Without a connection this is the browser's own error page, which cannot be read; a course that is not published answers with 404.
    const ok=!!doc?.body&&!(f.contentWindow.performance.getEntriesByType('navigation')[0]?.responseStatus>=400);
    f.hidden=!ok;$('#fail').hidden=ok;if(!ok)return;
    dress(doc);
    new MutationObserver(()=>dress(doc)).observe(doc.documentElement,{attributes:true,attributeFilter:['data-theme']});
    matchMedia('(prefers-color-scheme:dark)').onchange=()=>dress(doc);
    f.contentWindow.focus();
  };
  f.src=url(c);document.body.append(f);
}
$('#fail button').onclick=()=>location.reload();
// Goes back over all the screens of the course at once, so Back on the home screen leaves the app and not into the course.
$('#home').onclick=e=>{
  const n=window.navigation,all=n?.entries?.(),prev=all?.[n.currentEntry.index-1];
  if(prev&&new URL(prev.url).pathname===new URL('./',location).pathname){e.preventDefault();n.traverseTo(prev.key)}
};
const id=new URLSearchParams(location.search).get('c'),c=(await courses().catch(()=>[])).find(x=>x.id===id);
c?open(c):location.replace('./');
offline();

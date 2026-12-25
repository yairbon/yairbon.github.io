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
    const w=f.contentWindow,keep=()=>{try{sessionStorage.setItem('hub.screen.'+c.id,w.location.hash)}catch{}};
    w.addEventListener('hashchange',keep);w.addEventListener('popstate',keep);
    new MutationObserver(()=>dress(doc)).observe(doc.documentElement,{attributes:true,attributeFilter:['data-theme']});
    matchMedia('(prefers-color-scheme:dark)').onchange=()=>dress(doc);
    f.contentWindow.focus();
  };
  // A reload, also the one Android does when it brings a closed tab back, returns to the same screen of the course.
  const at=ask??(reloaded?saved(c.id):'');
  f.src=url(c)+(at.startsWith('#/')?at:'');document.body.append(f);
}
$('#fail button').onclick=()=>location.reload();
// Goes back over all the screens of the course at once, so Back on the home screen leaves the app and not into the course.
$('#home').onclick=e=>{
  const n=window.navigation,all=n?.entries?.(),prev=all?.[n.currentEntry.index-1];
  if(prev&&new URL(prev.url).pathname===new URL('./',location).pathname){e.preventDefault();n.traverseTo(prev.key)}
};
const saved=id=>{try{return sessionStorage.getItem('hub.screen.'+id)||''}catch{return ''}};
const params=new URLSearchParams(location.search),ask=params.get('to'),reloaded=performance.getEntriesByType('navigation')[0]?.type!=='navigate';
// The wanted screen is used once; after that the saved one decides, so a reload does not jump back to it.
if(ask!==null)history.replaceState(history.state,'','course.html?c='+encodeURIComponent(params.get('c')));
// Screens visited before a reload stay in the history but no longer lead anywhere, so Back would seem dead. They are stepped over first.
const depth=history.state?.depth;
if(depth&&history.length>depth&&reloaded)await new Promise(ok=>{addEventListener('popstate',ok,{once:true});setTimeout(ok,600);history.go(depth-history.length)});
history.replaceState({depth:history.length},'');
const id=params.get('c'),c=(await courses().catch(()=>[])).find(x=>x.id===id);
c?open(c):location.replace('./');
offline();

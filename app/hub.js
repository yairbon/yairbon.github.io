const LAST='hub.last';
export const courses=async()=>(await fetch('courses.json')).json();
export const url=c=>`/${c.id}/`;
export const icon=c=>`/${c.id}/icons/icon-192.png`;
export const last=()=>{try{return localStorage.getItem(LAST)}catch{return null}};
export const remember=id=>{try{localStorage.setItem(LAST,id)}catch{}};
export const offline=()=>navigator.serviceWorker?.register('sw.js').catch(()=>{});

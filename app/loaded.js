import {hasQuestions} from './data.js';
const DONE='hub.loaded';
/** Courses loaded through load.html, used only where the course's own storage cannot be asked. */
const marked=()=>{try{const v=JSON.parse(localStorage.getItem(DONE));return Array.isArray(v)?v:[]}catch{return []}};
export const markLoaded=id=>{try{localStorage.setItem(DONE,JSON.stringify([...new Set([...marked(),id])]))}catch{}};
/** Ids of the courses whose questions are on this device now. */
export async function loaded(all){
  const has=await Promise.all(all.map(hasQuestions));
  return all.filter((c,i)=>has[i]??marked().includes(c.id)).map(c=>c.id);
}

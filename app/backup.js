/** One backup file for all courses. Each course's own store.js builds and merges its part, so the rules stay the course's. */
const store=c=>import(`/${c.id}/js/store.js`);
const KIND='coursily-backup';
export const warm=all=>all.forEach(c=>store(c).catch(()=>{}));
export async function exportAll(all){
  const courses={};
  for(const c of all) courses[c.id]=(await store(c)).exportData();
  return new File([JSON.stringify({kind:KIND,version:1,exportedAt:new Date().toISOString(),courses})],
    `coursily-${new Date().toLocaleDateString('en-CA')}.json`,{type:'application/json'});
}
/** Returns how many records changed, and the names of the courses that could not take their part. */
export async function importAll(all,text){
  const d=JSON.parse(text);
  if(d?.kind!==KIND||d.version!==1||typeof d.courses!=='object'||!d.courses) throw Error('format');
  let n=0;const failed=[];
  for(const c of all){
    if(!Object.hasOwn(d.courses,c.id)) continue;
    try{n+=(await store(c)).importData(d.courses[c.id])}catch{failed.push(c.name)}
  }
  return {n,failed};
}

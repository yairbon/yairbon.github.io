/** Reads what each course keeps on this device. Nothing here writes to a course's storage. */
const DAY=864e5;
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
/** Whole calendar days until t, on the clock of the device (the same rule the courses use). */
const daysTo=t=>Math.round((new Date(t).setHours(0,0,0,0)-new Date().setHours(0,0,0,0))/DAY);
/** Days to the exam, mistakes due today, and whether a question was left in the middle. */
export function today(c){
  if(!c.store) return {exam:null,due:0,open:false};
  const s=read(c.store+'v1'),d=s?.settings?.exam;
  const days=/^\d{4}-\d\d-\d\d$/.test(d)?daysTo(d+'T00:00'):null;
  return {exam:days!==null&&days>=0?days:null,
    due:Object.values(s?.errors||{}).filter(e=>e?.status==='open'&&daysTo(e.due)<=0).length,
    open:!!read(c.store+'last')?.id};
}
/** true or false by whether the course holds questions; null when the browser cannot tell without creating the database. */
export async function hasQuestions(c){
  if(!c.db||!indexedDB.databases) return null;
  try{
    // Opening a database that does not exist would create it empty, and the course would then never set it up.
    if(!(await indexedDB.databases()).some(x=>x.name===c.db)) return false;
    return await new Promise((ok,no)=>{const r=indexedDB.open(c.db);r.onerror=()=>no(r.error);
      r.onsuccess=()=>{const d=r.result,done=v=>{d.close();ok(v)};
        if(!d.objectStoreNames.contains('kv')) return done(false);
        const q=d.transaction('kv').objectStore('kv').count('pack');q.onsuccess=()=>done(q.result>0);q.onerror=()=>done(null)}});
  }catch{return null}
}

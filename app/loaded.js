const DONE='hub.loaded';
/** Courses whose questions were loaded through load.html on this device. */
export const loaded=()=>{try{const v=JSON.parse(localStorage.getItem(DONE));return Array.isArray(v)?v:[]}catch{return []}};
export const markLoaded=id=>{try{localStorage.setItem(DONE,JSON.stringify([...new Set([...loaded(),id])]))}catch{}};

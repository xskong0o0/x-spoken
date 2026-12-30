/* Private data port. Guest state lives only in this browser.
   Records have stable keys and fields. Cloud adapter implements the same API. */
window.SpokenPersonal = (() => {
  const KEY = "x-spoken-v2-guest";
  const oldKey = "x-spoken-v1";
  const validKey = id => /^[a-zA-Z0-9_-]{1,80}$/.test(id);
  const empty = () => ({learned:false,note:"",saved:{},answers:{},attempts:0});
  function cleanRecord(r) {
    if (!r || typeof r !== "object") return empty();
    const maps = (v, type) => Object.fromEntries(Object.entries(v||{}).filter(([k,val]) => validKey(k) && typeof val === type));
    return {learned:!!r.learned,note:typeof r.note==="string"?r.note.slice(0,30000):"",saved:maps(r.saved,"boolean"),answers:Object.fromEntries(Object.entries(maps(r.answers,"string")).map(([k,v])=>[k,v.slice(0,30000)])),attempts:Number.isSafeInteger(r.attempts)&&r.attempts>=0?r.attempts:0};
  }
  function cleanAll(obj) { return Object.fromEntries(Object.entries(obj||{}).filter(([k])=>validKey(k)).map(([k,v])=>[k,cleanRecord(v)])); }
  function readGuest() {
    try {
      const current = localStorage.getItem(KEY);
      if (current) return cleanAll(JSON.parse(current));
      const old = JSON.parse(localStorage.getItem(oldKey)||"null");
      if (!old) return {};
      const result = {};
      const ensure = id => result[id] ||= empty();
      for (const id of old.done||[]) if(validKey(id)) ensure(id).learned = true;
      for (const [id,note] of Object.entries(old.notes||{})) if(validKey(id)) ensure(id).note=String(note);
      for (const k of old.saved||[]) {
        const [id,kind,index] = String(k).split(":");
        if(validKey(id)&&/^[vs]$/.test(kind)&&/^\d+$/.test(index)) ensure(id).saved[kind==="s"?"s0":"v"+index]=true;
      }
      localStorage.setItem(KEY,JSON.stringify(result)); return result;
    } catch (e) { return {}; }
  }
  let guest=readGuest(), data=guest, cloud=null, cloudUser=null, unsubscribe=null, ready=true;
  const listeners=new Set();
  const emit = () => listeners.forEach(fn=>fn());
  function subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn)}
  function get(id){return data[id]||empty()}
  function all(){return structuredClone(data)}
  async function patch(id,fields){
    if(!validKey(id))throw Error("Invalid record");
    if(!ready)throw Error("Personal data is still loading");
    if(cloudUser){await cloud.patch(cloudUser.uid,id,fields);return}
    const next={...guest,[id]:cleanRecord({...get(id),...fields})};
    localStorage.setItem(KEY,JSON.stringify(next));guest=next;data=guest;emit();
  }
  // With cloud enabled, never copy guest data automatically into an account.
  function connect(adapter,onStatus) {
    cloud=adapter;
    adapter.observeUser(user=>{
      unsubscribe?.();unsubscribe=null;cloudUser=user;ready=!user;data=user?{}:guest;emit();
      onStatus?.(user?"loading":"guest",user);
      if(user)unsubscribe=adapter.observeRecords(user.uid,records=>{if(cloudUser?.uid!==user.uid)return;data=cleanAll(records);ready=true;onStatus?.("cloud",user);emit()},err=>{if(cloudUser?.uid!==user.uid)return;ready=false;onStatus?.("error",user,err);emit()});
    });
  }
  async function importGuest(raw) {
    if(cloudUser)throw Error("Back up or restore guest data while signed out.");
    if(raw?.format!=="x-spoken-personal-v2" || !raw.records || typeof raw.records!=="object")throw Error("Invalid backup");
    const next=cleanAll(raw.records);localStorage.setItem(KEY,JSON.stringify(next));guest=next;data=guest;emit();
  }
  return {get,all,patch,subscribe,connect,importGuest,guestBackup:()=>({format:"x-spoken-personal-v2",records:structuredClone(guest)}),backup:()=>({format:"x-spoken-personal-v2",records:all()}),isCloud:()=>!!cloudUser,isReady:()=>ready};
})();

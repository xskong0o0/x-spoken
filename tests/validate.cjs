const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,".."),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
const cat=read("content/catalog.json"),entries=cat.groups.flatMap(g=>g.topics),bank=read("content/expressions.json");
assert.equal(cat.groups.length,12);assert.equal(entries.length,96);assert.equal(new Set(entries.map(t=>t.id)).size,96);
for(const entry of entries){const t=read(entry.file);assert.equal(t.id,entry.id);assert.equal(t.status,entry.status);assert(t.vocab.length>=3);assert(t.expressions.length>=1);assert(t.practice.length>=1);assert.equal(new Set(t.expressions.map(x=>x.id)).size,t.expressions.length);assert.equal(new Set(t.practice.map(x=>x.id)).size,t.practice.length)}
const edu=read("content/topics/t49.json");assert.equal(edu.status,"model");assert.equal(new Set(edu.expressions.map(e=>e.depth+"/"+e.context)).size,12);assert.equal(entries.filter(x=>x.status==="model").length,1);assert.equal(bank.length,16);
const storage={"x-spoken-v1":JSON.stringify({done:["t49"],notes:{t49:"Previous note"},saved:["t49:v0","t49:s:0"]})};
// Correct v1 saved keys use t49:v:0.
storage["x-spoken-v1"]=JSON.stringify({done:["t49"],notes:{t49:"Previous note"},saved:["t49:v:0","t49:s:0"]});
const elements={},handlers={},windowHandlers={};
const mockEl=id=>elements[id]??={id,innerHTML:"",textContent:"",value:"",style:{},classList:{add(){},remove(){},toggle(){return false}},setAttribute(){},addEventListener(type,fn){handlers[id+":"+type]=fn},click(){},focus(){},setSelectionRange(){}};
const context=vm.createContext({window:{scrollTo(){},addEventListener:(type,fn)=>windowHandlers[type]=fn},document:{getElementById:mockEl,querySelector:mockEl,body:mockEl("body"),activeElement:mockEl("body"),addEventListener:(type,fn)=>handlers["doc:"+type]=fn},localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},structuredClone,location:{hash:"#explore"},console,setTimeout,clearTimeout,setInterval,clearInterval,navigator:{},URL,Blob,confirm:()=>true});
const bundle={"content/catalog.json":cat,"content/expressions.json":bank};for(const e of entries)bundle[e.file]=read(e.file);context.window.X_SPOKEN_EMBEDDED=bundle;
const run=file=>vm.runInContext(fs.readFileSync(path.join(root,file),"utf8"),context);
const tick=()=>new Promise(r=>setTimeout(r,10));
(async()=>{
 for(const file of ["js/config.js","js/content.js","js/personal.js","js/firebase.js","js/app.js"])run(file);
 await tick();const P=context.window.SpokenPersonal;assert.equal(P.get("t49").note,"Previous note");assert.equal(P.get("t49").learned,true);assert.equal(P.get("t49").saved.v0,true);
 assert(elements.main.innerHTML.includes("Topic universe"));assert(elements.main.innerHTML.includes("Science &amp; Technology"));assert(elements.main.innerHTML.includes("12 domains"));
 const route=async hash=>{context.location.hash=hash;await windowHandlers.hashchange();await tick()};
 const act=async(action,extras={})=>{await handlers["doc:click"]({target:{closest:()=>({dataset:{action,...extras}})}});await tick()};
 await route("#lesson/t49");assert(elements.main.innerHTML.includes("Education"));assert(elements["lesson-body"].innerHTML.includes("critical thinking"));
 await act("tab",{value:"expression"});assert(elements["lesson-body"].innerHTML.includes("Education helps people gain knowledge"));
 await act("depth",{value:"intellectual"});assert(elements["lesson-body"].innerHTML.includes("intellectual autonomy"));
 await act("context",{value:"academic"});assert(elements["lesson-body"].innerHTML.includes("underlying capacity to generalise"));
 await act("tab",{value:"knowledge"});assert(elements["lesson-body"].innerHTML.includes("Assessment and motivation"));
 await act("tab",{value:"perspective"});mockEl("note").value="A new perspective";await act("save-note",{record:"t49"});assert.equal(P.get("t49").note,"A new perspective");
 await route("#practice/t49");assert(elements["lesson-body"].innerHTML.includes("What should education achieve"));mockEl("answer").value="My own answer";await act("save-answer",{record:"t49",item:"p1"});assert.equal(P.get("t49").answers.p1,"My own answer");
 await route("#topics/g7");assert(elements.main.innerHTML.includes("Education"));
 await route("#expressions");assert(elements.main.innerHTML.includes("The main reason is that"));
 await act("save",{record:"bank",item:"f01"});assert.equal(P.get("bank").saved.f01,true);
 await route("#recall");assert(elements.main.innerHTML.includes("Active recall"));await act("recall-flip");assert(elements.main.innerHTML.includes("From my perspective"));
 await route("#listen");assert(elements.main.innerHTML.includes("Play lesson"));
 await route("#review");assert(elements.main.innerHTML.includes("A new perspective"));assert(elements.main.innerHTML.includes("My own answer"));assert(elements.main.innerHTML.includes("From my perspective"));
 const backup=P.backup();assert.equal(backup.format,"x-spoken-personal-v2");await P.importGuest(backup);assert.equal(P.get("t49").attempts,1);
 let authObserver,recordsObserver,writes=[];P.connect({observeUser:cb=>authObserver=cb,observeRecords:(uid,cb)=>{recordsObserver=cb;return()=>{}},patch:async(uid,id,fields)=>writes.push({uid,id,fields})});
 authObserver({uid:"u1",email:"sample@example.com"});assert.equal(P.isCloud(),true);assert.equal(P.get("t49").note,"");recordsObserver({t49:{note:"cloud note"}});assert.equal(P.get("t49").note,"cloud note");await P.patch("t49",{note:"cloud edit"});assert.equal(writes[0].uid,"u1");assert(storage["x-spoken-v2-guest"].includes("A new perspective"));authObserver(null);assert.equal(P.get("t49").note,"A new perspective");
 console.log("PASS: 96 public topics; Education matrix; 16 expression patterns; network; route rendering; level/context switching; notes; practice; saved expressions; recall; listening; review; v1 migration; backup; guest/cloud isolation (mock).");
})().catch(err=>{console.error(err);process.exitCode=1});

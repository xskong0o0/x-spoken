(() => {
"use strict";
const $=id=>document.getElementById(id);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cn=(v,block=false)=>v?'<span class="cn'+(block?' block':'')+'">'+esc(v)+'</span>':"";
const attr=esc;
const C=window.SpokenContent,P=window.SpokenPersonal;
let catalog,entries=[],byId=new Map(),expressionBank=[],topicCache=new Map(),routeToken=0,priority="all",search="",selectedDepth="everyday",selectedContext="everyday",selectedPrompt=0,activeTopic=null,activeTab="vocabulary",activePage="explore",cloud=null,accountState="guest",accountUser=null,accountError="",toastTimer,practiceTimer=null,seconds=60,recorder=null,recordStream=null,recordURL=null,recordChunks=[],recordSession=0,listenToken=0,listening=false,listenTopicId="t49",recallIndex=0,recallBack=false;
const nav=[["explore","Explore","探索"],["topics","Topics","话题"],["expressions","Expressions","表达"],["practice","Practice","练习"],["listen","Listen","随身听"],["recall","Recall","主动回忆"],["review","My Learning","我的学习"],["account","Account","账户"]];
const tabs=[["vocabulary","Vocabulary","词汇"],["knowledge","Knowledge","知识"],["expression","Expression","表达"],["practice","Practice","练习"],["perspective","My Perspective","我的观点"]];
const depths=[["everyday","L1 · Everyday","日常"],["analytical","L2 · Analytical","分析"],["intellectual","L3 · Intellectual","深度"]];
const contexts=[["everyday","Everyday","日常"],["professional","Professional","职业"],["academic","Academic","学术"],["intellectual","Intellectual","思想"]];
const priorities=[["all","All"],["core","Core"],["essential","Essential"],["extended","Extended"],["specialised","Specialised"]];
let chinese=false;try{chinese=localStorage.getItem("x-spoken-cn")==="true"}catch(e){}
function setCN(v){chinese=v;document.body.classList.toggle("show-cn",v);$("cn-switch").setAttribute("aria-pressed",String(v));try{localStorage.setItem("x-spoken-cn",String(v))}catch(e){}}
function toast(msg){$("toast").textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").textContent="",3500)}
function heading(title,secondary="",right=""){return '<div class="page-head"><div><h1>'+title+'</h1>'+(secondary?'<p class="small">'+secondary+'</p>':'')+'</div>'+right+'</div>'}
function btn(label,action,attrs="",cls="muted-action"){return '<button class="'+cls+'" data-action="'+action+'" '+attrs+'>'+label+'</button>'}
function link(label,hash,cls=""){return '<a class="'+cls+'" href="#'+attr(hash)+'">'+label+'</a>'}
function searchBox(){return '<label class="search-line"><span class="quiet" aria-hidden="true">⌕</span><input id="search" aria-label="Search knowledge" placeholder="Search..." value="'+attr(search)+'"></label>'}
function options(values,kind,selected){return values.map(([id,label,zh])=>btn(esc(label)+' '+cn(zh),kind,'data-value="'+id+'" aria-pressed="'+(selected===id)+'" ',selected===id?'active':'')).join("")}
function renderNav(){
 $("navigation").innerHTML=nav.map(([route,name,zh])=>'<a class="'+(activePage===route||activePage==="lesson"&&route==="topics"?"active":"")+'" href="#'+route+'">'+name+' '+cn(zh,"block")+'</a>').join("")+'<a href="https://xskong0o0.github.io/x-lexicon/" target="_blank" rel="noopener">X Lexicon ↗</a>';
 $("account-link").textContent=accountState==="cloud"?"Account · Connected":accountUser?"Account · Loading":"Account";
}
function mobileMapHtml(){return '<div class="mobile-network"><div class="mobile-center">'+link("Explore","topics")+'<div class="small">'+entries.length+' topics</div></div><div class="mobile-branches">'+catalog.groups.map(g=>'<a href="#topics/'+g.id+'" class="mobile-node">'+esc(g.name)+' '+cn(g.cn,true)+'<span class="small">'+g.topics.length+' topics</span></a>').join("")+'</div></div>'}
function mapHtml(){
 const n=catalog.groups.length,half=Math.ceil(n/2),height=Math.max(500,half*68+40),cy=height/2,W=1100;let paths="",nodes="";
 catalog.groups.forEach((g,i)=>{const left=i<half,y=43+(i%half)*(height-86)/Math.max(1,half-1),x=left?325:775,tx=x+(left?-17:17),side=left?-1:1,anchor=left?"end":"start";
 paths+='<path class="branch" data-branch="'+g.id+'" d="M550 '+cy+' C'+(550+side*115)+' '+cy+' '+(x-side*95)+' '+y+' '+x+' '+y+'"/>';
 nodes+='<a class="node" data-node="'+g.id+'" href="#topics/'+g.id+'" tabindex="0" aria-label="'+attr(g.name)+'"><circle cx="'+x+'" cy="'+y+'" r="3.5" fill="#777"/><text x="'+tx+'" y="'+(y-3)+'" text-anchor="'+anchor+'" font-size="24">'+esc(g.name)+'</text><text x="'+tx+'" y="'+(y+15)+'" text-anchor="'+anchor+'" class="sub">'+g.topics.length+' topics</text><text x="'+tx+'" y="'+(y+31)+'" text-anchor="'+anchor+'" class="sub cn">'+esc(g.cn)+'</text></a>';
 });
 return mobileMapHtml()+'<div class="map-viewport"><svg class="network-map" viewBox="0 0 '+W+' '+height+'" role="group" aria-label="Topic knowledge network">'+paths+'<circle cx="550" cy="'+cy+'" r="67" fill="white"/><circle cx="550" cy="'+cy+'" r="65" fill="none" stroke="#e5e5e5" stroke-width=".6"/><a class="node" href="#topics" aria-label="Browse all topics"><text class="center" x="550" y="'+(cy-3)+'" text-anchor="middle">Explore</text><text class="sub" x="550" y="'+(cy+20)+'" text-anchor="middle">'+entries.length+' topics</text></a>'+nodes+'</svg></div>'
}
function renderExplore(){
 $("main").innerHTML='<div class="explore-heading"><div><h1>Topic universe '+cn("话题知识网络")+'</h1><p class="small">Think deeply. Speak freely.</p></div>'+searchBox()+'</div><div id="explore-body">'+mapHtml()+'<div class="map-footer"><span>'+catalog.groups.length+' domains · '+entries.length+' topics · '+entries.filter(t=>t.status==="model"||t.status==="intensive").length+' intensive topics</span><div class="actions">'+link("Start with Education","lesson/t49","text-link")+" "+link("Core topics","topics/core")+" "+link("Browse all topics →","topics")+'</div></div></div>';
}
function matches(t,q){return (t.name+" "+t.cn+" "+t.groupName).toLowerCase().includes(q.toLowerCase())}
function itemsHtml(filterGroup,q,prio){
 let out="";
 for(const g of catalog.groups){
  if(filterGroup&&filterGroup!==g.id)continue;
  const list=g.topics.map(t=>byId.get(t.id)).filter(t=>matches(t,q)&&(prio==="all"||t.priority===prio));
  if(!list.length)continue;
  out+='<section class="topic-group"><h2>'+esc(g.name)+' '+cn(g.cn,true)+'</h2>'+list.map(t=>'<a class="topic-item '+(P.get(t.id).learned?"learned":"")+'" href="#lesson/'+t.id+'"><span class="marker">'+(P.get(t.id).learned?"✓":"·")+'</span><span class="label">'+esc(t.name)+' '+cn(t.cn,true)+'</span><span class="priority">'+(t.status==="model"||t.status==="intensive"?"Core · intensive":esc(t.priority))+'</span></a>').join("")+'</section>';
 }
 return out?'<div class="topic-grid">'+out+'</div>':'<p class="no-data">No matching topics.</p>'
}
function renderTopics(groupId){
 if(groupId==="core")groupId=undefined;
 const group=catalog.groups.find(g=>g.id===groupId);
 $("main").innerHTML=heading(group?esc(group.name)+" "+cn(group.cn):"Topics "+cn("话题"),group?group.topics.length+' topics':'Explore the public knowledge base.',searchBox())+'<div class="filter-line">'+options(priorities,"priority",priority)+(group?link("All domains","topics","text-link"):"")+'</div><div id="topic-results">'+itemsHtml(groupId,search,priority)+'</div><p class="preview-label">Core / Essential are editorial learning priorities, not measured corpus frequency. Core intensive topics contain a complete 3 × 4 expression matrix.</p>';
}
async function loadTopic(id){if(!byId.has(id))throw Error("Topic not found");if(!topicCache.has(id))topicCache.set(id,await C.topic(byId.get(id)));return topicCache.get(id)}
function saveControl(topicId,itemId){let saved=!!P.get(topicId).saved[itemId];return btn(saved?"Saved ✓":"Save","save",'data-record="'+topicId+'" data-item="'+itemId+'" aria-pressed="'+saved+'"','icon-action'+(saved?" saved":""))}
function speechControl(text){return btn("Listen","speak",'data-text="'+attr(text)+'"',"icon-action")}
function renderLesson(){
 const t=activeTopic,entry=byId.get(t.id),rec=P.get(t.id);
 $("main").innerHTML='<article class="reading"><div class="lesson-head"><div class="spread"><div class="eyebrow">'+link(esc(entry.groupName),"topics/"+entry.groupId)+' / '+esc(entry.priority)+'</div>'+btn(rec.learned?"Learned ✓":"Mark learned","learned",'data-record="'+t.id+'"',"muted-action")+'</div><h1>'+esc(t.name)+' '+cn(t.cn,true)+'</h1>'+(t.status==="model"||t.status==="intensive"?'<p class="preview-label">Core intensive · complete expression matrix and extended answer</p>':'')+'<nav class="lesson-tabs" aria-label="Lesson modules">'+tabs.map(([id,label,zh])=>btn(label+' '+cn(zh),"tab",'data-value="'+id+'" aria-pressed="'+(activeTab===id)+'"',activeTab===id?"active":"")).join("")+'</nav></div><div id="lesson-body"></div><div class="division spread">'+link("← All topics","topics","small")+link("Next topic →","lesson/"+entries[(entries.findIndex(e=>e.id===t.id)+1)%entries.length].id,"small")+'</div></article>';
 renderLessonBody();
}
function renderLessonBody(){
 const t=activeTopic,rec=P.get(t.id),target=$("lesson-body");
 if(!target)return;
 if(activeTab==="vocabulary"){
  target.innerHTML='<div class="filter-line">'+options(priorities,"priority",priority)+'</div>'+t.vocab.map((v,i)=>({v,i})).filter(({v})=>priority==="all"||v.priority===priority).map(({v,i})=>'<div class="flat-row"><div><div class="word">'+esc(v.en)+' '+cn(v.cn,true)+'</div></div><div class="hidden-tools"><span class="small">'+esc(v.priority)+'</span>'+speechControl(v.en)+saveControl(t.id,"v"+i)+'</div></div>').join("")+'<p class="preview-label">Vocabulary and collocations · select a priority to focus.</p>';
 }else if(activeTab==="knowledge"){
  target.innerHTML=t.knowledge?.length?t.knowledge.map(k=>'<div class="knowledge-entry"><h2>'+esc(k.title)+'</h2><p>'+esc(k.en)+'</p>'+cn(k.cn,true)+'</div>').join(""):'<p class="no-data">Background knowledge will be added to this topic.</p>';
 }else if(activeTab==="expression"){
  const list=t.expressions.filter(v=>v.depth===selectedDepth&&v.context===selectedContext).sort((a,b)=>(a.format==="model-answer")-(b.format==="model-answer")||(a.id==="s0")-(b.id==="s0"));
  const coverage=new Set(t.expressions.map(v=>v.depth+"/"+v.context)).size;
  target.innerHTML='<div class="selector"><span class="selector-label">Depth</span>'+options(depths,"depth",selectedDepth)+'</div><div class="selector"><span class="selector-label">Context</span>'+options(contexts,"context",selectedContext)+'</div><p class="preview-label">'+coverage+' / 12 authored combinations'+(coverage<12?' · Selection adjusts to an available combination.':'')+'</p><div class="division" style="padding-top:6px">'+(list.length?list.map(v=>'<div class="lesson-text">'+(v.format==="model-answer"?'<div class="eyebrow">Extended model answer '+cn('完整回答范例')+'</div>':'')+'<p class="expression">'+esc(v.en)+'</p>'+cn(v.cn,true)+'<div class="hidden-tools">'+speechControl(v.en)+saveControl(t.id,v.id)+btn("Copy","copy",'data-text="'+attr(v.en)+'"',"icon-action")+'</div></div>').join(""):'<p class="no-data">This combination has not been authored yet. Choose another depth or context.</p>')+'</div>';
 }else if(activeTab==="practice"){renderPracticeBody(target,t)}
 else target.innerHTML='<h2>My perspective '+cn("我的思考")+'</h2><p class="small">Your thoughts and expressions stay in your personal learning store.</p><div class="note-space"><label for="note" class="visually-hidden">My perspective</label><textarea id="note" placeholder="What do you think about this topic?">'+esc(rec.note)+'</textarea></div><div class="spread">'+btn("Save perspective","save-note",'data-record="'+t.id+'"',"action")+'<span class="status">'+(P.isCloud()?"Private Firebase account":"Private on this browser")+'</span></div>';
}
function renderPracticeBody(target,t){
 const list=t.practice||[];if(!list.length){target.innerHTML='<p class="no-data">No prompts yet.</p>';return}
 selectedPrompt=Math.max(0,Math.min(selectedPrompt,list.length-1));const q=list[selectedPrompt],rec=P.get(t.id);
 target.innerHTML='<div class="practice-stage"><div class="eyebrow">'+esc(q.type)+' · '+esc(q.context)+' · '+(selectedPrompt+1)+' / '+list.length+'</div><div class="practice-prompt">'+esc(q.en)+'</div>'+cn(q.cn,true)+'<div class="spread"><div class="timer" id="timer">'+formatTime(seconds)+'</div><div class="actions">'+btn("Start 60s","timer")+btn("Record","record")+btn("Stop","stop-record")+'</div></div><p class="status" id="record-status">Recordings are temporary on this device.</p><div id="audio-out"></div><div class="practice-queue">'+list.map((p,i)=>btn(esc(p.en),"prompt",'data-value="'+i+'"',i===selectedPrompt?"active":"")).join("")+'</div></div><div class="division"><h2>My answer '+cn("我的回答")+'</h2><label for="answer" class="visually-hidden">Practice answer</label><textarea id="answer" placeholder="Write or refine your spoken answer...">'+esc(rec.answers[q.id]||"")+'</textarea><div class="spread">'+btn("Save practice","save-answer",'data-record="'+t.id+'" data-item="'+q.id+'"',"action")+'<span class="status">'+rec.attempts+' saved practice attempts</span></div></div>';
 if(recordURL)$("audio-out").innerHTML='<audio controls src="'+attr(recordURL)+'"></audio>';
}
function renderExpressions(){
 const list=expressionBank.filter(x=>(priority==="all"||x.priority===priority)&&(!search||[x.en,x.function,x.cn,x.meaning].join(" ").toLowerCase().includes(search.toLowerCase())));
 $("main").innerHTML='<div class="reading">'+heading("Expressions "+cn("通用表达"),"Reusable language across topics. Curated by utility and transferability.",searchBox())+'<div class="filter-line">'+options(priorities,"priority",priority)+'</div>'+list.map(x=>'<div class="collection-row"><div class="spread"><h2>'+esc(x.function)+' '+cn(x.cn)+'</h2><span class="small">'+esc(x.priority)+'</span></div><div class="flat-row"><div><div class="word">'+esc(x.en)+' '+cn(x.meaning,true)+'</div><p class="small">'+esc(x.example)+'</p>'+cn(x.exampleCN,true)+'</div><div class="hidden-tools">'+speechControl(x.example)+saveControl("bank",x.id)+'</div></div></div>').join("")+(list.length?"":'<p class="no-data">No matching expressions.</p>')+'</div>';
}
async function renderReview(token){
 const records=P.all();const selected=Object.entries(records).filter(([id,r])=>id!=="bank"&&byId.has(id)&&(r.learned||r.note||Object.values(r.saved).some(Boolean)||Object.values(r.answers).some(v=>v.trim())));
 const learned=selected.filter(([id,r])=>r.learned).length,saved=Object.values(records).reduce((sum,r)=>sum+Object.values(r.saved).filter(Boolean).length,0),attempts=Object.values(records).reduce((sum,r)=>sum+r.attempts,0);
 let body='<div class="reading">'+heading("My Learning "+cn("我的学习"),P.isCloud()?"Private Firebase account":"Private local learning data")+'<div class="review-summary"><div><strong>'+learned+' / '+entries.length+'</strong><span>Topics learned</span></div><div><strong>'+saved+'</strong><span>Saved expressions</span></div><div><strong>'+attempts+'</strong><span>Practice attempts</span></div></div>';
 const bank=expressionBank.filter(e=>records.bank?.saved[e.id]);
 if(bank.length)body+='<section class="division"><h2>Saved expression patterns</h2>'+bank.map(x=>'<div class="flat-row"><div>'+esc(x.en)+' '+cn(x.meaning,true)+'</div>'+saveControl("bank",x.id)+'</div>').join("")+'</section>';
 for(const [id,r] of selected){
  const t=await loadTopic(id),items=Object.entries(r.saved).filter(([,v])=>v).map(([k])=>({k,val:k.startsWith("v")?t.vocab[Number(k.slice(1))]:t.expressions.find(e=>e.id===k)})).filter(x=>x.val);
  body+='<section class="division"><div class="spread"><h2>'+link(esc(t.name),"lesson/"+id)+' '+cn(t.cn)+'</h2>'+(r.learned?'<span class="small">Learned ✓</span>':'')+'</div>'+items.map(x=>'<div class="flat-row"><div>'+esc(x.val.en)+' '+cn(x.val.cn,true)+'</div>'+saveControl(id,x.k)+'</div>').join("")+(r.note?'<p class="small"><strong>Perspective</strong> · '+esc(r.note)+'</p>':'')+Object.entries(r.answers).filter(([,v])=>v.trim()).map(([k,v])=>'<p class="small"><strong>'+esc(t.practice.find(p=>p.id===k)?.en||"Practice")+'</strong><br>'+esc(v)+'</p>').join("")+'</section>';
 }
 if(!selected.length&&!bank.length)body+='<p class="no-data">Save expressions, mark lessons learned or write practice answers to build your personal record.</p>';
 body+='<div class="division"><div class="actions">'+btn("Export private backup","export")+(!P.isCloud()?btn("Import local backup","import"):"")+'</div><input hidden type="file" id="import-file" accept="application/json,.json"></div></div>';
 if(token===routeToken)$("main").innerHTML=body;
}
function stopListen(){listening=false;listenToken++;if("speechSynthesis" in window)speechSynthesis.cancel()}
async function renderListen(){
 const t=await loadTopic(listenTopicId);if(activePage!=="listen")return;
 $("main").innerHTML='<div class="reading">'+heading("Listen "+cn("随身听"),"Listen to public learning materials using your device voice.")+'<div class="selector"><span class="selector-label">Topic</span><select id="listen-topic" aria-label="Listening topic">'+entries.map(e=>'<option value="'+e.id+'" '+(e.id===listenTopicId?"selected":"")+'>'+esc(e.name)+'</option>').join("")+'</select></div><div class="lesson-text"><div class="eyebrow">'+esc(t.name)+'</div><p class="expression">'+esc(t.expressions[0]?.en||t.name)+'</p>'+cn(t.expressions[0]?.cn,true)+'</div><div class="actions">'+btn(listening?"Stop":"Play lesson",listening?"listen-stop":"listen-play","","action")+btn("Next topic","listen-next")+link("Open lesson","lesson/"+t.id,"small")+'</div><p class="status" id="listen-status">'+(listening?"Playing":"Ready")+'</p></div>';
}
async function playLesson(){
 stopListen();if(!("speechSynthesis" in window))return toast("Speech is unavailable in this browser.");
 const t=await loadTopic(listenTopicId);if(activePage!=="listen")return;const token=++listenToken;listening=true;await renderListen();const texts=[t.name,...t.vocab.map(v=>v.en),...t.expressions.filter(v=>v.depth==="everyday").map(v=>v.en)];let i=0;
 function step(){if(!listening||token!==listenToken||activePage!=="listen")return;if(i>=texts.length){listening=false;renderListen();return}let text=texts[i++];if($("listen-status"))$("listen-status").textContent=text;let u=new SpeechSynthesisUtterance(text);u.lang="en-GB";u.rate=.95;u.onend=step;u.onerror=()=>{if(token===listenToken){listening=false;renderListen();toast("Speech could not be played.")}};speechSynthesis.speak(u)}step();
}
function renderRecall(){
 const cards=expressionBank;if(!cards.length)return;const x=cards[recallIndex%cards.length];$("main").innerHTML='<div class="reading">'+heading("Active recall "+cn("主动回忆"),"Review high-value transferable expression patterns.")+'<div class="lesson-text"><div class="eyebrow">'+(recallIndex%cards.length+1)+' / '+cards.length+' · '+esc(x.priority)+'</div><button class="recall-face" data-action="recall-flip" aria-label="Reveal expression"><p class="expression">'+esc(recallBack?x.en:x.function)+'</p>'+cn(recallBack?x.meaning:x.cn,true)+'<span class="small">'+(recallBack?esc(x.example):"Recall the English phrase, then click to reveal.")+'</span></button></div><div class="actions">'+btn("Previous","recall-prev")+btn("Flip","recall-flip","","action")+btn("Next","recall-next")+btn("Random","recall-random")+saveControl("bank",x.id)+'</div></div>';
}
function renderAccount(){
 const configured=!!window.X_SPOKEN_CONFIG?.enabled;
 $("main").innerHTML='<div class="reading">'+heading("Account "+cn("账户"),"Public content stays on GitHub. Your learning data stays private.")+'<div class="division"><h2>'+ (accountState==="cloud"?"Connected to Firebase":accountState==="loading"?"Loading your private records":accountState==="error"?"Cloud data unavailable":"Local learning mode")+'</h2><p class="small">'+(accountUser?esc(accountUser.email||"Authenticated user"):"You can use the project without creating an account.")+'</p>'+(accountError?'<p class="error">'+esc(accountError)+'</p>':'')+'</div>'+(!configured?'<p>Firebase setup is not enabled. The project includes a separate adapter and private Firestore rules. Configure it when you are ready to sync across devices.</p>':cloud&&!accountUser?'<form id="login"><div class="form-line"><label for="email">Email</label><input id="email" type="email" autocomplete="email" required></div><div class="form-line"><label for="password">Password</label><input id="password" type="password" autocomplete="current-password" required></div><div class="actions"><button type="submit" class="action">Sign in</button>'+btn("Reset password","reset")+'</div></form>':accountUser?btn("Sign out","signout","","action"):'<p class="small">Firebase is not ready.</p>')+'<div class="division" style="margin-top:24px"><h2>Data ownership</h2><p class="small">Guest records remain separate from authenticated records. Nothing is uploaded automatically on sign-in. Export guest and account backups independently.</p><div class="actions">'+btn("Export current backup","export")+btn("Export guest backup","export-guest")+'</div></div></div>';
}
function formatTime(n){return Math.floor(n/60)+":"+String(n%60).padStart(2,"0")}
function stopTimer(){clearInterval(practiceTimer);practiceTimer=null;seconds=60}
function startTimer(){stopTimer();if($("timer"))$("timer").textContent=formatTime(seconds);practiceTimer=setInterval(()=>{seconds--;if($("timer"))$("timer").textContent=formatTime(seconds);if(seconds<=0){clearInterval(practiceTimer);practiceTimer=null;toast("Time is up.")}},1000)}
function stopRecording(){if(recorder&&recorder.state==="recording")recorder.stop()}
function clearRecording(){recordSession++;try{stopRecording()}catch(e){}recordStream?.getTracks().forEach(x=>x.stop());recordStream=null;recorder=null;if(recordURL)URL.revokeObjectURL(recordURL);recordURL=null}
async function startRecording(){
 if(recorder&&recorder.state==="recording")return toast("Already recording.");
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return toast("Microphone recording requires a supported HTTPS browser.");
 const session=++recordSession;
 try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});if(session!==recordSession){stream.getTracks().forEach(t=>t.stop());return}recordStream=stream;const r=new MediaRecorder(stream);recorder=r;const chunks=[];r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};r.onstop=()=>{stream.getTracks().forEach(t=>t.stop());if(session!==recordSession)return;recordURL&&URL.revokeObjectURL(recordURL);recordURL=URL.createObjectURL(new Blob(chunks,{type:r.mimeType||"audio/webm"}));if($("audio-out"))$("audio-out").innerHTML='<audio controls src="'+attr(recordURL)+'"></audio>';if($("record-status"))$("record-status").textContent="Recording ready for playback."};r.start();if($("record-status"))$("record-status").textContent="Recording…"}catch(e){recordStream?.getTracks().forEach(t=>t.stop());toast("Microphone unavailable or permission denied.")}
}
function speak(text){if(!("speechSynthesis" in window))return toast("Speech is unavailable in this browser.");speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(text);u.lang="en-GB";u.rate=.95;u.onerror=e=>{if(e.error!=="interrupted"&&e.error!=="canceled")toast("Could not play speech on this device.")};speechSynthesis.speak(u)}
function download(data,name){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function getRoute(){const parts=(location.hash.slice(1)||"explore").split("/");return {page:parts[0],id:parts[1]}}
function closePanel(){document.querySelector(".edge-menu").classList.remove("open");document.querySelector(".edge-trigger").setAttribute("aria-expanded","false")}
async function navigate(){
 const token=++routeToken;const r=getRoute();activePage=r.page;closePanel();search="";priority="all";stopTimer();clearRecording();stopListen();if("speechSynthesis" in window)speechSynthesis.cancel();
 try{
  if(r.page==="explore")renderExplore();
  else if(r.page==="topics"){if(r.id==="core")priority="core";renderTopics(r.id)}
  else if(r.page==="expressions")renderExpressions();
  else if(r.page==="lesson"||r.page==="practice"){
   activeTopic=await loadTopic(r.id||"t49");if(token!==routeToken)return;
   activeTab=r.page==="practice"?"practice":(tabs.some(([id])=>id===r.tab)?r.tab:"vocabulary");selectedDepth="everyday";selectedContext="everyday";selectedPrompt=0;renderLesson();
  } else if(r.page==="listen")await renderListen();
  else if(r.page==="recall")renderRecall();
  else if(r.page==="review"){await renderReview(token)}
  else if(r.page==="account")renderAccount();
  else{location.hash="explore";return}
  if(token===routeToken){renderNav();window.scrollTo(0,0)}
 }catch(e){if(token===routeToken)$("main").innerHTML='<p>Unable to load this page. '+esc(e.message)+' '+link("Return to Explore","explore","text-link")+'</p>'}
}
async function refreshAfterWrite(){if(activePage==="review")await renderReview(routeToken);else if(activePage==="lesson"||activePage==="practice")renderLesson();else if(activePage==="expressions")renderExpressions();else if(activePage==="topics")renderTopics(getRoute().id);else if(activePage==="recall")renderRecall()}
document.addEventListener("click",async ev=>{
 const b=ev.target.closest("[data-action]");if(!b)return;const a=b.dataset.action,record=b.dataset.record,item=b.dataset.item,value=b.dataset.value;
 try{
  if(a==="priority"){priority=value;if(activePage==="topics")renderTopics(getRoute().id);else if(activePage==="expressions")renderExpressions();else renderLessonBody()}
  else if(a==="tab"){if(activeTab==="practice"){stopTimer();clearRecording()}activeTab=value;priority="all";renderLesson()}
  else if(a==="depth"){selectedDepth=value;if(activeTopic&&!activeTopic.expressions.some(e=>e.depth===selectedDepth&&e.context===selectedContext)){selectedContext=activeTopic.expressions.find(e=>e.depth===selectedDepth)?.context||"everyday"}renderLessonBody()}
  else if(a==="context"){selectedContext=value;if(activeTopic&&!activeTopic.expressions.some(e=>e.depth===selectedDepth&&e.context===selectedContext)){selectedDepth=activeTopic.expressions.find(e=>e.context===selectedContext)?.depth||"everyday"}renderLessonBody()}
  else if(a==="prompt"){stopTimer();clearRecording();selectedPrompt=Number(value);renderLessonBody()}
  else if(a==="save"){const r=P.get(record);await P.patch(record,{saved:{...r.saved,[item]:!r.saved[item]}});toast(r.saved[item]?"Removed":"Saved");await refreshAfterWrite()}
  else if(a==="learned"){await P.patch(record,{learned:!P.get(record).learned});await refreshAfterWrite()}
  else if(a==="save-note"){await P.patch(record,{note:$("note").value});toast("Perspective saved.")}
  else if(a==="save-answer"){const r=P.get(record),answer=$("answer").value;if(!answer.trim())return toast("Write an answer first.");await P.patch(record,{answers:{...r.answers,[item]:answer},attempts:r.attempts+1});toast("Practice saved.");if($("lesson-body")&&activeTab==="practice")renderLessonBody()}
  else if(a==="listen-play")await playLesson();
  else if(a==="listen-stop"){stopListen();await renderListen()}
  else if(a==="listen-next"){stopListen();listenTopicId=entries[(entries.findIndex(t=>t.id===listenTopicId)+1)%entries.length].id;await renderListen()}
  else if(a==="recall-flip"){recallBack=!recallBack;renderRecall()}
  else if(a==="recall-next"||a==="recall-prev"||a==="recall-random"){recallIndex=a==="recall-random"?Math.floor(Math.random()*expressionBank.length):(recallIndex+(a==="recall-next"?1:-1)+expressionBank.length)%expressionBank.length;recallBack=false;renderRecall()}
  else if(a==="speak"){speak(b.dataset.text)}
  else if(a==="copy"){await navigator.clipboard.writeText(b.dataset.text);toast("Copied.")}
  else if(a==="timer")startTimer();
  else if(a==="record")startRecording();
  else if(a==="stop-record")stopRecording();
  else if(a==="export")download(P.backup(),"x-spoken-private-backup.json");
  else if(a==="export-guest")download(P.guestBackup(),"x-spoken-guest-backup.json");
  else if(a==="import")$("import-file")?.click();
  else if(a==="signout")await cloud.signOut();
  else if(a==="reset"){const email=$("email").value;if(!email)return toast("Enter your email first.");await cloud.reset(email);toast("Password reset requested.")}
 }catch(e){toast(e.message||"Action could not be completed.")}
});
document.addEventListener("input",ev=>{
 if(ev.target.id!=="search")return;search=ev.target.value;
 if(activePage==="explore"){$("explore-body").innerHTML=search?'<div class="search-results">'+itemsHtml(null,search,"all")+'</div>':mapHtml()+'<div class="map-footer"><span>'+entries.length+' topics</span>'+link("Browse all topics →","topics")+'</div>'}
 else if(activePage==="topics"){$("topic-results").innerHTML=itemsHtml(getRoute().id==="core"?null:getRoute().id,search,priority)}
 else if(activePage==="expressions"){const pos=ev.target.selectionStart;renderExpressions();$("search").focus();$("search").setSelectionRange(pos,pos)}
});
document.addEventListener("submit",async ev=>{if(ev.target.id!=="login")return;ev.preventDefault();try{await cloud.signIn($("email").value,$("password").value)}catch(e){toast(e.message)}});
document.addEventListener("change",async ev=>{if(ev.target.id==="listen-topic"){stopListen();listenTopicId=ev.target.value;await renderListen();return}if(ev.target.id!=="import-file")return;const file=ev.target.files[0];if(!file)return;try{const backup=JSON.parse(await file.text());if(confirm("Replace local learning data with this backup?")){await P.importGuest(backup);toast("Backup restored.");await renderReview(routeToken)}}catch(e){toast(e.message)}});
document.querySelector(".edge-trigger").addEventListener("click",()=>{const el=document.querySelector(".edge-menu"),open=el.classList.toggle("open");document.querySelector(".edge-trigger").setAttribute("aria-expanded",String(open));});
document.addEventListener("keydown",ev=>{if(ev.key==="Escape")closePanel()});
$("cn-switch").addEventListener("click",()=>setCN(!chinese));setCN(chinese);
window.addEventListener("hashchange",navigate);
P.subscribe(()=>{if(activePage==="review")renderReview(routeToken);else if(activePage==="topics"&&!search)renderTopics(getRoute().id);else if(activePage==="account")renderAccount();else if((activePage==="lesson"||activePage==="practice")&&activeTopic&&!["note","answer"].includes(document.activeElement?.id))renderLesson()});
async function initialize(){
 try{
  [catalog,expressionBank]=await Promise.all([C.catalog(),C.expressions()]);
  entries=catalog.groups.flatMap(g=>g.topics.map(t=>({...t,groupName:g.name,groupId:g.id})));byId=new Map(entries.map(t=>[t.id,t]));await navigate();
  try{cloud=await window.SpokenFirebase.initialize(window.X_SPOKEN_CONFIG||{});if(cloud)P.connect(cloud,(status,user,error)=>{accountState=status;accountUser=user;accountError=error?.message||"";renderNav();if(activePage==="account")renderAccount()})}catch(e){accountState="error";accountError=e.message; if(activePage==="account")renderAccount()}
 }catch(e){$("main").innerHTML='<p>Content could not be loaded. Open the project using GitHub Pages or a local web server. '+esc(e.message)+'</p>'}
}
initialize();
})();

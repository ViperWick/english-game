(() => {
"use strict";
const app=document.getElementById("app"), audio=document.getElementById("audio");
const KEY="eg_exam_training_v1";
let store={version:1,modules:{},items:{},days:{}};
try{
 const s=JSON.parse(localStorage.getItem(KEY)||"null");
 if(s&&typeof s==="object"){
   store=Object.assign(store,s);
   for(const k of ["modules","items","days"]) if(!store[k]||typeof store[k]!=="object")store[k]={};
 }
}catch(e){}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(store));}catch(e){}}
let manifest=[], data={}, session=null, token=0, timers=[], intervals=[];
const desc={
 part2:"聽問句，避開陷阱回答",
 part34:"先看 3 題，再聽音檔",
 linked:"聽懂快速連在一起的音",
 reading:"限時掃讀，抓答案句",
 unknown:"3 秒決定跳過或猜方向",
 vocab:"商業、辦公、製造、旅遊"
};
const dailyPlan={part2:4,part34:2,linked:4,reading:1,unknown:4,vocab:10};

function h(tag,cls,text,...children){
 const e=document.createElement(tag);
 if(cls)e.className=cls;
 if(text!==undefined&&text!==null)e.textContent=text;
 for(const c of children.flat())if(c!==null&&c!==undefined&&c!==false)e.append(c);
 return e;
}
function btn(text,fn,cls="btn"){
 const b=h("button",cls,text);b.type="button";b.addEventListener("click",fn);return b;
}
function clear(){
 token++;
 timers.forEach(clearTimeout);intervals.forEach(clearInterval);
 timers=[];intervals=[];
 audio.pause();audio.onended=null;audio.onerror=null;
}
function later(fn,ms){const t=token;const id=setTimeout(()=>{if(t===token)fn();},ms);timers.push(id);return id;}
function every(fn,ms=200){const t=token;const id=setInterval(()=>{if(t!==token){clearInterval(id);return;}fn();},ms);intervals.push(id);return id;}
function mount(...nodes){
 app.replaceChildren(...nodes);
 app.classList.toggle("narrow",!!session && !(nodes[0]&&nodes[0].classList.contains("wide")));
 window.scrollTo(0,0);
}
const fmt=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0");};
const sec=ms=>(ms/1000).toFixed(1)+" 秒";
const L=i=>"ABCD"[i]||String(i+1);
function dayKey(d=new Date()){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function modInfo(id){return manifest.find(m=>m.id===id);}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function plain(s){return String(s||"").replace(/\[\[([\s\S]*?)\]\]|\{\{([\s\S]*?)\}\}/g,(m,a,b)=>a!==undefined?a:b);}
function ik(mod,it){return mod+":"+it.id;}

async function load(){
 const r=await fetch("data/manifest.json",{cache:"no-cache"});
 if(!r.ok)throw new Error("無法載入清單");
 manifest=(await r.json()).modules;
 await Promise.all(manifest.map(async m=>{
   const x=await fetch(m.file+"?v="+m.version,{cache:"no-cache"});
   if(!x.ok)throw new Error("無法載入 "+m.title);
   data[m.id]=(await x.json()).items;
 }));
}

function hub(){
 clear();session=null;
 const today=store.days[dayKey()]||{n:0,correct:0};
 const hero=h("section","hero",null,
   h("div",null,null,h("h1",null,"🎯 考試模式特訓"),h("p",null,"抓重點・用技巧・快速作答")),
   btn("⏱️ 今日 15 分鐘",startDaily,"btn white"));
 const grid=h("div","grid");
 for(const m of manifest){
   const items=data[m.id]||[];
   const seen=items.filter(it=>store.items[ik(m.id,it)]).length;
   const st=store.modules[m.id];
   const b=btn("",()=>startModule(m.id),"mod");
   b.dataset.module=m.id;
   b.append(h("span","icon",m.icon),h("b",null,m.title),h("span","desc",desc[m.id]||""),
     h("span","small sub",`已練 ${seen}/${items.length}`+(st&&st.n?` · 正確率 ${Math.round(st.correct/st.n*100)}%`:"")));
   const bar=h("div","bar",null,h("i"));bar.firstChild.style.width=(items.length?seen/items.length*100:0)+"%";
   b.append(bar);grid.append(b);
 }
 const dash=btn("📊 查看學習進度",dashboard,"btn full");
 dash.style.marginTop="16px";
 mount(hero,h("p","sub small",`今天已作答 ${today.n} 題`),grid,dash);
}

function pick(mod,n){
 const items=data[mod]||[];
 const unseen=shuffle(items.filter(it=>!store.items[ik(mod,it)]));
 const seen=items.filter(it=>store.items[ik(mod,it)]);
 // Prioritize previously incorrect items, then the least recently practiced.
 seen.sort((a,b)=>{
   const x=store.items[ik(mod,a)],y=store.items[ik(mod,b)];
   if(!!x.lastWrong!==!!y.lastWrong)return x.lastWrong?-1:1;
   return (x.last||0)-(y.last||0);
 });
 return unseen.concat(seen).slice(0,n).map(item=>({mod,item}));
}
function startModule(mod){
 const n={part2:10,part34:2,linked:10,reading:2,unknown:10,vocab:15}[mod]||10;
 begin(pick(mod,n),modInfo(mod).title,false);
}
function startDaily(){
 const groups={};
 for(const m of manifest)groups[m.id]=pick(m.id,dailyPlan[m.id]||3);
 // Interleave modules, keeping longer listening and reading sets spaced apart.
 const order=["vocab","part2","linked","part34","unknown","reading","vocab","part2","linked","part34","unknown","reading","vocab","part2","linked","unknown","vocab"];
 const out=[];
 const ids=manifest.map(m=>m.id);
 let remaining=true;
 while(remaining){
   remaining=false;
   for(const id of order.concat(ids)){
     if(groups[id]&&groups[id].length){
       // Take a small chunk so the session doesn't switch after every single item.
       const chunk=id==="vocab"?5:id==="part2"||id==="linked"||id==="unknown"?2:1;
       out.push(...groups[id].splice(0,chunk));
     }
   }
   remaining=ids.some(id=>groups[id].length);
 }
 begin(out,"今日 15 分鐘",true);
}
function begin(queue,title,daily){
 clear();
 if(!queue.length){hub();return;}
 session={queue,index:0,title,daily,started:Date.now(),results:[],ended:false};
 renderItem();
}

function shell(mod,timer){
 const m=modInfo(mod);
 const bar=h("div","bar",null,h("i"));
 bar.firstChild.style.width=(session.index/session.queue.length*100)+"%";
 const top=h("div","sessionbar",null,
   btn("✕",()=>{if(session && session.results.length)finish();else hub();},"topbtn"),
   h("span","tag",m.icon+" "+m.title),bar,
   h("span","small sub",`${session.index+1}/${session.queue.length}`));
 top.firstChild.setAttribute("aria-label","結束練習");
 if(timer)top.append(timer);
 const frag=[top];
 if(session.daily){
   const d=h("div","small sub");d.style.cssText="text-align:right;margin:-6px 0 8px";
   const update=()=>{
     const left=900-(Date.now()-session.started)/1000;
     d.textContent=left>0?"今日練習剩餘 "+fmt(left):"⏰ 已滿 15 分鐘，完成這題後可以結束";
     d.style.color=left>0?"":"#fbbf24";
   };
   update();every(update,1000);frag.push(d);
 }
 return frag;
}

let audioState=null;
function playAudio(item,rate=1,from=0,to=null){
 if(!item||!item.audio)return;
 const src=item.audio+"?v="+(item.audioVersion||"");
 const start=()=>{
   try{audio.currentTime=from;}catch(e){}
   audio.defaultPlaybackRate=rate;audio.playbackRate=rate;
   audioState={item,to,rate};
   const p=audio.play();
   if(p&&p.catch)p.catch(err=>{
     if(err.name!=="AbortError"){
       const s=document.getElementById("audioStatus");
       if(s)s.textContent="請按 🔊 播放";
     }
   });
 };
 if(audio.getAttribute("data-src")!==src){
   audio.pause();
   audio.setAttribute("src",src);audio.setAttribute("data-src",src);
   audio.load();
   const t=token;
   audio.addEventListener("loadedmetadata",()=>{if(t===token&&audio.getAttribute("data-src")===src)start();},{once:true});
 }else start();
}
audio.addEventListener("timeupdate",()=>{
 if(audioState&&audioState.to!==null&&audio.currentTime>=audioState.to){
   audio.pause();audioState.to=null;
 }
});

function audioControls(item,onPlay){
 const replay=btn("🔊 重播 1x",()=>{playAudio(item,1);if(onPlay)onPlay();},"btn");
 const slow=btn("🐢 0.75x 慢速重播",()=>{playAudio(item,.75);if(onPlay)onPlay();},"btn");
 slow.dataset.action="slow";replay.dataset.action="replay";
 return h("div","row center",null,replay,slow);
}

function optionButton(text,i,fn,hidden=false){
 const b=h("button","opt",null,hidden?h("span",null,L(i)): [h("span","letter",L(i)),h("span",null,text)].flat());
 b.type="button";b.dataset.option=i;
 b.addEventListener("click",fn);
 return b;
}

function renderMarkup(markup,evidence=null,rare=[]){
 const text=plain(markup);
 const styles=new Array(text.length).fill("");
 if(evidence!==null){
   styles.fill("filler");
   let p=text.indexOf(evidence);
   if(evidence&&p>=0)for(let i=p;i<p+evidence.length;i++)styles[i]="key";
 }else{
   const re=/\[\[([\s\S]*?)\]\]|\{\{([\s\S]*?)\}\}/g;
   let last=0,pos=0,m;
   while((m=re.exec(markup))){
     pos+=m.index-last;
     const content=m[1]!==undefined?m[1]:m[2];
     for(let i=0;i<content.length;i++)styles[pos+i]=m[1]!==undefined?"key":"filler";
     pos+=content.length;last=re.lastIndex;
   }
 }
 // Insert rare-word annotations without breaking the underlying text.
 const rareAt=new Map();
 for(const r of rare){
   let p=text.indexOf(r.word);
   while(p>=0){rareAt.set(p,r);p=text.indexOf(r.word,p+r.word.length);}
 }
 const frag=document.createDocumentFragment();
 let i=0;
 const wrap=(s,st)=>{
   if(st==="key")return h("mark",null,s);
   if(st==="filler")return h("span","filler",s);
   return document.createTextNode(s);
 };
 while(i<text.length){
   if(rareAt.has(i)){
     const r=rareAt.get(i);
     frag.append(wrap(r.word,styles[i]));
     const tag=h("span","rareTag "+r.tag,r.tag==="skip"?"可跳過":"關鍵字，要猜方向");
     frag.append(tag);i+=r.word.length;continue;
   }
   let j=i+1;
   while(j<text.length&&styles[j]===styles[i]&&!rareAt.has(j))j++;
   frag.append(wrap(text.slice(i,j),styles[i]));i=j;
 }
 return frag;
}
function legend(){return h("div","legend",null,h("mark",null,"關鍵句"),h("span","filler","灰色＝可略過的內容"));}

function tips(q,chosen){
 const trapText=q.trap!==undefined&&q.options[q.trap]!==undefined?`${L(q.trap)}. ${q.options[q.trap]}`:"";
 return h("div","tips",null,
   h("div","tip fast",null,h("b",null,"⚡ 最快解法"),h("div",null,q.technique)),
   trapText?h("div","tip trap",null,h("b",null,"🪤 陷阱選項"),h("div",null,trapText),q.trapType?h("div","small sub",q.trapType):null):null);
}

function record(mod,it,results,elapsed){
 const n=results.length;
 const st=store.modules[mod]||(store.modules[mod]={n:0,correct:0,time:0});
 const day=store.days[dayKey()]||(store.days[dayKey()]={n:0,correct:0});
 // Avoid counting extremely long interruptions as normal answering time.
 const total=Math.min(Math.max(elapsed,0),10*60*1000);
 for(const ok of results){
   st.n++;st.time+=total/n;day.n++;
   if(ok){st.correct++;day.correct++;}
   session.results.push({mod,ok});
 }
 const key=ik(mod,it), old=store.items[key]||{seen:0};
 store.items[key]={seen:old.seen+1,last:Date.now(),lastWrong:results.some(x=>!x)};
 const keys=Object.keys(store.days).sort();
 while(keys.length>90)delete store.days[keys.shift()];
 persist();
}

function nextButton(){
 const last=session.index>=session.queue.length-1;
 const over=session.daily&&(Date.now()-session.started)>=900000;
 const box=h("div",null);
 box.style.marginTop="14px";
 const b=btn(last||over?"查看本次結果":"下一題 →",()=>{
   if(last||over)finish();
   else{session.index++;renderItem();}
 },"btn primary full");
 b.id="next";box.append(b);return b;
}

let current=null;
function renderItem(){
 clear();
 const {mod,item}=session.queue[currentIndex()];
 current={mod,item,start:Date.now(),answered:false};
 if(mod==="part34")return renderSet();
 if(mod==="reading")return renderReading();
 if(mod==="unknown")return renderUnknown();
 return renderSingle();
}
function currentIndex(){return session.index;}

function renderSingle(){
 const c=current,{mod,item}=c;
 const listening=mod==="part2"||mod==="linked";
 const content=h("section","card");
 const nodes=shell(mod);
 if(listening){
   content.append(h("div","audioBox",null,h("div","sound",mod==="part2"?"🎧":"🔗"),
     h("div","q",item.question),h("div","small sub",null)));
   content.querySelector(".audioBox .small").id="audioStatus";
   content.querySelector(".audioBox").lastChild.textContent="請仔細聽";
   content.querySelector(".audioBox").append(h("div",null,null));
   const ac=audioControls(item);ac.style.marginTop="14px";
   content.querySelector(".audioBox").append(ac);
 }else if(mod==="vocab"){
   content.append(h("div","tag",item.category),h("div","bigWord",item.word),h("div","sub",item.question));
   content.lastChild.style.textAlign="center";
 }else content.append(h("div","q",item.question));
 const opts=h("div",item.hideOptions?"options letters":"options");
 item.options.forEach((o,i)=>opts.append(optionButton(o,i,()=>answer(i),item.hideOptions)));
 let target=10;
 const timer=h("span","timer","0:00");
 nodes[0].append(timer);
 every(()=>{
   if(!c.answered)timer.textContent=fmt(Math.floor((Date.now()-c.start)/1000));
 });
 function answer(i){
   if(c.answered)return;
   c.answered=true;c.choice=i;
   audio.pause();
   const ok=i===item.answer;
   record(mod,item,[ok],Date.now()-c.start);
   reviewSingle(c);
 }
 content.append(opts);c.choose=answer;
 mount(...nodes,content);
 if(listening){
   audio.onended=()=>{const s=document.getElementById("audioStatus");if(s)s.textContent="選擇你的答案";};
   later(()=>playAudio(item,1),200);
 }
}

function reviewSingle(c){
 const {mod,item}=c,ok=c.choice===item.answer;
 const nodes=shell(mod);
 const head=h("section","card",null,
   h("div","result "+(ok?"ok":"bad"),ok?"✅ 答對了":"❌ 再記一次"),
   h("div","small sub",`正確答案 ${L(item.answer)}. ${item.options[item.answer]}`));
 if(item.audio){
   const body=h("section","card",null,legend());
   item.script.forEach((line,idx)=>{
     const txt=h("div","txt");txt.append(renderMarkup(line.text));
     if(line.option!==undefined)txt.prepend(document.createTextNode(L(line.option)+". "));
     body.append(h("div","line",null,txt,
       btn("▶",()=>playAudio(item,1,line.start||0,line.end??null),"mini")));
   });
   if(!ok)body.append(h("p","small sub",`你的選擇：${L(c.choice)}. ${item.options[c.choice]}`));
   if(item.pattern)body.append(h("div","pair",null,h("b",null,"🔗 連音"),h("span",null,item.pattern)));
   const ac=audioControls(item);ac.style.marginTop="12px";body.append(ac);
   head.append(h("p",null,item.explain),tips(item,c.choice));
   mount(...nodes,head,body,nextButton());
 }else{
   const body=h("section","card",null,h("div","bigWord",item.word||"",),legend());
   const ex=h("div","passage");
   // Highlight the vocabulary word inside the example phrase.
   const example=item.example||"";
   const stem=(item.word||"").split(" ")[0];
   let idx=example.toLowerCase().indexOf((item.word||"").toLowerCase());
   let len=(item.word||"").length;
   if(idx<0&&stem){
      const candidates=[stem,stem.replace(/s$/,""),stem+"d",stem+"ed",stem+"s"];
      for(const x of candidates){idx=example.toLowerCase().indexOf(x.toLowerCase());if(idx>=0){len=x.length;break;}}
   }
   if(idx>=0)ex.append(h("span","filler",example.slice(0,idx)),h("mark",null,example.slice(idx,idx+len)),h("span","filler",example.slice(idx+len)));
   else ex.append(h("mark",null,example));
   body.append(ex);
   const opts=h("div","options");
   item.options.forEach((o,i)=>{
     const b=optionButton(o,i,()=>{});b.disabled=true;
     if(i===item.answer)b.classList.add("correct");
     else if(i===c.choice)b.classList.add("wrong");
     opts.append(b);
   });
   body.append(opts,h("p",null,item.explain),tips(item,c.choice));
   mount(...nodes,head,body,nextButton());
 }
}

function questionBlocks(item,choices,disabled=false){
 const blocks=[];
 item.questions.forEach((q,qi)=>{
   const card=h("section","card question",null,h("div","q",(qi+1)+". "+q.question));
   card.firstChild.style.marginTop="0";
   const opts=h("div","options");
   q.options.forEach((o,i)=>{
     const b=optionButton(o,i,()=>{
       choices[qi]=i;
       opts.querySelectorAll(".opt").forEach((x,j)=>x.classList.toggle("selected",j===i));
       if(card.onChange)card.onChange();
     });
     b.disabled=disabled;opts.append(b);
   });
   opts.style.marginBottom="0";card.append(opts);blocks.push(card);
 });
 return blocks;
}

function renderSet(){
 const c=current,{item}=c;
 c.choices=[null,null,null];
 const timer=h("span","timer","👀 10");
 const nodes=shell(c.mod,timer);
 const status=h("div","card",null,h("h2",null,"👀 先看題目，記住關鍵字"));
 const startBtn=btn("▶ 立即播放",start,"btn full");
 status.append(startBtn);
 const blocks=questionBlocks(item,c.choices,true);
 const submit=btn("送出答案",()=>submitSet(c),"btn primary full");
 submit.id="submit";submit.disabled=true;
 let began=false,ended=false;
 const previewEnd=Date.now()+10000;
 function update(){
   submit.disabled=!(ended&&c.choices.every(x=>x!==null));
 }
 blocks.forEach(b=>b.onChange=update);
 const pi=every(()=>{
   if(began){clearInterval(pi);return;}
   const left=(previewEnd-Date.now())/1000;
   timer.textContent="👀 "+Math.max(0,Math.ceil(left));
   if(left<=0)start();
 });
 function start(){
   if(began)return;began=true;clearInterval(pi);
   timer.textContent="🎧";
   status.replaceChildren(h("h2",null,"🎧 播放中｜可以邊聽邊作答"));
   blocks.forEach(b=>b.querySelectorAll(".opt").forEach(o=>o.disabled=false));
   const ac=audioControls(item);status.append(ac);
   audio.onended=()=>{
     ended=true;
     status.firstChild.textContent="✍️ 選擇答案並送出";
     timer.textContent="✍️";update();
   };
   audio.onerror=()=>{
     ended=true;status.firstChild.textContent="音檔播放失敗，請重試";update();
   };
   c.audioStart();
 }
 c.audioStart=()=>playAudio(item,1);
 mount(...nodes,status,...blocks,submit);
}

function submitSet(c){
 if(c.answered)return;c.answered=true;
 audio.pause();
 record(c.mod,c.item,c.item.questions.map((q,i)=>q.answer===c.choices[i]),Date.now()-c.start);
 reviewSet(c,0);
}

function renderReading(){
 const c=current,{item}=c;
 c.choices=item.questions.map(()=>null);
 const preview=h("section","card",null,h("h2",null,"👀 先看題目，記住要找什麼"));
 item.questions.forEach((q,i)=>{
   preview.append(h("div","q",(i+1)+". "+q.question));
   preview.append(h("div","small sub",q.options.map((o,j)=>L(j)+". "+o).join("　")));
 });
 const start=btn(`⏱️ 開始閱讀（${item.timeLimit||90} 秒）`,()=>startReading(c),"btn primary full");
 start.id="startReading";start.style.marginTop="18px";preview.append(start);
 mount(...shell(c.mod),preview);
}
function startReading(c){
 clear();
 const {item}=c;
 c.start=Date.now();
 const limit=item.timeLimit||90,end=Date.now()+limit*1000;
 const timer=h("span","timer",fmt(limit));timer.id="countdown";
 const nodes=shell(c.mod,timer);
 const passage=h("section","card passage",null,h("h2",null,item.title));
 item.passage.forEach(p=>passage.append(h("p",null,plain(p))));
 const blocks=questionBlocks(item,c.choices);
 const submit=btn("送出答案",()=>submitSet(c),"btn primary full");
 submit.id="submit";submit.disabled=true;
 blocks.forEach(b=>b.onChange=()=>{submit.disabled=!c.choices.every(x=>x!==null);});
 mount(...nodes,passage,...blocks,submit);
 const tick=()=>{
   if(c.answered)return;
   const left=(end-Date.now())/1000;
   timer.textContent="⏱️ "+fmt(left);
   timer.classList.toggle("low",left<=15);
   if(left<=0)submitSet(c);
 };
 tick();every(tick,250);
}

function reviewSet(c,selected){
 clear();
 const {item,mod}=c;
 const q=item.questions[selected];
 const correctCount=item.questions.filter((x,i)=>x.answer===c.choices[i]).length;
 const nav=h("div","qnav");
 item.questions.forEach((x,i)=>{
   const ok=c.choices[i]===x.answer;
   const b=btn(`${ok?"✅":"❌"} 第 ${i+1} 題`,()=>reviewSet(c,i),"btn"+(i===selected?" primary":""));
   b.style.flex="1";nav.append(b);
 });
 const ok=c.choices[selected]===q.answer;
 const summary=h("section","card",null,
   h("div","small sub",`${item.title||""} · 答對 ${correctCount}/${item.questions.length}`),
   h("div","q",(selected+1)+". "+q.question),
   h("div","result "+(ok?"ok":"bad"),(ok?"✅ ":"❌ ")+L(q.answer)+". "+q.options[q.answer]));
 if(!ok)summary.append(h("div","small sub",c.choices[selected]===null?"未作答":`你的選擇：${L(c.choices[selected])}. ${q.options[c.choices[selected]]}`));
 const pair=h("div","pair",null,h("b",null,"🔁 同義改寫"),h("span",null,q.paraphrase.heard),h("span",null,"→"),h("span",null,q.paraphrase.question));
 // Use shorter arrows without the extra filled appearance.
 pair.children[2].style.background="transparent";
 summary.append(pair,tips(q,c.choices[selected]));

 const body=h("section","card passage",null,legend());
 if(mod==="part34"){
   item.script.forEach((line,idx)=>{
     const hit=plain(line.text).includes(q.evidence);
     const txt=h("div","txt");txt.append(renderMarkup(line.text,hit?q.evidence:""));
     const voiceGender=/Emma|Hollie|Natasha|Clara|Jenny|Aria/.test(line.voice)?"女":"男";
     body.append(h("div","line",null,h("span","speaker",line.speaker||String(idx+1)),txt,
       btn("▶",()=>playAudio(item,1,line.start||0,line.end??null),"mini")));
     void voiceGender;
   });
   const ac=audioControls(item);ac.style.marginTop="12px";body.append(ac);
 }else{
   item.passage.forEach(p=>{
     const el=h("p");el.append(renderMarkup(p,plain(p).includes(q.evidence)?q.evidence:"",item.rare||[]));body.append(el);
   });
   const list=h("div","rareList");
   (item.rare||[]).forEach(r=>list.append(h("div","rareItem",null,h("b",null,r.word+" "),document.createTextNode(r.meaning+" "),
      h("span","rareTag "+r.tag,r.tag==="skip"?"可跳過":"關鍵字，要猜方向"))));
   body.append(list);
 }
 mount(...shell(mod),nav,summary,body,nextButton());
}

function renderUnknown(){
 const c=current,{item}=c;
 const timer=h("span","timer","3");timer.id="countdown";
 const nodes=shell(c.mod,timer);
 const sentence=h("div","sentence");
 const parts=item.sentence.split("["+item.word+"]");
 sentence.append(document.createTextNode(parts[0]),h("span","unknown",item.word),document.createTextNode(parts.slice(1).join("")));
 const card=h("section","card",null,h("div","small sub","先看問題"),h("div","q",item.question),sentence);
 const stage=h("section","card");
 let decided=false;
 const end=Date.now()+3000;
 const choose=(d)=>{
   if(decided)return;decided=true;clearInterval(iv);
   c.decision=d;c.decisionTime=Date.now()-c.start;
   timer.textContent="➡️";timer.classList.remove("low");
   stage.replaceChildren(h("h2",null,d==="timeout"?"⏰ 時間到！接著判斷方向":`接著猜「${item.word}」的方向`));
   if(d!=="timeout")stage.replaceChildren(h("h2",null,`猜「${item.word}」的方向`));
   const opts=h("div","options");
   item.options.forEach((o,i)=>opts.append(optionButton(o,i,()=>{
     if(c.answered)return;c.answered=true;c.choice=i;
     // The unknown word is central only when the decision is "need".
     // For a skippable word, the speed decision determines correctness;
     // direction is still reviewed as extra practice.
     const ok=c.decision===item.decision && (item.decision==="skip"||i===item.answer);
     record(c.mod,item,[ok],Date.now()-c.start);
     reviewUnknown(c,ok);
   })));
   stage.append(opts);
 };
 stage.append(h("h2",null,"回答問題需要懂這個字嗎？"),
   h("div","choices2",null,
    Object.assign(btn("⏭️ 可跳過",()=>choose("skip"),"btn"),{id:"skip"}),
    Object.assign(btn("🔎 需要判斷",()=>choose("need"),"btn"),{id:"need"})));
 mount(...nodes,card,stage);
 const iv=every(()=>{
   const left=(end-Date.now())/1000;
   timer.textContent=String(Math.max(0,Math.ceil(left)));
   timer.classList.toggle("low",left<=1.5);
   if(left<=0)choose("timeout");
 },100);
}

function reviewUnknown(c,ok){
 clear();
 const {item}=c;
 const sentence=h("div","sentence");
 const raw=item.sentence.replace("["+item.word+"]",item.word);
 const clue=item.clue||item.word;
 const p=raw.indexOf(clue);
 if(p>=0)sentence.append(h("span","filler",raw.slice(0,p)),h("mark",null,clue),h("span","filler",raw.slice(p+clue.length)));
 else sentence.append(h("mark",null,raw));
 const dn=d=>d==="skip"?"⏭️ 可跳過":d==="need"?"🔎 需要判斷":"⏰ 時間到";
 const card=h("section","card",null,
   h("div","result "+(ok?"ok":"bad"),ok?"✅ 決策正確":"❌ 看看更快的判斷"),
   h("div","q",item.question),legend(),sentence,
   h("div","pair",null,h("b",null,item.word),h("span","rareTag "+(item.decision==="skip"?"skip":"key"),item.decision==="skip"?"可跳過":"關鍵字，要猜方向"),h("span",null,item.meaning)),
   h("p",null,item.explain),
   h("div","small sub",`你的決策：${dn(c.decision)}　｜　正確決策：${dn(item.decision)}`),
   h("div","small sub",`方向：${item.options[item.answer]}　｜　你選：${item.options[c.choice]}`),
   tips(item,c.choice));
 mount(...shell(c.mod),card,nextButton());
}

function finish(){
 clear();
 const s=session;
 const n=s.results.length,correct=s.results.filter(r=>r.ok).length;
 const card=h("section","card",null,h("div","sound",correct===n&&n?"🏆":"🎉"),
   h("h2",null,s.title+"｜完成"),
   h("div","stats",null,
     h("div","stat",null,h("b",null,`${correct}/${n}`),h("span",null,"答對題數")),
     h("div","stat",null,h("b",null,(n?Math.round(correct/n*100):0)+"%"),h("span",null,"正確率")),
     h("div","stat",null,h("b",null,fmt((Date.now()-s.started)/1000)),h("span",null,"總時間"))));
 card.firstChild.style.textAlign="center";card.children[1].style.textAlign="center";
 card.append(h("div","row",null,btn("🎯 回特訓首頁",hub,"btn primary"),btn("📊 查看進度",dashboard,"btn")));
 session=null;mount(card);
}

function dashboard(){
 clear();session=null;
 let n=0,correct=0,time=0;
 for(const m of manifest){const s=store.modules[m.id];if(s){n+=s.n;correct+=s.correct;time+=s.time;}}
 const stats=h("div","stats",null,
   h("div","stat",null,h("b",null,String(n)),h("span",null,"累計作答")),
   h("div","stat",null,h("b",null,n?Math.round(correct/n*100)+"%":"—"),h("span",null,"正確率")),
   h("div","stat",null,h("b",null,n?sec(time/n):"—"),h("span",null,"平均每題時間")));
 const chart=h("section","card",null,h("h2",null,"各模組表現"));
 const maxTime=Math.max(1000,...manifest.map(m=>{const s=store.modules[m.id];return s&&s.n?s.time/s.n:0;}));
 for(const m of manifest){
   const s=store.modules[m.id]||{n:0,correct:0,time:0};
   const acc=s.n?s.correct/s.n:0,avg=s.n?s.time/s.n:0;
   const a=h("div","bar",null,h("i"));a.firstChild.style.width=(acc*100)+"%";
   if(s.n)a.firstChild.style.background=acc>=.8?"#34d399":acc>=.6?"#60a5fa":"#fb7185";
   const t=h("div","bar timebar",null,h("i"));t.firstChild.style.width=(s.n?Math.max(3,avg/maxTime*100):0)+"%";
   const seen=(data[m.id]||[]).filter(it=>store.items[ik(m.id,it)]).length;
   const row=h("div","dashrow",null,
     h("div","name",null,h("b",null,m.icon+" "+m.title),h("div","small sub",`已練 ${seen}/${(data[m.id]||[]).length}`)),
     h("div","metric",null,h("div","head",null,h("span",null,"正確率"),h("b",null,s.n?Math.round(acc*100)+"%":"—")),a),
     h("div","metric",null,h("div","head",null,h("span",null,"平均時間"),h("b",null,s.n?sec(avg):"—")),t));
   chart.append(row);
 }
 const days=h("div","days");
 const arr=[];
 for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);arr.push(d);}
 const max=Math.max(1,...arr.map(d=>(store.days[dayKey(d)]||{n:0}).n));
 for(const d of arr){
   const v=(store.days[dayKey(d)]||{n:0}).n;
   const bar=h("i");bar.style.height=(v/max*100)+px(); 
   days.append(h("div","day",null,h("span",null,String(v)),bar,h("span",null,`${d.getMonth()+1}/${d.getDate()}`)));
 }
 function px(){return "px";}
 const week=h("section","card",null,h("h2",null,"最近 7 天作答數"),days);
 const reset=btn("清除特訓進度",()=>{
   if(confirm("確定要清除這台瀏覽器中的考試特訓進度嗎？其他練習的進度不會受到影響。")){
     store={version:1,modules:{},items:{},days:{}};persist();dashboard();
   }
 },"topbtn");
 mount(h("h1","wide","📊 學習進度"),stats,chart,week,
   h("div","row",null,h("span","small sub","進度只存在目前這個瀏覽器。"),reset));
}

document.addEventListener("keydown",e=>{
 if(!session||e.ctrlKey||e.metaKey||e.altKey)return;
 if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
 if(e.key==="Enter"){
   const next=document.getElementById("next");
   if(next&&document.activeElement.tagName!=="BUTTON"){e.preventDefault();next.click();}
   return;
 }
 if(current&&current.choose&&!current.answered){
   const k=e.key.toLowerCase();
   const i="1234".includes(k)&&k.length===1?Number(k)-1:"abcd".includes(k)&&k.length===1?"abcd".indexOf(k):-1;
   if(i>=0&&i<current.item.options.length)current.choose(i);
 }
});
document.getElementById("navHub").addEventListener("click",hub);
document.getElementById("navDash").addEventListener("click",dashboard);
load().then(()=>{if(location.hash==="#dashboard")dashboard();else hub();}).catch(e=>{
 app.replaceChildren(h("div","card",null,h("p",null,"載入失敗，請重新整理頁面。"),h("p","small sub",e.message)));
});
})();

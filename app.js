const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{alert("تعذر الحفظ على المتصفح / Could not save")}};
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString("en-CA")};
let users=read("wazen.users",{}),cur=read("wazen.session",null),S,mode=Object.keys(users).length?"in":"up",lang=read("wazen.lang",0),page="home",q=0,game=null,note="",help=0,filter="open";
const L=(a,e)=>lang?e:a;
function load(d={}){
const s={stage:"mid",answers:null,xp:0,log:{},focus:{},best:0,len:25,why:null,timer:null,tasks:[],...d};
s.tasks=s.tasks.map(t=>Array.isArray(t)?{title:t[0],pri:t[2],done:t[3],paid:t[4],due:""}:t);return s}
if(Object.hasOwn(users,cur))S=load(users[cur].data);else cur=null;
const save=()=>{if(cur){users[cur].data=S;write("wazen.users",users)}};
const icon=n=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${{home:"M3 11l9-8 9 8M5 10v11h14V10",plan:"M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1",play:"M7 4l13 8-13 8z",stats:"M5 21V11M12 21V3M19 21v-7",help:"M4 4h16v12H9l-5 4z",me:"M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-9 15-9 16 0"}[n]}"/></svg>`;
const btn=(a,text,v="",cls="")=>`<button type="button" data-a="${a}" data-v="${v}" class="${cls}">${text}</button>`;
const card=(title,body,cls="")=>`<section class="card ${cls}">${title?`<h2>${title}</h2>`:""}${body}</section>`;
const field=(label,attrs)=>`<label>${label}<input ${attrs}></label>`;
const sorted=()=>S.tasks.filter(t=>!t.done).sort((a,b)=>(a.due||"9999").localeCompare(b.due||"9999")||b.pri-a.pri);
function streak(){const on=n=>S.log[day(n)]||S.focus[day(n)];let c=0,i=on(0)?0:-1;while(on(i)){c++;i--}return c}
const minutes=()=>[25,30,45].includes(S.len)?S.len:25;
const clock=()=>{const t=S.timer,ms=!t?minutes()*60000:t.end?Math.max(0,t.end-Date.now()):t.rem,s=Math.ceil(ms/1000);return{text:`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`,p:t?100-ms/(t.min*600):0}};
const PRI=()=>[L("منخفضة","Low"),L("متوسطة","Medium"),L("عالية","High")];
function taskList(list){return list.length?`<ul>${list.map(t=>{const n=S.tasks.indexOf(t),late=!t.done&&t.due&&t.due<day();return`<li class="${t.done?"done":""}">${btn("toggle",t.done?"✓":"",n,"check")}<div><b>${esc(t.title)}</b><small class="${late?"late":""}">${t.subject?esc(t.subject)+" | ":""}${PRI()[t.pri]}${t.due?" | "+(late?L("متأخرة ","Overdue "):"")+t.due:""}</small></div>${btn("del","✕",n,"ghost")}</li>`}).join("")}</ul>`:`<p class="muted">${L("القائمة فاضية. ضيف مهمة من صفحة المهام.","Nothing here. Add a task on the Tasks page.")}</p>`}
const QS=()=>[[L("بتحب تذاكر إمتى؟","When do you like to study?"),[L("الصبح","Morning"),L("بعد الظهر","Afternoon"),L("بالليل","Night")]],[L("إيه أكتر حاجة بتشتتك؟","What distracts you most?"),[L("الموبايل","Phone"),L("الدوشة","Noise"),L("التعب","Tiredness")]],[L("بتأجل المذاكرة قد إيه؟","How often do you delay?"),[L("نادرًا","Rarely"),L("أحيانًا","Sometimes"),L("غالبًا","Often"),L("دايمًا","Always")]]];
const baseTip=()=>[L("ابعد الموبايل لأوضة تانية وقت التركيز.","Leave your phone in another room while focusing."),L("اختار مكان هادي أو استخدم سدادات أذن.","Pick a quiet spot or use earplugs."),L("ابدأ بعد راحة قصيرة، ونام كويس.","Start after a short break and sleep well.")][S.answers?S.answers[1]:0];
const tip=()=>{const a=S.answers;if(!a)return baseTip();return baseTip()+" "+L("وقتك المفضل: ","Your best time: ")+[L("الصبح.","morning."),L("بعد الظهر.","afternoon."),L("بالليل.","night.")][a[0]]+(a[2]>1?" "+L("ولو بتأجل، ابدأ بأصغر مهمة.","If you delay, start with the smallest task."):"")};
const views={
setup(){const stages=[["pri",L("ابتدائي","Primary")],["mid",L("إعدادي","Preparatory")],["sec",L("ثانوي","Secondary")]];
if(q==0)return card(L("اختار مرحلتك","Choose your stage"),`<p class="muted">${L("بتحدد ألوان الموقع ومستوى تمارين الحساب.","Sets the colours and math level.")}</p>`+stages.map(s=>btn("stage",s[1],s[0])).join(""),"narrow");
const [t,o]=QS()[q-1];return card(t,`<progress max="3" value="${q}"></progress>`+o.map((x,i)=>btn("answer",x,i)).join(""),"narrow")},
home(){const c=clock(),next=sorted(),t=S.timer;
return`<h1>${L("أهلًا، ","Hi, ")}${esc(users[cur].name)}</h1><div class="stats">${[[S.xp,L("نقطة","points")],[streak(),L("أيام متتالية","day streak")],[S.focus[day()]||0,L("دقيقة تركيز اليوم","focus min today")]].map(x=>`<div><b>${x[0]}</b><small>${x[1]}</small></div>`).join("")}</div><div class="grid">`+
card(L("جلسة تركيز","Focus session"),`<div class="ring" style="--p:${c.p}"><span id="time">${c.text}</span></div><p class="muted">${tip()}</p>`+(t?btn("pause",t.end?L("إيقاف مؤقت","Pause"):L("كمّل","Resume"),"","main")+btn("reset",L("إلغاء الجلسة","Cancel")):`<div class="row">${[25,30,45].map(m=>btn("len",m+" "+L("دقيقة","min"),m,minutes()==m?"on":"")).join("")}</div>`+btn("start",L("ابدأ","Start")+` ${minutes()} `+L("دقيقة","min"),minutes(),"main")))+
card(L("ابدأ بدول","Do these first"),taskList(next.slice(0,3))+btn("go",L("كل المهام","All tasks"),"plan"))+`</div>`},
plan(){const list=filter=="open"?sorted():S.tasks.filter(t=>t.done);
return`<h1>${L("المهام","Tasks")}</h1><div class="grid">`+card(L("مهمة جديدة","New task"),`<form id="add">${field(L("المهمة","Task"),'name="title" required maxlength="80"')}${field(L("المادة","Subject"),'name="subject" maxlength="30"')}${field(L("موعد التسليم","Due date"),`name="due" type="date" min="${day()}"`)}<label>${L("الأولوية","Priority")}<select name="pri">${PRI().map((p,i)=>`<option value="${i}" ${i==1?"selected":""}>${p}</option>`).join("")}</select></label><button class="main">${L("أضف المهمة","Add task")}</button></form>`)+
card("",`<div class="row">${btn("filter",L("المطلوبة","To do"),"open",filter=="open"?"on":"")}${btn("filter",L("المنتهية","Done"),"done",filter=="done"?"on":"")}</div>`+taskList(list))+`</div>`},
play(){let body;
if(!game)body=`<p>${L("10 أسئلة حساب على قد مرحلتك. كل إجابة صح بنقطة.","10 math questions for your stage. 1 point each.")}</p><p class="muted">${L("أفضل نتيجة","Best")}: ${S.best}/10</p>`+btn("game",L("ابدأ الجولة","Start round"),"","main");
else if(game.n==10)body=`<p class="big">${game.score}/10</p>`+btn("game",L("العب تاني","Play again"),"","main");
else body=`<progress max="10" value="${game.n}"></progress><p class="big" dir="ltr">${game.q}</p><div class="row">${game.o.map(o=>btn("pick",o,o)).join("")}</div>`;
return`<h1>${L("تمرين الحساب","Math practice")}</h1>`+card("",body+`<p role="status">${note}</p>`,"narrow")},
stats(){const week=[-6,-5,-4,-3,-2,-1,0].map(i=>({n:S.log[day(i)]||0,f:S.focus[day(i)]||0,d:new Date(day(i)+"T12:00").toLocaleDateString(lang?"en":"ar-EG",{weekday:"short"})})),top=Math.max(1,...week.map(w=>w.f)),done=S.tasks.filter(t=>t.done).length,total=Object.values(S.focus).reduce((a,b)=>a+b,0);
const badges=[[L("أول مهمة","First task"),done,1],[L("10 مهام","10 tasks"),done,10],[L("100 دقيقة تركيز","100 focus minutes"),total,100],[L("3 أيام ورا بعض","3-day streak"),streak(),3],[L("10 نقاط في التمرين","10 in practice"),S.best,10]];
const why=[[L("مش عارف أبدأ منين","Didn't know where to start"),L("ابدأ بأول مهمة في الرئيسية.","Start with the first task on Home.")],[L("مرهق","Exhausted"),L("خد راحة 10 دقايق وبعدين جلسة قصيرة.","Rest 10 minutes, then do a short session.")],[L("الموبايل","My phone"),L("حطه في أوضة تانية وابدأ دلوقتي.","Put it in another room and start now.")]];
return`<h1>${L("تقدمك","Progress")}</h1><div class="grid">`+card(L("دقائق التركيز، آخر 7 أيام","Focus minutes, last 7 days"),`<div class="chart">${week.map(w=>`<div title="${w.n} ${L("مهام","tasks")}"><small>${w.f}</small><i style="height:${w.f/top*90}px"></i><small>${w.d}</small></div>`).join("")}</div><p class="muted">${L("مهام خلصتها الأسبوع ده","Tasks finished this week")}: ${week.reduce((a,w)=>a+w.n,0)}</p>`)+
card(L("الإنجازات","Badges"),`<ul>${badges.map(([n,v,g])=>`<li class="${v>=g?"got":""}"><div><b>${v>=g?"★":"☆"} ${n}</b><progress max="${g}" value="${Math.min(v,g)}"></progress></div></li>`).join("")}</ul>`)+
card(L("بتأجل ليه النهارده؟","Why are you delaying?"),why.map((w,i)=>btn("why",w[0],i,S.why===i?"on":"")).join("")+(S.why!=null&&why[S.why]?`<p>${why[S.why][1]}</p>`+btn("start",L("ابدأ 5 دقايق","Start 5 minutes"),5,"main"):""))+`</div>`},
help(){const t=sorted()[0],late=sorted().filter(x=>x.due&&x.due<day()).length;
const answers=[t?L("ابدأ بـ: ","Start with: ")+esc(t.title):L("مفيش مهام مطلوبة. ضيف مهمة الأول.","No open tasks. Add one first."),L(`المهام المطلوبة: ${sorted().length}، المتأخرة منها: ${late}.`,`${sorted().length} open tasks, ${late} overdue.`),tip()+" "+L(`مدة جلستك ${minutes()} دقيقة.`,`Your session is ${minutes()} minutes.`)];
return`<h1>${L("مساعد المذاكرة","Study helper")}</h1>`+card("",`<p class="muted">${L("ردود مبنية على مهامك وإجاباتك، مش ذكاء اصطناعي.","Answers come from your tasks and choices, not AI.")}</p>`+[L("أبدأ بإيه؟","What should I start with?"),L("وضعي إيه؟","Where do I stand?"),L("أركز إزاي؟","How do I focus?")].map((x,i)=>btn("help",x,i,help==i?"on":"")).join("")+`<p class="answer">${answers[help]}</p>`,"narrow")},
me(){return`<h1>${L("حسابي","Account")}</h1>`+card(esc(users[cur].name),btn("lang",L("English","العربية"))+btn("redo",L("تغيير المرحلة وإجابات الأسئلة","Change stage and answers"))+btn("logout",L("تسجيل الخروج","Log out"),"","main")+btn("remove",L("حذف الحساب","Delete account"),"","ghost"),"narrow")}
};
function auth(){const up=mode=="up";return card("",`<div class="logo">${L("وازن","WAZEN")}</div><p class="muted">${L("رتّب مهامك، ركّز، وتابع تقدمك.","Plan tasks, focus, track progress.")}</p><h2>${up?L("حساب جديد","Create account"):L("تسجيل الدخول","Log in")}</h2><form id="auth">${field(L("اسمك","Your name"),'name="user" required minlength="2" maxlength="30" autocomplete="username"')}${field(L("كلمة السر","Password"),'name="pass" type="password" required minlength="4" autocomplete="current-password"')}<p class="late" role="alert">${note}</p><button class="main">${up?L("إنشاء الحساب","Create account"):L("دخول","Log in")}</button></form>${btn("mode",up?L("عندي حساب","I have an account"):L("اعمل حساب جديد","New account"),"","ghost")}${btn("lang",L("English","العربية"),"","ghost")}<small class="muted">${L("الحساب محفوظ على هذا الجهاز فقط.","Saved on this device only.")}</small>`,"narrow auth")}
function draw(){
document.documentElement.lang=lang?"en":"ar";document.documentElement.dir=lang?"ltr":"rtl";
const setup=cur&&!S.answers;document.body.className=cur?S.stage:"mid";
$("#view").innerHTML=!cur?auth():views[setup?"setup":page]();
$("#nav").hidden=!cur||setup;
$("#nav").innerHTML=`<strong>${L("وازن","WAZEN")}</strong>`+[["home","الرئيسية","Home"],["plan","المهام","Tasks"],["play","تمرين","Practice"],["stats","تقدمي","Progress"],["help","المساعد","Helper"],["me","حسابي","Account"]].map(([k,a,e])=>btn("go",icon(k)+`<span>${L(a,e)}</span>`,k,page==k?"on":"")).join("")}
function question(){const r=n=>2+Math.floor(Math.random()*n),a=r(11),b=r(9);
[game.q,game.v]=S.stage=="pri"?[`${a} + ${b}`,a+b]:S.stage=="mid"?[`${a} × ${b}`,a*b]:[`${a}x + ${b} = ${a*b+b}`,b];
game.o=[game.v,game.v+1+r(3),game.v-1].sort(()=>Math.random()-.5)}
const acts={
go:v=>{page=v;game=null;help=0},mode:()=>mode=mode=="up"?"in":"up",lang:()=>{lang^=1;write("wazen.lang",lang)},
stage:v=>{S.stage=v;q=1;S.draft=[]},answer:v=>{S.draft.push(+v);if(++q>3){S.answers=S.draft;delete S.draft;q=0;page="home"}},redo:()=>{S.answers=null;q=0},
toggle:v=>{const t=S.tasks[v];t.done=!t.done;if(t.done&&!t.paid){t.paid=1;S.xp+=20;S.log[day()]=(S.log[day()]||0)+1}},
del:v=>{if(confirm(L("تمسح المهمة؟","Delete task?")))S.tasks.splice(v,1)},filter:v=>filter=v,
len:v=>S.len=+v,start:v=>{if(S.timer&&!confirm(L("تبدأ جلسة جديدة بدل الحالية؟","Replace the current session?")))return;S.timer={min:+v,end:Date.now()+v*60000};page="home"},
pause:()=>{const t=S.timer;if(t.end){t.rem=Math.max(0,t.end-Date.now());t.end=0}else t.end=Date.now()+t.rem},reset:()=>S.timer=null,
game:()=>{game={n:0,score:0};question()},
pick:v=>{const ok=+v==game.v;note=ok?L("صح!","Correct!"):L("الإجابة: ","Answer: ")+game.v;if(ok){game.score++;S.xp++}if(++game.n<10)question();else S.best=Math.max(S.best,game.score)},
why:v=>S.why=+v,help:v=>help=+v,
logout:()=>{save();cur=null;S=null;mode="in";page="home";q=0;game=null;write("wazen.session",null)},
remove:()=>{if(confirm(L("تحذف الحساب وكل بياناته؟","Delete the account and its data?"))){delete users[cur];write("wazen.users",users);cur=null;acts.logout()}}
};
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b)return;const a=b.dataset.a;if(a!="pick")note="";acts[a](b.dataset.v);save();draw();if(a=="go")scrollTo(0,0)});
document.addEventListener("submit",async e=>{e.preventDefault();const f=new FormData(e.target);
if(e.target.id=="add"){const title=f.get("title").trim();if(!title)return;S.tasks.push({title,subject:f.get("subject").trim(),due:f.get("due"),pri:+f.get("pri"),done:false});filter="open"}
else{const name=f.get("user").trim(),k=name.toLowerCase(),has=Object.hasOwn(users,k);
if(name.length<2||k=="__proto__")note=L("اكتب اسم صحيح.","Enter a valid name.");
else{const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(k+":"+f.get("pass")))),x=>x.toString(16).padStart(2,"0")).join("");
if(mode=="up"&&has)note=L("الاسم ده مسجل قبل كده.","That name is taken.");
else if(mode=="in"&&(!has||users[k].hash!==hash))note=L("الاسم أو كلمة السر غلط.","Wrong name or password.");
else{if(mode=="up")users[k]={name,hash,data:load()};cur=k;S=load(users[k].data);note="";write("wazen.session",k)}}}
save();draw()});
setInterval(()=>{const t=cur&&S.timer;if(!t||!t.end)return;
if(Date.now()>=t.end){S.focus[day()]=(S.focus[day()]||0)+t.min;S.xp+=t.min;S.sessions=(+S.sessions||0)+1;S.long=day();S.timer=null;save();if(page=="home")draw();alert(L("برافو! خلصت الجلسة.","Session complete!"))}
else if($("#time")){const c=clock();$("#time").textContent=c.text;$(".ring").style.setProperty("--p",c.p)}},500);
draw();

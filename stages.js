// تجربة مختلفة لكل مرحلة: ابتدائي (حديقة وبالونات)، إعدادي (رحلة فضاء)، ثانوي (امتحانات وبطاقات)
const owl=`<svg viewBox="0 0 100 110"><path d="M18 30L22 4l20 16h16L78 4l4 26z" fill="#7b4fd1"/><ellipse cx="50" cy="62" rx="38" ry="42" fill="#7b4fd1"/><ellipse cx="50" cy="80" rx="23" ry="21" fill="#ffe3a3"/><g fill="#fff"><circle cx="35" cy="45" r="15"/><circle cx="65" cy="45" r="15"/></g><g class="eyes" fill="#222"><circle cx="37" cy="46" r="7"/><circle cx="63" cy="46" r="7"/></g><path d="M43 58h14l-7 11z" fill="#ff9f1c"/></svg>`;
let say=0,planet=null,flip=false,card_i=0;
function burst(list=S.stage=="pri"?["⭐","🎈","🌸"]:S.stage=="mid"?["✨","🚀","⭐"]:["✓"]){
for(let i=0;i<22;i++){const e=document.createElement("span");e.className="fall";e.textContent=list[i%list.length];e.style.left=Math.random()*94+"%";e.style.animationDelay=Math.random()*.4+"s";document.body.append(e);setTimeout(()=>e.remove(),2400)}}
const heroes={
pri(){const lines=[L("اضغط عليّا يا بطل!","Tap me, champ!"),L("إنت شاطر جدًا!","You're so clever!"),L("اشرب مية وكمّل 💧","Sip some water 💧"),L("كل مهمة بتزرع وردة 🌷","Each task grows a flower 🌷")];
const n=Math.floor(S.xp/20),shown=n&&n%12==0?12:n%12;
return`<div class="hero">${btn("owl",owl,"","owl")}<p class="bubble">${lines[say%4]}</p></div>`+card(L("حديقتي","My garden"),`<div class="garden">${Array.from({length:12},(_,i)=>`<span class="${i<shown?"grown":""}">${i<shown?["🌷","🌻","🌼","🌹"][i%4]:"🌱"}</span>`).join("")}</div><p>${L("فاضل","Only")} ${20-S.xp%20} ${L("نجمة للوردة الجاية","stars to the next flower")}</p>`)},
mid(){const level=Math.floor(S.xp/100),p=S.xp%100,names=[L("القمر","Moon"),L("المريخ","Mars"),L("المشتري","Jupiter"),L("زحل","Saturn"),L("نبتون","Neptune")],sel=planet??level%5;
return card(L("رحلتك في الفضاء","Your space mission")+` | ${L("المستوى","Level")} ${level+1}`,`<div class="space" dir="ltr"><span class="rocket" style="left:${p*.86}%">🚀</span><progress max="100" value="${p}"></progress></div><div class="planets">${names.map((x,i)=>btn("planet",`<i class="p${i}"></i>${x}`,i,sel==i?"on":"")).join("")}</div><p>${sel<level%5?L("وصلت هنا قبل كده ✔","Visited ✔"):sel==level%5?`${L("أنت متجه إليه، فاضل","Heading there:")} ${100-p} ${L("نقطة","XP left")}`:L("لسه مقفول، كمّل مهامك","Locked. Keep going")}</p>`,"mission")},
sec(){const e=S.exam,days=e?Math.round((new Date(e.date)-new Date(day()))/864e5):0,open=sorted().length;
return card(L("العد التنازلي للامتحان","Exam countdown"),e&&days>=0?`<div class="count"><b>${days}</b><div><strong>${esc(e.name)}</strong><br>${L("يوم متبقي","days left")} | ${esc(e.date)}</div></div><p class="muted">${open?L(`علشان تخلص مهامك قبله: ${Math.ceil(open/Math.max(1,days))} مهمة في اليوم.`,`To finish in time: ${Math.ceil(open/Math.max(1,days))} task(s) a day.`):L("مفيش مهام متأخرة عليك.","No open tasks.")}</p>`+btn("noexam",L("تغيير الامتحان","Change exam"),"","ghost"):`<div class="row"><input id="ename" maxlength="40" placeholder="${L("اسم الامتحان","Exam name")}"><input id="edate" type="date" min="${day()}" aria-label="${L("تاريخ الامتحان","Exam date")}"></div>`+btn("exam",L("ابدأ العد","Start countdown"),"","main"))}};
const home0=views.home,setup0=views.setup;
views.home=()=>home0().replace('<div class="stats">',heroes[S.stage]()+'<div class="stats">');
views.setup=()=>q?setup0():`<h1 class="center">${L("إنت في أنهي مرحلة؟","Which stage are you in?")}</h1><div class="grid">${[["pri","🦉",L("ابتدائي","Primary"),L("حديقة بتكبر ولعبة بالونات","A garden and a balloon game")],["mid","🚀",L("إعدادي","Preparatory"),L("رحلة فضاء وتحدي السرعة","Space mission and speed challenge")],["sec","🎓",L("ثانوي","Secondary"),L("عداد امتحانات وبطاقات مراجعة","Exam countdown and flashcards")]].map(([k,i,n,d])=>btn("stage",`<span>${i}</span><b>${n}</b><small>${d}</small>`,k,"choice "+k)).join("")}</div>`;
views.play=()=>{
if(S.stage=="pri")return`<h1>${L("فرقع البالونة الصح 🎈","Pop the right balloon 🎈")}</h1>`+card("",!game||game.n==10?(game?`<p class="big">${game.score}/10 🏆</p>`:`<p class="big">🎈🎈🎈</p>`)+btn("game",L("يلا نلعب","Let's play"),"","main"):`<p class="big" dir="ltr">${game.q} = ?</p><div class="balloons">${game.o.map(o=>btn("pop",o,o,"balloon")).join("")}</div>`,"narrow center")+`<p class="center" role="status">${note}</p>`;
if(S.stage=="mid")return`<h1>${L("تحدي 60 ثانية ⚡","60-second challenge ⚡")}</h1>`+card("",game&&game.end>Date.now()?`<div class="stats"><div><b id="left">${Math.ceil((game.end-Date.now())/1000)}</b><small>${L("ثانية","sec")}</small></div><div><b>${game.score}</b><small>${L("النتيجة","score")}</small></div><div><b>×${game.combo}</b><small>${L("سلسلة","combo")}</small></div></div><p class="big" dir="ltr">${game.q}</p><div class="row">${game.o.map(o=>btn("zap",o,o)).join("")}</div>`:`<p>${game?L("الوقت خلص! نتيجتك","Time! Score")+": "+game.score:L("أجب أكبر عدد. 3 إجابات ورا بعض تدي نقطة زيادة.","Answer as many as you can. Streaks of 3 earn a bonus.")}</p><p class="muted">${L("رقمك القياسي","Best")}: ${+S.speed||0}</p>`+btn("speed",L("ابدأ التحدي","Start"),"","main"),"narrow")+`<p class="center" role="status">${note}</p>`;
const c=Array.isArray(S.cards)?S.cards:[],x=c[card_i%c.length];
return`<h1>${L("بطاقات المراجعة","Flashcards")}</h1><div class="grid">`+card(L("راجع","Review"),x?btn("flip",`<small>${flip?L("الإجابة","Answer"):L("السؤال","Question")}</small>${esc(flip?x.a:x.q)}`,"","flash"+(flip?" back":""))+(flip?`<div class="row">${btn("grade",L("عرفتها","Knew it"),1,"main")}${btn("grade",L("راجعها تاني","Again"),0)}</div>`:`<p class="muted">${L("فكّر في الإجابة ثم اضغط البطاقة.","Think, then tap the card.")}</p>`)+`<p class="muted">${L("متقنة","Mastered")}: ${c.filter(k=>k.ok).length}/${c.length}</p>`+btn("delcard",L("حذف البطاقة","Delete card"),"","ghost"):`<p class="muted">${L("ضيف أول بطاقة: سؤال وإجابته.","Add your first card.")}</p>`)+card(L("بطاقة جديدة","New card"),`<input id="cq" maxlength="140" placeholder="${L("السؤال","Question")}"><input id="ca" maxlength="200" placeholder="${L("الإجابة","Answer")}">`+btn("addcard",L("أضف","Add"),"","main"))+`</div>`};
const toggle0=acts.toggle,v=id=>$(id).value.trim();
Object.assign(acts,{
toggle:n=>{toggle0(n);if(S.tasks[n].done)burst()},
owl:()=>{say++;burst(["⭐","💜"])},planet:n=>planet=+n,
exam:()=>{if(v("#ename")&&v("#edate")>=day())S.exam={name:v("#ename"),date:v("#edate")};else alert(L("اكتب الاسم واختار تاريخ قادم.","Enter a name and a future date."))},noexam:()=>S.exam=null,
pop:n=>{const ok=+n==game.v;acts.pick(n);if(ok)burst(["🎉","⭐"])},
speed:()=>{game={end:Date.now()+60000,score:0,combo:0,n:0};question()},
zap:n=>{if(game.end<=Date.now())return;if(+n==game.v){game.combo++;const g=game.combo%3?1:2;game.score+=g;S.xp+=g;note="✔"}else{game.combo=0;note=L("الإجابة: ","Answer: ")+game.v}S.speed=Math.max(+S.speed||0,game.score);S.best=Math.max(S.best,Math.min(10,game.score));question()},
addcard:()=>{if(v("#cq")&&v("#ca")){S.cards=[...(S.cards||[]),{q:v("#cq"),a:v("#ca")}]}},
flip:()=>flip=!flip,
grade:ok=>{const k=S.cards[card_i%S.cards.length];if(+ok&&!k.ok){S.xp+=5}k.ok=!!+ok;S.best=Math.max(S.best,Math.min(10,S.cards.filter(c=>c.ok).length));card_i++;flip=false},
delcard:()=>{if(confirm(L("تحذف البطاقة؟","Delete card?"))){S.cards.splice(card_i%S.cards.length,1);flip=false}}
});
const draw0=draw;
draw=()=>{draw0();if(!cur||(!S.answers&&!q))document.body.className="";
if(cur){const b=$('#nav [data-v="play"] span');b.textContent=S.stage=="pri"?L("العب","Play"):S.stage=="mid"?L("التحدي","Challenge"):L("البطاقات","Cards")}};
setInterval(()=>{if(!cur||!game?.end||page!="play")return;const s=Math.ceil((game.end-Date.now())/1000);if(s>0&&$("#left"))$("#left").textContent=s;else if($("#left")){save();draw()}},250);
draw();

// الحصص: 40 لكل مادة في كل ترم، مقفولة بالترتيب، مع قسم حصص المدرس
const COUNT=40;
let subj="ar",lesson=0,tab="course",picks=[],order=[],result="";
// الترم الأول: سبتمبر إلى يناير. الثاني: فبراير إلى مايو. الإجازة: مراجعة الترم الثاني
const term=(d=new Date())=>d.getMonth()>=8||d.getMonth()==0?1:2;
const termNow=()=>S.year=="sec-2"?1:term();
const key=()=>`${S.year}-${subj}-t${termNow()}`;
const total=(k=key())=>CONTENT[k]?.length||COUNT;
const doneIn=k=>Math.min(total(k),+S.prog?.[k]||0);
const data=()=>CONTENT[key()]?.[lesson];
const safe=u=>/^https?:\/\//i.test(u||"");
function openLesson(i){lesson=i;picks=[];result="";order=(data()?.quiz||[]).map(q=>[1,2,3].filter(n=>q[n]!=null).sort(()=>Math.random()-.5))}
function pass(){S.prog={...S.prog,[key()]:lesson+1};S.xp+=10;S.log[day()]=(S.log[day()]||0)+1}
function lessonBody(){const d=data(),finished=lesson<doneIn(key());
let h=d?`<p>${esc(d.summary)}</p>${safe(d.video)?`<p><a href="${esc(d.video)}" target="_blank" rel="noopener">${L("▶ فيديو الحصة","▶ Lesson video")}</a></p>`:""}`:`<p class="muted">${L("ملخص وامتحان الحصة دي لسه ما اتضافوش. ذاكرها من الروابط أو من حصة مدرسك.","No summary or exam for this lesson yet. Study from the links or your teacher.")}</p>`;
h+=`<div class="row wrap">${links(subj)}</div>`;
if(finished)return h+`<p class="passed">${L("✓ خلصت الحصة دي","✓ Lesson completed")}</p>`+(lesson+1<total()?btn("lesson",L("الحصة التالية","Next lesson"),lesson+1,"main"):"");
if(!d?.quiz?.length)return h+`<input id="learned" maxlength="200" placeholder="${L("اكتب أهم حاجة اتعلمتها","Write the main thing you learned")}">`+btn("finish",L("خلصت الحصة","Finish lesson"),"","main");
return h+`<h2>${L("امتحان الحصة","Lesson exam")}</h2>`+d.quiz.map((q,i)=>`<fieldset><legend>${esc(q[0])}</legend>${order[i].map(n=>btn("choose",esc(q[n]),i+"-"+n,picks[i]==n?"on":"")).join("")}</fieldset>`).join("")+`<p class="late" role="alert">${result}</p>`+btn("grade_exam",L("سلّم الامتحان","Submit exam"),"","main")}
function courseList(){const n=doneIn(key());
return card(L("الحصص","Lessons")+` (${n}/${total()})`,`<progress max="${total()}" value="${n}"></progress><div class="lessons">${Array.from({length:total()},(_,i)=>`<button type="button" data-a="lesson" data-v="${i}" class="${i<n?"got":""}${i==lesson?" on":""}" ${i>n?"disabled":""}>${i<n?"✓":i>n?"🔒":""} ${i+1}</button>`).join("")}</div>`)+
card(`${L("الحصة","Lesson")} ${lesson+1}${data()?": "+esc(data().title):""}`,lessonBody())}
function teacher(){const k=`${S.year}-${subj}-t${termNow()}`,list=S.teacher?.[k]||[];
return card(L("أضف حصة من مدرسك","Add your teacher's lesson"),`<input id="ttitle" maxlength="80" placeholder="${L("عنوان الحصة","Lesson title")}"><input id="tname" maxlength="40" placeholder="${L("اسم المدرس","Teacher name")}"><input id="tlink" type="url" dir="ltr" placeholder="https://"><input id="tnote" maxlength="300" placeholder="${L("ملاحظات أو واجب","Notes or homework")}">`+btn("addt",L("أضف الحصة","Add lesson"),"","main"))+
card(L("حصص مدرسي","My teacher's lessons"),list.length?list.map((t,i)=>`<article class="res"><small>${L("حصة","Lesson")} ${i+1} ${t.name?"| "+esc(t.name):""}</small><b>${esc(t.title)}</b><p>${esc(t.note||"")}</p>${safe(t.link)?`<a href="${esc(t.link)}" target="_blank" rel="noopener">${L("افتح الحصة","Open lesson")}</a>`:""}${btn("delt",L("حذف","Delete"),i,"ghost")}</article>`).join(""):`<p class="muted">${L("لسه مفيش حصص.","No lessons yet.")}</p>`)}
views.course=()=>`${btn("go",L("رجوع للمواد","Back to subjects"),"library","ghost")}<h1>${SUB[subj][0]} ${L(SUB[subj][1],SUB[subj][2])}</h1><p class="yeartag">${yearName()} | ${S.year=="sec-2"?L("السنة كاملة","Full year"):term()==1?L("الترم الأول","Term 1"):L("الترم الثاني","Term 2")}</p><div class="row">${btn("tab",L("حصص المنهج","Course"),"course",tab=="course"?"on":"")}${btn("tab",L("حصص مدرسي","My teacher"),"teacher",tab=="teacher"?"on":"")}</div><div class="grid">${tab=="course"?courseList():teacher()}</div>`;
const field_=id=>$(id).value.trim();
Object.assign(acts,{
course:k=>{subj=k;tab="course";page="course";openLesson(Math.min(total(`${S.year}-${k}-t${termNow()}`)-1,doneIn(key())));scrollTo(0,0)},
tab:t=>tab=t,
lesson:i=>{if(+i<=doneIn(key()))openLesson(+i)},
choose:v=>{const[i,n]=v.split("-").map(Number);picks[i]=n;result=""},
grade_exam:()=>{const quiz=data().quiz;if(lesson!=doneIn(key()))return;if(quiz.some((_,i)=>!picks[i]))return result=L("جاوب على كل الأسئلة الأول.","Answer every question first.");
const right=quiz.filter((_,i)=>picks[i]==1).length;if(right>=Math.ceil(quiz.length*.7)){pass();if(typeof burst=="function")burst()}else{openLesson(lesson);result=L(`جبت ${right} من ${quiz.length}. راجع الحصة وحاول تاني.`,`You got ${right}/${quiz.length}. Review and try again.`)}},
finish:()=>{if(lesson!=doneIn(key()))return;if(field_("#learned").length<10)return alert(L("اكتب جملة من 10 حروف على الأقل.","Write at least 10 characters."));pass()},
addt:()=>{const title=field_("#ttitle"),link=field_("#tlink");if(!title)return alert(L("اكتب عنوان الحصة.","Enter a title."));if(link&&!safe(link))return alert(L("الرابط لازم يبدأ بـ https://","Link must start with https://"));
S.teacher={...S.teacher,[key()]:[...(S.teacher?.[key()]||[]),{title,link,name:field_("#tname"),note:field_("#tnote")}]}},
delt:i=>{if(confirm(L("تحذف الحصة؟","Delete lesson?")))S.teacher[key()].splice(i,1)}
});
draw();

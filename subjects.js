// مواد كل مرحلة وصف، مع روابط فيديوهات الشرح
const GRADES={pri:["الأول","الثاني","الثالث","الرابع","الخامس","السادس"],mid:["الأول","الثاني","الثالث"],sec:["الأول","الثاني","الثالث"]};
const STAGE_AR={pri:"الابتدائي",mid:"الإعدادي",sec:"الثانوي"};
const SUB={ar:["📖","اللغة العربية","Arabic"],en:["🔤","اللغة الإنجليزية","English"],math:["📐","الرياضيات","Math"],sci:["🔬","العلوم","Science"],soc:["🌍","الدراسات الاجتماعية","Social studies"],rel:["🕌","التربية الدينية","Religion"],disc:["🧩","اكتشف (متعدد)","Discover"],isci:["🧪","العلوم المتكاملة","Integrated science"],phy:["⚡","الفيزياء","Physics"],che:["⚗️","الكيمياء","Chemistry"],bio:["🧬","الأحياء","Biology"],his:["🏛️","التاريخ","History"],geo:["🗺️","الجغرافيا","Geography"],phi:["💭","الفلسفة والمنطق","Philosophy"],code:["💻","البرمجة","Programming"]};
// السنة الدراسية محفوظة كـ "مرحلة-رقم"
const hasYear=()=>new RegExp(`^${S.stage}-[0-${GRADES[S.stage].length-1}]$`).test(S.year);
const grade=()=>hasYear()?+S.year.split("-")[1]:0;
const yearName=()=>L(`الصف ${GRADES[S.stage][grade()]} ${STAGE_AR[S.stage]}`,`${{pri:"Primary",mid:"Preparatory",sec:"Secondary"}[S.stage]}, grade ${grade()+1}`);
// المسار (تانية بكالوريا) أو الشعبة (تالتة ثانوي)
const TRACKS={1:{med:["الطب وعلوم الحياة","Medicine"],eng:["الهندسة وعلوم الحاسب","Engineering"],biz:["الأعمال","Business"],art:["الآداب والفنون","Arts"]},2:{sci:["علمي علوم","Science"],msc:["علمي رياضة","Maths"],lit:["أدبي","Literary"]}};
const tracks=()=>S.stage=="sec"&&hasYear()?TRACKS[grade()]:null;
const hasTrack=()=>!tracks()||Object.hasOwn(tracks(),S.track||"");
const mathOK=()=>!tracks()||S.track=="med"||S.track=="msc";
function subjectsOf(){return allSubjects().filter(k=>k!="math"||mathOK())}
function allSubjects(){const g=grade();
if(S.stage=="pri")return g<3?["ar","en","math","disc","rel"]:["ar","en","math","sci","soc","rel"];
if(S.stage=="mid")return["ar","en","math","sci","soc","rel"];
return g==0?["ar","en","math","isci","his","phi","code"]:["ar","en","math","phy","che","bio","his","geo"]}
function links(k){const g=grade(),q=encodeURIComponent(`${SUB[k][1]} الصف ${GRADES[S.stage][g]} ${STAGE_AR[S.stage]}`),yt="https://www.youtube.com/",a=(href,t)=>`<a href="${href}" target="_blank" rel="noopener">${t}</a>`;
const official=S.stage=="sec"?"@Madrasetna3tv":S.stage=="mid"||g>=3?"@madrasetnatv":"";
return(official?a(`${yt}${official}/search?query=${q}`,L("▶ مدرستنا","▶ Madrasetna")):"")+a(`${yt}results?search_query=${encodeURIComponent("شرح ")+q}`,L("▶ يوتيوب","▶ YouTube"))}
const library0=views.library;
views.library=()=>library0().replace("</h1>",`</h1>`+card(L("مواد وشرح ","Subjects: ")+yearName(),`<div class="subjects">${subjectsOf().map(k=>`<article class="subject"><span>${SUB[k][0]}</span><b>${L(SUB[k][1],SUB[k][2])}</b><div>${links(k)}</div>${btn("course",L("الحصص","Lessons"),k,"main")}${btn("study",L("+ أضف لمهامي","+ Add to tasks"),k)}</article>`).join("")}</div><p class="muted">${L("مصادر مجانية كمان:","More free sources:")} <a href="https://ar.khanacademy.org" target="_blank" rel="noopener">${L("أكاديمية خان","Khan Academy")}</a> | <a href="https://www.ekb.eg/" target="_blank" rel="noopener">${L("بنك المعرفة المصري","Egyptian Knowledge Bank")}</a></p>`));
Object.assign(acts,{
year:i=>{S.year=S.stage+"-"+i;delete S.track},
track:k=>S.track=k,
newyear:()=>delete S.year,
study:k=>{const title=L("ذاكر ","Study ")+L(SUB[k][1],SUB[k][2]);if(!S.tasks.some(t=>!t.done&&t.title==title))S.tasks.push({title,subject:L(SUB[k][1],SUB[k][2]),pri:1,due:"",done:false});alert(L("اتضافت لمهامك.","Added to your tasks."))}
});
const redo0=acts.redo;acts.redo=()=>{delete S.year;redo0()};
const home2=views.home,me2=views.me;
views.home=()=>home2().replace("</h1>",`</h1><p class="yeartag">${yearName()}</p>`);
views.me=()=>me2()+card(L("سنتي الدراسية","My school year"),`<p>${yearName()}</p>`+btn("newyear",L("تغيير الصف أو المسار","Change grade or track")),"narrow");
// تمارين الحساب على قد السنة
question=()=>{const r=n=>1+Math.floor(Math.random()*n),g=grade();let q,v;
if(S.stage=="pri"){const a=r([5,10,60,9,40,10][g]),b=r([4,9,39,9,9,9][g]);
[q,v]=g==0?[`${a} + ${b}`,a+b]:g==1?[`${a+b} - ${b}`,a]:g==2?[`${a+10} + ${b}`,a+10+b]:g<5?[`${a+1} × ${b+1}`,(a+1)*(b+1)]:[`${(a+1)*(b+1)} ÷ ${a+1}`,b+1]}
else{const a=r(9)+1,b=r(9)+1,x=r(9);
[q,v]=g==0?[`${a} - ${a+b}`,-b]:g==1?[`${a} × ${b+3}`,a*(b+3)]:[`${a}x + ${b} = ${a*x+b}`,x]}
game.q=q;game.v=v;game.o=[v,v+1+r(2),v-r(2)].sort(()=>Math.random()-.5)};
const draw2=draw;
draw=()=>{draw2();if(!cur||hasYear()||(!S.answers&&!q))return;
$("#nav").hidden=true;
$("#view").innerHTML=`<h1 class="center">${L("إنت في سنة كام؟","Which grade are you in?")}</h1><div class="grid years">${GRADES[S.stage].map((n,i)=>btn("year",`<span>${i+1}</span><b>${L("الصف "+n,"Grade "+(i+1))}</b>`,i,"choice")).join("")}</div>`};
draw();
const draw3=draw;
draw=()=>{draw3();if(!cur||hasTrack()||(!S.answers&&!q))return;
$("#nav").hidden=true;
$("#view").innerHTML=`<h1 class="center">${grade()==1?L("إنت في أنهي مسار؟","Which track?"):L("إنت في أنهي شعبة؟","Which branch?")}</h1><div class="grid">${Object.entries(tracks()).map(([k,n])=>btn("track",`<b>${L(n[0],n[1])}</b>`,k,"choice")).join("")}</div>`};
draw();

/* أكاديمية تِبيان — المحاضرات والاختبارات والشهادات
   البيانات في academy.json: {pass, attempts, courses:[{id,title,by,desc,playlist,lectures:[{title,q:[{t,o:[...],a}]}]}]}
   يُحفظ تقدّم الطالب في متصفحه (localStorage). لوحة المشرف (#admin) تحفظ التعديلات في المستودع عبر GitHub API. */
(function(){
const $=id=>document.getElementById(id);
const AR='٠١٢٣٤٥٦٧٨٩',an=n=>String(n).replace(/\d/g,d=>AR[d]);
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CATS={muallafat:'إصدارات تبيان',mutun:'الكتب والمراجع',videos:'الشروحات المرئية',kutubi:'الصوتيات والبحوث وغيرها'};
const REPO='anasakeela/qiraat',FILE='academy.json';
let A=null;
async function load(force){if(!A||force){const r=await fetch(FILE+'?t='+Date.now());A=await r.json()}return A}
/* ---------- تقدم الطالب ---------- */
const UK='tibyan-user';
const user=()=>{try{return JSON.parse(localStorage.getItem(UK)||'null')}catch(e){return null}};
const KEY0='tibyan-academy';let KEY=KEY0;
function useKey(){const u=user();KEY=u?KEY0+':'+u.phone:KEY0}
useKey();
const st=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}};
const save=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};
const rec=(c,i)=>((st()[c]||{}).l||{})[i]||null; // {best,tries,passed}
function setRec(c,i,score,passed){const s=st();s[c]=s[c]||{l:{}};const r=s[c].l[i]||{best:0,tries:0,passed:false};r.tries++;r.best=Math.max(r.best,score);r.passed=r.passed||passed;s[c].l[i]=r;save(s)}
const course=id=>A.courses.find(c=>c.id==id);
function prog(c){const n=c.lectures.length;let done=0,sum=0;c.lectures.forEach((l,i)=>{const r=rec(c.id,i);if(r&&r.passed){done++;sum+=r.best}});return {n,done,pct:n?Math.round(done/n*100):0,avg:done?Math.round(sum/done):0}}
const unlocked=(c,i)=>i==0||!!(rec(c.id,i-1)||{}).passed;
const embed=(c,i)=>`https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(c.playlist)}&index=${i}`;
const watch=(c,i)=>`https://www.youtube.com/playlist?list=${encodeURIComponent(c.playlist)}`;
const root=()=>$('ac');
const bar=p=>`<div class="pbar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><span style="width:${p}%"></span></div>`;
/* ---------- الواجهة ---------- */
const fmt=t=>{t=+t||0;const m=Math.floor(t/60),x=t%60;return an(String(m).padStart(2,'0')+':'+String(x).padStart(2,'0'))};
function hdr(){const a=$('hd-login');if(!a)return;const u=user();a.querySelector('span').textContent=u?u.name.split(' ')[0]:'تسجيل الدخول';a.classList.toggle('in',!!u);a.title=u?'حسابك في الأكاديمية':'تسجيل الدخول إلى الأكاديمية'}
function loginForm(back){return `<form id="ac-login" class="tz-form ac-login"><label class="f"><span>الاسم الكامل (كما يُكتب على الشهادة)</span><input id="lg-name" required minlength="5" maxlength="60" autocomplete="name"></label><label class="f"><span>رقم الجوال أو واتساب</span><input id="lg-phone" required inputmode="tel" pattern="[0-9+ ]{7,16}" autocomplete="tel" dir="ltr"></label><div class="f" style="align-self:end"><button class="btn pri" type="submit">دخول</button></div></form>`}
function bindLogin(back){const f=$('ac-login');if(!f)return;f.onsubmit=e=>{e.preventDefault();const name=$('lg-name').value.trim().replace(/\s+/g,' ');const phone=$('lg-phone').value.replace(/[^0-9+]/g,'');if(phone.replace(/\D/g,'').length<7){$('lg-phone').setCustomValidity('أدخل رقماً صحيحاً');f.reportValidity();return}
 const old=localStorage.getItem(KEY0),nk=KEY0+':'+phone;try{localStorage.setItem(UK,JSON.stringify({name,phone}));if(old&&!localStorage.getItem(nk)){localStorage.setItem(nk,old);localStorage.removeItem(KEY0)}}catch(e){}
 useKey();hdr();location.hash=back||'academy';ACADEMY.route(back||'academy')}}
function loginPage(){const u=user();
 root().innerHTML=`<section class="card pg ac-lgp"><h2>${u?'حسابك في الأكاديمية':'تسجيل الدخول'}</h2>${u?`<p>مرحباً <b>${esc(u.name)}</b> · <span dir="ltr">${esc(u.phone)}</span></p><p><a class="btn pri" href="#academy">الدورات</a> <button class="btn" type="button" id="lg-out">تسجيل الخروج</button></p>`:`<p>أدخل اسمك ورقم جوالك لتبدأ الدورات وتُحفظ نتائجك باسمك، ويُكتب اسمك على الشهادة.</p>${loginForm()}`}<p class="sm">يُحفظ الحساب والتقدّم على هذا الجهاز. إذا سجّلت الدخول من جهاز آخر تبدأ من جديد هناك.</p></section>
 <section class="card pg ac-staff"><h3 class="ah3">دخول الإدارة</h3><p><a class="btn" href="#admin">الدخول إلى لوحة الإدارة ←</a></p></section>`;
 bindLogin();const o=$('lg-out');if(o)o.onclick=()=>{try{localStorage.removeItem(UK)}catch(e){}useKey();hdr();loginPage()}}
function home(){
 root().innerHTML=`<section class="card ac-hero"><span class="tag ok">مجانية · عن بُعد</span><h2>أكاديمية <b>تِبيان</b></h2><p>شاهد المحاضرات المسجلة، واجتز اختبار كل محاضرة، واحصل على شهادة إتمام الدورة عند نجاحك.</p></section>
 <div class="ac-svc">${[['المحاضرات','دروس مرئية مرتبة بالترتيب، تشاهدها في أي وقت.','M8 5v14l11-7z'],['الاختبارات','خمسة أسئلة بعد كل محاضرة، وتنتقل إلى التالية عند نجاحك.','M5 12l4 4 10-10'],['الشهادة','شهادة إتمام تصدر تلقائياً إذا بلغ معدلك '+an(A.pass)+'٪ فأكثر.','M6 3h12v8a6 6 0 0 1-12 0zM9 21h6M12 17v4']].map(([t,d,ic])=>`<div class="card ac-s"><span class="si2"><svg class="ico" viewBox="0 0 24 24"><path d="${ic}"/></svg></span><b>${t}</b><span>${d}</span></div>`).join('')}</div>
 <h3 class="ah3">الدورات</h3><div class="ac-list">${A.courses.map(c=>{const p=prog(c);const qn=c.lectures.filter(l=>l.q&&l.q.length).length;return `<a class="card ac-c" href="#c-${c.id}"><b>${esc(c.title)}</b><span>${esc(c.desc||'')}</span><small>${an(c.lectures.length)} محاضرة · ${esc(c.by||'')}</small>${bar(p.pct)}<small>${p.done?'أنجزت '+an(p.done)+' من '+an(p.n):'ابدأ الدورة'}${qn<c.lectures.length?' · الاختبارات متاحة في '+an(qn)+' محاضرة':''}</small></a>`}).join('')}</div>
 <p class="sm">يُحفظ تقدّمك على هذا الجهاز وفي هذا المتصفح. شهادة إتمام الدورة الإلكترونية ليست إجازةً في القراءة؛ فالإجازة تكون بالتلقي والعرض على المقرئ.</p>`}
function coursePage(id){const c=course(id);if(!c){home();return}const p=prog(c);
 root().innerHTML=`<section class="card pg"><a class="tz-back" href="#academy">→ الأكاديمية</a><h2>${esc(c.title)}</h2><p>${esc(c.desc||'')}</p>${bar(p.pct)}<p class="sm">أنجزت ${an(p.done)} من ${an(p.n)} محاضرة${p.done?' · معدلك '+an(p.avg)+'٪':''}</p>
 <ol class="ac-lec">${c.lectures.map((l,i)=>{const r=rec(c.id,i),u=unlocked(c,i);const has=l.q&&l.q.length;return `<li class="${r&&r.passed?'ok':''}${u?'':' lk'}">${u?`<a href="#l-${c.id}-${i+1}">`:'<span>'}<b>${an(i+1)}</b><span>${esc(l.title)}</span><em>${r&&r.passed?'✓ '+an(r.best)+'٪':!u?'مقفلة':has?'لم تُختبر':'الاختبار قريباً'}</em>${u?'</a>':'</span>'}</li>`}).join('')}</ol>
 ${p.done==p.n&&p.n?`<div class="tz-good">أتممت الدورة بمعدل ${an(p.avg)}٪. ${p.avg>=A.pass?`<a href="#cert-${c.id}">استخرج شهادتك ←</a>`:'المعدل المطلوب للشهادة '+an(A.pass)+'٪، أعد اختبار بعض المحاضرات لرفع معدلك.'}</div>`:`<p class="sm">تُفتح كل محاضرة بعد النجاح في اختبار التي قبلها (${an(A.pass)}٪ فأكثر).</p>`}</section>`}
const shuf=a=>{a=a.slice();for(let k=a.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a};
const lst=(c,i)=>{const s=st();s[c]=s[c]||{l:{}};s[c].x=s[c].x||{};s[c].x[i]=s[c].x[i]||{w:0,ok:false,cnt:{}};return [s,s[c].x[i]]};
function draw5(l,cnt){const per=Math.min(A.per||5,l.q.length);return shuf(l.q.map((q,k)=>k)).sort((a,b)=>(cnt[a]||0)-(cnt[b]||0)).slice(0,per).map(k=>{const q=l.q[k];const ord=shuf(q.o.map((o,j)=>j));return {k,t:q.t,o:ord.map(j=>q.o[j]),a:ord.indexOf(q.a),s:q.s}})}
let YTP=null,YTT=null;
function ytApi(){return new Promise((res,rej)=>{if(window.YT&&YT.Player)return res();const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{prev&&prev();res()};if(!document.getElementById('yt-api')){const sc=document.createElement('script');sc.id='yt-api';sc.src='https://www.youtube.com/iframe_api';sc.onerror=rej;document.head.appendChild(sc)}setTimeout(rej,9000)})}
function lecture(id,n){const c=course(id);if(!c)return home();const i=n-1,l=c.lectures[i];if(!l)return coursePage(id);if(!unlocked(c,i))return coursePage(id);
 clearInterval(YTT);const r=rec(c.id,i),has=l.q&&l.q.length,lim=A.attempts||0,left=lim?lim-((r||{}).tries||0):Infinity,need=A.watch||80;
 const X=lst(c.id,i)[1];const seen=X.ok||need<=0||(r&&r.passed);
 root().innerHTML=`<section class="card pg"><a class="tz-back" href="#c-${c.id}">→ ${esc(c.title)}</a><h2>${esc(l.title)}</h2>
 <div class="vf ac-v"><iframe id="ac-yt" src="${embed(c,i)}&enablejsapi=1&origin=${encodeURIComponent(location.origin)}" title="${esc(l.title)}" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
 <p class="sm"><a href="${watch(c,i)}" target="_blank" rel="noopener">افتح الدورة على يوتيوب</a> · المحاضرة رقم ${an(n)} في قائمة التشغيل.</p>
 <h3 class="ah3">اختبار المحاضرة</h3><div id="ac-qa"></div>
 ${r?`<p class="sm">أفضل نتيجة لك: ${an(r.best)}٪ · المحاولات: ${an(r.tries)}</p>`:''}</section>`;
 const qa=$('ac-qa');
 const gate=()=>{if(!has){qa.innerHTML='<p class="sm">لم تُضف أسئلة هذه المحاضرة بعد.</p>';return}
  if(!user()){qa.innerHTML=`<p>سجّل الدخول لتختبر نفسك وتُحفظ نتيجتك.</p>${loginForm()}`;bindLogin('l-'+c.id+'-'+n);return}
  if(left<=0&&!(r&&r.passed)){qa.innerHTML='<p class="tz-warn">انتهت محاولاتك لهذا الاختبار.</p>';return}
  const Y=lst(c.id,i)[1];if(Y.ok||need<=0||(r&&r.passed)){qa.innerHTML=`<p><button class="btn pri" type="button" id="ac-go">عرض الاختبار</button></p>`;$('ac-go').onclick=quiz;return}
  qa.innerHTML=`<p>شاهد المحاضرة أولاً، ويظهر الاختبار بعد مشاهدة ${an(need)}٪ منها.</p><div id="ac-wb">${bar(0)}</div><p class="sm" id="ac-wt">لم تبدأ المشاهدة بعد.</p><p><button class="btn" type="button" disabled>عرض الاختبار</button></p>`};
 const quiz=()=>{const [S0,Y]=lst(c.id,i);const Q=draw5(l,Y.cnt);
  qa.innerHTML=`<form id="ac-q">${Q.map((q,k)=>`<fieldset class="ac-qq"><legend>${an(k+1)}. ${esc(q.t)}</legend>${q.o.map((o,j)=>`<label><input type="radio" name="q${k}" value="${j}" required><span>${esc(o)}</span></label>`).join('')}</fieldset>`).join('')}
  <button class="btn pri" type="submit">تسليم الإجابات</button>${lim?` <span class="sm">المحاولات المتبقية: ${an(left)}</span>`:''}</form><div id="ac-r" aria-live="polite"></div>`;
  const f=$('ac-q');f.onsubmit=e=>{e.preventDefault();let ok=0;Q.forEach((q,k)=>{const v=f.querySelector(`input[name=q${k}]:checked`);const fs=f.querySelectorAll('.ac-qq')[k];const good=v&&+v.value==q.a;if(good)ok++;fs.classList.add(good?'g':'b');fs.querySelectorAll('label')[q.a].classList.add('right');if(!good&&q.s!=null){const b=document.createElement('button');b.type='button';b.className='btn ac-rv';b.textContent='راجع الشرح عند الدقيقة '+fmt(q.s);b.onclick=()=>{const fr=$('ac-yt');if(fr){fr.src=embed(c,i)+'&start='+q.s+'&autoplay=1';fr.scrollIntoView({behavior:'smooth',block:'center'})}};fs.appendChild(b)}});
   const score=Math.round(ok/Q.length*100),pass=score>=A.pass;setRec(c.id,i,score,pass);{const [S,Z]=lst(c.id,i);Q.forEach(q=>Z.cnt[q.k]=(Z.cnt[q.k]||0)+1);save(S)}
   f.querySelectorAll('input,button[type=submit]').forEach(x=>x.disabled=true);
   const nx=c.lectures[i+1];$('ac-r').innerHTML=`<div class="${pass?'tz-good':'tz-warn'}">نتيجتك ${an(ok)} من ${an(Q.length)} (${an(score)}٪). ${pass?(nx?`<a href="#l-${c.id}-${n+1}">انتقل إلى المحاضرة التالية ←</a>`:`<a href="#c-${c.id}">أتممت المحاضرات، عُد إلى صفحة الدورة ←</a>`):`تحتاج ${an(A.pass)}٪ للنجاح. راجع المحاضرة ثم <a href="#l-${c.id}-${n}" onclick="setTimeout(()=>ACADEMY.route('l-${c.id}-${n}'),0)">أعد الاختبار بأسئلة أخرى</a>`}</div>`}};
 gate();
 if(seen||!has)return;
 ytApi().then(()=>{YTP=new YT.Player('ac-yt',{events:{onReady:()=>{YTT=setInterval(()=>{if(!$('ac-yt')){clearInterval(YTT);return}
   let d=0;try{if(YTP.getPlayerState()!=1)return;d=YTP.getDuration()}catch(e){return}if(!d)return;
   const [S,Z]=lst(c.id,i);Z.w=(Z.w||0)+1;const p=Math.min(100,Math.round(Z.w/d*100));if(p>=need)Z.ok=true;save(S);
   const wb=$('ac-wb');if(wb){wb.innerHTML=bar(p);$('ac-wt').textContent='شاهدت '+an(p)+'٪ من المحاضرة.'}if(Z.ok){clearInterval(YTT);gate()}},1000)}}})})
 .catch(()=>{const wt=$('ac-wt');if(!wt)return;wt.innerHTML='تعذّر قياس المشاهدة في هذا المتصفح. <label><input type="checkbox" id="ac-ack"> شاهدتُ المحاضرة كاملة</label>';$('ac-ack').onchange=e=>{if(e.target.checked){const [S,Z]=lst(c.id,i);Z.ok=true;save(S);gate()}}})}
/* ---------- الشهادة ---------- */
function serial(cid,name,date){let h=2166136261;for(const ch of cid+'|'+name+'|'+date){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return 'TB-'+date.replace(/-/g,'')+'-'+h.toString(36).toUpperCase().padStart(7,'0').slice(-7)}
function certPage(id){const c=course(id);if(!c)return home();const p=prog(c);if(!(p.done==p.n&&p.n&&p.avg>=A.pass))return coursePage(id);
 const s=st();const saved=(s[c.id]||{}).cert;
 root().innerHTML=`<section class="card pg"><a class="tz-back" href="#c-${c.id}">→ ${esc(c.title)}</a><h2>شهادة إتمام الدورة</h2>
 ${saved?'':`<p>اكتب اسمك كما تريده على الشهادة. لا يمكن تغييره بعد الإصدار.</p><form id="ac-n" class="tz-form"><label class="f"><span>الاسم الكامل</span><input id="ac-name" value="${esc((user()||{}).name||'')}" required minlength="5" maxlength="60" autocomplete="name"></label><div class="f" style="align-self:end"><button class="btn pri" type="submit">إصدار الشهادة</button></div></form>`}
 <div id="ac-cert"></div></section>`;
 const show=cert=>{const cv=draw(c,cert);const url=cv.toDataURL('image/png');$('ac-cert').innerHTML=`<img class="ac-img" src="${url}" alt="شهادة إتمام دورة ${esc(c.title)} باسم ${esc(cert.name)}"><p><a class="btn pri" href="${url}" download="شهادة-${c.id}.png">تنزيل الشهادة (صورة)</a> <button class="btn" type="button" id="ac-pr">طباعة أو حفظ PDF</button></p><p class="sm">الرقم التسلسلي: <b dir="ltr">${cert.serial}</b></p>`;$('ac-pr').onclick=()=>{const w=$('ac-cert');document.body.classList.add('ac-printing');try{window.print()}catch(e){}setTimeout(()=>document.body.classList.remove('ac-printing'),600)}};
 if(saved)show(saved);
 const f=$('ac-n');if(f)f.onsubmit=e=>{e.preventDefault();const name=$('ac-name').value.trim().replace(/\s+/g,' ');const d=new Date();const date=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const cert={name,date,avg:p.avg,serial:serial(c.id,name,date)};const s2=st();s2[c.id].cert=cert;save(s2);certPage(id)}}
function draw(c,cert){const W=1600,H=1130,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
 g.fillStyle='#fffdf8';g.fillRect(0,0,W,H);g.strokeStyle='#b08a2e';g.lineWidth=6;g.strokeRect(40,40,W-80,H-80);g.lineWidth=2;g.strokeRect(62,62,W-124,H-124);g.strokeStyle='#173d68';g.lineWidth=1.5;g.strokeRect(74,74,W-148,H-148);
 const star=(x,y,r)=>{g.save();g.translate(x,y);g.strokeStyle='#b08a2e';g.lineWidth=3;for(const a of [0,Math.PI/4]){g.save();g.rotate(a);g.strokeRect(-r,-r,2*r,2*r);g.restore()}g.fillStyle='#b08a2e';g.beginPath();g.arc(0,0,r*.35,0,7);g.fill();g.restore()};
 star(W/2,150,34);[[120,120],[W-120,120],[120,H-120],[W-120,H-120]].forEach(([x,y])=>star(x,y,18));
 g.direction='rtl';g.textAlign='center';const T=(t,y,f,col)=>{g.font=f;g.fillStyle=col;g.fillText(t,W/2,y)};
 T('تِبيان · منصة القراءات القرآنية',250,'300 34px Alexandria, Tajawal, sans-serif','#173d68');
 T('شهادة إتمام دورة',350,'700 72px Amiri, "Amiri Quran", serif','#173d68');
 T('تشهد أكاديمية تِبيان بأنّ',450,'400 34px Tajawal, sans-serif','#4a5568');
 T(cert.name,545,'700 66px Amiri, serif','#8a6a10');
 T('قد أتمّ دراسة دورة',630,'400 34px Tajawal, sans-serif','#4a5568');
 T('«'+c.title+'»',715,'700 52px Amiri, serif','#173d68');
 T('واجتاز اختباراتها بمعدّل '+an(cert.avg)+'٪، بتاريخ '+an(cert.date.split('-').reverse().join('/'))+'م',795,'400 32px Tajawal, sans-serif','#4a5568');
 T('شهادة إتمام دورة إلكترونية، وليست إجازةً في القراءة',860,'400 26px Tajawal, sans-serif','#9a7a20');
 g.textAlign='right';g.font='400 26px Tajawal, sans-serif';g.fillStyle='#4a5568';g.fillText('المشرف العام: '+(c.by||'أ. أنس حسام عكيلة'),W-150,985);
 g.textAlign='left';g.direction='ltr';g.font='400 24px monospace';g.fillText(cert.serial,150,985);g.font='400 20px Tajawal, sans-serif';g.fillText('anasakeela.github.io/qiraat',150,1020);
 return cv}
/* ---------- لوحة المشرف ---------- */
const TKEY='tibyan-gh-token';
let D=null,sha=null;
const tok=()=>{try{return sessionStorage.getItem(TKEY)||''}catch(e){return ''}};
async function gh(path,opt={}){const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),30000);let r;try{r=await fetch('https://api.github.com/repos/'+REPO+'/contents/'+path+(opt.method?'':'?t='+Date.now()),{...opt,signal:ac.signal,cache:'no-store',headers:{Authorization:'Bearer '+tok(),Accept:'application/vnd.github+json',...(opt.headers||{})}})}catch(e){throw new Error(e.name=='AbortError'?'انتهت مهلة الاتصال':'لا اتصال')}finally{clearTimeout(tm)}if(!r.ok)throw new Error(r.status+' '+(await r.text()).slice(0,140));return r.json()}
const b64d=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g,'')),c=>c.charCodeAt(0)));
const b64e=s=>{const b=new TextEncoder().encode(s);let x='';b.forEach(c=>x+=String.fromCharCode(c));return btoa(x)};
function admLogin(msg){$('adm').innerHTML=`<section class="card pg"><h2>لوحة الإدارة</h2>
 ${msg?`<p class="tz-warn">${esc(msg)}</p>`:''}<form id="adm-f" class="tz-form"><label class="f full"><span>مفتاح GitHub الخاص بك (Fine-grained token)</span><input id="adm-t" type="password" required autocomplete="off" dir="ltr" placeholder="github_pat_…"></label><div class="f"><button class="btn pri" type="submit">دخول</button></div></form>
 <details class="tz-more"><summary>كيف أحصل على المفتاح؟</summary><ol class="lst"><li>افتح github.com/settings/personal-access-tokens/new.</li><li>اختر Only select repositories، ثم مستودع <b dir="ltr">${REPO}</b>.</li><li>من Repository permissions اجعل Contents على Read and write.</li><li>اضغط Generate token وانسخه هنا.</li></ol><p class="sm">يبقى المفتاح في هذه النافذة فقط ويُمسح عند إغلاقها. لا ترسله لأحد.</p></details></section>`;
 $('adm-f').onsubmit=async e=>{e.preventDefault();try{sessionStorage.setItem(TKEY,$('adm-t').value.trim())}catch(_){}admin()}}
async function admin(){$('adm').innerHTML='<div class="tz-load">جارٍ التحميل…</div>';
 try{if(tok()){const f=await gh(FILE);sha=f.sha;D=JSON.parse(b64d(f.content))}else{await load(true);D=JSON.parse(JSON.stringify(A));sha=null}}catch(e){try{sessionStorage.removeItem(TKEY)}catch(_){}await load(true).catch(()=>{});D=JSON.parse(JSON.stringify(A||{courses:[]}));sha=null}
 admDraw()}
async function ensureTok(msg){if(tok()&&sha)return true;
 if(!tok()){const box=$('adm-key');if(box.hidden){box.hidden=false;$('adm-k').focus();msg.textContent='';return false}const v=$('adm-k').value.replace(/[^\x21-\x7E]/g,'');if(!v){$('adm-k').focus();return false}try{sessionStorage.setItem(TKEY,v)}catch(_){}}
 try{const f=await gh(FILE);sha=f.sha;$('adm-key').hidden=true;return true}catch(e){try{sessionStorage.removeItem(TKEY)}catch(_){}$('adm-key').hidden=false;$('adm-k').value='';msg.textContent=why(e);return false}}
let TAB='awjuh';
const FIELDS={ann:[['title','عنوان الدورة'],['status','الحالة','sel',['التسجيل مفتوح','قريباً','اكتمل العدد','انتهت']],['level','الفئة المستهدفة'],['desc','الوصف','area'],['date','الموعد'],['platform','المنصة'],['fee','الرسوم'],['by','المقدّم'],['more','رابط إضافي (اختياري)'],['moreLabel','نص الرابط الإضافي']],
 mat:[['title','العنوان'],['cat','القسم','sel',Object.keys(CATS)],['desc','وصف مختصر','area'],['url','الرابط أو الملف']]};
const NEW={ann:()=>({title:'دورة جديدة',status:'التسجيل مفتوح',level:'',desc:'',date:'يُحدَّد عند اكتمال العدد',platform:'Google Meet',fee:'مجانية',by:'أ. أنس حسام عكيلة',more:'',moreLabel:''}),mat:()=>({title:'مادة جديدة',cat:'muallafat',desc:'',url:''})};
function listEd(key,open){const L=D[key]=D[key]||[];return L.map((o,i)=>`<details class="adm-c" ${open==i?'open':''}><summary><b>${esc(o.title)}</b>${key=='mat'?` <small>${CATS[o.cat]||''}</small>`:` <small>${esc(o.status||'')}</small>`}</summary><div class="tz-form">
 ${FIELDS[key].map(([k,lab,t,opts])=>`<label class="f${t=='area'||k=='url'?' full':''}"><span>${lab}</span>${t=='sel'?`<select data-g="${key}" data-i="${i}" data-k="${k}">${opts.map(v=>`<option value="${v}" ${o[k]==v?'selected':''}>${key=='mat'?CATS[v]:v}</option>`).join('')}</select>`:t=='area'?`<textarea data-g="${key}" data-i="${i}" data-k="${k}" rows="3">${esc(o[k])}</textarea>`:`<input data-g="${key}" data-i="${i}" data-k="${k}" value="${esc(o[k])}"${k=='url'||k=='more'?' dir="ltr"':''}>`}</label>`).join('')}
 ${key=='mat'?`<label class="f full"><span>أو ارفع ملفاً (PDF أو صورة أو صوت، حتى ٢٥ ميغابايت)</span><input type="file" data-up="${i}"></label>`:''}</div>
 <p>${i>0?`<button class="btn" type="button" data-mv="${key}-${i}-${i-1}">↑ تقديم</button> `:''}<button class="btn" type="button" data-rm="${key}-${i}">حذف</button></p></details>`).join('')+`<p><button class="btn" type="button" data-new="${key}">+ ${key=='ann'?'إعلان دورة':'مادة'}</button></p>`}
function admDraw(open){
 const tabs=[['awjuh','إدخال الأوجه ومراجعتها'],['courses','الدورات والاختبارات'],['ann','إعلانات الدورات'],['mat','المواد']];
 $('adm').innerHTML=`<section class="card pg"><div class="adm-top"><h2>لوحة المشرف</h2><span><button class="btn" id="adm-out" type="button">خروج</button></span></div>
 <div class="adm-tabs">${tabs.map(([k,t])=>`<button type="button" class="btn${TAB==k?' pri':''}" data-tab="${k}">${t}</button>`).join('')}</div>
 ${TAB=='awjuh'?'<div id="aj"></div>':TAB!='courses'?`<p class="sm">${TAB=='ann'?'الإعلانات تظهر في الصفحة الرئيسية تحت «دورات تِبيان». زر التسجيل عبر واتساب يظهر فقط إذا كانت الحالة «التسجيل مفتوح».':'المواد تظهر في المكتبة داخل القسم الذي تختاره. ضع رابطاً (يوتيوب، Drive…) أو ارفع ملفاً.'}</p>${listEd(TAB,open)}`:`
 <div class="tz-form"><label class="f"><span>درجة النجاح (٪)</span><input id="adm-pass" type="number" min="1" max="100" value="${D.pass}"></label><label class="f"><span>عدد المحاولات لكل اختبار (٠ = غير محدود)</span><input id="adm-att" type="number" min="0" max="20" value="${D.attempts||0}"></label><label class="f"><span>عدد الأسئلة في كل اختبار</span><input id="adm-per" type="number" min="1" max="20" value="${D.per||5}"></label><label class="f"><span>نسبة المشاهدة قبل الاختبار (٪)</span><input id="adm-watch" type="number" min="0" max="100" value="${D.watch??80}"></label></div>
 ${D.courses.map((c,ci)=>`<details class="adm-c" ${open==ci?'open':''}><summary><b>${esc(c.title)}</b> <small>${an(c.lectures.length)} محاضرة</small></summary>
  <div class="tz-form"><label class="f"><span>اسم الدورة</span><input data-c="${ci}" data-k="title" value="${esc(c.title)}"></label><label class="f"><span>المقدّم</span><input data-c="${ci}" data-k="by" value="${esc(c.by)}"></label><label class="f full"><span>وصف مختصر</span><input data-c="${ci}" data-k="desc" value="${esc(c.desc)}"></label><label class="f full"><span>رابط قائمة التشغيل على يوتيوب</span><input data-c="${ci}" data-k="playlist" dir="ltr" value="https://www.youtube.com/playlist?list=${esc(c.playlist)}"></label></div>
  ${c.lectures.map((l,li)=>`<div class="adm-l"><div class="adm-lh"><b>${an(li+1)}</b><input data-c="${ci}" data-l="${li}" data-k="ltitle" value="${esc(l.title)}" aria-label="عنوان المحاضرة"><button class="btn" type="button" data-del-l="${ci}-${li}">حذف</button></div>
   ${(l.q||[]).map((q,qi)=>`<div class="adm-q"><input data-c="${ci}" data-l="${li}" data-q="${qi}" data-k="qt" value="${esc(q.t)}" placeholder="نص السؤال">${q.o.map((o,oi)=>`<label><input type="radio" name="a${ci}-${li}-${qi}" data-c="${ci}" data-l="${li}" data-q="${qi}" data-k="qa" value="${oi}" ${q.a==oi?'checked':''} title="الإجابة الصحيحة"><input data-c="${ci}" data-l="${li}" data-q="${qi}" data-o="${oi}" data-k="qo" value="${esc(o)}" placeholder="الخيار ${an(oi+1)}"></label>`).join('')}<button class="btn" type="button" data-del-q="${ci}-${li}-${qi}">حذف السؤال</button></div>`).join('')}
   <button class="btn" type="button" data-add-q="${ci}-${li}">+ سؤال</button></div>`).join('')}
  <p><button class="btn" type="button" data-add-l="${ci}">+ محاضرة</button> <button class="btn" type="button" data-del-c="${ci}">حذف الدورة</button></p></details>`).join('')}
 <p><button class="btn" type="button" id="adm-addc">+ دورة جديدة</button></p>`}
 ${TAB=='awjuh'?'':`<div id="adm-key" class="tz-form" hidden><label class="f"><span>مفتاح الحفظ</span><input id="adm-k" type="password" autocomplete="off" dir="ltr"></label></div><p class="adm-save"><button class="btn pri" type="button" id="adm-save">حفظ ونشر التعديلات</button> <span id="adm-msg" class="sm" aria-live="polite"></span></p>`}
 ${TAB=='courses'?'<p class="sm">ضع علامة الدائرة بجانب الخيار الصحيح في كل سؤال. السؤال بلا خيار صحيح لا يُحفظ. أضف لكل محاضرة أسئلة أكثر من عدد أسئلة الاختبار (مثلاً ١٠ أو ١٥)، فيأخذ كل اختبار منها أسئلة مختلفة عن المحاولة السابقة.</p>':''}</section>`;
 const W=$('adm');
 W.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{TAB=b.dataset.tab;admDraw()});
 W.querySelectorAll('[data-g]').forEach(inp=>inp.addEventListener(inp.tagName=='SELECT'?'change':'input',()=>{D[inp.dataset.g][+inp.dataset.i][inp.dataset.k]=inp.value}));
 W.querySelectorAll('[data-new]').forEach(b=>b.onclick=()=>{const k=b.dataset.new;D[k].push(NEW[k]());admDraw(D[k].length-1)});
 W.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{const [k,i]=b.dataset.rm.split('-');D[k].splice(+i,1);admDraw()});
 W.querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>{const [k,i,j]=b.dataset.mv.split('-');const L=D[k];[L[i],L[j]]=[L[j],L[i]];admDraw(+j)});
 W.querySelectorAll('[data-up]').forEach(inp=>inp.onchange=async()=>{const f=inp.files[0];if(!f)return;const i=+inp.dataset.up,msg=$('adm-msg');if(f.size>25e6){msg.textContent='الملف أكبر من ٢٥ ميغابايت.';return}
  if(!(await ensureTok(msg))){msg.textContent='أدخل مفتاح الحفظ ثم اختر الملف مرة أخرى.';return}msg.textContent='جارٍ رفع الملف…';try{const buf=new Uint8Array(await f.arrayBuffer());let x='';for(let k=0;k<buf.length;k+=32768)x+=String.fromCharCode.apply(null,buf.subarray(k,k+32768));
  const ext=(f.name.match(/\.\w+$/)||[''])[0].toLowerCase();const path='files/'+Date.now().toString(36)+ext;
  await gh(path,{method:'PUT',body:JSON.stringify({message:'رفع ملف: '+f.name,content:btoa(x)})});D.mat[i].url=path;admDraw(i);$('adm-msg').textContent='رُفع الملف. اضغط «حفظ ونشر» لإظهاره.'}catch(e){msg.textContent='تعذّر رفع الملف.'}});
 if(TAB=='awjuh'){bindOut();ajInit();return}
 if(TAB!='courses'){bindSave();bindOut();return}
 W.querySelectorAll('input[data-k]').forEach(inp=>inp.addEventListener('input',()=>{const c=D.courses[+inp.dataset.c],k=inp.dataset.k;if(k=='playlist'){const m=inp.value.match(/list=([\w-]+)/);c.playlist=m?m[1]:inp.value.trim()}else if(k=='ltitle')c.lectures[+inp.dataset.l].title=inp.value;else if(k=='qt')c.lectures[+inp.dataset.l].q[+inp.dataset.q].t=inp.value;else if(k=='qo')c.lectures[+inp.dataset.l].q[+inp.dataset.q].o[+inp.dataset.o]=inp.value;else if(k=='qa'){if(inp.checked)c.lectures[+inp.dataset.l].q[+inp.dataset.q].a=+inp.value}else c[k]=inp.value}));
 W.querySelectorAll('input[data-k=qa]').forEach(inp=>inp.addEventListener('change',()=>{D.courses[+inp.dataset.c].lectures[+inp.dataset.l].q[+inp.dataset.q].a=+inp.value}));
 $('adm-pass').oninput=e=>D.pass=Math.min(100,Math.max(1,+e.target.value||75));$('adm-att').oninput=e=>D.attempts=Math.max(0,+e.target.value||0);$('adm-per').oninput=e=>D.per=Math.max(1,+e.target.value||5);$('adm-watch').oninput=e=>D.watch=Math.min(100,Math.max(0,+e.target.value||0));
 const act=(sel,fn)=>W.querySelectorAll(sel).forEach(b=>b.onclick=()=>{const v=b.getAttribute(sel.slice(1,-1)).split('-').map(Number);fn(...v)});
 act('[data-add-q]',(c,l)=>{const L=D.courses[c].lectures[l];L.q=L.q||[];L.q.push({t:'',o:['','','',''],a:-1});admDraw(c)});
 act('[data-del-q]',(c,l,q)=>{D.courses[c].lectures[l].q.splice(q,1);admDraw(c)});
 act('[data-add-l]',c=>{const C=D.courses[c];C.lectures.push({title:'المحاضرة '+(C.lectures.length+1),q:[]});admDraw(c)});
 act('[data-del-l]',(c,l)=>{if(D.courses[c].lectures.length>1){D.courses[c].lectures.splice(l,1);admDraw(c)}});
 act('[data-del-c]',c=>{D.courses.splice(c,1);admDraw()});
 $('adm-addc').onclick=()=>{D.courses.push({id:'c'+Date.now().toString(36),title:'دورة جديدة',by:'أ. أنس حسام عكيلة',desc:'',playlist:'',lectures:[{title:'المحاضرة 1',q:[]}]});admDraw(D.courses.length-1)};
 bindSave();bindOut()}
function bindOut(){$('adm-out').onclick=()=>{try{sessionStorage.removeItem(TKEY)}catch(_){}location.hash='home'}}
function bindSave(){$('adm-save').onclick=async()=>{const msg=$('adm-msg');const bad=[];D.courses.forEach(c=>c.lectures.forEach((l,li)=>(l.q||[]).forEach((q,qi)=>{if(!q.t.trim()||q.o.some(o=>!o.trim())||q.a<0)bad.push(`${c.title} · ${l.title} · السؤال ${qi+1}`)})));
  if(bad.length){msg.textContent='أكمل هذه الأسئلة أولاً: '+bad.slice(0,3).join('، ');return}
  msg.textContent='جارٍ الحفظ…';if(!(await ensureTok(msg)))return;try{const r=await gh(FILE,{method:'PUT',body:JSON.stringify({message:'تحديث الأكاديمية من لوحة المشرف',content:b64e(JSON.stringify(D,null,1)),sha})});sha=r.content.sha;A=JSON.parse(JSON.stringify(D));site();msg.textContent='تم الحفظ ✓'}catch(e){msg.textContent='تعذّر الحفظ، حاول مرة أخرى.'}}
}
/* ---------- التوجيه ---------- */
async function route(h){
 if(h=='admin'){admin();return}
 root().innerHTML='<div class="tz-load">جارٍ التحميل…</div>';
 try{await load()}catch(e){root().innerHTML='<div class="tz-load">تعذّر تحميل الأكاديمية.</div>';return}
 let m;if((m=h.match(/^c-([\w]+)$/)))coursePage(m[1]);else if((m=h.match(/^l-([\w]+)-(\d+)$/)))lecture(m[1],+m[2]);else if((m=h.match(/^cert-([\w]+)$/)))certPage(m[1]);else if(h=='login')loginPage();else home();
}

/* ---------- إدخال الأوجه القرائية ومراجعتها (awjuh.json) ---------- */
let AJ=null,ajSha=null,ajS=2,ajA=21,ajW=null;
let AJM=null;const AJF=()=>'awjuh/'+ajS+'.json';
const QA=()=>window.QAPI;
async function ajRead(){const f=await gh(AJF());ajSha=f.sha;return f.content?JSON.parse(b64d(f.content)):await gh(AJF(),{headers:{Accept:'application/vnd.github.raw'}})}
async function ajMeta(n){try{const f=await gh('awjuh.json');const M=JSON.parse(b64d(f.content));M.surahs=[...new Set([...(M.surahs||[]),n])].sort((a,b)=>a-b);M.upd=Math.floor(Date.now()/1000);await gh('awjuh.json',{method:'PUT',body:JSON.stringify({message:'فهرس الأوجه: سورة '+n,content:b64e(JSON.stringify(M,null,1)),sha:f.sha})});AJM.surahs=M.surahs}catch(e){}}
async function ajLoad(){try{if(!AJM)AJM=await fetch('awjuh.json?t='+Date.now()).then(r=>r.json())}catch(e){AJM={sources:{},surahs:[]}}
 try{if(tok()){AJ=await ajRead()}else{const r=await fetch(AJF()+'?t='+Date.now());AJ=r.ok?await r.json():{verses:{},nokhilaf:{}};ajSha=null}}catch(e){AJ={verses:{},nokhilaf:{}};ajSha=null}AJ.verses=AJ.verses||{};AJ.sources=AJM.sources||{}}
let ajRetry=null;
async function ajSave(msg,what){if(!(await ensureTokFile(msg))){ajRetry=async()=>{if(await ajSave($('aj-msg'),what)){delete AJ._dirty;ajRetry=null;await ajDraw();$('aj-msg').textContent='تم الحفظ ✓'}};return false}msg.textContent='جارٍ الحفظ…';
 try{const out={...AJ};delete out.sources;delete out._dirty;const body={message:what,content:b64e(JSON.stringify(out)),sha:ajSha||undefined};const r=await gh(AJF(),{method:'PUT',body:JSON.stringify(body)});if(!(AJM.surahs||[]).includes(ajS))await ajMeta(ajS);ajSha=r.content.sha;msg.textContent='تم الحفظ ✓';return true}catch(e){msg.textContent='تعذّر الحفظ، حاول مرة أخرى.';return false}}
const why=e=>/^401/.test(e.message)?'المفتاح غير صحيح أو انتهت صلاحيته. أنشئ مفتاحاً جديداً وانسخه كاملاً.':/^(403|404)/.test(e.message)?'المفتاح يعمل، لكنه لا يملك صلاحية على مستودع qiraat. تأكد من اختيار qiraat، وصلاحية Contents: Read and write.':'تعذّر الاتصال بـ GitHub ('+e.message+'). تأكد من الإنترنت، وافتح الموقع في المتصفح نفسه لا داخل Claude، ثم حاول مرة أخرى.';
async function ensureTokFile(msg){if(tok()&&ajSha)return true;if(tok()&&AJ&&AJ._new)return true;const box=$('aj-key');
 if(!tok()){if(box.hidden){box.hidden=false;$('aj-k').focus();msg.textContent='الصق مفتاح الحفظ ثم اضغط «حفظ».';return false}const v=$('aj-k').value.replace(/[^\x21-\x7E]/g,'');if(!v)return false;try{sessionStorage.setItem(TKEY,v)}catch(_){}}
 try{let fresh;try{fresh=await ajRead()}catch(e){if(/^404/.test(e.message)){ajSha=null;box.hidden=true;return true}throw e}box.hidden=true;
  if(JSON.stringify(fresh.verses)!==JSON.stringify(AJ.verses)&&!AJ._dirty){fresh.sources=AJ.sources;AJ=fresh}return true}catch(e){try{sessionStorage.removeItem(TKEY)}catch(_){}box.hidden=false;$('aj-k').value='';msg.textContent=why(e);return false}}
async function ajInit(){if(!AJ){$('aj').innerHTML='<div class="tz-load">جارٍ التحميل…</div>';await ajLoad()}ajDraw()}
async function ajDraw(){const {SN,SC,R10,RN,loadQ}=QA();const Q=await loadQ();const key=ajS+':'+ajA,L=(AJ.verses[key]||[]);const ws=Q[ajS-1][ajA-1].split(' ');
 const all=Object.entries(AJ.verses).flatMap(([k,l])=>l.map(x=>[k,x]));const nd=all.filter(([,x])=>x.st!='ok').length,nk=all.length-nd;
 const groups={};L.forEach((x,i)=>{(groups[x.w+'#'+x.g]=groups[x.w+'#'+x.g]||[]).push([x,i])});
 const srcOpt=Object.entries(AJ.sources).map(([id,v])=>`<option value="${id}">${esc(v.t)}</option>`).join('');
 $('aj').innerHTML=`<p class="sm">أوجه سورة ${SN[ajS-1]}: ${an(all.length)} وجهاً، منها ${an(nk)} معتمد و${an(nd)} قيد المراجعة. كل وجه يُدخل مع مصدره، ولا يظهر للطلاب على أنه معتمد حتى تعتمده.</p>
 <div class="tz-form aj-sel"><label class="f"><span>السورة</span><select id="aj-s">${SN.map((n,i)=>`<option value="${i+1}" ${i+1==ajS?'selected':''}>${an(i+1)}. ${n}</option>`).join('')}</select></label><label class="f"><span>الآية</span><select id="aj-a">${Array.from({length:SC[ajS-1]},(_,i)=>`<option value="${i+1}" ${i+1==ajA?'selected':''}>${an(i+1)}${AJ.verses[ajS+':'+(i+1)]?' ✦':''}</option>`).join('')}</select></label>
 <div class="f" style="align-self:end"><button class="btn" type="button" id="aj-nextd">الآية التالية قيد المراجعة ←</button></div></div>
 <p class="aj-ay">${ws.map((w,i)=>`<button type="button" class="aj-w${ajW==i?' on':''}${L.some(x=>x.w==i)?' has':''}" data-w="${i}">${w}</button>`).join(' ')}</p>
 <h3 class="ah3">أوجه الآية (${an(L.length)})</h3>
 ${Object.keys(groups).length?Object.entries(groups).sort((a,b)=>parseInt(a[0])-parseInt(b[0])).map(([k,G])=>`<div class="aj-g"><div class="aj-gh"><b>${ws[G[0][0].w]}</b> <span class="sm">${esc(G[0][0].g)} · ${G[0][0].cat=='farsh'?'فرش':'أصول'}</span></div>
  ${G.map(([x,i])=>`<div class="aj-r ${x.st=='ok'?'ok':''}"><div><b>${x.base?'الباقون':esc(x.r.map(id=>RN[id]+((x.kh||[]).includes(id)?' (بخلف)':'')).join('، '))}</b>: ${esc(x.n)}${x.t?` <span class="aj-t">${esc(x.t)}</span>`:''}<br><small class="sm">${(x.src||[]).map(z=>esc((AJ.sources[z.s]||{}).t||z.s)+(z.p?' · '+esc(z.p):'')).join('، ')}</small></div>
  <div class="aj-b">${x.st=='ok'?'<span class="tag ok">معتمد</span>':`<button class="btn pri" type="button" data-ok="${i}">اعتماد</button>`}<button class="btn" type="button" data-del="${i}">حذف</button></div></div>`).join('')}</div>`).join('')+`<p><button class="btn pri" type="button" id="aj-okall">اعتماد كل أوجه الآية</button></p>`:'<p class="sm">لا أوجه مُدخلة لهذه الآية. اختر كلمة من الآية لإضافة وجه.</p>'}
 <details class="aj-add" ${ajW!=null?'open':''}><summary class="btn">+ إضافة وجه${ajW!=null?' لكلمة «'+ws[ajW]+'»':''}</summary>
 <form id="aj-f" class="tz-form">
  <label class="f"><span>الكلمة</span><select id="aj-w">${ws.map((w,i)=>`<option value="${i}" ${ajW==i?'selected':''}>${an(i+1)}. ${w}</option>`).join('')}</select></label>
  <label class="f"><span>الباب</span><input id="aj-g" list="aj-bab" required placeholder="مثال: ميم الجمع"><datalist id="aj-bab">${['ميم الجمع','هاء الكناية','المد والقصر','مد البدل','الهمزتان','الهمز المفرد','النقل والسكت','وقف حمزة','الهمز المتطرف وقفاً','الإدغام الكبير','الإدغام الصغير','الغنة','الإمالة','هاء التأنيث','الراءات','اللامات','ياءات الإضافة','ياءات الزوائد','الوقف على المرسوم','فرش'].map(b=>`<option value="${b}">`).join('')}</datalist></label>
  <label class="f"><span>النوع</span><select id="aj-c"><option value="usul">أصول</option><option value="farsh">فرش</option></select></label>
  <label class="f full"><span>الوجه (الوصف)</span><input id="aj-n" required placeholder="مثال: بصلة ميم الجمع وصلاً"></label>
  <label class="f"><span>الكلمة بهذا الوجه (اختياري)</span><input id="aj-t" placeholder="مثال: لَكُمُو"></label>
  <label class="f"><span><input type="checkbox" id="aj-base"> هذا وصف قراءة الباقين</span></label>
  <div class="f full aj-rv"><span>الرواة (اضغط مرة للرواية، ومرتين لـ«بخلف عنه»)</span>${R10.map(([q,rs])=>`<div class="aj-q"><b>${q}</b>${rs.map(([id,n])=>`<button type="button" class="aj-x" data-id="${id}">${n}</button>`).join('')}</div>`).join('')}</div>
  <label class="f full"><span>المصدر</span><select id="aj-src">${srcOpt}</select></label>
  <label class="f"><span>الجزء والصفحة</span><input id="aj-p" placeholder="مثال: ج١ ص٤٥"></label>
  <label class="f"><span>الرابط (للمواقع)</span><input id="aj-u" dir="ltr" placeholder="https://"></label>
  <div class="f full"><button class="btn pri" type="submit">حفظ الوجه (مسودة)</button></div></form></details>
 <div id="aj-key" class="tz-form aj-key" hidden><label class="f"><span>مفتاح الحفظ</span><input id="aj-k" type="password" autocomplete="off" dir="ltr"></label><div class="f" style="align-self:end"><button class="btn pri" type="button" id="aj-kgo">حفظ</button></div></div>
 <p id="aj-msg" class="sm" aria-live="polite"></p>`;
 $('aj-s').onchange=e=>{ajS=+e.target.value;ajA=1;ajW=null;AJ=null;ajSha=null;ajInit()};$('aj-a').onchange=e=>{ajA=+e.target.value;ajW=null;ajDraw()};
 $('aj-nextd').onclick=()=>{const ks=Object.keys(AJ.verses).filter(k=>AJ.verses[k].some(x=>x.st!='ok')).map(k=>k.split(':').map(Number)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const n=ks.find(([s,a])=>s>ajS||(s==ajS&&a>ajA));if(n){[ajS,ajA]=n;ajW=null;ajDraw()}else{const ns=(AJM.surahs||[]).find(x=>x>ajS);if(ns){ajS=ns;ajA=1;ajW=null;AJ=null;ajSha=null;ajInit()}else $('aj-msg').textContent='لا أوجه قيد المراجعة بعد هذه الآية.'}};
 document.querySelectorAll('.aj-w').forEach(b=>b.onclick=()=>{ajW=+b.dataset.w;ajDraw()});
 document.querySelectorAll('.aj-x').forEach(b=>b.onclick=()=>{b.classList.contains('on')?(b.classList.contains('kh')?b.classList.remove('on','kh'):b.classList.add('kh')):b.classList.add('on')});
 $('aj-base').onchange=e=>document.querySelector('.aj-rv').style.display=e.target.checked?'none':'';
 const msg=$('aj-msg');
 $('aj-kgo').onclick=()=>{if(ajRetry)ajRetry();else msg.textContent='اضغط «اعتماد» على الوجه المطلوب.'};$('aj-k').onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();$('aj-kgo').click()}};
 document.querySelectorAll('[data-ok]').forEach(b=>b.onclick=async()=>{L[+b.dataset.ok].st='ok';AJ._dirty=1;if(await ajSave(msg,'اعتماد وجه: '+key)){delete AJ._dirty;await ajDraw();$('aj-msg').textContent='تم الحفظ ✓'}});
 document.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{const x=L[+b.dataset.del];if(!confirm('حذف هذا الوجه؟'))return;L.splice(+b.dataset.del,1);if(!L.length)delete AJ.verses[key];AJ._dirty=1;if(await ajSave(msg,'حذف وجه: '+key)){delete AJ._dirty;await ajDraw();$('aj-msg').textContent='تم الحفظ ✓'}});
 const oa=$('aj-okall');if(oa)oa.onclick=async()=>{L.forEach(x=>x.st='ok');AJ._dirty=1;if(await ajSave(msg,'اعتماد أوجه الآية: '+key)){delete AJ._dirty;await ajDraw();$('aj-msg').textContent='تم الحفظ ✓'}};
 $('aj-f').onsubmit=async e=>{e.preventDefault();const base=$('aj-base').checked;const on=[...document.querySelectorAll('.aj-x.on')];
  if(!base&&!on.length){msg.textContent='اختر راوياً واحداً على الأقل.';return}
  const x={w:+$('aj-w').value,g:$('aj-g').value.trim(),cat:$('aj-c').value,r:base?[]:on.map(b=>b.dataset.id),n:$('aj-n').value.trim(),src:[{s:$('aj-src').value}],st:'draft'};
  const kh=on.filter(b=>b.classList.contains('kh')).map(b=>b.dataset.id);if(kh.length&&!base)x.kh=kh;if(base)x.base=1;const t=$('aj-t').value.trim();if(t&&!base)x.t=t;
  const p=$('aj-p').value.trim(),u=$('aj-u').value.trim();if(p)x.src[0].p=p;if(u)x.src[0].u=u;
  if(!p&&!u){msg.textContent='اذكر الجزء والصفحة أو الرابط، فلا يُدخل وجه بلا توثيق.';return}
  (AJ.verses[key]=AJ.verses[key]||[]).push(x);AJ._dirty=1;if(await ajSave(msg,'إضافة وجه: '+key)){delete AJ._dirty;ajW=x.w;await ajDraw();$('aj-msg').textContent='حُفظ الوجه مسودةً ✓'}else{AJ.verses[key].pop()}}}
/* ---------- الإعلانات والمواد على الموقع ---------- */
const WA='970597198376';
function annHTML(a){const wa='https://wa.me/'+WA+'?text='+encodeURIComponent(`السلام عليكم، أرغب في التسجيل في دورة «${a.title}» بأكاديمية تِبيان.\nالاسم: \nالبلد: `);const open=(a.status||'').includes('مفتوح');
 return `<article class="crs">${open?'<div class="band">التسجيل مفتوح</div>':''}<div class="cb"><span class="tag ${open?'ok':''}">${esc(a.status||'')}</span><h3>${esc(a.title)}</h3>${a.level?`<p class="lv">${esc(a.level)}</p>`:''}<p>${esc(a.desc||'')}</p>
 <dl>${[['الموعد',a.date],['المنصة',a.platform],['الرسوم',a.fee],['المقدّم',a.by]].filter(x=>x[1]).map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
 ${open?`<a class="btn pri" href="${wa}" target="_blank" rel="noopener">سجّل في الدورة عبر واتساب</a>`:''}${a.more?` <a class="btn" href="${esc(a.more)}"${/^https?:/.test(a.more)?' target="_blank" rel="noopener"':''}>${esc(a.moreLabel||'المزيد')}</a>`:''}</div></article>`}
function matHTML(m){const u=m.url||'';const ext=/^https?:/.test(u);return `<li><a href="${esc(u)}"${ext||/\.pdf$/i.test(u)?' target="_blank" rel="noopener"':''}><b>${esc(m.title)}</b>${m.desc?`<span>${esc(m.desc)}</span>`:''}</a></li>`}
function site(){const S=A;if(!S)return;const box=$('ann');if(box&&S.ann)box.innerHTML=S.ann.length?S.ann.map(annHTML).join(''):'<p class="sm">لا توجد دورات مفتوحة حالياً.</p>';
 document.querySelectorAll('.mat[data-cat]').forEach(el=>{const L=(S.mat||[]).filter(m=>m.cat==el.dataset.cat);el.innerHTML=L.length?`<h3 class="ah3">${el.dataset.cat=='kutubi'?'مواد مضافة':'إضافات جديدة'}</h3><ul class="mat-l">${L.map(matHTML).join('')}</ul>`:''})}
window.ACADEMY={route};hdr();load().then(site).catch(()=>{});
})();

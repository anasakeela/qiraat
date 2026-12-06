/* قسم التحفيظ — منصة تبيان القرآنية
   المحتوى في tahfeez.json (لإضافة مقال: أضف عنصراً إلى items بالحقول id,c,tr,t,s,b واختيارياً g,k,r)
   بيانات الأدوات في tahfeez-data.json (صفحة كل آية في مصحف المدينة، بدايات الأجزاء، المتشابهات المحسوبة من النص) */
(function(){
const $=id=>document.getElementById(id);
const AR='٠١٢٣٤٥٦٧٨٩',an=n=>String(n).replace(/\d/g,d=>AR[d]);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=t=>t.replace(/[ً-ٰٟۖ-ۭـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase();
const SN=window.SN||[];
let C=null,D=null,Q=null,track='',cat='',q='';
const root=()=>$('tz');
async function getC(){if(!C){const r=await fetch('tahfeez.json');C=await r.json()}return C}
async function getD(){if(!D){const r=await fetch('tahfeez-data.json');D=await r.json();prep()}return D}
async function getQ(){if(!Q){const r=await fetch('quran.json');Q=await r.json()}return Q}
function loading(){root().innerHTML='<div class="tz-load">جارٍ التحميل…</div>'}
function fail(){root().innerHTML='<div class="tz-load">تعذّر التحميل. تحقّق من الاتصال ثم أعد فتح القسم.</div>'}

/* ---------- بيانات المصحف ---------- */
let pageSur=[],juzStart=[],juzEnd=[],surStart=[],surEnd=[];
function prep(){
 pageSur=Array.from({length:605},()=>[]);
 D.pages.forEach((arr,i)=>{const s=i+1;arr.forEach(p=>{if(!pageSur[p].includes(s))pageSur[p].push(s)});surStart[s]=arr[0];surEnd[s]=arr[arr.length-1]});
 D.juz.forEach(([s,a],i)=>{juzStart[i+1]=D.pages[s-1][a-1]});
 for(let j=1;j<=30;j++)juzEnd[j]=j<30?juzStart[j+1]-1:604;
}
const juzOf=p=>{for(let j=30;j>=1;j--)if(p>=juzStart[j])return j;return 1};
const surNames=p=>pageSur[p].map(s=>SN[s-1]).join('، ');
const WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const fmtD=d=>WD[d.getDay()]+' '+an(d.getDate())+'/'+an(d.getMonth()+1)+'/'+an(d.getFullYear());
const hijri=d=>{try{return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(d)}catch(e){return ''}};
const today=()=>{const d=new Date();d.setHours(12,0,0,0);return d};
const isoLocal=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const parseD=v=>{if(!v)return today();const[y,m,dd]=v.split('-').map(Number);return new Date(y,m-1,dd,12)};
const fx=n=>an(Math.round(n*100)/100);

/* ---------- الدليل ---------- */
const TRI={m:'المحفّظ',t:'الطالب',w:'ولي الأمر',s:'المشرف'};
const ICON={m:'M4 19h16M6 19V9l6-5 6 5v10M10 19v-5h4v5',t:'M12 3l9 5-9 5-9-5zM7 10.5V16c3 2 7 2 10 0v-5.5',w:'M9 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0M4 21a8 8 0 0 1 16 0',s:'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z'};
const TDESC={m:'طرق التحفيظ، والتسميع، ومهارات الحلقة',t:'كيف تحفظ وتراجع وتثبّت',w:'كيف تتابع ابنك وتدعمه',s:'الإشراف والاختبارات والتأهيل'};
function head(active){
 return `<div class="card tz-head"><h2>تحفيظ القرآن الكريم</h2><p>دليل علمي تربوي لكل من يخدم الحفظ: المحفّظ والطالب وولي الأمر والمشرف، مع مكتبة مرتبة وأدوات حساب واختبار.</p>
 <nav class="tz-sub"><a href="#tahfeez" class="${active=='g'?'on':''}">الدليل</a><a href="#tahfeez-lib" class="${active=='l'?'on':''}">المكتبة العلمية</a><a href="#tahfeez-tools" class="${active=='t'?'on':''}">الأدوات</a></nav></div>`}
function card(x){return `<a class="tz-card" href="#t-${x.id}"><em class="tag">${esc(catName(x.c))}</em><b>${esc(x.t)}</b><span>${esc(x.s)}</span><i>${x.tr.split('').map(k=>TRI[k]).join(' · ')}</i></a>`}
const catName=c=>(C.cats.find(x=>x[0]==c)||['',''])[1];
function guide(){
 root().innerHTML=head('g')+`<div class="tz-tracks">${C.tracks.map(([k,n])=>`<button class="tz-tr${track==k?' on':''}" data-tr="${k}"><span class="si2"><svg class="ico" viewBox="0 0 24 24"><path d="${ICON[k]}"/></svg></span><span><b>${n}</b><small>${TDESC[k]}</small></span></button>`).join('')}</div>
 <div class="card tz-filter"><label class="srch"><svg class="ico" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="tz-q" type="search" placeholder="ابحث في موضوعات التحفيظ…" value="${esc(q)}" aria-label="بحث"></label>
 <div class="tz-chips"><button data-c="" class="${cat==''?'on':''}">الكل</button>${C.cats.map(([k,n])=>`<button data-c="${k}" class="${cat==k?'on':''}">${n}</button>`).join('')}</div></div>
 <p class="tz-count" id="tz-count" aria-live="polite"></p><div class="tz-grid" id="tz-grid"></div>`;
 list();
 root().querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>{track=track==b.dataset.tr?'':b.dataset.tr;guide()});
 root().querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{cat=b.dataset.c;guide()});
 $('tz-q').oninput=e=>{q=e.target.value;list()};
}
function list(){
 const nq=norm(q.trim());
 const r=C.items.filter(x=>(!track||x.tr.includes(track))&&(!cat||x.c==cat)&&(!nq||norm(x.t+' '+x.s+' '+JSON.stringify(x.b)).includes(nq)));
 $('tz-count').textContent=an(r.length)+' موضوعاً'+(track?' · '+TRI[track]:'')+(cat?' · '+catName(cat):'');
 $('tz-grid').innerHTML=r.length?r.map(card).join(''):'<div class="tz-empty">لا نتائج. جرّب كلمة أخرى أو أزل التصفية.<br><button class="btn" id="tz-clr">إزالة التصفية</button></div>';
 const c=$('tz-clr');if(c)c.onclick=()=>{track='';cat='';q='';guide()};
}
function lib(){
 root().innerHTML=head('l')+`<div class="tz-lib">${C.groups.map(([g,n])=>`<section class="card tz-g"><h3><span>${an(g)}</span>${n}</h3><ol>${C.items.filter(x=>x.g==g).map(x=>`<li><a href="#t-${x.id}"><b>${esc(x.k)}</b><small>${esc(x.s)}</small></a></li>`).join('')}</ol></section>`).join('')}</div>
 <p class="sm">تُضاف موضوعات جديدة إلى المكتبة تباعاً. وفي «الدليل» موضوعات أخرى في المتشابهات ومشكلات الحفظ والإشراف.</p>`;
}
function body(b){return b.map(x=>typeof x=='string'?`<p>${esc(x)}</p>`:x.h?`<h3>${esc(x.h)}</h3>`:x.l?`<ul>${x.l.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`:'').join('')}
function article(id){
 const x=C.items.find(i=>i.id==id);if(!x){guide();return}
 const rel=C.items.filter(i=>i.id!=x.id&&(i.c==x.c||(x.g&&i.g==x.g))).slice(0,4);
 root().innerHTML=head(x.g?'l':'g')+`<article class="card tz-art"><a class="tz-back" href="${x.g?'#tahfeez-lib':'#tahfeez'}">→ ${x.g?'المكتبة العلمية':'الدليل'}</a>
 <em class="tag">${esc(catName(x.c))}</em><h2>${esc(x.t)}</h2><p class="lead">${esc(x.s)}</p><div class="tz-for">لمن: ${x.tr.split('').map(k=>`<span>${TRI[k]}</span>`).join('')}</div>
 <div class="tz-body">${body(x.b)}</div>${x.r?`<div class="tz-ref"><h4>المصادر</h4><ul>${x.r.map(r=>`<li>${esc(r)}</li>`).join('')}</ul></div>`:''}</article>
 ${rel.length?`<h3 class="tz-relh">مواد ذات صلة</h3><div class="tz-grid">${rel.map(card).join('')}</div>`:''}`;
}

/* ---------- الأدوات ---------- */
const TOOLS=[
 ['plan','منشئ خطة الحفظ','جدول يومي بالصفحات والسور والتواريخ حتى نهاية الخطة.','M8 2v4M16 2v4M3 9h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2z'],
 ['spaced','منظم المراجعة والتثبيت','مراجعة الجديد على فترات متباعدة حتى يثبت.','M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 8v4l3 2'],
 ['amount','حاسبة مقدار الحفظ والإنجاز','كم حفظت بالآيات والصفحات والأجزاء، ونسبتها من المصحف.','M4 20V10M10 20V4M16 20v-7M22 20H2'],
 ['quiz','اختبار عشوائي في الحفظ','تُعرض بداية آية عشوائية من نطاقك، وتكمل أنت.','M9 9a3 3 0 1 1 4 2.8c-.6.3-1 .9-1 1.6V14M12 17.5v.01M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z'],
 ['mut','اختبار ضبط المتشابهات','آيات متطابقة إلا في كلمة: اختر الكلمة الصحيحة.','M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01'],
 ['weekly','مولّد برنامج مراجعة أسبوعي','توزيع المحفوظ على أيام الأسبوع في دورة ثابتة.','M3 5h18v16H3zM3 10h18M8 5v16M13 5v16'],
 ['khatm','حاسبة مدة ختم القرآن حفظاً','متى تختم حفظ القرآن بمقدارك الحالي؟','M12 2l3 7h7l-5.5 4.5 2 7.5-6.5-4.5-6.5 4.5 2-7.5L2 9h7z'],
 ['daily','مقدار المراجعة اليومية','كم تراجع يومياً لتختم محفوظك في المدة التي تختارها.','M12 8v4l3 3M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z']];
function tools(){
 root().innerHTML=head('t')+`<div class="tz-tools">${TOOLS.map(([k,n,d,ic])=>`<a class="sec" href="#tool-${k}"><span class="si2"><svg class="ico" viewBox="0 0 24 24"><path d="${ic}"/></svg></span><span class="sb2"><b>${n}</b><span>${d}</span></span></a>`).join('')}</div>
 <p class="sm">تعتمد الأدوات على ترقيم مصحف المدينة النبوية برواية حفص (٦٠٤ صفحات)، وعلى نص المصحف المعروض في المكتبة.</p>`;
}
function shell(k,inner){
 const t=TOOLS.find(x=>x[0]==k);
 root().innerHTML=head('t')+`<section class="card tz-tool" id="tz-print"><a class="tz-back noprint" href="#tahfeez-tools">→ الأدوات</a><h2>${t[1]}</h2><p class="lead">${t[2]}</p>${inner}</section>`;
}
const printBtn='<button class="btn noprint tz-pr" type="button" onclick="TAHFEEZ.print()"><svg class="ico" viewBox="0 0 24 24"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z"/></svg>طباعة النتيجة</button>';
const pageOpts=(sel)=>Array.from({length:604},(_,i)=>`<option value="${i+1}"${i+1==sel?' selected':''}>صفحة ${an(i+1)} · ${surNames(i+1)}</option>`).join('');
const juzChecks=id=>`<div class="tz-juz" id="${id}">${Array.from({length:30},(_,i)=>`<label><input type="checkbox" value="${i+1}"><span>${an(i+1)}</span></label>`).join('')}</div><p class="tz-quick noprint"><button type="button" class="btn" data-all="${id}">تحديد الكل</button><button type="button" class="btn" data-none="${id}">إلغاء التحديد</button></p>`;
const wdChecks=(id,def)=>`<div class="tz-wd" id="${id}">${[6,0,1,2,3,4,5].map(d=>`<label><input type="checkbox" value="${d}"${def.includes(d)?' checked':''}><span>${WD[d]}</span></label>`).join('')}</div>`;
const checked=id=>[...document.querySelectorAll('#'+id+' input:checked')].map(i=>+i.value);
function wireChecks(){root().querySelectorAll('[data-all]').forEach(b=>b.onclick=()=>{document.querySelectorAll('#'+b.dataset.all+' input').forEach(i=>i.checked=true);calc()});root().querySelectorAll('[data-none]').forEach(b=>b.onclick=()=>{document.querySelectorAll('#'+b.dataset.none+' input').forEach(i=>i.checked=false);calc()})}
let calc=()=>{};
function live(fn){calc=fn;root().querySelectorAll('.tz-tool input,.tz-tool select').forEach(e=>{e.addEventListener('input',fn);e.addEventListener('change',fn)});wireChecks();fn()}
const juzPages=js=>{const s=[];js.sort((a,b)=>a-b).forEach(j=>{for(let p=juzStart[j];p<=juzEnd[j];p++)s.push(p)});return s};
/* ترتيب الصفحات بحسب الاتجاه */
function seq(dir,startPage){
 if(dir=='f'){const r=[];for(let p=startPage;p<=604;p++)r.push(p);return r}
 const j0=juzOf(startPage),r=[];
 for(let p=startPage;p<=juzEnd[j0];p++)r.push(p);
 for(let j=j0-1;j>=1;j--)for(let p=juzStart[j];p<=juzEnd[j];p++)r.push(p);
 return r;
}
function seg(pages,fromQ,toQ){ // أرباع صفحات: من الربع fromQ إلى toQ (حصرياً) في المتسلسلة
 const a=Math.floor(fromQ/4),b=Math.floor((toQ-1)/4);const fa=fromQ%4,lb=(toQ-1)%4;
 const pa=pages[a],pb=pages[b];
 const part=(p,f,l)=>f==0&&l==3?'':f==0&&l==1?' (النصف الأول)':f==2&&l==3?' (النصف الثاني)':f==l?` (الربع ${['الأول','الثاني','الثالث','الرابع'][f]})`:` (${f==0?'':'من الربع '+an(f+1)+' '}${l==3?'إلى آخرها':'إلى الربع '+an(l+1)})`;
 if(a==b)return 'ص '+an(pa)+part(pa,fa,lb);
 const cont=pages.slice(a,b+1).every((p,i,arr)=>!i||p==arr[i-1]+1);
 if(cont&&fa==0&&lb==3)return 'ص '+an(pa)+'–'+an(pb);
 return 'ص '+an(pa)+part(pa,fa,3)+' ← ص '+an(pb)+part(pb,0,lb)+(b-a>1?' (معها '+an(b-a-1)+' صفحة بينهما)':'');
}
function nextDays(start,wd,n){const r=[];const d=new Date(start);let g=0;while(r.length<n&&g<4000){if(wd.includes(d.getDay()))r.push(new Date(d));d.setDate(d.getDate()+1);g++}return r}

const T={
plan(){shell('plan',`<div class="tz-form">
 <label class="f"><span>الاتجاه</span><select id="p-dir"><option value="b">بالأجزاء من جزء عمّ نزولاً (الأشهر للمبتدئين)</option><option value="f">من أول المصحف إلى آخره</option></select></label>
 <label class="f"><span>البداية</span><select id="p-start">${pageOpts(582)}</select></label>
 <label class="f"><span>مقدار الحفظ في اليوم</span><select id="p-amt"><option value="1">ربع صفحة</option><option value="2" selected>نصف صفحة</option><option value="3">ثلاثة أرباع صفحة</option><option value="4">صفحة</option><option value="6">صفحة ونصف</option><option value="8">صفحتان</option><option value="12">ثلاث صفحات</option></select></label>
 <label class="f"><span>تاريخ البدء</span><input type="date" id="p-date" value="${isoLocal(today())}"></label>
 <label class="f"><span>عدد الصفحات المطلوب حفظها</span><input id="p-n" type="number" min="1" max="604" value="23"></label>
 <div class="f full"><span>أيام الحفظ</span>${wdChecks('p-wd',[6,0,1,2,3])}</div></div><div id="p-out"></div>`);
 const sync=()=>{const dir=$('p-dir').value;const st=+$('p-start').value;const left=seq(dir,st).length;$('p-n').max=left};
 $('p-dir').onchange=()=>{$('p-start').value=$('p-dir').value=='b'?582:2;sync()};
 live(()=>{sync();const wd=checked('p-wd');const out=$('p-out');const amt=+$('p-amt').value;const all=seq($('p-dir').value,+$('p-start').value);let n=Math.min(Math.max(1,+$('p-n').value||1),all.length);
  if(!wd.length){out.innerHTML='<p class="tz-warn">اختر يوماً واحداً على الأقل للحفظ.</p>';return}
  const pages=all.slice(0,n),Qt=n*4,days=Math.ceil(Qt/amt);if(days>800){out.innerHTML='<p class="tz-warn">الخطة أطول من ٨٠٠ يوم حفظ. زد المقدار اليومي أو قلّل عدد الصفحات.</p>';return}
  const ds=nextDays(parseD($('p-date').value),wd,days);let rows='';
  for(let i=0;i<days;i++){const f=i*amt,t=Math.min(Qt,f+amt);const ps=[...new Set(pages.slice(Math.floor(f/4),Math.floor((t-1)/4)+1))];rows+=`<tr><td>${an(i+1)}</td><td>${fmtD(ds[i])}</td><td>${seg(pages,f,t)}</td><td>${[...new Set(ps.flatMap(p=>pageSur[p]))].map(s=>SN[s-1]).join('، ')}</td></tr>`}
  out.innerHTML=`<div class="tz-res"><div><b>${an(n)}</b><span>صفحة</span></div><div><b>${an(days)}</b><span>يوم حفظ</span></div><div><b>${an(Math.ceil((ds[days-1]-ds[0])/864e5/7)||1)}</b><span>أسبوعاً تقريباً</span></div><div><b class="sm2">${fmtD(ds[days-1])}</b><span>${hijri(ds[days-1])}</span></div></div>${printBtn}
  <div class="scroll"><table class="tz-t"><thead><tr><th>اليوم</th><th>التاريخ</th><th>المقدار</th><th>السور</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="sm">الربع تقسيم للصفحة إلى أربعة أجزاء متساوية تقريباً بالأسطر. يُستحسن أن يُعدَّل موضع الوقف ليكون عند تمام معنى.</p>`})},
spaced(){shell('spaced',`<div class="tz-form">
 <label class="f"><span>أول صفحة في الحفظ الجديد</span><select id="s-start">${pageOpts(582)}</select></label>
 <label class="f"><span>مقدار الحفظ اليومي</span><select id="s-amt"><option value="0.5">نصف صفحة</option><option value="1" selected>صفحة</option><option value="2">صفحتان</option></select></label>
 <label class="f"><span>تاريخ البدء</span><input type="date" id="s-date" value="${isoLocal(today())}"></label>
 <label class="f"><span>مدة الجدول</span><select id="s-n"><option value="14">أسبوعان</option><option value="30" selected>شهر</option><option value="60">شهران</option></select></label></div>
 <p class="sm">الطريقة: يُراجَع مقدار كل يوم بعد يوم، ثم بعد ٣ أيام، ثم بعد أسبوع، ثم بعد أسبوعين، ثم بعد شهر من حفظه. وهي طريقة المراجعة المتباعدة، تقوّي التثبيت بأقل وقت.</p><div id="s-out"></div>`);
 live(()=>{const st=+$('s-start').value,amt=+$('s-amt').value,n=+$('s-n').value,d0=parseD($('s-date').value);const GAP=[1,3,7,14,30];
  const portion=i=>{const a=st+i*amt,b=a+amt;if(a>604)return null;return amt<1?'ص '+an(Math.floor(a))+(a%1?' (النصف الثاني)':' (النصف الأول)'):(amt==1?'ص '+an(a):'ص '+an(a)+'–'+an(Math.min(604,b-1)))};
  let rows='',last=-1;for(let i=0;i<n;i++){const d=new Date(d0);d.setDate(d.getDate()+i);const nw=portion(i);if(nw)last=i;const rv=GAP.map(g=>i-g).filter(k=>k>=0&&portion(k)).map(k=>`${portion(k)} <small>(يوم ${an(k+1)})</small>`);
   rows+=`<tr><td>${an(i+1)}</td><td>${fmtD(d)}</td><td>${nw||'—'}</td><td>${rv.join('<br>')||'—'}</td></tr>`}
  $('s-out').innerHTML=printBtn+`<div class="scroll"><table class="tz-t"><thead><tr><th>اليوم</th><th>التاريخ</th><th>الحفظ الجديد</th><th>مراجعة التثبيت</th></tr></thead><tbody>${rows}</tbody></table></div>${st+(n)*amt>605?'<p class="sm">توقف الحفظ الجديد عند آخر المصحف.</p>':''}`})},
amount(){shell('amount',`<p class="sm noprint">حدّد الأجزاء التي تحفظها كاملة، ثم أضف السور التي تحفظها من أجزاء أخرى.</p>
 <div class="f"><span>الأجزاء المحفوظة كاملة</span>${juzChecks('a-juz')}</div>
 <details class="tz-more noprint"><summary>سور إضافية من أجزاء أخرى</summary><div class="tz-sur" id="a-sur">${SN.map((n,i)=>`<label><input type="checkbox" value="${i+1}"><span>${an(i+1)}. ${n}</span></label>`).join('')}</div></details><div id="a-out"></div>`);
 live(()=>{const js=checked('a-juz'),ss=checked('a-sur');const set=new Set();let ay=0;
  const addA=(s,a)=>{const k=s*1000+a;if(!set.has(k)){set.add(k);ay++}};
  js.forEach(j=>{const[s0,a0]=D.juz[j-1];const[s1,a1]=j<30?D.juz[j]:[115,1];for(let s=s0;s<=Math.min(s1,114);s++){const n=D.pages[s-1].length;for(let a=(s==s0?a0:1);a<=n;a++){if(s==s1&&a>=a1)break;addA(s,a)}}});
  ss.forEach(s=>{for(let a=1;a<=D.pages[s-1].length;a++)addA(s,a)});
  const pg=new Set();set.forEach(k=>pg.add(D.pages[Math.floor(k/1000)-1][k%1000-1]));
  const full=[...pg].filter(p=>{let all=true;for(const s of pageSur[p])D.pages[s-1].forEach((x,i)=>{if(x==p&&!set.has(s*1000+i+1))all=false});return all}).length;
  $('a-out').innerHTML=ay?`<div class="tz-res"><div><b>${an(ay)}</b><span>آية من ٦٢٣٦</span></div><div><b>${fx(ay/6236*100)}٪</b><span>من آيات القرآن</span></div><div><b>${an(full)}</b><span>صفحة كاملة من ٦٠٤</span></div><div><b>${fx(full/604*100)}٪</b><span>من صفحات المصحف</span></div></div>
  <p class="tz-note">${pg.size>full?'وتحفظ أجزاءً من '+an(pg.size-full)+' صفحة أخرى. ':''}بقي لك ${an(6236-ay)} آية، أي نحو ${an(604-full)} صفحة.</p>${printBtn}`:'<p class="tz-warn">حدّد ما تحفظه لتظهر النتيجة.</p>'})},
quiz(){shell('quiz',`<div class="tz-form">
 <label class="f"><span>من الجزء</span><select id="q-a">${Array.from({length:30},(_,i)=>`<option value="${i+1}"${i==29?' selected':''}>${an(i+1)}</option>`).join('')}</select></label>
 <label class="f"><span>إلى الجزء</span><select id="q-b">${Array.from({length:30},(_,i)=>`<option value="${i+1}"${i==29?' selected':''}>${an(i+1)}</option>`).join('')}</select></label>
 <label class="f"><span>عدد الأسئلة</span><select id="q-n"><option>5</option><option selected>10</option><option>20</option></select></label>
 <label class="f"><span>اسم السورة</span><select id="q-show"><option value="1">يظهر مع السؤال</option><option value="0">يُخفى حتى الإجابة</option></select></label></div>
 <p class="noprint"><button class="btn pri" id="q-go" type="button">ابدأ الاختبار</button></p><div id="q-out"></div>`);
 wireChecks();$('q-go').onclick=async()=>{$('q-out').innerHTML='<p class="tz-load">جارٍ تحميل نص المصحف…</p>';let Qx;try{Qx=await getQ()}catch(e){$('q-out').innerHTML='<p class="tz-warn">تعذّر تحميل نص المصحف.</p>';return}
  let a=+$('q-a').value,b=+$('q-b').value;if(a>b)[a,b]=[b,a];const pool=[];
  for(let j=a;j<=b;j++){const[s0,a0]=D.juz[j-1];const[s1,a1]=j<30?D.juz[j]:[115,1];for(let s=s0;s<=Math.min(s1,114);s++){const n=Qx[s-1].length;for(let k=(s==s0?a0:1);k<=n;k++){if(s==s1&&k>=a1)break;if(Qx[s-1][k-1].split(' ').length>=3)pool.push([s,k])}}}
  const n=Math.min(+$('q-n').value,pool.length),pick=[];const used=new Set();while(pick.length<n){const r=pool[Math.floor(Math.random()*pool.length)];const key=r.join(':');if(!used.has(key)){used.add(key);pick.push(r)}}
  let i=0,ok=0;const show=$('q-show').value=='1';const log=[];
  const step=()=>{if(i>=n){$('q-out').innerHTML=`<div class="tz-res"><div><b>${an(ok)} / ${an(n)}</b><span>إجابة صحيحة</span></div><div><b>${fx(ok/n*100)}٪</b><span>النسبة</span></div></div>${printBtn}<div class="scroll"><table class="tz-t"><thead><tr><th>#</th><th>الموضع</th><th>النتيجة</th></tr></thead><tbody>${log.map((l,k)=>`<tr><td>${an(k+1)}</td><td>${l[0]}</td><td>${l[1]?'✓':'✗'}</td></tr>`).join('')}</tbody></table></div><p class="noprint"><button class="btn pri" type="button" onclick="document.getElementById('q-go').click()">اختبار جديد</button></p>`;return}
   const[s,k]=pick[i];const w=Qx[s-1][k-1].split(' ');const lead=w.slice(0,Math.min(4,Math.ceil(w.length/3))).join(' ');const ref=`سورة ${SN[s-1]} · الآية ${an(k)}`;
   $('q-out').innerHTML=`<div class="tz-q"><p class="tz-qn">السؤال ${an(i+1)} من ${an(n)}${show?' · سورة '+SN[s-1]:''}</p><p class="tz-ayah">${esc(lead)} …</p><p class="sm">أكمل الآية والتي بعدها غيباً، ثم أظهر الإجابة.</p><button class="btn pri" type="button" id="q-rev">أظهر الإجابة</button><div id="q-ans"></div></div>`;
   $('q-rev').onclick=()=>{const nx=Qx[s-1][k];$('q-rev').remove();$('q-ans').innerHTML=`<p class="tz-ayah">${esc(Qx[s-1][k-1])} ﴿${an(k)}﴾${nx?' '+esc(nx)+' ﴿'+an(k+1)+'﴾':''}</p><p class="tz-qn">${ref}</p><p><button class="btn pri" type="button" data-r="1">أصبتُ</button> <button class="btn" type="button" data-r="0">أخطأتُ</button></p>`;
    $('q-ans').querySelectorAll('[data-r]').forEach(bt=>bt.onclick=()=>{const r=bt.dataset.r=='1';if(r)ok++;log.push([ref,r]);i++;step()})}};
  step()}},
mut(){shell('mut',`<p class="sm">آيات من المصحف تتطابق كلمةً بكلمة إلا في كلمة واحدة، استخرجتها الأداة من نص المصحف نفسه (${an(D.mut.length)} زوجاً). تُعرض الآية وفيها فراغ، فاختر الكلمة الصحيحة في موضعها.</p>
 <p class="noprint"><button class="btn pri" id="m-go" type="button">ابدأ الاختبار (١٠ أسئلة)</button></p><div id="m-out"></div>
 <p class="sm">المتشابهات الجزئية، كتشابه جزء من آية بجزء من أخرى، تحتاج إلى قاعدة بيانات محققة من كتب المتشابهات حتى تُضاف إلى الاختبار.</p>`);
 $('m-go').onclick=async()=>{let Qx;try{Qx=await getQ()}catch(e){$('m-out').innerHTML='<p class="tz-warn">تعذّر تحميل نص المصحف.</p>';return}
  const strip=w=>w.replace(/[ۖ-ۜ۞۩]/g,'');
  const pick=D.mut.slice().sort(()=>Math.random()-.5).slice(0,10).map(p=>Math.random()<.5?p:[p[2],p[3],p[0],p[1],p[4]]);
  let i=0,ok=0;const log=[];
  const step=()=>{if(i>=pick.length){$('m-out').innerHTML=`<div class="tz-res"><div><b>${an(ok)} / ${an(pick.length)}</b><span>إجابة صحيحة</span></div></div>${printBtn}<div class="scroll"><table class="tz-t"><thead><tr><th>الموضع</th><th>نظيره</th><th>النتيجة</th></tr></thead><tbody>${log.join('')}</tbody></table></div><p class="noprint"><button class="btn pri" type="button" onclick="document.getElementById('m-go').click()">اختبار جديد</button></p>`;return}
   const[s1,a1,s2,a2,ix]=pick[i];const w1=Qx[s1-1][a1-1].split(' ').filter(x=>strip(x)),w2=Qx[s2-1][a2-1].split(' ').filter(x=>strip(x));
   const right=strip(w1[ix]),wrong=strip(w2[ix]);const opts=Math.random()<.5?[right,wrong]:[wrong,right];
   const shown=w1.map((w,k)=>k==ix?'<span class="tz-gap">……</span>':esc(w)).join(' ');
   $('m-out').innerHTML=`<div class="tz-q"><p class="tz-qn">السؤال ${an(i+1)} من ${an(pick.length)} · سورة ${SN[s1-1]} · الآية ${an(a1)}</p><p class="tz-ayah">${shown}</p><p>${opts.map(o=>`<button class="btn tz-opt" type="button" data-o="${esc(o)}">${esc(o)}</button>`).join(' ')}</p><div id="m-ans"></div></div>`;
   $('m-out').querySelectorAll('[data-o]').forEach(bt=>bt.onclick=()=>{const r=bt.dataset.o==right;if(r)ok++;$('m-out').querySelectorAll('[data-o]').forEach(x=>{x.disabled=true;if(x.dataset.o==right)x.classList.add('pri')});
    log.push(`<tr><td>${SN[s1-1]} ${an(a1)}</td><td>${SN[s2-1]} ${an(a2)}</td><td>${r?'✓':'✗'}</td></tr>`);
    $('m-ans').innerHTML=`<p class="${r?'tz-good':'tz-warn'}">${r?'صحيح.':'الصحيح: '+esc(right)}</p><p class="tz-ayah sm3">${esc(Qx[s1-1][a1-1])} <small>(${SN[s1-1]} ${an(a1)})</small></p><p class="tz-ayah sm3">${esc(Qx[s2-1][a2-1])} <small>(${SN[s2-1]} ${an(a2)})</small></p><button class="btn pri" type="button" id="m-nx">التالي</button>`;$('m-nx').onclick=()=>{i++;step()}})};
  step()}},
weekly(){shell('weekly',`<div class="f"><span>الأجزاء المحفوظة</span>${juzChecks('w-juz')}</div>
 <div class="f"><span>أيام المراجعة</span>${wdChecks('w-wd',[6,0,1,2,3,4])}</div>
 <label class="f"><span>مدة الدورة (تختم فيها المحفوظ مرة)</span><select id="w-c"><option value="1">أسبوع</option><option value="2" selected>أسبوعان</option><option value="3">ثلاثة أسابيع</option><option value="4">أربعة أسابيع</option></select></label><div id="w-out"></div>`);
 document.querySelectorAll('#w-juz input').forEach(x=>{if(+x.value>=29)x.checked=true});
 live(()=>{const js=checked('w-juz'),wd=checked('w-wd'),c=+$('w-c').value;const o=$('w-out');if(!js.length||!wd.length){o.innerHTML='<p class="tz-warn">حدّد الأجزاء المحفوظة وأيام المراجعة.</p>';return}
  const pages=juzPages(js),slots=wd.length*c,per=pages.length/slots;const order=[6,0,1,2,3,4,5].filter(d=>wd.includes(d));let rows='',k=0;
  for(let w=0;w<c;w++)for(const d of order){const a=Math.round(k*per),b=Math.round((k+1)*per);const ps=pages.slice(a,b);rows+=`<tr><td>${c>1?'الأسبوع '+an(w+1)+' · ':''}${WD[d]}</td><td>${ps.length?'ص '+an(ps[0])+'–'+an(ps[ps.length-1]):'—'}</td><td>${an(ps.length)}</td><td>${ps.length?[...new Set(ps.map(juzOf))].map(j=>'ج'+an(j)).join('، '):''}</td></tr>`;k++}
  o.innerHTML=`<div class="tz-res"><div><b>${an(pages.length)}</b><span>صفحة محفوظة</span></div><div><b>${fx(per)}</b><span>صفحة في كل يوم مراجعة</span></div><div><b>${an(slots)}</b><span>يوماً لختم المحفوظ</span></div></div>${printBtn}<div class="scroll"><table class="tz-t"><thead><tr><th>اليوم</th><th>المراجعة</th><th>الصفحات</th><th>الجزء</th></tr></thead><tbody>${rows}</tbody></table></div>`})},
khatm(){shell('khatm',`<div class="tz-form">
 <label class="f"><span>ما حفظته حتى الآن (بالصفحات)</span><input id="k-done" type="number" min="0" max="604" value="0"></label>
 <label class="f"><span>مقدار الحفظ في اليوم</span><select id="k-amt"><option value="0.25">ربع صفحة</option><option value="0.5">نصف صفحة</option><option value="1" selected>صفحة</option><option value="1.5">صفحة ونصف</option><option value="2">صفحتان</option><option value="3">ثلاث صفحات</option></select></label>
 <label class="f"><span>تاريخ البدء</span><input type="date" id="k-date" value="${isoLocal(today())}"></label>
 <div class="f full"><span>أيام الحفظ في الأسبوع</span>${wdChecks('k-wd',[6,0,1,2,3])}</div></div><div id="k-out"></div>`);
 live(()=>{const done=Math.min(604,Math.max(0,+$('k-done').value||0)),amt=+$('k-amt').value,wd=checked('k-wd');const o=$('k-out');const left=604-done;
  if(!left){o.innerHTML='<p class="tz-good">أتممت حفظ القرآن كاملاً، بارك الله فيك.</p>';return}if(!wd.length){o.innerHTML='<p class="tz-warn">اختر يوماً واحداً على الأقل.</p>';return}
  const days=Math.ceil(left/amt),ds=nextDays(parseD($('k-date').value),wd,days),end=ds[days-1],cal=Math.round((end-ds[0])/864e5)+1;
  o.innerHTML=`<div class="tz-res"><div><b>${an(left)}</b><span>صفحة متبقية</span></div><div><b>${an(days)}</b><span>يوم حفظ</span></div><div><b>${fx(cal/30.44)}</b><span>شهراً تقريباً (${an(cal)} يوماً)</span></div><div><b class="sm2">${fmtD(end)}</b><span>${hijri(end)}</span></div></div>
  <p class="tz-note">بحفظ ${amt<1?(amt==.25?'ربع صفحة':'نصف صفحة'):fx(amt)+' صفحة'} في ${an(wd.length)} أيام أسبوعياً، تختم حفظ القرآن بإذن الله في التاريخ أعلاه، إن لم تنقطع.</p>${printBtn}`})},
daily(){shell('daily',`<div class="tz-form">
 <label class="f"><span>مقدار المحفوظ</span><select id="d-u"><option value="j">بالأجزاء</option><option value="p">بالصفحات</option></select></label>
 <label class="f"><span>الكمية</span><input id="d-n" type="number" min="1" value="5"></label>
 <label class="f"><span>تختم محفوظك مراجعةً كل</span><select id="d-c"><option value="7">أسبوع</option><option value="10">١٠ أيام</option><option value="14" selected>أسبوعين</option><option value="21">٣ أسابيع</option><option value="30">شهر</option></select></label>
 <label class="f"><span>وقت مراجعة الصفحة عندك (دقائق)</span><input id="d-m" type="number" min="1" max="15" value="3"></label></div><div id="d-out"></div>
 <p class="sm">الجزء في مصحف المدينة ٢٠ صفحة تقريباً. قِس وقت مراجعة صفحة واحدة عندك واكتبه، لتكون النتيجة أدق.</p>`);
 live(()=>{const u=$('d-u').value;$('d-n').max=u=='j'?30:604;const n=Math.max(1,+$('d-n').value||1);const pages=u=='j'?Math.min(n,30)*20:Math.min(n,604);const c=+$('d-c').value,m=+$('d-m').value||3;const per=pages/c;
  $('d-out').innerHTML=`<div class="tz-res"><div><b>${fx(per)}</b><span>صفحة يومياً</span></div><div><b>${fx(per/20)}</b><span>جزء يومياً</span></div><div><b>${an(Math.ceil(per*m))}</b><span>دقيقة يومياً تقريباً</span></div><div><b>${an(Math.round(365/c))}</b><span>ختمة لمحفوظك في السنة</span></div></div>
  <p class="tz-note">${per>40?'المقدار كبير؛ فكّر في إطالة مدة الدورة.':per<1?'مقدار يسير؛ يمكنك تقصير مدة الدورة لتثبيت أقوى.':'مقدار مناسب. قدّم المراجعة على الحفظ الجديد إذا ضاق الوقت.'}</p>${printBtn}`})}
};

/* ---------- التوجيه ---------- */
async function route(h){
 loading();
 try{if(h.startsWith('tool')||h=='tahfeez-tools')await getD();await getC()}catch(e){fail();return}
 if(h=='tahfeez-lib')lib();
 else if(h=='tahfeez-tools')tools();
 else if(h.startsWith('tool-')&&T[h.slice(5)])T[h.slice(5)]();
 else if(h.startsWith('t-'))article(h.slice(2));
 else guide();
}
window.TAHFEEZ={route,print(){document.body.classList.add('tz-printing');try{window.print()}catch(e){}setTimeout(()=>document.body.classList.remove('tz-printing'),500)}};
})();

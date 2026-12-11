/* أدوات تِبيان القرائية — تعتمد على بيانات المنصة نفسها (D و R و quran.json) ولا تختلق شيئاً */
(function(){
const {D,R,RN,ALL,SN,who,loadQ}=window.QAPI;
const el=id=>document.getElementById(id);
const AN='٠١٢٣٤٥٦٧٨٩',ar=n=>String(n).replace(/\d/g,d=>AN[d]);
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const root=()=>el('tl');
/* تطبيع النص العثماني للبحث */
const norm=s=>String(s).replace(/[ٱأإآ]/g,'ا').replace(/وٰ/g,'ا').replace(/ىٰ/g,'ى').replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g,'').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/\s+/g,' ').trim();
const loose=s=>norm(s).replace(/ا/g,'');
const SURAHS=()=>Object.keys(D).map(Number).sort((a,b)=>a-b);
const covered=()=>SURAHS().map(s=>'سورة '+SN[s-1]).join(' و');
const link=(s,a)=>`#s${s}-a${a}`;
const ref=(s,a)=>`${SN[s-1]} ${ar(a)}`;
/* القراءات في الكلمة: لكل راوٍ ما يقرأ به */
function rowsOf(V,i){const kk=V.k[i],ws=V.w.split(' '),wi=parseInt(i),bs=kk.find(v=>v.base),k=kk.filter(v=>!v.base),named=new Set(k.flatMap(v=>v.r)),kh=k.flatMap(v=>v.kh||[]);
 const base=(V.ten?window.QAPI.ALL10:ALL).filter(x=>!named.has(x)||kh.includes(x));
 return [...k.map(v=>({t:v.t||ws[wi],n:v.n,ids:v.r,kh:[...(v.kh||[]),...(v.kx||[])]})),{t:ws[wi],n:bs?bs.n:'كما في الآية',ids:base,kh,base:1}].filter(r=>r.ids.length)}
const USUL=/صلة|مد|البدل|إمالة|الإمالة|تقليل|التقليل|إبدال|الإبدال|تسهيل|التسهيل|النقل|السكت|تغليظ|ترقيق|إدغام|الإدغام|الإظهار|وقفا|وقفاً|الوقف/;
function entries(){const out=[];SURAHS().forEach(s=>D[s].forEach((V,a)=>{if(!V)return;const ws=V.w.split(' ');Object.keys(V.k).forEach(i=>{const rs=rowsOf(V,i);const nb=rs.filter(r=>!r.base);
 const u=nb.some(r=>USUL.test(r.n));out.push({s,a:a+1,i,word:ws[parseInt(i)],rows:rs,usul:u})})}));return out}
let E=null;const ent=()=>E||(E=entries());
function who2(r){return who(r.ids,r.kh||[])}
function miniTable(list){return `<div class="scroll"><table class="tl-t"><thead><tr><th>الموضع</th><th>الكلمة</th><th>الوجه</th><th>من قرأ به</th></tr></thead><tbody>${list.map(e=>e.rows.map((r,j)=>`<tr class="${j?'':'g'}">${j?'':`<td rowspan="${e.rows.length}"><a href="${link(e.s,e.a)}">${ref(e.s,e.a)}</a></td><td class="w" rowspan="${e.rows.length}">${e.word}</td>`}<td class="v"><span class="t">${r.t}</span><span class="n">${esc(r.n)}</span></td><td class="who">${who2(r)}</td></tr>`).join('')).join('')}</tbody></table></div>`}
const head=(t,d)=>`<section class="card pg tl"><h2>${t}</h2><p>${d}</p>`;
const cover=()=>`<p class="sm tl-cov">البيانات المُدخلة حتى الآن: ${covered()}. تُضاف السور تباعاً.</p>`;
/* ١. الباحث القرائي */
async function bahith(){root().innerHTML=head('الباحث القرائي','ابحث عن كلمة أو جزء من آية في القرآن كله، ثم افتح وجوه قراءتها.')+`<form id="tb-f" class="tz-form"><label class="f full"><span>الكلمة أو العبارة</span><input id="tb-q" required minlength="2" placeholder="مثال: مالك يوم الدين"></label><div class="f"><button class="btn pri" type="submit">بحث</button></div></form><div id="tb-r" aria-live="polite"></div>${cover()}</section>`;
 const Q=await loadQ();if(!Q)return;const NQ=Q.map(s=>s.map(loose));
 el('tb-f').onsubmit=e=>{e.preventDefault();const q=loose(el('tb-q').value);if(q.length<2)return;const res=[];NQ.forEach((s,si)=>s.forEach((t,ai)=>{if(t.includes(q))res.push([si+1,ai+1])}));
  el('tb-r').innerHTML=res.length?`<p class="sm">عدد المواضع: ${ar(res.length)}${res.length>100?'، تُعرض أول ١٠٠':''}.</p><ul class="tl-res">${res.slice(0,100).map(([s,a])=>{const V=D[s]&&D[s][a-1];const n=V?Object.keys(V.k).length:0;return `<li><div><b>${ref(s,a)}</b><p class="qt">${Q[s-1][a-1].replace(/\u065E/g,'\u08F1')}</p></div>${V?`<a class="btn pri" href="${link(s,a)}">وجوه القراءة${n?' ('+ar(n)+')':''}</a>`:'<span class="sm">وجوه هذه السورة تُضاف لاحقاً</span>'}</li>`}).join('')}</ul>`:'<p class="tz-warn">لا نتائج. جرّب كلمة أقصر أو بلا تشكيل.</p>'}}
/* ٢. موسوعة أصول القراءات */
function usul(){const L=ent().filter(e=>e.usul);
 root().innerHTML=head('موسوعة أصول القراءات','اختر الراوي لترى مراتب المد عنده، والأوجه المقدَّمة له، ومواضع الأصول التي له فيها خلاف في الآيات المُدخلة.')+`<div class="tz-form"><label class="f"><span>الراوي</span><select id="tu-r">${R.map(([q,rs])=>`<optgroup label="${q}">${rs.map(([id])=>`<option value="${id}">${RN[id]}</option>`).join('')}</optgroup>`).join('')}</select></label></div><div id="tu-o"></div>${cover()}<p class="sm">قراءات أبي جعفر ويعقوب وخلف العاشر (الدرة) تُضاف مع بياناتها.</p></section>`;
 const madd=[...document.querySelectorAll('[data-view=istilahat] dl')][1];const aw=[...document.querySelectorAll('[data-view=awjuh] .awc')];
 const draw=()=>{const id=el('tu-r').value,name=RN[id],qn=R.find(([q,rs])=>rs.some(([x])=>x==id))[0],short=R.flatMap(x=>x[1]).find(([x])=>x==id)[1];
  const md=madd?[...madd.querySelectorAll('dt')].filter(dt=>{const t=dt.nextElementSibling.textContent;return t.includes(short=='الدوري'?name:short)||t.includes(qn)}).map(dt=>dt.textContent):[];
  const card=aw.find(c=>c.querySelector('h3').textContent.trim()==name||c.querySelector('h3').textContent.trim()==short);
  const mine=L.map(e=>({...e,rows:e.rows.filter(r=>r.ids.includes(id)&&!r.base)})).filter(e=>e.rows.length);
  el('tu-o').innerHTML=`<div class="tl-g"><div class="tl-box"><h3>المد المنفصل</h3><p>${md.length?md.map(esc).join('، أو '):'—'}</p></div>${card?`<div class="tl-box"><h3>الأوجه المقدَّمة</h3>${card.querySelector('ol').outerHTML}</div>`:''}</div>
  <h3 class="ah3">مواضع الأصول عند ${name} (${ar(mine.length)})</h3>${mine.length?miniTable(mine):'<p class="sm">لا خلاف له في الأصول في الآيات المُدخلة.</p>'}`};
 el('tu-r').onchange=draw;draw()}
/* ٣. الباحث عن فرش الحروف */
function farsh(){const L=ent().filter(e=>!e.usul);
 root().innerHTML=head('الباحث عن فرش الحروف','كلمات الفرش التي اختلف فيها القرّاء، مرتبةً بترتيب المصحف. ابحث بكلمة أو اختر راوياً.')+`<div class="tz-form"><label class="f"><span>بحث في الكلمات</span><input id="tf-q" placeholder="مثال: يخدعون"></label><label class="f"><span>الراوي</span><select id="tf-r"><option value="">الكل</option>${ALL.map(id=>`<option value="${id}">${RN[id]}</option>`).join('')}</select></label></div><p class="sm" id="tf-c"></p><div id="tf-o"></div>${cover()}</section>`;
 const draw=()=>{const q=loose(el('tf-q').value),id=el('tf-r').value;const F=L.filter(e=>(!q||loose(e.word).includes(q)||e.rows.some(r=>loose(r.t).includes(q)))&&(!id||e.rows.some(r=>!r.base&&r.ids.includes(id))));
  el('tf-c').textContent='عدد المواضع: '+ar(F.length);el('tf-o').innerHTML=F.length?miniTable(F.slice(0,200)):'<p class="sm">لا نتائج.</p>'};
 el('tf-q').oninput=draw;el('tf-r').onchange=draw;draw()}
/* ٤. المقارن بين الروايات */
function readAs(V,id){const ws=V.w.split(' ');const out=ws.map(w=>({w,d:false,n:''}));Object.keys(V.k).forEach(i=>{const wi=parseInt(i);const r=rowsOf(V,i).filter(r=>r.ids.includes(id));const nb=r.filter(x=>!x.base);if(!nb.length)return;
 const x=nb[0];out[wi]={w:x.t,d:true,n:x.n+(r.length>1||(x.kh||[]).includes(id)?' (بخلف عنه)':'')};});return out}
function muqarin(){const S=SURAHS();
 root().innerHTML=head('المقارن بين الروايات','اختر آية وراويين، فتظهر الآية بقراءة كل منهما، وتُميَّز الكلمات التي يختلفان فيها.')+`<div class="tz-form"><label class="f"><span>السورة</span><select id="tm-s">${S.map(s=>`<option value="${s}">${SN[s-1]}</option>`).join('')}</select></label><label class="f"><span>الآية</span><select id="tm-a"></select></label><label class="f"><span>الراوي الأول</span><select id="tm-1">${ALL.map(id=>`<option value="${id}">${RN[id]}</option>`).join('')}</select></label><label class="f"><span>الراوي الثاني</span><select id="tm-2">${ALL.map(id=>`<option value="${id}" ${id=='w'?'selected':''}>${RN[id]}</option>`).join('')}</select></label></div><div id="tm-o"></div>${cover()}</section>`;
 el('tm-1').value='hf';
 const fillA=()=>{const s=+el('tm-s').value;el('tm-a').innerHTML=D[s].map((V,i)=>V?`<option value="${i+1}">${ar(i+1)}${V.full?' ✦':''}</option>`:'').join('')};
 const draw=()=>{const s=+el('tm-s').value,a=+el('tm-a').value,V=D[s][a-1];if(!V)return;const A1=el('tm-1').value,A2=el('tm-2').value,x=readAs(V,A1),y=readAs(V,A2);
  const diff=x.map((w,i)=>w.w!=y[i].w||w.n!=y[i].n);
  const line=(arr,id)=>`<div class="tm-c"><h3>${RN[id]}</h3><p class="qt">${arr.map((w,i)=>diff[i]?`<mark title="${esc(w.n||'كما في الآية')}">${w.w}</mark>`:w.w).join(' ')}</p></div>`;
  const L=x.map((w,i)=>diff[i]?`<li><b>${V.w.split(' ')[i]}</b>: ${RN[A1]} ${esc(w.n||'كما في الآية')}، و${RN[A2]} ${esc(y[i].n||'كما في الآية')}.</li>`:'').join('');
  el('tm-o').innerHTML=`<div class="tm-g">${line(x,A1)}${line(y,A2)}</div>${L?`<h3 class="ah3">مواضع الاختلاف</h3><ul class="lst">${L}</ul>`:'<p class="tz-good">يتفق الراويان في هذه الآية'+(V.full?'.':' في الفرش (أصول هذه الآية لم تُدخل كاملة بعد).')+'</p>'}<p class="sm">${V.full?'هذه الآية مُدخلة بأصولها وفرشها.':'هذه الآية مُدخل فيها الفرش والأصول المطّردة فقط.'} المد المنفصل والمتصل لا يُكرَّر في المقارنة. <a href="${link(s,a)}">افتح جدول الآية كاملاً</a></p>`};
 el('tm-s').onchange=()=>{fillA();draw()};['tm-a','tm-1','tm-2'].forEach(i=>el(i).onchange=draw);fillA();draw()}
/* ٥. معجم المصطلحات القرائية */
const TERMS=[['القراءة','ما يُنسب إلى أحد الأئمة القرّاء العشرة مما اتفق عليه راوياه، كقراءة نافع.'],['الرواية','ما يُنسب إلى الآخذ عن الإمام وإن سفل، كرواية قالون عن نافع.'],['الطريق','ما يُنسب إلى الآخذ عن الراوي وإن سفل، كطريق الأزرق عن ورش.'],['الوجه','ما يُخيَّر فيه القارئ من الأداء، فبأيّه قرأ أجزأه، كأوجه البسملة بين السورتين.'],['الخلاف الواجب','خلاف القراءات والروايات والطرق، ولا بد للقارئ من الإتيان به كله في الجمع.'],['الخلاف الجائز','خلاف الأوجه التي على سبيل التخيير، فيكفي الإتيان بأحدها.'],['الأصول','القواعد المطّردة التي يكثر دورها ويندرج تحتها جزئيات كثيرة، كالمد والإدغام والإمالة.'],['فرش الحروف','الكلمات المختلف فيها التي يقلّ دورها ولا تطّرد، سُمّيت فرشاً لانتشارها في السور.'],['الإمالة الكبرى','أن تُقرَّب الفتحة من الكسرة والألف من الياء كثيراً، وتُسمّى الإضجاع.'],['التقليل','الإمالة الصغرى: النطق بين الفتح والإمالة الكبرى، ويُسمّى بين بين.'],['الإدغام الكبير','إدغام الحرف المتحرك في مثله أو مقاربه، وهو للسوسي عن أبي عمرو في الشاطبية.'],['الإشمام','ضمّ الشفتين بعيد إسكان الحرف بلا صوت، ويُطلق أيضاً على خلط حرف بحرف كإشمام الصاد صوت الزاي، وحركة بحركة كإشمام كسرة القاف الضم في «قيل».'],['الروم','الإتيان ببعض الحركة عند الوقف بصوت خفي.'],['الاختلاس','الإسراع بالحركة حتى يذهب أكثرها، كما في «بارئكم» للدوري عن أبي عمرو.'],['صلة ميم الجمع','وصل ميم الجمع بواو لفظية إذا وقعت قبل متحرك، وهي لابن كثير وقالون بخلفه، ولورش قبل الهمز.'],['هاء الكناية','هاء الضمير الدالة على المفرد الغائب، وتُوصل بواو أو ياء بشروط معروفة.'],['النقل','نقل حركة الهمزة إلى الساكن قبلها مع حذف الهمزة، وهو لورش.'],['السكت','قطع الصوت زمناً يسيراً دون تنفس بنية العود إلى القراءة.'],['التسهيل','النطق بالهمزة بينها وبين حرف المد المجانس لحركتها.'],['الإبدال','جعل الهمزة حرف مد خالصاً من جنس حركة ما قبلها.'],['مد البدل','ما تقدّمت فيه الهمزة على حرف المد، وفيه لورش من طريق الأزرق القصر والتوسط والإشباع.'],['تغليظ اللام','تفخيم اللام المفتوحة بعد الصاد والطاء والظاء بشروطها، وهو لورش من طريق الأزرق.'],['ترقيق الراء','لورش أصل في ترقيق الراء المفتوحة والمضمومة بعد الكسر أو الياء الساكنة بشروط.'],['التحريرات','تنقيح القراءة من الخلط والتركيب، ببيان ما يجتمع من الأوجه وما يمتنع.'],['العشر الصغرى','القراءات العشر من طريق الشاطبية والدرة.'],['العشر الكبرى','القراءات العشر من طريق طيبة النشر بطرقها الكثيرة.']];
function mujam(){const extra=[...document.querySelectorAll('[data-view=istilahat] dl')].slice(0,1).flatMap(dl=>[...dl.querySelectorAll('dt')].map(dt=>[dt.textContent,dt.nextElementSibling.textContent+' (رمز في جداول المنصة)']));
 const ALLT=[...TERMS,...extra].sort((a,b)=>a[0].localeCompare(b[0],'ar'));
 root().innerHTML=head('معجم المصطلحات القرائية','تعريفات مختصرة للمصطلحات المستعملة في علم القراءات وفي جداول المنصة.')+`<div class="tz-form"><label class="f full"><span>ابحث عن مصطلح</span><input id="tj-q" placeholder="مثال: الإشمام"></label></div><dl class="tj" id="tj-o"></dl><p class="sm">التعريفات ملخّصة من كتب الفن المشهورة، كالنشر لابن الجزري وشروح الشاطبية.</p></section>`;
 const draw=()=>{const q=norm(el('tj-q').value);const L=ALLT.filter(([t,d])=>!q||norm(t).includes(q)||norm(d).includes(q));el('tj-o').innerHTML=L.length?L.map(([t,d])=>`<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join(''):'<p class="sm">لا نتائج.</p>'};
 el('tj-q').oninput=draw;draw()}
/* ٦. شجرة القراء والرواة والطرق */
const DURRA=[['أبو جعفر المدني',[['ابن وردان','من طريق الفضل بن شاذان'],['ابن جمّاز','من طريق الهاشمي']]],['يعقوب الحضرمي',[['رُويس','من طريق النخّاس'],['رَوح','من طريق ابن وهب']]],['خلف العاشر',[['إسحاق الورّاق','من طريق ابن أبي عمر'],['إدريس الحدّاد','من طريق الشطّي']]]];
function shajara(){const Sh=[...document.querySelectorAll('[data-view=qurra] .qr>li')].map(li=>[li.querySelector('.qh b').textContent,[...li.querySelectorAll('.rv')].map(p=>[p.querySelector('strong').textContent,(p.querySelector('span')||{}).textContent||''])]);
 const node=([q,rs],k,src)=>`<li class="tr-q"><div class="tr-n"><span>${ar(k)}</span><b>${esc(q)}</b><small>${src}</small></div><ul>${rs.map(([r,t])=>`<li><div class="tr-r"><b>${esc(r)}</b></div><ul><li><div class="tr-t">${esc(t)}</div></li></ul></li>`).join('')}</ul></li>`;
 root().innerHTML=head('شجرة القراء والرواة والطرق','كل إمام من الأئمة العشرة، وراوياه، وطريق كل راوٍ في الشاطبية والدرة (العشر الصغرى).')+`<div class="tr-k"><span class="tr-n">الإمام</span><span class="tr-r">الراوي</span><span class="tr-t">الطريق</span></div><ul class="tree">${Sh.map((x,i)=>node(x,i+1,'الشاطبية')).join('')}${DURRA.map((x,i)=>node(x,i+8,'الدرة')).join('')}</ul></section>`}
/* ٧. مولّد جداول القراءات */
function jadawil(){const S=SURAHS();
 root().innerHTML=head('مولّد جداول القراءات','اختر السورة ومدى الآيات ونوع الخلاف، فيُنشأ جدول علمي جاهز للطباعة أو الحفظ PDF.')+`<form id="tg-f" class="tz-form"><label class="f"><span>السورة</span><select id="tg-s">${S.map(s=>`<option value="${s}">${SN[s-1]}</option>`).join('')}</select></label><label class="f"><span>من الآية</span><input id="tg-a" type="number" min="1" value="1"></label><label class="f"><span>إلى الآية</span><input id="tg-b" type="number" min="1" value="7"></label><label class="f"><span>نوع الخلاف</span><select id="tg-k"><option value="all">الأصول والفرش</option><option value="farsh">الفرش فقط</option><option value="usul">الأصول فقط</option></select></label><div class="f" style="align-self:end"><button class="btn pri" type="submit">إنشاء الجدول</button></div></form><div id="tg-o"></div></section>`;
 el('tg-s').onchange=()=>{const s=+el('tg-s').value;el('tg-b').value=Math.min(D[s].length,s==1?7:10)};
 el('tg-f').onsubmit=e=>{e.preventDefault();const s=+el('tg-s').value,n=D[s].length;let a=Math.max(1,+el('tg-a').value||1),b=Math.min(n,+el('tg-b').value||a);if(b<a)[a,b]=[b,a];const k=el('tg-k').value;
  const L=ent().filter(x=>x.s==s&&x.a>=a&&x.a<=b&&(k=='all'||(k=='usul')==x.usul));
  el('tg-o').innerHTML=`<div class="tg-doc" id="tg-doc"><div class="tg-h"><b>جدول القراءات السبع</b><span>سورة ${SN[s-1]} · الآيات ${ar(a)}–${ar(b)} · ${({all:'الأصول والفرش',farsh:'الفرش',usul:'الأصول'})[k]}</span></div>${L.length?miniTable(L):'<p>لا خلاف في هذا المدى بحسب الاختيار.</p>'}<p class="sm">المد المنفصل والمتصل لا يُكرَّر في الجدول. المصدر: منصة تِبيان · الشاطبية · «الشموس النيرات» وموسوعة القراءات.</p></div><p><button class="btn pri" type="button" id="tg-p">طباعة أو حفظ PDF</button></p>`;
  el('tg-p').onclick=()=>{document.body.classList.add('tg-printing');try{window.print()}catch(_){}setTimeout(()=>document.body.classList.remove('tg-printing'),800)}}}
/* القائمة */
const LIST=[['bahith','الباحث القرائي','البحث عن كلمة أو آية ووجوه قراءتها','M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5'],['usul','موسوعة أصول القراءات','عرض أصول القرّاء ورواياتهم','M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM9 8h7M9 11.5h5'],['farsh','الباحث عن فرش الحروف','الوصول إلى مواضع الفرش ووجوهها','M4 6h16M4 12h10M4 18h7'],['muqarin','المقارن بين الروايات','مقارنة أوجه القراءة في موضع محدد','M8 4v16M16 4v16M4 8h4M16 16h4'],['mujam','معجم المصطلحات القرائية','تعريف المصطلحات القرائية','M6 3h9l4 4v14H6zM9 12h6M9 16h4'],['shajara','شجرة القراء والرواة والطرق','العلاقات بين القرّاء والرواة والطرق','M12 3v6M12 9l-6 5M12 9l6 5M6 14v5M18 14v5'],['jadawil','مولّد جداول القراءات','إنشاء جداول علمية قابلة للطباعة','M4 5h16v14H4zM4 10h16M10 5v14']];
const FN={bahith,usul,farsh,muqarin,mujam,shajara,jadawil};
function list(){root().innerHTML=`<div class="sh2" style="margin-top:10px"><span class="eyb">علوم القراءات</span><h2>أدوات <b>تِبيان</b> القرائية</h2><p>أدوات للبحث والمقارنة وإنشاء الجداول، مبنية على بيانات المنصة الموثّقة.</p></div><div class="secs">${LIST.map(([k,t,d,ic],i)=>`<a class="sec" href="#t-${k}"><span class="si2"><svg class="ico" viewBox="0 0 24 24"><path d="${ic}"/></svg></span><span class="sb2"><b>${ar(i+1)}. ${t}</b><span>${d}</span></span></a>`).join('')}</div>`}
function route(h){const k=h.replace(/^t-/,'');(FN[k]||list)()}
window.TOOLS={route};
})();

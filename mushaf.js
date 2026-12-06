/* مصحف حفص التفاعلي — نص المصحف من quran.json، وأرقام الصفحات والأجزاء من quran-meta (مصحف المدينة ٦٠٤ صفحات) */
(function(){
const {D,SN,SC,loadQ}=window.QAPI;
const el=id=>document.getElementById(id);
const AN='٠١٢٣٤٥٦٧٨٩',ar=n=>String(n).replace(/\d/g,d=>AN[d]);
const JUZ=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر','الثالث عشر','الرابع عشر','الخامس عشر','السادس عشر','السابع عشر','الثامن عشر','التاسع عشر','العشرون','الحادي والعشرون','الثاني والعشرون','الثالث والعشرون','الرابع والعشرون','الخامس والعشرون','السادس والعشرون','السابع والعشرون','الثامن والعشرون','التاسع والعشرون','الثلاثون'];
const LK='tibyan-mushaf';
let M=null,Q=null,pg=1,sel=null;
const idx=(s,a)=>s*1000+a;
const pageOf=(s,a)=>{let lo=0,hi=603;while(lo<hi){const mid=(lo+hi+1)>>1;const [ps,pa]=M.p[mid];if(idx(ps,pa)<=idx(s,a))lo=mid;else hi=mid-1}return lo+1};
const juzOf=(s,a)=>{let j=0;M.j.forEach(([js,ja],i)=>{if(idx(js,ja)<=idx(s,a))j=i});return j+1};
function versesOf(p){const [s0,a0]=M.p[p-1],end=p<604?M.p[p]:[115,1];const out=[];let s=s0,a=a0;while(idx(s,a)<idx(end[0],end[1])){out.push([s,a]);a++;if(a>SC[s-1]){s++;a=1}}return out}
function ui(){const v=document.querySelector('[data-view=mushaf] .card');
 v.innerHTML=`<div class="mz-top"><h2>مصحف حفص التفاعلي</h2><p class="sm">برواية حفص عن عاصم، بترقيم صفحات مصحف المدينة (٦٠٤ صفحات). اضغط أي آية لخياراتها.</p></div>
 <div class="mz-bar"><label class="f"><span>السورة</span><select id="mz-s">${SN.map((n,i)=>`<option value="${i+1}">${ar(i+1)}. ${n}</option>`).join('')}</select></label>
 <label class="f"><span>الآية</span><select id="mz-a"></select></label>
 <label class="f"><span>الصفحة</span><input id="mz-p" type="number" min="1" max="604" inputmode="numeric"></label>
 <label class="f"><span>الجزء</span><select id="mz-j">${JUZ.map((n,i)=>`<option value="${i+1}">${ar(i+1)}. الجزء ${n}</option>`).join('')}</select></label></div>
 <div class="mz-nav"><button class="btn" id="mz-next" type="button">الصفحة التالية ←</button><span id="mz-info" class="sm"></span><button class="btn" id="mz-prev" type="button">→ الصفحة السابقة</button></div>
 <div class="mz-page" id="mz-body" tabindex="0" aria-live="polite"><div class="load">جارٍ تحميل المصحف…</div></div>
 <div class="mz-nav"><button class="btn" id="mz-next2" type="button">الصفحة التالية ←</button><button class="btn" id="mz-bm" type="button">☆ ضع علامة هنا</button><button class="btn" id="mz-prev2" type="button">→ الصفحة السابقة</button></div>
 <div id="mz-pop" class="mz-pop" hidden></div>`;
 el('mz-s').onchange=()=>{const s=+el('mz-s').value;go(pageOf(s,1),[s,1])};
 el('mz-a').onchange=()=>{const s=+el('mz-s').value,a=+el('mz-a').value;go(pageOf(s,a),[s,a])};
 el('mz-p').onchange=()=>go(Math.min(604,Math.max(1,+el('mz-p').value||1)));
 el('mz-j').onchange=()=>{const [s,a]=M.j[+el('mz-j').value-1];go(pageOf(s,a))};
 [['mz-next',1],['mz-next2',1],['mz-prev',-1],['mz-prev2',-1]].forEach(([i,d])=>el(i).onclick=()=>go(pg+d));
 el('mz-bm').onclick=()=>{try{localStorage.setItem(LK+'-bm',pg)}catch(_){}el('mz-bm').textContent='★ العلامة على صفحة '+ar(pg)};
 const b=el('mz-body');b.addEventListener('keydown',e=>{if(e.key=='ArrowLeft')go(pg+1);if(e.key=='ArrowRight')go(pg-1)});
 let x0=null;b.addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});b.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>60)go(pg+(dx>0?1:-1));x0=null});
 b.addEventListener('click',e=>{const v=e.target.closest('[data-v]');if(!v)return;const [s,a]=v.dataset.v.split(':').map(Number);pop(s,a,v)});
 document.addEventListener('click',e=>{const p=el('mz-pop');if(p&&!p.hidden&&!e.target.closest('#mz-pop,[data-v]'))hide()});
}
function hide(){const p=el('mz-pop');if(p)p.hidden=true;document.querySelectorAll('.mz-page .on').forEach(x=>x.classList.remove('on'))}
function pop(s,a,node){hide();document.querySelectorAll(`[data-v="${s}:${a}"]`).forEach(x=>x.classList.add('on'));const p=el('mz-pop'),V=D[s]&&D[s][a-1];
 p.innerHTML=`<b>${SN[s-1]} · الآية ${ar(a)}</b><span class="sm">الصفحة ${ar(pg)} · الجزء ${ar(juzOf(s,a))}</span><div>${V?`<a class="btn pri" href="#s${s}-a${a}">وجوه القراءات${Object.keys(V.k).length?' ('+ar(Object.keys(V.k).length)+')':''}</a>`:'<span class="sm">وجوه هذه الآية تُضاف لاحقاً</span>'}<button class="btn" type="button" id="mz-cp">نسخ الآية</button><button class="btn" type="button" id="mz-sh">مشاركة</button></div>`;
 const r=node.getBoundingClientRect(),host=el('mz-body').getBoundingClientRect();p.hidden=false;p.style.top=(r.bottom-host.top+el('mz-body').offsetTop+8)+'px';
 const txt=`${Q[s-1][a-1]} [${SN[s-1]}: ${a}]`;
 el('mz-cp').onclick=async()=>{try{await navigator.clipboard.writeText(txt);el('mz-cp').textContent='نُسخت ✓'}catch(_){el('mz-cp').textContent='تعذّر النسخ'}};
 el('mz-sh').onclick=()=>{const u=location.href.split('#')[0]+'#p-'+pg;if(navigator.share)navigator.share({text:txt,url:u}).catch(()=>{});else window.open('https://wa.me/?text='+encodeURIComponent(txt+'\n'+u),'_blank','noopener')}}
function draw(mark){const vs=versesOf(pg);const b=el('mz-body');let h='',prevS=null;
 vs.forEach(([s,a])=>{if(a==1){if(prevS!==null||true)h+=`</p><div class="mz-sh"><span>سورة ${SN[s-1]}</span></div>`+(s!=1&&s!=9?'<p class="mz-bs">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>':'')+'<p class="mz-tx">'}
  else if(prevS===null)h+='<p class="mz-tx">';prevS=s;
  h+=`<span class="mz-v" data-v="${s}:${a}">${Q[s-1][a-1].replace(/[&<>]/g,'').replace(/\u065E/g,'\u08F1').replace(/\u2009/g,' ')}</span> <span class="mz-n" data-v="${s}:${a}">${ar(a)}</span> `});
 const [s0,a0]=vs[0],[s1]=vs[vs.length-1];
 b.innerHTML=`<div class="mz-hd"><span>${s0==s1?'سورة '+SN[s0-1]:'سورة '+SN[s0-1]+' – '+SN[s1-1]}</span><span>الجزء ${JUZ[juzOf(s0,a0)-1]}</span></div>`+(h+'</p>').replace(/^<\/p>/,'')+`<div class="mz-ft">${ar(pg)}</div>`;
 el('mz-s').value=s0;fillA(s0,a0);el('mz-p').value=pg;el('mz-j').value=juzOf(s0,a0);el('mz-info').textContent='صفحة '+ar(pg)+' من ٦٠٤';
 ['mz-prev','mz-prev2'].forEach(i=>el(i).disabled=pg==1);['mz-next','mz-next2'].forEach(i=>el(i).disabled=pg==604);
 const bm=+(localStorage.getItem(LK+'-bm')||0);el('mz-bm').textContent=bm==pg?'★ العلامة على هذه الصفحة':'☆ ضع علامة هنا'+(bm?' (علامتك: ص '+ar(bm)+')':'');
 if(mark){const n=b.querySelector(`.mz-v[data-v="${mark[0]}:${mark[1]}"]`);if(n){n.classList.add('on');n.scrollIntoView({block:'center',behavior:'smooth'})}}}
function fillA(s,a){if(el('mz-a').dataset.s!=s){el('mz-a').innerHTML=Array.from({length:SC[s-1]},(_,i)=>`<option value="${i+1}">${ar(i+1)}</option>`).join('');el('mz-a').dataset.s=s}el('mz-a').value=a}
function go(p,mark){pg=Math.min(604,Math.max(1,p));hide();try{localStorage.setItem(LK,pg)}catch(_){}draw(mark);if(!mark)el('mz-body').scrollIntoView({block:'nearest'});try{history.replaceState(null,'','#p-'+pg)}catch(_){}}
async function open(p){if(!el('mz-body'))ui();
 if(!M){try{M=await (await fetch('mushaf-meta.json')).json()}catch(_){el('mz-body').textContent='تعذّر تحميل بيانات الصفحات.';return}}
 Q=await loadQ();if(!Q)return;
 let start=p||+(localStorage.getItem(LK)||0)||1;pg=Math.min(604,Math.max(1,start));draw()}
window.MUSHAF={open};
})();

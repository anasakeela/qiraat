// مستخرج أوجه nquran.com — يُشغَّل في متصفح على صفحة من www.nquran.com (نفس النطاق)
// الاستعمال: الصق الملف في الكونسول، ثم: go(3,1,80)  وانتظر window.done==1
// الناتج يظهر نصاً في الصفحة؛ يُلحق كما هو بـ tools/raw/nq_raw.txt ثم: python3 tools/nq_import.py
// مهم: لا تُعِد تحميل الصفحة بين الدفعات، فأرقام العبارات (P) والأبواب (G) تستمر من آخر رقم في nq_raw.txt
(async()=>{
window.Q=await fetch('https://anasakeela.github.io/qiraat/quran.json').then(r=>r.json());
window.ST=window.ST||{P:[],PI:{},GL:[],GI:{},sent:0,gsent:0};
window.NQ={};
NQ.IM={'نافع':['q','w'],'ابن كثير':['b','qn'],'أبو عمرو':['d','s'],'ابن عامر':['h','z'],'عاصم':['sh','hf'],'حمزة':['kh','kd'],'الكسائي':['ah','dk'],'أبو جعفر':['aw','aj'],'يعقوب':['rw','rh'],'خلف العاشر':['is','id']};
NQ.RW=[['قالون','q'],['ورش','w'],['البزي','b'],['قنبل','qn'],['السوسي','s'],['هشام','h'],['ابن ذكوان','z'],['شعبة','sh'],['حفص','hf'],['خلاد','kd'],['خلف','kh'],['أبو الحارث','ah'],['ابن وردان','aw'],['ابن جماز','aj'],['رويس','rw'],['روح','rh'],['إسحاق','is'],['إدريس','id']];
NQ.G=[['ميم الجمع','ميم الجمع'],['السكت','النقل والسكت'],['النقل','النقل والسكت'],['البدل','مد البدل'],['هاء التأنيث','هاء التأنيث'],['تاء التأنيث','هاء التأنيث'],['الإمالة','الإمالة'],['بالإمالة','الإمالة'],['التقليل','الإمالة'],['بالتقليل','الإمالة'],['ياء الإضافة','ياءات الإضافة'],['الياء وصلا','ياءات الزوائد'],['الزائدة','ياءات الزوائد'],['الراء','الراءات'],['اللام','اللامات'],['الإدغام','الإدغام'],['بالإدغام','الإدغام'],['الإظهار','الإدغام'],['الغنة','الغنة'],['هاء الكناية','هاء الكناية'],['الضمير','هاء الكناية'],['المنفصل','المد'],['المتصل','المد'],['مد اللين','المد'],['الهمز','الهمز'],['الهمزة','الهمز'],['الهمزتين','الهمز'],['هاء السكت','هاء السكت']];
NQ.FARSH=/(بالتاء|بالياء|بالنون|بالتشديد|بالتخفيف|بتشديد|بتخفيف|بالرفع|بالنصب|بالجر|بالتنوين|بغير|بزيادة|بحذف الألف|بإثبات الألف|بالجمع|بالإفراد|مبنيا|ببناء|بفتح|بضم|بكسر|بإسكان|بسكون|بالقصر)/;
NQ.C={q:'a',w:'b',b:'c',qn:'d',d:'e',s:'f',h:'g',z:'h',sh:'i',hf:'j',kh:'k',kd:'l',ah:'m',dk:'n',aw:'o',aj:'p',rw:'r',rh:'s',is:'t',id:'u'};
NQ.sk=s=>s.normalize('NFC').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[اٱأإآءىيوئؤ\s]/g,'').replace(/ة/g,'ه');
NQ.sk2=s=>s.normalize('NFC').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[اٱأإآءى\s]/g,'').replace(/[ئ]/g,'ي').replace(/ؤ/g,'و').replace(/ة/g,'ه');
NQ.pidx=t=>{if(!(t in ST.PI)){ST.PI[t]=ST.P.length;ST.P.push(t)}return ST.PI[t]};
NQ.gidx=t=>{if(!(t in ST.GI)){ST.GI[t]=ST.GL.length;ST.GL.push(t)}return ST.GI[t]};
NQ.bab=n=>{const h=NQ.G.filter(([k])=>n.includes(k));if(h.length)return h[0][1];return NQ.FARSH.test(n)?'فرش':'أخرى'};
NQ.readers=ol=>{const out=[];for(const d of ol.children){const parts=[];let cur=[];for(const c of d.children){if(c.tagName=='DIV'){if(cur.length)parts.push(cur);cur=[]}else cur.push(c.textContent.trim())}if(cur.length)parts.push(cur);
 for(const p of parts){if(p.includes('عن')){const rn=p[0],im=p[p.length-1];let code;if(rn=='الدوري')code=im=='الكسائي'?'dk':'d';else{const f=NQ.RW.find(([k])=>rn.startsWith(k));code=f?f[1]:'?'}out.push(code)}else{const nm=p.join(' ');if(nm=='باقي الرواة')return 'BASE';const c=NQ.IM[nm];if(c)out.push(...c);else out.push('?')}}}return out};
window.parseVerse=async function(s,a){const sk=NQ.sk;
 const html=await fetch(`/ar/index.php?group=tb1&tpath=2&sorano=${s}&ayano=${a}`).then(r=>r.text());
 const doc=new DOMParser().parseFromString(html,'text/html');
 const hs=[...doc.querySelectorAll('h2')].filter(h=>h.textContent.includes('في قوله تعالى'));
 const words=Q[s-1][a-1].split(' ');let full='',starts=[];words.map(sk).forEach(w=>{starts.push(full.length);full+=w});
 const used=new Set();const full0=full,starts0=starts;const blocks=[];
 for(const h of hs){full=full0;starts=starts0;const word=h.querySelector('strong').textContent.replace(/[{}]/g,'').trim();
  const rows=[];let base=null;
  for(const qp of h.querySelectorAll(':scope>div.quran-page')){const r=NQ.readers(qp.querySelector('ol'));const li=qp.querySelector('li');let n=(li?li.textContent:'').trim().replace(/^(قرأ|قرءوا|قرؤوا|قرأوا)\s*/,'').replace(/[.]\s*$/,'').replace(/\s+/g,' ');
   if(r==='BASE')base=NQ.pidx(n);else rows.push(r.map(x=>NQ.C[x]||'?').join('')+'='+NQ.pidx(n)+(/بخلف/.test(n)?'!':''))}
  const allN=[...h.querySelectorAll('li')].map(l=>l.textContent).join(' ');const g=NQ.bab(allN);
  let ps=sk(word);
  if(!ps||full.indexOf(ps)<0){let st2=[],fl2='';words.map(NQ.sk2).forEach(w=>{st2.push(fl2.length);fl2+=w});const p2=NQ.sk2(word);if(p2&&fl2.indexOf(p2)>=0){full=fl2;starts=st2;ps=p2}}
  const ws2=word.split(' ');let k=ws2.length;while(k>1&&full.indexOf(ps)<0){k--;ps=sk(ws2.slice(0,k).join(' '))}
  if(full.indexOf(ps)<0){k=ws2.length;let j=0;while(j<k-1&&full.indexOf(ps)<0){j++;ps=sk(ws2.slice(j).join(' '))}}
  let from=0;const cands=[];while(ps){const i=full.indexOf(ps,from);if(i<0)break;cands.push(starts.findLastIndex(x=>x<=i));from=i+1}
  let w=cands.find(c=>!used.has(c+'#'+g));if(w===undefined)w=cands.length?cands[0]:-1;used.add(w+'#'+g);
  blocks.push((w<0?'X'+word:w)+'^'+NQ.gidx(g)+'^'+rows.join(',')+'^'+(base??''))}
 return blocks.join('~')};
window.runRange=async function(s,a1,a2){const res={};const as=[];for(let a=a1;a<=a2;a++)as.push(a);
 let i=0;async function worker(){while(i<as.length){const a=as[i++];for(let t=0;t<3;t++){try{res[a]=await parseVerse(s,a);break}catch(e){res[a]='ERR '+e.message}}}}
 await Promise.all([1,2,3,4,5,6].map(worker));
 const lines=as.map(a=>s+':'+a+'#'+res[a]);
 const np=ST.P.slice(ST.sent).map((p,k)=>'P'+(ST.sent+k)+'='+p);ST.sent=ST.P.length;
 const ng=ST.GL.slice(ST.gsent).map((p,k)=>'G'+(ST.gsent+k)+'='+p);ST.gsent=ST.GL.length;
 document.body.innerHTML='<article><pre id=o></pre></article>';document.getElementById('o').textContent=[...ng,...np,...lines].join('\n')+'\nEND';return lines.length};
window.go=(s,a1,a2)=>{window.done=0;runRange(s,a1,a2).then(()=>window.done=1,e=>window.done='E'+e.message)};
})();

# استخراج أوجه القراءات العشر من nquran.com إلى awjuh/<السورة>.json (مسودات)
# الاستعمال: python3 tools/nq_fetch.py 3 114      (من سورة إلى سورة)
# لا يمس آية موجودة في الملف (المعتمد والمراجَع يبقى كما هو).
import json,re,sys,os,time,unicodedata,concurrent.futures as cf
import requests
from bs4 import BeautifulSoup
U='https://www.nquran.com/ar/index.php?group=tb1&tpath=2&sorano=%d&ayano=%d'
IM={'نافع':['q','w'],'ابن كثير':['b','qn'],'أبو عمرو':['d','s'],'ابن عامر':['h','z'],'عاصم':['sh','hf'],'حمزة':['kh','kd'],'الكسائي':['ah','dk'],'أبو جعفر':['aw','aj'],'يعقوب':['rw','rh'],'خلف العاشر':['is','id']}
RW=[['قالون','q'],['ورش','w'],['البزي','b'],['قنبل','qn'],['السوسي','s'],['هشام','h'],['ابن ذكوان','z'],['شعبة','sh'],['حفص','hf'],['خلاد','kd'],['خلف','kh'],['أبو الحارث','ah'],['ابن وردان','aw'],['ابن جماز','aj'],['رويس','rw'],['روح','rh'],['إسحاق','is'],['إدريس','id']]
G=[['ميم الجمع','ميم الجمع'],['السكت','النقل والسكت'],['النقل','النقل والسكت'],['البدل','مد البدل'],['هاء التأنيث','هاء التأنيث'],['تاء التأنيث','هاء التأنيث'],['الإمالة','الإمالة'],['بالإمالة','الإمالة'],['التقليل','الإمالة'],['بالتقليل','الإمالة'],['ياء الإضافة','ياءات الإضافة'],['الياء وصلا','ياءات الزوائد'],['الزائدة','ياءات الزوائد'],['الراء','الراءات'],['اللام','اللامات'],['الإدغام','الإدغام'],['بالإدغام','الإدغام'],['الإظهار','الإدغام'],['الغنة','الغنة'],['هاء الكناية','هاء الكناية'],['الضمير','هاء الكناية'],['المنفصل','المد'],['المتصل','المد'],['مد اللين','المد'],['الهمز','الهمز'],['الهمزة','الهمز'],['الهمزتين','الهمز'],['هاء السكت','هاء السكت']]
FARSH=re.compile('(بالتاء|بالياء|بالنون|بالتشديد|بالتخفيف|بتشديد|بتخفيف|بالرفع|بالنصب|بالجر|بالتنوين|بغير|بزيادة|بحذف الألف|بإثبات الألف|بالجمع|بالإفراد|مبنيا|ببناء|بفتح|بضم|بكسر|بإسكان|بسكون|بالقصر)')
MARKS=re.compile('[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]')
def sk(s):return re.sub('ة','ه',re.sub(r'[اٱأإآءىيوئؤ\s]','',MARKS.sub('',unicodedata.normalize('NFC',s))))
def sk2(s):
    s=re.sub(r'[اٱأإآءى\s]','',MARKS.sub('',unicodedata.normalize('NFC',s)));return s.replace('ئ','ي').replace('ؤ','و').replace('ة','ه')
def bab(n):
    for k,v in G:
        if k in n:return v
    return 'فرش' if FARSH.search(n) else 'أخرى'
def readers(ol):
    out=[]
    for d in ol.find_all(recursive=False):
        parts=[];cur=[]
        for c in d.find_all(recursive=False):
            if c.name=='div':
                if cur:parts.append(cur)
                cur=[]
            else:cur.append(c.get_text().strip())
        if cur:parts.append(cur)
        for p in parts:
            if 'عن' in p:
                rn,im=p[0],p[-1]
                if rn=='الدوري':code='dk' if im=='الكسائي' else 'd'
                else:
                    f=[v for k,v in RW if rn.startswith(k)];code=f[0] if f else '?'
                out.append(code)
            else:
                nm=' '.join(p)
                if nm=='باقي الرواة':return 'BASE'
                out+=IM.get(nm,['?'])
    return out
S=requests.Session();S.headers['User-Agent']='Mozilla/5.0 (tibyan qiraat data; anasakeela.github.io/qiraat)'
def fetch(s,a):
    for t in range(5):
        try:
            r=S.get(U%(s,a),timeout=40)
            for enc in ('utf-8','cp1256'):
                try:txt=r.content.decode(enc);break
                except UnicodeDecodeError:txt=r.content.decode('utf-8','replace')
            if r.status_code==200 and 'في قوله تعالى' in txt or 'عرض خلافات' in txt:return txt
            print('try',t,s,a,r.status_code,len(r.content),r.headers.get('content-type'),repr(r.content[:200]),flush=True)
        except Exception as e:print('try',t,s,a,'EXC',e,flush=True)
        time.sleep(3*(t+1))
    raise RuntimeError('fetch failed %d:%d'%(s,a))
def parse(s,a,html,words):
    doc=BeautifulSoup(html,'html5lib')
    hs=[h for h in doc.find_all('h2') if 'في قوله تعالى' in h.get_text()]
    def build(f):
        full='';st=[]
        for w in words:st.append(len(full));full+=f(w)
        return full,st
    F1=build(sk);F2=build(sk2)
    used=set();rowsOut=[];seen={};done=set();src=[{"s":"nq","u":U%(s,a)}];probs=[]
    for h in hs:
        stg=h.find('strong')
        if not stg:continue
        word=stg.get_text().replace('{','').replace('}','').strip()
        rows=[];base=None
        for qp in h.find_all('div',class_='quran-page',recursive=False):
            ol=qp.find('ol');li=qp.find('li')
            if not ol:continue
            r=readers(ol)
            n=(li.get_text() if li else '').strip()
            n=re.sub(r'^(قرأ|قرءوا|قرؤوا|قرأوا)\s*','',n);n=re.sub(r'[.]\s*$','',n);n=re.sub(r'\s+',' ',n).strip()
            if r=='BASE':base=n
            elif '?' not in r and r:rows.append((r,n))
            else:probs.append(('reader',word))
        if not rows:continue
        g=bab(' '.join(li.get_text() for li in h.find_all('li')))
        word={'واللذان':'والذان','بسطة':'بصطة','ننجي':'نجي'}.get(word,word)
        full,st=F1;ps=sk(word)
        if not ps or ps not in full:
            p2=sk2(word)
            if p2 and p2 in F2[0]:full,st=F2;ps=p2
        ws=word.split(' ');k=len(ws)
        while k>1 and ps not in full:k-=1;ps=sk(' '.join(ws[:k]))
        j=0
        while j<len(ws)-1 and ps not in full:j+=1;ps=sk(' '.join(ws[j:]))
        cands=[];i=full.find(ps) if ps else -1
        while ps and i>=0:
            cands.append(max(x for x in range(len(st)) if st[x]<=i));i=full.find(ps,i+1)
        w=next((c for c in cands if (c,g) not in used),cands[0] if cands else None)
        if w is None:probs.append(('word',word));continue
        sig=(w,word,tuple((tuple(r),n) for r,n in rows),base)
        if sig in done:continue
        done.add(sig)
        used.add((w,g));seen[(w,g)]=seen.get((w,g),0)+1
        gl=g if seen[(w,g)]==1 else g+' '+str(seen[(w,g)])
        cat='farsh' if g=='فرش' else 'usul'
        for r,n in rows:
            d={"w":w,"g":gl,"cat":cat,"r":r,"n":n,"src":src,"st":"draft"}
            if 'بخلف' in n:d["kh"]=r
            rowsOut.append(d)
        if base is not None:rowsOut.append({"w":w,"g":gl,"cat":cat,"r":[],"base":1,"n":base,"src":src,"st":"draft"})
    return rowsOut,probs
def run(s1,s2):
    Q=json.load(open('quran.json',encoding='utf-8'));log=[]
    for s in range(s1,s2+1):
        p='awjuh/%d.json'%s
        J=json.load(open(p,encoding='utf-8')) if os.path.exists(p) else {"verses":{},"nokhilaf":{}}
        todo=[a for a in range(1,len(Q[s-1])+1) if '%d:%d'%(s,a) not in J['verses'] and '%d:%d'%(s,a) not in J['nokhilaf']]
        def job(a):return a,parse(s,a,fetch(s,a),Q[s-1][a-1].split(' '))
        with cf.ThreadPoolExecutor(4) as ex:
            for a,(rows,probs) in ex.map(job,todo):
                k='%d:%d'%(s,a)
                if rows:J['verses'][k]=rows
                else:J['nokhilaf'][k]={"src":[{"s":"nq","u":U%(s,a)}]}
                for pr in probs:log.append('%s %s %s'%(k,pr[0],pr[1]))
        key=lambda kv:tuple(map(int,kv[0].split(':')))
        J['verses']=dict(sorted(J['verses'].items(),key=key));J['nokhilaf']=dict(sorted(J['nokhilaf'].items(),key=key))
        json.dump(J,open(p,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
        M=json.load(open('awjuh.json',encoding='utf-8'));M['surahs']=sorted(set(M.get('surahs',[]))|{s});M['upd']=int(time.time())
        json.dump(M,open('awjuh.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
        print('surah',s,'verses',len(J['verses']),'nokhilaf',len(J['nokhilaf']),flush=True)
    open('tools/raw/nq_problems.txt','a',encoding='utf-8').write('\n'.join(log)+('\n' if log else ''))
    print('problems',len(log))
def check(s,a1,a2):
    # مقارنة المستخرج الآن بما في الملف (لاختبار المستخرج)
    Q=json.load(open('quran.json',encoding='utf-8'));J=json.load(open('awjuh/%d.json'%s,encoding='utf-8'));bad=0
    sig=lambda L:sorted((x['w'],tuple(x['r']),x['n'],x.get('base',0)) for x in L)
    for a in range(a1,a2+1):
        rows,pr=parse(s,a,fetch(s,a),Q[s-1][a-1].split(' '));old=J['verses'].get('%d:%d'%(s,a),[])
        if sig(rows)!=sig(old):
            bad+=1;A=set(sig(rows));B=set(sig(old));print('DIFF',s,a,'new-only',list(A-B)[:3],'old-only',list(B-A)[:3])
    print('checked',a2-a1+1,'diff',bad)
if __name__=='__main__':
    if sys.argv[1]=='check':check(*map(int,sys.argv[2:5]))
    else:run(int(sys.argv[1]),int(sys.argv[2]))

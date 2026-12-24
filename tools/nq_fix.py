# تصحيح مواضع الكلمات وتصنيف الأبواب في awjuh/*.json (المسودات فقط)
# ١) المصدر مرتَّب بترتيب الآية، فيُرَدّ كل خلاف إلى كلمته بهذا الترتيب.
# ٢) يُفصل الفرش عن الأصول من عبارة الوصف نفسها.
# الاستعمال من جذر المستودع: python3 tools/nq_fix.py  (يكفي مرة واحدة بعد كل استخراج)
import json,collections,re,sys,time,unicodedata
src=open('tools/nq_fetch.py',encoding='utf-8').read()
ns={'re':re,'unicodedata':unicodedata};exec(src[src.index("MARKS="):src.index("def bab")],ns)
sk,sk2=ns['sk'],ns['sk2']
Q=json.load(open('quran.json'))
HZ='ءأإؤئٓٔ'
def base(g):return re.sub(r' \d+$','',g)
def letters(w):return re.sub(r'[\u064B-\u0653\u0656-\u065F\u0670\u06D6-\u06ED\u0640۞]','',w)
hz=lambda w:any(c in w for c in 'ءأإؤئ\u0654\u0655')
LET=dict(zip('الهمزة الباء التاء الثاء الجيم الحاء الخاء الدال الذال الراء الزاي السين الشين الصاد الضاد الطاء الظاء العين الغين الفاء القاف الكاف اللام الميم النون الهاء الواو الياء'.split(),'ءبتثجحخدذرزسشصضطظعغفقكلمنهوي'))
def named(N,l):
    S={LET[x] for x in re.findall('(?:ضم|فتح|كسر|إسكان|سكون|تشديد|تخفيف|رفع|نصب) (ال\\w+)',N) if x in LET}-{'ء','ي','ت','ن'}
    return not S or 2*sum(c in l for c in S)>=len(S)
def ok(g,ns_,ws,t):
    w=ws[t];l=letters(w);nx=letters(ws[t+1]) if t+1<len(ws) else '';N=' '.join(ns_)
    if g in('فرش','أخرى') and not named(N,l):return False
    if 'هاء السكت' in N and g=='النقل والسكت' and not re.search('حروف الهجاء|هاء الضمير|البدل|الهمزة',N):
        if not(re.fullmatch('[وفل]?ه[وي]ه?',l) or l.endswith('هن') or l.endswith('كن') or l.endswith('ه') or (l.endswith('ي') and 'ّ' in w[-4:]) or re.fullmatch('ف?(لم|عم|بم|مم|فيم|ثم)',l) or l.endswith('ن')):return False
    if re.search('ضم الهاء وصلا|إسكان الهاء، مع ترك الوقف|بكسر الهاء ووقف بهاء السكت|^بإسكان الهاء',N) and 'الميم' not in N and g=='النقل والسكت' or (g=='فرش' and 'بضم الهاء وصلاً ووقفا' in ns_):
        if not re.fullmatch('[وفل]?ه[وي]',l):return False
    if 'الهمزة الساكنة' in N and not re.search('[ؤأئ\u0654\u0655]ۡ',w) and t+1<len(ws) and not nx[:1]=='ا':return False
    if 'مد اللين' in N and not re.search('[يو]ۡ',w):return False
    if g=='الهمز':
        if not hz(w):
            return bool(nx) and nx[0] in 'ءأإ' and 'الهمزتين' in N
        if 'ووقف' in N and re.search('تسهيل|بإبدال|بالإبدال',N) and 'الهمزتين' not in N:
            return any(c in l[1:] for c in 'ءأإؤئ\u0654\u0655')
        return True
    if g=='مد البدل':return hz(w)
    if g=='ميم الجمع':return l.endswith('م')
    if g=='هاء التأنيث':return 'ة' in w or l.endswith('ت')
    if g=='الراءات':return 'ر' in w
    if g=='اللامات':return 'ل' in w
    if g=='هاء الكناية':return 'ه' in w
    if g=='الإمالة':return any(c in w for c in 'ىاٰةيءآ') 
    if g=='النقل والسكت' and re.search('النقل|السكت',N) and 'هاء السكت' not in N:
        inner=any(c in l[1:] for c in 'ءأإؤئ\u0654\u0655')
        madd=l[-1:] in ('ا','ى') and not re.search('[\u064B\u064C\u064D\u0656\u0657\u065E\u08F0-\u08F2]',w)
        return inner or t==len(ws)-1 or (nx[:1] in tuple('ءأإ') and nx!='' and not madd)
    if g=='الإدغام' and 'الغنة' in N:
        return bool(re.search('[ًࣰٌࣱٍࣲ\u064B\u064C\u064D\u0656\u0657\u065E]',w) or l.endswith('ن') or 'ن' in w)
    return True
def build(ws,f):
    full='';st=[]
    for w in ws:st.append(len(full));full+=f(w)
    return full,st
def sim(word,g,F1,F2,used):
    full,st=F1;ps=sk(word)
    if not ps or ps not in full:
        p2=sk2(word)
        if p2 and p2 in F2[0]:full,st=F2;ps=p2
    c=[];i=full.find(ps) if ps else -1
    while ps and i>=0:c.append(max(x for x in range(len(st)) if st[x]<=i));i=full.find(ps,i+1)
    return next((x for x in c if (x,g) not in used),c[0] if c else None)
def solve(ws,groups):
    F1=build(ws,sk);F2=build(ws,sk2);used=set();C=[]
    for w,g,n in groups:
        S={}
        for t in range(len(ws)):
            for k in (1,2):
                if t+k>len(ws):break
                if sim(' '.join(ws[t:t+k]),g,F1,F2,used)==w and ok(g,n,ws,t):S[t]=0 if t==w else 1+ (k-1)*.01
        if w not in S:S[w]=0 if ok(g,n,ws,w) else 4
        used.add((w,g));C.append(S)
    n=len(C);INF=1e9
    def edge(i,p,t):
        return (5 if p>t else 0)+((5 if groups[i][2]==groups[i-1][2] else .5) if p==t and groups[i][1]==groups[i-1][1] else 0)
    f=[dict(C[0])]
    for i in range(1,n):f.append({t:min(f[i-1][p]+edge(i,p,t) for p in f[i-1])+c for t,c in C[i].items()})
    b=[None]*n;b[-1]={t:0 for t in C[-1]}
    for i in range(n-2,-1,-1):b[i]={p:min(edge(i+1,p,t)+c+b[i+1][t] for t,c in C[i+1].items()) for p in C[i]}
    m=min(f[-1].values());path=[];amb=[]
    for i in range(n):
        o=[t for t in f[i] if abs(f[i][t]+b[i][t]-m)<1e-6]
        amb.append(len(o)>1)
        if i and len(o)>1:o=[t for t in o if t>=path[-1]] or o
        path.append(o[0])
    return path,amb
def strip(n,ctx):
    n=re.sub(r'\(\s*(أل|ال)\s*\)','',n)
    n=re.sub(r'[،,؛;]?\s*(و?وقف|و?يقف|ووقفوا|وله في الوقف|وله حال الوقف|وله وقف|وأبدل الهمزة|والوقف|وله في الهمزة|وله في مد).*$','',n)
    n=re.sub(r'(مع |و|ب|في )*(إمالة|فتح|أمال|تركوا إمالة|ترك إمالة|بترك إمالة|بإمالة|بفتح|وأمال)\s*(هاء|تاء) التأنيث','',n)
    n=re.sub(r'(بضم|بكسر|بإسكان|بإشباع|بقصر|بإسكان وإشباع|بقصر وإشباع|باختلاس كسرة|بإشباع كسرة|ضم|كسر)\s+هاء الضمير','',n)
    n=re.sub(r'(وإسكان|بضم|بإسكان|وضم|بصلة)\s+(ميم الجمع|الميم وقفا)','',n)
    n=re.sub(r'(بفتح|بإسكان|فتح|إسكان)\s+ياء الإضافة','',n)
    n=re.sub(r'(بإثبات|بحذف|وحذف)\s+الياء( الزائدة)?','',n)
    n=re.sub(r'تخفيف الهمزة|بتخفيف الهمزة','',n)
    n=re.sub(r'(بإبدال|إبدال|بالإبدال)[^،]*?مع التشديد','',n)
    n=re.sub(r'بإخفاء التنوين','',n)
    if 'هاء الضمير' in ctx or 'الهاء والميم وصل' in ctx or 'هاء السكت وصلا' in ctx:
        n=re.sub(r'(بضم|بكسر|بإسكان|مع كسر|وضم|ضم|وبضم|وبكسر|كسر)\s+الهاء( والميم| وميم الجمع)?','',n)
    if re.search('إمالة|تقليل|أمال',ctx):
        n=re.sub(r'(مع |و|ب)?فتح\s+(الحاء|الراء|الهمزة|الطاء|الهاء|الياء|النون)( و(الهمزة|الياء|الهاء|الألف))?( معا)?','',n) if re.search(r'(إمالة|تقليل|أمال)\s+(الراء|الحاء|الياء|الهاء|الطاء|الهمزة|النون)',ctx) else n
    if re.search('أدغم|بإدغام',ctx):n=re.sub('مع تخفيف التاء','',n)
    return n
SIG=re.compile(r'الغيب|الخطاب|الغيبة|العظمة|المتكلم|المخاطب|الإفراد|التوحيد|(بالجمع|على الجمع|بجمع|جمع )|الماضي|الأمر|(ال)?تنوين|منون|صرف|فاعله|للفاعل|للمفعول|التذكير|المذكر|بتاء التأنيث|برفع|بالرفع|رفع|بالنصب|بنصب|نصب|جزم|خفض|بالجر|تشديد|مشدد|مخفف|بتخفيف (?!الهمز)|تخفيف|بلا ألف|بألف|بالألف|الألف (التي )?بعد|الألف بين|ألف بين|بالسين|بالصاد|بإشمام|بالياء$|بالتاء$|بالنون|بالتاء|بالياء(?! المشددة وصلاً كال)|بنون|بتاء|بلا واو|(ب|و)(ضم|فتح|كسر|إسكان|سكون)\s+(ال)?\w+|بفتح|بضم|بكسر|باختلاس|بلام|(?<!إ)بدال|مع كسر (?!الهاء)|بإثبات (الألف|الواو|كلمة|الهمزة والياء)|بحذف (الألف|كلمة)|بغير ياء|بزيادة|بهمزة (قطع|وصل)|بوصل|بقصر الهمزة|بقصر وتحقيق الهمزة|بلا ياء إضافة')
def paren(ns):return any(re.search(r'\([^)]{3,}\)?',re.sub(r'\(\s*أل\s*\)','',n)) for n in ns)
def classify(g,ns,w):
    b=re.sub(r' \d+$','',g);ctx=' | '.join(ns)
    if b in('ياءات الإضافة','ياءات الزوائد','الغنة','وقف حمزة','الإدغام الكبير','هاء السكت'):return None
    if 'البسملة' in ctx or 'بين السورتين' in ctx:return('usul','ما بين السورتين')
    hand=[]
    if 'الهاء والميم وصل' in ctx or 'الهاء وميم الجمع' in ctx:return('usul','هاء الكناية')
    if all(n.startswith('بالتنوين وصلا') for n in ns):return('usul','أخرى')
    if b in('فرش','هاء الكناية'):
        if set(re.sub(r'\s+',' ',n.replace(' وصلاً ووقفا','')) for n in ns)<= {'بضم الهاء','بكسر الهاء'}:return('usul','هاء الكناية')
        if set(ns)<={'بفتح الياء','بإسكان الياء','بفتح الياء وصلا','بفتح الياء وصلاً'} and re.sub('[^ء-ي]','',w).endswith('ي'):return('usul','ياءات الإضافة')
        if b=='فرش':return None
    lw=re.sub('[^ء-ي]','',w)
    if b=='الإدغام' and re.search('التقليل|بالإمالة',ctx) and not re.search('الإدغام|بإدغام|أدغم',ctx):return('usul','الإمالة')
    if b=='المد':return None
    if lw=='ومحياي':return('usul','ياءات الإضافة')
    if re.match('و?زكري',lw) or lw in('لأهب','وربت'):return('farsh','فرش')
    st=[strip(n,ctx) for n in ns]
    if re.search('ه(م|ما|ن)$',lw) and 'هاء السكت' not in ctx:st=[re.sub(r'(مع |و)?(بضم|بكسر|ضم|كسر)\s+الهاء( والميم)?','',n) for n in st]
    sig=any(SIG.search(re.sub(r'\([^)]*\)?',' ',n)) for n in st)
    if b=='مد البدل' and 'بالهمزة المكسورة بعد الياء' in ctx:sig=False
    if 'بالهمزة بعد الياء مع المد' in ctx or 'بالياء المشددة وصلاً كالجمهور' in ctx:sig=False
    if 'الياء مشددة' in ctx and b=='الهمز' and 'النب' in w:sig=False
    if re.search('بهمزتين|الاستفهام',ctx):
        return ('usul','الهمز') if not re.search('مفتوح الشين',ctx) else ('farsh','فرش')
    if re.search(r'أدغم|بإدغام|أظهر|بإظهار',ctx) and not sig:return('usul','الإدغام')
    if 'صلة الهاء' in ctx or 'ياء الصلة' in ctx or 'كسرة الهاء' in ctx:
        if 'الخطاب' not in ctx:return('usul','هاء الكناية')
    if sig:
        return ('farsh','فرش')
    if paren(ns) and not re.search('إبدال',ctx) and b in('أخرى','الراءات','اللامات','الهمز','هاء التأنيث'):return('farsh','فرش')
    if b=='النقل والسكت' and re.search('(إمالة|تقليل) (الحاء|الهاء|الياء|الطاء)',ctx):return('usul','الإمالة')
    return None

if __name__=='__main__':
    st=collections.Counter()
    for s in range(1,115):
        p='awjuh/%d.json'%s;J=json.load(open(p,encoding='utf-8'))
        for k,L in J['verses'].items():
            if not L or any(x['st']!='ok' and not any(z['s']=='nq' for z in x.get('src',[])) for x in L):st['skip']+=bool(L);continue
            ws=Q[s-1][int(k.split(':')[1])-1].split(' ');gr=[];last=None
            for x in L:
                key=(x['w'],x['g'])
                if key!=last:gr.append([x['w'],base(x['g']),[],[]]);last=key
                gr[-1][2].append(x['n']);gr[-1][3].append(x)
            path,amb=solve(ws,[g[:3] for g in gr]);seen={}
            for (w,g,ns_,rows),t,a in zip(gr,path,amb):
                if any(x['st']=='ok' for x in rows):seen[(rows[0]['w'],base(rows[0]['g']))]=1;st['ok kept']+=1;continue
                r=classify(g,ns_,ws[t]);cat,ng=(r if r else (rows[0]['cat'],g))
                if t!=w:st['moved']+=1
                if r and r!=(rows[0]['cat'],g):st['recat']+=1
                if cat!=rows[0]['cat']:st['farsh/usul']+=1
                seen[(t,ng)]=seen.get((t,ng),0)+1;gl=ng if seen[(t,ng)]==1 else '%s %d'%(ng,seen[(t,ng)])
                for x in rows:
                    x['w']=t;x['g']=gl;x['cat']=cat
                    if a:x['wq']=1
                if a:st['uncertain']+=1
        json.dump(J,open(p,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
    M=json.load(open('awjuh.json',encoding='utf-8'));M['upd']=int(time.time())
    json.dump(M,open('awjuh.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
    print(dict(st))

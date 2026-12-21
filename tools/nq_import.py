# تحويل المستخرج الآلي من nquran.com (tools/raw/nq_raw.txt) إلى awjuh.json كمسودات
# الاستعمال من جذر المستودع: python3 tools/nq_import.py
import json,re,sys
C=dict(zip('abcdefghijklmnoprstu',['q','w','b','qn','d','s','h','z','sh','hf','kh','kd','ah','dk','aw','aj','rw','rh','is','id']))
U='https://www.nquran.com/ar/index.php?group=tb1&tpath=2&sorano=%d&ayano=%d'
P={};G={};V={};bad=[]
for line in open('tools/raw/nq_raw.txt',encoding='utf-8'):
    line=line.rstrip('\n')
    if not line or line=='END':continue
    m=re.match(r'^([PG])(\d+)=(.*)$',line)
    if m:(P if m[1]=='P' else G)[int(m[2])]=m[3];continue
    m=re.match(r'^(\d+):(\d+)#(.*)$',line)
    if not m:bad.append(('line',line[:60]));continue
    V[(int(m[1]),int(m[2]))]=m[3]
J=json.load(open('awjuh.json',encoding='utf-8'))
added=0;nk=0;skipped=0
for (s,a),body in sorted(V.items()):
    k='%d:%d'%(s,a)
    if k in J['verses'] or k in J.get('nokhilaf',{}):skipped+=1;continue
    if body=='ERR' or 'ERR' in body:bad.append((k,'ERR'));continue
    src=[{"s":"nq","u":U%(s,a)}]
    if body=='':
        J['verses'][k]=[];J.setdefault('nokhilaf',{})[k]={"src":src};nk+=1;continue
    L=[];seen={};done=set()
    for b in body.split('~'):
        if b in done:continue
        done.add(b)
        w,g,rows,base=b.split('^')
        if w.startswith('X'):bad.append((k,w));continue
        w=int(w);gl=G[int(g)];key=(w,gl);seen[key]=seen.get(key,0)+1
        if seen[key]>1:gl=gl+' '+str(seen[key])
        cat='farsh' if gl.startswith('فرش') else 'usul'
        rws=[r for r in rows.split(',') if r and not r.split('=')[0].count('?')]
        if not rws:continue
        for r in rws:
            codes,pi=r.split('=');kh=pi.endswith('!');pi=int(pi.rstrip('!'))
            rr=[C.get(c,'?'+c) for c in codes]
            if any(x.startswith('?') for x in rr) or '?' in codes:bad.append((k,'reader',codes))
            d={"w":w,"g":gl,"cat":cat,"r":rr,"n":P[pi],"src":src,"st":"draft"}
            if kh:d["kh"]=rr
            L.append(d)
        if base!='':L.append({"w":w,"g":gl,"cat":cat,"r":[],"base":1,"n":P[int(base)],"src":src,"st":"draft"})
    J['verses'][k]=L;added+=len(L)
J['verses']=dict(sorted(J['verses'].items(),key=lambda kv:tuple(map(int,kv[0].split(':')))))
J['nokhilaf']=dict(sorted(J.get('nokhilaf',{}).items(),key=lambda kv:tuple(map(int,kv[0].split(':')))))
json.dump(J,open('awjuh.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
print('verses parsed',len(V),'rows added',added,'no-khilaf',nk,'skipped existing',skipped)
print('problems',len(bad));[print(' ',x) for x in bad[:40]]

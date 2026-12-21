import json,sys
exec(open('tools/awjuh_lib.py').read())
P='awjuh.json'
J=json.load(open(P))
exec(open(sys.argv[1]).read())
added=0
for k,L in V.items():
    if k in J['verses']: print('skip existing',k);continue
    J['verses'][k]=L;added+=len(L)
for k,v in SOURCES.items(): J['sources'].setdefault(k,v)
J['verses']=dict(sorted(J['verses'].items(),key=lambda kv:tuple(map(int,kv[0].split(':')))))
json.dump(J,open(P,'w'),ensure_ascii=False,indent=0)
print('added',added,'total',sum(len(x) for x in J['verses'].values()))

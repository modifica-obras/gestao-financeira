import subprocess,sys,os,re,glob,concurrent.futures as cf
T='/root/trab/T/';env=dict(os.environ)
def corre(a):
    v,d,f=a;args=[]
    if f in('teste_viaturas_documentos.py','teste_custos_fixos_documentos.py'):args=[T+v+'/ad']
    if f.endswith('_quatro.py'):args=[T+v]
    try:r=subprocess.run([sys.executable,'testes/'+f]+args,cwd=T+v+'/'+d,capture_output=True,text=True,timeout=280,env=env);o=r.stdout+r.stderr;c=r.returncode
    except subprocess.TimeoutExpired as e:o=str(e.stdout or '')[-3000:];c='tempo'
    open(f'/root/trab/res/{v}_{d}_{f}.txt','w').write(o);bad=[l for l in o.split('\n') if re.search(r'FALHA|ERRO|Error|AssertionError',l)]
    return v,d,f,c,bad[:4]
os.makedirs('/root/trab/res',exist_ok=True)
so=sys.argv[2:];J=[(sys.argv[1],d,f) for d in('ad','gf','mod','pk') for f in sorted(os.listdir(T+'novo/'+d+'/testes')) if re.match(r'(teste|correr).*\.py$',f) and (not so or any(s in d+'/'+f for s in so))]
with cf.ThreadPoolExecutor(4) as ex:
    for v,d,f,c,b in ex.map(corre,J):print(('ok ' if c==0 else 'XX ')+d+'/'+f,c,' | '.join(x[:160] for x in b) if c else '',flush=True)

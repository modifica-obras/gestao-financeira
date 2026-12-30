# Custos por obra e processo (GF 1.42) e despesas da PROCESSO K vindas do Arquivo Digital (PK 1.29).
# Só dados inventados. python testes/teste_custos_obra.py GF.html [PK.html]
import sys,os,json
from playwright.sync_api import sync_playwright
GF,PK=os.path.abspath(sys.argv[1]),(os.path.abspath(sys.argv[2]) if len(sys.argv)>2 else None)
falhas=[]
def ver(n,a,b):
    ok=a==b;print(('ok   ' if ok else 'ERRO ')+n+('' if ok else f': {a!r}, esperado {b!r}'))
    if not ok:falhas.append(n)
MOD={'obras':[{'id':'o1','codigo':'OM_901','nome':'Obra A','estado':'Em curso','refPK':'PK901','valorAdjudicado':10000,'adicionais':[{'valor':500}],'docs':[{'id':'x1','ficheiro':'ag:AG-1'}]},{'id':'o2','codigo':'OM_902','nome':'Obra B','estado':'Em curso','adicionais':[],'docs':[]}],
 'custos':[{'id':'c1','obraId':'o1','data':'2027-02-01','valor':100,'iva':23,'fornecedor':'Forn Um','nif':'500000001','documento':'FT 1/1','arquivoId':'AG-1'},
  {'id':'c2','obraId':'o1','data':'2027-02-02','valor':80,'unidade':'h','qtd':8,'descricao':'horas'},
  {'id':'c3','obraId':'o2','data':'2027-02-03','valor':50,'iva':23,'fornecedor':'Forn Dois','nif':'500000002','documento':'FT 2/7'}],
 'autos':[{'id':'a1','obraId':'o1','data':'2027-02-28','numero':'1','valor':1000}],'emitidos':[],'entidades':[]}
PKD={'processos':[{'id':'p1','numero':'PK901','designacao':'Proc A','estado':'Em curso'},{'id':'p2','numero':'PK902','designacao':'Proc B','estado':'Em curso'}],
 'propostas':[{'processoId':'p1','estado':'Adjudicada','grupos':[{'modo':'unit','qtd':2,'unit':1000},{'modo':'fixo','valor':500},{'modo':'partilha','valor':0}],'desconto':-100}],
 'despesas':[{'id':'d1','processoId':'p1','data':'2027-02-05','valor':61.5,'base':50,'iva':11.5,'cobrar':'incluida','numeroDoc':'FT 3/3','nifEmit':'500000003'},{'id':'d2','processoId':'p1','data':'2027-02-06','valor':40,'iva':0,'cobrar':'apart','descricao':'Taxa'}],
 'notas':[],'emitidos':[],'entidades':[]}
def pend(i,**k):return dict({'id':i,'sentido':'pagar','titular':'MODIFICA','entidade':'','nif':'','tipoDoc':'Fatura','numero':'','data':'2027-02-10','total':0,'docs':[],'ref':'','anulado':False,'excluido':''},**k)
def af(*l):return{'tipo':'materiais','conta':'','viatura':None,'afetacao':[{'ref':r,'pct':p} for r,p in l]}
G={'pendentes':[
  pend('q1',docId='AG-1',entidade='Forn Um',nif='500000001',numero='FT 1/1',total=246,ivaDoc=46,despesa=af(('OM_901',50),('PK902',50))), # já é custo da obra; falta só a parte do processo
  pend('q2',entidade='Forn Dois',nif='500000002',numero='FT 2/7',total=61.5,ivaDoc=11.5,ref='OM_902'),   # o mesmo documento, ligado pelo n.º
  pend('q3',entidade='Forn Tres',nif='500000003',numero='FT 3/3',titular='PK',total=61.5,ivaDoc=11.5),       # já é despesa do processo, aqui sem ref
  pend('q4',entidade='Forn Quatro',nif='500000004',numero='FT 4',total=123,ivaDoc=23,ref='OM_902'),        # só existe aqui
  pend('q5',entidade='Forn Cinco',nif='500000005',numero='FT 5',total=100),                                # sem obra, sem IVA
  pend('q6',entidade='Forn Quatro',nif='500000004',numero='NC 4',tipoDoc='Nota de crédito',sentido='receber',papel='fornecedor',total=24.6,ivaDoc=4.6,ref='OM_902'),
  pend('q7',entidade='Forn Seis',numero='FT 6',total=50,anulado=True,ref='OM_902')],
 'movimentos':[
  {'id':'m1','data':'2027-02-12','valor':123,'origem':'bpi-m','destino':'','titular':'MODIFICA','entidade':'Forn Quatro','nif':'500000004','docs':[],'docIds':[],'ref':'OM_902','liquida':[{'pendId':'q4','valor':123}]}, # paga a q4: não conta outra vez
  {'id':'m2','data':'2027-02-13','valor':12.3,'iva':2.3,'origem':'bpi-m','destino':'','titular':'MODIFICA','entidade':'Loja','docs':[],'docIds':[],'ref':'OM_902'}, # sem documento
  {'id':'m3','data':'2027-02-14','valor':900,'origem':'bpi-m','destino':'','titular':'MODIFICA','entidade':'Pessoa','categoria':'Salários','docs':[],'docIds':[],'ref':'OM_902'}, # salário: não entra
  {'id':'m4','data':'2027-02-15','valor':61.5,'origem':'bpi-m','destino':'','titular':'MODIFICA','entidade':'Forn Quatro','nif':'500000004','numeroDoc':'FT 4','docs':[],'docIds':[],'ref':'OM_902','subcontrato':'nao'}], # diz o n.º da q4 mas não está ligado: o documento já conta
 'ccsub':[{'id':'s1','titular':'PK','entId':'e1','nome':'Sub Um','nif':'','nomes':[],'registos':[
  {'id':'r1','tipo':'fatura','data':'2026-10-01','valor':1230,'iva':230,'numero':'FR 9','ref':'PK902','repSub':[{'ref':'PK901','valor':246}],'docs':[]},
  {'id':'r2','tipo':'pagamento','data':'2026-10-02','valor':1500,'ref':'PK902','docs':[]}]}],
 'entidades':[{'id':'e1','nome':'Sub Um','nif':''}]}
with sync_playwright() as pw:
    try:b=pw.chromium.launch(channel='chrome')
    except Exception:b=pw.chromium.launch(executable_path=os.environ.get('CHROME'))
    def pagina(f):
        c=b.new_context(viewport={'width':1400,'height':900},service_workers='block');c.route(lambda u:u.startswith('http'),lambda r:r.abort());p=c.new_page();p.erros=[]
        p.on('pageerror',lambda e:p.erros.append(str(e)));p.goto('file://'+f);p.wait_for_timeout(400);return p
    p=pagina(GF)
    p.evaluate("""async([g,mod,pk])=>{modo='local';DB=normalizar(g);persistir=()=>{};arquivo=async()=>({});lerBlobDe=async(a,c)=>({text:async()=>JSON.stringify(c===PK_DADOS?pk:mod)});await lerEmitidos();ir('custosobra');}""",[G,MOD,PKD])
    r=p.evaluate("()=>{const M=mapaCustos('');return Object.fromEntries([...M.R.values()].map(l=>[l.ref,l]).concat([['sem',M.sem.map(x=>[x.entidade,x.valor,!!x.porConf])]]))}")
    v=lambda k,*c:[round(r[k][x],2) for x in c]
    ver('OM_901 contrato, faturado, custos, mão de obra',v('OM_901','contrato','fat','dir','mo'),[10500,1000,100,80])
    ver('OM_901 resultado',v('OM_901','res'),[820])
    ver('PK901 honorários (sem partilha, com desconto)',v('PK901','contrato'),[2400])
    ver('PK901 despesa própria + parte da fatura do subcontratado',v('PK901','dir','cli'),[250,40])
    ver('PK902 parte da fatura da MODIFICA + subcontratado',v('PK902','dir'),[900])
    ver('PK902 pago sem fatura',v('PK902','adiant','falta'),[516,123])
    ver('OM_902 cada documento uma vez, NC abate, salário e anulado fora',v('OM_902','dir'),[140])
    ver('OM_902 por pagar',v('OM_902','falta'),[61.5])
    ver('conta desde o início se houver custos antes de 2027',[r['PK902']['desde'],r['OM_901']['desde']],['','2027-01-01'])
    ver('sem obra nem processo',r['sem'],[['Forn Cinco',100,True]])
    t=p.inner_text('main');ver('linha do conjunto','OM_901 + PK901' in t,True)
    p.evaluate("mudarDesdeMCO('PK902','2027')");ver('data escolhida à mão',p.evaluate("()=>mapaCustos('').R.get('PK902').dir"),100)
    p.evaluate("ir('custosobra1',{mcoRef:'OM902'})");ver('página da obra','Forn Quatro' in p.inner_text('main'),True)
    ver('só MODIFICA',p.evaluate("()=>{entSo('MODIFICA');return linhasMCO(mapaCustos('')).map(x=>x.l.ref).join()}"),'OM_901,OM_902')
    ver('parecidos: avisa',p.evaluate("""()=>{entJuntar();DB.pendentes.push({...DB.pendentes[3],id:'z',numero:'',entidade:'Forn Dois',nif:'500000002',total:61.5,ivaDoc:11.5,data:'2027-02-04',ref:'OM_902',docId:''});return mapaCustos('').parecidos.length}"""),1)
    p.evaluate("ir('producao')");ver('Mapa de Produção continua a abrir',len(p.inner_text('main'))>50,True);ver('sem erros (GF)',p.erros,[])
    if PK:
        p=pagina(PK)
        doc={'id':'AG-9','empresa':'PROCESSO K','validado':True,'financeiro':True,'sentido':'pagar','tipo':'Fatura','entidade':'Forn X','nif':'500000009','numero':'FT 9','data':'2027-03-01','base':100,'iva':23,'total':123,'descricao':'Topografia','despesa':af(('PK901',50),('PK902',50))|{'tipo':'subcontratos'},'caminho':'ARQUIVO DIGITAL/x.pdf','pagamento':{'estado':'pago','meio':'conta','contaId':'bpi-pk'}}
        ler="""async docs=>{window._docs=docs;await lerIndiceArquivo(true);return DB.despesas.map(d=>[(procPorId(d.processoId)||{}).numero,d.valor,d.base,d.categoria,d.cobrar,(ARQ.porDespesa[d.id]||[]).length])}"""
        p.evaluate("""d=>{modo='local';DB=normalizar(d);persistir=()=>{};arqDigHandle={};permissao=async()=>({});lerBlobDe=async()=>({text:async()=>JSON.stringify({documentos:window._docs})});}""",{**PKD,'despesas':[]})
        l1=[['PK901',61.5,50,'Subcontratação de serviços','incluida',1],['PK902',61.5,50,'Subcontratação de serviços','incluida',1]]
        ver('PK: a parte de cada processo entra nas despesas',p.evaluate(ler,[doc]),l1)
        ver('PK: não repete',p.evaluate(ler,[doc]),l1)
        p.evaluate("DB.despesas[0].cobrar='apart'");d2={**doc,'total':246,'base':200,'iva':46}
        ver('PK: corrigida no Arquivo, refaz-se e mantém a escolha',[x[1:5:3] for x in p.evaluate(ler,[d2])],[[123,'apart'],[123,'incluida']])
        ver('PK: eliminada aqui, não volta',p.evaluate("async()=>{DB.despesas=[];await lerIndiceArquivo(true);return DB.despesas.length}"),0)
        p.evaluate("DB.config.arqAuto={}");p.evaluate(ler,[doc]);p.evaluate("DB.despesas[0].nhId='n'")
        ver('PK: cobrada numa nota, não muda',[x[1] for x in p.evaluate(ler,[d2])],[61.5,61.5])
        ver('PK: o que saiu daqui, outra empresa, por validar e já lançada à mão ficam de fora',p.evaluate("""async d=>{DB.config.arqAuto={};DB.despesas=[{id:'h',numeroDoc:'FT9',nifEmit:'500000009',valor:1}];window._docs=[d,{...d,id:'1',numero:'A1',despesaId:'k'},{...d,id:'2',numero:'A2',empresa:'MODIFICA'},{...d,id:'3',numero:'A3',validado:false}];await lerIndiceArquivo(true);return DB.despesas.length}""",doc),1)
        p.evaluate("()=>{DB.config.arqAuto={};DB.despesas=[]}");p.evaluate(ler,[doc]);p.evaluate("()=>{ir('despesas')}");ver('PK: lista de despesas','Topografia' in p.inner_text('main'),True);ver('sem erros (PK)',p.erros,[])
    b.close()
print('TUDO OK' if not falhas else f'{len(falhas)} FALHA(S)');sys.exit(bool(falhas))

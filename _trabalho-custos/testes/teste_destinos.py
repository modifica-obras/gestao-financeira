# Tipo e destino das despesas, validação de várias e controlo dos lançamentos (AD 1.27, GF 1.42, PK 1.29, MODIFICA 8.32).
# Só dados inventados. python testes/teste_destinos.py PASTA_COM_AS_4_APLICACOES
import sys,os,threading,functools,http.server
from playwright.sync_api import sync_playwright
R=os.path.abspath(sys.argv[1]);falhas=[]
def ver(n,a,b):
    ok=a==b;print(('ok   ' if ok else 'ERRO ')+n+('' if ok else f': {a!r}, esperado {b!r}'))
    if not ok:falhas.append(n)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://localhost:{srv.server_port}/'
AD="""async()=>{raiz=await navigator.storage.getDirectory();modo='pasta';DB=normalizar(null);DB.documentos=[];persistir=()=>{};
 EXT.obras=[{codigo:'OM_901',nome:'Obra A'},{codigo:'OM_902',nome:'Obra B'}];EXT.pk={processos:[{numero:'PK901',designacao:'Proc A'}]};EXT.fin={contas:[{id:'cm',nome:'Banco M',tipo:'banco',titular:'MODIFICA'},{id:'cp',nome:'Banco P',tipo:'banco',titular:'PK'}],viaturas:[],regras:[]};
 DB.entidades=[{nome:'Luz Exemplo SA',nif:'500000001',papel:'fornecedor',empresa:'MODIFICA',habito:{fin:'sim',sentidoFin:'despesa',estadoPag:'falta',meio:'',despesa:{tipo:'eletricidade',viaturaId:'',destino:'fixos'}}},{nome:'Obras Exemplo Lda',nif:'500000002',papel:'fornecedor',empresa:'MODIFICA',habito:{fin:'sim',sentidoFin:'despesa',estadoPag:'falta',meio:'',despesa:{tipo:'materiais',viaturaId:'',destino:'ref'}}}];
 const q=(nif,n,tot,iva,adq)=>({nifEmitente:nif,nifAdquirente:adq||NIF_MOD,tipoAT:'FT',data:'2027-02-10',numero:n,total:tot,iva,base:r2(tot-iva),atcud:''});
 const it=async(nome,texto,qr)=>{await escreverCaminho(raiz,juntar(C.entrada,nome),new Blob([nome]));const s=classificar(texto,qr,nome,null);const b=await lerBlobDe(raiz,juntar(C.entrada,nome));return{nome,chave:nome,tamanho:b.size,mod:Date.now(),sidecar:null,analise:{v:LEITURA_V,hash:await sha256(b),sugestao:s,qr,qrs:[qr],texto}};};
 state.entrada=[await it('a.pdf','Fatura Luz Exemplo SA eletricidade',q('500000001','FT 1/1',123,23)),await it('b.pdf','Fatura Obras Exemplo Lda materiais de construcao. Obra OM_901',q('500000002','FT 2/1',246,46)),
  await it('c.pdf','Fatura Obras Exemplo Lda materiais',q('500000002','FT 2/2',61.5,11.5)),await it('d.pdf','Fatura Luz Exemplo SA',q('500000001','FT 1/2',50,0,'999999990'))];ir('despesas');}"""
with sync_playwright() as pw:
    try:b=pw.chromium.launch(channel='chrome')
    except Exception:b=pw.chromium.launch(executable_path=os.environ.get('CHROME'))
    def pagina(a):
        c=b.new_context(viewport={'width':1400,'height':1000},service_workers='block');c.route(lambda u:u.startswith('http') and 'localhost' not in u,lambda r:r.abort());p=c.new_page();p.erros=[];p.avisos=[]
        p.on('pageerror',lambda e:p.erros.append(str(e)));p.on('dialog',lambda d:(p.avisos.append(d.message),d.accept()));p.goto(U+a+'/index.html');p.wait_for_timeout(500);return p
    # ---------- Arquivo Digital
    p=pagina('arquivo-digital');p.evaluate(AD)
    ver('seguras e com dúvidas',p.evaluate("()=>despesasNaEntrada().map(x=>[x.it.nome,x.p.tipo,destTxt(x.d),x.duvidas])"),
      [['a.pdf','eletricidade','Custos Fixos',[]],['b.pdf','materiais','OM_901',[]],['c.pdf','materiais','',['falta dizer de que obra ou processo é']],['d.pdf','eletricidade','Custos Fixos',['passada com outro NIF']]])
    ver('à espera, para a Gestão Financeira',p.evaluate("()=>exportarPartilhado().porValidar.map(x=>[x.entidade,x.total,x.destinos,x.duvida])")[1],['Obras Exemplo Lda',246,[{'k':'OM_901','pct':100}],''])
    if len(sys.argv)>2:p.screenshot(path=sys.argv[2]+'/ad1.png',full_page=True)
    p.locator('main input[type=checkbox]').first.uncheck();p.evaluate("()=>validarSeguras()")
    ver('valida só as escolhidas',p.evaluate("()=>[DB.documentos.map(d=>[d.ficheiroOriginal,d.validado,d.obra,d.despesa.tipo,d.despesa.afetacao]),state.entrada.map(x=>x.nome)]"),[[['b.pdf',True,'OM_901','materiais',[{'ref':'OM_901','pct':100,'valor':246}]]],['a.pdf','c.pdf','d.pdf']])
    p.evaluate("()=>{AGD().fora={};return validarSeguras()}");ver('custo fixo guardado',p.evaluate("()=>DB.documentos[1].despesa"),{'tipo':'eletricidade','conta':'6241','viatura':None,'afetacao':[],'foraObra':[{'k':'fixos','pct':100,'valor':123}]})
    ver('original guardado e entrada limpa',p.evaluate("async()=>[await existe(raiz,DB.documentos[1].caminhoOriginal),await existe(raiz,juntar(C.entrada,'a.pdf'))]"),[True,False])
    # ficha: sem destino não valida; dividir por vários
    p.evaluate("()=>abrirFicha(state.entrada.findIndex(x=>x.nome==='c.pdf'))");p.wait_for_selector('#mform')
    p.click('#mOk');p.wait_for_timeout(200);ver('sem destino não valida','para onde vai esta despesa' in ' '.join(p.avisos),True)
    p.select_option('[name=d_dest]','div');L=p.locator('.d-linha');L.nth(0).locator('.d-l-k').select_option('OM_902');L.nth(0).locator('.d-l-v').fill('60')
    p.click('[data-d=mais]')
    n=L.count();L.nth(1).locator('.d-l-k').select_option('PK901');L.nth(1).locator('.d-l-v').fill('12,30');L.nth(1).locator('.d-l-m').select_option('v');p.select_option('[name=d_resto]','extra');p.wait_for_timeout(100)
    if len(sys.argv)>2:p.locator('.desp-bl').screenshot(path=sys.argv[2]+'/ad2.png')
    L.nth(0).locator('.d-l-v').fill('95');p.wait_for_timeout(50);ver('partes a mais: não deixa',p.evaluate("()=>document.getElementById('mform').checkValidity()"),False)
    L.nth(0).locator('.d-l-v').fill('60');p.click('#mOk');p.wait_for_timeout(700)
    ver('dividida por três',p.evaluate("()=>{const d=DB.documentos[2];return d&&[d.obra,d.processo,d.despesa.afetacao,d.despesa.foraObra]}"),['OM_902','PK901',[{'ref':'OM_902','pct':60,'valor':36.9},{'ref':'PK901','pct':20,'valor':12.3}],[{'k':'extra','pct':20,'valor':12.3}]])
    # corrigir a ficha volta a mostrar a divisão tal como estava
    p.evaluate("()=>editarDocumento(DB.documentos[2].id)");p.wait_for_timeout(200);ver('ao corrigir, a divisão mantém-se',p.evaluate("()=>DESP.partes(DESP.ler(document.getElementById('mform'),{ref:()=>'OM_902',total:()=>61.5})).map(x=>[x.k,x.pct,x.valor])"),[['OM_902',60,36.9],['PK901',20,12.3],['extra',20,12.3]]);p.evaluate("fecharModal()")
    # arquivadas por classificar
    p.evaluate("()=>{DB.documentos.push({id:'AG-V',caminho:'x',empresa:'PROCESSO K',financeiro:true,sentido:'pagar',tipo:'Fatura',entidade:'Telecom Vodafone',nif:'500000009',data:'2027-01-05',total:30,ligacao:'pago',copias:[]});ir('despesas');}")
    ver('arquivada por classificar',p.evaluate("()=>arquivadasPorClassificar().map(d=>[d.id,propostaArquivada(d).tipo,propostaArquivada(d).dest])"),[['AG-V','comunicacao','fixos']])
    p.click("text=Confirmar >> nth=0");ver('confirmada',p.evaluate("()=>[docPorId('AG-V').despesa.foraObra,arquivadasPorClassificar().length]"),[[{'k':'fixos','pct':100,'valor':30}],0])
    # uma extraordinária não passa a hábito
    ver('extraordinária não fica como hábito',p.evaluate("()=>{aprenderEntidade({...docPorId('AG-V'),despesa:{tipo:'comunicacao',afetacao:[],foraObra:[{k:'extra',pct:100}]}});return DB.entidades.find(e=>e.nif==='500000009').habito.despesa.destino}"),'fixos')
    # documento antigo só com uma parte: o resto fica por classificar, sem se inventar
    ver('antigo com metade da obra',p.evaluate("()=>{const d={tipo:'materiais',afetacao:[{ref:'OM_901',pct:50,valor:5}]};const f=document.createElement('form');f.innerHTML=DESP.html(DESP.plano(d),{obra:1});document.body.append(f);DESP.ligar(f,{ref:()=>'OM_901',total:()=>10});const r=DESP.ler(f,{ref:()=>'OM_901',total:()=>10});f.remove();return[r.afetacao,r.foraObra||null,DESP.porClassificar(r)]}"),[[{'ref':'OM_901','pct':50,'valor':5}],None,50])
    ver('AD sem erros',p.erros,[])
    # ---------- Gestão Financeira
    pend=lambda i,**k:dict({'id':i,'sentido':'pagar','titular':'MODIFICA','entidade':'Forn '+i,'nif':'','tipoDoc':'Fatura','numero':'FT '+i+'1','data':'2027-02-10','total':123,'ivaDoc':23,'docs':[],'ref':'','anulado':False,'excluido':''},**k)
    D=lambda af,fo=[]:{'tipo':'materiais','conta':'312','viatura':None,'afetacao':af,'foraObra':fo}
    G={'pendentes':[pend('a',ref='OM_901',despesa=D([{'ref':'OM_901','pct':60}],[{'k':'extra','pct':40}])),pend('b',despesa=D([],[{'k':'fixos','pct':100}])),pend('c',ref='OM_901',despesa=D([],[{'k':'gerais','pct':100}])),pend('d')],'movimentos':[],'ccsub':[],'entidades':[]}
    M={'obras':[{'id':'o1','codigo':'OM_901','nome':'Obra A','docs':[]},{'id':'o2','codigo':'OM_902','nome':'Obra B','docs':[]}],'custos':[{'id':'h1','obraId':'o1','data':'2027-02-02','valor':80,'unidade':'h'}],'autos':[],'emitidos':[],'entidades':[]}
    K={'processos':[{'id':'p1','numero':'PK901','designacao':'Proc A'}],'despesas':[{'id':'d1','processoId':'p1','data':'2027-02-05','valor':100,'iva':0,'base':100,'despesa':D([{'ref':'PK901','pct':70}],[{'k':'gerais','pct':30}])}],'notas':[],'emitidos':[],'entidades':[]}
    g=pagina('gestao-financeira')
    g.evaluate("""async([g,mod,pk])=>{modo='local';DB=normalizar(g);persistir=()=>{};window.FX={mod,pk};arquivo=async()=>({});lerBlobDe=async(a,c)=>({text:async()=>JSON.stringify(c===PK_DADOS?FX.pk:FX.mod)});ARQD.indice={documentos:[],porValidar:[{ficheiro:'x.pdf',empresa:'MODIFICA',entidade:'Forn Espera',data:'2027-02-11',total:50,tipoDespesa:'materiais',destinos:[{k:'OM_902',pct:100}],duvida:''}]};await lerEmitidos();ir('custosobra');}""",[G,M,K])
    ver('partes por obra e da empresa',g.evaluate("()=>{const M=mapaCustos('');return[M.R.get('OM901').dir,M.R.get('PK901').dir,M.sem.map(x=>[x.entidade,x.dest,x.valor]).sort()]}"),[60,70,[['','gerais',30],['Forn a','extra',40],['Forn b','fixos',100],['Forn c','gerais',100],['Forn d','',100]]])
    ver('à espera não conta',g.evaluate("()=>[mapaCustos('').R.get('OM902').custo,esperaMCO().length,document.querySelector('main').innerText.includes('Forn Espera')]"),[0,1,True])
    nov="()=>novidadesMCO().map(x=>[x.tipo,(x.r||x.a).ref,(x.r||x.a).ent,(x.r||x.a).v,x.a?x.a.v:null]).sort()"
    ver('primeira vez: tudo por ver',g.evaluate(nov),[['novo','OM_901','Forn a',60,None],['novo','OM_901','Mão de obra',80,None],['novo','PK901','',70,None]])
    if len(sys.argv)>2:g.screenshot(path=sys.argv[2]+'/gf1.png',full_page=True)
    g.click('text=Marcar todos como vistos');ver('vistos',g.evaluate(nov),[])
    g.evaluate("""async()=>{DB.pendentes[0].despesa.afetacao[0]={ref:'OM_902',pct:60};FX.mod.custos.push({id:'h2',obraId:'o1',data:'2027-02-20',valor:20,unidade:'h'});FX.pk.despesas=[];DB.pendentes.push({...DB.pendentes[1],id:'n',entidade:'Forn n',numero:'FT n9',ref:'OM_901',despesa:null});await lerEmitidos();render();}""")
    ver('entrou, mudou de valor, mudou de obra e saiu',g.evaluate(nov),[['mudou','OM_901','Mão de obra',100,80],['mudou','OM_902','Forn a',60,60],['novo','OM_901','Forn n',100,None],['saiu','PK901','',70,70]])
    ver('número no menu',g.evaluate("()=>nNovMCO()"),4)
    for _ in range(4):g.locator("button:text-is('Visto')").first.click()
    ver('um a um',g.evaluate(nov),[])
    ver('chega o ficheiro do mesmo lançamento: não é novidade',g.evaluate("()=>{const p=DB.pendentes.find(x=>x.id==='n');p.docId='AG-9';return novidadesMCO().length}"),0)
    ver('sem ler as outras aplicações, não inventa saídas',g.evaluate("()=>{const f=MCO.fonte.PK;delete MCO.fonte.PK;const r=novidadesMCO();MCO.fonte.PK=f;return r}"),None)
    g.evaluate("formPendente({sentido:'pagar',titular:'MODIFICA'})");g.wait_for_timeout(200);g.fill('[name=ref]','OM_901');ver('ao escrever a obra, o destino é a obra',g.evaluate("()=>document.querySelector('[name=d_dest]').value"),'ref')
    g.fill('[name=ref]','');g.select_option('[name=d_tipo]','agua');ver('água: custos fixos',g.evaluate("()=>document.querySelector('[name=d_dest]').value"),'fixos')
    ver('GF sem erros',g.erros,[])
    # ---------- PROCESSO K e MODIFICA
    k=pagina('processos-pk');k.evaluate("""()=>{modo='local';DB=normalizar({processos:[{id:'p1',numero:'PK901',designacao:'Proc A'}],despesas:[]});persistir=()=>{};formDespesa();}""");k.wait_for_timeout(300)
    k.select_option('[name=processoId]','p1');ver('PK: o processo é o destino',k.evaluate("()=>document.querySelector('[name=d_dest]').value"),'ref')
    k.select_option('[name=d_dest]','div');ver('PK: divide com os custos da empresa',k.locator('.d-l-k').first.evaluate("e=>[...e.options].map(o=>o.value)"),['','gerais','fixos','extra','PK901']);ver('PK sem erros',k.erros,[])
    m=pagina('gestao-obras');ver('MODIFICA: tipos novos nas categorias',m.evaluate("()=>{DB=DB||normalizar({});DB.config.categorias=['Materiais','Subempreitadas','Outros'];return['subgeral','subespecial','materiaprima'].map(catDeDespesa)}"),['Subempreitadas','Subempreitadas','Materiais'])
    r=m.evaluate("""async()=>{modo='local';persistir=()=>{};DB.obras=[{id:'o1',codigo:'OM_901',nome:'A',estado:'Em curso',docs:[]}];DB.custos=[];DB.encargos=[];window.SC=[];escreverSidecar=async(n,j)=>{SC.push(j)};ficheiroEntrada=async()=>({getFile:async()=>new File(['x'],'z.pdf')});FILA.itens=[{id:'i1',ficheiro:'z.pdf',fornecedor:'Forn Z',numero:'FT 5/5',data:'2027-02-01',base:100,total:123,taxaIva:23,obraSugerida:'OM_901'}];formDespesa('i1');return !!document.querySelector('[name=destGeral]')}""")
    ver('MODIFICA: campo do destino',r,True)
    m.select_option('.a-modo','pct');m.fill('.a-valor','40');m.check('[name=resto]');ver('aparece quando há resto',m.is_visible('[name=destGeral]'),True);m.select_option('[name=destGeral]','extra')
    pg=m.evaluate("()=>[...document.querySelectorAll('#mform select,#mform input')].map(e=>e.name).filter(Boolean)");print('     campos MODIFICA',pg)
    ver('MODIFICA sem erros',m.erros,[])
    if len(sys.argv)>2:m.screenshot(path=sys.argv[2]+'/mo1.png',full_page=True)
    b.close()
print('TUDO OK' if not falhas else 'FALHAS: '+'; '.join(falhas));sys.exit(1 if falhas else 0)

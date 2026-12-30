# Impressão e exportação do mapa, variante pessoal, telemóvel e despesa da MODIFICA repartida com custos da empresa até gravar.
# Só dados inventados. python teste_em_falta.py PASTA_COM_AS_4_APLICACOES [PASTA_DAS_IMAGENS]
import sys,os,io,re,threading,functools,http.server
from playwright.sync_api import sync_playwright
R=os.path.abspath(sys.argv[1]);IMG=sys.argv[2] if len(sys.argv)>2 else None;falhas=[]
if IMG:os.makedirs(IMG,exist_ok=True)
def ver(n,a,b=True):
    ok=a==b;print(('ok   ' if ok else 'ERRO ')+n+('' if ok else f': {a!r}, esperado {b!r}'))
    if not ok:falhas.append(n)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=srv.serve_forever,daemon=True).start();U=f'http://localhost:{srv.server_port}/'
def D(tipo,af=(),fo=()):return{'tipo':tipo,'conta':'','viatura':None,'afetacao':[{'ref':r,'pct':p} for r,p in af],'foraObra':[{'k':k,'pct':p} for k,p in fo]}
n=[0]
def pend(ent,num,data,total,iva,tit='MODIFICA',**k):
    n[0]+=1;return dict({'id':f'q{n[0]}','sentido':'pagar','titular':tit,'entidade':ent,'nif':'','tipoDoc':'Fatura','numero':num,'data':data,'total':total,'ivaDoc':iva,'docs':[],'ref':'','anulado':False,'excluido':''},**k)
G={'pendentes':[pend('Betão Exemplo, Lda','FT 2/118','2027-01-12',6150,1150,ref='OM_901',despesa=D('materiais',[('OM_901',100)])),
  pend('Madeiras Exemplo, Lda','FT 7/31','2027-01-20',2460,460,ref='OM_901',despesa=D('materiaprima',[('OM_901',60),('OM_902',25)],[('gerais',15)])),
  pend('Eletricista Exemplo','FR 4/9','2027-01-25',1845,345,ref='OM_902',despesa=D('subespecial',[('OM_902',100)])),
  pend('Energia Exemplo, SA','FT 1/500','2027-01-28',123,23,despesa=D('eletricidade',(),[('fixos',100)])),
  pend('Seguros Exemplo, SA','FT 1/77','2027-01-29',300,0,tit='PK',despesa=D('seguros',(),[('fixos',100)])),
  pend('Tribunal Exemplo','G 11','2027-02-01',102,0,despesa=D('taxas',(),[('extra',100)])),
  pend('Papelaria Exemplo','FT 9/3','2027-02-03',61.5,11.5)],'movimentos':[],'ccsub':[],'entidades':[]}
MOD={'obras':[{'id':'o1','codigo':'OM_901','nome':'Moradia Exemplo','estado':'Em curso','refPK':'PK901','valorAdjudicado':85000,'adicionais':[],'docs':[]},{'id':'o2','codigo':'OM_902','nome':'Loja Exemplo','estado':'Em curso','valorAdjudicado':22000,'adicionais':[],'docs':[]},{'id':'o3','codigo':'OM_903','nome':'Obra pessoal Exemplo','estado':'Em curso','valorAdjudicado':5000,'gestaoFinanceira':'RICARDO','adicionais':[],'docs':[]}],
 'custos':[{'id':'c1','obraId':'o1','data':'2027-01-29','valor':1280,'unidade':'h','qtd':128,'descricao':'horas'},{'id':'c2','obraId':'o2','data':'2027-01-29','valor':640,'unidade':'h','qtd':64,'descricao':'horas'},{'id':'c3','obraId':'o3','data':'2027-01-15','valor':400,'iva':23,'fornecedor':'Tintas Exemplo','documento':'FT 5/1'}],
 'autos':[{'id':'a1','obraId':'o1','data':'2027-01-31','numero':'1','valor':12500},{'id':'a2','obraId':'o2','data':'2027-01-31','numero':'1','valor':4000}],'emitidos':[],'entidades':[],'orcamentos':[]}
PKD={'processos':[{'id':'p1','numero':'PK901','designacao':'Moradia Exemplo','estado':'Em curso'},{'id':'p2','numero':'PK902','designacao':'Legalização Exemplo','estado':'Em curso'}],
 'propostas':[{'processoId':'p1','estado':'Adjudicada','grupos':[{'modo':'fixo','valor':4500}],'desconto':0},{'processoId':'p2','estado':'Adjudicada','grupos':[{'modo':'fixo','valor':1800}],'desconto':0}],
 'despesas':[{'id':'d1','processoId':'p1','data':'2027-01-18','valor':492,'base':400,'iva':92,'cobrar':'incluida','numeroDoc':'FT 3/3','descricao':'Topografia'},{'id':'d2','processoId':'p2','data':'2027-01-22','valor':85,'iva':0,'cobrar':'apart','descricao':'Taxa da câmara'}],'notas':[],'emitidos':[],'entidades':[]}
LER="""async([g,mod,pk])=>{modo='local';DB=normalizar(g);persistir=()=>{};arquivo=async()=>({});lerBlobDe=async(a,c)=>({text:async()=>JSON.stringify(c===PK_DADOS?pk:mod)});
 ARQD.indice={documentos:[],porValidar:[{ficheiro:'x.pdf',empresa:'MODIFICA',entidade:'Cerâmica Exemplo',data:'2027-02-04',total:184.5,tipoDespesa:'materiais',destinos:[{k:'OM_902',pct:100}],duvida:''}]};await lerEmitidos();ir('custosobra');}"""
AD="""async()=>{raiz=await navigator.storage.getDirectory();modo='pasta';DB=normalizar(null);DB.documentos=[];persistir=()=>{};
 EXT.obras=[{codigo:'OM_901',nome:'Moradia Exemplo'},{codigo:'OM_902',nome:'Loja Exemplo'}];EXT.pk={processos:[{numero:'PK901',designacao:'Moradia Exemplo'}]};EXT.fin={contas:[{id:'cm',nome:'Banco Exemplo',tipo:'banco',titular:'MODIFICA'}],viaturas:[],regras:[]};
 const h=(tipo,destino)=>({fin:'sim',sentidoFin:'despesa',estadoPag:'falta',meio:'',despesa:{tipo,viaturaId:'',destino}});
 DB.entidades=[{nome:'Energia Exemplo, SA',nif:'500000001',papel:'fornecedor',empresa:'MODIFICA',habito:h('eletricidade','fixos')},{nome:'Materiais Exemplo, Lda',nif:'500000002',papel:'fornecedor',empresa:'MODIFICA',habito:h('materiais','ref')}];
 const q=(nif,n,tot,iva)=>({nifEmitente:nif,nifAdquirente:NIF_MOD,tipoAT:'FT',data:'2027-02-10',numero:n,total:tot,iva,base:r2(tot-iva),atcud:''});
 const it=async(nome,texto,qr)=>{await escreverCaminho(raiz,juntar(C.entrada,nome),new Blob([nome]));const s=classificar(texto,qr,nome,null);const b=await lerBlobDe(raiz,juntar(C.entrada,nome));return{nome,chave:nome,tamanho:b.size,mod:Date.now(),sidecar:null,analise:{v:LEITURA_V,hash:await sha256(b),sugestao:s,qr,qrs:[qr],texto}};};
 state.entrada=[await it('a.pdf','Fatura Energia Exemplo SA eletricidade',q('500000001','FT 1/501',123,23)),await it('b.pdf','Fatura Materiais Exemplo Lda materiais de construcao. Obra OM_901',q('500000002','FT 2/1',246,46)),await it('c.pdf','Fatura Materiais Exemplo Lda materiais',q('500000002','FT 2/2',61.5,11.5))];
 DB.documentos.push({id:'AG-V',caminho:'x',empresa:'PROCESSO K',financeiro:true,sentido:'pagar',tipo:'Fatura',entidade:'Telecom Exemplo',nif:'500000009',data:'2027-01-05',total:30,ligacao:'pago',copias:[]});ir('despesas');}"""
FOLGA="()=>document.documentElement.scrollWidth-innerWidth"
# o que sai do ecrã sem estar dentro de uma zona que desliza
FORA="""()=>[...document.querySelectorAll('main *,#ov *')].filter(e=>{const r=e.getBoundingClientRect();if(!r.width||r.right<=innerWidth+1)return false;for(let p=e.parentElement;p;p=p.parentElement){if(/auto|scroll/.test(getComputedStyle(p).overflowX)&&p.getBoundingClientRect().right<=innerWidth+1)return false;}return true;}).slice(0,4).map(e=>e.tagName+'.'+e.className+' '+(e.textContent||'').slice(0,25))"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox'])
    def pagina(a,tel=False):
        c=b.new_context(viewport={'width':390,'height':844} if tel else {'width':1500,'height':950},is_mobile=tel,has_touch=tel,device_scale_factor=2,service_workers='block',locale='pt-PT',accept_downloads=True);c.route(lambda u:u.startswith('http') and 'localhost' not in u,lambda r:r.abort());p=c.new_page();p.erros=[];p.avisos=[]
        p.on('pageerror',lambda e:p.erros.append(str(e)));p.on('dialog',lambda d:(p.avisos.append(d.message),d.accept()));p.goto(U+a);p.wait_for_timeout(400);return p
    def foto(p,nome,cheia=False,alvo=None):
        if IMG:(p.locator(alvo).first if alvo else p).screenshot(path=os.path.join(IMG,nome+'.png'),**({} if alvo else {'full_page':cheia}))
    def tel(p,nome):
        p.wait_for_timeout(150);ver('telemóvel, '+nome+': cabe no ecrã',[p.evaluate(FOLGA)<=0,p.evaluate(FORA)],[True,[]])
    # ---------- impressão e exportação
    p=pagina('gestao-financeira/index.html');p.evaluate(LER,[G,MOD,PKD]);foto(p,'mapa_pc',True)
    tot=p.evaluate("()=>{const T=somaMCO(linhasMCO(mapaCustos('')).filter(x=>!x.par).map(x=>x.l));return[T.contrato,T.fat,T.custo,T.res]}");print('     totais',tot)
    with p.context.expect_page() as e:
        p.evaluate("()=>{const o=window.open;window.open=(...a)=>{const w=o.apply(window,a);w.print=()=>{};return w;};imprimirMCO();}")
    w=e.value;w.wait_for_timeout(300);t=w.inner_text('body')
    ver('impressão: todas as obras e processos',all(x in t for x in('OM_901','OM_902','OM_903','PK901','PK902','OM_901 + PK901','Total')))
    ver('impressão: sem botões nem ligações',w.evaluate("()=>document.querySelectorAll('button,a,select,input,[onclick]').length"),0)
    ver('impressão: colunas do ecrã',w.evaluate("()=>[...document.querySelectorAll('th')].map(x=>x.innerText)"),p.evaluate("()=>[...document.querySelectorAll('table.mco th')].map(x=>x.innerText)"))
    w.set_viewport_size({'width':1055,'height':720});w.emulate_media(media='print');ver('impressão: cabe na largura da folha A4 deitada',w.evaluate("()=>document.querySelector('table').scrollWidth<=innerWidth+1&&document.documentElement.scrollWidth<=innerWidth+1"))
    pdf=w.pdf(prefer_css_page_size=True,print_background=True)
    try:
        import pypdf;P=pypdf.PdfReader(io.BytesIO(pdf));pg=P.pages[0].mediabox;ver('impressão: folha deitada, uma página',[float(pg.width)>float(pg.height),len(P.pages)],[True,1]);tx=P.pages[0].extract_text();ver('impressão: última coluna no PDF','cobrar' in tx and 'PK902' in tx)
    except ImportError:print('     sem pypdf')
    if IMG:open(os.path.join(IMG,'mapa_impresso.pdf'),'wb').write(pdf)
    with p.expect_download() as d:p.evaluate("exportarMCO()")
    L=open(d.value.path(),encoding='utf-8-sig').read().strip().splitlines();ver('exportação: 12 colunas em todas as linhas',{len(re.findall(';',l)) for l in L},{11});ver('exportação: uma linha por obra, processo e conjunto',len(L),7)
    p.evaluate("entSo('PK')")
    with p.context.expect_page() as e:p.evaluate("imprimirMCO()")
    t=e.value.inner_text('body');ver('impressão só da PROCESSO K',['PK902' in t,'OM_901' in t,'Inclui só PROCESSO K' in t],[True,False,True]);p.evaluate("entJuntar()")
    p.evaluate("ir('custosobra1',{mcoRef:'OM901'})");foto(p,'obra_pc',True)
    p.evaluate("ir('painel')");ver('Painel avisa',p.inner_text('main').count('Custos das obras e processos'),1);ver('sem erros (GF)',p.erros,[])
    # ---------- variante pessoal
    r=pagina('gestao-financeira/ricardo/index.html');r.evaluate(LER,[G,MOD,PKD]);t=r.inner_text('main')
    ver('pessoal: o mapa só mostra as obras dele',r.evaluate("()=>linhasMCO(mapaCustos('')).map(x=>x.l.ref)"),['OM_903'])
    ver('pessoal: nada das empresas à vista',[x for x in('OM_901','OM_902','PK901','Energia Exemplo','Papelaria Exemplo','Betão Exemplo','Cerâmica Exemplo') if x in t],[])
    ver('pessoal: novidades só das obras dele',r.evaluate("()=>(novidadesMCO()||[]).map(x=>(x.r||x.a).ref)"),['OM_903'])
    foto(r,'pessoal_pc',True);r.evaluate("ir('custosobra1',{mcoRef:'OM903'})");ver('pessoal: abre a obra','Tintas Exemplo' in r.inner_text('main'))
    r.evaluate("ir('painel')");ver('pessoal: painel abre e não fala das empresas',[r.locator('main h1').count(),'Custos das obras' in r.inner_text('main')],[1,False]);ver('sem erros (pessoal)',r.erros,[])
    # as novidades de uma aplicação não apagam as que a outra ainda não viu
    ver('marcar visto na pessoal não marca as das empresas',r.evaluate("()=>{ir('custosobra');verMCO();return Object.keys(DB.mapaCustos.vistos).every(k=>/OM903$/.test(k))}"))
    p.evaluate("()=>{entSo('PK');ir('custosobra');verMCO();entJuntar();}");ver('marcar visto só com a PROCESSO K escolhida deixa as da MODIFICA por ver',p.evaluate("()=>[...new Set(novidadesMCO().map(x=>(x.r||x.a).ref))].sort().join()"),'OM_901,OM_902,OM_903')
    # ---------- telemóvel
    t=pagina('gestao-financeira/index.html',True);t.evaluate(LER,[G,MOD,PKD]);tel(t,'mapa');foto(t,'mapa_tel');t.evaluate("ir('custosobra1',{mcoRef:'OM901'})");tel(t,'obra');foto(t,'obra_tel');t.evaluate("ir('painel')");tel(t,'painel')
    t.evaluate("formPendente({sentido:'pagar',titular:'MODIFICA'})");t.select_option('[name=d_dest]','div');t.click('[data-d=mais]');tel(t,'GF, dividir');ver('sem erros (GF telemóvel)',t.erros,[])
    a=pagina('arquivo-digital/index.html');a.evaluate(AD);foto(a,'despesas_pc',True)
    a=pagina('arquivo-digital/index.html',True);a.evaluate(AD);tel(a,'despesas do Arquivo');foto(a,'despesas_tel')
    a.evaluate("abrirFicha(2)");a.wait_for_timeout(500);a.select_option('#mform [name=d_dest]','div');a.locator('.d-l-k').first.select_option('OM_902');a.locator('.d-l-v').first.fill('60');a.click('[data-d=mais]');a.locator('.d-l-k').nth(2 if a.locator('.d-l-k').count()>2 else 1).select_option('PK901');a.locator('.d-l-v').nth(a.locator('.d-l-v').count()-1).fill('20');tel(a,'dividir a despesa');a.locator('[name=d_dest]').scroll_into_view_if_needed();foto(a,'dividir_tel');ver('sem erros (Arquivo telemóvel)',a.erros,[])
    k=pagina('processos-pk/index.html',True);k.evaluate("""()=>{modo='local';DB=normalizar({processos:[{id:'p1',numero:'PK901',designacao:'Moradia Exemplo'}],despesas:[]});persistir=()=>{};formDespesa();}""");k.select_option('[name=processoId]','p1');k.select_option('[name=d_dest]','div');tel(k,'PROCESSO K, dividir');ver('sem erros (PK telemóvel)',k.erros,[])
    # ---------- MODIFICA: da divisão até gravar
    ABRE="""async sem=>{modo='local';persistir=()=>{};DB=normalizar({obras:[{id:'o1',codigo:'OM_901',nome:'Moradia Exemplo',estado:'Em curso',docs:[]},{id:'o2',codigo:'OM_902',nome:'Loja Exemplo',estado:'Em curso',docs:[]}],custos:[],encargos:[]});window.SC=[];escreverSidecar=async(n,j)=>{SC.push(j)};gravarFila=async()=>{};oferecerEntidade=()=>{};ficheiroEntrada=async()=>({getFile:async()=>new File(['x'+Math.random()],'z.pdf')});FILA.itens=[{id:'i1',ficheiro:'z.pdf',fornecedor:'Materiais Exemplo',numero:'FT 5/'+Math.round(Math.random()*1e6),data:'2027-02-01',base:100,total:123,taxaIva:23,obraSugerida:'OM_901'}];formDespesa('i1');}"""
    m=pagina('gestao-obras/index.html')
    def preenche():
        m.select_option('#mform [name=d_tipo]','materiais')
        if m.locator('#mform input[name=estadoPag]').count():m.locator('#mform input[name=estadoPag][value=falta] + span').click()
        else:
            for v in m.evaluate("()=>[...document.querySelectorAll('#mform [name=meio]')].map(e=>e.value)"):
                if v in('falta','naopago'):m.evaluate("v=>{const e=document.querySelector('#mform [name=meio][value='+v+']');e.checked=true;e.dispatchEvent(new Event('change',{bubbles:true}))}",v)
    def grava():
        m.click('#mOk');m.wait_for_timeout(500);return m.evaluate("()=>({aberto:!!document.getElementById('ov'),custos:DB.custos.map(c=>[obraPorId(c.obraId).codigo,c.valor]),enc:DB.encargos.map(e=>[e.categoria,e.valor]),d:(SC[0]||{}).despesa&&{af:SC[0].despesa.afetacao,fo:SC[0].despesa.foraObra||null}})")
    m.evaluate(ABRE,0);preenche();m.select_option('.a-modo','pct');m.fill('.a-valor','40');m.check('[name=resto]');m.select_option('[name=destGeral]','extra');ver('MODIFICA: os campos cabem na janela',m.evaluate("()=>{const l=document.querySelector('.modal,#mform').getBoundingClientRect().right;return[...document.querySelectorAll('.afet>*')].every(e=>e.getBoundingClientRect().right<=l+1)}"));m.evaluate("document.querySelector('#blocoObras').scrollIntoView()");foto(m,'modifica_pc');x=grava();ver('MODIFICA: grava sem mensagens de erro',m.avisos,[])
    ver('MODIFICA: 40 % da obra, o resto extraordinário',x,{'aberto':False,'custos':[['OM_901',40]],'enc':[[m.evaluate("DB.config.catEncargos[DB.config.catEncargos.length-1]"),60]],'d':{'af':[{'ref':'OM_901','pct':40,'valor':49.2}],'fo':[{'k':'extra','pct':60,'valor':73.8}]}})
    m.evaluate(ABRE,0);preenche();m.check('[name=semObra]');m.select_option('[name=destGeral]','fixos');x=grava();ver('MODIFICA: sem obra, toda custo fixo',[x['aberto'],x['custos'],[e[1] for e in x['enc']],x['d']],[False,[],[100],{'af':[],'fo':[{'k':'fixos','pct':100,'valor':123}]}])
    m.evaluate(ABRE,0);preenche();x=grava();ver('MODIFICA: toda da obra, como antes',[x['aberto'],x['custos'],x['enc'],x['d']],[False,[['OM_901',100]],[],{'af':[{'ref':'OM_901','pct':100,'valor':123}],'fo':None}])
    m.evaluate(ABRE,0);preenche();m.click('#maisObra');m.locator('.a-obra').nth(1).select_option('o2')
    for i,v in((0,'33,33'),(1,'33,33')):m.locator('.a-modo').nth(i).select_option('pct');m.locator('.a-valor').nth(i).fill(v)
    m.check('[name=resto]');x=grava();d=x['d'] or {'af':[],'fo':[]};ver('MODIFICA: duas obras e custos gerais somam o total',[round(sum(a['valor'] for a in d['af']+(d['fo'] or [])),2),round(sum(a['pct'] for a in d['af']+(d['fo'] or [])),2),[a['k'] for a in d['fo'] or []]],[123,100,['gerais']])
    ver('MODIFICA sem erros',m.erros,[])
    m=pagina('gestao-obras/index.html',True);m.evaluate(ABRE,0);m.check('[name=resto]');tel(m,'MODIFICA, lançar despesa');ver('sem erros (MODIFICA telemóvel)',m.erros,[])
    b.close()
print('TUDO OK' if not falhas else 'FALHAS: '+'; '.join(falhas));sys.exit(1 if falhas else 0)

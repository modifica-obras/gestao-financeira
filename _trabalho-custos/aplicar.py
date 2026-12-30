# aplica as alterações às cópias em novo/ a partir dos originais publicados
import shutil,re,os
O='/tmp/apps/';N='/root/trab/novo/'
def le(p):return open(p,encoding='utf8',newline='').read()
def grava(p,s):open(p,'w',encoding='utf8',newline='').write(s)
def um(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:120]);return s.replace(a,b)
mod=le('/root/trab/34_custos_obra_v2.js')
DO=le('/root/trab/desp_orig.js');DN=le('/root/trab/desp_novo.js')
FMT0="afetacao:[{ref:'OM_001'|'PK698', pct, valor}] }   valor = parte do total com IVA."
FMT1="afetacao:[{ref:'OM_001'|'PK698', pct, valor}],\n               foraObra:[{k:'gerais'|'fixos'|'extra', pct, valor}] }   valor = parte do total com IVA."
def desp(s):return um(um(s,DO,DN),FMT0,FMT1)
mod=mod.rstrip('\n')
for f in('gestao-financeira/index.html','gestao-financeira/ricardo/index.html'):
    s=le(O+f)
    s=um(s,"const VERSAO_APP='1.41';","const VERSAO_APP='1.42';")
    s=um(s,"'viaturas','combustiveis','custosviat'];\nconst vistaGuardada","'viaturas','combustiveis','custosviat','custosobra','custosobra1'];\nconst vistaGuardada")
    s=um(s,"['custosfixos','Custos Fixos Operacionais'],['contabilidade','Contabilidade'],['conciliar'","['custosfixos','Custos Fixos Operacionais'],['custosobra','Custos por obra e processo'],['contabilidade','Contabilidade'],['conciliar'")
    s=um(s,"viatura:'viaturas'}[state.view]||state.view;const titulo=","viatura:'viaturas',custosobra1:'custosobra'}[state.view]||state.view;const titulo=")
    s=um(s,"case'custosfixos':return vCustosFixos();","case'custosfixos':return vCustosFixos();case'custosobra':return vCustosObra();case'custosobra1':return vCustosObra1();")
    s=um(s,"let j;try{j=JSON.parse(await(await lerBlobDe(a,cam)).text());}catch(e){continue;}\n  const novos=emitidosDe(j,tit)","let j;try{j=JSON.parse(await(await lerBlobDe(a,cam)).text());}catch(e){MCO.falta[tit]=true;continue;}\n  MCO.fonte[tit]=fonteMCO(j,tit);MCO.falta[tit]=false;const novos=emitidosDe(j,tit)")
    s=um(s," if(mud){atualizarFaturado();reavaliarReceb();persistir();}return mud;}"," if(mud){atualizarFaturado();reavaliarReceb();persistir();}if(/^custosobra/.test(state.view)&&!aEscrever())render();return mud;}")
    s=um(s,"function producao(){const P=dbProd(),c={emitidos:emitidosMapa()};c.emitidos=c.emitidos.concat(faturasSoltas().filter(e=>!FASE.foraDoc(e,e.titular)));",
           "/* tudo: também o que a fase de teste deixa de fora (mapa Custos por obra e processo) */\nfunction producao(tudo){const P=dbProd(),c={emitidos:tudo?dbContab().emitidos:emitidosMapa()};c.emitidos=c.emitidos.concat(faturasSoltas().filter(e=>tudo||!FASE.foraDoc(e,e.titular)));")
    s=um(s,"for(const x of P.externos)if(!(x.tipo==='AUTO'&&FASE.foraReg(x.key.slice(5))))add","for(const x of P.externos)if(tudo||!(x.tipo==='AUTO'&&FASE.foraReg(x.key.slice(5))))add")
    s=desp(s)
    s=um(s,"return(x.despesa||{}).tipo==='subcontratos'||!!contaSubDe","return DESP.ehSub((x.despesa||{}).tipo)||!!contaSubDe")
    s=um(s,"const L=a.length?a:ref?[{ref,pct:100}]:[];","const L=a.length?a:ref&&!((d&&d.foraObra)||[]).length?[{ref,pct:100}]:[];")
    s=um(s,"DESP.usar(()=>(DB&&DB.viaturas)||[]);","DESP.usar(()=>(DB&&DB.viaturas)||[]);\nDESP.usarRefs(()=>['MODIFICA','PK'].flatMap(t=>((MCO.fonte[t]||{}).refs||[]).filter(r=>r.ativo).map(r=>[r.ref,r.nome])));")
    s=um(s,"${k==='validar'&&porValidar().length?' <span class=\"cont\">'+porValidar().length+'</span>':''}","${k==='validar'&&porValidar().length?' <span class=\"cont\">'+porValidar().length+'</span>':''}${k==='custosobra'&&nNovMCO()?' <span class=\"cont\">'+nNovMCO()+'</span>':''}")
    s=um(s,"return`<h1>Painel</h1>${mapa}","return`<h1>Painel</h1>${avisoNovMCO()}${mapa}")
    s=um(s,"if(/^custosobra/.test(state.view)&&!aEscrever())render();return mud;}","MCO.nov=null;if(/^(custosobra|painel)/.test(state.view)&&!aEscrever())render();return mud;}")
    m="\n/* =========================================================\n   Leitor de QR Code e código de barras — MÓDULO COMUM"
    s=um(s,m,"\n"+mod+"\n"+m)
    grava(N+f,s)
import glob
for f in('gestao-financeira/sw.js','gestao-financeira/ricardo/sw.js'):
    if os.path.exists(O+f): s=le(O+f);assert '1.41' in s;grava(N+f,s.replace('1.41','1.42'))
# ---- PROCESSO K
f='processos-pk/index.html';s=le(O+f)
s=um(s,"const VERSAO_APP='1.28';","const VERSAO_APP='1.29';")
s=um(s,"if(x)(m[d.id]=m[d.id]||[]).push(x);});});ARQ.porDespesa=m;ARQ.docs=j.documentos||[];ARQ.ok=true;ARQ.lidoEm=Date.now();}",
 "if(x)(m[d.id]=m[d.id]||[]).push(x);});});ARQ.porDespesa=m;ARQ.docs=j.documentos||[];ARQ.ok=true;ARQ.lidoEm=Date.now();\n const a=lancarDoArquivo();ligarAuto();if(a){persistir();if(!document.getElementById('ov'))render();aviso(a+' despesa(s) atualizada(s) no processo a partir do Arquivo Digital.');}}")
novo=le('/root/trab/pk_arquivo.js')
s=um(s,"async function ligarArquivoDigital(){",novo+"async function ligarArquivoDigital(){")
s=desp(s)
s=um(s,"DESP.usar(()=>VIATURAS_GF);","DESP.usar(()=>VIATURAS_GF);\n/* aqui a despesa é de um só processo: divide-se entre ele e os custos da empresa; por vários processos, no Arquivo Digital */\nDESP.usarRefs(()=>{const e=document.querySelector('#mform [name=processoId]'),p=e&&procPorId(e.value);return p?[[p.numero,p.designacao||'']]:[];});")
grava(N+f,s)
s=le(O+'processos-pk/sw.js');assert '1.28' in s;grava(N+'processos-pk/sw.js',s.replace('1.28','1.29'))
# ---- MODIFICA
f='gestao-obras/index.html';s=desp(le(O+f))
s=um(s,"const VERSAO_APP='8.31';","const VERSAO_APP='8.32';")
s=um(s,"k==='subcontratos'?'Subempreitadas':k==='materiais'||k==='mercadorias'?","DESP.ehSub(k)?'Subempreitadas':['materiais','materiaprima','mercadorias'].includes(k)?")
s=um(s,"""</select></label></div>
 <div id="blocoObras">""","""</select></label></div>
 ${i.origemAD?'':`<label class="campo" id="destGeralCx" style="display:none"><span>Destino do que não é de obra</span><select name="destGeral">${DESP.DESTINOS.map(([k,n])=>`<option value="${k}" ${k===(DESP.ehDest(pd.dest)?pd.dest:'gerais')?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`}
 <div id="blocoObras">""")
s=um(s,"catGeral:f.elements.catGeral.value}});","catGeral:f.elements.catGeral.value,destGeral:f.elements.destGeral?f.elements.destGeral.value:''}});\n const verDest=()=>{const c=document.getElementById('destGeralCx');if(c)c.style.display=f.elements.semObra.checked||f.elements.resto.checked?'':'none';};f.addEventListener('change',verDest);")
s=um(s,".filter(x=>x.ref)}:null;\n",".filter(x=>x.ref)}:null;\n /* o que não é de obra: Custos Gerais, Fixos ou Extraordinários */\n if(despesa&&!ad&&opc.destGeral&&(opc.semObra||opc.resto)){const usado=despesa.afetacao.reduce((t,x)=>t+x.pct,0),pct=Math.round((100-usado)*100)/100;if(pct>0.05)despesa.foraObra=[{k:opc.destGeral,pct,valor:r2((num(dados.total)||c.total)-despesa.afetacao.reduce((t,x)=>t+x.valor,0))}];}\n")
grava(N+f,s)
s=le(O+'gestao-obras/sw.js');assert '8.31' in s;grava(N+'gestao-obras/sw.js',s.replace('8.31','8.32'))
# ---- Arquivo Digital
f='arquivo-digital/index.html';s=desp(le(O+f))
s=um(s,"entra sozinha nos custos da obra, na aplicação MODIFICA (sem IVA)':', nos mapas da Gestão Financeira')]);});}}","entra sozinha nos custos da obra, na aplicação MODIFICA (sem IVA)':pk&&emp==='PROCESSO K'?': entra sozinha nas despesas do processo, na aplicação PROCESSO K':', no mapa Custos por obra e processo da Gestão Financeira')]);});\n   (d.foraObra||[]).forEach(a=>L.push([esc(DESP.nomeDest(a.k)),DESP.fmtPct(a.pct)+' da despesa, '+fmtE(a.valor)+', nos custos da empresa']));}}")
s=um(s,"const VERSAO_APP='1.26.1';","const VERSAO_APP='1.27';")
s=um(s,"['entrada','Entrada'],['pesquisa'","['entrada','Entrada'],['despesas','Despesas'],['pesquisa'")
s=um(s,"${k==='entrada'&&nE?` <span class=\"cont\">${nE}</span>`:''}","${k==='entrada'&&nE?` <span class=\"cont\">${nE}</span>`:''}${k==='despesas'&&nDespesas()?` <span class=\"cont\">${nDespesas()}</span>`:''}")
s=um(s,"case'entrada':return vEntrada();","case'entrada':return vEntrada();case'despesas':return vDespesas();")
s=um(s,"if(['entrada','painel'].includes(state.view))render();}\nconst duplicadoDe","if(['entrada','painel','despesas'].includes(state.view))render();}\nconst duplicadoDe")
s=um(s,"entidadeNova:d.entidadeNova||null,copias:d.copias||[]}))};}","entidadeNova:d.entidadeNova||null,copias:d.copias||[]})),porValidar:porValidarPartilhado()};}")
s=um(s,"viaturaId:(d.despesa.viatura||{}).id||''}:ant.despesa||null};}","viaturaId:(d.despesa.viatura||{}).id||'',destino:(k=>k==='extra'?(ant.despesa||{}).destino||'':DESP.ehDest(k)?k:k||(d.despesa.afetacao||[]).length?'ref':'')(DESP.destUnico(d.despesa))}:ant.despesa||null};}")
s=um(s,"habito:(s.habito||{}).despesa,viaturaRegra:","habito:(s.habito||{}).despesa,ref:s.empresa==='PROCESSO K'?s.processo||s.obra:s.obra||s.processo,viaturaRegra:")
s=um(s,"  v.despesa=comDesp?lerDesp():null;\n","""  v.despesa=comDesp?lerDesp():null;
  if(comDesp&&v.fin==='sim'&&v.empresa!=='PESSOAL'){if(DESP.porClassificar(v.despesa)){alert('Diga para onde vai esta despesa: Custos Gerais, Fixos, Extraordinários, uma obra ou um processo.');el('d_dest').focus();return;}
   /* dividida: a ficha fica ligada à primeira obra e ao primeiro processo da divisão */
   for(const a of v.despesa.afetacao){if(/^PK/i.test(a.ref)){if(!v.processo)v.processo=a.ref;}else if(!v.obra)v.obra=a.ref;}}
""")
s=um(s,"${linha('Viatura e obra',d.despesa&&(d.despesa.viatura||(d.despesa.afetacao||[]).length)?","${linha('Viatura e destino',d.despesa&&(d.despesa.viatura||DESP.partes(d.despesa).length)?")
m='\n/* ---------- ficha (rever e arquivar) ---------- */'
s=um(s,m,'\n'+le('/root/trab/ad_despesas.js').rstrip('\n')+'\n'+m)
grava(N+f,s)
s=le(O+'arquivo-digital/sw.js');assert '1.26.1' in s;grava(N+'arquivo-digital/sw.js',s.replace('1.26.1','1.27'))

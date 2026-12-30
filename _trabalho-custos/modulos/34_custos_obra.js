/* =========================================================
   Custos por obra e processo (pedido a 30/12/2026)
   Um só mapa com o que cada obra (MODIFICA) e cada processo (PROCESSO K) custou e faturou. SÓ LÊ:
   não lança, não altera e não entra em nenhum outro mapa. Só guarda DB.mapaCustos.desde (ver abaixo).
   Fontes: custos da MODIFICA e despesas da PROCESSO K (dados.json de cada uma, lidos em lerEmitidos),
   documentos a pagar, pagamentos sem documento e contas de subcontratados desta aplicação.
   - Cada documento conta UMA vez (docsMCO): o mesmo documento reconhece-se pelo id do Arquivo Digital ou
     pela entidade + número. Vale primeiro o que está na MODIFICA e na PROCESSO K; daqui só entra a parte
     de obras ou processos que lá não esteja, e nunca mais do que o total do documento.
   - Valores sem IVA. Sem IVA indicado no documento conta o total e a linha diz "IVA por confirmar".
   - Mão de obra = custos da MODIFICA em horas. Salários pagos não entram (contariam a dobrar).
   - Despesas da PROCESSO K "a cobrar à parte" têm coluna própria: não são custo dela.
   - Pago a subcontratados além do que faturaram: coluna própria, fora do custo até chegar a fatura.
   - Faturado: as linhas que contam no Mapa de Produção (producao(true): também o anterior à fase de teste).
   - Desde quando conta: 01/01/2027, ou o início se houver custos lançados antes dessa data (obra carregada
     desde o princípio). DB.mapaCustos.desde[ref] = 'inicio'|'2027' é a escolha dele e prevalece.
   - Os custos fixos ainda não estão repartidos: o resultado é antes de custos fixos.
   - Destino da despesa (despesa.foraObra, módulo 01b): o que não é de obra nem processo separa-se em Custos
     Gerais, Fixos, Extraordinários e por classificar.
   - Controlo (pedido a 30/12/2026): DB.mapaCustos.vistos guarda o que ele já viu em cada obra e processo.
     O que entrar, mudar de valor, mudar de obra ou sair desde então aparece como novidade até ele dizer que viu.
   - À espera de validação: vem de porValidar, no índice do Arquivo Digital. Nunca conta no custo.
   ========================================================= */
const MCO_INICIO='2027-01-01';
const MCO={fonte:{},falta:{}};
const stMCO=()=>state.mco||(state.mco={q:'',ano:'',todos:false,ref:'',dest:null});
/* 'OM_001', 'om 1' e 'OM-001' são a mesma obra; 'PK901-A' não é o PK901 */
const chaveRef=r=>{const s=String(r||'').trim().toUpperCase();const m=/^(OM|PK)[ _-]*0*(\d+)\s*(.*)$/.exec(s);return m?m[1]+m[2]+m[3].replace(/[ _]/g,''):s;};

/* ---------- o que se aproveita dos dados.json das outras aplicações ---------- */
function fonteMCO(j,tit){const ent={};for(const e of j.entidades||[])ent[e.id]=e;
 if(tit==='MODIFICA'){const ob={};for(const o of j.obras||[])ob[o.id]=o;
  return{refs:(j.obras||[]).filter(o=>o.codigo).map(o=>({ref:o.codigo,nome:o.nome||'',estado:o.estado||'',ativo:!naoAtivo(o.ativo),refPK:o.refPK||'',ric:gRicGF(o),contrato:r2(num(o.valorAdjudicado)+(o.adicionais||[]).reduce((s,a)=>s+num(a.valor),0))})),
   itens:(j.custos||[]).filter(c=>ob[c.obraId]&&num(c.valor)).map(c=>{const d=(ob[c.obraId].docs||[]).find(x=>x.id===c.anexoId)||{};const f=d.ficheiro||'';return{id:c.id,ref:ob[c.obraId].codigo,data:c.data||'',entidade:c.fornecedor||'',nif:normNIF(c.nif),numero:c.documento||'',desc:c.descricao||c.categoria||'',base:num(c.valor),docId:c.arquivoId||(/^ag:/.test(f)?f.slice(3):''),mo:c.unidade==='h'};})};}
 const pr={};for(const p of j.processos||[])pr[p.id]=p;
 const totPH=ph=>r2((ph.grupos||[]).filter(g=>g.modo!=='partilha').reduce((s,g)=>s+(g.modo==='unit'?r2(num(g.qtd)*num(g.unit)):num(g.valor)),0)+num(ph.desconto));
 const adj={};for(const x of j.propostas||[])if(x.estado==='Adjudicada'&&!(x.processoId in adj))adj[x.processoId]=totPH(x);
 return{refs:(j.processos||[]).filter(p=>p.numero).map(p=>({ref:p.numero,nome:p.designacao||'',estado:p.estado||'',ativo:!naoAtivo(p.ativo),refPK:'',ric:gRicGF(p),contrato:adj[p.id]||0})),
  itens:(j.despesas||[]).filter(d=>num(d.valor)).map(d=>{const pt=DESP.partes(d.despesa),div=pt.length>1||pt.length===1&&pt[0].pct<99.95;const v=num(d.valor),iv=num(d.iva),b=num(d.base);const e=ent[d.entidadeId]||{};return{id:d.id,ref:(pr[d.processoId]||{}).numero||'',data:d.data||'',entidade:e.nome||'',nif:normNIF(d.nifEmit||e.nif),numero:d.numeroDoc||'',desc:d.descricao||d.categoria||'',base:b&&Math.abs(b)<=Math.abs(v)+0.005?b:r2(v-iv),docId:d.arquivoId||'',cli:d.cobrar==='apart',despesa:d.despesa||null,div};})};}

/* ---------- lançamentos de todas as fontes ----------
   ordem 0 MODIFICA, 1 PROCESSO K, 2 documentos a pagar daqui, 2.5 pagamentos sem documento, 3 linhas só da conta do subcontratado */
function lancMCO(){const S=[];const add=x=>S.push(x);
 const idx=new Map();for(const d of docsArq())for(const k of[d.despesaId,d.custoId,...(d.custoIds||[])])if(k&&d.id)idx.set(k,d.id);
 for(const[tit,ordem]of[['MODIFICA',0],['PK',1]])for(const c of(MCO.fonte[tit]||{itens:[]}).itens)
  add({ordem,titular:tit,docIds:[c.docId||idx.get(c.id)].filter(Boolean),entidade:c.entidade,nif:c.nif,numero:c.numero,data:c.data,desc:c.desc,base:c.base,partes:c.div?(c.despesa.afetacao||[]).map(a=>({ref:a.ref,valor:r2(c.base*(a.pct==null?100:a.pct)/100)})):[{ref:c.ref,valor:c.base}],fora:(c.despesa||{}).foraObra,sid:c.id,mo:c.mo,cli:c.cli,onde:tit==='PK'?'despesa na PROCESSO K':'custo na MODIFICA'});
 /* valores com IVA → partes sem IVA, na mesma proporção */
 const semIva=(partes,total,iv)=>{const b=iv.porConf?total:iv.base;return{base:b,porConf:!!iv.porConf,partes:partes.map(p=>({ref:p.ref,valor:total?r2(p.valor*b/total):0}))};};
 const partesDoc=(x,ref,total)=>repartirSub(ref,x.repSub,total,total)||afetDe(x.despesa,ref,total);
 const nc=x=>eNotaCredito(x);
 for(const p of DB.pendentes){if(p.anulado||!num(p.total))continue;const sub=ehSub(p,p.sentido);const conta=sub&&contaSubDe(titSub(p),p.entidade,p.nif);
  if(p.sentido!=='pagar'&&!(nc(p)&&(conta||p.despesa||p.papel==='fornecedor')))continue;
  const s=nc(p)?-1:1,partes=partesDoc(p,p.ref||'',p.total);const v=semIva(partes,p.total,ivaDe(p.total,p.ivaDoc,p.regimeIva,conta||{}));
  add({ordem:2,titular:p.titular||'',docIds:[p.docId].filter(Boolean),entidade:p.entidade||'',nif:normNIF(p.nif),numero:p.numero||'',data:p.data||'',desc:p.notas||descPend(p),sinal:s,...v,fora:(p.despesa||{}).foraObra,sid:p.id,falta:sub||s<0?0:situacao(p).emFalta,onde:'documento a pagar',abrir:`formPendente({id:'${p.id}'})`,ficheiros:docPendSub(p)});}
 /* faturas pagas na hora e adiantamentos de subcontratados: decide linhasSub */
 const L=DB.ccsub.map(c=>({c,l:linhasSub(c)}));const pagasSub=new Set(L.flatMap(x=>x.l.filter(y=>y.m&&!y.sobre&&y.sent==='credito').map(y=>y.m.id)));
 for(const m of DB.movimentos){if(sentidoMov(m)!=='pagar'||m.categoria==='Salários'||m.categoria===CAT_EMP_SAI)continue;const v=livreMov(m);if(v<=0.005)continue;const t=titSub(m);
  const conta=ehSub(m,'pagar')&&contaSubDe(t,m.entidade,m.nif);if(conta&&!pagasSub.has(m.id))continue;/* adiantamento: vai na coluna própria */
  const d=despMov(m);const sv=semIva(partesDoc({repSub:m.repSub,despesa:d},m.ref||'',v),v,ivaDe(v,Math.abs(v-m.valor)<0.005?m.iva:'','',conta||{}));
  add({ordem:2.5,titular:t,docIds:m.docIds||[],entidade:m.entidade||'',nif:normNIF(m.nif),numero:m.numeroDoc||'',data:m.dataDoc||m.data,desc:m.descritivo||'',...sv,fora:(d||{}).foraObra,sid:m.id,onde:'pagamento sem documento a pagar',abrir:`formMovimento({id:'${m.id}'})`,ficheiros:ficheirosDe(m.docs,[])});}
 const saldos={};
 for(const{c,l}of L)for(const x of l){if(!x.conta)continue;
  for(const p of x.repSub||[{ref:x.ref,valor:x.valor}]){const k=c.id+'|'+chaveRef(p.ref);const o=saldos[k]=saldos[k]||{c,ref:p.ref,v:0};o.v=r2(o.v+(x.sent==='credito'?1:-1)*p.valor);}
  if(!x.r||x.r.tipo==='pagamento'||x.r.tipo==='saldoD')continue;const s=x.sent==='credito'?1:-1,r=x.r;
  add({ordem:3,titular:c.titular,docIds:[],entidade:nomeSub(c),nif:normNIF(entSub(c).nif),numero:r.tipo==='fatura'?r.numero||'':'',data:r.data||'',desc:r.descricao||x.doc,sinal:s,sid:r.id||'',...semIva(repartirSub(r.ref,r.repSub,r.valor,r.valor)||[{ref:r.ref||'',valor:r.valor}],r.valor,x.iv||{base:r.valor}),onde:'conta do subcontratado',abrir:`ir('subconta',{entKey:'${c.id}'})`,ficheiros:x.docs});}
 return{S,saldos:Object.values(saldos)};}

/* ---------- um documento, uma vez ---------- */
function docsMCO(S){const pai=S.map((_,i)=>i);const raiz=i=>{while(pai[i]!==i)i=pai[i]=pai[pai[i]];return i;};const de=new Map();
 S.forEach((x,i)=>{const n=numNorm(x.numero),s=(x.sinal||Math.sign(x.base)||1)<0?'-':'+';const ks=x.docIds.map(d=>'ad:'+d);if(/\d/.test(n)){if(x.nif)ks.push('n:'+x.nif+'#'+n+s);if(x.entidade)ks.push('e:'+normTxt(x.entidade)+'#'+n+s);}
  for(const k of ks){if(de.has(k))pai[raiz(i)]=raiz(de.get(k));else de.set(k,i);}});
 const G=new Map();S.forEach((x,i)=>{const r=raiz(i);if(!G.has(r))G.set(r,[]);G.get(r).push(x);});
 const out=[];for(const g of G.values()){g.sort((a,b)=>a.ordem-b.ordem);const s=(g[0].sinal||Math.sign(g[0].base)||1);const daqui=g.filter(x=>x.ordem>=2);const o0=daqui.length?daqui[0].ordem:0;
  const total=daqui.length?r2(daqui.filter(x=>x.ordem===o0).reduce((t,x)=>t+Math.abs(x.base),0)):null;
  const fich=(daqui.find(x=>(x.ficheiros||[]).length)||{}).ficheiros||[],abrir=(daqui[0]||{}).abrir||'';const cd=g.flatMap(x=>x.docIds)[0],cn=g.find(x=>/\d/.test(numNorm(x.numero))),gk=cd?'ad:'+cd:cn?'n:'+(cn.nif||normTxt(cn.entidade))+'#'+numNorm(cn.numero)+(s<0?'-':''):'r:'+(g[0].sid||'');const visto=new Map();let usado=0;const linhas=[];
  for(const x of g){for(const p of x.partes){const k=chaveRef(p.ref);if(!k)continue;const antes=visto.get(k);if(antes!=null&&antes<x.ordem)continue;let v=Math.abs(p.valor);
    if(x.ordem&&total!=null&&g[0].ordem<x.ordem)v=Math.min(v,Math.max(0,r2(total-usado)));if(v<=0.005)continue;visto.set(k,x.ordem);usado=r2(usado+v);
    linhas.push({...x,gk,ref:p.ref,k,valor:r2(s*v),abrir:x.abrir||abrir,ficheiros:(x.ficheiros||[]).length?x.ficheiros:fich,falta:total?(daqui[0].falta||0)*v/total:0});}}
  const tudo=total!=null?total:r2(g.reduce((t,x)=>t+Math.abs(x.base),0));let resto=r2(tudo-usado);
  /* o que é da empresa: gerais, fixos, extraordinários; o que sobrar está por classificar */
  const fx=resto>0.005&&g.find(x=>(x.fora||[]).length);if(fx){const x=daqui[0]||fx;const cheio=!fx.partes.some(p=>p.ref&&p.valor)&&fx.fora.reduce((t,a)=>t+num(a.pct),0)>99.94;fx.fora.forEach((a,i)=>{const v=cheio&&i===fx.fora.length-1?resto:Math.min(resto,r2(tudo*num(a.pct)/100));if(v<=0.005)return;resto=r2(resto-v);
    linhas.push({...x,gk,ref:'',k:'',dest:a.k,valor:r2(s*v),abrir:x.abrir||abrir,ficheiros:(x.ficheiros||[]).length?x.ficheiros:fich,falta:0});});if(Math.abs(resto)<0.02)resto=0;}
  if(resto>0.005){const x=daqui[0]||g.find(y=>!y.partes.some(p=>p.ref))||g[0];linhas.push({...x,gk,ref:'',k:'',dest:'',valor:r2(s*resto),abrir:x.abrir||abrir,ficheiros:(x.ficheiros||[]).length?x.ficheiros:fich,falta:0});}
  out.push(...linhas);}
 return out;}
/* lançamentos sem número que parecem o mesmo: avisa, nunca decide sozinho */
function parecidosMCO(L){const out=[];const por={};for(const x of L)if(x.k&&!x.mo)(por[x.k+'|'+Math.round(x.valor*100)]=por[x.k+'|'+Math.round(x.valor*100)]||[]).push(x);
 for(const l of Object.values(por))for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i],b=l[j];if(a.ordem!==b.ordem&&!(numNorm(a.numero)&&numNorm(b.numero))&&a.data&&b.data&&Math.abs(difDias(a.data,b.data))<=5&&(mesmaEnt(a,b.entidade,b.nif)||!a.entidade||!b.entidade))out.push([a,b]);}return out;}

/* ---------- o mapa ---------- */
function desdeMCO(k,L){const e=((DB.mapaCustos||{}).desde||{})[k];if(e)return e==='inicio'?'':MCO_INICIO;return L.some(x=>x.k===k&&x.data&&x.data<MCO_INICIO)?'':MCO_INICIO;}
function mapaCustos(ano){const{S,saldos}=lancMCO();const L=docsMCO(S);const R=new Map();
 const nova=(ref,o)=>{const k=chaveRef(ref);if(!R.has(k))R.set(k,{k,ref,nome:'',estado:'',ativo:true,refPK:'',ric:refRic(ref),contrato:0,emp:/^OM/.test(k)?'MODIFICA':/^PK/.test(k)?'PK':'',semFicha:true,fat:0,dir:0,mo:0,cli:0,falta:0,adiant:0,linhas:[],fats:[],antes:0,...o});return R.get(k);};
 for(const t of['MODIFICA','PK'])for(const r of(MCO.fonte[t]||{refs:[]}).refs)nova(r.ref,{...r,emp:t,semFicha:false});
 const conta=(l,d)=>{if(d&&d<l.desde){l.antes++;return false;}return!ano||(d||'').slice(0,4)===ano;};
 for(const x of L)if(x.k)nova(x.ref);const F=producao(true).L.filter(x=>x.conta&&x.ref);for(const x of F)nova(x.ref);for(const s of saldos)if(s.ref)nova(s.ref);
 for(const l of R.values())l.desde=desdeMCO(l.k,L);
 for(const x of L){if(!x.k)continue;const l=R.get(x.k);if(!conta(l,x.data))continue;l.linhas.push(x);l[x.cli?'cli':x.mo?'mo':'dir']+=x.valor;l.falta+=x.falta||0;}
 for(const x of F){const l=R.get(chaveRef(x.ref));if(!conta(l,x.data))continue;l.fats.push(x);l.fat+=x.base;}
 for(const s of saldos){if(!s.ref||Math.abs(s.v)<0.005)continue;const l=R.get(chaveRef(s.ref));if(s.v>0)l.falta+=s.v;else l.adiant-=s.v;(l.subs=l.subs||[]).push(s);}
 for(const l of R.values()){for(const c of['fat','dir','mo','cli','falta','adiant'])l[c]=r2(l[c]);fechaMCO(l);}
 return{R,L,sem:L.filter(x=>!x.k&&['PK','MODIFICA'].includes(x.titular)&&(!ano||x.data.slice(0,4)===ano)&&entPassa(x.titular)).sort((a,b)=>b.data.localeCompare(a.data)),parecidos:parecidosMCO(L)};}
function fechaMCO(l){l.custo=r2(l.dir+l.mo);l.res=r2(l.fat-l.custo);l.mg=Math.abs(l.fat)>0.005?l.res/l.fat*100:null;return l;}
const somaMCO=(ls,o)=>fechaMCO(ls.reduce((t,l)=>{for(const c of['contrato','fat','dir','mo','cli','falta','adiant'])t[c]=r2(t[c]+l[c]);return t;},{contrato:0,fat:0,dir:0,mo:0,cli:0,falta:0,adiant:0,...o}));
const donoMCO=l=>l.ric?'PESSOAL':l.emp;
const mexeMCO=l=>!!(l.linhas.length||l.fats.length||l.contrato||l.adiant||l.falta);
/* obras com o seu processo a seguir e a linha do conjunto; depois os outros processos */
function linhasMCO(M){const f=stMCO();const q=normTxt(f.q);const L=[...M.R.values()].filter(l=>entPassa(donoMCO(l)));const ve=l=>(mexeMCO(l)&&(l.ativo||l.linhas.length||l.fats.length)||(f.todos&&l.ativo&&l.estado==='Em curso'))&&(!q||normTxt(l.ref+' '+l.nome).includes(q));
 const cmp=(a,b)=>a.k.localeCompare(b.k,'pt',{numeric:true});const out=[],feitos=new Set();const por=new Map(L.map(l=>[l.k,l]));
 for(const o of L.filter(l=>l.emp==='MODIFICA').sort(cmp)){const p=o.refPK&&por.get(chaveRef(o.refPK));const par=p&&mexeMCO(p)&&!feitos.has(p.k)&&(ve(o)||ve(p));if(!par){if(ve(o))out.push({l:o});continue;}
  feitos.add(p.k);out.push({l:o},{l:p},{l:somaMCO([o,p],{ref:o.ref+' + '+p.ref,nome:'Conjunto da obra e do processo'}),par:true});}
 for(const p of L.filter(l=>l.emp!=='MODIFICA').sort(cmp))if(!feitos.has(p.k)&&ve(p))out.push({l:p});return out;}

/* ---------- controlo: o que entrou, mudou ou saiu desde a última vez que ele viu ---------- */
const lidoMCO=()=>!!(MCO.fonte.MODIFICA&&MCO.fonte.PK);
/* {chave:{v,ref,ent,num,data,desc,onde}}: uma por documento e obra; a mão de obra junta-se por mês */
function retratoMCO(M){const R={};for(const l of M.R.values())for(const x of l.linhas){const mes=(x.data||'').slice(0,7),ch=((x.mo?'mo:'+mes:x.gk)+'|'+l.k).replace(/['"<>&\\]/g,'');const r=R[ch]=R[ch]||{v:0,ref:l.ref,ent:x.mo?'Mão de obra':x.entidade,num:x.mo?'':x.numero||'',data:x.mo?mes:x.data||'',desc:x.mo?(mes?nomeMes(mes):''):x.desc||'',onde:x.mo?'ponto na MODIFICA':x.onde,...(x.cli?{cli:true}:{})};r.v=r2(r.v+x.valor);}return R;}
/* só conta o que é das entidades escolhidas em cima (na aplicação Ricardo, só as obras e processos dele) */
const passaRefMCO=(M,ref)=>{const k=chaveRef(ref),l=M.R.get(k);return entPassa(l?donoMCO(l):refRic(ref)?'PESSOAL':/^OM/.test(k)?'MODIFICA':/^PK/.test(k)?'PK':'');};
function novidadesMCO(M){if(!lidoMCO())return null;M=M||mapaCustos('');const A=(DB.mapaCustos||{}).vistos||{},R=retratoMCO(M);const N=[],S=[];
 for(const[ch,r]of Object.entries(R)){const a=A[ch];if(!a)N.push({ch,tipo:'novo',r});else if(Math.abs(a.v-r.v)>0.005)N.push({ch,tipo:'mudou',r,a});}
 for(const[ch,a]of Object.entries(A))if(!R[ch])S.push({ch,tipo:'saiu',a});
 /* o mesmo documento noutra obra: mudou de sítio. O mesmo valor da mesma entidade na mesma obra, agora com outra identificação (chegou o ficheiro): não é novidade */
 for(const s of S){const doc=s.ch.split('|')[0];const i=N.findIndex(n=>n.tipo==='novo'&&!/^mo:/.test(n.ch)&&n.ch.split('|')[0]===doc);if(i>=0){N[i]={...N[i],tipo:'mudou',a:s.a};s.feito=[N[i].ch];N[i].sai=s.ch;continue;}
  const j=N.findIndex(n=>n.tipo==='novo'&&chaveRef(n.r.ref)===chaveRef(s.a.ref)&&Math.abs(n.r.v-s.a.v)<0.005&&normTxt(n.r.ent)===normTxt(s.a.ent)&&(!n.r.num||!s.a.num||numNorm(n.r.num)===numNorm(s.a.num)));if(j>=0){N.splice(j,1);s.feito=[];}}
 return[...N,...S.filter(s=>!s.feito)].filter(x=>[x.r,x.a].some(r=>r&&passaRefMCO(M,r.ref))).sort((x,y)=>((y.r||y.a).data||'').localeCompare((x.r||x.a).data||''));}
/* só as da empresa que está escolhida em cima */
function nNovMCO(){const t=Date.now();const q=_ent.join();if(MCO.nov&&t-MCO.nov.t<2000&&MCO.nov.q===q)return MCO.nov.n;let n=0;try{n=(novidadesMCO()||[]).length;}catch(e){console.warn(e);}MCO.nov={t,n,q};return n;}
function verMCO(i){const c=DB.mapaCustos=DB.mapaCustos||{},M=mapaCustos(''),N=novidadesMCO(M);if(!N)return;
 if(i==null){const n=N.length,V={};
  /* o que é das entidades desligadas fica como estava: continua por ver */
  for(const[ch,a]of Object.entries(c.vistos||{}))if(!passaRefMCO(M,a.ref))V[ch]=a;for(const[ch,r]of Object.entries(retratoMCO(M)))if(passaRefMCO(M,r.ref))V[ch]=r;for(const x of N)if(x.sai)delete V[x.sai];c.vistos=V;registar('Custos por obra e processo: '+n+' lançamento(s) visto(s)');}
 else{const x=N.find(y=>y.ch===i);if(!x)return;c.vistos=c.vistos||{};if(x.tipo==='saiu')delete c.vistos[x.ch];else{c.vistos[x.ch]=x.r;if(x.sai)delete c.vistos[x.sai];}}
 c.vistosEm=new Date().toISOString();MCO.nov=null;persistir();render();}
const TIPO_NOV={novo:'Entrou',mudou:'Mudou',saiu:'Saiu'};
function tabelaNovMCO(N){return`<div class="rolar"><table class="t"><thead><tr><th>O que aconteceu</th><th>Obra / processo</th><th>Data</th><th>Fornecedor</th><th>Descrição</th><th>De onde veio</th><th class="n">Valor sem IVA</th><th></th></tr></thead><tbody>${N.map(x=>{const r=x.r||x.a,a=x.a;const dif=x.tipo==='mudou'?[chaveRef(a.ref)!==chaveRef(x.r.ref)?'estava em '+esc(a.ref):'',Math.abs(a.v-x.r.v)>0.005?'antes '+fmtE(a.v):''].filter(Boolean).join(', '):'';
 return`<tr class="cl" onclick="ir('custosobra1',{mcoRef:'${esc(chaveRef(r.ref))}'})"><td><b>${TIPO_NOV[x.tipo]}</b></td><td>${esc(r.ref)}</td><td>${r.data.length===7?'':fmtData(r.data)}</td><td>${esc(r.ent)}${r.num?' <span class="sub">'+esc(r.num)+'</span>':''}</td><td>${esc(r.desc)}${r.cli?'<span class="tb">a cobrar ao cliente</span>':''}</td><td>${esc(r.onde)}</td><td class="n">${x.tipo==='saiu'?'<span class="neg">menos '+fmtE(r.v)+'</span>':fmtE(r.v)}${dif?'<span class="tb">'+dif+'</span>':''}</td><td onclick="event.stopPropagation()"><button class="btn sec" onclick="verMCO('${x.ch}')">Visto</button></td></tr>`;}).join('')}</tbody></table></div>`;}
function cartaoNovMCO(M){const N=novidadesMCO(M);if(!N)return'';const c=DB.mapaCustos||{};if(!N.length)return`<p class="sub">Sem lançamentos por ver${c.vistosEm?' desde '+fmtData(c.vistosEm.slice(0,10)):''}.</p>`;
 return`<div class="card"><div class="card-h"><h2>Lançamentos por ver (${N.length})</h2><div class="acoes"><button class="btn" onclick="verMCO()">Marcar todos como vistos</button></div></div><p class="sub">${c.vistos?'O que entrou, mudou ou saiu dos custos de cada obra e processo desde a última vez que marcou como visto.':'É a primeira vez: estão aqui todos os custos já lançados, para os conferir. Depois só aparecem as novidades.'} Já contam no mapa. Se algum estiver errado, carregue na linha para abrir a obra e corrigir o documento.</p>${tabelaNovMCO(N)}</div>`;}
/* aviso no Painel */
function avisoNovMCO(){const n=nNovMCO(),e=esperaMCO().length;return n||e?`<div class="aviso">${n?`<b>Custos das obras e processos:</b> ${n} lançamento(s) por ver. `:''}${e?`${e} despesa(s) à espera da sua validação no Arquivo Digital. `:''}<a onclick="ir('custosobra')">Ver</a></div>`:'';}

/* ---------- à espera de validação no Arquivo Digital (não conta) ---------- */
function esperaMCO(){const J=ARQD.indice&&ARQD.indice.porValidar;return(Array.isArray(J)?J:[]).filter(x=>x&&['PROCESSO K','MODIFICA'].includes(x.empresa)&&entPassa(titDeEmpresa(x.empresa)));}
function cartaoEsperaMCO(k){const L=esperaMCO().filter(x=>!k||(x.destinos||[]).some(d=>chaveRef(d.k)===k));if(!L.length)return'';
 return`<div class="card"><h2>À espera da sua validação (${L.length})</h2><p class="sub">Entraram na pasta Digitalizar Aqui e ainda não contam. A proposta é da leitura automática: confirma-se no Arquivo Digital, em Despesas.</p><div class="rolar"><table class="t"><thead><tr><th>Data</th><th>Fornecedor</th><th>Empresa</th><th>Tipo proposto</th><th>Destino proposto</th><th class="n">Total com IVA</th></tr></thead><tbody>${L.map(x=>`<tr><td>${fmtData(x.data)}</td><td>${esc(x.entidade||x.ficheiro||'')}</td><td>${tit(titDeEmpresa(x.empresa))}</td><td>${esc((DESP.tipo(x.tipoDespesa)||{}).nome||'por dizer')}</td><td>${(x.destinos||[]).length?esc(x.destinos.map(d=>(d.pct<99.95?DESP.fmtPct(d.pct)+' ':'')+DESP.nomeDest(d.k)).join(', ')):`<span class="neg">${esc(x.duvida||'por dizer')}</span>`}</td><td class="n">${x.total==null?'':fmtE(x.total)}</td></tr>`).join('')}</tbody></table></div></div>`;}

/* ---------- custos da empresa, por destino ---------- */
function cartaoEmpresaMCO(sem){const f=stMCO();const G=[...DESP.DESTINOS.map(([k,n])=>[k,n]),['','Por classificar']].map(([k,n])=>{const L=sem.filter(x=>(x.dest||'')===k);return{k,n,L,v:r2(L.reduce((s,x)=>s+x.valor,0))};});const ab=G.find(g=>g.k===f.dest)||G.find(g=>!g.k&&g.L.length)||G.find(g=>g.L.length)||G[0];
 return`<div class="card"><h2>Custos da empresa, sem obra nem processo</h2><p class="sub">Não entram no mapa de cima. Os que estão por classificar abrem-se para dizer o destino: gerais, fixos, extraordinários, obra ou processo.</p>
 <div class="tabs">${G.map(g=>`<a class="${g===ab?'on':''}" onclick="stMCO().dest='${g.k}';render()">${esc(g.n)} · ${fmtE(g.v)}${!g.k&&g.L.length?` <span class="cont">${g.L.length}</span>`:''}</a>`).join('')}</div>${ab.L.length?`<div class="rolar">${tabelaLinhasMCO(ab.L,true)}</div>`:vazio('Nenhum.')}</div>`;}

/* ---------- vista ---------- */
const pctMCO=l=>l.mg==null?'':fmtN(l.mg,1)+' %';
const celMCO=l=>{const e=(v,neg)=>`<td class="n">${Math.abs(v)<0.005?'':neg&&v<0?`<span class="neg">${fmtE(v)}</span>`:fmtE(v)}</td>`;return e(l.contrato)+e(l.fat)+e(l.dir)+e(l.mo)+e(l.custo)+e(l.res,1)+`<td class="n">${pctMCO(l)}</td>`+e(l.falta)+e(l.adiant)+e(l.cli);};
const CAB_MCO='<th class="n">Contrato / honorários</th><th class="n">Faturado</th><th class="n">Custos diretos</th><th class="n">Mão de obra</th><th class="n">Custo total</th><th class="n">Resultado</th><th class="n">Margem</th><th class="n">Por pagar (com IVA)</th><th class="n">Pago sem fatura</th><th class="n">Despesas a cobrar ao cliente</th>';
const tagMCO=l=>(l.ric?'<span class="tb">gestão do Ricardo (Pessoal)</span>':'')+(l.semFicha&&(MCO.fonte[l.emp])?'<span class="tb"><span class="alerta">não existe na '+esc(TITULARES[l.emp]||'MODIFICA nem na PROCESSO K')+'</span></span>':'');
function tabelaMCO(X,imp){const T=somaMCO(X.filter(x=>!x.par).map(x=>x.l));
 return`<table class="t mco"><thead><tr><th>Obra / processo</th>${CAB_MCO}</tr></thead><tbody>${X.map(({l,par})=>`<tr class="${par?'grp':imp?'':'cl'}" ${par||imp?'':`onclick="ir('custosobra1',{mcoRef:'${esc(l.k)}'})"`}><td><b>${esc(l.ref)}</b> ${esc(l.nome)}${par?'':tagMCO(l)}</td>${celMCO(l)}</tr>`).join('')}<tr class="tot"><td>Total (${X.filter(x=>!x.par).length})</td>${celMCO(T)}</tr></tbody></table>`;}
const LEGENDA_MCO='Valores sem IVA, salvo "Por pagar" e "Pago sem fatura". <b>Resultado</b> = faturado menos custo total, <b>antes de custos fixos</b>, que ainda não estão repartidos. <b>Pago sem fatura</b>: pago a subcontratados além do que faturaram; só entra no custo quando chegar a fatura. <b>Despesas a cobrar ao cliente</b> não são custo da PROCESSO K. O IVA que a empresa não pode deduzir está por confirmar com a Contabilidade.';
function avisosMCO(M){const a=[];for(const t of['MODIFICA','PK'])if(!MCO.fonte[t])a.push(MCO.falta[t]?`Não consegui ler os dados da ${TITULARES[t]}: faltam aqui os custos lançados lá. <a onclick="lerMCO()">Tentar outra vez</a>`:modo==='pasta'?`A ler os dados da ${TITULARES[t]}…`:`Os dados da ${TITULARES[t]} só se leem com a pasta PK_MODIFICA ligada.`);
 if(M.parecidos.length)a.push('Podem estar repetidos (contam os dois até corrigir): '+M.parecidos.slice(0,8).map(([x,y])=>`${esc(x.ref)}, ${esc(x.entidade||x.desc)}, ${fmtE(x.valor)} de ${fmtData(x.data)} (${esc(x.onde)} e ${esc(y.onde)})`).join('; ')+'.');
 return a.map(x=>`<div class="aviso">${x}</div>`).join('');}
const anosMCO=M=>[...new Set(M.L.map(x=>x.data.slice(0,4)).filter(Boolean))].sort().reverse();
function vCustosObra(){const f=stMCO();const M=mapaCustos(f.ano),X=linhasMCO(M),T=somaMCO(X.filter(x=>!x.par).map(x=>x.l));
 return`<div class="card-h"><h1>Custos por obra e processo</h1><div class="acoes"><button class="btn sec" onclick="exportarMCO()">Exportar (Excel)</button><button class="btn sec" onclick="imprimirMCO()">Imprimir / PDF</button></div></div>${avisosMCO(M)}
 <div class="kpis">${kpi('Faturado',fmtE(T.fat))}${kpi('Custo total',fmtE(T.custo))}${kpi('Resultado antes de custos fixos',fmtE(T.res),pctMCO(T),T.res<0?'neg':'')}${kpi('Por pagar (com IVA)',fmtE(T.falta))}${kpi('Pago sem fatura',fmtE(T.adiant),'',T.adiant?'neg':'')}${DESP.DESTINOS.map(([k,n])=>kpi(n,fmtE(r2(M.sem.filter(x=>x.dest===k).reduce((s,x)=>s+x.valor,0))))).join('')}${kpi('Por classificar',fmtE(r2(M.sem.filter(x=>!x.dest).reduce((s,x)=>s+x.valor,0))),M.sem.filter(x=>!x.dest).length+' documento(s)')}</div>
 ${cartaoNovMCO(f.ano?null:M)}${cartaoEsperaMCO()}
 <div class="card"><div class="filtros"><label>Procurar<input value="${esc(f.q)}" onchange="stMCO().q=this.value;render()" placeholder="obra, processo ou nome"></label><label>Período<select onchange="stMCO().ano=this.value;render()"><option value="">Tudo</option>${anosMCO(M).map(a=>`<option ${a===f.ano?'selected':''}>${a}</option>`).join('')}</select></label><label class="inline"><span><input type="checkbox" ${f.todos?'checked':''} onchange="stMCO().todos=this.checked;render()"> Mostrar também as em curso sem valores</span></label></div>
 ${X.length?`<div class="rolar">${tabelaMCO(X)}</div>`:vazio('Ainda não há custos nem faturação com obra ou processo indicado.')}</div><p class="sub">${LEGENDA_MCO}</p>
 ${cartaoEmpresaMCO(M.sem)}`;}
function tabelaLinhasMCO(L,emp,imp){return`<table class="t"><thead><tr><th>Data</th><th>Entidade</th><th>N.º documento</th><th>Descrição</th>${emp?'<th>Empresa</th>':''}<th>Lançado como</th><th class="n">Valor sem IVA</th><th>Documento</th></tr></thead><tbody>${L.map(x=>`<tr class="${x.abrir&&!imp?'cl ':''}${x.mo?'':corCls(x.valor<0?'pag':'fat')}" ${x.abrir&&!imp?`onclick="${esc(x.abrir)}"`:''}><td>${fmtData(x.data)}</td><td>${esc(x.entidade)}</td><td>${esc(x.numero)}</td><td>${esc(x.desc)}</td>${emp?`<td>${tit(x.titular)}</td>`:''}<td>${esc(x.onde)}${x.mo?'<span class="tb">mão de obra</span>':''}${x.cli?'<span class="tb">a cobrar ao cliente</span>':''}</td><td class="n">${fmtE(x.valor)}${x.porConf?'<span class="tb">IVA por confirmar</span>':''}</td><td onclick="event.stopPropagation()">${imp?'':(x.ficheiros||[]).length?chipsDoc(x.ficheiros):x.mo?'':chipsDoc(ficheiroArqMCO(x))}</td></tr>`).join('')}<tr class="tot"><td colspan="${emp?6:5}">Total</td><td class="n">${fmtE(r2(L.reduce((s,x)=>s+x.valor,0)))}</td><td></td></tr></tbody></table>`;}
const ficheiroArqMCO=x=>{const d=docsArq().find(y=>x.docIds.includes(y.id));return d&&d.caminho?ficheirosDe([],['ad:'+d.caminho]):[];};

function vCustosObra1(){const f=stMCO();const M=mapaCustos(f.ano),l=M.R.get(state.mcoRef);if(!l){state.view='custosobra';return vCustosObra();}const e=((DB.mapaCustos||{}).desde||{})[l.k]||'';const L=l.linhas.slice().sort((a,b)=>b.data.localeCompare(a.data));
 return`<a class="voltar" onclick="ir('custosobra')">← Custos por obra e processo</a><div class="card-h"><h1>${esc(l.ref)} ${esc(l.nome)}</h1></div>${tagMCO(l)}
 <div class="kpis">${kpi('Contrato / honorários',l.contrato?fmtE(l.contrato):'por indicar')}${kpi('Faturado',fmtE(l.fat))}${kpi('Custos diretos',fmtE(l.dir))}${kpi('Mão de obra',fmtE(l.mo))}${kpi('Custo total',fmtE(l.custo))}${kpi('Resultado antes de custos fixos',fmtE(l.res),pctMCO(l),l.res<0?'neg':'')}${kpi('Por pagar (com IVA)',fmtE(l.falta))}${l.adiant?kpi('Pago sem fatura',fmtE(l.adiant),'fora do custo','neg'):''}${l.cli?kpi('Despesas a cobrar ao cliente',fmtE(l.cli),'fora do custo'):''}</div>
 <div class="card"><div class="filtros"><label>Conta desde<select onchange="mudarDesdeMCO('${esc(l.k)}',this.value)"><option value="">Automático${e?'':l.desde?' (01/01/2027)':' (o início)'}</option><option value="inicio" ${e==='inicio'?'selected':''}>O início</option><option value="2027" ${e==='2027'?'selected':''}>01/01/2027</option></select></label></div>${l.antes?`<p class="sub">${l.antes} documento(s) anterior(es) a 01/01/2027 não contam aqui.</p>`:''}</div>
 ${cartaoEsperaMCO(l.k)}
 <div class="card"><h2>Custos</h2>${L.length?`<div class="rolar">${tabelaLinhasMCO(L)}</div>`:vazio('Sem custos.')}</div>
 ${(l.subs||[]).length?`<div class="card"><h2>Subcontratados</h2><table class="t"><thead><tr><th>Subcontratado</th><th>Empresa</th><th class="n">Saldo nesta obra ou processo</th></tr></thead><tbody>${l.subs.map(s=>`<tr class="cl" onclick="ir('subconta',{entKey:'${s.c.id}'})"><td>${esc(nomeSub(s.c))}</td><td>${tit(s.c.titular)}</td><td class="n">${saldoSubHtml(s.v)}</td></tr>`).join('')}</tbody></table></div>`:''}
 <div class="card"><h2>Faturado</h2>${l.fats.length?`<div class="rolar"><table class="t"><thead><tr><th>Data</th><th>Documento</th><th>Cliente</th><th>Descrição</th><th class="n">Valor sem IVA</th></tr></thead><tbody>${l.fats.slice().sort((a,b)=>(b.data||'').localeCompare(a.data||'')).map(x=>`<tr class="${corCls(x.tipo==='NC'?'pag':'fat')}"><td>${fmtData(x.data)}</td><td>${esc(x.rot||TIPOS_PROD[x.tipo]||x.tipo)} ${esc(x.numero)}</td><td>${esc(x.entidade)}</td><td>${esc(x.desc)}</td><td class="n">${fmtE(x.base)}${x.semBase?'<span class="tb">IVA por confirmar</span>':''}</td></tr>`).join('')}<tr class="tot"><td colspan="4">Total</td><td class="n">${fmtE(l.fat)}</td></tr></tbody></table></div>`:vazio('Sem faturação.')}</div>`;}
function mudarDesdeMCO(k,v){const c=DB.mapaCustos=DB.mapaCustos||{};c.desde=c.desde||{};if(v)c.desde[k]=v;else delete c.desde[k];persistir();render();}
function lerMCO(){lerEmitidos().then(()=>{if(/^custosobra/.test(state.view))render();});}
function exportarMCO(){const f=stMCO();const M=mapaCustos(f.ano);const v=l=>[l.contrato,l.fat,l.dir,l.mo,l.custo,l.res].map(csvN).concat([l.mg==null?'':csvN(l.mg)],[l.falta,l.adiant,l.cli].map(csvN));
 baixarCSV('Custos por obra e processo'+entSufixo()+(f.ano?' - '+f.ano:'')+' - '+hoje()+'.csv',[['Obra / processo','Nome','Contrato / honorários','Faturado','Custos diretos','Mão de obra','Custo total','Resultado antes de custos fixos','Margem %','Por pagar (com IVA)','Pago sem fatura','Despesas a cobrar ao cliente'],...linhasMCO(M).map(({l})=>[l.ref,l.nome,...v(l)])]);}
function imprimirMCO(){const f=stMCO();imprimirPaisagem('Custos por obra e processo'+entSufixo()+(f.ano?' - '+f.ano:''),tabelaMCO(linhasMCO(mapaCustos(f.ano)),true)+`<p>${LEGENDA_MCO}</p>`);}

/* =========================================================
   Agente das despesas (pedido a 30/12/2026)
   Tudo o que chega à pasta única _DIGITALIZAR AQUI é lido (06_leitura) e recebe aqui uma proposta de tipo e
   de destino: Custos Gerais, Fixos, Extraordinários, uma obra ou um processo (DESP.propor / proporDestino).
   - Nada conta em nenhum mapa antes de ele validar. A proposta vai em porValidar, no arquivo_partilhado.json,
     só para a Gestão Financeira a mostrar à parte.
   - Validar de uma vez: só entram as que não têm nenhuma dúvida (duvidasDespesa). As outras abrem-se na ficha.
   - A escolha dele fica na memória da entidade (habito.despesa.destino) e serve de proposta na seguinte.
   - Já arquivadas sem tipo ou destino: a mesma lista curta, com a proposta por confirmar.
   ========================================================= */
const DE_EMPRESA=['PROCESSO K','MODIFICA'];
const refDaFicha=v=>v.empresa==='PROCESSO K'?v.processo||v.obra||'':v.obra||v.processo||'';
/* {s, v: ficha, p: proposta, d: despesa{}} de um documento da entrada, ou null se não for uma despesa */
function despesaDaEntrada(it){const a=it.analise;if(!a||!a.sugestao||it.erro||it.arquivado||it.parDe||duplicadoDe(it))return null;const s=aplicarAprendido(a.sugestao,a.texto||'',!!a.qr);if(s.viaturaDoc||s.origem==='tratado'||s.patrimonioId)return null;
 const v=fichaDeSugestao(s);if(v.naturezaDoc!=='financeiro'||v.fin!=='sim'||v.sentidoFin!=='despesa'||v.ligacao==='tec')return null;
 const p=s.despesa?DESP.plano(s.despesa):propostaDespesa(s,a.texto||'');return{it,s,v,p,d:s.despesa||DESP.compor(p,refDaFicha(v),v.total)};}
/* porque é que esta despesa não pode ser validada sem a abrir; vazio = segura */
function duvidasDespesa(x){const{it,s,v,p,d}=x,D=[],h=s.habito||{},du=new Set(s.duvidas||[]);
 if(mesmoDocumento(s))D.push('parece repetida');
 if(!v.empresa)D.push('falta a empresa');
 if(!v.entidade)D.push('falta o fornecedor');else if(du.has('entidade'))D.push('confirmar o fornecedor');
 if(v.total==null||!(v.total>0))D.push('falta o total');else if(du.has('total')||du.has('base')||du.has('iva'))D.push('confirmar os valores');
 if(!v.data)D.push('falta a data');else if(du.has('data'))D.push('confirmar a data');
 const nr=normNIF(v.nifAdquirente),er=nr?empresaDoNIF(nr):'';if(v.empresa&&v.empresa!=='PESSOAL'){if(!nr)D.push('não li o NIF da empresa');else if(er!==v.empresa)D.push('passada com outro NIF');}
 if(it.par||s.pagamentoLido)D.push('tem comprovativo para juntar');
 if(!(s.pagamento||{}).estado&&!s.ligacao&&!s.debitoSug&&!s.meioSug&&!h.estadoPag&&!(v.propostas||[]).includes('dataDebito'))D.push('dizer se já está paga');
 if(v.ligacao==='pago'){if(!v.meio)D.push('dizer como foi paga');else if(v.meio==='numerario'?!v.caixa:!v.contaId)D.push('dizer de que conta saiu');}
 if(v.estadoPag==='debito'&&!v.contaId)D.push('dizer a conta do débito');
 if(v.valorPago!=null&&v.total!=null&&Math.abs(v.valorPago-v.total)>0.005)D.push('valor pago diferente do total');
 if(!p.tipo)D.push('não reconheci o tipo');if(p.viaturaId===''&&p.matricula||p.matricula&&!p.certo&&!s.despesa)D.push('confirmar a viatura');
 const tv=DESP.tipo(p.tipo);if(tv&&tv.viat&&!p.matricula)D.push('falta a viatura');
 if(v.empresa&&v.empresa!=='PESSOAL'&&DESP.porClassificar(d))D.push(p.duvida&&p.tipo?p.duvida.charAt(0).toLowerCase()+p.duvida.slice(1):'falta o destino');
 else if(p.duvida&&p.dest)D.push('confirmar o destino');
 return[...new Set(D)];}
const despesasNaEntrada=()=>state.entrada.map(despesaDaEntrada).filter(Boolean).map(x=>({...x,duvidas:duvidasDespesa(x)}));
/* o que a Gestão Financeira mostra como "à espera de validação" */
function porValidarPartilhado(){if(modo!=='pasta')return[];try{return despesasNaEntrada().filter(x=>x.v.empresa!=='PESSOAL').map(({it,v,p,d,duvidas})=>({ficheiro:it.nome,empresa:v.empresa||'',entidade:v.entidade||'',nif:normNIF(v.nif),numero:v.numero||'',data:v.data||'',base:v.base??null,total:v.total??null,tipoDespesa:p.tipo||'',destinos:DESP.partes(d).map(a=>({k:a.k,pct:a.pct})),duvida:duvidas[0]||''}));}catch(e){console.warn(e);return[];}}

/* ---------- já arquivadas, sem tipo ou sem destino ---------- */
function arquivadasPorClassificar(){return DB.documentos.filter(d=>d.financeiro&&d.sentido==='pagar'&&DE_EMPRESA.includes(d.empresa)&&d.tipo!=='Comprovativo de pagamento'&&d.estadoFinanceiro!=='anulado'&&!d.despesaId&&!d.custoId&&!(d.custoIds||[]).length&&!d.encargoId&&(!(d.despesa||{}).tipo||DESP.porClassificar(d.despesa))).reverse();}
function propostaArquivada(d){const ref=refDaFicha(d),e=DB.entidades.find(x=>(d.nif&&x.nif===normNIF(d.nif))||normTxt(x.nome)===normTxt(d.entidade));const h=((e||{}).habito||{}).despesa||{};const tp=(d.despesa||{}).tipo||DESP.propor({entidade:d.entidade,descricao:d.descricao,habito:h,total:d.total}).tipo;const P=DESP.partes(d.despesa);
 const x=DESP.proporDestino({tipo:tp,ref,habito:h,entidade:d.entidade,descricao:d.descricao});return{tipo:tp,...x,parcial:P.length>0};}

/* ---------- vista ---------- */
const AGD=()=>state.agd||(state.agd={fora:{},esc:{},ocupado:false});
const destTxt=d=>DESP.partes(d).map(a=>(a.pct<99.95?DESP.fmtPct(a.pct)+' ':'')+DESP.nomeDest(a.k)).join(', ');
const pagTxt=v=>v.estadoPag==='debito'?'débito automático'+(v.contaId?', '+esc(nomeConta(contaPorId(v.contaId)||{nome:v.contaId})):''):v.ligacao==='pago'?'paga, '+(v.meio==='numerario'?'dinheiro da caixa '+({PK:'PROCESSO K',MODIFICA:'MODIFICA',PESSOAL:'Pessoal'}[v.caixa]||'?'):esc((contaPorId(v.contaId)||{}).nome||v.meio||'?')):'falta pagar'+(v.dataVencimento?', até '+fmtData(v.dataVencimento):'');
function vDespesas(){const L=despesasNaEntrada(),A=AGD(),seg=L.filter(x=>!x.duvidas.length),dv=L.filter(x=>x.duvidas.length),arq=arquivadasPorClassificar();const lendo=state.entrada.filter(x=>!x.analise&&!x.erro).length;const esc1=seg.filter(x=>!A.fora[x.it.nome]);
 const doc=x=>`<td>${fmtData(x.v.data)}</td><td><b>${esc(x.v.entidade||x.it.nome)}</b>${x.v.numero?' <span class="sub">'+esc(x.v.numero)+'</span>':''}</td><td>${empTag(x.v.empresa)}</td><td>${esc((DESP.tipo(x.p.tipo)||{}).nome||'')}</td><td>${esc(destTxt(x.d))}</td>`;
 const abre=x=>`<td><button class="btn sec" onclick="state.val=null;abrirFicha(state.entrada.findIndex(y=>y.nome===decodeURIComponent('${encodeURIComponent(x.it.nome).replace(/'/g,'%27')}')))">Abrir</button></td>`;
 return`<div class="card-h"><h1>Despesas</h1><div class="acoes"><button class="btn sec" onclick="carregarParaEntrada()">+ Carregar documentos</button><button class="btn sec so-tel" onclick="carregarParaEntrada(1)">📷 Fotografar</button></div></div>
 <p class="sub">Cada despesa que entra é lida e recebe uma proposta de tipo e de destino. Só conta nos custos das obras, dos processos e da empresa depois de a validar.${lendo?' A ler '+lendo+' documento(s)…':''}</p>
 <div class="card"><div class="card-h"><h2>Prontas a validar (${seg.length})</h2>${seg.length?`<div class="acoes"><button class="btn" ${esc1.length&&!A.ocupado?'':'disabled'} onclick="validarSeguras()">${A.ocupado?'A validar…':'Validar '+(esc1.length===1?'a escolhida':'as '+esc1.length+' escolhidas')+' ('+fmtE(r2(esc1.reduce((t,x)=>t+num(x.v.total),0)))+')'}</button></div>`:''}</div>
 ${seg.length?`<p class="sub">Li tudo sem dúvidas. Confira as linhas, tire o visto às que não quer e valide de uma vez.</p><div class="rolar"><table class="t"><thead><tr><th></th><th>Data</th><th>Fornecedor</th><th>Empresa</th><th>Tipo</th><th>Destino</th><th>Pagamento</th><th class="n">Total</th><th></th></tr></thead><tbody>${seg.map((x,i)=>`<tr><td><input type="checkbox" ${A.fora[x.it.nome]?'':'checked'} onchange="marcarSegura(${i},this.checked)"></td>${doc(x)}<td>${pagTxt(x.v)}</td><td class="n">${fmtE(x.v.total)}</td>${abre(x)}</tr>`).join('')}</tbody></table></div>`:vazio('Nenhuma.')}</div>
 <div class="card"><h2>Com dúvidas (${dv.length})</h2>${dv.length?`<div class="rolar"><table class="t"><thead><tr><th>Data</th><th>Fornecedor</th><th>Empresa</th><th>Tipo</th><th>Destino</th><th>O que falta</th><th class="n">Total</th><th></th></tr></thead><tbody>${dv.map(x=>`<tr>${doc(x)}<td><span class="duvida" style="padding:0 4px">${esc(x.duvidas.join('; '))}</span></td><td class="n">${x.v.total!=null?fmtE(x.v.total):''}</td>${abre(x)}</tr>`).join('')}</tbody></table></div>`:vazio('Nenhuma.')}</div>
 ${arq.length?`<div class="card"><h2>Já arquivadas, por classificar (${arq.length})</h2><p class="sub">Falta o tipo ou o destino. A proposta está a amarelo: mude-a se for preciso e confirme. Se escolher uma obra ou um processo, a despesa entra nos custos dele.</p><div class="rolar"><table class="t"><thead><tr><th>Data</th><th>Fornecedor</th><th>Empresa</th><th class="n">Total</th><th>Tipo</th><th>Destino</th><th></th></tr></thead><tbody>${arq.slice(0,40).map(d=>{const p={...propostaArquivada(d),...(A.esc[d.id]||{})},ref=refDaFicha(d);const op=(v,l,s)=>`<option value="${esc(v)}" ${v===s?'selected':''}>${esc(l)}</option>`;const dest=p.dest==='ref'?ref:p.dest;
  return`<tr><td>${fmtData(d.data)}</td><td><a onclick="ir('documento',{docId:'${d.id}',voltar:'despesas'})"><b>${esc(d.entidade||d.id)}</b></a> <span class="sub">${esc(d.descricao||d.numero||'')}</span></td><td>${empTag(d.empresa)}</td><td class="n">${fmtE(num(d.total))}</td>
  <td><select class="${p.tipo&&!(d.despesa||{}).tipo?'duvida':''}" onchange="escolherArq('${d.id}','tipo',this.value)">${op('','— escolha —',p.tipo)}${DESP.TIPOS.map(t=>op(t.k,t.nome,p.tipo)).join('')}</select></td>
  <td>${p.parcial?`<span class="sub">${esc(destTxt(d.despesa))}; o resto por dizer</span>`:`<select class="${dest?'duvida':''}" title="${esc(p.duvida||'')}" onchange="escolherArq('${d.id}','dest',this.value)">${op('','— escolha —',dest)}${DESP.DESTINOS.map(x=>op(x[0],x[1],dest)).join('')}${refsArq(ref).map(r=>op(r[0],r[0]+(r[1]?' · '+r[1]:''),dest)).join('')}</select>`}</td>
  <td style="white-space:nowrap">${p.parcial?'':`<button class="btn sec" onclick="confirmarArq('${d.id}')">Confirmar</button> `}<a onclick="editarDocumento('${d.id}')">${p.parcial?'Abrir':'Dividir'}</a></td></tr>`;}).join('')}</tbody></table></div>${arq.length>40?`<p class="sub">Estão à vista as 40 mais recentes.</p>`:''}</div>`:''}`;}
const refsArq=extra=>{const L=[...(EXT.obras||[]).filter(o=>o.codigo).map(o=>[o.codigo,o.nome||'']),...listaProcessos().map(p=>[p,(((EXT.pk&&EXT.pk.processos)||[]).find(x=>x.numero===p)||{}).designacao||''])];if(extra&&!L.some(r=>r[0]===extra))L.unshift([extra,'']);return L;};
DESP.usarRefs(()=>refsArq());
function marcarSegura(i,on){const x=despesasNaEntrada().filter(y=>!y.duvidas.length)[i];if(!x)return;if(on)delete AGD().fora[x.it.nome];else AGD().fora[x.it.nome]=true;render();}
/* valida as escolhidas, uma a uma; se alguma deixar de estar segura ou falhar, fica na lista */
async function validarSeguras(){const A=AGD();if(A.ocupado)return;const L=despesasNaEntrada().filter(x=>!x.duvidas.length&&!A.fora[x.it.nome]);if(!L.length)return;A.ocupado=true;render();const feitas=[],falhas=[];
 for(const x0 of L){const x=despesaDaEntrada(x0.it);if(!x||duvidasDespesa(x).length){falhas.push(x0.it.nome+' (passou a ter dúvidas)');continue;}
  try{feitas.push(await arquivar(x.it,{...x.v,despesa:x.d,contabilidadeOficial:x.s.contabilidadeOficial},false));}catch(e){console.error(e);x.it.erroValidar=e.message;falhas.push(x.it.nome+': '+e.message);}}
 A.ocupado=false;state.entrada=state.entrada.filter(x=>!x.arquivado);persistir();render();
 const por={};for(const d of feitas)for(const a of DESP.partes(d.despesa))por[a.k]=r2((por[a.k]||0)+num(a.valor));
 aviso((feitas.length?'<b>'+feitas.length+' despesa(s) validada(s)</b>, total com IVA: '+Object.entries(por).map(([k,v])=>esc(DESP.nomeDest(k))+' '+fmtE(v)).join('; ')+'.':'')+(falhas.length?' <b>Não validei:</b> '+falhas.map(esc).join('; ')+'.':''),20000);}
function escolherArq(id,k,v){const E=AGD().esc;E[id]={...(E[id]||{}),[k]:v,...(k==='dest'?{duvida:''}:{})};if(k==='tipo'&&!('dest'in E[id]))render();}
function confirmarArq(id){const d=docPorId(id);if(!d)return;const p={...propostaArquivada(d),...(AGD().esc[id]||{})};const dest=p.dest==='ref'?refDaFicha(d):p.dest;if(!p.tipo){alert('Escolha o tipo de despesa.');return;}if(!dest){alert('Escolha o destino.');return;}
 const t=DESP.tipo(p.tipo),tot=r2(num(d.total)),fora=DESP.ehDest(dest);const x={viatura:null,...(d.despesa||{}),tipo:t.k,conta:t.conta,afetacao:fora?[]:[{ref:dest,pct:100,valor:tot}]};delete x.foraObra;if(fora)x.foraObra=[{k:dest,pct:100,valor:tot}];d.despesa=x;
 if(!fora){if(/^PK/i.test(dest)){if(!d.processo)d.processo=dest;}else if(!d.obra)d.obra=dest;}
 aprenderEntidade(d);delete AGD().esc[id];registar('Despesa classificada: '+d.id+' ('+t.nome+', '+DESP.nomeDest(dest)+')');persistir();render();}
const nDespesas=()=>{try{return despesasNaEntrada().length+arquivadasPorClassificar().length;}catch(e){return 0;}};


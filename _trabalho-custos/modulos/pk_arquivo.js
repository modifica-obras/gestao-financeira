/* v1.29: o processo (toda a despesa ou só uma parte) escolhido e validado no Arquivo Digital entra sozinho nas despesas dele, uma só vez;
   a mesma regra da MODIFICA (lancarDoArquivo, 16_arquivo.js). Só documentos da PROCESSO K: os de outra empresa veem-se no mapa
   "Custos por obra e processo" da Gestão Financeira. DB.config.arqAuto[id] guarda o que foi lançado: eliminada aqui, a despesa não volta, a não ser
   que se corrija a ficha no Arquivo: nesse caso refaz-se (fica o que aqui se escolheu em "Como entra nas contas"). Já cobrada numa nota de honorários, não muda. */
const TIPOS_DESP_ARQ=['Fatura','Fatura simplificada','Fatura-recibo','Nota de crédito','Nota de débito','Talão','Seguro'];
function catDoArquivo(a){const k=(a.despesa||{}).tipo||'';const re=k==='subcontratos'?/subcontrat/i:k==='taxas'?/taxa/i:k==='notariado'?/certid|registo/i:k==='portagens'?/portagen/i:k==='deslocacoes'?/desloca/i:k==='escritorio'?/c[óo]pia/i:null;
 const L=catsDesp();return(re&&L.find(c=>re.test(c)))||L.find(c=>/outras/i.test(c))||L[L.length-1];}
function lancarDoArquivo(){const reg=DB.config.arqAuto||(DB.config.arqAuto={});let n=0;const proc=r=>DB.processos.find(p=>String(p.numero||'').toUpperCase()===String(r||'').trim().toUpperCase());
 for(const a of ARQ.docs||[]){if(a.empresa!=='PROCESSO K'||!a.validado||!a.financeiro||a.sentido!=='pagar'||a.origem==='processo-k'||a.despesaId||!TIPOS_DESP_ARQ.includes(a.tipo)||!num(a.total))continue;
  const af=((a.despesa||{}).afetacao||[]).filter(x=>proc(x.ref)),chave=JSON.stringify([af.map(x=>[x.ref,x.pct]),a.base,a.iva,a.total,(a.despesa||{}).tipo]);if(reg[a.id]===chave||(!af.length&&!reg[a.id]))continue;
  const antes=DB.despesas.filter(d=>d.arquivoId===a.id);if(antes.some(d=>d.nhId))continue;
  /* já lançada à mão, com o mesmo número e entidade */
  const nd=normTxt(a.numero).replace(/[^a-z0-9]/g,''),nif=String(a.nif||'').replace(/\D/g,'');if(!antes.length&&nd&&DB.despesas.some(d=>normTxt(d.numeroDoc).replace(/[^a-z0-9]/g,'')===nd&&(nif&&d.nifEmit?String(d.nifEmit).replace(/\D/g,'')===nif:normTxt(nomeEnt(d.entidadeId))===normTxt(a.entidade))))continue;
  DB.despesas=DB.despesas.filter(d=>d.arquivoId!==a.id);reg[a.id]=chave;n+=Math.max(af.length,antes.length);
  const s=a.tipo==='Nota de crédito'?-1:1,total=num(a.total),iva=num(a.iva);let base=num(a.base);if(!(base>0))base=r2(total-iva);const cat=catDoArquivo(a);const e=af.length?(nif&&entidadePorNIF(nif))||garantirEntidade(a.entidade,tipoEntPorCat(cat),nif?{nif}:{}):null;
  for(const x of af){const p=proc(x.ref),pct=num(x.pct)||100,v=t=>r2(s*t*pct/100),velha=antes.find(d=>d.processoId===p.id)||{};
   DB.despesas.push({id:'aa'+a.id+'-'+p.id,criadoEm:velha.criadoEm||hoje(),origem:'arquivo automático',arquivoId:a.id,data:a.data||hoje(),processoId:p.id,categoria:velha.categoria||cat,entidadeId:e?e.id:'',
    descricao:(a.descricao||(DESP.tipo((a.despesa||{}).tipo)||{}).nome||a.tipo)+(pct<99.99?' (parte: '+DESP.fmtPct(pct)+')':''),base:v(base),iva:v(iva),valor:v(total),numeroDoc:a.numero||'',nifEmit:nif,
    cobrar:velha.cobrar||cobrarPadrao(cat),ivaNH:!!velha.ivaNH,notas:velha.notas||'',docs:velha.docs||[],despesa:a.despesa?{tipo:a.despesa.tipo||'',conta:a.despesa.conta||'',viatura:a.despesa.viatura||null,afetacao:[]}:null,...(a.dataVencimento?{dataVencimento:a.dataVencimento}:{}),
    ...(a.pagamento?{pagamento:{...a.pagamento,conta:(CONTAS_GF.find(c=>c.id===a.pagamento.contaId)||{}).nome||a.pagamento.contaId||''}}:{})});}}
 return n;}
/* a cópia arquivada e o original aparecem na despesa, e "eliminar documento" encontra-a */
function ligarAuto(){for(const d of DB.despesas)if(d.arquivoId&&!ARQ.porDespesa[d.id]){const x=(ARQ.docs||[]).find(y=>y.id===d.arquivoId);if(x)ARQ.porDespesa[d.id]=[x];}}

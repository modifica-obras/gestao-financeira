const DESP=(()=>{
 /* [chave, nome, conta SNC, nome da conta, classificação na Gestão Financeira, categoria de viatura] */
 const TIPOS=[
  ['combustivel','Combustível','6242','Combustíveis','Combustíveis','combustivel'],
  ['carregamento','Carregamento elétrico da viatura','6241','Eletricidade','Combustíveis','carregamento'],
  ['revisao','Viatura: revisão','6226','Conservação e reparação','Viaturas (manutenção e seguros)','revisao'],
  ['reparacao','Viatura: reparação','6226','Conservação e reparação','Viaturas (manutenção e seguros)','reparacao'],
  ['pecas','Viatura: peças','6226','Conservação e reparação','Viaturas (manutenção e seguros)','pecas'],
  ['maoobra','Viatura: mão de obra mecânica','6226','Conservação e reparação','Viaturas (manutenção e seguros)','maoobra'],
  ['pneus','Viatura: pneus','6226','Conservação e reparação','Viaturas (manutenção e seguros)','pneus'],
  ['inspecao','Viatura: inspeção obrigatória','6226','Conservação e reparação','Viaturas (manutenção e seguros)','inspecao'],
  ['segauto','Viatura: seguro','6263','Seguros','Viaturas (manutenção e seguros)','seguro'],
  ['iuc','Viatura: IUC','6812','Impostos indiretos','Impostos e Estado','iuc'],
  ['portagens','Portagens e estacionamento','6251','Deslocações e estadas','Deslocações e portagens','portagens'],
  ['regauto','Viatura: registo e documentos','6265','Contencioso e notariado','Taxas e registos (IRN, CRP, Câmara)','registo'],
  ['lavagem','Viatura: lavagem','6267','Limpeza, higiene e conforto','Viaturas (manutenção e seguros)','lavagem'],
  ['compraviat','Compra de viatura','434','Equipamento de transporte','Outras despesas','compra'],
  ['materiais','Materiais para obra','312','Matérias-primas, subsidiárias e de consumo','Materiais',''],
  ['materiaprima','Matéria-prima','312','Matérias-primas, subsidiárias e de consumo','Materiais',''],
  ['mercadorias','Mercadorias para revenda','311','Mercadorias','Materiais',''],
  ['subcontratos','Subempreitadas e subcontratos','621','Subcontratos','Mão de obra',''],
  ['subgeral','Subcontratação: mão de obra geral','621','Subcontratos','Mão de obra',''],
  ['subespecial','Subcontratação: mão de obra especializada','621','Subcontratos','Mão de obra',''],
  ['ferramentas','Ferramentas e utensílios','6231','Ferramentas e utensílios de desgaste rápido','Materiais',''],
  ['equipamento','Equipamento e máquinas (dura mais de um ano)','433','Equipamento básico','Outras despesas',''],
  ['equipadm','Informática e mobiliário (dura mais de um ano)','435','Equipamento administrativo','Material de escritório e informática',''],
  ['especializados','Serviços especializados (contabilidade, projetos, software)','6221','Trabalhos especializados','Outras despesas',''],
  ['honorarios','Honorários (recibos verdes)','6224','Honorários','Mão de obra',''],
  ['reparageral','Conservação e reparação (sem ser viaturas)','6226','Conservação e reparação','Outras despesas',''],
  ['publicidade','Publicidade','6222','Publicidade e propaganda','Outras despesas',''],
  ['escritorio','Material de escritório','6233','Material de escritório','Material de escritório e informática',''],
  ['eletricidade','Eletricidade','6241','Eletricidade','Eletricidade, água e gás',''],
  ['agua','Água','6243','Água','Eletricidade, água e gás',''],
  ['gas','Gás e outros fluidos','6248','Outros','Eletricidade, água e gás',''],
  ['deslocacoes','Deslocações, estadas e refeições em serviço','6251','Deslocações e estadas','Refeições',''],
  ['representacao','Despesas de representação','6266','Despesas de representação','Refeições',''],
  ['transporte','Transporte de mercadorias','6253','Transportes de mercadorias','Outras despesas',''],
  ['rendas','Rendas e alugueres','6261','Rendas e alugueres','Rendas',''],
  ['comunicacao','Telefone, internet e correio','6262','Comunicação','Comunicações',''],
  ['seguros','Seguros (sem ser de viaturas)','6263','Seguros','Seguros',''],
  ['notariado','Registos, certidões e notariado','6265','Contencioso e notariado','Taxas e registos (IRN, CRP, Câmara)',''],
  ['limpeza','Limpeza, higiene e conforto','6267','Limpeza, higiene e conforto','Outras despesas',''],
  ['taxas','Taxas (câmara e outras)','6813','Taxas','Taxas e registos (IRN, CRP, Câmara)',''],
  ['impostos','Impostos indiretos','6812','Impostos indiretos','Impostos e Estado',''],
  ['banco','Comissões e serviços bancários','6268','Outros serviços','Serviços bancários',''],
  ['outros','Outros serviços','6268','Outros serviços','Outras despesas','']
 ].map(([k,nome,conta,contaNome,cat,viat])=>({k,nome,conta,contaNome,cat,viat}));
 const CATS=[['combustivel','Combustível'],['carregamento','Carregamento elétrico'],['revisao','Revisão'],['reparacao','Reparação'],['pecas','Peças'],['maoobra','Mão de obra mecânica'],['pneus','Pneus'],['seguro','Seguro'],['iuc','IUC'],['inspecao','Inspeção obrigatória'],['portagens','Portagens e estacionamento'],['registo','Registo e documentos'],['lavagem','Lavagem'],['compra','Compra da viatura'],['outros','Outros']];
 const COMB=['combustivel','carregamento'];
 const ehSub=k=>['subcontratos','subgeral','subespecial'].includes(k);
 /* ---------- destino: a quem pertence a despesa (pedido a 30/12/2026) ----------
    afetacao continua a ter só obras e processos, como sempre; o que é da empresa vai em
    foraObra:[{k:'gerais'|'fixos'|'extra', pct, valor}]. O que faltar para 100% está por classificar. */
 const DESTINOS=[['gerais','Custos Gerais'],['fixos','Custos Fixos'],['extra','Custos Extraordinários']];
 const ehDest=k=>DESTINOS.some(d=>d[0]===k);const nomeDest=k=>(DESTINOS.find(d=>d[0]===k)||['',String(k||'')])[1];
 let refs=()=>[];/* [[código, nome]] das obras e processos, para dividir */
 const pctDe=a=>a.pct==null?100:+a.pct;
 const partes=d=>d?[...(d.afetacao||[]).map(a=>({k:a.ref,pct:pctDe(a),valor:a.valor})),...(d.foraObra||[]).map(a=>({k:a.k,pct:pctDe(a),valor:a.valor}))]:[];
 const porClassificar=d=>{const r=100-partes(d).reduce((t,p)=>t+p.pct,0);return r>0.05?Math.round(r*1e4)/1e4:0;};
 const destUnico=d=>{const p=partes(d);return p.length===1&&p[0].pct>99.94?p[0].k:'';};
 const FIXOS=['eletricidade','agua','gas','comunicacao','rendas','seguros','segauto','iuc'];
 const DE_OBRA=['materiais','materiaprima','mercadorias','subcontratos','subgeral','subespecial','taxas','notariado'];
 /* x:{tipo, ref, habito:{destino}, entidade, descricao, texto} → {dest:'ref'|'gerais'|'fixos'|'extra'|'', duvida:'porque não é certo'} */
 function proporDestino(x){const h=(x.habito||{}).destino||'',cur=n([x.entidade,x.descricao].join(' ')),t=n([x.entidade,x.descricao,x.texto].join(' '));
  if(x.ref)return{dest:'ref',duvida:''};
  if(/\b(coimas?|contraordenac\w*|indemnizac\w*)\b/.test(cur)||/\b(auto de contraordenacao|pagamento (da|de) coima)\b/.test(t))return{dest:'extra',duvida:'Parece extraordinária: confirme'};
  if(ehDest(h))return{dest:h,duvida:''};
  if(!x.tipo)return{dest:'',duvida:'Não reconheci o tipo de despesa'};
  if(DE_OBRA.includes(x.tipo)||h==='ref')return{dest:'',duvida:'Falta dizer de que obra ou processo é'};
  if(FIXOS.includes(x.tipo)||x.tipo==='especializados'&&/\b(contabilidade|avenca|microsoft|autodesk|graphisoft|licenca|software|assinatura|subscricao)\b/.test(t))return{dest:'fixos',duvida:''};
  return{dest:'gerais',duvida:''};}
 /* despesa{} completa a partir de uma proposta, sem passar pelo formulário */
 function compor(p,ref,total){p=p||{};const t=tipo(p.tipo),v=viatura(p.viaturaId,p.matricula);let af=p.afetacao||[],fo=p.foraObra||[];
  if(!af.length&&!fo.length){if(p.dest==='ref'&&ref)af=[{ref,pct:100,valor:r2(num(total))}];else if(ehDest(p.dest))fo=[{k:p.dest,pct:100,valor:r2(num(total))}];}
  const viat=v||p.matricula?{id:v?v.id:'',matricula:v?v.matricula:p.matricula,categoria:p.categoria||'outros',litros:p.litros??null,km:p.km??null}:null;
  if(!t&&!viat&&!af.length&&!fo.length)return null;return{tipo:t?t.k:'',conta:t?t.conta:'',viatura:viat,afetacao:af,...(fo.length?{foraObra:fo}:{})};}
 const tipo=k=>TIPOS.find(t=>t.k===k)||null;const nomeCat=k=>(CATS.find(c=>c[0]===k)||['',''])[1];
 const tipoDaCat=c=>(TIPOS.find(t=>t.viat===c)||{}).k||'';
 const nomeTipo=k=>{const t=tipo(k);return t?t.nome+' ('+t.conta+' '+t.contaNome+')':'';};
 const n=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
 /* ---------- matrículas ---------- */
 const mat=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
 const fmtMat=s=>{const m=mat(s);return m.length===6?m.slice(0,2)+'-'+m.slice(2,4)+'-'+m.slice(4):String(s||'').toUpperCase().trim();};
 const RX_MAT=/\b([A-Z]{2}[ -]?\d{2}[ -]?[A-Z]{2}|\d{2}[ -]\d{2}[ -][A-Z]{2}|\d{2}[ -][A-Z]{2}[ -]\d{2})\b/g;
 const confunde=s=>mat(s).replace(/O/g,'0').replace(/I/g,'1').replace(/S/g,'5').replace(/B/g,'8');
 /* lista mestra (Gestão Financeira) */
 let lista=()=>[];
 const ativas=()=>lista().filter(v=>v.ativa!==false);
 const nomeViat=v=>v?[v.nome||[v.marca,v.modelo].filter(Boolean).join(' '),v.matricula].filter(Boolean).join(' · '):'';
 const viatura=(id,m)=>{const L=lista();return(id&&L.find(v=>v.id===id))||(m&&L.find(v=>mat(v.matricula)&&mat(v.matricula)===mat(m)))||null;};
 function viaturaNoTexto(txt){const t=String(txt||''),L=ativas();if(!t)return null;const junto=confunde(t);
  const linhas=t.split('\n');for(const v of L){const m=mat(v.matricula);if(m.length!==6)continue;if(linhas.some(l=>mat(l).includes(m)))return{v,certo:true};if(junto.includes(confunde(m)))return{v,certo:false};}
  /* fotografia com um carácter a mais, a menos ou trocado: só se der uma única viatura */
  const perto=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;const x=a.slice(i),y=b.slice(i);return x.slice(1)===y.slice(1)||x.slice(1)===y||x===y.slice(1);};
  const lidas=[...t.toUpperCase().matchAll(/\b[A-Z0-9]{2,3}[ -][A-Z0-9]{2,3}[ -][A-Z0-9]{2,3}\b/g)].map(x=>confunde(x[0]));const pt=L.filter(v=>mat(v.matricula).length===6&&lidas.some(x=>perto(x,confunde(v.matricula))));if(pt.length===1)return{v:pt[0],certo:false};
  const nt=' '+n(t).replace(/[^a-z0-9]+/g,' ')+' ';const c=L.filter(v=>{const w=n(v.modelo||v.nome).replace(/[^a-z0-9]+/g,' ').split(' ').filter(x=>x.length>=4&&!['diesel','sport'].includes(x))[0];return w&&nt.includes(' '+w+' ');});
  if(c.length===1)return{v:c[0],certo:false};const nova=[...t.toUpperCase().matchAll(RX_MAT)][0];return nova&&/matr[ií]cula|viatura|ve[ií]culo/i.test(t)?{v:null,matricula:fmtMat(nova[1]),certo:false}:null;}
 /* ---------- leitura: que despesa é esta? ---------- */
 const POSTO=/\b(galp|repsol|b ?p portugal|cepsa|moeve|prio|petrogal|petro\w*|combustive\w*|shell|q8|alves bandeira|oz energia|areas de servico|gasolineira|posto de abastec\w*)\b/;
 const PRODUTO=/\b(gasoleo|gasolina|diesel|evologic|adblue|ad blue|gpl auto|sem chumbo|efitec|sp ?9[58]|s\/chumbo)\b/;
 const REGRAS=[
  ['portagens',/\b(via verde|portage\w*|brisa|ascendi|estacionamento|parque de estac\w*|parquimetro|telpark|empark)\b/],
  ['iuc',/\b(iuc|imposto unico de circulacao)\b/],
  ['inspecao',/\b(inspecao (periodica|tecnica|obrigatoria|de veiculo|automovel|tipo b)|inspecoes (de )?(automove\w*|tecnicas|de veiculos)|centro de inspec\w*|ipo\b|inspec\w* .{0,40}(renault|opel|citroen|ford|peugeot|toyota))/],
  ['pneus',/\b(pneus?|jante\w*|alinhamento de direcao|equilibragem)\b/],
  ['revisao',/\b(revisao|mudanca de oleo|filtro de oleo|oleo (do )?motor|kit distribuicao)\b/],
  ['lavagem',/\b(lavagem|lava ?auto|elefante azul)\b/],
  ['carregamento',/\b(carregamento (eletric\w*|de veiculo\w*)|mobi\.?e|posto de carregamento|cemes?|opc)\b/],
  ['regauto',/\b(registo automovel|automovel online|certificado de matricula|documento unico automovel)\b/],
  ['pecas',/\b(pecas auto|auto ?pecas|bateria\w*|pastilhas|calcos de travao|discos de travao|escovas limpa|embraiagem|amortecedor\w*)\b/],
  ['maoobra',/\b(mao de obra mecanica|mao obra mecanica)\b/],
  ['reparacao',/\b(oficina|mecanic[ao]|reparacao (de )?(viatura|automovel|auto)|bate ?chapa\w*|garagem|norauto|midas|feu vert|auto \w+)\b/]];
 const GERAIS=[
  ['comunicacao',/\b(vodafone|meo|nos comunicacoes|altice|nowo|digi|ctt|correios)\b/],['agua',/\b(aguas (de|do|e)|smas|indaqua|servicos municipalizados)\b/],
  ['eletricidade',/\b(edp|endesa|iberdrola|goldenergy|e-redes|eletricidade)\b/],['gas',/\b(gas natural|botija|rubis|floene)\b/],
  ['seguros',/\b(fidelidade|tranquilidade|generali|allianz|zurich|ageas|liberty|apolice|premio de seguro)\b/],
  ['escritorio',/\b(staples|papelaria|toner|tinteiro\w*|resma\w*)\b/],['deslocacoes',/\b(restaurante|refeicao|refeicoes|almoco|jantar|hotel|pastelaria|snack|churrasqueira|cafe)\b/],
  ['rendas',/\b(renda|aluguer|arrendamento)\b/],['notariado',/\b(certidao|registo predial|registos e (do )?notariado|notari\w*)\b/],['taxas',/\b(camara municipal|municipio de|taxa de)\b/],
  ['especializados',/\b(contabilidade|microsoft|autodesk|graphisoft|licenca|software|topograf\w*)\b/],
  ['materiaprima',/\bmaterias? primas?\b/],
  ['subespecial',/\b(mao de obra|subempreitad\w*|subcontrat\w*|empreitad\w*)\b.{0,80}\b(eletric\w*|canaliz\w*|pladur|pintur\w*|caixilh\w*|serralh\w*|avac|carpint\w*|estuque\w*|impermeabil\w*|ladrilh\w*|climatiz\w*)/],
  ['subgeral',/\b(mao de obra|subempreitad\w*|subcontrat\w*|empreitad\w*|pedreiros?|serventes?|trolhas?)\b/],
  ['materiais',/\b(materiais|construcao|construcoes|drogaria|ferrage\w*|tintas?|cimento\w*|tijolo\w*|ceramic\w*|sanitario\w*|leroy|bricomarche|maxmat|vidraria|vidros|madeiras?|serralharia|aluminio\w*|canalizac\w*|parafus\w*|argamassa\w*)\b/]];
 function litrosDe(txt,total){const N='(\\d{1,3}[.,]\\d{1,3})';const val=s=>parseFloat(String(s).replace(',','.'));let m;
  for(const re of[new RegExp(N+'\\s*(?:l|lt|lts|ltr|litros?)\\b','i'),new RegExp('(?:litros?|volume|quant(?:idade)?|qtd\\.?)\\s*[:.]?\\s*'+N,'i')])if((m=re.exec(txt||''))){const v=val(m[1]);if(v>0.5&&v<400&&(!total||(total/v>0.4&&total/v<4)))return v;}
  /* linha do produto: quantidade x preço por litro = total */
  if(total)for(const l of String(txt||'').split('\n')){const v=[...l.matchAll(/\d{1,3}[.,]\d{1,3}/g)].map(x=>val(x[0]));for(const a of v)for(const b of v)if(b>0.6&&b<3&&a>1&&a!==b&&Math.abs(a*b-total)<0.06)return a;}
  return null;}
 function kmDe(txt){const m=/(?:km|kms|quil[oó]metros|conta[- ]?km)\s*[:.]?\s*(\d{1,3}[ .]?\d{3})\b/i.exec(txt||'')||/\b(\d{1,3}[ .]?\d{3})\s*kms?\b/i.exec(txt||'');if(!m)return null;const v=+m[1].replace(/\D/g,'');return v>=1000&&v<1500000?v:null;}
 /* x:{texto, entidade, descricao, tipoDoc, total, habito:{tipo,viaturaId}, viaturaRegra} → proposta (tudo por confirmar) */
 function propor(x){const T=[x.entidade,x.descricao,x.texto].filter(Boolean).join('\n'),t=n(T);const ent=n([x.entidade,x.descricao].join(' '));const h=x.habito||{};
  const vt=viaturaNoTexto([x.descricao,x.texto].filter(Boolean).join('\n'));let k='';
  if(PRODUTO.test(t)||(POSTO.test(ent)&&!/\b(loja|lavagem|botija)\b/.test(t)))k='combustivel';
  if(!k)for(const[c,re]of REGRAS)if(re.test(t)&&(c!=='reparacao'&&c!=='pecas'||vt||re.test(ent))){k=c;break;}
  if((!k||k==='iuc')&&/\b(apolice|premio|seguro)\b/.test(t)&&vt)k='segauto';
  if(!k&&h.tipo)k=h.tipo;
  if(!k)for(const[c,re]of GERAIS)if(re.test(ent)){k=c;break;}
  if(!k)for(const[c,re]of GERAIS)if(re.test(t)&&!(ehSub(c)&&/\b(viatura|veiculo|matricula|oficina)\b/.test(t))){k=c;break;}
  const tp=tipo(k);const doV=!!(tp&&tp.viat);let v=null,certo=false;
  if(doV||vt&&vt.certo){if(vt){v=vt.v||(vt.matricula?{id:'',matricula:vt.matricula}:null);certo=vt.certo;}if(!v&&h.viaturaId)v=viatura(h.viaturaId);if(!v&&x.viaturaRegra)v=viatura('',x.viaturaRegra);}
  const comb=COMB.includes((tp||{}).viat);
  return{tipo:k,conta:tp?tp.conta:'',viaturaId:v?v.id||'':'',matricula:v?v.matricula:'',categoria:doV?tp.viat:v?'outros':'',litros:comb?litrosDe(x.texto,x.total):null,km:doV||v?kmDe(x.texto):null,certo,doTexto:!!k&&k!==h.tipo,...proporDestino({...x,tipo:k})};}
 /* ---------- bloco do formulário (nomes d_*) ---------- */
 const op=(v,l,s)=>`<option value="${esc(v)}" ${String(v)===String(s??'')?'selected':''}>${esc(l)}</option>`;
 /* de despesa{} (partilhado) para os campos */
 const plano=d=>{d=d||{};const v=d.viatura||{};return{tipo:d.tipo||'',viaturaId:v.id||'',matricula:v.matricula||'',categoria:v.categoria||'',litros:v.litros??null,km:v.km??null,afetacao:d.afetacao||[],foraObra:d.foraObra||[]};};
 function html(p,o){p=p||{};o=o||{};const V=viatura(p.viaturaId,p.matricula);const outra=!V&&!!p.matricula;const L=ativas();if(V&&!L.includes(V))L.push(V);const P=partes(p);let dest='',nota='';
  if(P.length){const u=destUnico(p);dest=u?(ehDest(u)?u:'ref'):'div';}else if(o.obra){const x=p.dest!==undefined?p:p.tipo?proporDestino({tipo:p.tipo}):{dest:'',duvida:''};dest=x.dest;nota=x.duvida||'';}
  const c=(k,l,i,larg)=>`<label class="campo ${larg?'larg':''}" data-d="${k}"><span>${esc(l)}</span>${i}</label>`;
  return`<div class="desp-bl larg" style="grid-column:1/-1"><div class="campos">
   ${c('d_tipo','Tipo de despesa (conta do SNC)',`<select name="d_tipo">${op('','— escolha —',p.tipo)}${TIPOS.map(t=>op(t.k,t.nome+'  —  '+t.conta+' '+t.contaNome,p.tipo)).join('')}</select>`,1)}
   ${c('d_viat','É despesa de uma viatura?',`<select name="d_viat">${op('','Não é de viatura','')}${L.map(v=>op(v.id,nomeViat(v),V?V.id:'')).join('')}${op('?','Outra matrícula…',outra?'?':'')}</select>`)}
   ${c('d_mat','Matrícula',`<input name="d_mat" value="${esc(outra?p.matricula:'')}" placeholder="AA-00-AA" autocapitalize="characters">`)}
   ${c('d_vcat','O que foi feito na viatura?',`<select name="d_vcat">${CATS.map(x=>op(x[0],x[1],p.categoria||'outros')).join('')}</select>`)}
   ${c('d_litros','Litros (ou kWh)',`<input name="d_litros" inputmode="decimal" value="${p.litros!=null?esc(String(p.litros).replace('.',',')):''}" placeholder="0,00">`)}
   ${c('d_km','Quilómetros da viatura',`<input name="d_km" inputmode="numeric" value="${p.km!=null?esc(p.km):''}" placeholder="opcional">`)}
   ${o.obra?c('d_dest','Para onde vai esta despesa?',`<select name="d_dest" ${P.length?'data-manual="1"':dest?'class="duvida"':''}>${op('','— escolha —',dest)}${op('ref','Obra ou processo indicado na ficha',dest)}${DESTINOS.map(x=>op(x[0],x[1],dest)).join('')}${op('div','Dividir por vários',dest)}</select><small data-d="nota">${esc(nota)}</small>`,1)
    +`<div class="campo larg" data-d="d_div"><div data-d="linhas">${(dest==='div'?P:[]).map(x=>linhaDiv(x.k,x.pct)).join('')}</div>
     <div><a data-d="mais" style="cursor:pointer">+ outro destino</a></div><div data-d="resto" style="margin-top:6px"><span data-d="falta"></span> <select name="d_resto" style="width:auto">${op('','fica por classificar','')}${DESTINOS.map(x=>op(x[0],'vai para '+x[1],P.length?'':'gerais')).join('')}</select></div></div>`:''}
  </div></div>`;}
 const linhaDiv=(k,pct)=>{const R=refs();return`<div class="d-linha" style="display:flex;gap:6px;align-items:center;margin-bottom:6px;flex-wrap:wrap"><select class="d-l-k" style="flex:1 1 200px;width:auto">${op('','— destino —',k)}${DESTINOS.map(x=>op(x[0],x[1],k)).join('')}${k&&!ehDest(k)&&!R.some(r=>r[0]===k)?op(k,k,k):''}${R.map(r=>op(r[0],r[0]+(r[1]?' · '+r[1]:''),k)).join('')}</select><input class="d-l-v" inputmode="decimal" style="flex:0 1 90px;width:90px" value="${pct!=null?esc(String(pct).replace('.',',')):''}" placeholder="0"><select class="d-l-m" style="flex:0 0 auto;width:auto"><option value="p">%</option><option value="v">€ com IVA</option></select><a class="a-x" data-d="tirar" title="tirar">✕</a></div>`;};
 /* linhas da divisão → [{k,pct,valor}]; o mesmo destino em duas linhas soma-se */
 function lerDiv(f,total){const M=new Map();let soma=0,somaV=0;for(const l of f.querySelectorAll('.d-linha')){const k=l.querySelector('.d-l-k').value,x=num(l.querySelector('.d-l-v').value);if(!k||!(x>0))continue;const emV=l.querySelector('.d-l-m').value==='v';const pct=emV?(total>0?x/total*100:0):x,valor=emV?x:total*x/100;soma+=pct;somaV+=valor;const a=M.get(k)||{k,pct:0,valor:0};a.pct+=pct;a.valor+=valor;M.set(k,a);}
  return{L:[...M.values()].map(a=>({k:a.k,pct:Math.round(a.pct*1e4)/1e4,valor:r2(a.valor)})),resto:Math.max(0,Math.round((100-soma)*1e4)/1e4),restoV:r2(total-somaV),excede:soma>100.005};}
 /* f: formulário; o.ref(): obra ou processo; o.total(): total com IVA */
 function ler(f,o){o=o||{};const e=k=>f.elements[k];if(!e('d_tipo'))return null;const nv=s=>{s=String(s||'').trim();return s?num(s):null;};const t=tipo(e('d_tipo').value);let viat=null;const sel=e('d_viat').value;
  if(sel){const v=sel==='?'?null:viatura(sel);const m=v?v.matricula:fmtMat(e('d_mat').value);if(v||m){const c=e('d_vcat').value||'outros';viat={id:v?v.id:'',matricula:m||'',categoria:c,litros:COMB.includes(c)?nv(e('d_litros').value):null,km:nv(String(e('d_km').value).replace(/[ .]/g,''))};}}
  const ref=o.ref?String(o.ref()||'').trim():'';const total=o.total?num(o.total()):0;let af=[],fo=[];const q=e('d_dest')?e('d_dest').value||(ref?'ref':''):ref?'ref':'';
  if(q==='ref'&&ref)af=[{ref,pct:100,valor:r2(total)}];else if(ehDest(q))fo=[{k:q,pct:100,valor:r2(total)}];
  else if(q==='div'){const D=lerDiv(f,total),R=D.L.slice();const rk=e('d_resto').value;if(rk&&D.resto>0.005){const x=R.find(y=>y.k===rk);if(x){x.pct=Math.round((x.pct+D.resto)*1e4)/1e4;x.valor=r2(x.valor+D.restoV);}else R.push({k:rk,pct:D.resto,valor:D.restoV});}
   for(const x of R)if(ehDest(x.k))fo.push(x);else af.push({ref:x.k,pct:x.pct,valor:x.valor});}
  if(!t&&!viat&&!af.length&&!fo.length)return null;return{tipo:t?t.k:'',conta:t?t.conta:'',viatura:viat,afetacao:af,...(fo.length?{foraObra:fo}:{})};}
 function ligar(f,o){o=o||{};const e=k=>f.elements[k];if(!e('d_tipo'))return;const vis=(k,on)=>{const c=f.querySelector(`[data-d=${k}]`);if(c)c.style.display=on?'':'none';};
  const m=()=>{const s=e('d_viat').value,c=e('d_vcat').value;vis('d_mat',s==='?');vis('d_vcat',!!s);vis('d_litros',!!s&&COMB.includes(c));vis('d_km',!!s);
   const D=e('d_dest');if(!D)return;const ref=String(o.ref&&o.ref()||'').trim();
   if(!D.dataset.manual){if(ref&&D.value!=='div')D.value='ref';else if(!ref&&D.value==='ref')D.value='';}else if(!ref&&D.value==='ref')D.value='';
   vis('d_div',D.value==='div');const nt=f.querySelector('[data-d=nota]');if(ref&&ehDest(D.value))nt.textContent=ref+' fica só como referência: este custo não conta nela.';else if(D.value&&(D.dataset.manual||D.value==='ref'))nt.textContent='';
   let erro='';if(D.value==='div'){const tt=o.total?num(o.total()):0,x=lerDiv(f,tt);const re=f.querySelector('[data-d=resto]');re.style.display=x.excede||x.resto<0.005?'none':'';f.querySelector('[data-d=falta]').textContent='O resto ('+fmtPct(x.resto)+(tt?', '+x.restoV.toFixed(2).replace('.',',')+' €':'')+')';
    if(x.excede)erro='As partes somam mais do que a despesa.';else if(!x.L.length)erro='Escolha pelo menos um destino e a parte dele.';}
   const v1=f.querySelector('.d-l-v');if(v1)v1.setCustomValidity(erro);};
  {const D=e('d_dest'),cx=f.querySelector('[data-d=linhas]');if(D){D.addEventListener('change',()=>{D.dataset.manual='1';D.classList.remove('duvida');if(D.value==='div'&&!cx.children.length){const r=String(o.ref&&o.ref()||'').trim();cx.innerHTML=linhaDiv(r,r?50:null)+(r?'':linhaDiv('',null));}m();});
   f.querySelector('[data-d=mais]').addEventListener('click',()=>{cx.insertAdjacentHTML('beforeend',linhaDiv('',null));m();});
   cx.addEventListener('click',x=>{if(x.target.dataset.d==='tirar'){x.target.parentNode.remove();if(!cx.children.length)cx.innerHTML=linhaDiv('',null);m();}});
   e('d_tipo').addEventListener('change',()=>{if(D.dataset.manual||D.value==='div')return;const p=proporDestino({tipo:e('d_tipo').value,ref:o.ref&&o.ref()});D.value=p.dest;f.querySelector('[data-d=nota]').textContent=p.duvida;D.classList.toggle('duvida',!!p.dest&&p.dest!=='ref');});}}
  e('d_tipo').addEventListener('change',()=>{const t=tipo(e('d_tipo').value);if(t&&t.viat)e('d_vcat').value=t.viat;m();});
  e('d_vcat').addEventListener('change',()=>{const t=tipo(e('d_tipo').value);const k=tipoDaCat(e('d_vcat').value);if(k&&(!t||t.viat))e('d_tipo').value=k;m();});
  f.addEventListener('change',m);f.addEventListener('input',m);m();}
 /* preencher o bloco já desenhado (leitura feita depois de abrir o formulário); só o que está vazio */
 function preencher(f,p){const e=k=>f.elements[k];if(!e('d_tipo')||!p)return;const amar=x=>{x.classList.add('duvida');x.addEventListener('change',()=>x.classList.remove('duvida'),{once:true});};
  if(p.tipo&&!e('d_tipo').value){e('d_tipo').value=p.tipo;amar(e('d_tipo'));}
  if((p.viaturaId||p.matricula)&&!e('d_viat').value){const v=viatura(p.viaturaId,p.matricula);if(v&&[...e('d_viat').options].some(o=>o.value===v.id))e('d_viat').value=v.id;else{e('d_viat').value='?';e('d_mat').value=p.matricula;}amar(e('d_viat'));}
  if(p.categoria)e('d_vcat').value=p.categoria;if(p.litros!=null&&!e('d_litros').value)e('d_litros').value=String(p.litros).replace('.',',');if(p.km!=null&&!e('d_km').value)e('d_km').value=p.km;
  const D=e('d_dest');if(D&&!D.dataset.manual&&!D.value&&p.dest!==undefined){D.value=p.dest;f.querySelector('[data-d=nota]').textContent=p.duvida||'';if(p.dest)D.classList.add('duvida');}
  e('d_tipo').dispatchEvent(new Event('input',{bubbles:true}));}
 /* texto curto para listas: "Combustível · Renault Kangoo · AA-00-AA · 45,1 L · 50% OM_001" */
 function resumo(d){if(!d)return'';const t=tipo(d.tipo),v=d.viatura;const V=v&&(viatura(v.id,v.matricula)||v);return[t?t.nome:'',v?nomeViat(V):'',v&&v.litros?String(v.litros).replace('.',',')+(v.categoria==='carregamento'?' kWh':' L'):'',...partes(d).map(a=>(a.pct<99.99?fmtPct(a.pct)+' ':'')+nomeDest(a.k))].filter(Boolean).join(' · ');}
 const fmtPct=p=>String(Math.round(p*100)/100).replace('.',',')+'%';
 return{TIPOS,CATS,COMB,tipo,nomeCat,nomeTipo,tipoDaCat,mat,fmtMat,viatura,nomeViat,ativas,propor,plano,html,ler,ligar,preencher,resumo,fmtPct,usar:f=>{lista=f;},DESTINOS,ehDest,nomeDest,ehSub,partes,porClassificar,destUnico,proporDestino,compor,usarRefs:f=>{refs=f;}};})();

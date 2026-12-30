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
  ['mercadorias','Mercadorias para revenda','311','Mercadorias','Materiais',''],
  ['subcontratos','Subempreitadas e subcontratos','621','Subcontratos','Mão de obra',''],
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
  if(!k)for(const[c,re]of GERAIS)if(re.test(t)){k=c;break;}
  const tp=tipo(k);const doV=!!(tp&&tp.viat);let v=null,certo=false;
  if(doV||vt&&vt.certo){if(vt){v=vt.v||(vt.matricula?{id:'',matricula:vt.matricula}:null);certo=vt.certo;}if(!v&&h.viaturaId)v=viatura(h.viaturaId);if(!v&&x.viaturaRegra)v=viatura('',x.viaturaRegra);}
  const comb=COMB.includes((tp||{}).viat);
  return{tipo:k,conta:tp?tp.conta:'',viaturaId:v?v.id||'':'',matricula:v?v.matricula:'',categoria:doV?tp.viat:v?'outros':'',litros:comb?litrosDe(x.texto,x.total):null,km:doV||v?kmDe(x.texto):null,certo,doTexto:!!k&&k!==h.tipo};}
 /* ---------- bloco do formulário (nomes d_*) ---------- */
 const op=(v,l,s)=>`<option value="${esc(v)}" ${String(v)===String(s??'')?'selected':''}>${esc(l)}</option>`;
 /* de despesa{} (partilhado) para os campos */
 const plano=d=>{d=d||{};const v=d.viatura||{};return{tipo:d.tipo||'',viaturaId:v.id||'',matricula:v.matricula||'',categoria:v.categoria||'',litros:v.litros??null,km:v.km??null,afetacao:d.afetacao||[]};};
 function html(p,o){p=p||{};o=o||{};const V=viatura(p.viaturaId,p.matricula);const outra=!V&&!!p.matricula;const L=ativas();if(V&&!L.includes(V))L.push(V);const a=(p.afetacao||[])[0]||null;const parte=a&&a.pct!=null&&a.pct<99.99;
  const c=(k,l,i,larg)=>`<label class="campo ${larg?'larg':''}" data-d="${k}"><span>${esc(l)}</span>${i}</label>`;
  return`<div class="desp-bl larg" style="grid-column:1/-1"><div class="campos">
   ${c('d_tipo','Tipo de despesa (conta do SNC)',`<select name="d_tipo">${op('','— escolha —',p.tipo)}${TIPOS.map(t=>op(t.k,t.nome+'  —  '+t.conta+' '+t.contaNome,p.tipo)).join('')}</select>`,1)}
   ${c('d_viat','É despesa de uma viatura?',`<select name="d_viat">${op('','Não é de viatura','')}${L.map(v=>op(v.id,nomeViat(v),V?V.id:'')).join('')}${op('?','Outra matrícula…',outra?'?':'')}</select>`)}
   ${c('d_mat','Matrícula',`<input name="d_mat" value="${esc(outra?p.matricula:'')}" placeholder="AA-00-AA" autocapitalize="characters">`)}
   ${c('d_vcat','O que foi feito na viatura?',`<select name="d_vcat">${CATS.map(x=>op(x[0],x[1],p.categoria||'outros')).join('')}</select>`)}
   ${c('d_litros','Litros (ou kWh)',`<input name="d_litros" inputmode="decimal" value="${p.litros!=null?esc(String(p.litros).replace('.',',')):''}" placeholder="0,00">`)}
   ${c('d_km','Quilómetros da viatura',`<input name="d_km" inputmode="numeric" value="${p.km!=null?esc(p.km):''}" placeholder="opcional">`)}
   ${o.obra?c('d_af','Quanto desta despesa é da obra / processo?',`<select name="d_af">${op('t','Toda a despesa',parte?'p':'t')}${op('p','Só uma parte (%)',parte?'p':'t')}${op('v','Só uma parte (valor com IVA)',parte?'p':'t')}</select>`)+c('d_afv','Parte da obra / processo',`<input name="d_afv" inputmode="decimal" value="${parte?esc(String(a.pct).replace('.',',')):''}" placeholder="ex.: 50">`):''}
  </div></div>`;}
 /* f: formulário; o.ref(): obra ou processo; o.total(): total com IVA */
 function ler(f,o){o=o||{};const e=k=>f.elements[k];if(!e('d_tipo'))return null;const nv=s=>{s=String(s||'').trim();return s?num(s):null;};const t=tipo(e('d_tipo').value);let viat=null;const sel=e('d_viat').value;
  if(sel){const v=sel==='?'?null:viatura(sel);const m=v?v.matricula:fmtMat(e('d_mat').value);if(v||m){const c=e('d_vcat').value||'outros';viat={id:v?v.id:'',matricula:m||'',categoria:c,litros:COMB.includes(c)?nv(e('d_litros').value):null,km:nv(String(e('d_km').value).replace(/[ .]/g,''))};}}
  const ref=o.ref?String(o.ref()||'').trim():'';const total=o.total?num(o.total()):0;let af=[];
  if(ref){const q=e('d_af')?e('d_af').value:'t',x=e('d_afv')?num(e('d_afv').value):0;let pct=100,valor=total;if(q==='p'&&x>0){pct=Math.min(100,x);valor=r2(total*pct/100);}else if(q==='v'&&x>0&&total){valor=Math.min(total,x);pct=Math.round(valor/total*1e6)/1e4;}af=[{ref,pct,valor:r2(valor)}];}
  if(!t&&!viat&&!af.length)return null;return{tipo:t?t.k:'',conta:t?t.conta:'',viatura:viat,afetacao:af};}
 function ligar(f,o){o=o||{};const e=k=>f.elements[k];if(!e('d_tipo'))return;const vis=(k,on)=>{const c=f.querySelector(`[data-d=${k}]`);if(c)c.style.display=on?'':'none';};
  const m=()=>{const s=e('d_viat').value,c=e('d_vcat').value;vis('d_mat',s==='?');vis('d_vcat',!!s);vis('d_litros',!!s&&COMB.includes(c));vis('d_km',!!s);
   if(e('d_af')){const r=!!(o.ref&&String(o.ref()||'').trim());vis('d_af',r);vis('d_afv',r&&e('d_af').value!=='t');}};
  e('d_tipo').addEventListener('change',()=>{const t=tipo(e('d_tipo').value);if(t&&t.viat)e('d_vcat').value=t.viat;m();});
  e('d_vcat').addEventListener('change',()=>{const t=tipo(e('d_tipo').value);const k=tipoDaCat(e('d_vcat').value);if(k&&(!t||t.viat))e('d_tipo').value=k;m();});
  f.addEventListener('change',m);f.addEventListener('input',m);m();}
 /* preencher o bloco já desenhado (leitura feita depois de abrir o formulário); só o que está vazio */
 function preencher(f,p){const e=k=>f.elements[k];if(!e('d_tipo')||!p)return;const amar=x=>{x.classList.add('duvida');x.addEventListener('change',()=>x.classList.remove('duvida'),{once:true});};
  if(p.tipo&&!e('d_tipo').value){e('d_tipo').value=p.tipo;amar(e('d_tipo'));}
  if((p.viaturaId||p.matricula)&&!e('d_viat').value){const v=viatura(p.viaturaId,p.matricula);if(v&&[...e('d_viat').options].some(o=>o.value===v.id))e('d_viat').value=v.id;else{e('d_viat').value='?';e('d_mat').value=p.matricula;}amar(e('d_viat'));}
  if(p.categoria)e('d_vcat').value=p.categoria;if(p.litros!=null&&!e('d_litros').value)e('d_litros').value=String(p.litros).replace('.',',');if(p.km!=null&&!e('d_km').value)e('d_km').value=p.km;
  e('d_tipo').dispatchEvent(new Event('input',{bubbles:true}));}
 /* texto curto para listas: "Combustível · Renault Kangoo · AA-00-AA · 45,1 L · 50% OM_001" */
 function resumo(d){if(!d)return'';const t=tipo(d.tipo),v=d.viatura;const V=v&&(viatura(v.id,v.matricula)||v);return[t?t.nome:'',v?nomeViat(V):'',v&&v.litros?String(v.litros).replace('.',',')+(v.categoria==='carregamento'?' kWh':' L'):'',...(d.afetacao||[]).map(a=>(a.pct<99.99?fmtPct(a.pct)+' ':'')+a.ref)].filter(Boolean).join(' · ');}
 const fmtPct=p=>String(Math.round(p*100)/100).replace('.',',')+'%';
 return{TIPOS,CATS,COMB,tipo,nomeCat,nomeTipo,tipoDaCat,mat,fmtMat,viatura,nomeViat,ativas,propor,plano,html,ler,ligar,preencher,resumo,fmtPct,usar:f=>{lista=f;}};})();

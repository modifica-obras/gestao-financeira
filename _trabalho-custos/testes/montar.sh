set -e
T=/root/trab/T; rm -rf $T
for v in velho novo; do [ $v = velho ] && S=/tmp/apps || S=/root/trab/novo
 for x in "ad:AD:arquivo-digital:Arquivo Digital" "gf:GF:gestao-financeira:Gestao Financeira" "mod:MO:gestao-obras:Gestao de Obras" "pk:PK:processos-pk:Gestao de Processos PK"; do IFS=: read d t r n <<< "$x"
  mkdir -p $T/$v/$d/src $T/$v/$d/vendor; cp -r /root/trab/ap/$t/testes $T/$v/$d/testes; mkdir -p $T/$v/$d/testes/saida; ln -s $S/$r $T/$v/$d/web; cp $S/$r/index.html "$T/$v/$d/$n.html"; [ -d $S/$r/ocr ] && ln -s $S/$r/ocr $T/$v/$d/vendor/ocr; echo '<!doctype html><title>x</title>' > $T/$v/$d/src/base.html; done
 cp $S/gestao-financeira/ricardo/index.html "$T/$v/gf/Ricardo (Pessoal).html"; done
for v in velho novo; do (cd $T/$v/ad/testes && python3 gerar_docs.py >/dev/null; cd $T/$v/pk/testes && python3 criar_docs_leitura.py > /dev/null) || echo falhou docs; done
python3 - <<'P'
p='/root/trab/T/novo/ad/testes/teste_despesa_quatro.py';s=open(p).read()
def um(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
um("page.select_option('#mform [name=d_af]', 'p'); page.fill('#mform [name=d_afv]', '50')","page.select_option('#mform [name=d_dest]', 'div'); page.fill('#mform .d-l-v', '50'); page.select_option('#mform [name=d_resto]', 'gerais')")
um("'afetacao': [{'ref': 'OM_001', 'pct': 50, 'valor': 30}]} and d['nifAdq","'afetacao': [{'ref': 'OM_001', 'pct': 50, 'valor': 30}], 'foraObra': [{'k': 'gerais', 'pct': 50, 'valor': 30}]} and d['nifAdq")
um("page.select_option('#mform [name=d_af]', 't')","page.select_option('#mform [name=d_dest]', 'ref')")
um("page.select_option('#mform [name=d_af]', 'v'); page.fill('#mform [name=d_afv]', '15')","page.select_option('#mform [name=d_dest]', 'div'); page.select_option('#mform .d-l-m', 'v'); page.fill('#mform .d-l-v', '15')")
open(p,'w').write(s)
p='/root/trab/T/novo/gf/testes/teste_viaturas.py';s=open(p).read()
um("pg.select_option('[name=d_af]', 'v'); pg.fill('[name=d_afv]', '15')","pg.select_option('[name=d_dest]', 'div'); pg.select_option('.d-l-m', 'v'); pg.fill('.d-l-v', '15')")
open(p,'w').write(s)
p='/root/trab/T/novo/ad/testes/teste_leitor_quatro.py';s=open(p).read()
um("page.locator('#mform input[name=estadoPag][value=falta] + span').click(); page.click('#mOk')","page.locator('#mform input[name=estadoPag][value=falta] + span').click(); page.select_option('#mform [name=d_dest]', 'gerais'); page.click('#mOk')")
open(p,'w').write(s)
p='/root/trab/T/novo/ad/testes/teste_nuvem.py';s=open(p).read()
s=s.replace("pg.click('#mOk')","destino(pg); pg.click('#mOk')")
i=s.index('\ndef ')
s=s[:i]+"""
def destino(pg):
    pg.evaluate("()=>{const e=document.querySelector('#mform [name=d_dest]');if(e&&e.offsetParent&&!e.value){e.value='gerais';e.dispatchEvent(new Event('change',{bubbles:true}))}}")
"""+s[i:]
open(p,'w').write(s)
P

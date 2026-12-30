# extratos inventados no formato do BPI
# uso: python extratos_inventados.py PASTA; depois python teste_extratos.py PASTA
import openpyxl,random,sys,os
P=sys.argv[1];os.makedirs(P,exist_ok=True)
random.seed(1)
def f(nome,linhas,num=''):
    w=openpyxl.Workbook();s=w.active
    s.append(['Conta e moeda',num]) if num else s.append(['Extrato de movimentos'])
    s.append(['Data Mov.','Data Valor','Descrição','Valor','Saldo']);t=1000
    for d,desc,v in linhas:t+=v;s.append([d,d,desc,v,round(t,2)])
    w.save(os.path.join(P,nome))
def corpo(p,n,mes='11'):return [(f'{i%27+1:02d}-{mes}-2026',f'{p} COMPRA EXEMPLO {i}',-round(random.uniform(5,400),2)) for i in range(n)]
f('Extrato_BPI_M_2026_11.xlsx',corpo('M',28)+[('09-11-2026','LEVANTAMENTO MULTIBANCO',-200),('12-11-2026','TRF P/ CONTA PESSOAL',-750)])
f('Extrato_BPI_PK_2026_11.xlsx',corpo('PK',24)+[('10-11-2026','DD VODAFONE PORTUGAL',-39.9)])
f('Extrato_BPI_R_2026_11.xlsx',corpo('R',14)+[('12-11-2026','TRF DE MODIFICA',750)])
f('bpinet_empresas_2026_07.xlsx',corpo('NET',25,'07'))

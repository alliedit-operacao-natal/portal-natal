// RAT (Relatorio de Atendimento Tecnico) gerada a partir do check-out. Gestao: completa. Tecnico: conferencia antes de assinar (CPF oculto).
(function(root){
'use strict'
// cidade, UF, endereco. Sem telefones: este arquivo e publico. (extraidos das RATs da Black Friday; lojas ausentes ficam em branco)
const LOJAS={"1932":["Rio de Janeiro","RJ","Laura Müller, 116"],"1960":["São Paulo","SP","Shopping JK"],"2303":["São Paulo","SP","Av. Roque Petroni Júnior, 1089"],"2309":["São Paulo","SP","Pátio Paulista"],"2310":["Barueri","SP","Alphaville"],"2312":["São Paulo","SP","Shopping Morumbi"],"2314":["Brasília","DF","Shopping Iguatemi"],"2317":["São Paulo","SP","Shopping Higienópolis"],"2320":["Porto Alegre","RS","Rua José de Alencar, 100"],"2370":["Rio Claro","SP","Shopping Rio Claro - Av. Conde Francisco Matarazzo Júnior, 205"],"2454":["Goiânia","GO","Shopping Flamboyant"],"2455":["Brasília","DF","ParkShopping"],"2496":["Salvador","BA",""],"2746":["São Roque","SP","Rua Rafael Dias Costa, 140"],"2906":["Balneário Camboriú","SC","Balneário Shopping - Av. Santa Catarina, 1"],"2909":["Santos","SP","Shopping Praiamar"],"3040":["São Paulo","SP","Av. Brigadeiro Faria Lima, 2232"],"3071":["Campo Grande","MS","Shopping Campo Grande"],"3096":["Vitória","ES","Av. Américo Buaiz, 200 - Lojas 805 e 806"],"3114":["Porto Alegre","RS","Av. Diário de Notícias, 300"]}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
const hora=iso=>iso?new Date(iso).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'}):''
const cpfFmt=v=>String(v||'').replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/,'$1.$2.$3-$4')
const concluida=x=>x.s===3&&!!x.saida

function pagina(x,equipe,op={}){
 const cod=String(x.loja||'').slice(0,4),l=LOJAS[cod]||['','','']
 const [ano,mes,dia]=String(x.date||'').split('-')
 const tec=(equipe||[]).find(t=>t.id===x.tecnico_id)||(equipe||[]).find(t=>norm(t.name)===norm(x.tecnico)&&String(t.store||'').startsWith(cod))||{}
 const r=x.report||{},calls=x.chamados||[]
 const cpf=op.semCpf?'conforme cadastro':cpfFmt(tec.cpf)
 const assinatura=v=>/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(v||'')?'<img class="ass" alt="Assinatura" src="'+v+'">':''
 const pendente=!!r.pendencias&&!/^nenhuma/i.test(r.pendencias.trim())
 const escalado=calls.some(c=>c.status!=='Resolvido em loja')
 const marca=(on,t)=>'<span class="op"><i>'+(on?'X':'')+'</i>'+t+'</span>'
 const equipamentos=[...new Set(calls.map(c=>c.equip).filter(Boolean))]
 let linhas=''
 for(let i=0;i<Math.max(1,Math.ceil(equipamentos.length/2));i++)linhas+='<tr class="vazia"><td>'+esc(equipamentos[i*2])+'</td><td>'+esc(r.series?.[equipamentos[i*2]])+'</td><td>'+esc(equipamentos[i*2+1])+'</td><td>'+esc(r.series?.[equipamentos[i*2+1]])+'</td></tr>'
 const relato=(r.resumo||'')+(pendente?'\nPendências: '+r.pendencias:'')
 return '<section class="rat">'+
  '<table class="topo"><tr><td class="marca">engemon IT</td><th>RELATÓRIO DE ATENDIMENTO<br>TÉCNICO</th><td class="cliente">SEPHORA</td></tr></table>'+
  '<div class="titulo">COBERTURA DE NATAL</div>'+
  '<table><tr><td>Sigla / Nº da Loja: '+esc(cod)+'</td><td>Cidade: '+esc(l[0])+'</td><td>Estado: '+esc(l[1])+'</td></tr>'+
  '<tr><td>Endereço: '+esc(l[2])+'</td><td>Contato: </td><td>Telefone: </td></tr></table>'+
  '<table><tr><td><b>DATA DO ATENDIMENTO</b></td><td>DIA: '+esc(dia)+'</td><td>MÊS: '+esc(mes)+'</td><td>ANO: '+esc(ano)+'</td></tr></table>'+
  '<h2>ATENDIMENTO</h2><table><tr><td><b>INÍCIO DO ATENDIMENTO</b></td><td>Hora: '+hora(x.entrada)+'</td><td><b>FIM DO ATENDIMENTO</b></td><td>Hora: '+hora(x.saida)+'</td></tr></table>'+
  '<h2>TÉCNICO RESPONSÁVEL</h2><table><tr><td>Nome completo: '+esc(x.tecnico)+'</td><td>CPF: '+esc(cpf)+'</td></tr></table>'+
  '<h2>RELATO DAS ATIVIDADES, OCORRÊNCIAS, AÇÕES REALIZADAS E RESULTADOS DO DIA</h2><div class="relato">'+esc(relato)+'</div>'+
  '<h2>DADOS DOS EQUIPAMENTOS (SE APLICÁVEL)</h2><table class="equip"><tr><td>EQUIPAMENTO</td><td>Nº DE SÉRIE / PATRIMÔNIO</td><td>EQUIPAMENTO</td><td>Nº DE SÉRIE / PATRIMÔNIO</td></tr>'+linhas+'</table>'+
  '<h2>STATUS DO ATENDIMENTO</h2><div class="status">'+marca(!pendente&&!escalado,'Finalizado')+marca(pendente,'Pendente')+marca(false,'Necessita retorno')+marca(escalado,'Encaminhado / Escalado')+'<span class="op">Outros:</span></div>'+
  '<table class="assina"><tr><th>RESPONSÁVEL DA LOJA (GERENTE / SUPERVISOR)</th><th>TÉCNICO RESPONSÁVEL</th></tr>'+
  '<tr><td>Nome completo: '+esc(r.responsavel)+'<br>Cargo: '+esc(r.cargo)+'<br>Assinatura:<br>'+assinatura(r.assinaturaLoja)+'</td><td>Nome completo: '+esc(x.tecnico)+'<br>CPF: '+esc(cpf)+'<br>Assinatura:<br>'+assinatura(r.assinaturaTecnico)+'</td></tr></table></section>'
}

const CSS='@page{size:A4;margin:9mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;font:11px Arial,Helvetica,sans-serif;color:#000}'+
 '.rat{width:190mm;margin:0 auto;padding:4mm 0;break-after:page}.rat:last-child{break-after:auto}table{width:100%;border-collapse:collapse;table-layout:fixed}td,th{border:1px solid #000;padding:5px 6px;vertical-align:top;overflow-wrap:anywhere}'+
 '.topo td,.topo th{text-align:center;vertical-align:middle;height:17mm;font-size:15px;font-weight:700}.topo th{background:#b8cae2;width:48%}.cliente{font-size:19px!important}'+
 '.titulo{border:1px solid #000;text-align:center;font-size:16px;font-weight:700;padding:3px;margin:1px 0}h2{margin:0;border:1px solid #000;background:#b8cae2;text-align:center;font-size:11px;padding:7px}'+
 '.relato{border:1px solid #000;min-height:82mm;padding:10px 12px;white-space:pre-wrap;line-height:2;overflow-wrap:anywhere;background:repeating-linear-gradient(#fff 0,#fff 21px,#ccc 22px)}.equip .vazia td{height:7mm}'+
 '.status{border:1px solid #000;padding:9px 6px;display:flex;justify-content:space-between}.op i{display:inline-block;width:11px;height:11px;border:1px solid #000;margin-right:4px;font-style:normal;font-weight:700;line-height:10px;text-align:center;vertical-align:middle}'+
 '.assina th{background:#b8cae2}.assina td{height:30mm;line-height:1.8}.ass{display:block;height:16mm;max-width:100%}'

function html(turnos,equipe,op){
 const prontos=turnos.filter(concluida)
 return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>RATs_Natal_'+esc(prontos[0]?.date||'')+'_'+prontos.length+'</title><style>'+CSS+'</style></head><body>'+prontos.map(x=>pagina(x,equipe,op)).join('')+'</body></html>'
}
function abrir(turnos,equipe){
 if(!turnos.some(concluida))return alert('Nenhum atendimento com check-out para gerar a RAT.')
 const w=window.open('','_blank')
 if(!w)return alert('Permita pop-ups deste site para gerar a RAT.')
 w.document.write(html(turnos,equipe));w.document.close();w.focus();setTimeout(()=>w.print(),400)
}
root.RAT={html,abrir,concluida}
})(typeof window!=='undefined'?window:globalThis)

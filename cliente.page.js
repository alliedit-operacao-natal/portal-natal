
Cloud.start('cliente',function(){
"use strict";
const Auth=window.AuthGate,C=window.SephoraCore,{$,esc,norm,fmtHm,today}=C;
const ROLE='cliente',box=$('box'),closeBtn='<button style="float:right" data-close-dialog>Fechar</button>';
let page=0,f=-1,data=[];

function showApp(sess){
 $('authGate').hidden=true;$('tabs').hidden=false;$('appMain').hidden=false;
 $('hdrMeta').innerHTML='<div class="sess-box"><span class="sess-pill"><b>'+esc(sess.name)+'</b> · '+esc(sess.email)+'</span><button type="button" class="btn-logout" id="btnLogout">Sair</button></div>';
 $('btnLogout').onclick=Cloud.logout;
 data=C.loadShifts();
 draw();
}
function draw(){
 const sess=Cloud.session();
 const now=Date.now();
 $('tabs').innerHTML=['Cobertura das Lojas','Chamados nas Lojas'].map((t,i)=>'<button class="'+(page===i?'on':'')+'" data-pg="'+i+'">'+t+'</button>').join('');
 $('tabs').querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{page=+b.dataset.pg;f=-1;$('q').value='';draw()});
 const q=norm($('q').value);
 if(page===1){
  $('title').textContent='Chamados nas Lojas';
  const all=[];data.forEach(x=>(x.chamados||[]).forEach(c=>all.push({x,c})));
  all.sort((a,b)=>String(b.c.hora).localeCompare(String(a.c.hora)));
  const res=all.filter(o=>o.c.status==='Resolvido em loja'),open=all.filter(o=>o.c.status!=='Resolvido em loja');
  $('cards').innerHTML=[['Total de Chamados',all.length],['Resolvidos em Loja',res.length],['Em Atendimento SD',open.length]].map(([t,n],i)=>'<button class="'+(f===i-1?'on':'')+'" data-f="'+(i-1)+'">'+t+'<b>'+String(n).padStart(2,'0')+'</b></button>').join('');
  $('cards').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{f=+b.dataset.f;draw()});
  const rows=all.filter(o=>(f<0||(f===0&&o.c.status==='Resolvido em loja')||(f===1&&o.c.status!=='Resolvido em loja'))&&(!q||norm(o.x.loja+' '+o.x.tecnico+' '+o.c.cat+' '+o.c.desc).includes(q)));
  $('count').textContent='Atendimentos ('+rows.length+')';
  $('grid').innerHTML='<table><thead><tr><th>Hora</th><th>Loja</th><th>Categoria</th><th>Resumo do Atendimento</th><th>Situação</th></tr></thead><tbody>'+
   rows.map(({x,c})=>'<tr><td>'+esc(c.hora)+'</td><td><b>'+esc(x.loja)+'</b><small>'+esc(x.tecnico)+'</small></td><td>'+esc(c.cat)+(c.equip?'<small>'+esc(c.equip)+'</small>':'')+'</td><td style="white-space:normal;min-width:220px">'+esc(c.desc)+'</td><td><em class="'+(c.status==='Resolvido em loja'?'s3':'s1')+'">'+esc(c.status==='Resolvido em loja'?'Resolvido':'Em tratamento')+'</em></td></tr>').join('')+
   '</tbody></table>'+(!rows.length?'<p style="padding:24px;text-align:center">Nenhum atendimento neste filtro.</p>':'');
  return;
 }
 $('title').textContent='Cobertura das Lojas';
 const en=data.map((x,i)=>({x,i,d:C.shiftDiag(x,now)})).filter(o=>!q||norm(o.x.loja+' '+o.x.tecnico+' '+o.d.label).includes(q));
 const isPresent=d=>['active','cp_wait','break','break_over','cp_fail'].includes(d.kind);
 const isAtt=d=>['late','absent','cp_fail','break_over'].includes(d.kind);
 const callsTot=en.reduce((a,o)=>a+(o.x.chamados||[]).length,0);
 $('cards').innerHTML=[
  ['Lojas Monitoradas',en.length],
  ['Presença Confirmada',en.filter(o=>isPresent(o.d)).length],
  ['Atenção / Atraso',en.filter(o=>isAtt(o.d)).length],
  ['Chamados Atendidos',callsTot],
  ['Turnos Concluídos',en.filter(o=>o.d.kind==='done').length]
 ].map(([t,n],i)=>'<button class="'+(f===i-1?'on':'')+'" data-f="'+(i-1)+'">'+t+'<b>'+String(n).padStart(2,'0')+'</b></button>').join('');
 $('cards').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{f=+b.dataset.f;draw()});
 const rows=en.filter(o=>f<0||(f===0&&isPresent(o.d))||(f===1&&isAtt(o.d))||(f===2&&(o.x.chamados||[]).length>0)||(f===3&&o.d.kind==='done'));
 $('count').textContent='Lojas ('+rows.length+')';
 $('grid').innerHTML='<table><thead><tr><th>Loja</th><th>Técnico</th><th>Entrada / Janela</th><th>Presença Validada</th><th>Chamados</th><th>Status</th><th></th></tr></thead><tbody>'+
  rows.map(({x,i,d})=>'<tr><td><b>'+esc(x.loja)+'</b><small>'+esc(x.id)+'</small></td><td>'+esc(x.tecnico)+'</td><td>'+(x.entrada?'<b>'+fmtHm(Date.parse(x.entrada))+'</b>':'Prev. '+esc(x.hora))+'<small>'+esc(x.hora)+' – '+esc(x.end||'—')+'</small></td><td>'+d.doneCp.length+' checkpoint(s)'+(x.qrCheckin?'<small style="color:var(--green)">✓ Entrada confirmada</small>':'')+'</td><td>'+(x.chamados||[]).length+'</td><td><em class="'+d.pill+'">'+esc(d.label)+'</em></td><td><button type="button" data-det="'+i+'">Resumo ›</button></td></tr>').join('')+
  '</tbody></table>'+(!rows.length?'<p style="padding:24px;text-align:center">Nenhuma loja encontrada.</p>':'');
 $('grid').querySelectorAll('[data-det]').forEach(b=>b.onclick=()=>openDetail(+b.dataset.det));
}
function openDetail(i){
 const x=data[i],d=C.shiftDiag(x,Date.now()),h=C.shiftHours(x,Date.now());
 box.className='';
 box.innerHTML=closeBtn+'<h2>'+esc(x.loja)+'</h2><p>'+esc(x.tecnico)+' · '+esc(x.hora)+' – '+esc(x.end||'—')+' · <em class="'+d.pill+'">'+esc(d.label)+'</em></p>'+
  '<p><b>Entrada:</b> '+(x.entrada?fmtHm(Date.parse(x.entrada)):'Aguardando')+' · <b>Saída:</b> '+(x.saida?fmtHm(Date.parse(x.saida)):'—')+' · <b>Horas líquidas:</b> '+h.label+'</p>'+
  '<p><b>Checkpoints confirmados:</b> '+d.doneCp.length+'</p>'+
  (x.chamados?.length?'<h3>Atendimentos na loja ('+x.chamados.length+')</h3>'+x.chamados.map(c=>'<p><b>'+esc(c.hora)+' · '+esc(c.cat)+(c.equip?' ('+esc(c.equip)+')':'')+'</b><br>'+esc(c.desc)+'<br><small>'+esc(c.status==='Resolvido em loja'?'Resolvido':'Em tratamento')+'</small></p>').join(''):'')+
  (x.report?'<h3>Relatório de fechamento</h3><p>'+esc(x.report.resumo)+'<br><small>Pendências: '+esc(x.report.pendencias)+'</small></p>':'');
 box.showModal();
}
function openReport(){
 const now=Date.now();let pres=0,net=0,cp=0,calls=0;
 const rows=data.map(x=>{const d=C.shiftDiag(x,now),h=C.shiftHours(x,now);if(x.entrada)pres++;net+=h.netMin;cp+=d.doneCp.length;calls+=(x.chamados||[]).length;return {x,d,h}});
 box.className='wide';
 box.innerHTML=closeBtn+'<div class="rep-head"><div><div class="rep-brand">SEPHORA · RELATÓRIO EXECUTIVO</div><h2 style="margin:2px 0 0">Cobertura Técnica Diária</h2></div><small>Data: '+esc(today().split('-').reverse().join('/'))+' · '+fmtHm(now)+' (UTC−3)</small></div>'+
  '<div class="rep-kpis"><div class="rep-kpi"><small>Presença</small><b>'+pres+'/'+data.length+'</b></div><div class="rep-kpi ok"><small>Horas Líquidas</small><b>'+Math.floor(net/60)+'h '+String(net%60).padStart(2,'0')+'m</b></div><div class="rep-kpi ok"><small>Checkpoints</small><b>'+cp+'</b></div><div class="rep-kpi"><small>Chamados</small><b>'+calls+'</b></div></div>'+
  '<div class="rep-tbl-wrap"><table><thead><tr><th>Loja</th><th>Técnico</th><th>Entrada / Saída</th><th>H. Líq.</th><th>Checkpoints</th><th>Chamados</th><th>Status</th></tr></thead><tbody>'+
  rows.map(({x,d,h})=>'<tr><td><b>'+esc(x.loja)+'</b></td><td>'+esc(x.tecnico)+'</td><td>'+(x.entrada?fmtHm(Date.parse(x.entrada)):'—')+' / '+(x.saida?fmtHm(Date.parse(x.saida)):'—')+'</td><td><b>'+h.label+'</b></td><td>'+d.doneCp.length+'</td><td>'+(x.chamados||[]).length+'</td><td><em class="'+d.pill+'">'+esc(d.label)+'</em></td></tr>').join('')+
  '</tbody></table></div><div class="t-sub no-print" style="margin:14px 0 0"><button type="button" class="dark" data-print>Imprimir / Salvar PDF</button><button type="button" id="repCsvBtn">⬇ Exportar CSV</button></div>';
 box.showModal();
 $('repCsvBtn').onclick=()=>C.downloadCsv(C.buildDailyCsv(data,Date.now(),true),'cobertura-sephora');
}

$('q').oninput=draw;
$('bCsv').onclick=()=>C.downloadCsv(C.buildDailyCsv(data,Date.now(),true),'cobertura-sephora');
$('bRep').onclick=openReport;
showApp(Cloud.session());
setInterval(async()=>{
 if(box.open||document.activeElement?.matches('input,textarea,select'))return;
 try{
  const fresh=await Cloud.refresh()
  if(fresh&&!box.open){data=fresh;draw()}
 }catch(e){sessionStorage.removeItem('natal.cliente.v1');document.querySelector('.app').hidden=true;document.getElementById('syncState').textContent='Sessão encerrada. '+e.message;location.reload()}
},15000)
});

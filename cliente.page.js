
Cloud.start('cliente',function(){
"use strict";
const Auth=window.AuthGate,C=window.SephoraCore,{$,esc,norm,fmtHm,today}=C;
const ROLE='cliente',box=$('box'),closeBtn='<button style="float:right" data-close-dialog>Fechar</button>';
let page=0,f=-1,data=[],dia=today();
let lojasOp=[],linhas=[];
const SEM='Atraso · sem check-in';
// Linhas do dia: cada loja da operação que ainda não iniciou (primeiro) e cada check-in feito
function doDia(){
 const cod=l=>String(l).slice(0,4),dele=data.filter(x=>x.date===dia),feitos=dele.filter(x=>x.entrada),faltam=new Map();
 lojasOp.forEach(l=>faltam.set(cod(l),{id:'',loja:l,tecnico:'—',date:dia,hora:'10:00',end:'22:00',s:0,entrada:null,chamados:[],marks:{},randomSlots:[]}));
 dele.filter(x=>!x.entrada).forEach(x=>faltam.set(cod(x.loja),x));
 feitos.forEach(x=>faltam.delete(cod(x.loja)));
 return [...faltam.values()].sort((a,b)=>a.loja.localeCompare(b.loja,'pt-BR')).concat(feitos);
}
const diag=(x,now)=>x.entrada?C.shiftDiag(x,now):{kind:'late',label:SEM,pill:'s2'};
const csvDia=()=>C.downloadCsv(C.buildDailyCsv(doDia(),Date.now(),true).replace(/Não compareceu \(\+\d+m\)|Atrasado \(\+\d+m\)|Aguardando check-in/g,SEM),'cobertura-sephora-'+dia);

function showApp(sess){
 $('authGate').hidden=true;$('tabs').hidden=false;$('appMain').hidden=false;
 $('hdrMeta').innerHTML='<div class="sess-box"><span class="sess-pill"><b>'+esc(sess.name)+'</b> · '+esc(sess.email)+'</span><button type="button" class="btn-logout" id="btnLogout">Sair</button></div>';
 $('btnLogout').onclick=Cloud.logout;
 data=C.loadShifts();
 draw();
 Cloud.lojasCobertas().then(l=>{lojasOp=l;draw()}).catch(e=>console.warn('Lista de lojas indisponível',e));
}
function draw(){
 const sess=Cloud.session();
 const now=Date.now();
 $('tabs').innerHTML=['Cobertura das Lojas','Chamados nas Lojas','Histórico de técnicos','Dashboard','One-Page'].map((t,i)=>'<button class="'+(page===i?'on':'')+'" data-pg="'+i+'">'+t+'</button>').join('');
 $('tabs').querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{if(+b.dataset.pg>2){location.href=(+b.dataset.pg===3?'dashboard':'onepage')+'.html'+(/[?&]previa/.test(location.search)?'?previa=1':'?cliente=1'+location.hash);return}page=+b.dataset.pg;f=-1;$('q').value='';draw()});
 const q=norm($('q').value);
 $('bRep').hidden=$('bCsv').hidden=page===2;
 $('diaBox').style.display=page===0?'flex':'none';$('dia').value=dia;
 if(page===2){desenharTrocas(q);return}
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
 linhas=doDia();const en=linhas.map((x,i)=>({x,i,d:diag(x,now)})).filter(o=>!q||norm(o.x.loja+' '+o.x.tecnico+' '+o.d.label).includes(q));
 const isPresent=d=>['active','cp_wait','break','break_over','cp_fail'].includes(d.kind);
 const isAtt=d=>['late','absent','cp_fail','break_over'].includes(d.kind);
 const callsTot=en.reduce((a,o)=>a+(o.x.chamados||[]).length,0);
 $('cards').innerHTML=[
  ['Lojas Monitoradas',new Set(en.map(o=>o.x.loja.slice(0,4))).size],
  ['Presença Confirmada',en.filter(o=>isPresent(o.d)).length],
  ['Atenção / Atraso',en.filter(o=>isAtt(o.d)).length],
  ['Chamados Atendidos',callsTot],
  ['Turnos Concluídos',en.filter(o=>o.d.kind==='done').length]
 ].map(([t,n],i)=>'<button class="'+(f===i-1?'on':'')+'" data-f="'+(i-1)+'">'+t+'<b>'+String(n).padStart(2,'0')+'</b></button>').join('');
 $('cards').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{f=+b.dataset.f;draw()});
 const rows=en.filter(o=>f<0||(f===0&&isPresent(o.d))||(f===1&&isAtt(o.d))||(f===2&&(o.x.chamados||[]).length>0)||(f===3&&o.d.kind==='done'));
 $('count').textContent='Lojas ('+rows.length+')';
 $('grid').innerHTML='<table><thead><tr><th>Loja</th><th>Técnico</th><th>Presença Validada</th><th>Chamados</th><th>Status</th><th></th></tr></thead><tbody>'+
  rows.map(({x,i,d})=>'<tr><td><b>'+esc(x.loja)+'</b><small>'+esc(x.id)+'</small></td><td>'+esc(x.tecnico)+'</td><td>'+(x.qrCheckin?'<small style="color:var(--green)">✓ Entrada confirmada</small>':'—')+'</td><td>'+(x.chamados||[]).length+'</td><td><em class="'+d.pill+'">'+esc(d.label)+'</em></td><td>'+(x.entrada?'<button type="button" data-det="'+i+'">Resumo ›</button>':'')+'</td></tr>').join('')+
  '</tbody></table>'+(!rows.length?'<p style="padding:24px;text-align:center">Nenhuma loja nesta data.</p>':'');
 $('grid').querySelectorAll('[data-det]').forEach(b=>b.onclick=()=>openDetail(+b.dataset.det));
}
/* ---------- Histórico de técnicos (somente leitura) ---------- */
const diaBr=d=>String(d||'').split('-').reverse().join('/');
const comCheckin=()=>data.filter(x=>x.entrada&&!String(x.id||'').startsWith('TST-'));
// Troca = quem não estava no dia anterior com check-in na loja, somada às substituições registradas.
function listarTrocas(){
 const lojas=new Map();
 comCheckin().forEach(x=>{if(!lojas.has(x.loja))lojas.set(x.loja,new Map());const dias=lojas.get(x.loja);if(!dias.has(x.date))dias.set(x.date,[]);dias.get(x.date).push(x)});
 const lista=[];
 lojas.forEach((dias,loja)=>{
  let antes=null;
  [...dias.keys()].sort().forEach(dia=>{
   const hoje=dias.get(dia),chaves=hoje.map(x=>x.tk);
   hoje.forEach(x=>{
    const regs=x.replacements||[];
    regs.forEach(r=>lista.push({loja,dia:r.dia||dia,de:r.de,para:r.para,motivo:r.motivo}));
    if(antes&&!antes.some(a=>a.tk===x.tk)&&!regs.some(r=>r.paraTk===x.tk)){
     const saiu=antes.filter(a=>!chaves.includes(a.tk));
     lista.push({loja,dia,de:(saiu.length?saiu:antes).map(a=>a.tecnico).join(' + '),para:x.tecnico,motivo:''});
    }
   });
   antes=hoje;
  });
 });
 // uma troca ja registrada nao aparece de novo quando o check-in do mesmo dia a detecta
 return lista.filter((t,n)=>lista.findIndex(u=>u.loja===t.loja&&u.dia===t.dia&&u.para===t.para)===n).sort((a,b)=>String(b.dia).localeCompare(String(a.dia))||a.loja.localeCompare(b.loja,'pt-BR'));
}
function linhaDoTempo(loja){
 const lista=comCheckin().filter(x=>x.loja===loja).sort((a,b)=>a.date.localeCompare(b.date)||String(a.entrada).localeCompare(String(b.entrada)));
 box.className='';
 box.innerHTML=closeBtn+'<h2>'+esc(loja)+'</h2><p style="color:var(--muted)">Quem fez check-in em cada dia</p><table><thead><tr><th>Dia</th><th>Técnico</th><th>Chamados</th></tr></thead><tbody>'+
  lista.map(x=>'<tr><td>'+esc(diaBr(x.date))+'</td><td>'+esc(x.tecnico)+'</td><td>'+(x.chamados||[]).length+'</td></tr>').join('')+'</tbody></table>';
 box.showModal();
}
function desenharTrocas(q){
 $('title').textContent='Histórico de técnicos por loja';
 const todas=listarTrocas();
 const vistas=todas.filter(t=>!q||norm([t.loja,t.de,t.para,t.motivo,diaBr(t.dia)].join(' ')).includes(q));
 $('cards').innerHTML=[['Trocas no período',todas.length],['Lojas com troca',new Set(todas.map(t=>t.loja)).size]].map(([n,v])=>'<button>'+n+'<b>'+String(v).padStart(2,'0')+'</b></button>').join('');
 $('count').textContent='Trocas ('+vistas.length+')';
 $('grid').innerHTML='<table><thead><tr><th>Data</th><th>Loja</th><th>Saiu</th><th>Entrou</th><th>Motivo</th><th></th></tr></thead><tbody>'+
  vistas.map(t=>'<tr><td>'+esc(diaBr(t.dia))+'</td><td><b>'+esc(t.loja)+'</b></td><td>'+esc(t.de)+'</td><td><b>'+esc(t.para)+'</b></td><td style="white-space:normal">'+esc(t.motivo||'—')+'</td><td><button type="button" data-tempo="'+esc(t.loja)+'">Linha do tempo</button></td></tr>').join('')+
  '</tbody></table>'+(!vistas.length?'<p style="padding:24px;text-align:center">Nenhuma troca encontrada.</p>':'');
 $('grid').querySelectorAll('[data-tempo]').forEach(b=>b.onclick=()=>linhaDoTempo(b.dataset.tempo));
}
function openDetail(i){
 const x=linhas[i],d=C.shiftDiag(x,Date.now()),h=C.shiftHours(x,Date.now());
 box.className='';
 box.innerHTML=closeBtn+'<h2>'+esc(x.loja)+'</h2><p>'+esc(x.tecnico)+' · <em class="'+d.pill+'">'+esc(d.label)+'</em></p>'+
  (x.chamados?.length?'<h3>Atendimentos na loja ('+x.chamados.length+')</h3>'+x.chamados.map(c=>'<p><b>'+esc(c.hora)+' · '+esc(c.cat)+(c.equip?' ('+esc(c.equip)+')':'')+'</b><br>'+esc(c.desc)+'<br><small>'+esc(c.status==='Resolvido em loja'?'Resolvido':'Em tratamento')+'</small></p>').join(''):'')+
  (x.report?'<h3>Relatório de fechamento</h3><p>'+esc(x.report.resumo)+'<br><small>Pendências: '+esc(x.report.pendencias)+'</small></p>':'');
 box.showModal();
}
function openReport(){
 const now=Date.now();let pres=0,net=0,calls=0;
 const rows=doDia().map(x=>{const d=diag(x,now),h=C.shiftHours(x,now);if(x.entrada)pres++;net+=h.netMin;calls+=(x.chamados||[]).length;return {x,d,h}});
 box.className='wide';
 box.innerHTML=closeBtn+'<div class="rep-head"><div><div class="rep-brand">SEPHORA · RELATÓRIO EXECUTIVO</div><h2 style="margin:2px 0 0">Cobertura Técnica Diária</h2></div><small>Data: '+esc(dia.split('-').reverse().join('/'))+' · '+fmtHm(now)+' (UTC−3)</small></div>'+
  '<div class="rep-kpis"><div class="rep-kpi"><small>Presença</small><b>'+pres+'/'+rows.length+'</b></div><div class="rep-kpi"><small>Chamados</small><b>'+calls+'</b></div></div>'+
  '<div class="rep-tbl-wrap"><table><thead><tr><th>Loja</th><th>Técnico</th><th>Chamados</th><th>Status</th></tr></thead><tbody>'+
  rows.map(({x,d,h})=>'<tr><td><b>'+esc(x.loja)+'</b></td><td>'+esc(x.tecnico)+'</td><td>'+(x.chamados||[]).length+'</td><td><em class="'+d.pill+'">'+esc(d.label)+'</em></td></tr>').join('')+
  '</tbody></table></div><div class="t-sub no-print" style="margin:14px 0 0"><button type="button" class="dark" data-print>Imprimir / Salvar PDF</button><button type="button" id="repCsvBtn">⬇ Exportar CSV</button></div>';
 box.showModal();
 $('repCsvBtn').onclick=()=>csvDia();
}

$('q').oninput=draw;
$('dia').onchange=()=>{dia=$('dia').value||today();f=-1;draw()};
$('bCsv').onclick=()=>csvDia();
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

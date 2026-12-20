
Cloud.start('servicedesk',function(){
"use strict";
const C=window.SephoraCore,{$,esc,norm,digits,phoneFmt,fmtHm,today,key,types,healthItems}=C;
const PAGES=['Operação ao vivo','Alertas','Chamados das lojas','Pontos de validação'];
const box=$('box'),closeBtn='<button style="float:right" data-close-dialog>Fechar</button>';
let data=C.loadShifts(),snapshot=JSON.stringify(data),page=0,f=-1,sdNotice='';

function persist(){Cloud.save(data,snapshot);snapshot=JSON.stringify(data)}
function storeOptions(){return '<datalist id="branches">'+C.allStores(data).map(v=>'<option value="'+esc(v)+'"></option>').join('')+'</datalist>'}
function techLink(x){return new URL('tecnico.html',location.href).href}

function sendManualCheckpoint(i,silent){
 ;
 const x=data[i],now=Date.now();if(!x)return false;
 const d=C.shiftDiag(x,now);
 if(x.s!==2||!x.entrada){if(!silent)alert('O técnico ainda não realizou check-in.');return false}
 if(d.due.length){if(!silent)alert('Já existe um checkpoint aguardando leitura.');return false}
 x.randomSlots??=[];x.manualSlots??=[];
 x.randomSlots.push(now);x.manualSlots.push(now);x.randomSlots.sort((a,b)=>a-b);
 x.log.unshift('Checkpoint enviado pelo Service Desk · '+fmtHm(now));
 C.queueEvent(x,'ocorrencia.registrada',key(),{texto:'Checkpoint QR solicitado pelo Service Desk às '+fmtHm(now)});
 C.replyDraft(data,x,x.outbox.at(-1));persist();
 if(!silent){sdNotice='Checkpoint randômico enviado para '+x.tecnico+' ('+x.loja+') às '+fmtHm(now)+'.';draw();if(box.open)openDetail(i)}
 return true;
}
function dispatchRandom(){
 const now=Date.now(),elig=data.map((x,i)=>({x,i,d:C.shiftDiag(x,now)})).filter(o=>o.d.canSendCp);
 if(!elig.length){sdNotice='Nenhum técnico em loja elegível no momento.';return draw()}
 const p=elig[Math.floor(Math.random()*elig.length)];sendManualCheckpoint(p.i,true);
 sdNotice='Checkpoint randômico sorteado e enviado para '+p.x.tecnico+' ('+p.x.loja+').';draw();
}
function dispatchAll(){
 const now=Date.now();let sent=0;
 data.forEach((x,i)=>{if(C.shiftDiag(x,now).canSendCp&&sendManualCheckpoint(i,true))sent++});
 sdNotice=sent?'Checkpoint enviado para '+sent+' técnico(s) em loja.':'Nenhum técnico elegível agora.';draw();
}
function sdResolveCall(i,cid){
 const x=data[i],c=x?.chamados?.find(v=>v.id===cid);if(!c||c.status==='Resolvido em loja')return;
 c.status='Resolvido em loja';
 C.queueEvent(x,'ocorrencia.registrada',key(),{texto:'['+c.id+' · '+c.cat+'] Baixado pelo Service Desk'});
 C.replyDraft(data,x,x.outbox.at(-1));
 x.log.unshift('Chamado '+c.id+' resolvido pelo Service Desk · '+fmtHm(Date.now()));
 sdNotice='Chamado '+c.id+' ('+x.loja+') baixado pelo Service Desk.';
 persist();draw();if(box.open)openDetail(i);
}
function openReplaceTech(i){
 const x=data[i];if(!x||x.s===3)return;
 const names=[...new Set([...C.matchesStore(x.loja).map(t=>t.name)])].sort();
 box.className='';
 box.innerHTML=closeBtn+'<h2>Substituir técnico</h2><p>Loja: <b>'+esc(x.loja)+'</b> · Plantão <b>'+esc(x.id)+'</b><br>Técnico atual: <b>'+esc(x.tecnico)+'</b>. O mesmo código/OS será mantido.</p>'+
  '<form id="repForm"><label>Novo técnico substituto<input id="repName" list="repStaff" required maxlength="120"></label><datalist id="repStaff">'+names.map(n=>'<option value="'+esc(n)+'"></option>').join('')+'</datalist>'+
  '<label>Telefone (opcional)<input id="repTel" inputmode="numeric" maxlength="16" placeholder="(00) 00000-0000"></label>'+
  '<label>Motivo<select id="repReason"><option>Não comparecimento (falta)</option><option>Atraso superior à tolerância</option><option>Remanejamento operacional</option><option>Saída antecipada / emergência</option></select></label>'+
  (!x.entrada?'<label>Nova previsão de entrada<input id="repHour" type="time" required value="'+fmtHm(Date.now()+30*60000)+'"></label>':'')+
  '<p id="errorMsg" role="alert"></p><button class="dark">Confirmar substituição</button></form>';
 box.showModal();
 $('repName').onchange=()=>{const t=C.directory().find(v=>norm(v.name)===norm($('repName').value));if(t&&!$('repTel').value)$('repTel').value=phoneFmt(t.tel)};
 $('repForm').onsubmit=e=>{
  e.preventDefault();
  const nm=$('repName').value.trim();if(!nm||norm(nm)===norm(x.tecnico)){$('errorMsg').textContent='Informe um técnico diferente do atual.';return}
  const old=x.tecnico,dir=C.matchesStore(x.loja).find(t=>norm(t.name)===norm(nm)),mot=$('repReason').value;
  if(!dir)return alert('Escolha um técnico vinculado à loja.');
  x.replacements??=[];x.replacements.unshift({de:old,para:nm,motivo:mot,em:new Date().toISOString()});
  x.tecnico=nm;x.tecnico_id=dir?.id||null;x.tel=digits($('repTel').value)||dir?.tel||'';x.token=key();
  if(!x.entrada&&$('repHour')?.value)x.hora=$('repHour').value;
  x.log.unshift('Substituição de técnico: '+old+' → '+nm+' ('+mot+')');
  sdNotice='Técnico substituído em '+x.loja+' ('+x.id+'): '+old+' → '+nm+'.';
  persist();box.close();draw();
 };
}
function openQrPoster(store){
 const info=C.storeQrPayload(store);box.className='';
 box.innerHTML=closeBtn+'<div class="qr-poster"><div class="qp-brand">SEPHORA · PONTO DE VALIDAÇÃO TÉCNICA</div><h3>'+esc(info.store)+'</h3><div class="qp-svg">'+C.qrSvg(info.payload)+'</div><span class="qr-code-tag">VERIFICADOR: '+esc(info.secret)+'</span><p style="margin:12px 0 0;font-size:12px;color:var(--muted)">Fixar no ponto de validação técnica da loja. Rotação de segredo exclusiva da Coordenação.</p></div><div class="t-sub no-print" style="margin:14px 0 0"><button type="button" class="dark" data-print>Imprimir ponto de validação</button></div>';
 box.showModal();
}
function openReport(){
 const now=Date.now();let pres=0,net=0,cp=0,cpf=0,calls=0,exc=0;
 const rows=data.map(x=>{const d=C.shiftDiag(x,now),h=C.shiftHours(x,now);if(x.entrada)pres++;net+=h.netMin;cp+=d.doneCp.length;cpf+=d.failedCp.length;calls+=(x.chamados||[]).length;if(h.exc.length)exc++;return {x,d,h}});
 box.className='wide';
 box.innerHTML=closeBtn+'<div class="rep-head"><div><div class="rep-brand">SEPHORA · ALLIED IT</div><h2 style="margin:2px 0 0">Fechamento Diário da Operação</h2></div><small>Data: '+esc(today().split('-').reverse().join('/'))+' · '+fmtHm(now)+' (UTC−3)</small></div>'+
  '<div class="rep-kpis"><div class="rep-kpi"><small>Plantões / Presença</small><b>'+pres+'/'+data.length+'</b></div><div class="rep-kpi ok"><small>Horas Líquidas</small><b>'+Math.floor(net/60)+'h '+String(net%60).padStart(2,'0')+'m</b></div><div class="rep-kpi ok"><small>Checkpoints QR</small><b>'+cp+'</b></div><div class="rep-kpi '+(cpf?'red':'')+'"><small>Falhas CP</small><b>'+cpf+'</b></div><div class="rep-kpi '+(exc?'red':'')+'"><small>Chamados / Exceções</small><b>'+calls+' / '+exc+'</b></div></div>'+
  '<div class="rep-tbl-wrap"><table><thead><tr><th>Loja / OS</th><th>Técnico</th><th>Entrada / Saída</th><th>Duração</th><th>QR</th><th>Chamados</th><th>Status / Exceções</th></tr></thead><tbody>'+
  rows.map(({x,d,h})=>'<tr><td><b>'+esc(x.loja)+'</b><small>'+esc(x.id)+'</small></td><td>'+esc(x.tecnico)+'</td><td>'+(x.entrada?fmtHm(Date.parse(x.entrada)):'—')+' / '+(x.saida?fmtHm(Date.parse(x.saida)):'—')+'</td><td><b>'+h.label+'</b></td><td>'+d.doneCp.length+'</td><td>'+(x.chamados||[]).length+'</td><td><em class="'+d.pill+'">'+esc(d.label)+'</em></td></tr>').join('')+
  '</tbody></table></div><div class="t-sub no-print" style="margin:14px 0 0"><button type="button" class="dark" data-print>Imprimir / Salvar PDF</button><button type="button" id="repCsvBtn">⬇ Baixar CSV</button></div>';
 box.showModal();
 $('repCsvBtn').onclick=()=>{const fn=C.downloadCsv(C.buildDailyCsv(data,Date.now(),false),'fechamento-sephora');sdNotice='Exportado '+fn+' (sem tokens ou documentos pessoais).';draw()};
}
function openCreate(){
 box.className='';
 box.innerHTML=closeBtn+'<h2>Alocar plantão na loja</h2><form id="create"><label>Código do plantão / OS<input id="os" required maxlength="40" placeholder="Ex. PL-2001"></label><label>Loja<input id="storeName" list="branches" required></label><label>Serviço<select id="kind">'+types.map(t=>'<option>'+t+'</option>').join('')+'</select></label><label>Descrição<textarea required id="description"></textarea></label><label>Técnico<input required id="person" list="techNames"><datalist id="techNames">'+C.directory().map(t=>'<option value="'+esc(t.name)+'"></option>').join('')+'</datalist></label><label>Telefone (opcional)<input id="telIn" inputmode="numeric" maxlength="16"></label>'+storeOptions()+'<label>Data<input required type="date" id="day" value="'+today()+'"></label><div class="line"><label>Entrada<input required type="time" id="startAt" value="10:00"></label><label>Saída<input required type="time" id="endAt" value="22:00"></label></div><button class="dark">Salvar plantão</button></form>';
 box.showModal();
 $('create').onsubmit=e=>{
  e.preventDefault();const id=$('os').value.trim().toUpperCase(),loja=C.storeLabel($('storeName').value.trim());
  if(data.some(x=>x.id.toUpperCase()===id))return alert('Código já existente.');
  const x={id,description:$('description').value.trim(),loja,servico:$('kind').value,tecnico:$('person').value.trim(),tel:digits($('telIn').value),hora:$('startAt').value,date:$('day').value,end:$('endAt').value,interval:0,s:0,visit:key(),token:key(),randomSlots:[],chamados:[],marks:{},log:['Plantão alocado pelo Service Desk']};
  const person=C.matchesStore(loja).find(t=>norm(t.name)===norm(x.tecnico));
  if(!person)return alert('Selecione um técnico cadastrado para esta loja.');
  x.tecnico_id=person.id;x.tecnico=person.name;data.unshift(x);persist();box.close();page=0;f=-1;draw();openDetail(0);
 };
}
function mudarStatus(i,cid,valor){
 const x=data[i],c=x?.chamados?.find(v=>v.id===cid);if(!c||c.status===valor)return;
 c.status=valor;x.log.unshift('Chamado '+cid+' · '+valor+' · '+fmtHm(Date.now()));persist();draw();
}
function ligarStatus(raiz,depois){raiz.querySelectorAll('select[data-st]').forEach(e=>e.onchange=()=>{const i=+e.dataset.i,cid=e.dataset.st,v=e.value;e.blur();mudarStatus(i,cid,v);if(depois)depois(i)})}
function openDetail(i){
 const x=data[i],d=C.shiftDiag(x,Date.now()),link=techLink(x);
 box.className='';
 box.innerHTML=closeBtn+'<h2>'+esc(x.loja)+' · '+esc(x.id)+'</h2><p>'+esc(x.servico)+'<br>'+esc(x.tecnico)+' · janela '+esc(x.hora)+' – '+esc(x.end||'—')+' · <em class="'+d.pill+'">'+esc(d.label)+'</em><br>'+C.contactBtns(x,d,false)+'</p>'+
  (x.s<3?'<div class="sd-actions">'+(d.canSendCp?'<button type="button" class="btn-cp" id="detCp">⚡ Enviar checkpoint QR agora</button>':'')+'<button type="button" id="detRep">⇄ Trocar técnico</button></div>':'')+
  (x.qrCheckin?'<p><em class="s3">✓ Ponto de validação técnica confirmado na entrada</em></p>':'')+
  (x.healthCheck?'<p><b>Health Check:</b> '+healthItems.map(([k,lb])=>esc(lb)+': '+(x.healthCheck[k]?'OK':'Falha')).join(' · ')+'</p>':'')+
  (x.fraudAlerts?.length?'<p style="color:var(--red)"><b>Alertas QR bloqueados ('+x.fraudAlerts.length+'):</b> '+esc(x.fraudAlerts[0].reason)+'</p>':'')+
  '<h3>Link do técnico</h3><p style="font-size:12px;color:var(--muted);margin:0 0 6px">Envie manualmente ao técnico (não incluir em e-mails do Sensr):</p><input readonly id="lnkOut" value="'+esc(link)+'"><button type="button" id="btnCopyLnk">Copiar link do técnico</button>'+
  (x.chamados?.length?'<h3>Chamados na loja ('+x.chamados.length+')</h3>'+x.chamados.map(c=>'<p><b>'+esc(c.id)+' · '+esc(c.hora)+' · '+esc(c.cat)+'</b><br>'+esc(c.desc)+'<br>'+C.seletorStatus(c,i)+(c.status!=='Resolvido em loja'?' <button type="button" data-rsd="'+esc(c.id)+'">Resolver SD</button>':'')+(c.foto?'<br><img class="photo-thumb" src="'+esc(c.foto.dataUrl)+'" alt="Evidência">':'')+'</p>').join(''):'')+
  (RAT.concluida(x)?'<div class="sd-actions"><button type="button" class="dark" id="detRat">📄 Gerar RAT</button></div>':'')+
  '<h3>Histórico</h3>'+x.log.map(l=>'<p>'+esc(l)+'</p>').join('');
 box.showModal();
 if($('detRat'))$('detRat').onclick=()=>RAT.abrir([x],Cloud.directory());
 if($('detCp'))$('detCp').onclick=()=>sendManualCheckpoint(i,false);
 if($('detRep'))$('detRep').onclick=()=>openReplaceTech(i);
 if($('btnCopyLnk'))$('btnCopyLnk').onclick=async()=>{try{await navigator.clipboard.writeText(link);$('btnCopyLnk').textContent='✓ Link copiado!'}catch{$('lnkOut').select()}};
 ligarStatus(box,openDetail);
  box.querySelectorAll('[data-rsd]').forEach(b=>b.onclick=()=>sdResolveCall(i,b.dataset.rsd));
}
function draw(){
 const now=Date.now(),alerts=C.collectAlerts(data,now),q=norm($('q').value);
 $('tabs').innerHTML=PAGES.map((t,i)=>'<button class="'+(page===i?'on':'')+'" data-pg="'+i+'">'+t+(i===1&&alerts.length?'<span class="tab-badge">'+alerts.length+'</span>':'')+'</button>').join('');
 $('tabs').querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{page=+b.dataset.pg;f=-1;$('q').value='';draw()});
 $('sdRats').hidden=page!==0;$('sdRand').hidden=true;$('sdAll').hidden=true;$('sdCsv').hidden=page>2;$('sdRep').hidden=page>2;$('add').hidden=page!==0;
 const parts=[];
 if(sdNotice)parts.push('<div class="sd-ok-bar"><span>✓ '+esc(sdNotice)+'</span><button type="button" id="clsNot">Fechar</button></div>');
 if(page===0&&alerts.length)parts.push('<div class="sd-alert-bar"><b>⚠ '+alerts.length+' alerta(s) ativo(s)</b><button type="button" id="goAl">Ver alertas ('+alerts.length+') ›</button></div>');
 $('sdBanner').hidden=!parts.length;$('sdBanner').innerHTML=parts.join('');
 if($('clsNot'))$('clsNot').onclick=()=>{sdNotice='';draw()};
 if($('goAl'))$('goAl').onclick=()=>{page=1;f=-1;draw()};

 if(page===3){
  $('title').textContent='Pontos de validação técnica';$('cards').innerHTML='';
  const stores=C.allStores(data).filter(s=>!q||norm(s).includes(q));
  $('count').textContent='Lojas ('+stores.length+')';
  $('grid').innerHTML='<table><thead><tr><th>QR</th><th>Loja</th><th>Verificador</th><th>Ação</th></tr></thead><tbody>'+stores.map(s=>{const info=C.storeQrPayload(s);return '<tr><td class="qr-mini">'+C.qrSvg(info.payload)+'</td><td><b>'+esc(s)+'</b></td><td><span class="qr-code-tag">'+esc(info.secret)+'</span></td><td><button type="button" data-qr="'+esc(s)+'">Ponto de validação técnica ›</button></td></tr>'}).join('')+'</tbody></table>';
  $('grid').querySelectorAll('[data-qr]').forEach(b=>b.onclick=()=>openQrPoster(b.dataset.qr));
  return;
 }
 if(page===1){
  $('title').textContent='Central de Alertas e Exceções';
  const filt=alerts.filter(a=>(f<0||(f===0&&a.cat==='absent')||(f===1&&a.cat==='cp_fail')||(f===2&&a.cat==='fraud')||(f===3&&a.cat==='call'))&&(!q||norm(a.loja+' '+a.tecnico+' '+a.msg).includes(q)));
  $('cards').innerHTML=[['Total de alertas',alerts.length],['Atrasos / Faltas',alerts.filter(a=>a.cat==='absent').length],['Checkpoints',alerts.filter(a=>a.cat==='cp_fail').length],['Segurança / Fraude',alerts.filter(a=>a.cat==='fraud').length],['Apoio Service Desk',alerts.filter(a=>a.cat==='call').length]].map(([t,n],i)=>'<button class="'+(f===i-1?'on':'')+'" data-f="'+(i-1)+'">'+t+'<b>'+String(n).padStart(2,'0')+'</b></button>').join('');
  $('cards').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{f=+b.dataset.f;draw()});
  $('count').textContent='Alertas ativos ('+filt.length+')';
  $('grid').innerHTML='<table><thead><tr><th>Prioridade</th><th>Loja / Técnico</th><th>Ocorrência</th><th>Hora</th><th>Ação</th></tr></thead><tbody>'+filt.map(a=>'<tr><td><em class="'+a.sevCls+'">'+esc(a.sevLabel)+'</em></td><td><b>'+esc(a.loja)+'</b><small>'+esc(a.tecnico)+'</small>'+C.contactBtns(data[a.i],C.shiftDiag(data[a.i],now),true)+'</td><td style="white-space:normal;min-width:220px">'+esc(a.msg)+'</td><td>'+esc(a.when)+'</td><td>'+(a.cat==='absent'?'<button type="button" class="act-cp" data-sw="'+a.i+'">⇄ Trocar técnico</button>':'')+(a.action==='resolve'?'<button type="button" class="act-cp" data-rs="'+a.i+'" data-cid="'+esc(a.callId)+'">Resolver SD</button>':'')+'<button type="button" data-det="'+a.i+'">Gerenciar</button></td></tr>').join('')+'</tbody></table>';
  $('grid').querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>openReplaceTech(+b.dataset.sw));
  ligarStatus($('grid'));
  $('grid').querySelectorAll('[data-rs]').forEach(b=>b.onclick=()=>sdResolveCall(+b.dataset.rs,b.dataset.cid));
  $('grid').querySelectorAll('[data-det]').forEach(b=>b.onclick=()=>openDetail(+b.dataset.det));
  return;
 }
 if(page===2){
  $('title').textContent='Chamados Registrados nas Lojas';
  const all=[];data.forEach((x,i)=>(x.chamados||[]).forEach(c=>all.push({x,i,c})));
  // Mais recentes primeiro; horario anterior ao inicio do plantao e do dia seguinte.
  const quando=({x,c})=>Date.parse(x.date+'T'+c.hora+':00-03:00')+(c.hora<x.hora?86400000:0)||0;
  all.sort((a,b)=>quando(b)-quando(a));
  const open=all.filter(o=>o.c.status!=='Resolvido em loja'),res=all.filter(o=>o.c.status==='Resolvido em loja');
  $('cards').innerHTML=[['Total registrados',all.length],['Aguardando Apoio SD',open.length],['Resolvidos em loja',res.length]].map(([t,n],i)=>'<button class="'+(f===i-1?'on':'')+'" data-f="'+(i-1)+'">'+t+'<b>'+String(n).padStart(2,'0')+'</b></button>').join('');
  $('cards').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{f=+b.dataset.f;draw()});
  const rows=all.filter(o=>(f<0||(f===0&&o.c.status!=='Resolvido em loja')||(f===1&&o.c.status==='Resolvido em loja'))&&(!q||norm(o.x.loja+' '+o.x.tecnico+' '+o.c.cat+' '+o.c.desc).includes(q)));
  $('count').textContent='Chamados das lojas ('+rows.length+')';
  $('grid').innerHTML='<table><thead><tr><th>ID / Hora</th><th>Loja / Técnico</th><th>Categoria</th><th>Descrição</th><th>Status</th><th>Ações</th></tr></thead><tbody>'+rows.map(({x,i,c})=>'<tr><td><button type="button" data-det="'+i+'">'+esc(c.id)+'</button><small>'+esc(c.hora)+'</small></td><td><b>'+esc(x.loja)+'</b><small>'+esc(x.tecnico)+'</small></td><td>'+esc(c.cat)+'</td><td style="white-space:normal;min-width:220px">'+esc(c.desc)+'</td><td>'+C.seletorStatus(c,i)+'</td><td>'+(c.status!=='Resolvido em loja'?'<button type="button" class="act-cp" data-rs="'+i+'" data-cid="'+esc(c.id)+'">Resolver SD</button>':'')+'<button type="button" data-det="'+i+'">Ver plantão ›</button></td></tr>').join('')+'</tbody></table>';
  ligarStatus($('grid'));
  $('grid').querySelectorAll('[data-rs]').forEach(b=>b.onclick=()=>sdResolveCall(+b.dataset.rs,b.dataset.cid));
  $('grid').querySelectorAll('[data-det]').forEach(b=>b.onclick=()=>openDetail(+b.dataset.det));
  return;
 }
 $('title').textContent='Operação ao vivo';
 const en=data.map((x,i)=>({x,i,d:C.shiftDiag(x,now)})).filter(({x,d})=>!q||norm(x.loja+' '+x.id+' '+x.tecnico+' '+d.label).includes(q));
 const isIn=d=>['active','cp_wait','break','break_over','cp_fail'].includes(d.kind),isLA=d=>['late','absent'].includes(d.kind),isCp=d=>['cp_fail','cp_wait','break_over'].includes(d.kind)||d.fraudCount>0;
 $('cards').innerHTML=[['Lojas na Operação',en.length],['Técnicos em Loja',en.filter(o=>isIn(o.d)).length],['Atrasos / Faltas',en.filter(o=>isLA(o.d)).length],['Alertas Checkpoint / QR',en.filter(o=>isCp(o.d)).length],['Turnos Concluídos',en.filter(o=>o.d.kind==='done').length]].map(([t,n],i)=>'<button class="'+(f===i-1?'on':'')+'" data-f="'+(i-1)+'">'+t+'<b>'+String(n).padStart(2,'0')+'</b></button>').join('');
 $('cards').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{f=+b.dataset.f;draw()});
 const ord={absent:0,cp_fail:1,late:2,break_over:3,cp_wait:4,active:5,break:6,waiting:7,done:8};
 const rows=en.filter(({d})=>f<0||(f===0&&isIn(d))||(f===1&&isLA(d))||(f===2&&isCp(d))||(f===3&&d.kind==='done')).sort((a,b)=>(ord[a.d.kind]??9)-(ord[b.d.kind]??9));
 $('count').textContent='Plantões ('+rows.length+')';
 $('grid').innerHTML='<table><thead><tr><th>Loja / Plantão</th><th>Técnico</th><th>Entrada / Janela</th><th>Chamados</th><th>Status</th><th>Ações</th></tr></thead><tbody>'+rows.map(({x,i,d})=>'<tr><td><button type="button" data-det="'+i+'">'+esc(x.loja)+'</button><small>'+esc(x.id)+'</small></td><td>'+esc(x.tecnico)+'<br>'+C.contactBtns(x,d,true)+'</td><td>'+(x.entrada?'<b>'+fmtHm(Date.parse(x.entrada))+'</b>':'Prev. '+esc(x.hora))+'<small>'+esc(x.hora)+' – '+esc(x.end||'—')+'</small></td><td>'+((x.chamados||[]).length?((x.chamados||[]).length+' reg.'+(d.openCalls.length?'<small style="color:var(--red)">'+d.openCalls.length+' apoio SD</small>':'')):'—')+'</td><td><em class="'+d.pill+'">'+esc(d.label)+'</em></td><td>'+(d.canSendCp?'<button type="button" class="act-cp" data-cp="'+i+'">⚡ Checkpoint</button>':'')+((d.kind==='absent'||d.kind==='late')?'<button type="button" class="act-cp" data-sw="'+i+'">⇄ Trocar</button>':'')+'<button type="button" data-det="'+i+'">Gerenciar</button></td></tr>').join('')+'</tbody></table>';
 $('grid').querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>sendManualCheckpoint(+b.dataset.cp,false));
 $('grid').querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>openReplaceTech(+b.dataset.sw));
 $('grid').querySelectorAll('[data-det]').forEach(b=>b.onclick=()=>openDetail(+b.dataset.det));
}
$('sdRand').onclick=dispatchRandom;$('sdAll').onclick=dispatchAll;
$('sdCsv').onclick=()=>{const fn=C.downloadCsv(C.buildDailyCsv(data,Date.now(),false),'fechamento-sephora');sdNotice='Exportado '+fn+' (sem tokens ou documentos pessoais).';draw()};
$('sdRep').onclick=openReport;$('sdRats').onclick=()=>RAT.abrir(data.filter(x=>x.date===today()),Cloud.directory());$('add').onclick=openCreate;$('q').oninput=draw;
setInterval(()=>{if(!box.open)draw()},30000);
draw();
setInterval(async()=>{
 if(box.open||document.activeElement?.matches('input,textarea,select'))return;
 try{
  const fresh=await Cloud.refresh()
  if(fresh&&!box.open){data=fresh;snapshot=JSON.stringify(data);draw()}
 }catch(e){document.querySelector('.app').hidden=true;document.getElementById('syncState').textContent='Acesso indisponível. '+e.message}
},15000)
});

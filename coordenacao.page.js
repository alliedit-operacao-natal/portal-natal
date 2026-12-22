
Cloud.start('coordenacao',function(){
"use strict";
const Auth=window.AuthGate,C=window.SephoraCore,{$,esc,norm,digits,phoneFmt,cpfFmt,fmtHm,today,key}=C;
const ROLE='coordenacao',PAGES=['Operação ao vivo','Lista de presença','Alertas','Chamados das lojas','Técnicos','Pontos de validação','Auditoria & Segurança','Histórico de técnicos','Dashboard'];
const box=$('box'),closeBtn='<button style="float:right" data-close-dialog>Fechar</button>';
let data=[],snapshot='',page=0,f=-1,sdNotice='';

function persist(){Cloud.save(data,snapshot);snapshot=JSON.stringify(data)}
function showApp(sess){
 $('authGate').hidden=true;$('tabs').hidden=false;$('appMain').hidden=false;
 $('hdrMeta').innerHTML='<div class="sess-box"><span class="sess-pill"><b>'+esc(sess.name)+'</b> · '+esc(sess.email)+'</span><button type="button" class="btn-logout" id="btnLogout">Sair</button></div>';
 $('btnLogout').onclick=Cloud.logout;
 data=C.loadShifts();snapshot=JSON.stringify(data);
 draw();
}
const {baseStores,directory}=C;
// Base de teste do navegador. A chave da loja permanece estável ao editar o nome.
const staffData=Cloud.staffData;
async function staffForm(id){
 let source;
 try{source=await staffData()}catch(err){alert('Falha ao abrir a base local. '+err.message);return}
 const list=source.rows,t=list.find(v=>v.id===id)||{};box.className='';
 box.innerHTML=closeBtn+'<h2>'+(id?'Editar técnico':'Novo técnico')+'</h2><form id="staffForm" autocomplete="off">'+[['name','Nome completo',120,'Nome e sobrenome'],['cpf','CPF',14,'000.000.000-00'],['rg','RG (opcional)',25,'Se houver'],['tel','Telefone com DDD',16,'(00) 00000-0000']].map(([k,lb,n,h])=>'<label>'+lb+'<input id="reg_'+k+'" maxlength="'+n+'" '+(k==='rg'?'':'required ')+(k==='tel'||k==='cpf'?'inputmode="numeric" ':'')+'placeholder="'+h+'" value="'+esc(k==='cpf'?cpfFmt(t.cpf||''):k==='tel'?phoneFmt(t.tel||''):t[k]||'')+'"></label>').join('')+
 '<label>Loja de vínculo<select required id="reg_store"><option value="">Selecione a loja</option>'+
 source.stores.map(label=>'<option value="'+esc(label)+'"'+(label===t.store?' selected':'')+'>'+esc(label)+'</option>').join('')+
 '</select></label><small>Dados pessoais: use somente para a operação.</small><p id="errorMsg" role="alert"></p><button class="dark">Salvar técnico</button></form>';
 box.showModal();
 $('reg_cpf').onblur=()=>{$('reg_cpf').value=cpfFmt(digits($('reg_cpf').value))};
 $('reg_tel').onblur=()=>{$('reg_tel').value=phoneFmt(digits($('reg_tel').value))};
 $('staffForm').onsubmit=async e=>{
  e.preventDefault();
  const get=k=>$('reg_'+k).value.trim().replace(/\s+/g,' '),name=get('name'),store=C.storeLabel(get('store')),cpf=digits(get('cpf')),tel=digits(get('tel')),rg=get('rg');
  if(name.split(' ').length<2||!store)return $('errorMsg').textContent='Informe nome completo e loja.';
  if(cpf.length!==11)return $('errorMsg').textContent='Informe os 11 dígitos do CPF.';
  if(![10,11].includes(tel.length))return $('errorMsg').textContent='Informe telefone com DDD.';
  if(list.some(v=>v.id!==id&&v.cpf===cpf))return $('errorMsg').textContent='Este CPF já está cadastrado.';
  const login=C.techLogin(name,store);
  if(list.some(v=>v.id!==id&&C.techLogin(v.name,v.store)===login))return $('errorMsg').textContent='Já existe outro técnico nesta loja com o login '+login+'.';
  if(!source.stores.includes(store))return $('errorMsg').textContent='Selecione uma loja da lista.';
 try{await staffData({id:id||key(),name,store,cpf,tel,rg},list)}
 catch(err){$('errorMsg').textContent=err.message;return}
  sdNotice='Cadastro do técnico '+name+' salvo.';box.close();draw();
 };
}
function openQrPoster(store){
 const info=C.storeQrPayload(store);box.className='';
 box.innerHTML=closeBtn+'<div class="qr-poster"><div class="qp-brand">SEPHORA · PONTO DE VALIDAÇÃO TÉCNICA</div><h3>'+esc(info.store)+'</h3><div class="qp-svg">'+C.qrSvg(info.payload)+'</div><span class="qr-code-tag">VERIFICADOR: '+esc(info.secret)+'</span><p style="margin:12px 0 0;font-size:12px;color:var(--muted)">Fixar no ponto de validação técnica da loja. Rotacionar o segredo invalida imediatamente placas e fotos antigas.</p></div><div class="t-sub no-print" style="margin:14px 0 0"><button type="button" class="dark" data-print>Imprimir ponto de validação</button><button type="button" id="rotQrBtn">Rotacionar segredo</button></div>';
 box.showModal();
 $('rotQrBtn').onclick=()=>{C.rotateStoreQr(info.store);openQrPoster(info.store);draw()};
}
function openReport(){
 const now=Date.now();let pres=0,net=0,cp=0,cpf=0,calls=0,exc=0;
 const rows=data.map(x=>{const d=C.shiftDiag(x,now),h=C.shiftHours(x,now);if(x.entrada)pres++;net+=h.netMin;cp+=d.doneCp.length;cpf+=d.failedCp.length;calls+=(x.chamados||[]).length;if(h.exc.length)exc++;return {x,d,h}});
 box.className='wide';
 box.innerHTML=closeBtn+'<div class="rep-head"><div><div class="rep-brand">SEPHORA · COORDENAÇÃO ALLIED IT</div><h2 style="margin:2px 0 0">Fechamento Executivo Diário</h2></div><small>Data: '+esc(today().split('-').reverse().join('/'))+' · '+fmtHm(now)+' (UTC−3)</small></div>'+
  '<div class="rep-kpis"><div class="rep-kpi"><small>Plantões / Presença</small><b>'+pres+'/'+data.length+'</b></div><div class="rep-kpi ok"><small>Horas Líquidas</small><b>'+Math.floor(net/60)+'h '+String(net%60).padStart(2,'0')+'m</b></div><div class="rep-kpi ok"><small>Checkpoints QR</small><b>'+cp+'</b></div><div class="rep-kpi '+(cpf?'red':'')+'"><small>Falhas CP</small><b>'+cpf+'</b></div><div class="rep-kpi '+(exc?'red':'')+'"><small>Chamados / Exceções</small><b>'+calls+' / '+exc+'</b></div></div>'+
  '<div class="rep-tbl-wrap"><table><thead><tr><th>Loja / OS</th><th>Técnico</th><th>Entrada / Saída</th><th>Duração</th><th>QR</th><th>Chamados</th><th>Status</th></tr></thead><tbody>'+
  rows.map(({x,d,h})=>'<tr><td><b>'+esc(x.loja)+'</b><small>'+esc(x.id)+'</small></td><td>'+esc(x.tecnico)+'</td><td>'+(x.entrada?fmtHm(Date.parse(x.entrada)):'—')+' / '+(x.saida?fmtHm(Date.parse(x.saida)):'—')+'</td><td><b>'+h.label+'</b></td><td>'+d.doneCp.length+'</td><td>'+(x.chamados||[]).length+'</td><td><em class="'+d.pill+'">'+esc(d.label)+'</em></td></tr>').join('')+
  '</tbody></table></div><div class="t-sub no-print" style="margin:14px 0 0"><button type="button" class="dark" data-print>Imprimir / Salvar PDF</button><button type="button" id="repCsvBtn">⬇ Baixar CSV</button></div>';
 box.showModal();
 $('repCsvBtn').onclick=()=>{const fn=C.downloadCsv(C.buildDailyCsv(data,Date.now(),false),'fechamento-coordenacao');sdNotice='Exportado '+fn;draw()};
}
function sendManualCheckpoint(i,silent){
 const x=data[i],now=Date.now();if(!x)return false;
 const d=C.shiftDiag(x,now);
 if(x.s!==2||!x.entrada){if(!silent)alert('O técnico ainda não realizou check-in.');return false}
 if(d.due.length){if(!silent)alert('Já existe um checkpoint aguardando leitura.');return false}
 x.randomSlots??=[];x.manualSlots??=[];
 x.randomSlots.push(now);x.manualSlots.push(now);x.randomSlots.sort((a,b)=>a-b);
 x.log.unshift('Checkpoint enviado pela Coordenação · '+fmtHm(now));
 C.queueEvent(x,'ocorrencia.registrada',key(),{texto:'Checkpoint QR solicitado pela Coordenação às '+fmtHm(now)});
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
function mudarStatus(i,cid,valor){
 const x=data[i],c=x?.chamados?.find(v=>v.id===cid);if(!c||c.status===valor)return;
 c.status=valor;x.log.unshift('Chamado '+cid+' · '+valor+' · '+fmtHm(Date.now()));persist();draw();
}
function ligarStatus(raiz,depois){raiz.querySelectorAll('select[data-st]').forEach(e=>e.onchange=()=>{const i=+e.dataset.i,cid=e.dataset.st,v=e.value;e.blur();mudarStatus(i,cid,v);if(depois)depois(i)})}
function openDetail(i){
 const x=data[i],d=C.shiftDiag(x,Date.now());box.className='';
 const gpsCoords=String(x.gpsCheckin||'').match(/-?\d+\.\d+,\s*-?\d+\.\d+/);
 box.innerHTML=closeBtn+'<h2>'+esc(x.loja)+' · '+esc(x.id)+'</h2><p>'+esc(x.tecnico)+' · '+esc(x.hora)+' – '+esc(x.end||'—')+' · <em class="'+d.pill+'">'+esc(d.label)+'</em><br>'+C.contactBtns(x,d,false)+'</p>'+
  (x.gpsCheckin?'<p><b>GPS no check-in:</b> '+esc(x.gpsCheckin)+(gpsCoords?' · <a target="_blank" rel="noreferrer" href="https://www.google.com/maps?q='+encodeURIComponent(gpsCoords[0].replace(/\s+/g,''))+'">Ver mapa ↗</a>':'')+'</p>':'')+
  (x.s<3&&d.canSendCp?'<div class="sd-actions"><button type="button" class="btn-cp" id="detCp">⚡ Enviar checkpoint QR agora</button></div>':'')+
  (x.replacements?.length?'<p><b>Substituições:</b> '+x.replacements.map(s=>esc(s.de)+' → '+esc(s.para)+' ('+esc(s.motivo)+')').join(' · ')+'</p>':'')+
  (x.fraudAlerts?.length?'<p style="color:var(--red)"><b>Alertas QR bloqueados ('+x.fraudAlerts.length+'):</b> '+esc(x.fraudAlerts[0].reason)+'</p>':'')+
  (x.chamados?.length?'<h3>Chamados na loja ('+x.chamados.length+')</h3>'+x.chamados.map(c=>'<p><b>'+esc(c.id)+' · '+esc(c.hora)+' · '+esc(c.cat)+'</b><br>'+esc(c.desc)+'<br>'+C.seletorStatus(c,i)+'</p>').join(''):'')+
  (RAT.concluida(x)?'<div class="sd-actions"><button type="button" class="dark" id="detRat">📄 Gerar RAT</button></div>':'')+
  '<h3>Histórico</h3>'+x.log.map(l=>'<p>'+esc(l)+'</p>').join('');
 box.showModal();ligarStatus(box,openDetail);
 if($('detRat'))$('detRat').onclick=()=>RAT.abrir([x],Cloud.directory());
 if($('detCp'))$('detCp').onclick=()=>sendManualCheckpoint(i,false);
}
/* ---------- Histórico de troca de técnico ---------- */
const MOTIVOS=['Não comparecimento (falta)','Atraso superior à tolerância','Remanejamento operacional','Saída antecipada / emergência','Cobertura de folga'];
const diaBr=d=>String(d).split('-').reverse().join('/');
const visitasReais=()=>data.map((x,i)=>({x,i})).filter(({x})=>x.entrada&&!x.isTestShift&&!String(x.id||'').startsWith('TST-'));
// Uma troca é um técnico que não estava no dia anterior com check-in na mesma loja,
// somada às substituições já registradas no plantão.
function listarTrocas(){
 const lojas=new Map();
 visitasReais().forEach(o=>{if(!lojas.has(o.x.loja))lojas.set(o.x.loja,new Map());const dias=lojas.get(o.x.loja);if(!dias.has(o.x.date))dias.set(o.x.date,[]);dias.get(o.x.date).push(o)});
 const lista=[];
 lojas.forEach((dias,loja)=>{
  let antes=null;
  [...dias.keys()].sort().forEach(dia=>{
   const hoje=dias.get(dia),nomes=hoje.map(o=>o.x.tecnico);
   hoje.forEach(({x,i})=>{
    const regs=x.replacements||[];
    regs.forEach(r=>lista.push({loja,dia,i,de:r.de,para:r.para,motivo:r.motivo||'',detectada:r.origem==='deteccao'}));
    if(antes&&!antes.includes(x.tecnico)&&!regs.some(r=>r.para===x.tecnico))
     lista.push({loja,dia,i,de:antes.filter(n=>!nomes.includes(n)).join(' + ')||antes.join(' + '),para:x.tecnico,motivo:'',detectada:true});
   });
   antes=nomes;
  });
 });
 return lista.sort((a,b)=>b.dia.localeCompare(a.dia)||a.loja.localeCompare(b.loja,'pt-BR'));
}
function informarMotivo(t,motivo){
 const x=data[t.i];if(!x||!motivo||motivo===t.motivo)return;
 x.replacements??=[];
 const reg=x.replacements.find(r=>r.de===t.de&&r.para===t.para);
 if(reg)reg.motivo=motivo;else x.replacements.unshift({de:t.de,para:t.para,motivo,em:new Date().toISOString(),origem:'deteccao'});
 x.log.unshift('Troca de técnico: '+t.de+' → '+t.para+' · motivo: '+motivo);
 persist();draw();
}
function linhaDoTempo(loja){
 const lista=visitasReais().filter(o=>o.x.loja===loja).sort((a,b)=>a.x.date.localeCompare(b.x.date)||String(a.x.entrada).localeCompare(String(b.x.entrada)));
 box.className='';
 box.innerHTML=closeBtn+'<h2>'+esc(loja)+'</h2><p style="color:var(--muted)">Quem fez check-in em cada dia</p><table><thead><tr><th>Dia</th><th>Técnico</th><th>Entrada / Saída</th><th>Chamados</th></tr></thead><tbody>'+
  lista.map(({x})=>'<tr><td>'+esc(diaBr(x.date))+'</td><td>'+esc(x.tecnico)+'</td><td>'+fmtHm(Date.parse(x.entrada))+' / '+(x.saida?fmtHm(Date.parse(x.saida)):'—')+'</td><td>'+(x.chamados||[]).length+'</td></tr>').join('')+'</tbody></table>';
 box.showModal();
}
function desenharTrocas(q){
 $('title').textContent='Histórico de técnicos por loja';
 const todas=listarTrocas(),vistas=todas.filter(t=>!q||norm([t.loja,t.de,t.para,t.motivo,diaBr(t.dia)].join(' ')).includes(q));
 $('cards').innerHTML=[['Trocas no período',todas.length],['Lojas com troca',new Set(todas.map(t=>t.loja)).size],['Sem motivo informado',todas.filter(t=>!t.motivo).length]].map(([n,v])=>'<button>'+n+'<b>'+String(v).padStart(2,'0')+'</b></button>').join('');
 $('count').textContent='Trocas ('+vistas.length+')';
 const opcoes=atual=>'<option value="">Informar motivo</option>'+(atual&&!MOTIVOS.includes(atual)?[atual,...MOTIVOS]:MOTIVOS).map(m=>'<option'+(m===atual?' selected':'')+'>'+esc(m)+'</option>').join('');
 $('grid').innerHTML='<div style="padding:10px 18px;border-bottom:1px solid var(--line);text-align:right"><button type="button" class="sd-tool" id="csvTrocas">⬇ Exportar CSV</button></div>'+
  '<table><thead><tr><th>Data</th><th>Loja</th><th>Saiu</th><th>Entrou</th><th>Motivo</th><th>Origem</th><th></th></tr></thead><tbody>'+
  vistas.map((t,n)=>'<tr><td>'+esc(diaBr(t.dia))+'</td><td><b>'+esc(t.loja)+'</b></td><td style="white-space:normal">'+esc(t.de)+'</td><td style="white-space:normal"><b>'+esc(t.para)+'</b></td><td><select data-motivo="'+n+'" aria-label="Motivo da troca em '+esc(t.loja)+'" style="width:auto;margin:0;padding:4px 8px;font-size:12px">'+opcoes(t.motivo)+'</select></td><td><em class="'+(t.detectada?'s0':'s3')+'">'+(t.detectada?'Detectada no check-in':'Botão Substituir')+'</em></td><td><button type="button" data-tempo="'+n+'">Linha do tempo</button></td></tr>').join('')+
  '</tbody></table>'+(!vistas.length?'<p style="padding:24px;text-align:center">Nenhuma troca encontrada.</p>':'');
 $('grid').querySelectorAll('[data-motivo]').forEach(e=>e.onchange=()=>{const t=vistas[+e.dataset.motivo],v=e.value;e.blur();informarMotivo(t,v)});
 $('grid').querySelectorAll('[data-tempo]').forEach(b=>b.onclick=()=>linhaDoTempo(vistas[+b.dataset.tempo].loja));
 $('csvTrocas').onclick=()=>{
  const cel=v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replaceAll('"','""')+'"';
  const csv=[['Data','Loja','Saiu','Entrou','Motivo','Origem'],...vistas.map(t=>[diaBr(t.dia),t.loja,t.de,t.para,t.motivo,t.detectada?'Detectada no check-in':'Botão Substituir'])].map(l=>l.map(cel).join(';')).join('\r\n');
  
  sdNotice='Exportado '+C.downloadCsv('\uFEFF'+csv,'trocas-de-tecnico');draw();
 };
}
/* ---------- Status do técnico ---------- */
// Sem escolha manual, fica Inativo quem foi trocado e não fez mais check-in desde a troca.
let statusManual=null,statusErro='',statusPedido=false;
const STATUS={Ativo:'s3','Inativo':'s0','Provisório':'s1'};
function carregarStatus(id,valor){
 statusPedido=true;
 Cloud.statusTecnico(id,valor).then(m=>{statusManual=m||{};statusErro='';draw()},e=>{statusErro=e.message;draw()});
}
function statusAutomatico(t,trocas){
 const nome=norm(t.name),ultimo=visitasReais().filter(o=>norm(o.x.tecnico)===nome).map(o=>o.x.date).sort().pop()||'';
 return trocas.some(tr=>tr.de.split(' + ').some(n=>norm(n)===nome)&&tr.dia>ultimo)?'Inativo':'Ativo';
}
function seloStatus(t,trocas){
 const auto=statusAutomatico(t,trocas),manual=statusManual?.[t.id]||'',atual=manual||auto;
 return '<em class="'+STATUS[atual]+'">'+atual+'</em> <select data-status="'+esc(t.id)+'" aria-label="Status de '+esc(t.name)+'" style="width:128px;margin:0 0 0 6px;padding:3px 24px 3px 8px;font-size:12px"'+(statusManual?'':' disabled')+'><option value="">Automático</option>'+Object.keys(STATUS).map(s=>'<option'+(s===manual?' selected':'')+'>'+s+'</option>').join('')+'</select>';
}
function historicoTecnico(t){
 const nome=norm(t.name),dias=visitasReais().filter(o=>norm(o.x.tecnico)===nome).sort((a,b)=>b.x.date.localeCompare(a.x.date));
 const trocas=listarTrocas().filter(tr=>norm(tr.para)===nome||tr.de.split(' + ').some(n=>norm(n)===nome));
 box.className='';
 box.innerHTML=closeBtn+'<h2>'+esc(t.name)+'</h2><p style="color:var(--muted)">'+esc(t.store)+'</p><h3>Trocas</h3>'+
  (trocas.length?trocas.map(tr=>'<p><b>'+esc(diaBr(tr.dia))+' · '+esc(tr.loja)+'</b><br>'+(norm(tr.para)===nome?'Entrou no lugar de '+esc(tr.de):'Saiu · entrou '+esc(tr.para))+'<br>Motivo: '+esc(tr.motivo||'não informado')+'</p>').join(''):'<p>Nenhuma troca registrada.</p>')+
  '<h3>Check-ins</h3>'+(dias.length?'<table><thead><tr><th>Dia</th><th>Loja</th><th>Entrada / Saída</th><th>Chamados</th></tr></thead><tbody>'+dias.map(({x})=>'<tr><td>'+esc(diaBr(x.date))+'</td><td>'+esc(x.loja)+'</td><td>'+fmtHm(Date.parse(x.entrada))+' / '+(x.saida?fmtHm(Date.parse(x.saida)):'—')+'</td><td>'+(x.chamados||[]).length+'</td></tr>').join('')+'</tbody></table>':'<p>Nenhum check-in.</p>');
 box.showModal();
}
function draw(){
 const sess=Cloud.session();
 const now=Date.now(),alerts=C.collectAlerts(data,now),q=norm($('q').value);
 $('tabs').innerHTML=PAGES.map((t,i)=>'<button class="'+(page===i?'on':'')+'" data-pg="'+i+'">'+t+(i===2&&alerts.length?'<span class="tab-badge">'+alerts.length+'</span>':'')+'</button>').join('');
 $('tabs').querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{if(PAGES[+b.dataset.pg]==='Dashboard'){location.href='dashboard.html';return}page=+b.dataset.pg;f=-1;$('q').value='';draw()});
 $('sdRats').hidden=page!==0;$('sdRand').hidden=true;$('sdAll').hidden=true;$('sdCsv').hidden=page===1||page>3;$('sdRep').hidden=page===1||page>3;$('add').hidden=page!==4;
 $('sdBanner').hidden=!sdNotice;
 if(sdNotice){$('sdBanner').innerHTML='<div class="sd-ok-bar"><span>✓ '+esc(sdNotice)+'</span><button type="button" id="clsNot">Fechar</button></div>';$('clsNot').onclick=()=>{sdNotice='';draw()}}

 if(page===1){
  $('title').textContent='Lista de presença · Lojas com técnico';
  const dtHoje=today(),dtBr=dtHoje.split('-').reverse().join('/');
  const byStore=new Map();
  C.directory().filter(t=>!window.Cloud?.testes?.().has(t.id)).forEach(t=>{
   const st=C.storeLabel(t.store||'')||t.store;
   if(!st)return;
   if(!byStore.has(st))byStore.set(st,[]);
   byStore.get(st).push(t);
  });
  const presRows=[...byStore.entries()].sort((a,b)=>a[0].localeCompare(b[0],'pt-BR')).map(([store,techs])=>{
   techs.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
   const todayShifts=data.map((x,i)=>({x,i})).filter(({x})=>x.date===dtHoje&&!x.isTestShift&&!String(x.id||'').startsWith('TST-')&&norm(x.loja)===norm(store));
   const checkedIn=todayShifts.filter(o=>o.x.entrada);
   const active=checkedIn.find(o=>o.x.s===2);
   const finished=checkedIn.find(o=>o.x.s===3);
   const chosen=active||finished||null;
   const d=chosen?C.shiftDiag(chosen.x,now):null;
   const ok=Boolean(chosen),inStore=Boolean(chosen&&chosen.x.s===2),done=Boolean(chosen&&chosen.x.s===3);
   const statusLabel=!ok?'Faltando':done?'OK · Encerrado':'OK · Em loja';
   const ord=ok?(inStore?1:2):0;
   return {store,techs,chosen,d,ok,inStore,done,statusLabel,ord};
  }).sort((a,b)=>a.ord-b.ord||a.store.localeCompare(b.store,'pt-BR'));
  const okCount=presRows.filter(r=>r.ok).length,missCount=presRows.filter(r=>!r.ok).length;
  const inCount=presRows.filter(r=>r.inStore).length,doneCount=presRows.filter(r=>r.done).length;
  $('cards').innerHTML=[
   ['Lojas c/ Técnico',presRows.length],
   ['OK (Check-in)',okCount],
   ['Faltando',missCount],
   ['Em loja agora',inCount],
   ['Concluídos',doneCount]
  ].map(([t,n],i)=>'<button class="'+(f===i-1?'on':'')+'" data-f="'+(i-1)+'">'+t+'<b>'+String(n).padStart(2,'0')+'</b></button>').join('');
  $('cards').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{f=+b.dataset.f;draw()});
  const rows=presRows.filter(r=>{
   if(f===0&&!r.ok)return false;
   if(f===1&&r.ok)return false;
   if(f===2&&!r.inStore)return false;
   if(f===3&&!r.done)return false;
   if(!q)return true;
   const techTxt=r.techs.map(t=>t.name+' '+(t.login||C.techLogin(t.name,t.store))).join(' ');
   return norm(r.store+' '+techTxt+' '+r.statusLabel+' '+(r.ok?'ok presente':'faltando ausente')).includes(q);
  });
  $('count').textContent='Lista de presença ('+rows.length+'/'+presRows.length+')';
  const contactMissing=techs=>techs.map(t=>{
   const tel=digits(t.tel||'');
   if(![10,11].includes(tel.length))return '';
   const msg='Olá '+t.name+', aqui é a Coordenação Allied IT (Sephora). Ainda não identificamos seu check-in na loja '+t.store+'. Poderia confirmar sua chegada?';
   return '<span class="c-btns"><a class="c-link" href="tel:+55'+tel+'" title="Ligar para '+esc(phoneFmt(tel))+'">📞</a><a class="c-link wa" target="_blank" rel="noreferrer" href="https://wa.me/55'+tel+'?text='+encodeURIComponent(msg)+'" title="WhatsApp '+esc(t.name)+'">💬 '+esc(t.name.split(' ')[0])+'</a></span>';
  }).filter(Boolean).join(' ');
  const copyTxt=[
   'Lista de Presença · Operação Natal ('+dtBr+' às '+fmtHm(now)+')',
   'OK: '+okCount+'/'+presRows.length+' | Faltando: '+missCount+' | Em loja: '+inCount+' | Concluídos: '+doneCount,
   '',
   'FALTANDO CHECK-IN ('+missCount+'):',
   ...(presRows.filter(r=>!r.ok).map(r=>'• '+r.store+' — '+r.techs.map(t=>t.name).join(' / '))||['Nenhum']),
   '',
   'OK ('+okCount+'):',
   ...(presRows.filter(r=>r.ok).map(r=>'• '+r.store+' — '+r.chosen.x.tecnico+' (entrada '+fmtHm(Date.parse(r.chosen.x.entrada))+(r.done?' · encerrado':'')+')')||['Nenhum'])
  ].join('\n');
  $('grid').innerHTML='<div style="padding:12px 18px;border-bottom:1px solid var(--line);display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#FAFAFA"><span><b>'+dtBr+'</b> · <em class="s3">'+okCount+' OK</em> <em class="'+(missCount?'s2':'s0')+'">'+missCount+' faltando</em> · atualizado às '+fmtHm(now)+' (UTC−3)</span><button type="button" id="copyPres" class="sd-tool" style="margin-left:auto">📋 Copiar lista de presença</button></div>'+
   '<table><thead><tr><th>Loja</th><th>Técnico(s) escalado(s)</th><th>Entrada / Saída</th><th>Presença</th><th>Ações</th></tr></thead><tbody>'+
   rows.map(r=>{
    const techList=r.techs.map(t=>{
     const isActiveTech=r.chosen&&norm(r.chosen.x.tecnico)===norm(t.name);
     return '<div>'+(isActiveTech?'<b>'+esc(t.name)+'</b>':esc(t.name))+' <small style="display:inline"><code>'+esc(t.login||C.techLogin(t.name,t.store))+'</code></small></div>';
    }).join('');
    const horario=r.chosen
     ?'<b>'+fmtHm(Date.parse(r.chosen.x.entrada))+'</b>'+(r.chosen.x.saida?' / '+fmtHm(Date.parse(r.chosen.x.saida)):' / prev. '+esc(r.chosen.x.end||'—'))
     :'—';
    const badge=r.ok?'<em class="'+(r.statusLabel==='OK · Em loja'?'s4':'s3')+'">✓ '+esc(r.statusLabel)+'</em>':'<em class="s2">✕ Faltando</em>';
    const acoes=r.ok
     ?((r.d.canSendCp?'<button type="button" class="act-cp" data-cp="'+r.chosen.i+'">⚡ Checkpoint</button>':'')+'<button type="button" data-det="'+r.chosen.i+'">Gerenciar</button>')
     :(contactMissing(r.techs)||'<small style="color:var(--muted)">Sem telefone</small>');
    return '<tr><td><b>'+esc(r.store)+'</b>'+(r.chosen?'<small>'+esc(r.chosen.x.id)+'</small>':'')+'</td><td style="white-space:normal;min-width:210px">'+techList+'</td><td>'+horario+'</td><td>'+badge+'</td><td>'+acoes+'</td></tr>';
   }).join('')+
   '</tbody></table>'+(!rows.length?'<p style="padding:24px;text-align:center">Nenhuma loja encontrada neste filtro.</p>':'');
  $('copyPres').onclick=async()=>{try{await navigator.clipboard.writeText(copyTxt);sdNotice='Lista de presença copiada!';draw()}catch{prompt('Copie a lista de presença:',copyTxt)}};
  $('grid').querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>sendManualCheckpoint(+b.dataset.cp,false));
  $('grid').querySelectorAll('[data-det]').forEach(b=>b.onclick=()=>openDetail(+b.dataset.det));
  return;
 }
 if(page===7)return desenharTrocas(q);
 if(page===6){
  $('title').textContent='Auditoria & Segurança';
  const authEvents=[];
  const qrFraud=[];data.forEach(x=>(x.fraudAlerts||[]).forEach(a=>qrFraud.push({loja:x.loja,tecnico:x.tecnico,...a})));
  $('cards').innerHTML=[['Eventos de Login',authEvents.length],['Falhas / Bloqueios',authEvents.filter(e=>e.event==='login.falha'||e.event==='login.bloqueado').length],['Tentativas QR Bloqueadas',qrFraud.length],['Trocas de Técnico',data.reduce((a,x)=>a+(x.replacements?.length||0),0)]].map(([t,n])=>'<button>'+t+'<b>'+String(n).padStart(2,'0')+'</b></button>').join('');
  $('count').textContent='Log de Autenticação ('+authEvents.length+')';
  $('grid').innerHTML=
   '<table><thead><tr><th>Data / Hora</th><th>Perfil</th><th>Evento</th><th>E-mail</th><th>Detalhe</th></tr></thead><tbody>'+
   authEvents.map(e=>'<tr><td>'+esc(new Date(e.at).toLocaleString('pt-BR'))+'</td><td>'+esc(e.role)+'</td><td><em class="'+(e.event==='login.sucesso'?'s3':e.event.includes('bloqueado')||e.event.includes('falha')?'s2':'s0')+'">'+esc(e.event)+'</em></td><td>'+esc(e.email)+'</td><td>'+esc(e.detail)+'</td></tr>').join('')+
   '</tbody></table>'+(!authEvents.length?'<p style="padding:24px;text-align:center">Sem eventos de autenticação ainda.</p>':'');
  return;
 }
 if(page===4){
  if(!statusPedido)carregarStatus();
  const trocas=listarTrocas();
  $('title').textContent='Técnicos (Acesso Restrito)';$('cards').innerHTML='';
  const rows=C.directory().filter(t=>!q||norm(t.name+' '+t.store+' '+(t.login||C.techLogin(t.name,t.store))).includes(q)||digits(q)&&t.cpf.includes(digits(q))).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
  $('count').textContent='Cadastros ('+rows.length+')';
  $('grid').innerHTML='<table><thead><tr><th>Nome completo</th><th>Login</th><th>Loja</th><th>Telefone</th><th>CPF</th><th>Status</th><th></th></tr></thead><tbody>'+rows.map(t=>'<tr><td><b>'+esc(t.name)+'</b></td><td><code>'+esc(t.login||C.techLogin(t.name,t.store))+'</code></td><td>'+esc(t.store)+'</td><td>'+esc(phoneFmt(t.tel))+'</td><td>***.***.***-'+esc(t.cpf.slice(-2))+'</td><td>'+seloStatus(t,trocas)+'</td><td style="white-space:nowrap"><button type="button" data-hist="'+esc(t.id)+'">Histórico</button> <button type="button" data-ed="'+esc(t.id)+'">Editar</button></td></tr>').join('')+'</tbody></table>'+(!rows.length?'<p style="padding:24px;text-align:center">Cadastre o primeiro técnico.</p>':'');
  $('grid').querySelectorAll('[data-hist]').forEach(b=>b.onclick=()=>historicoTecnico(rows.find(t=>t.id===b.dataset.hist)));
  $('grid').querySelectorAll('[data-status]').forEach(e=>e.onchange=()=>{const id=e.dataset.status,v=e.value;e.blur();e.disabled=true;carregarStatus(id,v)});
  if(statusErro)$('grid').insertAdjacentHTML('afterbegin','<p style="padding:10px 18px;margin:0;color:var(--red)">Não foi possível ler ou gravar o status: '+esc(statusErro)+'</p>');
  $('grid').querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>staffForm(b.dataset.ed));
  return;
 }
 if(page===5){
  $('title').textContent='Pontos de validação técnica (Gestão & Rotação)';$('cards').innerHTML='';
  const stores=C.allStores(data).filter(s=>!q||norm(s).includes(q));
  $('count').textContent='Lojas ('+stores.length+')';
  $('grid').innerHTML='<table><thead><tr><th>QR</th><th>Loja</th><th>Verificador</th><th>Ações</th></tr></thead><tbody>'+stores.map(s=>{const info=C.storeQrPayload(s);return '<tr><td class="qr-mini">'+C.qrSvg(info.payload)+'</td><td><b>'+esc(s)+'</b><small>'+esc(info.payload)+'</small></td><td><span class="qr-code-tag">'+esc(info.secret)+'</span></td><td><button type="button" data-qr="'+esc(s)+'">Ponto de validação técnica ›</button> <button type="button" data-rot="'+esc(s)+'">Rotacionar segredo</button></td></tr>'}).join('')+'</tbody></table>';
  $('grid').querySelectorAll('[data-qr]').forEach(b=>b.onclick=()=>openQrPoster(b.dataset.qr));
  $('grid').querySelectorAll('[data-rot]').forEach(b=>b.onclick=()=>{C.rotateStoreQr(b.dataset.rot);sdNotice='Segredo QR rotacionado para '+b.dataset.rot+'.';draw()});
  return;
 }
 if(page===2){
  $('title').textContent='Central de Alertas e Exceções';
  const filt=alerts.filter(a=>!q||norm(a.loja+' '+a.tecnico+' '+a.msg).includes(q));
  $('cards').innerHTML=[['Total de alertas',alerts.length],['Atrasos / Faltas',alerts.filter(a=>a.cat==='absent').length],['Checkpoints',alerts.filter(a=>a.cat==='cp_fail').length],['Segurança / Fraude',alerts.filter(a=>a.cat==='fraud').length],['Apoio Service Desk',alerts.filter(a=>a.cat==='call').length]].map(([t,n])=>'<button>'+t+'<b>'+String(n).padStart(2,'0')+'</b></button>').join('');
  $('count').textContent='Alertas ('+filt.length+')';
  $('grid').innerHTML='<table><thead><tr><th>Prioridade</th><th>Loja / Técnico</th><th>Ocorrência</th><th>Hora</th><th></th></tr></thead><tbody>'+filt.map(a=>'<tr><td><em class="'+a.sevCls+'">'+esc(a.sevLabel)+'</em></td><td><b>'+esc(a.loja)+'</b><small>'+esc(a.tecnico)+'</small></td><td style="white-space:normal;min-width:220px">'+esc(a.msg)+'</td><td>'+esc(a.when)+'</td><td><button type="button" data-det="'+a.i+'">Gerenciar</button></td></tr>').join('')+'</tbody></table>';
  $('grid').querySelectorAll('[data-det]').forEach(b=>b.onclick=()=>openDetail(+b.dataset.det));
  return;
 }
 if(page===3){
  $('title').textContent='Chamados das Lojas';
  const all=[];data.forEach((x,i)=>(x.chamados||[]).forEach(c=>all.push({x,i,c})));
  // Mais recentes primeiro; horario anterior ao inicio do plantao e do dia seguinte.
  const quando=({x,c})=>Date.parse(x.date+'T'+c.hora+':00-03:00')+(c.hora<x.hora?86400000:0)||0;
  all.sort((a,b)=>quando(b)-quando(a));
  $('cards').innerHTML=[['Total registrados',all.length],['Aguardando Apoio SD',all.filter(o=>o.c.status!=='Resolvido em loja').length],['Resolvidos em loja',all.filter(o=>o.c.status==='Resolvido em loja').length]].map(([t,n])=>'<button>'+t+'<b>'+String(n).padStart(2,'0')+'</b></button>').join('');
  const vistos=all.filter(({x,c})=>!q||norm([x.loja,x.tecnico,c.id,c.cat,c.equip,c.desc,c.status].join(' ')).includes(q));
  $('count').textContent='Chamados ('+vistos.length+')';
  $('grid').innerHTML='<table><thead><tr><th>ID / Hora</th><th>Loja / Técnico</th><th>Categoria</th><th>Descrição</th><th>Status</th></tr></thead><tbody>'+vistos.map(({x,i,c})=>'<tr><td>'+esc(c.id)+'<small>'+esc(c.hora)+'</small></td><td><b>'+esc(x.loja)+'</b><small>'+esc(x.tecnico)+'</small></td><td>'+esc(c.cat)+'</td><td style="white-space:normal;min-width:220px">'+esc(c.desc)+'</td><td>'+C.seletorStatus(c,i)+'</td></tr>').join('')+'</tbody></table>';
  ligarStatus($('grid'));
  return;
 }
 $('title').textContent='Operação ao vivo (Coordenação)';
 const en=data.map((x,i)=>({x,i,d:C.shiftDiag(x,now)})).filter(({x,d})=>!q||norm(x.loja+' '+x.id+' '+x.tecnico+' '+d.label).includes(q));
 const isIn=d=>['active','cp_wait','break','break_over','cp_fail'].includes(d.kind),isLA=d=>['late','absent'].includes(d.kind),isCp=d=>['cp_fail','cp_wait','break_over'].includes(d.kind)||d.fraudCount>0;
 $('cards').innerHTML=[['Lojas na Operação',en.length],['Técnicos em Loja',en.filter(o=>isIn(o.d)).length],['Atrasos / Faltas',en.filter(o=>isLA(o.d)).length],['Alertas Checkpoint / QR',en.filter(o=>isCp(o.d)).length],['Turnos Concluídos',en.filter(o=>o.d.kind==='done').length]].map(([t,n],i)=>'<button class="'+(f===i-1?'on':'')+'" data-f="'+(i-1)+'">'+t+'<b>'+String(n).padStart(2,'0')+'</b></button>').join('');
 $('cards').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{f=+b.dataset.f;draw()});
 const rows=en.filter(({d})=>f<0||(f===0&&isIn(d))||(f===1&&isLA(d))||(f===2&&isCp(d))||(f===3&&d.kind==='done'));
 $('count').textContent='Plantões ('+rows.length+')';
 $('grid').innerHTML='<table><thead><tr><th>Loja / Plantão</th><th>Técnico</th><th>Entrada / Janela</th><th>Chamados</th><th>Status</th><th></th></tr></thead><tbody>'+rows.map(({x,i,d})=>'<tr><td><b>'+esc(x.loja)+'</b><small>'+esc(x.id)+'</small></td><td>'+esc(x.tecnico)+'<br>'+C.contactBtns(x,d,true)+'</td><td>'+(x.entrada?'<b>'+fmtHm(Date.parse(x.entrada))+'</b>':'Prev. '+esc(x.hora))+'<small>'+esc(x.hora)+' – '+esc(x.end||'—')+'</small></td><td>'+(x.chamados||[]).length+'</td><td><em class="'+d.pill+'">'+esc(d.label)+'</em></td><td>'+(d.canSendCp?'<button type="button" class="act-cp" data-cp="'+i+'">⚡ Checkpoint</button>':'')+'<button type="button" data-det="'+i+'">Gerenciar</button></td></tr>').join('')+'</tbody></table>';
 $('grid').querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>sendManualCheckpoint(+b.dataset.cp,false));
 $('grid').querySelectorAll('[data-det]').forEach(b=>b.onclick=()=>openDetail(+b.dataset.det));
}

$('sdRand').onclick=dispatchRandom;$('sdAll').onclick=dispatchAll;
$('add').onclick=()=>staffForm();
$('sdCsv').onclick=()=>{const fn=C.downloadCsv(C.buildDailyCsv(data,Date.now(),false),'fechamento-coordenacao');sdNotice='Exportado '+fn;draw()};
$('sdRep').onclick=openReport;$('sdRats').onclick=()=>RAT.abrir(data.filter(x=>x.date===today()),Cloud.directory());$('q').oninput=draw;
showApp(Cloud.session());
setInterval(async()=>{
 if(box.open||document.activeElement?.matches('input,textarea,select'))return;
 try{
  const fresh=await Cloud.refresh()
  if(fresh&&!box.open){data=fresh;snapshot=JSON.stringify(data);draw()}
 }catch(e){document.querySelector('.app').hidden=true;document.getElementById('syncState').textContent='Acesso indisponível. '+e.message}
},15000)
});


Cloud.start('tecnico',function(){
"use strict";
const C=window.SephoraCore,{$,esc,norm,fmtHm,today,key,techCats,healthItems}=C;
const params=new URLSearchParams(location.search);
const isTest=false;
const token='';
if(isTest){$('modeChip').textContent='LINK TESTE ATIVO';$('modeChip').className='chip demo'}

let data=C.loadShifts(),snapshot=JSON.stringify(data);
const profile=Cloud.techProfile()||{};
let techActor=profile.nome||'',newShiftMode=false,techGps='',alertsEnabled=false,pendingPhoto=null,qrStream=null,qrScanTimer=null;
const techStore=profile.loja||'';
const previewMode=profile.usuario==='teste.000';
let techHealth={pdv:true,mobile:true,pinpad:true,wifi:true};
const box=$('box'),closeBtn='<button style="float:right" data-close-dialog>Fechar</button>';
if(profile.usuario){
 $('hdrMeta').innerHTML='<div class="sess-box"><button type="button" class="btn-logout" id="btnLogout">Sair</button></div>';
 $('btnLogout').onclick=Cloud.logout;
 if($('syncState'))$('btnLogout').before($('syncState'));
}

let flowFolder=null;
function pendingOpenings(){
 return data.flatMap(x=>x.outbox||[]).filter(e=>e.evento==='chamado.criado'&&e.fluxo01==='pendente');
}
async function flushOpenings(){
 if(!isTest)return;
 const note=$('flowNote'),btn=$('flowConnect');
 const queue=pendingOpenings();
 if(!flowFolder){
  note.textContent='Somente dados fictícios. O SharePoint receberá assunto e corpo do atendimento, inclusive observações e GPS se informado. Apenas rascunho no Outlook. Pendentes: '+queue.length;
  return;
 }
 btn.disabled=true;
 try{
  for(const e of queue){
   const status=await navigator.locks.request('sensr-'+e.chamado,()=>C.writeOpening(flowFolder,e));
   
   e.fluxo01=status;
   persist();
  }
  note.textContent=queue.length?'Arquivo local disponível. Confira a sincronização e o histórico do Power Automate. Nenhum envio ao Sensr.':'Pasta conectada nesta aba. Primeiro check-in por OS gera um rascunho após sincronização.';
 }catch(err){note.textContent='Confira o Fluxo 01. '+err.message}
 finally{btn.disabled=false}
}
if(isTest){
 $('flowPanel').hidden=false;
 flushOpenings();
 $('flowConnect').onclick=async()=>{
  try{
   const folder=await window.showDirectoryPicker({mode:'readwrite'});
   if(folder.name!=='Fluxo01_Homologacao')throw Error('Escolha a pasta Fluxo01_Homologacao dentro de Projetos_Dashboard.');
   flowFolder=folder;
   await flushOpenings();
  }catch(e){if(e.name!=='AbortError')$('flowNote').textContent=e.message}
 };
}
const TEST_KEY='sep_tech_test_checks';
function getChecks(){try{return JSON.parse(localStorage[TEST_KEY]||'{}')}catch{return {}}}
function markCheck(k){if(!isTest)return;const c=getChecks();c[k]=true;localStorage[TEST_KEY]=JSON.stringify(c)}
function resetTestSuite(){
 if(!isTest)return;
 localStorage[TEST_KEY]='{}';
 data=data.filter(x=>!(x.isTestShift&&norm(x.tecnico)===norm(techActor)));techActor='';sessionStorage.removeItem('natalNome');
 newShiftMode=true;techGps='';pendingPhoto=null;techHealth={pdv:true,mobile:true,pinpad:true,wifi:true};
 persist();draw();
}
function persist(){Cloud.save(data,snapshot);snapshot=JSON.stringify(data)}
function notifyCheckpoint(x,slot){
 x.notifiedSlots??=[];if(x.notifiedSlots.includes(slot))return;
 x.notifiedSlots.push(slot);persist();
 C.playTone(880,140);setTimeout(()=>C.playTone(1174,180),170);
 try{if(navigator.vibrate)navigator.vibrate([250,120,250])}catch{}
 try{if(typeof Notification!=='undefined'&&Notification.permission==='granted')new Notification('Engemon IT · Checkpoint Randômico',{body:'Valide o Ponto de validação técnica de '+x.loja+' em até 15 min.'})}catch{}
}
function currentShift(){
 if(token)return data.findIndex(x=>x.token===token);
 const mine=x=>norm(x.tecnico)===norm(techActor)&&(!techStore||norm(x.loja)===norm(techStore));
 const act=data.findIndex(x=>mine(x)&&x.entrada&&x.s===2);
 if(act>=0)return act;
 if(newShiftMode)return -1;
 const sched=data.findIndex(x=>mine(x)&&!x.entrada&&x.s<2&&x.date===today());
 if(sched>=0)return sched;
 return data.findIndex(x=>mine(x)&&x.date===today()&&x.entrada&&x.s===3);
}
function stopQrScanner(){
 if(qrScanTimer){clearInterval(qrScanTimer);qrScanTimer=null}
 if(qrStream){try{qrStream.getTracks().forEach(t=>t.stop())}catch{};qrStream=null}
}
function openQrScanner({title,store,shiftIdx,onValid}){
 stopQrScanner();
 const info={store};
 box.className='';
 const testBlock=isTest
  ?'<div class="qr-test"><small>Link Teste · simulação sem câmera física</small><div class="t-sub" style="margin:0"><button type="button" id="qrSimOk" class="dark">✓ [Teste] Simular QR válido ('+esc(info.store)+')</button><button type="button" id="qrSimBad">✕ [Teste] Simular QR de outra loja</button></div></div>'
  :'<p style="font-size:12px;color:var(--muted);margin-top:8px">Modo operação real: utilize apenas a câmera ao vivo apontada para o Ponto de validação técnica da loja.</p>';
 box.innerHTML=closeBtn+'<h2>'+esc(title)+'</h2><p style="margin:0 0 8px">Loja esperada: <b>'+esc(info.store)+'</b>. Aponte a câmera ao vivo para o Ponto de validação técnica da loja (não aceita foto da galeria).</p>'+
  '<div class="qr-cam"><video id="qrVideo" autoplay playsinline muted></video><div class="qr-frame"></div></div><canvas id="qrSnap" hidden></canvas>'+
  '<p id="qrCamState" style="font-size:12px;color:var(--muted);margin:4px 0">Iniciando câmera ao vivo…</p><p id="qrError" role="alert"></p>'+testBlock;
 box.onclose=stopQrScanner;
 box.showModal();
 let checking=false;const handle=async(raw,isManual=false)=>{if(checking)return;checking=true;
  if($('qrError'))$('qrError').textContent='';
  let res,canonical=raw;
  try{
   const verified=await Cloud.check(techActor,store,raw.trim().toUpperCase())
   techActor=verified.nome
   canonical=verified.payload||raw
   if(shiftIdx<0&&verified.turno){
    data=[verified.turno];snapshot=JSON.stringify(data)
    if(verified.turno.entrada){stopQrScanner();box.close();draw();return}
   }
   res={ok:true,store}
  }catch(err){res={ok:false,reason:'Confira o cadastro, o nome completo, a loja e o QR. '+err.message}}
  if(!res.ok){
   $('qrError').textContent=res.reason;
   markCheck('fraudBlock');
   if(shiftIdx>=0&&data[shiftIdx]){
    data[shiftIdx].fraudAlerts??=[];
    data[shiftIdx].fraudAlerts.unshift({at:new Date().toISOString(),reason:res.reason,payload:String(raw).slice(0,40)});
    data[shiftIdx].log.unshift('Tentativa bloqueada (QR): '+res.reason);
    persist();
   }
   C.playTone(220,180);
   setTimeout(()=>{checking=false},isManual?0:1200);
   return;
  }
  markCheck('qrValid');
  let snap='';
  try{
   const v=$('qrVideo'),c=$('qrSnap');
   if(v&&v.videoWidth&&c){c.width=160;c.height=Math.round(160*v.videoHeight/v.videoWidth);c.getContext('2d').drawImage(v,0,0,c.width,c.height);snap=c.toDataURL('image/jpeg',0.65)}
  }catch{}
  stopQrScanner();box.close();onValid({payload:canonical,verifiedAt:new Date().toISOString(),store:res.store,snap});
 };
 const manual=document.createElement('button');manual.type='button';manual.textContent='Digitar código verificador';manual.onclick=()=>{const value=prompt('Digite o código VERIFICADOR exibido abaixo do QR da loja (ou cole a leitura completa do QR)');if(value)handle(value,true)};box.append(manual)
 if(isTest){
  $('qrSimOk').onclick=()=>handle(C.storeQrPayload(info.store).payload,true);
  $('qrSimBad').onclick=()=>handle('SEP|LOJAFRAUDE|999999',true);
 }
 if(!isTest&&navigator.mediaDevices?.getUserMedia){
  navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}).then(stream=>{
   qrStream=stream;const v=$('qrVideo');if(!v){stopQrScanner();return}
   v.srcObject=stream;
   let det=null;
   if(typeof BarcodeDetector!=='undefined'){
    try{det=new BarcodeDetector({formats:['qr_code']})}catch{det=null}
   }
   if(det){
    $('qrCamState').textContent='Câmera ativa · aponte para o QR Code da loja.';
    qrScanTimer=setInterval(async()=>{if(!v.videoWidth||checking)return;try{const codes=await det.detect(v);if(codes.length)handle(codes[0].rawValue,false)}catch{}},350);
   }else if(typeof window.jsQR==='function'){
    $('qrCamState').textContent='Câmera ativa · aponte para o QR Code da loja.';
    const sc=document.createElement('canvas'),sctx=sc.getContext('2d',{willReadFrequently:true});
    qrScanTimer=setInterval(()=>{if(!v.videoWidth||checking||!sctx)return;try{const scale=Math.min(1,560/v.videoWidth),w=Math.max(1,Math.round(v.videoWidth*scale)),h=Math.max(1,Math.round(v.videoHeight*scale));sc.width=w;sc.height=h;sctx.drawImage(v,0,0,w,h);const img=sctx.getImageData(0,0,w,h);const code=window.jsQR(img.data,w,h,{inversionAttempts:'attemptBoth'});if(code&&code.data)handle(code.data,false)}catch{}},250);
   }else{
    $('qrCamState').textContent='Câmera ativa. Este navegador não possui leitor automático.'+(isTest?' Use os botões [Teste] abaixo.':' Use o botão abaixo para digitar o código verificador.');
   }
  }).catch(()=>{$('qrCamState').textContent='Câmera indisponível ou sem permissão.'+(isTest?' Use os botões [Teste] abaixo para homologar.':'')});
 }else{
  $('qrCamState').textContent='Câmera não suportada neste ambiente.'+(isTest?' Use os botões [Teste] abaixo.':'');
 }
}
function runSelfDiag(){
 const res=[];
 try{localStorage.setItem('sep_diag','1');localStorage.removeItem('sep_diag');res.push('✓ localStorage: disponível e gravável')}catch{res.push('✕ localStorage: indisponível')}
 const p=C.storeQrPayload('1960 - JK IGUATEMI'),svg=C.qrSvg(p.payload);
 res.push(svg.includes('viewBox="0 0 33 33"')&&C.verifyStoreQr(p.payload,'1960 - JK IGUATEMI').ok&&!C.verifyStoreQr('SEP|OUTRA|000000','1960 - JK IGUATEMI').ok?'✓ Motor QR + Anti-fraude: OK (SVG 25×25 e bloqueio ativo)':'✕ Motor QR + Anti-fraude: falha');
 res.push(navigator.mediaDevices?.getUserMedia?'✓ API de Câmera ao vivo: disponível':'⚠ API de Câmera ao vivo: indisponível neste navegador/origem');
 res.push(typeof BarcodeDetector!=='undefined'?'✓ Leitor nativo BarcodeDetector: disponível':typeof window.jsQR==='function'?'✓ Leitor QR (jsQR): disponível (fallback automático para Safari/iOS)':'⚠ Leitor automático de QR: indisponível');
 res.push(navigator.geolocation?'✓ API de Geolocalização (GPS): disponível':'⚠ Geolocalização: indisponível');
 res.push((window.AudioContext||window.webkitAudioContext)?'✓ Alerta sonoro (Web Audio): disponível':'⚠ Web Audio: indisponível');
 res.push(typeof Notification!=='undefined'?'✓ Notificações Push locais: '+Notification.permission:'⚠ Notificações: indisponíveis');
 const el=$('diagOut');if(el){el.hidden=false;el.innerHTML=res.map(r=>'<div>'+esc(r)+'</div>').join('')}
}
function grabGps(){
 if(!navigator.geolocation){
  if($('tGpsStatus')){$('tGpsStatus').style.color='var(--muted)';$('tGpsStatus').textContent='Sinal de GPS indisponível no momento.'}
  return;
 }
 if($('tGpsStatus')){$('tGpsStatus').style.color='var(--muted)';$('tGpsStatus').textContent='Obtendo localização…'}
 navigator.geolocation.getCurrentPosition(({coords:c})=>{
  techGps=c.latitude.toFixed(5)+', '+c.longitude.toFixed(5)+' (±'+Math.round(c.accuracy)+' m · '+fmtHm(Date.now())+')';
  if($('tGpsBtn'))$('tGpsBtn').textContent='📍 Atualizar GPS';
  if($('tGpsStatus')){$('tGpsStatus').style.color='var(--green)';$('tGpsStatus').innerHTML='✓ GPS capturado: <a target="_blank" rel="noreferrer" href="https://www.google.com/maps?q='+c.latitude+','+c.longitude+'">Ver mapa ↗</a> · ±'+Math.round(c.accuracy)+' m'}
 },()=>{if($('tGpsStatus')){$('tGpsStatus').style.color='var(--muted)';$('tGpsStatus').textContent='Sinal de GPS indisponível no momento.'}},{enableHighAccuracy:true,timeout:12000});
}
function techCheckin(idx,qrPayload,qrSnap){
 ;
 const loja=techStore||'',end=$('tEnd').value;
 if(!loja||!end)return alert('Informe a previsão de saída.');

 const now=Date.now(),hora=fmtHm(now),dt=today();
 if(hora===end)return alert('O horário de saída precisa ser diferente da chegada.');
 let startMs=Date.parse(dt+'T'+hora+':00-03:00'),endMs=Date.parse(dt+'T'+end+':00-03:00');
 if(endMs<=startMs)endMs+=86400000;
 const slots=C.makeRandomSlots(now,now+(endMs-startMs)),obs=$('tObs').value.trim(),hc={...techHealth};
 let x;
 if(idx<0){
  const schedIdx=isTest?-1:data.findIndex(v=>!v.entrada&&v.s<2&&v.date===dt&&norm(v.loja)===norm(loja)&&norm(v.tecnico)===norm(techActor));
  if(schedIdx>=0){x=data.splice(schedIdx,1)[0];data.unshift(x);idx=0}
 }
 if(idx>=0){
  x=data[idx];x.loja=loja;x.hora=hora;x.date=dt;x.end=end;x.s=2;x.randomSlots=slots;x.chamados??=[];x.marks??={};x.gpsCheckin=techGps||x.gpsCheckin||'';x.healthCheck=hc;x.qrCheckin={at:new Date(now).toISOString(),snap:qrSnap||''};
 }else{
  let id=(isTest?'TST-':'EXP-')+dt.slice(8)+dt.slice(5,7)+'-'+crypto.randomUUID().slice(0,8).toUpperCase();
  while(data.some(v=>v.id===id))id=(isTest?'TST-':'EXP-')+dt.slice(8)+dt.slice(5,7)+'-'+String(Math.floor(100+Math.random()*900));
  x={id,description:'Plantão presencial na loja '+loja,loja,servico:'Plantão em Loja',tecnico:techActor,tecnico_id:profile.id||C.matchesStore(loja).find(t=>norm(t.name)===norm(techActor))?.id||null,hora,date:dt,end,interval:0,s:2,visit:key(),token:key(),randomSlots:slots,chamados:[],marks:{},gpsCheckin:techGps||'',healthCheck:hc,qrCheckin:{at:new Date(now).toISOString(),snap:qrSnap||''},isTestShift:isTest,log:['Expediente aberto na loja '+loja+' · Ponto de validação técnica validado']};
  data.unshift(x);
 }
 const fails=healthItems.filter(([k])=>!hc[k]).map(([,lb])=>lb);
 const note=(obs||'Check-in presencial na loja')+(x.gpsCheckin?' · GPS: '+x.gpsCheckin:'')+(fails.length?' · Falhas Health Check: '+fails.join(', '):' · Health Check OK');
 if(!x.entrada){
  x.entrada=new Date(now).toISOString();
  C.queueCheckin(data,x,note,isTest);
  x.log.unshift('Check-in registrado · '+fmtHm(now));
 }
 if(fails.length){
  const call={id:'CH-01',hora,cat:'PDV',equip:'Abertura de Loja',desc:'Falha no Health Check de abertura: '+fails.join(', '),status:'Apoio Service Desk'};
  x.chamados.unshift(call);
  C.queueEvent(x,'ocorrencia.registrada',key(),{texto:'[Health Check] '+call.desc,chamado_loja:call});
  C.replyDraft(data,x,x.outbox.at(-1));
 }
 markCheck('checkin');
 techHealth={pdv:true,mobile:true,pinpad:true,wifi:true};newShiftMode=false;techGps='';pendingPhoto=null;persist();draw();flushOpenings();
}
function closeOpenPauses(x,nowIso){
 let closed=Boolean(x.pauseUntil||x.pauseStart);
 x.pauseUntil=null;x.pauseStart=null;
 if(x.pauses?.length){
  x.pauses.forEach(p=>{if(!p.fim){p.fim=nowIso;closed=true}});
 }
 return closed;
}
function confirmCheckpoint(i,qrPayload,qrSnap){
 ;
 const x=data[i],now=Date.now(),nowIso=new Date(now).toISOString(),slots=x.randomSlots||C.times(x).slots;

 const due=slots.filter(t=>t<=now&&!x.marks?.[t]);if(!due.length)return;
 x.marks??={};
 if(closeOpenPauses(x,nowIso))x.log.unshift('Retorno do intervalo confirmado (QR) · '+fmtHm(now));
 due.forEach(t=>{x.marks[t]={at:nowIso,qr:true,snap:qrSnap||''};x.log.unshift('Checkpoint randômico confirmado (QR) · '+fmtHm(t))});
 markCheck('checkpoint');persist();draw();
}
function startBreak(i,mins=90){
 const x=data[i],now=Date.now();
 if((x.randomSlots||[]).some(t=>t<=now&&!x.marks?.[t]))return alert('Confirme o checkpoint ativo antes de iniciar o intervalo.');
 closeOpenPauses(x,new Date(now).toISOString());
 x.pauseStart=now;x.pauseUntil=now+mins*60000;
 x.pauses??=[];x.pauses.push({inicio:new Date(now).toISOString(),previstoFim:new Date(x.pauseUntil).toISOString(),fim:null});
 const endMs=C.times(x).end,shiftMs=(mins+10)*60000;
 x.randomSlots=(x.randomSlots||[]).map(t=>t>now&&!x.marks?.[t]&&t<=x.pauseUntil+10*60000?Math.min(endMs-10*60000,t+shiftMs):t);
 x.log.unshift('Intervalo iniciado · retorno previsto às '+fmtHm(x.pauseUntil));
 markCheck('break');persist();draw();
}
function endBreak(i){
 const x=data[i],now=Date.now();
 closeOpenPauses(x,new Date(now).toISOString());
 x.log.unshift('Retorno do intervalo às '+fmtHm(now));persist();draw();
}
function triggerRandomTest(i){
 if(!isTest)return;
 const x=data[i],now=Date.now();x.randomSlots??=[];x.pauseUntil=null;
 const n=x.randomSlots.findIndex(t=>t>now&&!x.marks?.[t]);
 if(n>=0)x.randomSlots[n]=now;else x.randomSlots.push(now);
 x.randomSlots.sort((a,b)=>a-b);notifyCheckpoint(x,now);persist();draw();
}
function handlePhotoPick(file){
 if(!file||typeof FileReader==='undefined')return;
 const rd=new FileReader();
 rd.onload=()=>{
  const img=new Image();
  img.onload=()=>{
   const c=document.createElement('canvas'),scale=Math.min(1,320/Math.max(img.width,img.height));
   c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));
   c.getContext('2d').drawImage(img,0,0,c.width,c.height);
   const dataUrl=c.toDataURL('image/jpeg',0.7),hash=C.photoHash(dataUrl);
   const duplicate=data.some(v=>v.chamados?.some(ch=>ch.foto?.hash===hash));
   pendingPhoto={dataUrl,hash,duplicate};
   if($('tPhotoPreview'))$('tPhotoPreview').innerHTML='<img class="photo-thumb" src="'+dataUrl+'" alt="Evidência"><div><small>Hash '+hash+'</small>'+(duplicate?'<br><span class="fraud-badge">⚠ Foto repetida</span>':'')+'</div>';
  };
  img.src=rd.result;
 };
 rd.readAsDataURL(file);
}
function addStoreCall(i){
 const x=data[i],cat=$('tCat').value,equip=$('tEquip').value.trim(),desc=$('tDesc').value.trim(),status=$('tStatus').value;
 if(!desc||x.s!==2||!x.entrada)return alert('Descreva o chamado atendido.');
 x.chamados??=[];
 const foto=pendingPhoto?{...pendingPhoto}:null;
 const call={id:'CH-'+String(x.chamados.length+1).padStart(2,'0'),hora:fmtHm(Date.now()),cat,equip,desc,status,foto};
 x.chamados.unshift(call);
 C.queueEvent(x,'ocorrencia.registrada',key(),{texto:'['+cat+(equip?' · '+equip:'')+'] '+desc+' ('+status+')',chamado_loja:call});
 C.replyDraft(data,x,x.outbox.at(-1));
 x.log.unshift('Chamado '+call.id+' · '+cat+' · '+status);
 pendingPhoto=null;markCheck('call');persist();draw();
}
function resolveStoreCall(i,cid){
 const x=data[i],c=x.chamados?.find(v=>v.id===cid);if(!c)return;
 c.status='Resolvido em loja';x.log.unshift('Chamado '+c.id+' resolvido em loja');persist();draw();
}
function buildAutoSummary(i){
 const x=data[i],list=x.chamados||[];
 $('tSummary').value=list.length?list.map(c=>c.id+' ('+c.hora+') '+c.cat+(c.equip?' · '+c.equip:'')+': '+c.desc+' ['+c.status+']').join('\n'):'Plantão presencial na loja '+x.loja+' sem ocorrências críticas.';
 const open=list.filter(c=>c.status!=='Resolvido em loja');
 $('tPending').value=open.length?open.map(c=>c.id+' ('+c.cat+'): '+c.desc).join(' | '):'Nenhuma pendência.';
}
function techCheckout(i){
 const x=data[i],now=Date.now(),slots=x.randomSlots||C.times(x).slots;
 if(slots.some(t=>t<=now&&!x.marks?.[t]))return alert('Confirme o checkpoint randômico pendente antes de encerrar.');
 const resumo=$('tSummary').value.trim(),pendencias=$('tPending').value.trim();
 if(!resumo||!pendencias)return alert('Preencha o resumo e as pendências para finalizar.');
 x.s=3;x.saida=new Date(now).toISOString();x.report={resumo,pendencias};
 closeOpenPauses(x,x.saida);
 C.queueEvent(x,'relatorio.finalizado',x.visit+'-final',{assunto:'Relatório técnico | '+x.id+' | '+x.loja,relatorio:x.report,checkpoints:slots.map(t=>({previsto:new Date(t).toISOString(),registro:typeof x.marks?.[t]==='object'?x.marks[t].at:x.marks?.[t]||null,qr:!!x.marks?.[t]?.qr}))});
 C.replyDraft(data,x,x.outbox.find(e=>e.evento==='relatorio.finalizado'));
 x.log.unshift('Expediente encerrado · '+fmtHm(now));
 markCheck('checkout');persist();draw();
}
function renderTestDock(){
 if(!isTest)return '';
 const ch=getChecks();
 const steps=[
  ['checkin','1. Check-in + Health'],
  ['fraudBlock','2. Bloqueio QR inválido'],
  ['qrValid','3. Leitura QR válida'],
  ['break','4. Intervalo (1h30)'],
  ['checkpoint','5. Checkpoint QR'],
  ['checkout','6. Chamado + Check-out']
 ];
 const done=steps.filter(([k])=>ch[k]).length;
 return '<div class="test-dock"><div class="test-dock-hd"><strong>🧪 Link Test · Validador das Funções do Técnico</strong><span class="chip '+(done===6?'':'demo')+'">'+done+'/6 validadas</span></div>'+
  '<div class="test-steps">'+steps.map(([k,lb])=>'<div class="t-step'+(ch[k]?' ok':'')+'">'+(ch[k]?'✓':'○')+' '+lb+'</div>').join('')+'</div>'+
  '<div class="t-sub" style="margin:0"><button type="button" id="btnSelfDiag" class="dark">▶ Autodiagnóstico Rápido</button><button type="button" id="btnResetTest">↺ Resetar Turno de Teste</button></div>'+
  '<div id="diagOut" class="diag-out" hidden></div></div>';
}
function draw(){
 const idx=currentShift(),x=idx>=0?data[idx]:null,now=Date.now(),view=$('techView');
 if(token&&!x){view.innerHTML='<section class="t-card"><h2>Acesso indisponível</h2><p>Link individual inválido ou expirado para este navegador. Solicite um novo link ao Service Desk.</p></section>';return}
 if(token&&x)techActor=x.tecnico;
 const slots=x?(x.randomSlots||C.times(x).slots):[],due=x?slots.filter(t=>t<=now&&!x.marks?.[t]):[],done=x?slots.filter(t=>!!x.marks?.[t]):[];
 const onBreak=x&&x.s===2&&x.pauseUntil&&x.pauseUntil>now;
 const badge=!x||!x.entrada?'<em class="s0">Fora de expediente</em>':x.s===3?'<em class="s3">Expediente encerrado</em>':due.length?'<em class="s2">Checkpoint pendente</em>':onBreak?'<em class="s0">Em intervalo</em>':'<em class="s1">Em loja · '+esc(x.loja)+'</em>';
 const alertBtn=x&&x.s===2?'<button type="button" id="tAlertBtn" class="t-alert-btn'+(alertsEnabled?' on':'')+'">'+(alertsEnabled?'🔔 Alertas ativos':'🔔 Ativar alertas')+'</button>':'';
 let html=(previewMode?'<div class="preview-note"><strong>Prévia Engemon IT</strong> · Sem registro de expediente ou envio de chamados.</div>':'')+renderTestDock()+'<div class="t-bar"><div class="t-id"><small>'+(isTest?'Ambiente de teste do técnico':esc(x?.loja||techStore||'Atendimento em loja'))+'</small><strong>'+esc(techActor||'Técnico autenticado')+'</strong></div>'+alertBtn+badge+'</div>';
 if(!x||!x.entrada){

  html+='<section class="t-card"><div class="ch"><span class="mark"></span><h2>Check-in na loja</h2></div>'+
   '<p style="margin:0 0 12px;color:var(--muted)">Confira os equipamentos e escaneie o QR Code da loja para iniciar o expediente.</p>'+
   '<form id="tCheckinForm">'+
   '<div class="t-row"><label>Horário de chegada<input readonly value="'+fmtHm(now)+'"></label><label>Previsão de saída<input id="tEnd" type="time" required value="'+esc(x?.end||'22:00')+'"></label></div>'+
   '<small style="display:block;font-weight:700;color:var(--ink);margin-bottom:6px">Equipamentos · toque para indicar uma falha</small><div class="hc-grid">'+
   healthItems.map(([k,lb])=>'<button type="button" id="hc_'+k+'" class="hc-btn'+(techHealth[k]?'':' bad')+'">'+esc(lb)+'<span>'+(techHealth[k]?'✓ OK':'✕ Falha')+'</span></button>').join('')+
   '</div>'+
   '<label>Observação inicial (opcional)<input id="tObs" maxlength="200" placeholder="Ex.: Chegada no backstage / entrega de crachá"></label>'+
   '<button class="dark t-btn">Escanear QR e iniciar expediente</button></form></section>';
 }else if(x.s===3){
  const calls=x.chamados||[];
  html+='<div class="t-kpis"><div class="t-kpi"><small>Entrada</small><b>'+fmtHm(Date.parse(x.entrada))+'</b></div><div class="t-kpi"><small>Saída</small><b>'+(x.saida?fmtHm(Date.parse(x.saida)):'—')+'</b></div><div class="t-kpi ok"><small>Checkpoints QR</small><b>'+done.length+'</b></div><div class="t-kpi"><small>Chamados</small><b>'+calls.length+'</b></div></div>'+
   '<section class="t-card t-done"><div class="ch"><span class="mark ok"></span><h2>Expediente encerrado · '+esc(x.loja)+'</h2><span class="note">'+esc(x.id)+'</span></div>'+
   (x.report?'<p><b>Resumo</b><br>'+esc(x.report.resumo).replaceAll('\n','<br>')+'</p><p><b>Pendências</b><br>'+esc(x.report.pendencias)+'</p>':'')+
   (isTest?'<button type="button" class="dark t-btn" id="btnNewShift">Iniciar novo expediente de teste</button>':'')+'</section>';
 }else{
  const calls=x.chamados||[],resolved=calls.filter(c=>c.status==='Resolvido em loja').length;
  const cpBox=due.length
   ?'<div class="cp-alert"><h3>Checkpoint Randômico Ativo · '+fmtHm(due[0])+'</h3><p>'+(15-Math.floor((now-due[0])/60000)>0?'Escaneie o <b>Ponto de validação técnica de '+esc(x.loja)+'</b>. Prazo restante: <b>'+(15-Math.floor((now-due[0])/60000))+' min</b>.':'Checkpoint solicitado há <b>'+Math.floor((now-due[0])/60000)+' min</b>. Confirme agora.')+'</p><button type="button" class="cp-btn" id="btnCpQr">Escanear QR e Confirmar Presença</button></div>'
   :onBreak
    ?'<div class="cp-ok"><p><b>☕ Em intervalo</b> · Retorno previsto às <b>'+fmtHm(x.pauseUntil)+'</b>. Checkpoints suspensos.</p><div class="t-sub" style="margin:0"><button type="button" class="dark" id="btnEndBreak">Retomar Expediente na Loja</button></div></div>'
    :'<div class="cp-ok"><p>Nenhum checkpoint pendente agora. Solicitações por QR ocorrem em horários aleatórios até '+esc(x.end)+'.</p>'+(done.length?'<div class="cp-hist">'+done.map(t=>'<em class="s3">✓ QR '+fmtHm(t)+'</em>').join('')+'</div>':'<p style="color:var(--muted);font-size:12px">Nenhuma confirmação ainda neste turno.</p>')+'<div class="t-sub" style="margin:0"><button type="button" id="btnStartBreak">☕ Iniciar Intervalo (1h30)</button>'+(isTest?'<button type="button" id="btnSimCp">⚡ Simular alerta de checkpoint (teste)</button>':'')+'</div></div>';
  html+='<div class="t-kpis"><div class="t-kpi"><small>Entrada</small><b>'+fmtHm(Date.parse(x.entrada))+'</b></div><div class="t-kpi"><small>Saída prev.</small><b>'+esc(x.end||'—')+'</b></div><div class="t-kpi '+(due.length?'red':'ok')+'"><small>Checkpoints QR</small><b>'+done.length+'</b></div><div class="t-kpi"><small>Chamados</small><b>'+resolved+'/'+calls.length+'</b></div></div>'+
   '<section class="t-card"><div class="ch"><span class="mark'+(due.length?'':' ok')+'"></span><h2>Validações por QR Code</h2><span class="note">'+esc(x.loja)+'</span></div>'+cpBox+'</section>'+
   '<section class="t-card"><div class="ch"><span class="mark"></span><h2>Chamados da loja</h2><span class="note">'+calls.length+' no turno</span></div>'+
   '<form id="tCallForm"><div class="t-row"><label>Categoria<select id="tCat">'+techCats.map(c=>'<option>'+esc(c)+'</option>').join('')+'</select></label><label>Equipamento / Caixa<input id="tEquip" maxlength="60" placeholder="Ex.: PDV 02, Mobile 51"></label></div>'+
   '<label>Descrição do atendimento<textarea id="tDesc" rows="2" maxlength="1000" required placeholder="O que ocorreu e qual foi a solução aplicada"></textarea></label>'+
   '<div class="t-row"><label>Situação<select id="tStatus"><option value="Resolvido em loja">Resolvido em loja</option><option value="Apoio Service Desk">Solicitar apoio Service Desk</option></select></label>'+
   '<div><label style="margin-bottom:5px">Foto ao vivo (opcional)</label><div class="photo-box"><input id="tPhoto" type="file" accept="image/*" capture="environment" hidden><button type="button" id="btnPickPhoto">📷 Tirar / anexar foto</button></div></div></div>'+
   '<div id="tPhotoPreview" class="photo-box"></div><button class="dark t-btn">Registrar chamado</button></form>'+
   (calls.length?'<ul class="call-list">'+calls.map(c=>'<li class="call-item"><div class="call-top"><b>'+esc(c.id)+' · '+esc(c.hora)+' · '+esc(c.cat)+(c.equip?' · '+esc(c.equip):'')+'</b><em class="'+(c.status==='Resolvido em loja'?'s3':'s2')+' pill">'+esc(c.status)+'</em></div><p>'+esc(c.desc)+'</p>'+(c.foto?'<div class="photo-box" style="margin:8px 0 0"><img class="photo-thumb" src="'+esc(c.foto.dataUrl)+'" alt="Evidência"><div><small>Hash '+esc(c.foto.hash)+'</small>'+(c.foto.duplicate?'<br><span class="fraud-badge">⚠ Foto repetida</span>':'')+'</div></div>':'')+(c.status!=='Resolvido em loja'?'<button type="button" class="t-mini" data-res="'+esc(c.id)+'">Marcar como resolvido em loja</button>':'')+'</li>').join('')+'</ul>':'<p style="margin:12px 0 0;font-size:12.5px;color:var(--muted)">Nenhum chamado registrado ainda neste expediente.</p>')+'</section>'+
   '<section class="t-card"><details class="t-close" id="tCloseBox"><summary><span class="mark"></span>Encerramento do expediente</summary>'+
   '<p style="margin:0 0 10px;font-size:13px;color:var(--muted)">Entrada às '+fmtHm(Date.parse(x.entrada))+' · '+done.length+' checkpoint(s) QR · '+calls.length+' chamado(s).</p>'+
   '<div class="t-sub"><button type="button" id="btnAutoSum">Gerar resumo pelos chamados</button><button type="button" id="btnNoPend">Sem pendências</button></div>'+
   '<form id="tCheckoutForm"><label>Resumo do expediente<textarea id="tSummary" rows="3" required placeholder="Síntese das atividades realizadas"></textarea></label>'+
   '<label>Pendências<textarea id="tPending" rows="2" required placeholder="Descreva pendências ou clique em Sem pendências"></textarea></label>'+
   '<button class="dark t-btn">Encerrar expediente</button></form></details></section>';
 }
 view.innerHTML=html;
 if($('btnSelfDiag'))$('btnSelfDiag').onclick=runSelfDiag;
 if($('btnResetTest'))$('btnResetTest').onclick=resetTestSuite;
 if($('tAlertBtn'))$('tAlertBtn').onclick=()=>{alertsEnabled=true;C.playTone(880,100);if(typeof Notification!=='undefined'&&Notification.permission==='default')Notification.requestPermission().catch(()=>{});draw()};
 healthItems.forEach(([k,lb])=>{if($('hc_'+k))$('hc_'+k).onclick=()=>{techHealth[k]=!techHealth[k];$('hc_'+k).className='hc-btn'+(techHealth[k]?'':' bad');$('hc_'+k).innerHTML=esc(lb)+'<span>'+(techHealth[k]?'✓ OK':'✕ Falha')+'</span>'}});
 if($('tCheckinForm'))$('tCheckinForm').onsubmit=e=>{e.preventDefault();if(previewMode)return alert('Prévia visual. Nenhum expediente será iniciado.');const loja=x?.loja||techStore,end=$('tEnd').value;if(!loja||!end)return alert('Informe a previsão de saída.');openQrScanner({title:'Validar QR Code · Check-in',store:loja,shiftIdx:idx,onValid:q=>techCheckin(idx,q.payload,q.snap)})};
 if($('btnCpQr'))$('btnCpQr').onclick=()=>openQrScanner({title:'Checkpoint Randômico · Ponto de validação técnica',store:x.loja,shiftIdx:idx,onValid:q=>confirmCheckpoint(idx,q.payload,q.snap)});
 if($('btnStartBreak'))$('btnStartBreak').onclick=()=>startBreak(idx);
 if($('btnEndBreak'))$('btnEndBreak').onclick=()=>endBreak(idx);
 if($('btnSimCp'))$('btnSimCp').onclick=()=>triggerRandomTest(idx);
 if($('btnPickPhoto'))$('btnPickPhoto').onclick=()=>$('tPhoto').click();
 if($('tPhoto'))$('tPhoto').onchange=e=>{if(e.target.files?.[0])handlePhotoPick(e.target.files[0])};
 if($('tCallForm'))$('tCallForm').onsubmit=e=>{e.preventDefault();addStoreCall(idx)};
 if($('btnAutoSum'))$('btnAutoSum').onclick=()=>buildAutoSummary(idx);
 if($('btnNoPend'))$('btnNoPend').onclick=()=>{$('tPending').value='Nenhuma pendência.'};
 if($('tCheckoutForm'))$('tCheckoutForm').onsubmit=e=>{e.preventDefault();techCheckout(idx)};
 if($('btnNewShift'))$('btnNewShift').onclick=()=>{newShiftMode=true;techGps='';pendingPhoto=null;draw()};
 view.querySelectorAll('[data-res]').forEach(b=>b.onclick=()=>resolveStoreCall(idx,b.dataset.res));
}
const APP_VER=document.querySelector('meta[name="app-version"]')?.content||'';
let updatePending=false,lastVerCheck=0;
function isSafeToReload(){
 if(box.open||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return false;
 if($('tDesc')?.value.trim()||$('tSummary')?.value.trim()||$('tPending')?.value.trim()||pendingPhoto)return false;
 return true;
}
function applyAutoReload(targetVer){
 if(!isSafeToReload()){updatePending=true;return}
 try{
  if(sessionStorage.getItem('natal_reloaded_ver')===targetVer)return;
  sessionStorage.setItem('natal_reloaded_ver',targetVer);
 }catch{}
 location.reload();
}
async function checkAppUpdate(force=false){
 if(!APP_VER||previewMode)return;
 const now=Date.now();
 if(!force&&now-lastVerCheck<45000)return;
 lastVerCheck=now;
 try{
  const r=await fetch('version.json?t='+now,{cache:'no-store'});
  if(!r.ok)return;
  const info=await r.json();
  if(info?.v&&info.v!==APP_VER)applyAutoReload(info.v);
  else if(info?.v===APP_VER){updatePending=false;try{sessionStorage.removeItem('natal_reloaded_ver')}catch{}}
 }catch{}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkAppUpdate(true)});
setTimeout(()=>checkAppUpdate(true),15000);
setInterval(async()=>{
 const editing=['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName);
 if(!previewMode&&!box.open&&!editing){
  try{
   const fresh=await Cloud.refresh();
   if(fresh&&JSON.stringify(fresh)!==snapshot){data=fresh;snapshot=JSON.stringify(data)}
  }catch{}
 }
 if(updatePending)checkAppUpdate(true);
 else checkAppUpdate(false);
 const idx=currentShift();
 if(idx>=0&&data[idx].s===2){
  const now=Date.now();
  (data[idx].randomSlots||[]).forEach(t=>{if(t<=now&&!data[idx].marks?.[t])notifyCheckpoint(data[idx],t)});
  if(!box.open&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))draw();
 }
},30000);
draw();
});

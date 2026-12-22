
Cloud.start('tecnico',function(){
"use strict";
const C=window.SephoraCore,{$,esc,norm,fmtHm,today,key,techCats,healthItems}=C;
const params=new URLSearchParams(location.search);
const isTest=false;
const token='';
if(isTest){$('modeChip').textContent='LINK TESTE ATIVO';$('modeChip').className='chip demo'}

let data=C.loadShifts(),snapshot=JSON.stringify(data);
const profile=Cloud.techProfile()||{};
let techActor=profile.nome||'',newShiftMode=false,techGps='',alertsEnabled=false,pendingPhoto=null;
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
function persist(){if(previewMode)return;Cloud.save(data,snapshot);snapshot=JSON.stringify(data)}
function notifyCheckpoint(x,slot){
 if(previewMode)return;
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
let currentReader=null;
function stopQrScanner(){
 const r=currentReader;
 if(!r)return;
 currentReader=null;
 clearTimeout(r.waitCamera);clearTimeout(r.timer);clearTimeout(r.guide);clearTimeout(r.wait);
 r.stream?.getTracks().forEach(t=>t.stop());
 r.video.srcObject=null;
}
function qrFrame(video,canvas,ctx,mode){
 const vw=video.videoWidth,vh=video.videoHeight;
 const side=Math.min(vw,vh);
 const w=mode===0?vw:Math.round(side*(mode===1?1:0.76)),h=mode===0?vh:w;
 const scale=Math.min(1,(mode===0?620:520)/Math.max(w,h));
 const width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale));
 if(canvas.width!==width)canvas.width=width;
 if(canvas.height!==height)canvas.height=height;
 ctx.drawImage(video,(vw-w)/2,(vh-h)/2,w,h,0,0,width,height);
 const pixels=ctx.getImageData(0,0,width,height).data;
 if(mode===2){
  let sum=0;
  for(let i=0;i<pixels.length;i+=32)sum+=pixels[i+1];
  const avg=sum/Math.ceil(pixels.length/32);
  for(let i=0;i<pixels.length;i+=4){
   const grey=(pixels[i]+2*pixels[i+1]+pixels[i+2])/4;
   pixels[i]=pixels[i+1]=pixels[i+2]=(grey-avg)*1.65+128;
  }
 }
 return window.jsQR(pixels,width,height,{inversionAttempts:mode===2?'attemptBoth':'dontInvert'})?.data;
}
function openQrScanner({title,store,shiftIdx,onValid}){
 stopQrScanner();
 box.className='reader';
 box.innerHTML=closeBtn+'<h2>'+esc(title)+'</h2><p class="qr-store">'+esc(store)+'</p>'+
  '<div class="qr-cam" id="qrView"><video id="qrVideo" autoplay playsinline muted></video><div class="qr-frame"></div></div><canvas id="qrSnap" hidden></canvas>'+
  '<div id="qrTools"><button type="button" id="qrTorch" aria-pressed="false" hidden>Lanterna</button><button type="button" id="qrZoom" aria-pressed="false" hidden>Ampliar</button></div>'+
  '<p id="qrCamState" role="status">Abrindo a câmera…</p><p id="qrError" role="alert"></p>'+
  '<button id="qrManual" type="button">Digitar código verificador</button>'+
  '<form id="qrForm" hidden><label for="qrCode">Código verificador</label><p>Use o código exibido abaixo do QR da loja.</p>'+
  '<input id="qrCode" type="text" maxlength="96" required autocomplete="off" autocapitalize="characters" spellcheck="false">'+
  '<button class="dark" id="qrSubmit" type="submit">Validar código</button><button type="button" id="qrBack">Voltar à câmera</button></form>';
 const video=$('qrVideo'),state=$('qrCamState'),manual=$('qrManual'),form=$('qrForm'),input=$('qrCode'),error=$('qrError');
 const r=currentReader={video};
 const live=()=>currentReader===r&&box.open;
 const close=()=>{if(currentReader===r)stopQrScanner();if(box.open)box.close()};
 box.onclose=()=>{if(currentReader===r&&!box.open)stopQrScanner()};
 if(typeof box.showModal==='function')box.showModal();
 else{
  box.setAttribute('open','');box.open=true;
  box.close=()=>{box.removeAttribute('open');box.open=false;stopQrScanner()};
  box.querySelector('[data-close-dialog]').onclick=box.close;
 }
 let checking=false,typing=false,started=0,failed='',retryAfter=0;
 const guide=()=>{
  if(!live()||typing)return;
  const elapsed=Date.now()-started;
  if(!checking&&elapsed>=15000&&(!video.videoWidth||video.readyState<2))return showManual('A câmera não forneceu imagem.');
  if(!checking)state.textContent=elapsed>=15000?'Se preferir, digite o código abaixo do QR. A câmera continua ativa.':elapsed>=10000?'Afaste o celular um pouco, evite reflexos e mantenha o QR inteiro na moldura.':elapsed>=5000?'Leitura assistida · mantenha o celular firme e centralize o QR.':'Enquadre o QR inteiro na moldura e mantenha o celular firme.';
  if(elapsed>=15000)manual.classList.add('dark');
  else r.guide=setTimeout(guide,1000);
 };
 const showManual=reason=>{
  if(!live()||checking||typing)return;
  typing=true;
  clearTimeout(r.waitCamera);clearTimeout(r.timer);clearTimeout(r.guide);clearTimeout(r.wait);
  r.stream?.getTracks().forEach(t=>t.stop());r.stream=null;video.srcObject=null;
  $('qrView').hidden=$('qrTools').hidden=manual.hidden=true;
  form.hidden=false;state.textContent=reason||'';error.textContent='';
  if(!reason)input.focus();
 };
 manual.onclick=()=>showManual('');
 $('qrBack').onclick=()=>{close();openQrScanner({title,store,shiftIdx,onValid})};
 const handle=async(raw,isManual=false)=>{
  raw=String(raw||'').trim().toUpperCase();
  if(!live()||checking||typing!==isManual||!raw)return;
  if(!isManual&&(!raw.startsWith('SEP|')||(raw===failed&&Date.now()<retryAfter)))return;
  checking=true;
  manual.disabled=$('qrSubmit').disabled=true;
  error.textContent='';state.textContent='Validando a loja…';
  let verified;
  try{
   verified=await Cloud.check(techActor,store,raw);
  }catch(err){
   if(!live())return;
   failed=raw;retryAfter=Date.now()+10000;
   error.textContent='Não foi possível validar. '+err.message;
   state.textContent=isManual?'Confira o código e tente novamente.':'Confira o QR da loja ou digite o verificador.';
   if(shiftIdx>=0&&data[shiftIdx]&&/QR Code inválido/i.test(err.message)){
    const shift=data[shiftIdx];shift.fraudAlerts??=[];
    shift.fraudAlerts.unshift({at:new Date().toISOString(),reason:err.message});
    shift.log.unshift('Tentativa bloqueada (QR): '+err.message);persist();
   }
   checking=false;manual.disabled=$('qrSubmit').disabled=false;
   return;
  }
  if(!live())return;
  techActor=verified.nome;
  if(shiftIdx<0&&verified.turno){
   data=[verified.turno];snapshot=JSON.stringify(data);
   if(verified.turno.entrada){close();draw();return}
  }
  let snap='';
  try{
   const c=$('qrSnap');
   if(!isManual&&video.videoWidth&&c){c.width=160;c.height=Math.round(160*video.videoHeight/video.videoWidth);c.getContext('2d').drawImage(video,0,0,c.width,c.height);snap=c.toDataURL('image/jpeg',0.65)}
  }catch{}
  close();
  onValid({payload:verified.payload||raw,verifiedAt:new Date().toISOString(),store,snap});
 };
 form.onsubmit=e=>{e.preventDefault();if(input.value.trim())handle(input.value,true);else input.focus()};
 async function controls(track){
  if(!track?.getCapabilities||!track.applyConstraints)return;
  const cap=track.getCapabilities();
  const apply=opts=>track.applyConstraints({advanced:[opts]});
  if(cap.focusMode?.includes('continuous'))try{await apply({focusMode:'continuous'})}catch{}
  if(!live()||typing)return;
  function control(id,key,on,off,label,reset){
   const btn=$(id);btn.hidden=false;
   btn.onclick=async()=>{
    const active=btn.getAttribute('aria-pressed')!=='true';btn.disabled=true;
    try{
     await apply({[key]:active?on:off});
     btn.setAttribute('aria-pressed',String(active));btn.textContent=active?reset:label;
    }catch{btn.hidden=true}finally{btn.disabled=false}
   };
  }
  if(cap.torch)control('qrTorch','torch',true,false,'Lanterna','Apagar lanterna');
  const zoom=cap.zoom,base=track.getSettings?.().zoom||1;
  if(zoom?.max>base)control('qrZoom','zoom',Math.min(zoom.max,base*1.7),base,'Ampliar','Reduzir');
 }
 async function start(){
  if(!navigator.mediaDevices?.getUserMedia)return showManual('Câmera não disponível neste navegador.');
  const fallback='Sem acesso à câmera. Você pode validar pelo código da loja.';
  const constraints=[{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},{facingMode:'environment'},true];
  for(const videoOptions of constraints){
   let stream;
   try{stream=await navigator.mediaDevices.getUserMedia({video:videoOptions,audio:false})}
   catch(e){
    if(!live()||typing)return;
    if(/NotAllowed|Security|PermissionDenied/.test(e.name))return showManual(fallback);
    continue;
   }
   if(!live()||typing){stream.getTracks().forEach(t=>t.stop());return}
   r.stream=stream;break;
  }
  if(!r.stream)return showManual(fallback);
  video.muted=true;video.srcObject=r.stream;
  controls(r.stream.getVideoTracks()[0]).catch(()=>{});
  video.play()?.catch(()=>{if(!video.videoWidth)showManual(fallback)});
  let det=null,frame=0;
  try{if(typeof BarcodeDetector!=='undefined')det=new BarcodeDetector({formats:['qr_code']})}catch{}
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
  const canDecode=ctx&&typeof window.jsQR==='function';
  if(!det&&!canDecode)return showManual('Leitura automática indisponível.');
  started=Date.now();guide();
  const scan=async()=>{
   if(!live()||typing)return;
   const time=Date.now(),elapsed=time-started;
   if(!checking&&!document.hidden&&video.videoWidth&&video.videoHeight&&video.readyState>=2){
    let raw;
    const assisted=elapsed>=5000;
    if(det&&(!canDecode||!assisted||frame%3===0)){
     try{
      const hits=await Promise.race([det.detect(video),new Promise((_,reject)=>{r.wait=setTimeout(reject,1100)})]);
      raw=hits.find(h=>h.rawValue?.toUpperCase().startsWith('SEP|'))?.rawValue;
     }catch{det=null}
     finally{clearTimeout(r.wait)}
    }else if(canDecode){
     try{raw=qrFrame(video,canvas,ctx,assisted?frame%3:0)}catch{}
    }else return showManual('Leitura automática indisponível.');
    frame++;
    if(raw&&live()&&!typing)await handle(raw);
   }else if(!checking&&elapsed>15000&&!video.videoWidth)return showManual(fallback);
   if(live()&&!typing)r.timer=setTimeout(scan,Math.max(100,Math.min(500,Date.now()-time),320-(Date.now()-time)));
  };
  scan();
 }
 r.waitCamera=setTimeout(()=>{if(!r.stream)showManual('Câmera indisponível. Use o verificador da loja.')},15000);
 start().catch(()=>showManual('Use o código verificador da loja.'));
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
 return new Promise(resolve=>{
  if(previewMode||!navigator.geolocation)return resolve('');
  const timer=setTimeout(()=>resolve(''),13000);
  const finish=value=>{clearTimeout(timer);resolve(value)};
  try{navigator.geolocation.getCurrentPosition(({coords:c})=>{
   finish(c.latitude.toFixed(5)+', '+c.longitude.toFixed(5)+' (±'+Math.round(c.accuracy)+' m · '+fmtHm(Date.now())+')');
  },()=>finish(''),{enableHighAccuracy:true,timeout:12000,maximumAge:0})}catch{finish('')}
 });
}
function startPreview(){
 if(!previewMode||data.some(v=>v.s===2))return;
 const now=Date.now(),hc={...techHealth},failed=healthItems.filter(([k])=>!hc[k]).map(([,label])=>label);
 const calls=failed.length?[{id:'CH-01',hora:fmtHm(now),cat:'PDV',equip:'Abertura de Loja',desc:'Falha no Health Check de abertura: '+failed.join(', '),status:'Apoio Service Desk'}]:[];
 data=[{id:'PRÉVIA',isTestShift:true,loja:techStore,tecnico:techActor,date:today(),s:2,entrada:new Date(now).toISOString(),healthCheck:hc,obs:$('tObs').value.trim(),randomSlots:[],marks:{},chamados:calls,log:[]}];
 newShiftMode=false;draw();
}
function techCheckin(idx,qrPayload,qrSnap,now=Date.now()){
 if(previewMode)return;
 ;
 const loja=techStore||'';
 if(!loja)return alert('Confira a loja vinculada.');

 const hora=fmtHm(now),dt=new Date(now-10800000).toISOString().slice(0,10);
 const end=data[idx]?.end||data.find(v=>!v.entrada&&v.s<2&&v.date===dt&&norm(v.loja)===norm(loja)&&norm(v.tecnico)===norm(techActor))?.end||'23:00';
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
  if(!previewMode)C.queueCheckin(data,x,note,isTest);
  x.log.unshift('Check-in registrado · '+fmtHm(now));
 }
 if(fails.length){
  const call={id:'CH-01',hora,cat:'PDV',equip:'Abertura de Loja',desc:'Falha no Health Check de abertura: '+fails.join(', '),status:'Apoio Service Desk'};
  x.chamados.unshift(call);
  if(!previewMode)C.queueEvent(x,'ocorrencia.registrada',key(),{texto:'[Health Check] '+call.desc,chamado_loja:call});
  if(!previewMode)C.replyDraft(data,x,x.outbox.at(-1));
 }
 markCheck('checkin');
 techHealth={pdv:true,mobile:true,pinpad:true,wifi:true};newShiftMode=false;techGps='';pendingPhoto=null;persist();draw();flushOpenings();
}
function confirmCheckpoint(i,qrPayload,qrSnap){
 ;
 const x=data[i],now=Date.now(),nowIso=new Date(now).toISOString(),slots=x.randomSlots||C.times(x).slots;

 const due=slots.filter(t=>t<=now&&!x.marks?.[t]);if(!due.length)return;
 x.marks??={};
 due.forEach(t=>{x.marks[t]={at:nowIso,qr:true,snap:qrSnap||''};x.log.unshift('Checkpoint randômico confirmado (QR) · '+fmtHm(t))});
 markCheck('checkpoint');persist();draw();
}
function triggerRandomTest(i){
 if(!isTest&&!previewMode)return;
 const x=data[i],now=Date.now();x.randomSlots??=[];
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
 const num=Math.max(0,...[...x.chamados,...(x.chamadosExcluidos||[])].map(c=>+String(c.id).replace(/\D/g,'')||0))+1;
 const call={id:'CH-'+String(num).padStart(2,'0'),hora:fmtHm(Date.now()),cat,equip,desc,status,foto};
 x.chamados.unshift(call);
 if(!previewMode)C.queueEvent(x,'ocorrencia.registrada',key(),{texto:'['+cat+(equip?' · '+equip:'')+'] '+desc+' ('+status+')',chamado_loja:call});
 if(!previewMode)C.replyDraft(data,x,x.outbox.at(-1));
 x.log.unshift('Chamado '+call.id+' · '+cat+' · '+status);
 pendingPhoto=null;markCheck('call');persist();draw();
}
function resolveStoreCall(i,cid){
 const x=data[i],c=x.chamados?.find(v=>v.id===cid);if(!c)return;
 c.status='Resolvido em loja';x.log.unshift('Chamado '+c.id+' resolvido em loja');persist();draw();
}
function salvarChamado(i,cid,novo){
 const x=data[i],c=x?.chamados?.find(v=>v.id===cid);if(!c)return;
 if(!Object.keys(novo).some(k=>novo[k]!==c[k]))return;
 Object.assign(c,novo);x.log.unshift('Chamado '+cid+' editado pelo técnico · '+fmtHm(Date.now()));persist();draw();
}
function editarChamado(i,cid){
 const x=data[i],c=x?.chamados?.find(v=>v.id===cid);if(!c)return;
 const opcoes=(lista,atual)=>lista.map(o=>'<option'+(o===atual?' selected':'')+'>'+esc(o)+'</option>').join('');
 box.onclose=null;box.className='';
 box.innerHTML=closeBtn+'<h2>Editar '+esc(c.id)+'</h2><form id="edForm"><label>Categoria<select id="edCat">'+opcoes(techCats.includes(c.cat)?techCats:[c.cat,...techCats],c.cat)+'</select></label>'+
  '<label>Equipamento / Caixa<input id="edEquip" maxlength="60" value="'+esc(c.equip||'')+'"></label>'+
  '<label>Descrição do atendimento<textarea id="edDesc" rows="4" maxlength="1000" required>'+esc(c.desc)+'</textarea></label>'+
  '<label>Situação<select id="edStatus"><option value="Resolvido em loja"'+(c.status==='Resolvido em loja'?' selected':'')+'>Resolvido em loja</option><option value="Apoio Service Desk"'+(c.status!=='Resolvido em loja'?' selected':'')+'>Solicitar apoio Service Desk</option></select></label>'+
  '<button class="dark t-btn">Salvar alterações</button></form>';
 if(box.showModal)box.showModal();
 $('edForm').onsubmit=e=>{e.preventDefault();const desc=$('edDesc').value.trim();if(!desc)return alert('Descreva o chamado atendido.');
  const novo={cat:$('edCat').value,equip:$('edEquip').value.trim(),desc,status:$('edStatus').value};
  if(box.close)box.close();salvarChamado(i,cid,novo)};
}
function buildAutoSummary(i){
 const x=data[i],list=x.chamados||[];
 $('tSummary').value=list.length?list.map(c=>c.cat+(c.equip?' ('+c.equip+')':'')+': '+String(c.desc).replace(/[.\s]+$/,'')+'. '+(c.status==='Resolvido em loja'?'Resolvido em loja.':'Aguardando apoio do Service Desk.')).join('\n'):'Plantão presencial na loja '+x.loja+' sem ocorrências críticas.';
 const open=list.filter(c=>c.status!=='Resolvido em loja');
 $('tPending').value=open.length?open.map(c=>c.id+' ('+c.cat+'): '+c.desc).join(' | '):'Nenhuma pendência.';
}
function techCheckout(i){
 const x=data[i],now=Date.now();
 const resumo=$('tSummary').value.trim(),pendencias=$('tPending').value.trim();
 if(!resumo||!pendencias)return alert('Preencha o resumo e as pendências para finalizar.');
 const responsavel=($('tRespNome').value||'').trim(),cargo=($('tRespCargo').value||'').trim();
 if(!previewMode&&(!responsavel||!cargo))return alert('Informe o nome e o cargo do responsável da loja.');
 const series={};$('techView').querySelectorAll('[data-serie]').forEach(e=>{if(e.value.trim())series[e.dataset.serie]=e.value.trim()});
 conferirRat({...x,s:3,saida:x.saidaOriginal||new Date(now).toISOString(),report:{resumo,pendencias,responsavel,cargo,series}});
}
async function reabrirExpediente(i){
 const x=data[i];if(!x)return;
 if(previewMode){x.saidaOriginal=x.saidaOriginal||x.saida;x.s=2;delete x.saida;draw();return}
 if(!confirm('Reabrir o expediente para completar a RAT?'))return;
 try{data=await Cloud.reabrir();snapshot=JSON.stringify(data);draw()}
 catch(e){alert('Não foi possível reabrir. '+e.message)}
}
function campoAssinatura(id){
 const c=$(id),g=c.getContext&&c.getContext('2d');let desenhando=false;c.assinado=false;
 if(!g)return c;
 const ponto=e=>{const r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};
 g.lineWidth=2.5;g.lineCap='round';g.strokeStyle='#000';
 c.onpointerdown=e=>{e.preventDefault();desenhando=true;c.setPointerCapture(e.pointerId);g.beginPath();g.moveTo(...ponto(e))};
 c.onpointermove=e=>{if(!desenhando)return;g.lineTo(...ponto(e));g.stroke();c.assinado=true};
 c.onpointerup=c.onpointercancel=()=>{desenhando=false};
 c.limpar=()=>{g.clearRect(0,0,c.width,c.height);c.assinado=false};
 return c;
}
function conferirRat(rascunho){
 const quadro=(id,titulo)=>'<p style="margin:14px 0 4px;font-weight:700">'+titulo+'</p><canvas id="'+id+'" width="360" height="130" style="width:100%;max-width:420px;border:1px dashed #555;border-radius:8px;background:#fff;touch-action:none"></canvas><br><button type="button" id="'+id+'Limpar">Limpar</button>';
 box.onclose=null;box.className='';
 box.innerHTML=closeBtn+'<h2>Conferir a RAT</h2><p style="font-size:13px;color:var(--muted)">Mostre ao responsável da loja. Depois das duas assinaturas, confirme.</p>'+
  '<div id="ratMoldura" style="overflow:hidden;border:1px solid var(--line)"><iframe id="ratQuadro" title="Relatório de atendimento técnico" style="width:720px;height:1060px;border:0;transform-origin:0 0;display:block"></iframe></div>'+
  quadro('assLoja','Assinatura do responsável da loja')+quadro('assTec','Assinatura do técnico')+
  '<div class="t-sub" style="margin:16px 0 0"><button type="button" id="ratVoltar">Voltar e corrigir</button><button type="button" id="ratOk" class="dark">Confirmar e encerrar</button></div>';
 if(box.showModal)box.showModal();
 const quadroRat=$('ratQuadro'),moldura=$('ratMoldura');
 quadroRat.srcdoc=RAT.html([rascunho],[],{semCpf:true});
 const escala=Math.min(1,(moldura.clientWidth||720)/720);
 quadroRat.style.transform='scale('+escala+')';moldura.style.height=Math.ceil(1060*escala)+'px';
 const loja=campoAssinatura('assLoja'),tec=campoAssinatura('assTec');
 $('assLojaLimpar').onclick=()=>loja.limpar&&loja.limpar();$('assTecLimpar').onclick=()=>tec.limpar&&tec.limpar();
 $('ratVoltar').onclick=()=>box.close();
 $('ratOk').onclick=()=>{
  if(!previewMode&&(!loja.assinado||!tec.assinado))return alert('Faltam as assinaturas do responsável da loja e do técnico.');
  if(loja.assinado)rascunho.report.assinaturaLoja=loja.toDataURL('image/png');
  if(tec.assinado)rascunho.report.assinaturaTecnico=tec.toDataURL('image/png');
  if(box.close)box.close();
  finalizarAtendimento(rascunho);
 };
}
function finalizarAtendimento(rascunho){
 const x=data.find(v=>v.visit?v.visit===rascunho.visit:v.id===rascunho.id);if(!x||x.s===3)return;
 x.s=3;x.saida=rascunho.saida;x.report=rascunho.report;
 const slots=C.times(x).slots,{resumo,pendencias,responsavel,cargo}=x.report;
 // o evento leva o texto do relatório, sem as imagens de assinatura
 if(!previewMode)C.queueEvent(x,'relatorio.finalizado',x.visit+'-final',{assunto:'Relatório técnico | '+x.id+' | '+x.loja,relatorio:{resumo,pendencias,responsavel,cargo},checkpoints:slots.map(t=>({previsto:new Date(t).toISOString(),registro:typeof x.marks?.[t]==='object'?x.marks[t].at:x.marks?.[t]||null,qr:!!x.marks?.[t]?.qr}))});
 if(!previewMode)C.replyDraft(data,x,x.outbox.find(e=>e.evento==='relatorio.finalizado'));
 x.log.unshift('Expediente encerrado · '+fmtHm(Date.parse(x.saida)));
 markCheck('checkout');persist();draw();
}
function renderTestDock(){
 if(!isTest)return '';
 const ch=getChecks();
 const steps=[
  ['checkin','1. Check-in + Health'],
  ['fraudBlock','2. Bloqueio QR inválido'],
  ['qrValid','3. Leitura QR válida'],
  ['checkout','4. Chamado + Check-out']
 ];
 const done=steps.filter(([k])=>ch[k]).length;
 return '<div class="test-dock"><div class="test-dock-hd"><strong>🧪 Link Test · Validador das Funções do Técnico</strong><span class="chip '+(done===steps.length?'':'demo')+'">'+done+'/'+steps.length+' validadas</span></div>'+
  '<div class="test-steps">'+steps.map(([k,lb])=>'<div class="t-step'+(ch[k]?' ok':'')+'">'+(ch[k]?'✓':'○')+' '+lb+'</div>').join('')+'</div>'+
  '<div class="t-sub" style="margin:0"><button type="button" id="btnSelfDiag" class="dark">▶ Autodiagnóstico Rápido</button><button type="button" id="btnResetTest">↺ Resetar Turno de Teste</button></div>'+
  '<div id="diagOut" class="diag-out" hidden></div></div>';
}
function draw(){
 const idx=currentShift(),x=idx>=0?data[idx]:null,now=Date.now(),view=$('techView');
 if(token&&!x){view.innerHTML='<section class="t-card"><h2>Acesso indisponível</h2><p>Link individual inválido ou expirado para este navegador. Solicite um novo link ao Service Desk.</p></section>';return}
 if(token&&x)techActor=x.tecnico;
 const badge=!x||!x.entrada?'<em class="s0">Aguardando início</em>':x.s===3?'<em class="s3">Expediente encerrado</em>':'<em class="s1">Em loja · '+esc(x.loja)+'</em>';
 let html=(previewMode?'<div class="preview-note"><strong>Prévia Engemon IT</strong> · Simulação local. Nada será enviado ao Sensr. Ao recarregar a página, os dados serão apagados.</div>':'')+renderTestDock()+'<div class="t-bar"><div class="t-id"><small>'+(isTest?'Ambiente de teste do técnico':esc(x?.loja||techStore||'Atendimento em loja'))+'</small><strong>'+esc(techActor||'Técnico autenticado')+'</strong></div>'+badge+'</div>';
 if(!x||!x.entrada){

  html+='<section class="t-card"><div class="ch"><span class="mark"></span><h2>Check-in em loja</h2></div>'+
   '<p style="margin:0 0 12px;color:var(--muted)">'+(previewMode?'Confira os equipamentos e avance para simular o atendimento.':'Confira os equipamentos e escaneie o QR Code da loja para iniciar o atendimento.')+'</p>'+
   '<form id="tCheckinForm">'+
   '<small style="display:block;font-weight:700;color:var(--ink);margin-bottom:6px">Equipamentos · toque para indicar uma falha</small><div class="hc-grid">'+
   healthItems.map(([k,lb])=>'<button type="button" id="hc_'+k+'" class="hc-btn'+(techHealth[k]?'':' bad')+'">'+esc(lb)+'<span>'+(techHealth[k]?'✓ OK':'✕ Falha')+'</span></button>').join('')+
   '</div>'+
   '<label>Observação inicial (opcional)<input id="tObs" maxlength="200"></label>'+
   '<p id="tGpsStatus" role="status" style="font-size:12px;color:var(--muted)">'+(previewMode?'GPS desativado na prévia.':'Ao validar o QR, o portal solicitará sua localização.')+'</p>'+
   '<button class="dark t-btn">'+(previewMode?'Avançar para o atendimento':'Escanear QR Code')+'</button></form></section>';
 }else if(x.s===3){
  const calls=x.chamados||[];
  html+='<div class="t-kpis"><div class="t-kpi"><small>Chamados</small><b>'+calls.length+'</b></div></div>'+
   '<section class="t-card t-done"><div class="ch"><span class="mark ok"></span><h2>Atendimento encerrado · '+esc(x.loja)+'</h2><span class="note">'+esc(x.id)+'</span></div>'+
   (x.report?'<p><b>Resumo</b><br>'+esc(x.report.resumo).replaceAll('\n','<br>')+'</p><p><b>Pendências</b><br>'+esc(x.report.pendencias)+'</p>':'')+
   '<button type="button" class="dark t-btn" id="btnReabrir">Reabrir expediente e gerar a RAT</button>'+
    ((isTest||previewMode)?'<button type="button" class="dark t-btn" id="btnNewShift">Reiniciar simulação</button>':'')+'</section>';
 }else{
  const calls=x.chamados||[],resolved=calls.filter(c=>c.status==='Resolvido em loja').length;
  html+='<div class="t-kpis"><div class="t-kpi"><small>Chamados</small><b>'+resolved+'/'+calls.length+'</b></div></div>'+
   '<section class="t-card"><div class="ch"><span class="mark"></span><h2>Chamados da loja</h2><span class="note">'+calls.length+' no turno</span></div>'+
   '<form id="tCallForm"><div class="t-row"><label>Categoria<select id="tCat">'+techCats.map(c=>'<option>'+esc(c)+'</option>').join('')+'</select></label><label>Equipamento / Caixa<input id="tEquip" maxlength="60" placeholder="Ex.: PDV 02, Mobile 51"></label></div>'+
   '<label>Descrição do atendimento<textarea id="tDesc" rows="2" maxlength="1000" required placeholder="O que ocorreu e qual foi a solução aplicada"></textarea></label>'+
   '<div class="t-row"><label>Situação<select id="tStatus"><option value="Resolvido em loja">Resolvido em loja</option><option value="Apoio Service Desk">Solicitar apoio Service Desk</option></select></label>'+
   '<div><label style="margin-bottom:5px">Foto ao vivo (opcional)</label><div class="photo-box"><input id="tPhoto" type="file" accept="image/*" capture="environment" hidden><button type="button" id="btnPickPhoto">📷 Tirar / anexar foto</button></div></div></div>'+
   '<div id="tPhotoPreview" class="photo-box"></div><button class="dark t-btn">Registrar chamado</button></form>'+
   (calls.length?'<ul class="call-list">'+calls.map(c=>'<li class="call-item"><div class="call-top"><b>'+esc(c.id)+' · '+esc(c.cat)+(c.equip?' · '+esc(c.equip):'')+'</b><span style="margin-left:auto">'+C.seletorStatus(c,idx)+'</span></div><p>'+esc(c.desc)+'</p>'+(c.foto?'<div class="photo-box" style="margin:8px 0 0"><img class="photo-thumb" src="'+esc(c.foto.dataUrl)+'" alt="Evidência"><div><small>Hash '+esc(c.foto.hash)+'</small>'+(c.foto.duplicate?'<br><span class="fraud-badge">⚠ Foto repetida</span>':'')+'</div></div>':'')+'<button type="button" class="t-mini" data-edit="'+esc(c.id)+'">✎ Editar</button></li>').join('')+'</ul>':'<p style="margin:12px 0 0;font-size:12.5px;color:var(--muted)">Nenhum chamado registrado ainda neste expediente.</p>')+'</section>'+
   '<section class="t-card"><div class="ch"><span class="mark"></span><h2>Finalizar Atendimento / Check-out</h2></div>'+
   '<p style="margin:0 0 10px;font-size:13px;color:var(--muted)">'+calls.length+' chamado(s).</p>'+
   '<div class="t-sub"><button type="button" id="btnAutoSum">Gerar resumo pelos chamados</button><button type="button" id="btnNoPend">Sem pendências</button></div>'+
   '<form id="tCheckoutForm"><label>Resumo do atendimento<textarea id="tSummary" rows="3" required placeholder="Síntese das atividades realizadas"></textarea></label>'+
   '<label>Pendências<textarea id="tPending" rows="2" required placeholder="Descreva pendências ou clique em Sem pendências"></textarea></label>'+
    '<div class="t-row"><label>Responsável da loja (gerente ou supervisor)<input id="tRespNome" maxlength="80" placeholder="Nome completo"></label><label>Cargo<input id="tRespCargo" maxlength="40" placeholder="Ex.: Supervisora"></label></div>'+
   [...new Set(calls.map(c=>c.equip).filter(Boolean))].map(e=>'<label>Nº de série / Patrimônio (opcional)<input maxlength="40" placeholder="'+esc(e)+'" data-serie="'+esc(e)+'"></label>').join('')+
    '<button class="dark t-btn">Conferir RAT e assinar</button></form></section>';
 }
 view.innerHTML=html;
 if($('btnSelfDiag'))$('btnSelfDiag').onclick=runSelfDiag;
 if($('btnResetTest'))$('btnResetTest').onclick=resetTestSuite;
 if($('tAlertBtn'))$('tAlertBtn').onclick=()=>{alertsEnabled=true;C.playTone(880,100);if(typeof Notification!=='undefined'&&Notification.permission==='default')Notification.requestPermission().catch(()=>{});draw()};
 healthItems.forEach(([k,lb])=>{if($('hc_'+k))$('hc_'+k).onclick=()=>{techHealth[k]=!techHealth[k];$('hc_'+k).className='hc-btn'+(techHealth[k]?'':' bad');$('hc_'+k).innerHTML=esc(lb)+'<span>'+(techHealth[k]?'✓ OK':'✕ Falha')+'</span>'}});
 if($('tCheckinForm'))$('tCheckinForm').onsubmit=e=>{e.preventDefault();if(previewMode)return startPreview();const loja=x?.loja||techStore;if(!loja)return alert('Confira a loja vinculada.');openQrScanner({title:'Validar QR Code da loja',store:loja,shiftIdx:idx,onValid:async q=>{
 const start=Date.now(),btn=e.target.querySelector('.t-btn');
 gpsPending=true;btn.disabled=true;
 $('tGpsStatus').textContent='Obtendo localização…';
 try{techGps=await grabGps();techCheckin(idx,q.payload,q.snap,start)}
 finally{gpsPending=false;btn.disabled=false}
}})};
 if($('btnCpQr'))$('btnCpQr').onclick=()=>previewMode?confirmCheckpoint(idx,'',''):openQrScanner({title:'Checkpoint Randômico · Ponto de validação técnica',store:x.loja,shiftIdx:idx,onValid:q=>confirmCheckpoint(idx,q.payload,q.snap)});
 if($('btnSimCp'))$('btnSimCp').onclick=()=>triggerRandomTest(idx);
 if($('btnPickPhoto'))$('btnPickPhoto').onclick=()=>$('tPhoto').click();
 if($('tPhoto'))$('tPhoto').onchange=e=>{if(e.target.files?.[0])handlePhotoPick(e.target.files[0])};
 if($('tCallForm'))$('tCallForm').onsubmit=e=>{e.preventDefault();addStoreCall(idx)};
 if($('btnAutoSum'))$('btnAutoSum').onclick=()=>buildAutoSummary(idx);
 if($('btnNoPend'))$('btnNoPend').onclick=()=>{$('tPending').value='Nenhuma pendência.'};
 if($('tSummary'))$('tSummary').onfocus=()=>{if(!$('tSummary').value)buildAutoSummary(idx)};
 const anterior=idx>=0&&data[idx].s===2?data[idx].report:null;
 if(anterior&&$('tSummary')){$('tSummary').value=anterior.resumo||'';$('tPending').value=anterior.pendencias||'';$('tRespNome').value=anterior.responsavel||'';$('tRespCargo').value=anterior.cargo||''}
 if($('tCheckoutForm'))$('tCheckoutForm').onsubmit=e=>{e.preventDefault();techCheckout(idx)};
 if($('btnReabrir'))$('btnReabrir').onclick=()=>reabrirExpediente(idx);
 if($('btnNewShift'))$('btnNewShift').onclick=()=>{if(previewMode)data=[];newShiftMode=true;techGps='';pendingPhoto=null;draw()};
 view.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>editarChamado(idx,b.dataset.edit));
 view.querySelectorAll('select[data-st]').forEach(e=>e.onchange=()=>{const cid=e.dataset.st,v=e.value;e.blur();salvarChamado(idx,cid,{status:v})});
}
let gpsPending=false;
const APP_VER=document.querySelector('meta[name="app-version"]')?.content||'';
let updatePending=false,lastVerCheck=0;
function isSafeToReload(){
 if(gpsPending||box.open||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return false;
 if($('tObs')?.value.trim()||$('tDesc')?.value.trim()||$('tSummary')?.value.trim()||$('tPending')?.value.trim()||$('tRespNome')?.value.trim()||$('tRespCargo')?.value.trim()||pendingPhoto)return false;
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
 if(previewMode)return;
 const editing=['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName);
 if(!previewMode&&!gpsPending&&!box.open&&!editing){
  try{
   const fresh=await Cloud.refresh();
   if(fresh&&JSON.stringify(fresh)!==snapshot){data=fresh;snapshot=JSON.stringify(data);if(isSafeToReload())draw()}
  }catch{}
 }
 if(updatePending)checkAppUpdate(true);
 else checkAppUpdate(false);
 const idx=currentShift();
 if(idx>=0&&data[idx].s===2){
  const now=Date.now();
  C.times(data[idx]).slots.forEach(t=>{if(t<=now&&!data[idx].marks?.[t])notifyCheckpoint(data[idx],t)});
 }
},30000);
draw();
});

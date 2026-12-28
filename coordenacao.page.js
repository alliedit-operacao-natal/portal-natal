
Cloud.start('coordenacao',function(){
"use strict";
const Auth=window.AuthGate,C=window.SephoraCore,{$,esc,norm,digits,phoneFmt,cpfFmt,fmtHm,today,key}=C;
const ROLE='coordenacao',PAGES=['Operação ao vivo','Lista de presença','Alertas','Chamados das lojas','Técnicos','Pontos de validação','Histórico de técnicos','Dashboard','One Page'];
const box=$('box'),closeBtn='<button style="float:right" data-close-dialog>Fechar</button>';
let data=[],snapshot='',page=0,f=-1,sdNotice='',diaFiltro='';// vazio = dia de hoje, inclusive após a virada da meia-noite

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
function editarChamado(i,cid){
 const x=data[i],c=x?.chamados?.find(v=>v.id===cid);if(!c)return;
 const cats=C.techCats.includes(c.cat)?C.techCats:[c.cat,...C.techCats];
 box.className='';
 box.innerHTML=closeBtn+'<h2>Editar '+esc(c.id)+'</h2><p>'+esc(x.loja)+' · '+esc(x.tecnico)+'</p><form id="edForm"><label>Categoria<select id="edCat">'+cats.map(o=>'<option'+(o===c.cat?' selected':'')+'>'+esc(o)+'</option>').join('')+'</select></label>'+
  '<label>Equipamento / Caixa<input id="edEquip" maxlength="60" value="'+esc(c.equip||'')+'"></label>'+
  '<label>Descrição do atendimento<textarea id="edDesc" rows="4" maxlength="1000" required>'+esc(c.desc)+'</textarea></label>'+
  '<label>Situação<select id="edStatus">'+['Resolvido em loja','Apoio Service Desk'].map(o=>'<option'+(o===c.status?' selected':'')+'>'+o+'</option>').join('')+'</select></label>'+
  '<div class="sd-actions"><button type="submit" class="dark">Salvar alterações</button></div></form>';
 box.showModal();
 $('edForm').onsubmit=e=>{
  e.preventDefault();const desc=$('edDesc').value.trim();if(!desc)return alert('Descreva o chamado atendido.');
  Object.assign(c,{cat:$('edCat').value,equip:$('edEquip').value.trim(),desc,status:$('edStatus').value});
  x.log.unshift('Chamado '+cid+' editado pela Coordenação · '+fmtHm(Date.now()));box.close();persist();draw();
 };
}
// o chamado sai das listas e contagens, mas fica guardado no plantão
function excluirChamado(i,cid){
 const x=data[i],c=x?.chamados?.find(v=>v.id===cid);if(!c)return;
 if(!confirm('Excluir o chamado '+cid+' de '+x.tecnico+' ('+x.loja+')?\n\n"'+String(c.desc).slice(0,160)+'"\n\nSe já foi enviado ao Sensr, o número aberto lá não é cancelado.'))return;
 x.chamados=x.chamados.filter(v=>v!==c);
 (x.chamadosExcluidos??=[]).push({...c,excluidoEm:new Date().toISOString(),excluidoPor:'Coordenação'});
 x.log.unshift('Chamado '+cid+' excluído pela Coordenação · '+fmtHm(Date.now()));persist();draw();
}
function ligarStatus(raiz,depois){raiz.querySelectorAll('select[data-st]').forEach(e=>e.onchange=()=>{const i=+e.dataset.i,cid=e.dataset.st,v=e.value;e.blur();mudarStatus(i,cid,v);if(depois)depois(i)})}
/* ---------- Encerramento pela Coordenação ---------- */
const aberto=x=>!!x.entrada&&!x.saida&&x.s!==3;
// data e hora no fuso de São Paulo, no formato do campo datetime-local
const localSp=ms=>new Date(ms-10800000).toISOString().slice(0,16);
// sugere o fim previsto do plantão, nunca no futuro
function saidaSugerida(x){
 let fim=Date.parse(x.date+'T'+x.end+':00-03:00');
 if(x.end<x.hora)fim+=86400000;
 if(!(fim>Date.parse(x.entrada))||fim>Date.now())fim=Date.now();
 return localSp(fim);
}
function encerrarExpediente(i){
 const x=data[i];if(!x||!aberto(x))return;
 const v=$('encHora').value,ms=Date.parse(v+':00-03:00'),erro=t=>{$('encErro').textContent=t};
 if(!ms)return erro('Informe a data e a hora de saída.');
 if(ms<=Date.parse(x.entrada))return erro('A saída precisa ser depois da entrada.');
 if(ms>Date.now()+60000)return erro('A saída não pode ser no futuro.');
 const quando=v.slice(8,10)+'/'+v.slice(5,7)+' '+v.slice(11);
 if(!confirm('Encerrar o expediente de '+x.tecnico+' ('+x.loja+') com saída em '+quando+'?'))return;
 x.s=3;x.saida=new Date(ms).toISOString();x.encerradoPor='Coordenação';
 x.log.unshift('Expediente encerrado pela Coordenação · saída '+quando+' · registrado às '+fmtHm(Date.now()));
 persist();draw();openDetail(i);
}
function openDetail(i){
 const x=data[i],d=C.shiftDiag(x,Date.now());box.className='';
 const gpsCoords=String(x.gpsCheckin||'').match(/-?\d+\.\d+,\s*-?\d+\.\d+/);
 box.innerHTML=closeBtn+'<h2>'+esc(x.loja)+' · '+esc(x.id)+'</h2><p>'+esc(x.tecnico)+' · '+esc(x.hora)+' – '+esc(x.end||'—')+' · <em class="'+d.pill+'">'+esc(d.label)+'</em><br>'+C.contactBtns(x,d,false)+'</p>'+
  (x.gpsCheckin?'<p><b>GPS no check-in:</b> '+esc(x.gpsCheckin)+(gpsCoords?' · <a target="_blank" rel="noreferrer" href="https://www.google.com/maps?q='+encodeURIComponent(gpsCoords[0].replace(/\s+/g,''))+'">Ver mapa ↗</a>':'')+'</p>':'')+
  (x.s<3&&d.canSendCp?'<div class="sd-actions"><button type="button" class="btn-cp" id="detCp">⚡ Enviar checkpoint QR agora</button></div>':'')+
  (x.replacements?.length?'<p><b>Substituições:</b> '+x.replacements.map(s=>esc(s.de)+' → '+esc(s.para)+' ('+esc(s.motivo)+')').join(' · ')+'</p>':'')+
  (x.fraudAlerts?.length?'<p style="color:var(--red)"><b>Alertas QR bloqueados ('+x.fraudAlerts.length+'):</b> '+esc(x.fraudAlerts[0].reason)+'</p>':'')+
  (x.chamados?.length?'<h3>Chamados na loja ('+x.chamados.length+')</h3>'+x.chamados.map(c=>'<p><b>'+esc(c.id)+' · '+esc(c.hora)+' · '+esc(c.cat)+'</b><br>'+esc(c.desc)+'<br>'+C.seletorStatus(c,i)+'</p>').join(''):'')+
  (aberto(x)?'<div style="margin:12px 0;padding:12px;border:1px solid var(--line);border-radius:10px"><label for="encHora">Saída (data e hora)</label><input type="datetime-local" id="encHora" value="'+saidaSugerida(x)+'" style="width:auto;margin:6px 0"><div class="sd-actions"><button type="button" class="dark" id="detEnc">Encerrar expediente</button></div><p id="encErro" role="alert" style="color:var(--red);margin:6px 0 0"></p></div>':'')+
  (RAT.concluida(x)?'<div class="sd-actions"><button type="button" class="dark" id="detRat">📄 Gerar RAT</button></div>':'')+
  '<h3>Histórico</h3>'+x.log.map(l=>'<p>'+esc(l)+'</p>').join('');
 box.showModal();ligarStatus(box,openDetail);
 if($('detEnc'))$('detEnc').onclick=()=>encerrarExpediente(i);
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
    regs.forEach(r=>lista.push({loja,dia:r.dia||dia,i,de:r.de,para:r.para,motivo:r.motivo||'',detectada:r.origem==='deteccao',manual:r.origem==='manual'}));
    if(antes&&!antes.includes(x.tecnico)&&!regs.some(r=>r.para===x.tecnico))
     lista.push({loja,dia,i,de:antes.filter(n=>!nomes.includes(n)).join(' + ')||antes.join(' + '),para:x.tecnico,motivo:'',detectada:true});
   });
   antes=nomes;
  });
 });
 // uma troca ja registrada nao aparece de novo quando o check-in do mesmo dia a detecta
 return lista.filter((t,n)=>lista.findIndex(u=>u.loja===t.loja&&u.dia===t.dia&&u.para===t.para)===n).sort((a,b)=>b.dia.localeCompare(a.dia)||a.loja.localeCompare(b.loja,'pt-BR'));
}
const origemTroca=t=>t.manual?'Informada pela Coordenação':t.detectada?'Detectada no check-in':'Botão Substituir';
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
 $('cards').innerHTML=[['Trocas no período',todas.length],['Lojas com troca',new Set(todas.map(t=>t.loja)).size]].map(([n,v])=>'<button>'+n+'<b>'+String(v).padStart(2,'0')+'</b></button>').join('');
 $('count').textContent='Trocas ('+vistas.length+')';
 const opcoes=atual=>'<option value="">Informar motivo</option>'+(atual&&!MOTIVOS.includes(atual)?[atual,...MOTIVOS]:MOTIVOS).map(m=>'<option'+(m===atual?' selected':'')+'>'+esc(m)+'</option>').join('');
 $('grid').innerHTML='<div style="padding:10px 18px;border-bottom:1px solid var(--line);text-align:right"><button type="button" class="sd-tool" id="csvTrocas">⬇ Exportar CSV</button></div>'+
  '<table><thead><tr><th>Data</th><th>Loja</th><th>Saiu</th><th>Entrou</th><th>Motivo</th><th>Origem</th><th></th></tr></thead><tbody>'+
  vistas.map((t,n)=>'<tr><td>'+esc(diaBr(t.dia))+'</td><td><b>'+esc(t.loja)+'</b></td><td style="white-space:normal">'+esc(t.de)+'</td><td style="white-space:normal"><b>'+esc(t.para)+'</b></td><td><select data-motivo="'+n+'" aria-label="Motivo da troca em '+esc(t.loja)+'" style="width:auto;margin:0;padding:4px 8px;font-size:12px">'+opcoes(t.motivo)+'</select></td><td><em class="'+(t.detectada||t.manual?'s0':'s3')+'">'+(origemTroca(t))+'</em></td><td><button type="button" data-tempo="'+n+'">Linha do tempo</button></td></tr>').join('')+
  '</tbody></table>'+(!vistas.length?'<p style="padding:24px;text-align:center">Nenhuma troca encontrada.</p>':'');
 $('grid').querySelectorAll('[data-motivo]').forEach(e=>e.onchange=()=>{const t=vistas[+e.dataset.motivo],v=e.value;e.blur();informarMotivo(t,v)});
 $('grid').querySelectorAll('[data-tempo]').forEach(b=>b.onclick=()=>linhaDoTempo(vistas[+b.dataset.tempo].loja));
 $('csvTrocas').onclick=()=>{
  const cel=v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replaceAll('"','""')+'"';
  const csv=[['Data','Loja','Saiu','Entrou','Motivo','Origem'],...vistas.map(t=>[diaBr(t.dia),t.loja,t.de,t.para,t.motivo,origemTroca(t)])].map(l=>l.map(cel).join(';')).join('\r\n');
  
  sdNotice='Exportado '+C.downloadCsv('\uFEFF'+csv,'trocas-de-tecnico');draw();
 };
}
/* ---------- Status do técnico ---------- */
// Sem escolha manual, fica Inativo quem foi trocado e não fez mais check-in desde a troca.
let statusManual=null,statusErro='',statusPedido=false;
const STATUS={Ativo:'s3','Inativo':'s0','Provisório':'s1'};
// Senha individual e bloqueio por tentativas (028_senha_tecnico.sql)
let acessos={individuais:[],bloqueados:[]},acessosEm=0,acessosErro='';
function carregarAcessos(){
 if(Date.now()-acessosEm<30000)return;acessosEm=Date.now();
 Cloud.acessoTecnico('ler').then(r=>{acessos=r;if(page===4)draw()},e=>{console.error(e)});
}
const seloAcesso=id=>(acessos.bloqueados||[]).includes(id)?'<small style="color:var(--red);font-weight:700">Bloqueado</small>':'';
// Desbloquear libera o login e volta a senha padrão (029_desbloquear_padrao.sql)
async function desbloquear(t){
 if(!confirm('Desbloquear '+t.name+' e voltar para a senha padrão?'))return;
 try{acessos=await Cloud.acessoTecnico('desbloquear',t.id);draw();alert('Acesso de '+t.name+' desbloqueado. Ele entra com a senha padrão.')}
 catch(e){alert('Não foi possível desbloquear. '+e.message)}
}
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
/* ---------- Comparativo WhatsApp x chamados do portal ---------- */
// O arquivo é lido neste navegador. Só as mensagens dos técnicos cadastrados vão para o histórico (acesso da gestão).
const ZAP_TEMAS=[
 ['Energia',/energia|sem luz|queda de luz/],
 ['Impressora',/impress|etiqueta|zebra|bematech|cupom/],
 ['Pinpad / pagamento',/pin ?pad|maquininha|sitef|\btef\b|pagamento|cartao|\bpix\b/],
 ['PDV / caixa',/\bpdvs?\b|\bcaixas?\b|gaveta|\blinx\b|sistema/],
 ['Rede / internet',/internet|\brede\b|wi-?fi|\blink\b|\bcabo|switch|conex|sinal/],
 ['Leitor / coletor',/leitor|scanner|coletor|\bbip/],
 ['Computador / periféricos',/monitor|teclado|mouse|\btela\b|computador|notebook|desktop|nobreak|\btv\b|\bsom\b|telefone|celular|iphone|ipad|tablet|mobile|\bfonte\b/]
];
const ZAP_PROBLEMA=/problema|\berro|nao (esta |ta )?(funcion|lig|imprim|le\b|lendo|conect|abr|pega|passa|carreg|reconhec)|sem (internet|rede|conex|sinal|imprimir|funcionar|ligar)|travad|travand|travou|\bcaiu|caindo|queimad|quebrad|defeito|parou|parad|\blent[oa]|off-?line|fora do ar|falha|trocar|substitu|sem (energia|luz)|queda de (energia|luz)|reinici|voltou (ao|a) (normal|funcionar)|normaliz(ou|ado|ada)/;
const ZAP_APP=/clico no link|localizacao|check-?\s?in|check-?\s?out|\blogin|\bsenha|\bportal\b|\brat\b|expediente/;
const zapTemas=t=>ZAP_TEMAS.filter(([,re])=>re.test(t)).map(([n])=>n);
function zapLer(texto){
 const msgs=[];
 texto.replace(/[‎‏]/g,'').split(/\r?\n/).forEach(l=>{
  const m=l.match(/^(\d{2})\/(\d{2})\/(\d{4}),? (\d{2}):(\d{2}) - (.*)$/);
  if(!m){if(msgs.length)msgs.at(-1).texto+='\n'+l;return}
  const p=m[6].indexOf(': ');
  // linha de aviso do grupo (entrou, saiu) não tem remetente
  msgs.push({dia:m[3]+'-'+m[2]+'-'+m[1],min:+m[4]*60+ +m[5],hora:m[4]+':'+m[5],de:p<0?'':m[6].slice(0,p),texto:p<0?'':m[6].slice(p+2)});
 });
 return msgs.filter(x=>x.de);
}
// Assuntos de uma mensagem que relata um problema; lista vazia quando não é uma solicitação.
function zapDetecta(texto){
 const t=norm(texto).replace(/(sem|nenhum) (nenhum )?(problema|falha|erro|imprevisto)s?/g,''),temas=zapTemas(t);
 return ZAP_PROBLEMA.test(t)&&!ZAP_APP.test(t)?temas:[];
}
// Mensagens seguidas sobre o mesmo assunto contam como uma solicitação só.
function zapPedidos(msgs){
 const pedidos=[];
 msgs.forEach(m=>{
  const temas=zapDetecta(m.t);if(!temas.length)return;
  const min=+m.h.slice(0,2)*60+ +m.h.slice(3),a=pedidos.at(-1);
  if(a&&min-a.fim<=15&&temas.some(n=>a.temas.includes(n))){a.msgs.push(m);a.fim=min;temas.forEach(n=>{if(!a.temas.includes(n))a.temas.push(n)});return}
  pedidos.push({fim:min,temas,msgs:[m]});
 });
 return pedidos;
}
// Identifica o técnico pelos 8 últimos dígitos do telefone ou, se o contato estiver salvo, pelo nome.
function zapQuem(remetente,equipe){
 const num=remetente.replace(/\D/g,'');
 if(num.length>=10&&!/[a-z]/i.test(remetente))return equipe.find(t=>String(t.tel||'').replace(/\D/g,'').slice(-8)===num.slice(-8));
 const n=norm(remetente);
 return equipe.find(t=>{const nome=norm(t.name),p=nome.split(' ');return n===nome||n===p[0]+' '+p.at(-1)||n===p[0]+' '+p[1]});
}
// Junta as mensagens de cada técnico por dia, no formato guardado no histórico.
function zapItens(msgs,equipe,de,ate){
 const dias=new Map();
 msgs.filter(m=>m.dia>=de&&m.dia<=ate).forEach(m=>{
  const t=zapQuem(m.de,equipe);if(!t)return;
  const k=m.dia+'|'+t.id;
  if(!dias.has(k))dias.set(k,{dia:m.dia,tecnico:t.id,msgs:[]});
  dias.get(k).msgs.push({h:m.hora,t:m.texto.trim().slice(0,1000)});
 });
 return [...dias.values()];
}
function zapComparar(historico,equipe,chamados,de,ate){
 const lista=[];
 historico.filter(d=>d.dia>=de&&d.dia<=ate).forEach(d=>{
  const t=equipe.find(t=>t.id===d.tecnico);if(!t)return;
  const meus=chamados.filter(c=>norm(c.tecnico)===norm(t.name)&&c.dia===d.dia);
  // cada chamado do portal cobre no máximo uma solicitação do grupo
  const usados=new Set(),pedidos=zapPedidos(d.msgs);
  const sem=pedidos.filter(p=>{
   const c=meus.find(c=>!usados.has(c)&&c.temas.some(n=>p.temas.includes(n)));
   if(c)usados.add(c);return !c;
  });
  const situacao=!pedidos.length?(meus.length?'Em dia':'Só mensagens'):!sem.length?'Em dia':!meus.length?'Não registra no portal':'Registra só parte';
  lista.push({t,dia:d.dia,msgs:d.msgs,pedidos,portal:meus.length,sem,situacao});
 });
 // uma troca ja registrada nao aparece de novo quando o check-in do mesmo dia a detecta
 return lista.filter((t,n)=>lista.findIndex(u=>u.loja===t.loja&&u.dia===t.dia&&u.para===t.para)===n).sort((a,b)=>b.dia.localeCompare(a.dia)||b.sem.length-a.sem.length||b.msgs.length-a.msgs.length||a.t.name.localeCompare(b.t.name,'pt-BR'));
}
let zapHistorico=[];
function zapChamados(){
 const lista=[];
 visitasReais().forEach(({x})=>(x.chamados||[]).forEach(c=>lista.push({tecnico:x.tecnico,dia:x.date,temas:zapTemas(norm([c.cat,c.equip,c.desc].join(' ')))})));
 return lista;
}
const zapEquipe=()=>{const testes=Cloud.testes?.()||new Set();return Cloud.directory().filter(t=>!testes.has(t.id))};
const zapTexto=t=>t==='<Mídia oculta>'?'[foto, vídeo ou áudio: conteúdo não lido]':t;
function abrirZap(){
 box.className='wide';
 box.innerHTML=closeBtn+'<h2>Comparativo de solicitações</h2><p style="color:var(--muted)">Para atualizar, no grupo do WhatsApp use <b>Exportar conversa → Sem mídia</b> e escolha o arquivo .txt. As mensagens dos técnicos ficam guardadas no histórico do portal, visível só para a gestão.</p>'+
  '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end"><label>Conversa (.txt)<input type="file" id="zapArq" accept=".txt,text/plain"></label><label>De<input type="date" id="zapDe" value="2026-12-19"></label><label>Até<input type="date" id="zapAte" value="'+today()+'"></label></div><p id="zapErro" role="alert" style="color:var(--red)"></p><p id="zapOk" role="status" style="color:var(--green,#1B7F3B)"></p><div id="zapRes">Carregando o histórico…</div>';
 box.showModal();
 zapHistorico=[];
 const falhou=(m,e)=>{if($('zapErro'))$('zapErro').textContent=m+' '+(e?.message||'')};
 $('zapArq').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  $('zapErro').textContent='';$('zapOk').textContent='';
  const msgs=zapLer(await f.text());
  if(!msgs.length)return falhou('Não reconheci mensagens neste arquivo. Use a conversa exportada em .txt.');
  const itens=zapItens(msgs,zapEquipe(),$('zapDe').value,$('zapAte').value);
  if(!itens.length)return falhou('Nenhuma mensagem de técnico cadastrado no período escolhido.');
  try{zapHistorico=await Cloud.comparativo(itens);$('zapOk').textContent='Salvo no histórico. Conversa lida até '+diaBr(msgs.at(-1).dia)+'.'}
  catch(erro){zapHistorico=itens;falhou('Mostrando o arquivo, mas NÃO foi salvo no histórico.',erro)}
  mostrarZap();
 };
 $('zapDe').onchange=$('zapAte').onchange=mostrarZap;
 Cloud.comparativo().then(h=>{if($('zapArq')&&!zapHistorico.length){zapHistorico=h;mostrarZap()}},e=>{if(!zapHistorico.length){$('zapRes').innerHTML='';falhou('Não foi possível ler o histórico.',e)}});
}
function mostrarZap(){
 const lista=zapComparar(zapHistorico,zapEquipe(),zapChamados(),$('zapDe').value,$('zapAte').value);
 const cls={'Não registra no portal':'s2','Registra só parte':'s1','Em dia':'s3','Só mensagens':'s0'};
 if(!lista.length){$('zapRes').innerHTML='<p style="text-align:center">Nada no histórico para este período.</p>';return}
 const soma=f=>lista.reduce((n,l)=>n+f(l),0);
 $('zapRes').innerHTML='<p>Mensagens de técnicos: <b>'+soma(l=>l.msgs.length)+'</b> · solicitações identificadas: <b>'+soma(l=>l.pedidos.length)+'</b> · chamados no portal: <b>'+soma(l=>l.portal)+'</b> · solicitações sem chamado: <b>'+soma(l=>l.sem.length)+'</b></p>'+
  '<div class="sd-actions"><button type="button" id="zapCsv">⬇ Exportar CSV</button></div>'+
  '<div style="overflow:auto"><table><thead><tr><th>Dia</th><th>Técnico / Loja</th><th>Mensagens no grupo</th><th>Solicitações</th><th>Chamados no portal</th><th>Sem chamado</th><th>Situação</th></tr></thead><tbody>'+
  lista.map(l=>'<tr><td>'+esc(diaBr(l.dia))+'</td><td style="white-space:normal"><b>'+esc(l.t.name)+'</b><small>'+esc(l.t.store)+'</small></td><td>'+l.msgs.length+'</td><td>'+l.pedidos.length+'</td><td>'+l.portal+'</td><td><b>'+l.sem.length+'</b></td><td><em class="'+cls[l.situacao]+'">'+l.situacao+'</em></td></tr>'+
   '<tr><td colspan="7" style="white-space:normal"><details><summary>Ver mensagens do dia ('+l.msgs.length+')</summary>'+l.msgs.map(m=>{
     const p=l.pedidos.find(p=>p.msgs.includes(m));
     return '<p style="white-space:pre-wrap;margin:6px 0"><b>'+esc(m.h)+'</b> '+(p?'<em class="'+(l.sem.includes(p)?'s2':'s3')+'">'+(l.sem.includes(p)?'Sem chamado':'Registrado')+' · '+esc(p.temas.join(', '))+'</em> ':'')+esc(zapTexto(m.t))+'</p>';
    }).join('')+'</details></td></tr>').join('')+
  '</tbody></table></div>'+
  '<p style="color:var(--muted);font-size:12px">As solicitações são identificadas por palavras-chave: abra as mensagens do dia para conferir antes de cobrar o técnico.</p>';
 $('zapCsv').onclick=()=>{
  const cel=v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replaceAll('"','""')+'"';
  const csv=[['Dia','Técnico','Loja','Situação','Mensagens no grupo','Solicitações','Chamados no portal','Sem chamado','Hora','Mensagem','Classificação'],
   ...lista.flatMap(l=>l.msgs.map(m=>{const p=l.pedidos.find(p=>p.msgs.includes(m));return [diaBr(l.dia),l.t.name,l.t.store,l.situacao,l.msgs.length,l.pedidos.length,l.portal,l.sem.length,m.h,zapTexto(m.t),p?(l.sem.includes(p)?'Sem chamado':'Registrado'):'']}))].map(r=>r.map(cel).join(';')).join('\r\n');
  C.downloadCsv('\uFEFF'+csv,'comparativo-de-solicitacoes');
 };
}
/* ---------- Exportação de todas as RATs: um PDF por plantão, em um ZIP ---------- */
// Tudo é montado neste navegador, sem enviar nada para fora.
const bytes=t=>new TextEncoder().encode(t);
function pdfDeImagem(jpg,larg,alt){
 const W=595.28,H=841.89,M=25.5,e=Math.min((W-2*M)/larg,(H-2*M)/alt),w=larg*e,h=alt*e;
 const desenho='q '+w.toFixed(2)+' 0 0 '+h.toFixed(2)+' '+((W-w)/2).toFixed(2)+' '+(H-M-h).toFixed(2)+' cm /I Do Q';
 const partes=[],pos=[];let n=0;
 const poe=v=>{const b=typeof v==='string'?bytes(v):v;partes.push(b);n+=b.length};
 const obj=(i,...c)=>{pos[i]=n;poe(i+' 0 obj\n');c.forEach(poe);poe('\nendobj\n')};
 poe('%PDF-1.4\n');
 obj(1,'<</Type/Catalog/Pages 2 0 R>>');
 obj(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');
 obj(3,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+W+' '+H+']/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>');
 obj(4,'<</Type/XObject/Subtype/Image/Width '+larg+'/Height '+alt+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+jpg.length+'>>\nstream\n',jpg,'\nendstream');
 obj(5,'<</Length '+desenho.length+'>>\nstream\n'+desenho+'\nendstream');
 const tabela=n;
 poe('xref\n0 6\n0000000000 65535 f \n'+[1,2,3,4,5].map(i=>String(pos[i]).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n'+tabela+'\n%%EOF');
 const saida=new Uint8Array(n);let p=0;partes.forEach(b=>{saida.set(b,p);p+=b.length});
 return saida;
}
const CRC=Array.from({length:256},(_,i)=>{let c=i;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
const crc32=b=>{let c=0xffffffff;for(let i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return (c^0xffffffff)>>>0};
// ZIP sem compressão (o PDF já vem comprimido), com nomes em UTF-8.
function zipar(arquivos){
 const partes=[],indice=[];let n=0;
 const cab=campos=>{const b=new Uint8Array(campos.reduce((a,[,t])=>a+t,0)),d=new DataView(b.buffer);let p=0;campos.forEach(([v,t])=>{t===2?d.setUint16(p,v,true):d.setUint32(p,v,true);p+=t});return b};
 arquivos.forEach(({nome,dados})=>{
  const nb=bytes(nome),crc=crc32(dados);
  const local=cab([[0x04034b50,4],[20,2],[0x0800,2],[0,2],[0,2],[0x21,2],[crc,4],[dados.length,4],[dados.length,4],[nb.length,2],[0,2]]);
  indice.push(cab([[0x02014b50,4],[20,2],[20,2],[0x0800,2],[0,2],[0,2],[0x21,2],[crc,4],[dados.length,4],[dados.length,4],[nb.length,2],[0,2],[0,2],[0,2],[0,2],[0,4],[n,4]]),nb);
  partes.push(local,nb,dados);n+=local.length+nb.length+dados.length;
 });
 const tam=indice.reduce((a,b)=>a+b.length,0);
 const fim=cab([[0x06054b50,4],[0,2],[0,2],[arquivos.length,2],[arquivos.length,2],[tam,4],[n,4],[0,2]]);
 return new Blob([...partes,...indice,fim],{type:'application/zip'});
}
function carregarCapturador(){
 if(window.html2canvas)return Promise.resolve();
 return new Promise((ok,erro)=>{const s=document.createElement('script');s.src='html2canvas.min.js';s.onload=ok;s.onerror=()=>{s.remove();erro(Error('Não foi possível carregar o gerador de PDF.'))};document.head.appendChild(s)});
}
let exportando=false;
async function exportarRats(){
 if(exportando)return;
 const testes=Cloud.testes?.()||new Set(),reais=visitasReais().map(o=>o.x).filter(x=>!testes.has(x.tecnico_id));
 const prontos=reais.filter(RAT.concluida).sort((a,b)=>a.date.localeCompare(b.date)||a.loja.localeCompare(b.loja,'pt-BR')),abertos=reais.length-prontos.length;
 if(!prontos.length)return alert('Nenhum atendimento com check-out para gerar a RAT.');
 box.className='';
 box.innerHTML=closeBtn+'<h2>Exportar todas as RATs</h2><p id="expStatus" role="status">Preparando…</p><p style="color:var(--muted);font-size:13px">Deixe esta janela aberta até o arquivo ser baixado. Fechar cancela. As RATs contêm CPF: guarde o arquivo em local restrito.</p>';
 box.showModal();
 const status=$('expStatus'),quadro=document.createElement('iframe');
 quadro.setAttribute('aria-hidden','true');quadro.style.cssText='position:fixed;left:-10000px;top:0;width:800px;height:1200px;border:0';
 exportando=true;
 try{
  await carregarCapturador();
  document.body.appendChild(quadro);
  const doc=quadro.contentDocument,equipe=Cloud.directory(),arquivos=[],nomes=new Set();
  const limpo=t=>String(t||'').replace(/[\\/:*?"<>|]+/g,'-').trim();
  for(const [n,x] of prontos.entries()){
   if(!box.open||!status.isConnected)return;
   status.textContent='Gerando '+(n+1)+' de '+prontos.length+' · '+diaBr(x.date)+' · '+x.loja;
   doc.open();doc.write(RAT.html([x],equipe));doc.close();
   await Promise.all([...doc.images].map(i=>i.decode().catch(()=>{})));
   const tela=await window.html2canvas(doc.querySelector('.rat'),{scale:2,backgroundColor:'#ffffff',logging:false});
   const jpg=Uint8Array.from(atob(tela.toDataURL('image/jpeg',.88).split(',')[1]),c=>c.charCodeAt(0));
   let nome=diaBr(x.date).replaceAll('/','-')+'/RAT_'+limpo(x.loja)+'_'+limpo(x.tecnico);
   if(nomes.has(nome))nome+='_'+limpo(x.id);
   nomes.add(nome);
   arquivos.push({nome:nome+'.pdf',dados:pdfDeImagem(jpg,tela.width,tela.height)});
  }
  if(!box.open||!status.isConnected)return;
  const a=document.createElement('a'),url=URL.createObjectURL(zipar(arquivos));
  a.href=url;a.download='RATs_Natal_'+today()+'.zip';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
  status.textContent='Pronto: '+arquivos.length+' RATs, uma pasta por dia.'+(abertos?' Ficaram de fora '+abertos+' plantões sem check-out.':'');
 }catch(e){status.textContent='Não foi possível exportar: '+e.message}
 finally{quadro.remove();exportando=false}
}
/* ---------- Faltas: loja com técnico cadastrado e sem check-in no dia ---------- */
const INICIO_OPERACAO='2026-12-19';
// último dia da operação: depois dele o painel não conta nada novo
const FIM_OPERACAO='2026-12-24';
function diaPainel(){return today()>FIM_OPERACAO?FIM_OPERACAO:today()}
// no próprio dia, só vira falta depois deste horário (São Paulo)
const HORA_FALTA=12;
function faltasDoDia(dia){
 if(dia<INICIO_OPERACAO||dia>diaPainel())return [];
 if(dia===today()&&new Date(Date.now()-10800000).getUTCHours()<HORA_FALTA)return [];
 const testes=Cloud.testes?.()||new Set(),lojas=new Map();
 Cloud.directory().filter(t=>!testes.has(t.id)).forEach(t=>{const l=C.storeLabel(t.store||'')||t.store;if(!l)return;if(!lojas.has(l))lojas.set(l,[]);lojas.get(l).push(t.name)});
 const reais=visitasReais().map(o=>o.x),presentes=new Set(reais.filter(x=>x.date===dia).map(x=>norm(x.loja))),trocas=listarTrocas();
 return [...lojas].filter(([l])=>!presentes.has(norm(l))).map(([loja,cadastrados])=>{
  // quem era esperado: quem entrou numa troca no dia; senão, o último que fez check-in na loja
  const troca=trocas.find(t=>norm(t.loja)===norm(loja)&&t.dia===dia);
  const ultimo=reais.filter(x=>norm(x.loja)===norm(loja)&&x.date<dia).sort((a,b)=>b.date.localeCompare(a.date))[0];
  return {dia,loja,tecnico:troca?.para||ultimo?.tecnico||cadastrados.join(' / ')};
 }).sort((a,b)=>a.loja.localeCompare(b.loja,'pt-BR'));
}
function todasAsFaltas(){
 const lista=[];
 for(let d=diaPainel();d>=INICIO_OPERACAO;d=new Date(Date.parse(d+'T12:00:00Z')-86400000).toISOString().slice(0,10))lista.push(...faltasDoDia(d));
 return lista;
}
const MOTIVOS_FALTA=['Atestado médico','Problema de transporte','Troca de técnico','Sem acesso ao portal','Esteve na loja sem fazer check-in','Não compareceu sem aviso','Loja sem atendimento no dia','Outro'];
let justificativas=null,faltasErro='',faltasPedido=false;
const chaveFalta=x=>x.loja.slice(0,4)+'|'+x.dia;
function carregarFaltas(){
 faltasPedido=true;
 Cloud.faltas().then(m=>{justificativas=m||{};faltasErro='';draw()},e=>{faltasErro=e.message;draw()});
}
// o que o portal sabe sobre a falta, sem depender de quem justifica
function situacaoFalta(x){
 const cadastrado=Cloud.directory().some(t=>norm(t.name)===norm(x.tecnico.split(' / ')[0]));
 return cadastrado?'Sem check-in':'Sem cadastro no portal';
}
function motivoFalta(x){
 const j=justificativas?.[chaveFalta(x)];
 return j?'<b>'+esc(j.motivo)+'</b>'+(j.obs?'<small style="display:block;width:max-content;max-width:220px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.5">'+esc(j.obs)+'</small>':''):'<span style="color:var(--muted)">Sem justificativa</span>';
}
const botaoFalta=x=>'<button type="button" class="sd-tool" data-just="'+esc(chaveFalta(x))+'" style="white-space:nowrap">'+(justificativas?.[chaveFalta(x)]?'Editar':'Justificar')+'</button>';
function ligarJustificar(area,lista,voltar){
 area.querySelectorAll('[data-just]').forEach(b=>b.onclick=()=>justificarFalta(lista.find(x=>chaveFalta(x)===b.dataset.just),voltar));
}
function justificarFalta(x,voltar){
 const j=justificativas?.[chaveFalta(x)]||{};
 box.className='';
 box.innerHTML=closeBtn+'<h2>Justificar falta</h2><p>'+esc(diaBr(x.dia))+' · '+esc(x.loja)+'<br>'+esc(x.tecnico)+' · '+situacaoFalta(x)+'</p>'+
  '<form id="formFalta"><label>Motivo<select id="faltaMotivo" required><option value="">Selecione</option>'+MOTIVOS_FALTA.map(m=>'<option'+(m===j.motivo?' selected':'')+'>'+m+'</option>').join('')+'</select></label>'+
  '<label>Justificativa (opcional)<textarea id="faltaObs" maxlength="300" rows="3" wrap="soft" style="height:76px;min-height:0;resize:none;overflow-wrap:anywhere;font-weight:400;font-size:13px">'+esc(j.obs||'')+'</textarea></label>'+
  '<p id="faltaErro" role="alert" style="color:var(--red)">'+(justificativas?'':esc('Não foi possível ler as justificativas: '+faltasErro))+'</p>'+
  '<div class="sd-actions"><button type="submit"'+(justificativas?'':' disabled')+'>Salvar</button>'+(j.motivo?'<button type="button" id="faltaRemover">Remover justificativa</button>':'')+'</div></form>';
 if(!box.open)box.showModal();
 const gravar=(motivo,obs)=>{
  const botoes=[...box.querySelectorAll('#formFalta button')];botoes.forEach(b=>b.disabled=true);
  Cloud.faltas(x.loja.slice(0,4),x.dia,motivo,obs).then(m=>{justificativas=m||{};faltasErro='';draw();if(voltar)voltar();else box.close()},
   e=>{botoes.forEach(b=>b.disabled=false);$('faltaErro').textContent='Não foi possível salvar: '+e.message});
 };
 $('formFalta').onsubmit=e=>{e.preventDefault();gravar($('faltaMotivo').value,$('faltaObs').value.trim())};
 if($('faltaRemover'))$('faltaRemover').onclick=()=>gravar('','');
}
function abrirFaltas(){
 if(!faltasPedido||faltasErro)carregarFaltas();
 const lista=todasAsFaltas(),justificadas=lista.filter(x=>justificativas?.[chaveFalta(x)]).length;
 box.className='wide';
 box.innerHTML=closeBtn+'<h2>Faltas na operação ('+lista.length+')</h2><p style="color:var(--muted)">Lojas com técnico cadastrado e sem check-in no dia, desde '+diaBr(INICIO_OPERACAO)+'. Justificadas: '+justificadas+' · Sem justificativa: '+(lista.length-justificadas)+'.</p>'+(faltasErro?'<p style="color:var(--red)">Não foi possível ler as justificativas: '+esc(faltasErro)+'</p>':'')+
  (lista.length?'<div class="sd-actions"><button type="button" id="csvFaltas">⬇ Exportar CSV</button></div><table><thead><tr><th>Data</th><th>Loja</th><th>Técnico esperado</th><th>Situação</th><th>Motivo</th><th></th></tr></thead><tbody>'+lista.map(x=>'<tr><td>'+esc(diaBr(x.dia))+'</td><td>'+esc(x.loja)+'</td><td style="white-space:normal">'+esc(x.tecnico)+'</td><td>'+situacaoFalta(x)+'</td><td style="white-space:normal;min-width:170px">'+motivoFalta(x)+'</td><td>'+botaoFalta(x)+'</td></tr>').join('')+'</tbody></table>':'<p>Nenhuma falta no período.</p>');
 if(!box.open)box.showModal();
 ligarJustificar(box,lista,abrirFaltas);
 if($('csvFaltas'))$('csvFaltas').onclick=()=>{
  const cel=v=>'"'+String(v).replace(/^[=+\-@]/,"'$&").replaceAll('"','""')+'"';
  C.downloadCsv('\uFEFF'+[['Data','Loja','Técnico esperado','Situação','Motivo','Justificativa'],...lista.map(x=>[diaBr(x.dia),x.loja,x.tecnico,situacaoFalta(x),justificativas?.[chaveFalta(x)]?.motivo||'Sem justificativa',justificativas?.[chaveFalta(x)]?.obs||''])].map(l=>l.map(cel).join(';')).join('\r\n'),'faltas');
 };
}
/* ---------- Visualização dos demais acessos (somente leitura) ---------- */
const ACESSOS=[['Técnico','tecnico.html',400],['Sephora (Cliente)','cliente.html',0],['Service Desk','servicedesk.html',0]];
window.abrirVisualizacoes=function(n=0){
 const [nome,pagina,largura]=ACESSOS[n];
 box.className='wide';
 box.innerHTML=closeBtn+'<h2>Visualização dos acessos</h2><div class="sd-actions">'+ACESSOS.map((a,i)=>'<button type="button" data-ver="'+i+'"'+(i===n?' class="dark"':'')+'>'+a[0]+'</button>').join('')+'</div>'+
  '<p style="color:var(--muted);font-size:13px">Somente leitura: nada do que for feito aqui é gravado.'+(n===0?' A tela do técnico aparece como a de um técnico de teste, sem plantão.':'')+'</p>'+
  '<iframe title="Visualização: '+nome+'" src="'+pagina+'?previa=1" style="display:block;width:100%;'+(largura?'max-width:'+largura+'px;margin:0 auto;':'')+'height:65vh;border:1px solid var(--line);border-radius:12px;background:#fff"></iframe>';
 box.querySelectorAll('[data-ver]').forEach(b=>b.onclick=()=>window.abrirVisualizacoes(+b.dataset.ver));
 if(!box.open)box.showModal();
};
/* ---------- Consumo do Supabase ---------- */
const LIMITES={egress:5,log:100,storage:1,banco:0.5};
const num=(v,casas=2)=>Number(v).toLocaleString('pt-BR',{maximumFractionDigits:casas});
function medidor(titulo,usado,limite,nota){
 if(usado==null)return '<div style="margin:0 0 14px"><b>'+titulo+'</b><br><small>Sem leitura</small></div>';
 const p=usado/limite*100,alerta=p>=80;
 return '<div style="margin:0 0 14px"><div style="display:flex;justify-content:space-between;gap:8px"><b>'+titulo+'</b><span>'+(alerta?'⚠ Atenção · ':'')+num(usado,3)+' de '+num(limite)+' GB ('+num(p,0)+'%)</span></div>'+
  '<div role="meter" aria-label="'+titulo+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(p)+'" style="height:10px;border-radius:5px;background:#E8E8E8;overflow:hidden;margin-top:5px"><div style="height:100%;width:'+Math.min(100,p)+'%;background:'+(alerta?'var(--red)':'#2a78d6')+';border-radius:0 5px 5px 0"></div></div>'+
  (nota?'<small style="color:var(--muted)">'+nota+'</small>':'')+'</div>';
}
const quandoBr=iso=>new Date(iso).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'});
function graficoEgress(leituras){
 const L=leituras.slice(-14),W=640,H=190,base=160,topo=16,esc5=v=>base-(Math.min(v,LIMITES.egress)/LIMITES.egress)*(base-topo);
 const passo=(W-50)/Math.max(L.length,6),larg=Math.min(34,passo-10);
 const grade=[0,1,2,3,4,5].map(v=>'<line x1="40" x2="'+W+'" y1="'+esc5(v)+'" y2="'+esc5(v)+'" stroke="#E4E4E4"/><text x="34" y="'+(esc5(v)+4)+'" text-anchor="end" font-size="11" fill="#666">'+v+'</text>').join('');
 const barras=L.map((l,i)=>{const x=46+i*passo,y=esc5(l.egress),h=Math.max(1,base-y),r=Math.min(4,h);
  return '<g><title>'+quandoBr(l.em)+' · '+num(l.egress,3)+' GB</title><path d="M'+x+' '+base+'v-'+(h-r)+'q0 -'+r+' '+r+' -'+r+'h'+(larg-2*r)+'q'+r+' 0 '+r+' '+r+'v'+(h-r)+'z" fill="#2a78d6"/>'+
   (i===L.length-1?'<text x="'+(x+larg/2)+'" y="'+(y-5)+'" text-anchor="middle" font-size="12" font-weight="700" fill="#111">'+num(l.egress)+'</text>':'')+
   '<text x="'+(x+larg/2)+'" y="'+(base+14)+'" text-anchor="middle" font-size="10" fill="#666">'+quandoBr(l.em).slice(0,5)+'</text><text x="'+(x+larg/2)+'" y="'+(base+26)+'" text-anchor="middle" font-size="10" fill="#666">'+quandoBr(l.em).slice(-5)+'</text></g>'}).join('');
 return '<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto" role="img" aria-label="Tráfego de saída acumulado por leitura, em GB">'+grade+barras+'</svg>';
}
window.abrirConsumo=async function(){
 box.className='wide';
 box.innerHTML=closeBtn+'<h2>Consumo do Supabase</h2><p id="consStatus" role="status">Carregando…</p>';
 if(!box.open)box.showModal();
 try{desenharConsumo(await Cloud.consumo())}
 catch(e){if($('consStatus'))$('consStatus').textContent='Não foi possível carregar: '+e.message}
};
function desenharConsumo(d){
 if(!$('consStatus'))return;
 const L=d.leituras||[],u=L[L.length-1]||{};
 const dias=Math.max(1,Math.round((Date.parse('2026-12-24')-Date.parse(today()))/86400000)+1);
 const folga=u.egress==null?'':'Folga até 24/12: '+num(LIMITES.egress-u.egress)+' GB, cerca de '+num(Math.max(0,LIMITES.egress-u.egress)/dias*1000,0)+' MB por dia.';
 box.innerHTML=closeBtn+'<h2>Consumo do Supabase</h2><p style="color:var(--muted);font-size:13px">Plano gratuito · ciclo de 18/12 a 18/01'+(u.em?' · última leitura em '+quandoBr(u.em):'')+'</p>'+
  medidor('Tráfego de saída',u.egress,LIMITES.egress,folga)+
  medidor('Consultas de log',u.log,LIMITES.log)+
  medidor('Armazenamento de arquivos',u.storage,LIMITES.storage)+
  medidor('Banco de dados',d.banco_bytes/1e9,LIMITES.banco,'Medido agora.')+
  '<h3>Tráfego de saída acumulado (GB)</h3>'+(L.length?graficoEgress(L)+'<details><summary>Ver tabela</summary><table><thead><tr><th>Leitura</th><th>Tráfego (GB)</th><th>Log (GB)</th><th>Arquivos (GB)</th></tr></thead><tbody>'+[...L].reverse().map(l=>'<tr><td>'+quandoBr(l.em)+'</td><td>'+num(l.egress,3)+'</td><td>'+(l.log==null?'—':num(l.log,3))+'</td><td>'+(l.storage==null?'—':num(l.storage,3))+'</td></tr>').join('')+'</tbody></table></details>':'<p>Nenhuma leitura.</p>')+
  '<h3>Registrar leitura</h3><p style="font-size:13px;color:var(--muted)">O portal não recebe o tráfego automaticamente. Copie os números da <a target="_blank" rel="noreferrer" href="https://supabase.com/dashboard/org/voasaskareebuuojqpae/usage">página de uso do Supabase ↗</a>.</p>'+
  '<form id="formConsumo"><label>Tráfego de saída (GB)<input id="consEgress" type="number" step="0.001" min="0" max="1000" required></label><label>Consultas de log (GB)<input id="consLog" type="number" step="0.001" min="0" max="10000"></label><label>Armazenamento (GB)<input id="consStorage" type="number" step="0.001" min="0" max="1000"></label><div class="sd-actions"><button type="submit" class="dark">Salvar leitura</button></div></form><p id="consStatus" role="status"></p>';
 $('formConsumo').onsubmit=async e=>{
  e.preventDefault();const v=id=>$(id).value===''?null:Number($(id).value),b=e.target.querySelector('button');b.disabled=true;
  try{desenharConsumo(await Cloud.consumo(v('consEgress'),v('consLog'),v('consStorage')))}
  catch(err){b.disabled=false;$('consStatus').textContent='Não foi possível salvar: '+err.message}
 };
}
function draw(){
 const sess=Cloud.session();
 const now=Date.now(),q=norm($('q').value);
 $('tabs').innerHTML=PAGES.map((t,i)=>t==='Alertas'?'':'<button class="'+(page===i?'on':'')+'" data-pg="'+i+'">'+t+'</button>'+(t==='Chamados das lojas'?'<button type="button" id="btnZap">Comparativo de solicitações</button>':'')).join('');
 $('btnZap').onclick=abrirZap;
 $('tabs').querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{if(PAGES[+b.dataset.pg]==='Dashboard'){location.href='dashboard.html';return}if(PAGES[+b.dataset.pg]==='One Page'){location.href='onepage.html';return}page=+b.dataset.pg;f=-1;$('q').value='';draw()});
 $('sdRats').hidden=page!==0;$('sdRand').hidden=true;$('sdAll').hidden=true;$('sdCsv').hidden=page===1||page>3;$('sdRep').hidden=page===1||page>3;$('add').hidden=page!==4;
 $('cards').className=page===0?'quatro':'';
 $('sdBanner').hidden=!sdNotice;
 if(sdNotice){$('sdBanner').innerHTML='<div class="sd-ok-bar"><span>✓ '+esc(sdNotice)+'</span><button type="button" id="clsNot">Fechar</button></div>';$('clsNot').onclick=()=>{sdNotice='';draw()}}

 if(page===1){
  $('title').textContent='Lista de presença · Lojas com técnico';
  const dtHoje=diaPainel(),dtBr=dtHoje.split('-').reverse().join('/');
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
 if(page===6)return desenharTrocas(q);
 if(page===4){
  if(!statusPedido)carregarStatus();
  const trocas=listarTrocas();carregarAcessos();
  $('title').textContent='Técnicos (Acesso Restrito)';$('cards').innerHTML='';
  // usuarios de teste nao aparecem na lista
  const rows=C.directory().filter(t=>!window.Cloud?.testes?.().has(t.id)).filter(t=>!q||norm(t.name+' '+t.store+' '+(t.login||C.techLogin(t.name,t.store))).includes(q)||digits(q)&&t.cpf.includes(digits(q))).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
  $('count').textContent='Cadastros ('+rows.length+')';
  $('grid').innerHTML='<table><thead><tr><th>Nome completo</th><th>Login</th><th>Loja</th><th>Telefone</th><th>CPF</th><th>Status</th><th></th></tr></thead><tbody>'+rows.map(t=>'<tr><td><b>'+esc(t.name)+'</b></td><td><code>'+esc(t.login||C.techLogin(t.name,t.store))+'</code>'+seloAcesso(t.id)+'</td><td>'+esc(t.store)+'</td><td>'+esc(phoneFmt(t.tel))+'</td><td>***.***.***-'+esc(t.cpf.slice(-2))+'</td><td>'+seloStatus(t,trocas)+'</td><td style="white-space:nowrap"><button type="button" data-hist="'+esc(t.id)+'">Histórico</button> <button type="button" data-ed="'+esc(t.id)+'">Editar</button> <button type="button" data-desb="'+esc(t.id)+'">Desbloquear</button></td></tr>').join('')+'</tbody></table>'+(!rows.length?'<p style="padding:24px;text-align:center">Cadastre o primeiro técnico.</p>':'');
  $('grid').querySelectorAll('[data-desb]').forEach(b=>b.onclick=()=>desbloquear(rows.find(t=>t.id===b.dataset.desb)));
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
 if(page===3){
  $('title').textContent='Chamados das Lojas';
  const all=[];data.forEach((x,i)=>(x.chamados||[]).forEach(c=>all.push({x,i,c})));
  // Mais recentes primeiro; horario anterior ao inicio do plantao e do dia seguinte.
  const quando=({x,c})=>Date.parse(x.date+'T'+c.hora+':00-03:00')+(c.hora<x.hora?86400000:0)||0;
  all.sort((a,b)=>quando(b)-quando(a));
  $('cards').innerHTML=[['Total registrados',all.length],['Aguardando Apoio SD',all.filter(o=>o.c.status!=='Resolvido em loja').length],['Resolvidos em loja',all.filter(o=>o.c.status==='Resolvido em loja').length]].map(([t,n])=>'<button>'+t+'<b>'+String(n).padStart(2,'0')+'</b></button>').join('');
  const vistos=all.filter(({x,c})=>!q||norm([x.loja,x.tecnico,c.id,c.cat,c.equip,c.desc,c.status].join(' ')).includes(q));
  $('count').textContent='Chamados ('+vistos.length+')';
  $('grid').innerHTML='<table><thead><tr><th>ID / Hora</th><th>Loja / Técnico</th><th>Categoria</th><th>Descrição</th><th>Status</th><th>Ações</th></tr></thead><tbody>'+vistos.map(({x,i,c})=>'<tr><td>'+esc(c.id)+'<small>'+esc(c.hora)+'</small></td><td><b>'+esc(x.loja)+'</b><small>'+esc(x.tecnico)+'</small></td><td>'+esc(c.cat)+'</td><td style="white-space:pre-wrap;min-width:200px;overflow-wrap:anywhere">'+esc(c.desc)+'</td><td>'+C.seletorStatus(c,i)+'</td><td style="white-space:nowrap"><button type="button" data-edch="'+esc(c.id)+'" data-i="'+i+'">Editar</button><button type="button" data-exch="'+esc(c.id)+'" data-i="'+i+'" style="color:var(--red)">Excluir</button></td></tr>').join('')+'</tbody></table>';
  ligarStatus($('grid'));
  $('grid').querySelectorAll('[data-edch]').forEach(b=>b.onclick=()=>editarChamado(+b.dataset.i,b.dataset.edch));
  $('grid').querySelectorAll('[data-exch]').forEach(b=>b.onclick=()=>excluirChamado(+b.dataset.i,b.dataset.exch));
  return;
 }
 const dia=diaFiltro||diaPainel();
 $('title').textContent=dia===today()?'Operação ao vivo (Coordenação)':'Operação em '+dia.split('-').reverse().join('/')+' (Coordenação)';
 const en=data.map((x,i)=>({x,i,d:C.shiftDiag(x,now)})).filter(({x,d})=>x.date===dia).filter(({x,d})=>!q||norm(x.loja+' '+x.id+' '+x.tecnico+' '+d.label).includes(q));
 const isIn=d=>['active','cp_wait','break','break_over','cp_fail'].includes(d.kind),isLA=d=>['late','absent'].includes(d.kind),isCp=d=>['cp_fail','cp_wait','break_over'].includes(d.kind)||d.fraudCount>0;
 const faltas=faltasDoDia(dia).filter(x=>!q||norm(x.loja+' '+x.tecnico+' falta').includes(q)),faltasVistas=f<0||f===1?faltas:[];
 $('cards').innerHTML=[['Lojas na Operação',en.length],['Técnicos em Loja',en.filter(o=>isIn(o.d)).length],['Atrasos / Faltas',en.filter(o=>isLA(o.d)).length+faltas.length],['Turnos Concluídos',en.filter(o=>o.d.kind==='done').length,3]].map(([t,n,v],i)=>'<button class="'+(f===(v??i-1)?'on':'')+'" data-f="'+(v??i-1)+'">'+t+'<b>'+String(n).padStart(2,'0')+'</b></button>').join('');
 $('cards').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{f=+b.dataset.f;draw()});
 const rows=en.filter(({d})=>f<0||(f===0&&isIn(d))||(f===1&&isLA(d))||(f===3&&d.kind==='done'));
 $('count').textContent='Plantões ('+rows.length+')'+(faltasVistas.length?' · Faltas ('+faltasVistas.length+')':'');
 $('grid').innerHTML='<table><thead><tr><th>Loja / Plantão</th><th>Técnico</th><th>Entrada / Janela</th><th>Chamados</th><th>Status</th><th></th><th></th></tr></thead><tbody>'+rows.map(({x,i,d})=>'<tr><td><b>'+esc(x.loja)+'</b><small>'+esc(x.id)+'</small></td><td>'+esc(x.tecnico)+'<br>'+C.contactBtns(x,d,true)+'</td><td>'+(x.entrada?'<b>'+fmtHm(Date.parse(x.entrada))+'</b>':'Prev. '+esc(x.hora))+'<small>'+esc(x.hora)+' – '+esc(x.end||'—')+'</small></td><td>'+(x.chamados||[]).length+'</td><td><em class="'+d.pill+'">'+esc(d.label)+'</em></td><td>'+(RAT.concluida(x)?'<button type="button" class="sd-tool" data-rat="'+i+'" style="white-space:nowrap;border:1px solid var(--ink,#000);border-radius:8px;padding:6px 14px;color:var(--ink,#000);background:#fff">Gerar RAT</button>':'')+'</td><td>'+(d.canSendCp?'<button type="button" class="act-cp" data-cp="'+i+'">⚡ Checkpoint</button>':'')+'<button type="button" data-det="'+i+'">Gerenciar</button></td></tr>').join('')+'</tbody></table>';
 $('grid').querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>sendManualCheckpoint(+b.dataset.cp,false));
 $('grid').querySelectorAll('[data-det]').forEach(b=>b.onclick=()=>openDetail(+b.dataset.det));
 $('grid').querySelectorAll('[data-rat]').forEach(b=>b.onclick=()=>RAT.abrir([data[+b.dataset.rat]],Cloud.directory()));
 $('grid').insertAdjacentHTML('afterbegin','<div style="padding:10px 18px;border-bottom:1px solid var(--line);display:flex;gap:8px;align-items:center;justify-content:flex-end"><label for="diaOp" style="margin:0">Data</label><input type="date" id="diaOp" value="'+dia+'" min="'+INICIO_OPERACAO+'" max="'+diaPainel()+'" style="width:auto;margin:0">'+(dia!==diaPainel()?'<button type="button" class="sd-tool" id="diaHoje">'+(today()>FIM_OPERACAO?'Voltar para o último dia':'Voltar para hoje')+'</button>':'')+'<button type="button" class="sd-tool" id="btnRatsZip">⬇ Exportar todas as RATs</button></div>');
 $('btnRatsZip').onclick=exportarRats;
 $('grid').querySelector('tbody').insertAdjacentHTML('beforeend',faltasVistas.map(x=>'<tr><td><b>'+esc(x.loja)+'</b><small>Sem plantão</small></td><td>'+esc(x.tecnico)+'</td><td>—</td><td style="white-space:normal">'+motivoFalta(x)+'<small>'+situacaoFalta(x)+'</small></td><td><em class="s2">Falta</em></td><td></td><td>'+botaoFalta(x)+'</td></tr>').join(''));
 ligarJustificar($('grid'),faltasVistas,null);
 if(!faltasPedido)carregarFaltas();
 $('diaOp').parentElement.insertAdjacentHTML('afterbegin','<button type="button" class="sd-tool" id="btnFaltas" style="margin-right:auto">Faltas na operação ('+todasAsFaltas().length+')</button>');
 $('btnFaltas').onclick=abrirFaltas;
 if(!rows.length&&!faltasVistas.length)$('grid').insertAdjacentHTML('beforeend','<p style="padding:24px;text-align:center">Nenhum plantão nesta data.</p>');
 $('diaOp').onchange=e=>{const v=e.target.value;diaFiltro=v===diaPainel()||v<INICIO_OPERACAO||v>diaPainel()?'':v;f=-1;e.target.blur();draw()};
 if($('diaHoje'))$('diaHoje').onclick=()=>{diaFiltro='';f=-1;draw()};
}

$('sdRand').onclick=dispatchRandom;$('sdAll').onclick=dispatchAll;
$('add').onclick=()=>staffForm();
$('sdCsv').onclick=()=>{const fn=C.downloadCsv(C.buildDailyCsv(data,Date.now(),false),'fechamento-coordenacao');sdNotice='Exportado '+fn;draw()};
$('sdRep').onclick=openReport;$('sdRats').onclick=()=>RAT.abrir(data.filter(x=>x.date===(diaFiltro||diaPainel())),Cloud.directory());$('q').oninput=draw;
showApp(Cloud.session());
setInterval(async()=>{
 if(box.open||document.activeElement?.matches('input,textarea,select'))return;
 try{
  const fresh=await Cloud.refresh()
  if(fresh&&!box.open){data=fresh;snapshot=JSON.stringify(data);draw()}
 }catch(e){document.querySelector('.app').hidden=true;document.getElementById('syncState').textContent='Acesso indisponível. '+e.message}
},15000)
});

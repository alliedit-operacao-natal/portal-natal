(function(global){
"use strict";
global.document?.addEventListener?.('click',event=>{
 if(event.target.closest('[data-close-dialog]'))event.target.closest('dialog')?.close()
 if(event.target.closest('[data-print]'))global.print()
});

/* ---------- SHA-256 puro (FIPS 180-4) ---------- */
const K=new Uint32Array([
 0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
 0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
 0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
 0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
 0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
 0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
 0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
 0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
]);
function utf8Bytes(str){
 if(typeof TextEncoder!=='undefined')return Array.from(new TextEncoder().encode(str));
 const out=[];
 for(let i=0;i<str.length;i++){
  let c=str.charCodeAt(i);
  if(c<0x80)out.push(c);
  else if(c<0x800){out.push(0xc0|(c>>6),0x80|(c&0x3f))}
  else{out.push(0xe0|(c>>12),0x80|((c>>6)&0x3f),0x80|(c&0x3f))}
 }
 return out;
}
function rotr(x,n){return (x>>>n)|(x<<(32-n))}
function sha256Hex(str){
 const bytes=utf8Bytes(String(str));
 const l=bytes.length;
 bytes.push(0x80);
 while((bytes.length%64)!==56)bytes.push(0);
 const bitLen=l*8;
 const hi=Math.floor(bitLen/0x100000000),lo=bitLen>>>0;
 for(let i=3;i>=0;i--)bytes.push((hi>>>(i*8))&0xff);
 for(let i=3;i>=0;i--)bytes.push((lo>>>(i*8))&0xff);
 let h0=0x6a09e667,h1=0xbb67ae85,h2=0x3c6ef372,h3=0xa54ff53a,h4=0x510e527f,h5=0x9b05688c,h6=0x1f83d9ab,h7=0x5be0cd19;
 const w=new Uint32Array(64);
 for(let off=0;off<bytes.length;off+=64){
  for(let i=0;i<16;i++)w[i]=(bytes[off+i*4]<<24)|(bytes[off+i*4+1]<<16)|(bytes[off+i*4+2]<<8)|bytes[off+i*4+3];
  for(let i=16;i<64;i++){
   const s0=rotr(w[i-15],7)^rotr(w[i-15],18)^(w[i-15]>>>3);
   const s1=rotr(w[i-2],17)^rotr(w[i-2],19)^(w[i-2]>>>10);
   w[i]=(w[i-16]+s0+w[i-7]+s1)>>>0;
  }
  let a=h0,b=h1,c=h2,d=h3,e=h4,f=h5,g=h6,h=h7;
  for(let i=0;i<64;i++){
   const S1=rotr(e,6)^rotr(e,11)^rotr(e,25);
   const ch=(e&f)^((~e)&g);
   const t1=(h+S1+ch+K[i]+w[i])>>>0;
   const S0=rotr(a,2)^rotr(a,13)^rotr(a,22);
   const maj=(a&b)^(a&c)^(b&c);
   const t2=(S0+maj)>>>0;
   h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;
  }
  h0=(h0+a)>>>0;h1=(h1+b)>>>0;h2=(h2+c)>>>0;h3=(h3+d)>>>0;
  h4=(h4+e)>>>0;h5=(h5+f)>>>0;h6=(h6+g)>>>0;h7=(h7+h)>>>0;
 }
 return [h0,h1,h2,h3,h4,h5,h6,h7].map(v=>v.toString(16).padStart(8,'0')).join('');
}

/* ---------- Motor de Autenticacao Isolada por Perfil ---------- */
function readJson(store,k,def){try{return JSON.parse(store[k]||'null')??def}catch{return def}}
/* ---------- Utilitarios e Nucleo Operacional ---------- */
const $=id=>global.document.getElementById(id);
const esc=s=>String(s==null?'':s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const digits=v=>String(v||'').replace(/\D/g,'');
const norm=v=>String(v||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const phoneFmt=p=>digits(p).replace(/^(\d{2})(\d{4,5})(\d{4})$/,'($1) $2-$3');
const cpfFmt=p=>digits(p).replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/,'$1.$2.$3-$4');
const fmtHm=ms=>new Date(ms-10800000).toISOString().slice(11,16);
const today=()=>new Date().toLocaleDateString('sv-SE');
const key=()=>(global.crypto&&global.crypto.randomUUID)?global.crypto.randomUUID():'id-'+Date.now()+'-'+Math.random().toString(16).slice(2,10);

const states=['Aguardando check-in','Em deslocamento','Em loja','Concluído'];
const types=['Plantão em Loja','Inauguração','Acompanhamento técnico','CFTV','Infraestrutura','PDV','Redes','Outro'];
const techCats=['PDV','PDV Mobile','SITEF / Pinpad','Rede / Wi-Fi','Impressora','Sistema / Acesso','CFTV','Dúvida de procedimento','Outro'];
const healthItems=[['pdv','PDVs Fixos'],['mobile','PDVs Mobile'],['pinpad','Pinpads / PIX'],['wifi','Wi-Fi / Link']];

const baseStores=`1932 - RIO SUL
1960 - JK IGUATEMI
2303 - MORUMBI
2305 - ELDORADO
2306 - JUNDIAI
2307 - BATEL
2308 - NITEROI
2309 - PAULISTA
2310 - ALPHAVILLE
2311 - RIBEIRAO PRETO
2312 - CIDADE JARDIM
2313 - BARRA SHOPPING
2314 - IGUATEMI BRASILIA
2315 - IGUATEMI CAMPINAS
2317 - HIGIENOPOLIS
2318 - ANALIA FRANCO
2320 - PORTO ALEGRE
2346 - BARIGUI
2451 - RIOMAR RECIFE
2454 - FLAMBOYANT GOIANIA
2455 - PARK BRASILIA
2496 - SALVADOR
2746 - OUTLET CATARINA
2765 - RD BARRA
2766 - CJ SHOPS
2868 - SHOPPING LEBLON
2875 - BOULEVARD BH
2906 - BALNEARIO CAMBORIU
2909 - PRAIAMAR SHOPPING
2918 - RIOMAR FORTALEZA
2924 - PARK SHOPPING MACEIO
2944 - CENTER NORTE
2953 - FLORIANOPOLIS
2971 - IBIRAPUERA
2976 - SÃO JOSÉ RIO PRETO
2992 - BELÉM
2993 - LONDRINA
2994 - UBERLANDIA
3010 - SÃO CAETANO
3040 - FARIA LIMA
3044 - SOROCABA
3067 - MOOCA
3071 - CAMPO GRANDE
3075 - S.J. CAMPOS
3096 - VITÓRIA
3114 - BARRA SUL
3130 - BOURBON
3135 - BH SHOPPING
3142 - DOM PEDRO`.split('\n');
const storeNames=new Map();
for(const label of baseStores){
 for(const key of [label,label.slice(0,4),label.slice(7)])storeNames.set(norm(key),label);
}
for(const [alias,code] of Object.entries({
 'morumbi shopping':'2303','shopping eldorado':'2305','patio paulista':'2309',
 'patio higienopolis':'2317','iguatemi alphaville':'2310','parque dom pedro':'3142',
 'iguatemi porto alegre':'2320','park shopping barigui':'2346','flamboyant':'2454','shopping vitoria':'3096'
}))storeNames.set(alias,storeNames.get(code));
function storeLabel(value){
 return storeNames.get(norm(value||'').replace(/\s+/g,' ').replace(/^(\d{4})\s*-\s*/,'$1 - '))||value;
}
function normalizeShift(x){
 const label=storeLabel(x.loja);
 if(x.description==='Plantão presencial na loja '+x.loja)x.description='Plantão presencial na loja '+label;
 x.loja=label;
}
function qrStoreKey(reg,store){
 const key=norm(store);
 return reg[key]?key:Object.keys(reg).find(k=>storeLabel(k)===store)||key;
}
function loadShifts(){
 if(global.Cloud)return global.Cloud.load();
 const list=readJson(global.localStorage,'visitas',[]);
 list.forEach(normalizeShift);
 list.forEach(x=>{x.visit??=key();x.token??=key();x.date??=today();x.end??='';x.interval??=0});
 global.localStorage.visitas=JSON.stringify(list);
 return list;
}
function directory(){if(global.Cloud)return global.Cloud.directory();return readJson(global.localStorage,'equipe',[]).map(t=>({...t,store:storeLabel(t.store)}))}
function techLogin(name,store){
 const first=norm(String(name||'').trim().split(/\s+/)[0]).replace(/[^a-z0-9]/g,'');
 const code=String(storeLabel(store)||store||'').trim().slice(0,4);
 return first&&/^\d{4}$/.test(code)?first+'.'+code:'';
}
function allStores(data){return [...new Set([...baseStores,...(data||[]).map(v=>v.loja),...directory().map(v=>v.store)])].filter(Boolean).sort()}
function matchesStore(store){return directory().filter(t=>norm(t.store)===norm(storeLabel(store)))}

/* ---------- QR Code ISO/IEC 18004 V2-L (25x25) ---------- */
const QR_EXP=new Uint8Array(512),QR_LOG=new Uint8Array(256);
{let v=1;for(let i=0;i<255;i++){QR_EXP[i]=v;QR_EXP[i+255]=v;QR_LOG[v]=i;v<<=1;if(v>=256)v^=0x11d}}
const qrMul=(a,b)=>a&&b?QR_EXP[QR_LOG[a]+QR_LOG[b]]:0;
const QR_GEN=(()=>{let g=[1];for(let i=0;i<10;i++){let n=new Array(g.length+1).fill(0);for(let j=0;j<g.length;j++){n[j]^=g[j];n[j+1]^=qrMul(g[j],QR_EXP[i])}g=n}return g})();
function qrSvg(text){
 let bytes=utf8Bytes(String(text));if(bytes.length>32)bytes=bytes.slice(0,32);
 let bits=[0,1,0,0];for(let i=7;i>=0;i--)bits.push((bytes.length>>i)&1);
 for(let b of bytes)for(let i=7;i>=0;i--)bits.push((b>>i)&1);
 for(let i=0;i<4&&bits.length<272;i++)bits.push(0);
 while(bits.length%8)bits.push(0);
 let dc=[];for(let i=0;i<bits.length;i+=8){let v=0;for(let j=0;j<8;j++)v=(v<<1)|bits[i+j];dc.push(v)}
 for(let i=0;dc.length<34;i++)dc.push(i%2?0x11:0xec);
 let msg=[...dc,...new Array(10).fill(0)];
 for(let i=0;i<34;i++){let f=msg[i];if(f)for(let j=0;j<11;j++)msg[i+j]^=qrMul(QR_GEN[j],f)}
 let cw=[...dc,...msg.slice(34)];
 let m=Array.from({length:25},()=>new Uint8Array(25)),res=Array.from({length:25},()=>new Uint8Array(25));
 const put=(r0,c0,v)=>{m[r0][c0]=v;res[r0][c0]=1};
 for(let [r0,c0] of [[0,0],[0,18],[18,0]])for(let dr=-1;dr<=7;dr++)for(let dc0=-1;dc0<=7;dc0++){
  let rr=r0+dr,cc=c0+dc0;if(rr<0||rr>24||cc<0||cc>24)continue;
  let on=dr>=0&&dr<=6&&dc0>=0&&dc0<=6&&(dr===0||dr===6||dc0===0||dc0===6||(dr>=2&&dr<=4&&dc0>=2&&dc0<=4));
  put(rr,cc,on?1:0);
 }
 for(let dr=-2;dr<=2;dr++)for(let dc0=-2;dc0<=2;dc0++)put(18+dr,18+dc0,Math.max(Math.abs(dr),Math.abs(dc0))!==1?1:0);
 for(let k=8;k<=16;k++){put(6,k,k%2===0?1:0);put(k,6,k%2===0?1:0)}
 put(17,8,1);
 for(let k=0;k<9;k++){if(k!==6){res[8][k]=1;res[k][8]=1}}
 for(let k=17;k<25;k++)res[8][k]=1;for(let k=18;k<25;k++)res[k][8]=1;
 let bi=0,dir=-1;
 for(let col=24;col>0;col-=2){
  if(col===6)col--;
  for(let st=0;st<25;st++){
   let rr=dir<0?24-st:st;
   for(let dx=0;dx<2;dx++){
    let cc=col-dx;if(res[rr][cc])continue;
    let bit=bi<352?(cw[bi>>3]>>(7-(bi&7)))&1:0;bi++;
    if((rr+cc)%2===0)bit^=1;
    m[rr][cc]=bit;
   }
  }
  dir=-dir;
 }
 const fmt=0x77c4,b=k=>(fmt>>k)&1;
 const p1=[[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
 const p2=[[24,8],[23,8],[22,8],[21,8],[20,8],[19,8],[18,8],[8,17],[8,18],[8,19],[8,20],[8,21],[8,22],[8,23],[8,24]];
 for(let k=0;k<15;k++){let v=b(14-k);m[p1[k][0]][p1[k][1]]=v;m[p2[k][0]][p2[k][1]]=v}
 let d='';for(let rr=0;rr<25;rr++)for(let cc=0;cc<25;cc++)if(m[rr][cc])d+='M'+(cc+4)+' '+(rr+4)+'h1v1h-1z';
 return '<svg viewBox="0 0 33 33" shape-rendering="crispEdges" role="img" aria-label="QR Code '+esc(text)+'"><rect width="33" height="33" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>';
}
const qrSlug=s=>norm(s).replace(/[^a-z0-9]/g,'').toUpperCase().slice(0,12)||'LOJA';
function qrSecret(){
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
 const bytes=global.crypto.getRandomValues(new Uint8Array(12))
 return Array.from(bytes,b=>alphabet[b&31]).join('')
}
function qrRegistry(){if(global.Cloud)return global.Cloud.qrs();return readJson(global.localStorage,'qrLojas',{})}
function saveQrRegistry(reg,k){if(global.Cloud)return global.Cloud.saveQR(reg[k]);global.localStorage.qrLojas=JSON.stringify(reg)}
function storeQrPayload(store){
 store=storeLabel(store);
 const reg=qrRegistry(),k=qrStoreKey(reg,store);
 if(!reg[k]){reg[k]={store:String(store).trim(),slug:qrSlug(store),secret:qrSecret(),updated:new Date().toISOString()};saveQrRegistry(reg,k)}
 const e=reg[k];
 return {...e,store,payload:'SEP|'+e.slug+'|'+e.secret};
}
function rotateStoreQr(store){
 store=storeLabel(store);
 const reg=qrRegistry(),k=qrStoreKey(reg,store),cur=reg[k]||{store:String(store).trim(),slug:qrSlug(store)};
 reg[k]={...cur,secret:qrSecret(),updated:new Date().toISOString()};
 saveQrRegistry(reg,k);
 return storeQrPayload(store);
}
function verifyStoreQr(raw,expectedStore){
 const line=String(raw||'').trim().toUpperCase(),parts=line.split('|');
 if(parts.length!==3||parts[0]!=='SEP'||!parts[1]||!parts[2])return {ok:false,reason:'Código QR inválido para a operação Sephora.'};
 const exp=storeQrPayload(expectedStore);
 if(parts[1]===exp.slug){
  if(parts[2]===exp.secret)return {ok:true,store:exp.store};
  return {ok:false,reason:'QR Code expirado ou rotacionado pela Coordenação. Solicite o Ponto de validação técnica atualizado.'};
 }
 const other=Object.values(qrRegistry()).find(v=>v.slug===parts[1]&&v.secret===parts[2]);
 if(other)return {ok:false,reason:'Fraude bloqueada: este QR Code pertence à loja '+other.store+', não a '+expectedStore+'.'};
 return {ok:false,reason:'QR Code não pertence à loja '+expectedStore+'.'};
}

/* ---------- Diagnostico, Horas, Alertas e Integracao ---------- */
function times(x){
 let start=Date.parse(x.date+'T'+x.hora+':00-03:00'),end=Date.parse(x.date+'T'+x.end+':00-03:00');
 if(end<start)end+=86400000;
 if(Array.isArray(x.randomSlots))return {start,end,slots:x.randomSlots};
 const slots=[];
 if(x.interval>=1)for(let t=start+x.interval*60000;t<end;t+=x.interval*60000)slots.push(t);
 return {start,end,slots};
}
function makeRandomSlots(startMs,endMs){
 const slots=[];let cur=startMs+45*60000,limit=endMs-20*60000;
 if(endMs-startMs>30*60000&&cur>limit)cur=Math.round((startMs+endMs)/2);
 while(cur<=limit){slots.push(cur);cur+=(75+Math.floor(Math.random()*61))*60000}
 return slots;
}
function shiftDiag(x,now=Date.now()){
 const {start,end,slots}=times(x);
 const due=x.s===2?slots.filter(t=>t<=now&&!x.marks?.[t]):[];
 const failedCp=due.filter(t=>now>=t+900000);
 const pendingCp=due.filter(t=>now<t+900000);
 const doneCp=slots.filter(t=>!!x.marks?.[t]);
 const onBreak=Boolean(x.s===2&&x.pauseUntil&&x.pauseUntil>now);
 const breakOver=Boolean(x.s===2&&x.pauseUntil&&now>x.pauseUntil);
 const lateMin=!x.entrada&&x.s<2&&!isNaN(start)?Math.floor((now-start)/60000):0;
 const openCalls=(x.chamados||[]).filter(c=>c.status!=='Resolvido em loja');
 const fraudCount=(x.fraudAlerts?.length||0)+(x.chamados||[]).filter(c=>c.foto?.duplicate).length;
 const hcFails=x.healthCheck?healthItems.filter(([k])=>!x.healthCheck[k]).map(([,lb])=>lb):[];
 let kind='active',label='Em loja',pill='s3';
 if(x.s===3){kind='done';label='Concluído';pill='s3'}
 else if(!x.entrada&&lateMin>=60){kind='absent';label='Não compareceu (+'+lateMin+'m)';pill='s2'}
 else if(!x.entrada&&lateMin>=10){kind='late';label='Atrasado (+'+lateMin+'m)';pill='s2'}
 else if(!x.entrada){kind='waiting';label='Aguardando check-in';pill='s0'}
 else if(failedCp.length){kind='cp_fail';label='Falha no checkpoint';pill='s2'}
 else if(breakOver){kind='break_over';label='Intervalo excedido';pill='s2'}
 else if(pendingCp.length){kind='cp_wait';label='Checkpoint enviado';pill='s1'}
 else if(onBreak){kind='break';label='Em intervalo até '+fmtHm(x.pauseUntil);pill='s0'}
 const canSendCp=Boolean(x.s===2&&x.entrada&&!due.length&&!onBreak&&!breakOver);
 return {start,end,slots,due,failedCp,pendingCp,doneCp,onBreak,breakOver,lateMin,openCalls,fraudCount,hcFails,kind,label,pill,canSendCp};
}
function shiftHours(x,now=Date.now()){
 let grossMin=0;
 if(x.entrada){
  const endMs=x.saida?Date.parse(x.saida):(x.s===2?now:Date.parse(x.entrada));
  grossMin=Math.max(0,Math.round((endMs-Date.parse(x.entrada))/60000));
 }
 const breakMin=(x.pauses||[]).reduce((acc,p)=>{
  const ini=Date.parse(p.inicio),fim=p.fim?Date.parse(p.fim):(x.pauseUntil?Math.min(now,x.pauseUntil):now);
  return acc+Math.max(0,Math.round((fim-ini)/60000));
 },0);
 const netMin=Math.max(0,grossMin-breakMin);
 const fmtDur=m=>Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m';
 const d=shiftDiag(x,now),exc=[];
 if(d.kind==='absent')exc.push('Não compareceu (+'+d.lateMin+'m)');
 else if(d.kind==='late')exc.push('Atraso entrada (+'+d.lateMin+'m)');
 if(d.failedCp.length)exc.push('Falha checkpoint QR ('+d.failedCp.length+')');
 if(d.breakOver)exc.push('Intervalo excedido');
 if(d.fraudCount)exc.push('Alerta segurança QR/foto ('+d.fraudCount+')');
 if(d.openCalls.length)exc.push('Chamado pendente SD ('+d.openCalls.length+')');
 if(x.s===2&&x.entrada)exc.push('Em aberto');
 return {grossMin,breakMin,netMin,label:x.entrada?fmtDur(netMin):'—',exc};
}
function collectAlerts(data,now=Date.now()){
 const list=[];
 data.forEach((x,i)=>{
  const d=shiftDiag(x,now);
  if(d.kind==='absent')list.push({sev:0,sevLabel:'Crítico',sevCls:'sev-crit',cat:'absent',loja:x.loja,tecnico:x.tecnico,msg:'Técnico não realizou check-in · atraso de '+d.lateMin+' min (previsto '+x.hora+').',when:x.hora,i,action:'manage'});
  else if(d.kind==='late')list.push({sev:1,sevLabel:'Atenção',sevCls:'sev-warn',cat:'absent',loja:x.loja,tecnico:x.tecnico,msg:'Check-in atrasado em '+d.lateMin+' min (previsto '+x.hora+').',when:x.hora,i,action:'manage'});
  if(d.failedCp.length){
   const mins=Math.floor((now-d.failedCp[0])/60000);
   list.push({sev:0,sevLabel:'Crítico',sevCls:'sev-crit',cat:'cp_fail',loja:x.loja,tecnico:x.tecnico,msg:'Falha no checkpoint QR solicitado às '+fmtHm(d.failedCp[0])+' (sem leitura há '+mins+' min).',when:fmtHm(d.failedCp[0]),i,action:'nudge'});
  }
  if(d.breakOver){
   const mins=Math.floor((now-x.pauseUntil)/60000);
   list.push({sev:1,sevLabel:'Atenção',sevCls:'sev-warn',cat:'cp_fail',loja:x.loja,tecnico:x.tecnico,msg:'Intervalo previsto até '+fmtHm(x.pauseUntil)+' excedido em '+mins+' min.',when:fmtHm(x.pauseUntil),i,action:'manage'});
  }
  if(x.fraudAlerts?.length)x.fraudAlerts.forEach(a=>list.push({sev:0,sevLabel:'Segurança',sevCls:'sev-sec',cat:'fraud',loja:x.loja,tecnico:x.tecnico,msg:a.reason,when:fmtHm(Date.parse(a.at)),i,action:'manage'}));
  (x.chamados||[]).forEach(c=>{
   if(c.foto?.duplicate)list.push({sev:0,sevLabel:'Segurança',sevCls:'sev-sec',cat:'fraud',loja:x.loja,tecnico:x.tecnico,msg:'Foto repetida detectada no chamado '+c.id+' (hash '+c.foto.hash+').',when:c.hora,i,action:'manage'});
   if(c.status!=='Resolvido em loja')list.push({sev:2,sevLabel:'Suporte',sevCls:'sev-sup',cat:'call',loja:x.loja,tecnico:x.tecnico,msg:c.id+' · '+c.cat+(c.equip?' ('+c.equip+')':'')+': '+c.desc,when:c.hora,i,callId:c.id,action:'resolve'});
  });
 });
 return list.sort((a,b)=>a.sev-b.sev||b.when.localeCompare(a.when));
}
function techPhone(x){
 const found=directory().find(t=>(x.tecnico_id&&t.id===x.tecnico_id)||norm(t.name)===norm(x.tecnico));
 const tel=digits(found?.tel||x.tel||'');
 return [10,11].includes(tel.length)?tel:'';
}
function waMessage(x,d){
 if(d.kind==='absent'||d.kind==='late')return 'Olá '+x.tecnico+', aqui é o Service Desk Allied IT (Sephora). Não identificamos seu check-in na loja '+x.loja+' previsto para às '+x.hora+'. Poderia confirmar sua previsão de chegada?';
 if(d.kind==='cp_fail'||d.kind==='cp_wait')return 'Olá '+x.tecnico+', aqui é o Service Desk Allied IT (Sephora). Há um checkpoint QR pendente na loja '+x.loja+'. Por favor, escaneie o Ponto de validação técnica para confirmar sua presença.';
 if(d.kind==='break_over')return 'Olá '+x.tecnico+', aqui é o Service Desk Allied IT (Sephora). O intervalo previsto até '+fmtHm(x.pauseUntil)+' na loja '+x.loja+' já encerrou. Por favor, retome o expediente no painel.';
 return 'Olá '+x.tecnico+', aqui é o Service Desk Allied IT (Sephora) referente ao plantão '+x.id+' na loja '+x.loja+'.';
}
function waUrl(x,d){const tel=techPhone(x);return tel?'https://wa.me/55'+tel+'?text='+encodeURIComponent(waMessage(x,d)):''}
function contactBtns(x,d,compact){
 const tel=techPhone(x);
 if(!tel)return compact?'':'<small style="color:var(--muted)">Sem telefone cadastrado</small>';
 return '<span class="c-btns"><a class="c-link" href="tel:+55'+tel+'" title="Ligar para '+esc(phoneFmt(tel))+'">📞'+(compact?'':' Ligar '+esc(phoneFmt(tel)))+'</a><a class="c-link wa" target="_blank" rel="noreferrer" href="'+esc(waUrl(x,d))+'" title="Enviar WhatsApp">💬'+(compact?'':' WhatsApp')+'</a></span>';
}
const csvCell=v=>'"'+String(v??'').replaceAll('"','""').replace(/\r?\n/g,' ')+'"';
function buildDailyCsv(data,now=Date.now(),sanitizeClient=false){
 const head=sanitizeClient
  ?['Data','Codigo_Plantao','Loja','Tecnico','Janela_Prevista','Checkin_Real','QR_Entrada','Checkout_Real','Intervalo_Min','Horas_Liquidas','Checkpoints_OK','Chamados_Total','Chamados_Resolvidos','Status','Resumo_Final']
  :['Data','Codigo_Plantao','Ticket_Sensr','Loja','Tecnico','Substituicoes','Janela_Prevista','Checkin_Real','QR_Entrada','Checkout_Real','Intervalo_Min','Horas_Liquidas','Checkpoints_OK','Checkpoints_Falhos','Chamados_Total','Chamados_Resolvidos','Chamados_Pendentes_SD','Excecoes_Auditoria','Status','Resumo_Final'];
 const lines=[head.join(';')];
 data.forEach(x=>{
  const d=shiftDiag(x,now),h=shiftHours(x,now),calls=x.chamados||[],resCount=calls.filter(c=>c.status==='Resolvido em loja').length;
  if(sanitizeClient){
   lines.push([x.date,x.id,x.loja,x.tecnico,x.hora+'-'+(x.end||''),x.entrada?fmtHm(Date.parse(x.entrada)):'',x.qrCheckin?'SIM':'NAO',x.saida?fmtHm(Date.parse(x.saida)):'',h.breakMin,h.label,d.doneCp.length,calls.length,resCount,d.label,x.report?.resumo||''].map(csvCell).join(';'));
  }else{
   const os=data.find(v=>v.id===x.id&&v.outbox?.some(e=>e.evento==='chamado.criado'&&e.canal==='email'));
   const subs=(x.replacements||[]).map(s=>s.de+'->'+s.para+' ('+s.motivo+')').join(' | ');
   lines.push([x.date,x.id,os?.ticket||'',x.loja,x.tecnico,subs,x.hora+'-'+(x.end||''),x.entrada?fmtHm(Date.parse(x.entrada)):'',x.qrCheckin?'SIM':'NAO',x.saida?fmtHm(Date.parse(x.saida)):'',h.breakMin,h.label,d.doneCp.length,d.failedCp.length,calls.length,resCount,d.openCalls.length,h.exc.join(' | '),d.label,x.report?.resumo||''].map(csvCell).join(';'));
  }
 });
 return '\uFEFF'+lines.join('\r\n');
}
function downloadCsv(csv,prefix){
 const fname=prefix+'-'+today()+'.csv';
 if(typeof Blob!=='undefined'&&typeof URL!=='undefined'&&global.document?.createElement){
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'}),url=URL.createObjectURL(blob),a=global.document.createElement('a');
  a.href=url;a.download=fname;global.document.body.appendChild(a);a.click();a.remove();
  if(typeof setTimeout!=='undefined')setTimeout(()=>URL.revokeObjectURL(url),1500);
 }
 return fname;
}
function photoHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0')+'-'+s.length}
function parseSensr(subject){
 const line=String(subject||'').replace(/\s+/g,' ').trim();
 const ids=[...new Set(Array.from(line.matchAll(/\bchamado\s*#\s*([a-z]+\d+)\b/gi),m=>m[1].toUpperCase()))];
 return {id:ids.length===1?ids[0]:'',type:/anexo adicionado ao chamado/i.test(line)?'Anexo adicionado':'Tipo a verificar',line};
}
function playTone(freq=880,dur=140){
 try{
  const AC=global.AudioContext||global.webkitAudioContext;if(!AC)return;
  const ctx=new AC(),osc=ctx.createOscillator(),g=ctx.createGain();
  osc.type='sine';osc.frequency.value=freq;g.gain.value=0.08;
  osc.connect(g);g.connect(ctx.destination);osc.start();
  if(typeof setTimeout!=='undefined')setTimeout(()=>{osc.stop();ctx.close().catch(()=>{})},dur);
 }catch{}
}
function queueEvent(x,event,ref,extra={}){
 x.outbox??=[];
 if(ref&&x.outbox.some(e=>e.referencia===ref))return;
 x.outbox.push({evento:event,evento_id:key(),visita_id:x.visit,chamado:x.id,loja:x.loja,servico:x.servico,tecnico:x.tecnico,data:x.date,inicio:x.hora,fim:x.end,intervalo_min:x.interval,status:states[x.s],referencia:ref||key(),gerado_em:new Date().toISOString(),...extra});
}
function queueCheckin(data,x,note,test){
 const owner=ownerOf(data,x);
 if(owner||x.ticket||data.some(v=>v.id===x.id&&v.ticket)){
  queueEvent(x,'visita.checkin','entrada-'+x.visit,{texto:'Check-in registrado em '+x.entrada});
  return;
 }
 const mail=techMail(x,x.description,note);
 mail.corpo+='\nCheck-in: '+x.entrada;
 queueEvent(x,'chamado.criado','sensr-'+x.id,{...mail,fluxo01:test?'pendente':'simulado'});
}
async function writeOpening(folder,event){
 if(folder?.name!=='Fluxo01_Homologacao'||event?.evento!=='chamado.criado'||event.fluxo01!=='pendente')throw Error('Confira a pasta de homologação e o evento.');
 const os=String(event.chamado||'').trim().toUpperCase();
 if(!/^[A-Z0-9_-]{1,80}$/.test(os))throw Error('Use letras, números, hífen e sublinhado na OS.');
 const file=await folder.getFileHandle('F01-'+os+'.sensr',{create:true});
 const content=JSON.stringify({assunto:event.assunto,corpo:event.corpo});
 const current=await file.getFile();
 if(current.size){
  if(await current.text()!==content)throw Error('Já existe outro registro desta OS. Confira a pasta antes de continuar.');
  return 'existente';
 }
 const stream=await file.createWritable();
 await stream.write(content);
 await stream.close();
 return 'gravado';
}
function ownerOf(data,x){return data.find(v=>v.id===x.id&&v.outbox?.some(e=>e.evento==='chamado.criado'&&e.canal==='email'))}
function replyDraft(data,x,e){
 if(!e)return;
 const os=ownerOf(data,x);
 e.canal='resposta_sensr';e.chamado_sensr=os?.ticket||null;
 e.situacao=os?.ticket?'Resposta simulada · validar conversa original':'Aguardando confirmação do Sensr';
 e.responder_na_conversa_original=true;
 e.corpo=[e.evento==='relatorio.finalizado'?'Fechamento da visita':e.evento==='visita.checkin'?'Check-in de nova visita':'Ocorrência técnica','OS interna: '+x.id,'Loja: '+x.loja,'Técnico: '+e.tecnico,'Registro: '+e.gerado_em,e.texto||'',e.relatorio?['Entrada: '+(x.entrada||'sem registro'),'Resumo: '+e.relatorio.resumo,'Pendências: '+e.relatorio.pendencias,'Checkpoints: '+(e.checkpoints.map(c=>c.previsto+' — '+(c.registro||'sem registro')).join(' | ')||'nenhum previsto')].join('\n'):''].filter(Boolean).join('\n');
}
function techMail(x,activity,issue){
 return {canal:'email',destinatario:'',assunto:'[Sephora] '+x.servico+' | '+x.loja+' | OS '+x.id,corpo:['Prezados,','','Solicito a abertura de chamado referente ao atendimento técnico abaixo.','','Cliente: Sephora','OS interna: '+x.id,'Loja: '+x.loja,'Serviço: '+x.servico,'Técnico: '+x.tecnico,'Data prevista: '+x.date.split('-').reverse().join('/'),'Janela prevista: '+x.hora+' às '+(x.end||'a confirmar')+(x.end&&x.end<x.hora?' do dia seguinte':'')+' (UTC−3)','Status: '+states[x.s],'','Descrição do atendimento:',activity,'','Ocorrência ou solicitação:',issue,'','Atenciosamente,',x.tecnico].join('\n')};
}


global.SephoraCore={
 $,esc,digits,norm,phoneFmt,cpfFmt,fmtHm,today,key,
 states,types,techCats,healthItems,baseStores,storeLabel,
 loadShifts,directory,techLogin,allStores,matchesStore,
 qrSvg,qrSlug,qrRegistry,storeQrPayload,rotateStoreQr,verifyStoreQr,
 times,makeRandomSlots,shiftDiag,shiftHours,collectAlerts,
 techPhone,waMessage,waUrl,contactBtns,buildDailyCsv,downloadCsv,
 photoHash,parseSensr,playTone,queueEvent,queueCheckin,writeOpening,ownerOf,replyDraft,techMail
};
})(typeof window!=='undefined'?window:globalThis);

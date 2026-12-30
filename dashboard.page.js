
const CLIENTE=/[?&](cliente|previa)(=|&|$)/.test(location.search)
Cloud.start(CLIENTE?'painel_cliente':'dashboard',function(){
(function(){
"use strict";
/* ---------- icons (Lucide-style, stroke) ---------- */
const P={
 calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
 refresh:'<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
 filterx:'<path d="M13 13.7V21l-2-1v-6.3L3 4h18l-4.5 5.4"/><path d="m22 13-5 5M17 13l5 5"/>',
 upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
 image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
 file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
 headset:'<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
 check:'<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
 store:'<path d="M2.5 8.5 4 3.5h16l1.5 5"/><rect x="2.5" y="8.5" width="19" height="5" rx=".6"/><text x="12" y="12.25" text-anchor="middle" font-size="3.3" font-weight="800" fill="currentColor" stroke="none" font-family="Montserrat,Arial,sans-serif" textLength="16" lengthAdjust="spacingAndGlyphs">SEPHORA</text><path d="M4 13.5V21h16v-7.5"/><path d="M2.5 21h19"/><path d="M10 21v-4.5h4V21"/>',
 storex:'<path d="M2.5 8.5 4 3.5h16l1.5 5"/><rect x="2.5" y="8.5" width="19" height="5" rx=".6"/><text x="12" y="12.25" text-anchor="middle" font-size="3.3" font-weight="800" fill="currentColor" stroke="none" font-family="Montserrat,Arial,sans-serif" textLength="16" lengthAdjust="spacingAndGlyphs">SEPHORA</text><path d="M4 13.5V21h16v-7.5"/><path d="M2.5 21h19"/><path d="m10 15.8 4 3.6M14 15.8l-4 3.6"/>',
 star:'<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" fill="currentColor"/>',
 alert:'<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3"/><path d="M12 9v4M12 17h.01"/>',
 trend:'<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/><path d="M15 8h5v5"/>',
 wrench:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>',
 target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
 escal:'<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
 x:'<path d="M18 6 6 18M6 6l12 12"/>',
 monitor:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
 card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
 wifi:'<path d="M5 13a10 10 0 0 1 14 0M8.5 16.5a5 5 0 0 1 7 0M2 8.8a15 15 0 0 1 20 0M12 20h.01"/>',
 printer:'<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
 tag:'<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r="1"/>',
 user:'<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
 help:'<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
 box:'<path d="M21 8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
 tecnico:'<circle cx="12" cy="8" r="4.5"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 lojaS:'<path d="M2.5 8.5 4 3.5h16l1.5 5"/><rect x="2.5" y="8.5" width="19" height="5" rx=".6"/><text x="12" y="12.25" text-anchor="middle" font-size="3.3" font-weight="800" fill="currentColor" stroke="none" font-family="Montserrat,Arial,sans-serif" textLength="16" lengthAdjust="spacingAndGlyphs">SEPHORA</text><path d="M4 13.5V21h16v-7.5"/><path d="M10 21v-4.5h4V21"/><path d="M2.5 21h19"/>',
 dots:'<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>'
};
const icon=(n)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(P[n]||P.dots)+'</svg>';
document.querySelectorAll('[data-i]').forEach(e=>{e.innerHTML=icon(e.dataset.i)});
const CAT_ICON={'PDV':'monitor','SITEF':'card','Sistema/Acesso':'user','Dúvida de procedimento':'help','Erro Cadastro do Produto':'tag','Rede/Wi-Fi':'wifi','Link/Internet':'wifi','Impressora':'printer','Impressora Térmica':'printer','Outro':'box','Mobile':'monitor','Pinpad':'card','Nobreak':'gear','Tela do cliente':'monitor','Leitor Cod. Barras':'tag','Hardware':'gear','Gaveta de dinheiro':'box','CFTV':'image','Telefonia':'headset','Notebook':'monitor'};
const isInc=r=>r.tipo==='Incidente';
const SHADES=['#000000','#E60023','#333333','#666666','#8C8C8C','#B3B3B3','#D6D6D6'];

/* ---------- helpers ---------- */
const $=(id)=>document.getElementById(id);
const esc=(s)=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=new Intl.NumberFormat('pt-BR');
const pct=(a,b,d=1)=>b?(a/b*100).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d})+'%':'—';
const fmtD=(iso)=>{if(!iso)return'—';const[y,m,d]=iso.split('-');return d+'/'+m+'/'+y};
const addDays=(iso,n)=>{const t=new Date(iso+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
const dayDiff=(a,b)=>Math.round((new Date(b+'T12:00:00Z')-new Date(a+'T12:00:00Z'))/864e5);
const isRes=(s)=>/^resolv/i.test(s||'');
const CHK='Check-in do técnico';
const isAnd=r=>r.status==='Em andamento';const isNat=r=>!!r.chamado;
const count=(arr,key)=>{const m=new Map();arr.forEach(x=>{const k=typeof key==='function'?key(x):x[key];m.set(k,(m.get(k)||0)+1)});return [...m.entries()].sort((a,b)=>b[1]-a[1]||String(a[0]).localeCompare(String(b[0])))};
let toastT;function toast(msg){let t=document.querySelector('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.textContent=msg;clearTimeout(toastT);toastT=setTimeout(()=>t.remove(),3800)}

/* ---------- state ---------- */
let DB={lojas:[],acionamentos:[],fonte:'',demo:false,atualizado:''};
const F={de:'',ate:'',loja:'',reg:'',cat:'',tipo:'',st:'',imp:''};
const LX=[];
const storeBy=()=>new Map(DB.lojas.map(l=>[l.codigo,l]));
const lojaNome=(c)=>{const l=storeBy().get(c);return l?c+' · '+l.nome:c};

function fillSelect(el,opts,all){const v=el.value;el.innerHTML='<option value="">'+all+'</option>'+opts.map(o=>'<option value="'+esc(o[0])+'">'+esc(o[1])+'</option>').join('');el.value=opts.some(o=>o[0]===v)?v:''}
function setupFilters(){
  const ds=DB.acionamentos.concat(SENSR||[]).map(a=>a.data).filter(Boolean).sort();
  if(!ds.length)ds.push(DB.hoje);
  // período da operação de Natal: 19 a 24/12
  const min='2026-12-19',max=DB.hoje>min&&DB.hoje<'2026-12-24'?DB.hoje:'2026-12-24';
  ['fDe','fAte'].forEach(id=>{$(id).min=min;$(id).max=max});
  if(!F.de||F.de<min||F.de>max)F.de=min; if(!F.ate||F.ate>max||F.ate<min)F.ate=max;
  $('fDe').value=F.de;$('fAte').value=F.ate;
  fillSelect($('fLoja'),DB.lojas.map(l=>[l.codigo,l.codigo+' · '+l.nome]).concat(LX.filter(x=>!DB.lojas.some(l=>l.codigo===x[0])).map(x=>[x[0],x[0]+' · '+x[1]])).sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true})),'Todas');
  fillSelect($('fReg'),[...new Set(DB.lojas.map(l=>l.regiao))].sort().map(r=>[r,r]),'Todas');
  fillSelect($('fCat'),count(DB.acionamentos,'cat').map(c=>[c[0],c[0]]),'Todas');
  fillSelect($('fTipo'),count(DB.acionamentos,'origem').filter(o=>o[0]).map(o=>[o[0],o[0]]),'Todas');
  fillSelect($('fSt'),count(DB.acionamentos,'status').filter(o=>o[0]).map(o=>[o[0],o[0]]),'Todos');
  F.loja=$('fLoja').value;F.reg=$('fReg').value;F.cat=$('fCat').value;F.tipo=$('fTipo').value;F.st=$('fSt').value;
}

/* rows matching every filter except the period window */
function baseFilter(a,sb){
  const l=sb.get(a.loja);
  if(F.loja&&a.loja!==F.loja)return false;
  if(F.reg&&(!l||l.regiao!==F.reg))return false;
  if(F.cat&&a.cat!==F.cat)return false;
  if(F.tipo&&a.origem!==F.tipo)return false;
  if(F.st&&a.status!==F.st)return false;
  if(!impOk(a,'w'))return false;
  return true;
}
function activeStores(){return DB.lojas.filter(l=>(!F.loja||l.codigo===F.loja)&&(!F.reg||l.regiao===F.reg))}

/* ---------- render ---------- */
function render(){
  const sb=storeBy();
  const rows=DB.acionamentos.filter(a=>a.data>=F.de&&a.data<=F.ate&&baseFilter(a,sb));
  const total=rows.length;
  const allDates=DB.acionamentos.map(a=>a.data).sort();
  const len=dayDiff(F.de,F.ate)+1;
  const pDe=addDays(F.de,-len),pAte=addDays(F.de,-1);
  const hasPrev=allDates.length&&allDates[0]<=pAte&&allDates[0]<=pDe;
  const prev=hasPrev?DB.acionamentos.filter(a=>a.data>=pDe&&a.data<=pAte&&baseFilter(a,sb)):null;
  const ativas=activeStores();
  const comAc=new Set(rows.map(r=>r.loja));
  const naoAc=ativas.filter(l=>!comAc.has(l.codigo));
  const res=rows.filter(r=>isRes(r.status)).length;
  const cats=count(rows,'cat');
  const inc=rows.filter(isInc);

  $('hPer').textContent=fmtD(F.de)+' a '+fmtD(F.ate);
  $('hUpd').textContent=DB.atualizado;
  $('src').innerHTML='<span class="chip'+(DB.demo?' demo':'')+'">'+(DB.demo?'DADOS DEMONSTRATIVOS':'DADOS REAIS')+'</span><span>'+esc(DB.fonte)+'</span>';

  const varHtml=(cur,prv,lowerIsGood)=>{
    if(prv==null)return '';
    if(!prv)return '<span class="var neutral">—<small>sem registros antes</small></span>';
    const v=(cur-prv)/prv*100,up=v>0;
    const cls=v===0?'neutral':((up&&lowerIsGood)||(!up&&!lowerIsGood)?'up-bad':'down-good');
    return '<span class="var '+cls+'">'+(up?'▲ +':v<0?'▼ ':'')+v.toLocaleString('pt-BR',{maximumFractionDigits:1})+'%<small>vs. período anterior</small></span>';
  };
  const ppHtml=(cur,prv)=>{
    if(prv==null)return '';
    const d=cur-prv;const cls=d>0?'down-good':d<0?'up-bad':'neutral';
    return '<span class="var '+cls+'">'+(d>0?'▲ +':d<0?'▼ ':'')+d.toLocaleString('pt-BR',{maximumFractionDigits:1})+' p.p.<small>vs. período anterior</small></span>';
  };
  const prevRes=prev&&prev.length?prev.filter(r=>isRes(r.status)).length/prev.length*100:null;
  $('kTot').innerHTML='<div class="top">'+icon('headset')+'<span>Abertos no Portal</span></div><div class="row"><span class="big">'+nf.format(total)+'</span>'+varHtml(total,prev?prev.length:null,true)+'</div><span class="sub">'+nf.format(rows.filter(isNat).length)+' na fila SEPHORA - NATAL · '+nf.format(rows.filter(r=>!isNat(r)).length)+' somente no portal</span>';
  $('kRes').innerHTML='<div class="top">'+icon('check')+'<span>Resolvidos</span></div><div class="row"><span class="big">'+pct(res,rows.filter(isNat).length)+'</span>'+(prevRes==null?ppHtml(0,null):ppHtml(total?res/total*100:0,prevRes))+'</div><span class="sub">'+nf.format(res)+' dos '+nf.format(rows.filter(isNat).length)+' com chamado no Sensr · '+rows.filter(isAnd).length+' em andamento</span>';
  $('kLoj').innerHTML='<div class="top">'+icon('store')+'<span>Lojas que Acionaram</span></div><div class="row"><span class="big">'+comAc.size+'<span style="font-size:22px;color:var(--muted)"> / '+ativas.length+'</span></span><span class="var neutral" style="color:var(--black)">'+pct(comAc.size,ativas.length)+'<small>das lojas ativas</small></span></div><span class="sub">Lojas ativas no filtro atual</span>';
  const escR=rows.filter(r=>/^escalad/i.test(r.st0||''));const escD=count(escR,r=>(r.st0||'').replace(/^escalado\s*(para\s*)?/i,'').trim()||'Sem destino');
  $('kEsc').innerHTML='<div class="top">'+icon('escal')+'<span>Escalonamentos</span></div><div class="row"><span class="big">'+pct(escR.length,total)+'</span></div><span class="sub">'+nf.format(escR.length)+' de '+nf.format(total)+' escalonados'+(escD.length?' · '+esc(escD.slice(0,2).map(d=>d[0]+' '+d[1]).join(', '))+(escD.length>2?'…':''):'')+'</span>';
  $('kNao').innerHTML='<div class="top">'+icon('storex')+'<span>Lojas que Não Acionaram</span></div><div class="row"><span class="big"'+(naoAc.length?' style="color:var(--red)"':'')+'>'+naoAc.length+'</span><span class="var neutral" style="color:var(--black)">'+pct(naoAc.length,ativas.length)+'<small>das lojas ativas</small></span></div><span class="sub">'+(naoAc.length?esc(naoAc.slice(0,3).map(l=>l.codigo+' '+l.nome).join(', '))+(naoAc.length>3?'…':''):'Todas as lojas ativas acionaram')+'</span>';

  /* categories */
  const maxC=cats.length?cats[0][1]:1;
  const restCats=cats.length>10?cats.slice(9):[];const catsShow=restCats.length?cats.slice(0,9).concat([['Demais categorias ('+restCats.length+')',restCats.reduce((x,c)=>x+c[1],0)]]):cats;
  $('cats').innerHTML=catsShow.length?catsShow.map(([c,n])=>'<div class="click'+(F.cat===c?' row-sel':'')+'" role="button" tabindex="0" data-cat="'+esc(c)+'" aria-label="Filtrar '+esc(c)+'"><span class="ic">'+icon(CAT_ICON[c]||'dots')+'</span><span class="lb">'+esc(c)+'</span><span class="tr"><span class="fi" style="display:block;width:'+(n/maxC*100).toFixed(1)+'%"></span></span><span class="vl"><b>'+n+'</b> ('+pct(n,total)+')</span></div>').join(''):'<p class="empty" style="grid-column:1/-1">Nenhuma solicitação no filtro atual.</p>';

  const byStore=count(rows,'loja');
  /* top5 fewer problems */
  const rkAll=ativas.filter(l=>comAc.has(l.codigo)).map(l=>{const sr=rows.filter(r=>r.loja===l.codigo);const si=sr.filter(isInc);return [l.codigo,si.length,sr.length,si.length?count(si,'cat')[0]:null]});
  const lwAll=[...rkAll].sort((x,y)=>x[1]-y[1]||x[2]-y[2]||x[0].localeCompare(y[0]));const lw=lwAll.slice(0,5);
  const hiAll=[...rkAll].sort((x,y)=>y[1]-x[1]||y[2]-x[2]||x[0].localeCompare(y[0]));
  $('low5').innerHTML=lw.length?lw.map(([code,n,t,m],i)=>{const l=sb.get(code)||{nome:code};return '<li><span class="pos">'+(i+1)+'</span><span><span class="nm">'+esc(code+' · '+l.nome)+'</span><br><span class="pb">'+(m?'Principal: '+esc(m[0])+' ('+m[1]+')':'Sem problema técnico')+'</span></span><span class="q"><b>'+n+'</b> ('+pct(n,inc.length)+')</span></li>'}).join(''):'<li class="empty" style="cursor:default">Nenhuma loja com acionamento no filtro atual.</li>';
  /* top5 incidents */
  const t5=hiAll.filter(x=>x[1]>0).slice(0,5).map(x=>[x[0],x[1]]);
  $('top5').innerHTML=t5.length?t5.map(([code,n],i)=>{const l=sb.get(code)||{nome:code};const m=count(inc.filter(r=>r.loja===code),'cat')[0];return '<li><span class="pos">'+(i+1)+'</span><span><span class="nm">'+esc(code+' · '+l.nome)+'</span><br><span class="pb">Principal: '+esc(m[0])+' ('+m[1]+')</span></span><span class="q"><b>'+n+'</b> ('+pct(n,inc.length)+')</span></li>'}).join(''):'<li class="empty" style="cursor:default">Nenhum incidente técnico no filtro atual.</li>';
  const vm=(id,n)=>{const c=$(id);c.querySelector('.vermais')?.remove();if(n>5)c.insertAdjacentHTML('beforeend','<button type="button" class="vermais">Ver ranking completo ('+n+' lojas) →</button>')};
  vm('cTop5',hiAll.length);vm('cLow',lwAll.length);
  $('cTop5').onclick=()=>openRank('Ranking de lojas · mais problemas técnicos',hiAll,inc.length,rows);
  $('cLow').onclick=()=>openRank('Ranking de lojas · menos problemas técnicos',lwAll,inc.length,rows);

  /* donut */
  let segs=cats.slice(0,6);const rest=cats.slice(6).reduce((s,c)=>s+c[1],0);if(rest)segs=segs.concat([['Demais categorias',rest]]);
  const R=60,C=2*Math.PI*R;let off=0;
  const arcs=total?segs.map(([c,n],i)=>{const len=n/total*C;const s='<circle r="'+R+'" cx="85" cy="85" fill="none" stroke="'+SHADES[i]+'" stroke-width="30" stroke-dasharray="'+len.toFixed(2)+' '+(C-len).toFixed(2)+'" stroke-dashoffset="'+(-off).toFixed(2)+'" transform="rotate(-90 85 85)"><title>'+esc(c)+': '+n+' ('+pct(n,total)+')</title></circle>';off+=len;return s}).join(''):'<circle r="'+R+'" cx="85" cy="85" fill="none" stroke="#E4E4E4" stroke-width="30"/>';
  $('donut').innerHTML='<svg viewBox="0 0 170 170" role="img" aria-label="Distribuição por categoria, total '+total+'">'+arcs+'<text x="85" y="84" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-weight="800" font-size="26" fill="#000000">'+nf.format(total)+'</text><text x="85" y="103" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11" fill="#333333">chamados</text></svg><ul class="lg">'+segs.map(([c,n],i)=>'<li><i style="background:'+SHADES[i]+(SHADES[i]==='#D6D6D6'?';outline:1px solid #C4C4C4':'')+'"></i>'+esc(c)+' <b>'+pct(n,total)+'</b></li>').join('')+'</ul>';

  /* highlights */
  const hi=[];
  hi.push(['target','Principal motivo',cats.length?cats[0][0]:'—',cats.length?cats[0][1]+' chamados · '+pct(cats[0][1],total)+' do total':'']);
  hi.push(['store','Maior volume',byStore.length?(byStore[0][0]+' · '+(sb.get(byStore[0][0])||{nome:''}).nome):'—',byStore.length?byStore[0][1]+' chamados ('+pct(byStore[0][1],total)+')':'']);
  const ic=count(inc,'cat')[0];
  const mob=inc.filter(r=>/mobile|gpos/i.test(r.resumo||'')).length;
  hi.push(['wrench','Problema técnico mais recorrente',ic?ic[0]:'—',ic?ic[1]+' incidentes'+(mob?' · '+mob+' citam PDV Mobile':''):'']);
  let vv='—',vd='';
  if(prev&&prev.length){const v=(total-prev.length)/prev.length*100;vv=(v>0?'+':'')+v.toLocaleString('pt-BR',{maximumFractionDigits:1})+'%';vd=total+' vs. '+prev.length+' no período anterior'}
  else{const pd=count(rows,'data');if(pd.length>1){const peak=[...pd].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))[0];vv='Pico em '+fmtD(peak[0]).slice(0,5);vd=peak[1]+' no dia · média de '+(total/len).toLocaleString('pt-BR',{maximumFractionDigits:1})+' por dia (sem base anterior)'}else if(pd.length===1){vv=total+' no dia';vd='sem base anterior para comparar'}}
  hi.push(['trend','Variação no volume',vv,vd]);
  $('hi').innerHTML=hi.map(h=>'<div>'+icon(h[0])+'<div class="k">'+esc(h[1])+'</div><div class="v">'+esc(h[2])+'</div><div class="d">'+esc(h[3])+'</div></div>').join('');

  /* bind clicks */
  document.querySelectorAll('[data-cat]').forEach(el=>{if(el.dataset.cat.startsWith('Demais categorias')){const rs=new Set(restCats.map(c=>c[0]));const op=()=>openRows('Demais categorias: '+[...rs].join(', '),rows.filter(r=>rs.has(r.cat)));el.onclick=op;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();op()}};return}const go=()=>{F.cat=F.cat===el.dataset.cat?'':el.dataset.cat;$('fCat').value=F.cat;render()};el.onclick=go;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
  /* volumetria por dia e por horário */
  {const DS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
   const vbars=(el,items,title)=>{const mx=Math.max(1,...items.map(i=>i.n));const ns=[...new Set(items.map(i=>i.n).filter(n=>n>0))].sort((a,b)=>b-a);const cut=ns.length>1?ns[1]:(ns[0]||1);const top=items.filter(i=>i.n>=cut).map(i=>i.k);
     $(el).innerHTML=items.length?'<div class="vb">'+items.map(i=>'<div class="col'+(top.includes(i.k)?' pk':'')+'" role="button" tabindex="0" data-k="'+esc(i.k)+'" aria-label="'+esc(i.lb+': '+i.n)+'"><span class="val">'+i.n+'</span><span class="bar" style="height:'+(i.n/mx*100)+'%"></span></div>').join('')+'</div><div class="vbl">'+items.map(i=>'<span'+(top.includes(i.k)?' class="pk"':'')+'>'+esc(i.lb)+'</span>').join('')+'</div>':'<div class="empty">Sem acionamentos no filtro atual.</div>';
     $(el).querySelectorAll('.col').forEach(c=>{const it=items.find(i=>i.k===c.dataset.k);const go=()=>openRows(title(it),it.rows);c.onclick=go;c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
     return top};
   const dias=[];if(F.de&&F.ate&&len<=62){for(let d=F.de;d<=F.ate;d=addDays(d,1)){const dt=new Date(d+'T12:00:00');const rs=rows.filter(r=>r.data===d);dias.push({k:d,n:rs.length,rows:rs,lb:DS[dt.getDay()]+' '+d.slice(8)})}}
   else{count(rows,'data').sort((a,b)=>a[0].localeCompare(b[0])).forEach(([d,n])=>dias.push({k:d,n,rows:rows.filter(r=>r.data===d),lb:fmtD(d).slice(0,5)}))}
   vbars('vDia',dias,i=>'Acionamentos em '+fmtD(i.k));
   const hs=rows.map(r=>parseInt((r.hora||'').slice(0,2),10)).filter(h=>!isNaN(h));
   const hrs=[];if(hs.length){for(let h=Math.min(...hs);h<=Math.max(...hs);h++){const rs=rows.filter(r=>parseInt((r.hora||'').slice(0,2),10)===h);hrs.push({k:String(h),n:rs.length,rows:rs,lb:h+'h'})}}
   vbars('vHora',hrs,i=>'Acionamentos das '+i.k+'h às '+i.k+'h59');
   /* pico de horário por dia — linha do tempo */
   {const hh=hrs.map(i=>+i.k);const ds=dias.filter(d=>d.n>0);
    if(!ds.length||!hh.length){$('vPico').innerHTML='<div class="empty">Sem acionamentos no filtro atual.</div>'}
    else{const cell=(d,h)=>d.rows.filter(r=>parseInt((r.hora||'').slice(0,2),10)===h);const h0=hh[0],h1=hh[hh.length-1];
     const pos=h=>(h1>h0?(h-h0)/(h1-h0)*92+4:50)+'%';const hj=p=>p.map(h=>h+'h').join(', ').replace(/, ([^,]*)$/,' e $1');
     let t='<div class="tl"><div></div><div class="ax">'+hh.map(h=>'<span style="left:'+pos(h)+'">'+h+'h</span>').join('')+'</div><div></div>';
     ds.forEach(d=>{const cs=hh.map(h=>cell(d,h).length);const mx=Math.max(...cs);const pk=hh.filter((h,i)=>cs[i]===mx&&mx>0);const s=Math.min(40,18+mx*1.6);
      t+='<div class="d">'+esc(d.lb)+'</div><div class="tr">'+hh.map(h=>'<span class="gh" style="left:'+pos(h)+'"></span>').join('')+pk.map(h=>'<button type="button" class="dot" data-d="'+d.k+'" data-h="'+h+'" aria-label="'+esc(d.lb+', '+h+'h: '+mx)+'" style="left:'+pos(h)+';width:'+s+'px;height:'+s+'px">'+mx+'</button>').join('')+'</div><div class="p">Pico <b>'+hj(pk)+'</b> · '+d.n+' no dia</div>'});
     $('vPico').innerHTML=t+'</div>';
     $('vPico').querySelectorAll('.dot').forEach(c=>{const d=ds.find(x=>x.k===c.dataset.d),h=+c.dataset.h;c.onclick=()=>openRows('Acionamentos em '+fmtD(d.k)+' das '+h+'h às '+h+'h59',cell(d,h))})}
   }
   if(hrs.length&&total){const ab=hrs.filter(i=>+i.k<12).reduce((s,i)=>s+i.n,0),nt=hrs.filter(i=>+i.k>=18).reduce((s,i)=>s+i.n,0);
     $('vHora').insertAdjacentHTML('beforeend','<div class="ins"><span><b>'+pct(ab,total)+'</b>antes das 12h ('+ab+')</span><span><b>'+pct(nt,total)+'</b>a partir das 18h ('+nt+')</span></div>')}
  }
  document.querySelectorAll('[data-store]').forEach(el=>{const go=()=>openRows('Loja '+lojaNome(el.dataset.store),rows.filter(r=>r.loja===el.dataset.store));el.onclick=go;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
  $('kTot').onclick=()=>openRows('Todos os chamados do portal no filtro',rows);
  $('kRes').onclick=()=>openRows('Portal · resolvidos',rows.filter(r=>isRes(r.status)));
  $('kLoj').onclick=()=>openStores(ativas,rows);
  O_WA=rows;G_WA={dias:len,tot:total,res:res,and:rows.filter(isAnd).length,nat:rows.filter(isNat).length,esc:rows.filter(r=>/^escalad/i.test(r.st0||'')).length,inc:rows.filter(r=>/incidente/i.test(r.tipo||'')).length,req:rows.filter(r=>!/incidente/i.test(r.tipo||'')).length};updGeral();
  {const w=$('waNote');if(w)w.textContent='abertos no portal de '+fmtD(F.de).slice(0,5)+' a '+fmtD(F.ate).slice(0,5)+' · segue todos os filtros'}
  if(SENSR)renderSensr();
  $('kEsc').onclick=()=>openRows('Escalonamentos',escR);
  $('kNao').onclick=()=>openStores(naoAc,rows,true);
}

/* ---------- total geral (Portal + Sensr) ---------- */
/* ---------- overall por loja (Portal + Sensr) ---------- */
const UFX={"1932":"RJ","1960":"SP","2303":"SP","2305":"SP","2306":"SP","2307":"PR","2308":"RJ","2309":"SP","2310":"SP","2311":"SP","2312":"SP","2313":"RJ","2314":"DF","2315":"SP","2317":"SP","2318":"SP","2320":"RS","2346":"PR","2451":"PE","2454":"GO","2455":"DF","2496":"BA","2746":"SP","2765":"RJ","2766":"SP","2868":"RJ","2875":"MG","2906":"SC","2909":"SP","2918":"CE","2924":"AL","2944":"SP","2953":"SC","2971":"SP","2976":"SP","2992":"PA","2993":"PR","2994":"MG","3010":"SP","3040":"SP","3044":"SP","3067":"SP","3071":"MS","3075":"SP","3096":"ES","3114":"RS","3130":"SP","3135":"MG","3142":"SP"};
let O_WA=[],O_SN=null,OV_SEG='all',OV_ALL={};
const isEscS=c=>!!c.grupo&&!/^sephora\s*-\s*(sd|natal)$/i.test(c.grupo);
const impTags=(x,src)=>{const t=[];if(src==='w'){if(/^escalad/i.test(x.st0||''))t.push('esc');if(x.cat==='Dúvida de procedimento')t.push('op')}else{if(isEscS(x)&&!/visitas?\s*t[eé]cnicas?/i.test(x.grupo||''))t.push('esc');if(x.torre==='Erro Operacional')t.push('op');if(x.torre==='Encerramento sem atuação')t.push('sa')}return t};
const impOk=(x,src)=>{if(!F.imp)return true;const t=impTags(x,src);return F.imp==='proc'?!t.length:F.imp==='imp'?t.length>0:t.includes(F.imp)};
function ovStats(w,s){
  const t=w.length+s.length;const inc=w.filter(r=>/incidente/i.test(r.tipo||'')).length+s.filter(c=>c.tipo==='Incidente').length;
  const cats=count([...w.map(r=>r.cat).filter(c=>c!==CHK||w.length+s.length===1),...s.map(c=>c.cat)].map(c=>({c})),'c');
  return {g:w.length,sn:s.length,t:t,res:w.filter(r=>isRes(r.status)).length+s.filter(c=>c.ok).length,and:w.filter(isAnd).length+s.filter(c=>!c.ok).length,nat:w.filter(isNat).length,esc:w.filter(r=>/^escalad/i.test(r.st0||'')).length+s.filter(isEscS).length,inc:inc,req:t-inc,cat:cats[0]||null};
}
function renderOverall(){
  const el=$('vOver');if(!el)return;
  const sb=storeBy();const tec=new Set(DB.lojas.filter(l=>l.coberta).map(l=>l.codigo));const SN=O_SN||[];
  const M=new Map();
  const get=(code,nm)=>{if(!M.has(code)){const l=sb.get(code);M.set(code,{code:code,nome:l?l.nome:(nm||code),uf:l?(l.uf||''):(UFX[code]||''),tec:tec.has(code),w:[],s:[]})}return M.get(code)};
  activeStores().forEach(l=>get(l.codigo));
  if(!F.reg)LX.forEach(([c,n])=>{if(!F.loja||F.loja===c)get(c,n)});
  O_WA.forEach(r=>get(r.loja).w.push(r));
  SN.forEach(c=>{if(c.loja)get(c.loja,String(c.solicitante||'').replace(/^\s*\d{3,5}\s*·\s*/,'')).s.push(c)});
  const L=[...M.values()].map(x=>Object.assign(x,ovStats(x.w,x.s)));
  const semL=SN.filter(c=>!c.loja);
  const totAll=O_WA.length+SN.length;
  const seg={all:L,com:L.filter(x=>x.tec),sem:L.filter(x=>!x.tec)};
  const f1=v=>v.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});
  const tile=(k,ic,lb,list,extra)=>{
    const S=ovStats(list.flatMap(x=>x.w),list.flatMap(x=>x.s).concat(k==='all'?semL:[]));const ac=list.filter(x=>x.t>0).length;
    return '<button class="card kpi'+(OV_SEG===k?' on':'')+'" type="button" data-ov="'+k+'" aria-pressed="'+(OV_SEG===k)+'"><div class="top">'+icon(ic)+'<span>'+lb+'</span></div>'+
      '<div class="row"><span class="big">'+nf.format(S.t)+'</span><span class="var neutral" style="color:var(--black)">'+pct(S.t,totAll)+'<small>do total geral</small></span></div>'+
      '<span class="sub">'+extra(ac,list.length,S)+'</span>'+'</button>';
  };
  const tile2=(k,ic,lb,list,verb)=>{const S=ovStats(list.flatMap(x=>x.w),list.flatMap(x=>x.s));const n=list.length;
    return '<button class="card kpi'+(OV_SEG===k?' on':'')+'" type="button" data-ov="'+k+'" aria-pressed="'+(OV_SEG===k)+'"><div class="top">'+icon(ic)+'<span>'+lb+'</span></div>'+
      '<div class="dup"><div><span class="big">'+n+'</span><small>'+(n===1?'loja':'lojas')+'</small></div><div><span class="big">'+nf.format(S.t)+'</span><small>'+(S.t===1?'atendimento':'atendimentos')+'</small></div></div></button>'};
  const med=(S,ac)=>ac?' · média de '+f1(S.t/ac)+' por loja':'';
  const LIM=12;const mxA=Math.max(1,...L.map(x=>x.t));
  const tecCell=x=>'<b>'+(x.tec?'Engemon':'Allied IT')+'</b>';
  const cells=(x,bar)=>'<td class="n">'+x.g+'</td><td class="n">'+x.nat+'</td><td class="n">'+x.sn+'</td><td class="n tt">'+x.t+'</td><td class="n">'+(bar?'<span class="pb2"><i style="width:'+(x.t/mxA*100)+'%"></i></span>':'')+pct(x.t,totAll)+'</td>'+
    '<td class="n">'+x.res+'</td><td class="n">'+x.and+'</td><td class="n">'+(x.esc&&bar?'<b style="color:var(--red)">'+x.esc+'</b>':x.esc)+'</td><td class="n">'+x.inc+'</td><td class="n">'+x.req+'</td><td>'+(x.cat?esc(x.cat[0])+' <small style="color:var(--muted)">('+x.cat[1]+')</small>':'—')+'</td>';
  const tbl=(k,title,list,withTec,extra)=>{
    const cur=[...list].sort((a,b)=>b.t-a.t||b.inc-a.inc||a.code.localeCompare(b.code));const full=k==='com'||OV_ALL[k];const vis=full?cur:cur.slice(0,LIM);
    const T=ovStats(cur.flatMap(x=>x.w),cur.flatMap(x=>x.s));const ac=cur.filter(x=>x.t>0).length;
    return '<div class="card" style="margin-top:14px"><div class="ch"><span class="mark"></span><h2>'+title+'</h2><span class="note">'+cur.length+(cur.length===1?' loja':' lojas')+' · '+ac+' com atendimento · '+nf.format(T.t)+(T.t===1?' atendimento':' atendimentos')+' · clique numa loja para ver os detalhes</span></div>'+
      '<div class="ovw"><table class="ov"><tr><th>#</th><th>Loja</th><th>UF</th>'+(withTec?'<th>Técnico</th>':'')+'<th class="n">Portal</th><th class="n">Fila NATAL</th><th class="n">Sensr</th><th class="n">Total</th><th class="n">% do total</th><th class="n">Resolvidos</th><th class="n">Em andam.</th><th class="n">Escalonados</th><th class="n">Incidentes</th><th class="n">Requisições</th><th>Principal motivo</th></tr>'+
      vis.map((x,i)=>'<tr class="rk" data-ov="'+esc(x.code)+'" tabindex="0"><td class="pos">'+(i+1)+'</td><td><b>'+esc(x.code)+'</b> '+esc(x.nome)+'</td><td>'+esc(x.uf||'—')+'</td>'+(withTec?'<td>'+tecCell(x)+'</td>':'')+cells(x,true)+'</tr>').join('')+
      '<tr class="ft"><td></td><td>Total · '+title.toLowerCase()+'</td><td></td>'+(withTec?'<td></td>':'')+cells(T,false)+'</tr>'+
      '</table></div>'+(extra||'')+(cur.length>LIM&&k!=='com'?'<button type="button" class="vermais" data-mais="'+k+'">'+(OV_ALL[k]?'Mostrar só as '+LIM+' primeiras ↑':'Mostrar todas as '+cur.length+' lojas →')+'</button>':'')+'</div>';
  };
  const semExtra=count(semL,c=>c.area||'Sem loja').map(([a,n])=>'<button type="button" class="vermais" data-semloja="'+esc(a)+'" style="text-align:left;color:var(--muted)">Fora das lojas · '+esc(a)+': '+n+' chamado'+(n>1?'s':'')+' no Sensr · ver detalhes →</button>').join('');
  /* eficácia: com técnico x sem técnico (base: atendimentos que entraram no período) */
  const efq=isT=>{const w=O_WA.filter(r=>tec.has(r.loja)===isT),s=(O_SN||[]).filter(c=>c.aberto&&c.loja&&tec.has(c.loja)===isT);
    const R={w:w.filter(r=>isRes(r.status)),s:s.filter(c=>c.ok)},SD={w:[],s:s.filter(c=>c.resolvido&&c.fech===c.data)},E={w:w.filter(r=>/^escalad/i.test(r.st0||'')),s:s.filter(isEscS)},AB={w:w.filter(isAnd),s:s.filter(c=>!c.ok)};
    return {n:w.length+s.length,lj:(isT?seg.com:seg.sem).length,all:{w:w,s:s},res:R,sd:SD,es:E,ab:AB}};
  const QC=efq(true),QS=efq(false);const QQ={c:QC,s:QS};
  const qn=(q,k)=>q[k].w.length+q[k].s.length;const qp=(q,k)=>q.n?qn(q,k)/q.n*100:0;
  const f1c=v=>v.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});
  const MET=[['sd','Fechamento no dia comprovado',true],['res','Resolvidos',true],['es','Escalonados para outras equipes',false],['ab','Seguem em andamento',false]];
  const dSD=qp(QC,'sd')-qp(QS,'sd');
  const cmpRow=([k,lb,hi])=>{const a=qp(QC,k),b=qp(QS,k),d=a-b,good=hi?d>=0:d<=0;
    return '<div class="cmr"><div class="cml">'+lb+'</div>'+
      '<div class="cmb"><div class="cbr c" data-cm="c-'+k+'" role="button" tabindex="0"><i style="width:'+Math.max(a,1.5)+'%"></i><b>'+f1c(a)+'%</b><small>'+qn(QC,k)+' de '+QC.n+'</small></div>'+
      '<div class="cbr s" data-cm="s-'+k+'" role="button" tabindex="0"><i style="width:'+Math.max(b,1.5)+'%"></i><b>'+f1c(b)+'%</b><small>'+qn(QS,k)+' de '+QS.n+'</small></div></div>'+
      '<div class="cmd '+(good?'g':'r')+'">'+(d>=0?'+':'−')+f1c(Math.abs(d))+' p.p.</div></div>'};
  const cmpCard=(QC.n&&QS.n)?'<section class="card cmp" style="margin-top:14px">'+
    '<div class="ch"><span class="mark"></span><h2>Eficácia do Atendimento · Com Técnico x Sem Técnico</h2><span class="note">base: atendimentos que entraram no período · clique nas barras para ver</span></div>'+
    '<div class="cmg"><div class="cmh"><small>Fechamento no dia comprovado</small><b>'+(dSD>=0?'+':'−')+f1c(Math.abs(dSD))+' p.p.</b><span>'+(dSD>=0?'a favor das lojas com técnico vinculado':'a favor das lojas sem técnico')+'</span>'+
      '<div class="cmx"><div><em>'+f1c(qp(QC,'sd'))+'%</em>com técnico</div><div><em>'+f1c(qp(QS,'sd'))+'%</em>sem técnico</div></div>'+
      '<p>Com técnico na loja, o problema é reportado na hora e resolvido junto com a Allied IT, sem esperar abertura e fila de chamado.</p></div>'+
    '<div class="cmt"><div class="cmlg"><span><i class="c"></i>Com técnico · '+QC.lj+' lojas · '+QC.n+' atendimentos ('+f1c(QC.n/(QC.lj||1))+' por loja)</span><span><i class="s"></i>Sem técnico · '+QS.lj+' lojas · '+QS.n+' atendimentos ('+f1c(QS.n/(QS.lj||1))+' por loja)</span></div>'+
      MET.map(cmpRow).join('')+'</div></div>'+
    '<p class="efn">Base: atendimentos que entraram de '+fmtD(F.de).slice(0,5)+' a '+fmtD(F.ate).slice(0,5)+' (abertos no portal + abertos no Sensr). Lojas com técnico = '+QC.lj+' lojas com técnico vinculado; sem técnico = lojas sem vínculo ativo. O portal não registra a data de resolução das solicitações. A comparação de fechamento no dia considera apenas datas comprovadas. p.p. = pontos percentuais.</p></section>':'';
  el.innerHTML='<section class="grid kpis ovt" aria-label="Overall por tipo de loja">'+
    tile('all','store','Todas as Lojas',seg.all,(ac,n)=>n+' lojas · '+ac+' com atendimento'+(semL.length?' · '+semL.length+' fora das lojas (demanda interna e escritório)':''))+
    tile2('com','tecnico','Lojas com Técnico',seg.com,'atendidos')+
    tile2('sem','lojaS','Lojas sem Técnico',seg.sem,'abertos')+
    '</section>'+
    (OV_SEG!=='sem'?tbl('com','Lojas com Técnico',seg.com,true):'')+
    (OV_SEG!=='com'?tbl('sem','Lojas sem Técnico',seg.sem,true,semExtra):'');
  /* resumo executivo */
  {const rz=$('resumo');if(rz){
    const S=G_SN||{tot:0,res:0,esc:0},W=G_WA;const T=W.tot+S.tot,TS=W.nat+S.tot,RS=W.res+S.res,ES=W.esc+S.esc;
    const SN=O_SN||[],awR=SN.filter(c=>c.aberto),okR=SN.filter(c=>c.ok),antR=SN.filter(c=>!c.aberto),abR=awR.filter(c=>!c.ok);const salR=okR.length-awR.length;
    const lojAt=L.filter(x=>x.t>0).length,lojTot=L.length;
    const DSx=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
    const byD=count(O_WA,'data')[0];
    const pp=v=>(v>=0?'+':'−')+f1c(Math.abs(v))+' p.p.';
    const kp=(v,lb,sub,cls)=>'<div class="rxkp '+(cls||'')+'"><b>'+v+'</b><span>'+lb+'</span><small>'+sub+'</small></div>';
    const per=fmtD(F.de).slice(0,5)+' a '+fmtD(F.ate).slice(0,5);
    /* visão geral: destaques e pontos de atenção */
    const esW=O_WA.filter(r=>/^escalad/i.test(r.st0||'')),esS=SN.filter(isEscS);
    const GNm=k=>String(k||'').trim();
    const escD=count(esW.map(r=>({d:String(r.st0).replace(/^escalado\s*/i,'')})).concat(esS.map(c=>({d:GNm(c.grupo)}))),'d');
    const abSt=count(abR,'status');
    const topL=[...L].sort((a,b)=>b.t-a.t)[0];
    const wCat=count(O_WA.filter(r=>r.cat!==CHK),'cat')[0],sCat=count(awR,'cat')[0];
    const tecAt=seg.com.filter(x=>x.t>0).length;
    const lst=a=>a.map(x=>x[1]+' '+x[0].toLowerCase()).join(', ').replace(/, ([^,]*)$/,' e $1');
    const VG={};let vgi=0;const lk=(fn)=>{const id='v'+(vgi++);VG[id]=fn;return ' data-vg="'+id+'" role="button" tabindex="0"'};
    const DST=[],ATN=[];
    if(awR.length||okR.length)DST.push('<li'+lk(()=>openSensr('Sensr · chamados resolvidos',okR))+'><b>'+okR.length+' chamados resolvidos</b> dos '+awR.length+' abertos direto no Sensr'+(salR>=0?': saldo positivo de <b>'+salR+'</b>, com '+antR.length+' pendências anteriores à semana resolvidas.':'.')+'</li>');
    if(QC.n&&QS.n)DST.push('<li'+lk(()=>openMix('Com técnico · resolvidos no mesmo dia',QC.sd.w,QC.sd.s))+'>Lojas com técnico vinculado resolveram <b>'+f1c(qp(QC,'sd'))+'% no mesmo dia</b>, '+f1c(Math.abs(dSD))+' p.p. '+(dSD>=0?'acima':'abaixo')+' das lojas sem técnico ('+f1c(qp(QS,'sd'))+'%).</li>');
    DST.push('<li>'+'<b>'+pct(RS,TS)+' de resolução</b>: '+nf.format(RS)+' dos '+nf.format(TS)+' chamados no Sensr.</li>');
    if(seg.com.length)DST.push('<li><b>'+tecAt+' de '+seg.com.length+' lojas com técnico</b> acionaram o suporte; '+lojAt+' de '+lojTot+' lojas tiveram atendimento no período.</li>');
    if(abR.length)ATN.push('<li'+lk(()=>openSensr('Sensr · seguem em andamento',abR))+'><b>'+abR.length+' chamados abertos no Sensr seguem em andamento</b>: '+(abSt.length>3?abSt.slice(0,3).map(x=>x[1]+' '+x[0].toLowerCase()).join(', ')+' e outros status':lst(abSt))+'.</li>');
    if(ES)ATN.push('<li'+lk(()=>openGeral('esc'))+'><b>'+ES+' escalonamentos ('+pct(ES,T)+')</b>, concentrados em '+escD.slice(0,3).map(x=>x[0]+' ('+x[1]+')').join(', ')+'.</li>');
    if(wCat)ATN.push('<li'+lk(()=>openRows('Portal · '+wCat[0],O_WA.filter(r=>r.cat===wCat[0])))+'><b>'+esc(wCat[0])+'</b> é o principal motivo no portal ('+wCat[1]+', '+pct(wCat[1],W.tot)+')'+(sCat?' e <b>'+esc(sCat[0])+'</b> no Sensr ('+sCat[1]+')':'')+': problemas recorrentes que merecem ação preventiva.</li>');
    if(topL&&topL.t)ATN.push('<li'+lk(()=>openLoja(topL))+'>Maior volume: <b>'+esc(topL.code+' · '+topL.nome)+'</b>, com '+topL.t+' atendimentos ('+pct(topL.t,T)+' do total).</li>');
    const anP=O_WA.filter(isAnd);if(anP.length)ATN.push('<li'+lk(()=>openRows('Portal · seguem em andamento',anP))+'><b>'+anP.length+' chamado'+(anP.length>1?'s':'')+' do portal '+(anP.length>1?'seguem':'segue')+' em andamento</b> no Sensr: acompanhar com as equipes responsáveis.</li>');
    const vgCard='<section class="card vg"><div class="ch"><span class="mark"></span><h2>Visão Geral · Destaques e Pontos de Atenção</h2><span class="note">clique num item para ver os atendimentos</span></div>'+
      '<div class="vgg"><div class="vgc ok"><div class="vgt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg>Destaques</div><ul>'+DST.join('')+'</ul></div>'+
      '<div class="vgc at"><div class="vgt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>Pontos de Atenção</div><ul>'+ATN.join('')+'</ul></div></div></section>';
    rz.innerHTML=vgCard;
    rz.querySelectorAll('[data-vg]').forEach(x=>{const go=()=>VG[x.dataset.vg]();x.onclick=go;x.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
  }}
  {const ve=$('vEfic');if(ve)ve.innerHTML=cmpCard;}
  document.querySelectorAll('#vEfic .cmp [data-cm]').forEach(x=>{const [g,k]=x.dataset.cm.split('-');const q=QQ[g];const lb={sd:'resolvidos no mesmo dia',res:'resolvidos',es:'escalonados',ab:'seguem em andamento'}[k];const go=()=>openMix((g==='c'?'Com técnico':'Sem técnico')+' · '+lb,q[k].w,q[k].s);x.onclick=go;x.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
  el.querySelectorAll('.ovt .kpi').forEach(b=>b.onclick=()=>{OV_SEG=b.dataset.ov;OV_ALL={};renderOverall()});
  el.querySelectorAll('[data-mais]').forEach(b=>b.onclick=()=>{OV_ALL[b.dataset.mais]=!OV_ALL[b.dataset.mais];renderOverall()});
  el.querySelectorAll('[data-semloja]').forEach(b=>b.onclick=()=>openSensr('Sensr · '+b.dataset.semloja,semL.filter(c=>(c.area||'Sem loja')===b.dataset.semloja)));
  el.querySelectorAll('tr.rk').forEach(tr=>{const go=()=>tr.dataset.ov==='__sem'?openSensr('Sensr · chamados sem loja',semL):openLoja(M.get(tr.dataset.ov));tr.onclick=go;tr.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
}
function openLoja(x){
  const it=x.w.map(r=>({f:'Portal',id:r.id,dh:r.data+' '+(r.hora||''),cat:r.cat,sub:r.origem||'',txt:r.resumo,st:r.status,ok:isRes(r.status),es:/^escalad/i.test(r.st0||''),tp:r.tipo||'',fc:fechWa(r)}))
    .concat(x.s.map(c=>({f:'Sensr',id:c.id,dh:c.data+' '+(c.hora||''),cat:c.cat,sub:c.cat3||'',txt:c.assunto,st:c.status+(isEscS(c)?' · '+String(c.grupo).replace(/^sephora\s*-\s*/i,''):''),ok:c.ok,es:isEscS(c),tp:c.tipo||'',fc:fechTd(c)})))
    .sort((a,b)=>a.dh.localeCompare(b.dh));
  const S=ovStats(x.w,x.s);
  modal('Loja '+x.code+' · '+x.nome+' ('+it.length+')','<p class="sub" style="margin:0 0 8px">'+(x.tec?'Com técnico vinculado':'Sem técnico vinculado')+' · '+S.g+' no portal ('+S.nat+' na fila SEPHORA - NATAL) · '+S.sn+' no Sensr · '+S.res+' resolvidos · '+S.and+' em andamento · '+S.esc+' escalonados · '+S.inc+' incidentes · '+S.req+' requisições</p>'+
    (it.length?'<table class="det"><tr><th>Fonte</th><th>Abertura</th><th>Fechamento</th><th>ID</th><th>Tipo</th><th>Categoria</th><th>Descrição</th><th>Status</th></tr>'+it.map(r=>'<tr><td><span class="pill'+(r.f==='Sensr'?' tec':'')+'">'+r.f+'</span></td><td>'+esc(fmtD(r.dh.slice(0,10)).slice(0,5)+' '+r.dh.slice(11))+'</td>'+r.fc+'<td>'+esc(r.id)+'</td><td>'+esc(r.tp)+'</td><td>'+esc(r.cat)+(r.sub?'<br><small style="color:var(--muted)">'+esc(r.sub)+'</small>':'')+'</td><td>'+esc(r.txt||'')+'</td><td><span class="pill '+(r.ok?'ok':r.es?'bad':'')+'">'+esc(r.st)+'</span></td></tr>').join('')+'</table>':'<div class="empty">Nenhum atendimento desta loja no período.</div>'));
}
let G_WA={dias:0,tot:0,res:0,and:0,nat:0,esc:0,inc:0,req:0},G_SN=null;
function updGeral(){
  const el=$('geral');if(!el)return;
  const S=G_SN||{tot:0,res:0,and:0,esc:0,inc:0,req:0};const W=G_WA;
  const t=k=>W[k]+S[k];const tot=t('tot');
  const f1=v=>v.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});
  const mw=W.dias?W.tot/W.dias:0,ms=(G_SN&&S.dias)?S.tot/S.dias:0;
  const med=()=>'<div class="gc" data-g="med" role="button" tabindex="0" title="Clique para ver por dia"><div class="k">Média por dia</div><div class="v">'+f1(mw+ms)+'<small>atendimentos</small></div><div class="d">'+f1(mw)+' portal · '+(G_SN?f1(ms):'—')+' Sensr</div></div>';
  const base=W.nat+S.tot;const m=(k,lb,cls,show)=>'<div class="gc" data-g="'+k+'" role="button" tabindex="0" title="Clique para ver os atendimentos"><div class="k">'+lb+'</div><div class="v'+(cls?' '+cls:'')+'">'+nf.format(t(k))+(show?'<small>'+pct(t(k),k==='res'||k==='and'?base:tot)+'</small>':'')+'</div><div class="d">'+nf.format(W[k])+' portal · '+(G_SN?nf.format(S[k]):'—')+' Sensr</div></div>';
  el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-6"/></svg><div><div class="gk">Total Geral de Atendimentos</div><div class="gv gc" data-g="tot" role="button" tabindex="0" title="Clique para ver todos os atendimentos">'+nf.format(tot)+'</div></div>'+
   '<div class="gm">'+m('res','Resolvidos','ok',true)+m('and','Em andamento','es',true)+m('esc','Escalonados','',true)+m('inc','Incidentes','',true)+m('req','Requisições','',true)+med()+'</div>'+
   '<div class="gp"><span class="gc" data-g="wa" role="button" tabindex="0"><b>'+nf.format(W.tot)+'</b>abertos no portal</span><span class="gc" data-g="sn" role="button" tabindex="0"><b>'+(G_SN?nf.format(S.tot):'—')+'</b>abertos no Sensr</span></div>'+(G_SN?'':'<div class="gn">Dados do Sensr não carregados: o total mostra só o portal de Natal.</div>');
  el.querySelectorAll('.gc').forEach(x=>{const go=()=>openGeral(x.dataset.g);x.onclick=go;x.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
  renderPxs();renderOverall();
}
/* ---------- Portal x Sensr: mesma contagem da One-Page ---------- */
function renderPxs(){
  const el=$('vPxs');if(!el)return;
  const W=O_WA||[],S=(O_SN||[]).filter(c=>c.aberto),nat=W.filter(isNat),so=W.filter(r=>!isNat(r));
  const okW=W.filter(r=>isRes(r.status)),okS=S.filter(c=>c.ok),anW=W.filter(isAnd),anS=S.filter(c=>!c.ok),base=nat.length+S.length;
  const B=[['Abertos no portal',W.length,'pelos técnicos nas lojas',()=>openRows('Abertos no portal',W)],
    ['Fila SEPHORA - NATAL',nat.length,pct(nat.length,W.length,0)+' dos '+W.length+' do portal',()=>openRows('Portal · com chamado na fila SEPHORA - NATAL',nat)],
    ['Somente no portal',so.length,'sem chamado no Sensr',()=>openRows('Somente no portal',so)],
    ['Abertos no Sensr',S.length,'direto, sem passar pelo portal',()=>openSensr('Abertos direto no Sensr',S)],
    ['Resolvidos',okW.length+okS.length,pct(okW.length+okS.length,base,0)+' dos '+base+' no Sensr',()=>openMix('Resolvidos',okW,okS)],
    ['Em andamento',anW.length+anS.length,pct(anW.length+anS.length,base,0)+' dos '+base+' no Sensr',()=>openMix('Em andamento',anW,anS)]];
  const D=[];for(let d=F.de;d&&d<=F.ate;d=addDays(d,1))D.push(d);
  const ln=(lb,a,cls)=>'<tr'+(cls?' class="'+cls+'"':'')+'><td>'+lb+'</td>'+D.map(d=>'<td class="n">'+a.filter(x=>x.data===d).length+'</td>').join('')+'<td class="n tt">'+a.length+'</td></tr>';
  el.innerHTML='<section class="card pxs"><div class="ch"><span class="mark"></span><h2>Portal x Sensr · Fila SEPHORA - NATAL</h2><span class="note">chamado do portal que virou chamado no Sensr não entra em Abertos no Sensr · clique para ver</span></div>'+
    '<div class="pxg"><div class="pxb">'+B.map((b,i)=>'<button type="button" data-px="'+i+'"><small>'+b[0]+'</small><b>'+nf.format(b[1])+'</b><span>'+b[2]+'</span></button>').join('')+'</div>'+
    '<div class="pxt"><table><tr><th>Por dia</th>'+D.map(d=>'<th class="n">'+fmtD(d).slice(0,5)+'</th>').join('')+'<th class="n">Total</th></tr>'+
      ln('Abertos no portal',W)+ln('Fila SEPHORA - NATAL',nat,'sb')+ln('Somente no portal',so,'sb')+ln('Abertos no Sensr',S)+ln('Total de chamados',W.concat(S),'ft')+'</table></div></div></section>';
  el.querySelectorAll('[data-px]').forEach(b=>b.onclick=()=>B[+b.dataset.px][3]());
}
/* ---------- detalhes do total geral ---------- */
function openMix(title,w,s,back){
  const it=w.map(r=>({f:'Portal',id:r.id,dh:r.data+' '+(r.hora||''),lj:lojaNome(r.loja),cat:r.cat,sub:r.origem||'',txt:r.resumo,st:r.status,ok:isRes(r.status),es:/^escalad/i.test(r.st0||''),tp:r.tipo||'',fe:'',fc:fechWa(r)}))
    .concat(s.map(c=>({f:'Sensr',id:c.id,dh:c.data+' '+(c.hora||''),lj:c.loja?(String(c.solicitante||'').indexOf(c.loja)===0?c.solicitante:lojaNome(c.loja)):(c.area||c.solicitante),cat:c.cat,sub:c.cat3||'',txt:c.assunto,st:c.status+(isEscS(c)?' · '+String(c.grupo).replace(/^sephora\s*-\s*/i,''):''),ok:c.ok,es:isEscS(c),tp:c.tipo||'',fe:c.fech||'',fc:fechTd(c)})))
    .sort((a,b)=>a.dh.localeCompare(b.dh));
  modal(title+' ('+it.length+')','<p class="sub" style="margin:0 0 8px">'+w.length+' do portal de Natal · '+s.length+' do Sensr</p>'+
    (it.length?'<table class="det"><tr><th>Fonte</th><th>Abertura</th><th>Fechamento</th><th>ID</th><th>Loja</th><th>Tipo</th><th>Categoria</th><th>Descrição</th><th>Status</th></tr>'+it.map(r=>'<tr><td><span class="pill'+(r.f==='Sensr'?' tec':'')+'">'+r.f+'</span></td><td>'+esc(fmtD(r.dh.slice(0,10)).slice(0,5)+' '+r.dh.slice(11))+'</td>'+r.fc+'<td>'+esc(r.id)+'</td><td>'+esc(r.lj||'—')+'</td><td>'+esc(r.tp)+'</td><td>'+esc(r.cat)+(r.sub?'<br><small style="color:var(--muted)">'+esc(r.sub)+'</small>':'')+'</td><td>'+esc(r.txt||'')+'</td><td><span class="pill '+(r.ok?'ok':r.es?'bad':'')+'">'+esc(r.st)+'</span></td></tr>').join('')+'</table>':'<div class="empty">Nenhum atendimento.</div>'),back);
}
function openMed(){
  const W=O_WA||[],S=O_SN||[];const DS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];const L=[];
  for(let d=F.de;d&&d<=F.ate;d=addDays(d,1)){L.push({d:d,w:W.filter(r=>r.data===d),a:S.filter(c=>c.data===d),f:S.filter(c=>c.resolvido&&c.fech===d)})}
  const n=L.length||1;const f1=v=>v.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});
  modal('Média por dia · atendimentos por dia','<p class="sub" style="margin:0 0 8px">Média = portal ('+W.length+' ÷ '+n+' dias = '+f1(W.length/n)+') + Sensr ('+S.length+' chamados tratados ÷ '+n+' dias = '+f1(S.length/n)+') = <b>'+f1((W.length+S.length)/n)+'</b> por dia. Clique num dia para ver os atendimentos.</p>'+
    '<table class="det"><tr><th>Dia</th><th style="text-align:right">Portal de Natal</th><th style="text-align:right">Sensr abertos</th><th style="text-align:right">Sensr fechados</th></tr>'+
    L.map((x,i)=>'<tr class="rk" data-i="'+i+'"><td><b>'+DS[new Date(x.d+'T12:00:00').getDay()]+' '+esc(fmtD(x.d).slice(0,5))+'</b>'+'</td><td class="n">'+x.w.length+'</td><td class="n">'+x.a.length+'</td><td class="n">'+x.f.length+'</td></tr>').join('')+
    '<tr><td><b>Total</b></td><td class="n"><b>'+W.length+'</b></td><td class="n"><b>'+L.reduce((s,x)=>s+x.a.length,0)+'</b></td><td class="n"><b>'+L.reduce((s,x)=>s+x.f.length,0)+'</b></td></tr></table>'+
    '<p class="sub" style="margin:8px 0 0">O Sensr conta '+S.length+' chamados tratados: abertos no período mais os abertos antes e fechados no período. Por isso abertos + fechados por dia passa de '+S.length+': quem abriu e fechou no período aparece nas duas colunas.</p>');
  document.querySelectorAll('#modal tr.rk').forEach(tr=>tr.onclick=()=>{const x=L[+tr.dataset.i];openMix('Atendimentos de '+fmtD(x.d).slice(0,5),x.w,[...new Set(x.a.concat(x.f))],openMed)});
}
function openGeral(k){
  const W=O_WA||[],S=O_SN||[];
  if(k==='wa')return openRows('Abertos no portal',W);
  if(k==='sn')return openSensr('Abertos no Sensr',S);
  if(k==='med')return openMed();
  const G={tot:['Total geral de atendimentos',()=>true,()=>true],res:['Resolvidos',r=>isRes(r.status),c=>c.ok],and:['Em andamento',isAnd,c=>!c.ok],esc:['Escalonados',r=>/^escalad/i.test(r.st0||''),isEscS],inc:['Incidentes',r=>/incidente/i.test(r.tipo||''),c=>c.tipo==='Incidente'],req:['Requisições',r=>!/incidente/i.test(r.tipo||''),c=>c.tipo!=='Incidente']}[k];
  if(G)openMix(G[0],W.filter(G[1]),S.filter(G[2]));
}
/* ---------- Sensr ---------- */
let SENSR=[],SENSR_CIT=[];
function renderSensr(){
  const el=$('vSensr');if(!el)return;
  const box=m=>'<div class="card" style="margin-top:12px"><div class="empty">'+m+'</div></div>';
  if(!SENSR){O_SN=null;G_SN=null;updGeral();el.innerHTML=box('Dados do Sensr não carregados.');return}
  const inP=d=>!!d&&d>=(F.de||'')&&d<=(F.ate||'9999-12-31');
  const rs=SENSR.filter(c=>(inP(c.data)||inP(c.fech))&&(!F.loja||c.loja===F.loja)&&(!F.reg||storeBy().get(c.loja)?.regiao===F.reg)&&impOk(c,'s')).map(c=>Object.assign({},c,{ok:!!c.resolvido,resolvido:inP(c.fech)||(!!c.fm&&inP(c.data)),aberto:inP(c.data)}));
  const aw=rs.filter(c=>c.aberto),ant=rs.filter(c=>!c.aberto);
  const tot=rs.length;
  if(!tot){$('sensrNote').textContent='somente tickets vinculados · sem rascunhos';O_SN=[];G_SN={tot:0,res:0,and:0,esc:0,inc:0,req:0};updGeral();el.innerHTML=box('Nenhum chamado confirmado no Sensr para este filtro. Rascunhos não são contabilizados.');return}
  const sb=storeBy();
  const ok=rs.filter(c=>c.resolvido),ab=rs.filter(c=>!c.ok),okN=rs.filter(c=>c.ok),dep=rs.filter(c=>c.ok&&!c.resolvido),inc=rs.filter(c=>c.tipo==='Incidente'),sol=rs.filter(c=>c.tipo!=='Incidente');
  const srt=a=>a.sort((x,y)=>y[1]-x[1]||String(x[0]).localeCompare(String(y[0])));
  const cats=srt(count(rs,'cat'));const cmx=cats[0][1];
  const DS=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
  const ds=[F.de||aw.map(c=>c.data).sort()[0],F.ate||aw.map(c=>c.data).sort().pop()];const fim=ds[1];
  const dias=[];for(let d=ds[0];d<=fim;d=addDays(d,1)){const r=aw.filter(c=>c.data===d);dias.push({k:d,n:r.length,rows:r,f:rs.filter(c=>c.resolvido&&c.fech===d).length,lb:DS[new Date(d+'T12:00:00').getDay()]+' '+d.slice(8)})}
  const hOf=c=>parseInt((c.hora||'').slice(0,2),10);
  const hs=aw.map(hOf).filter(h=>!isNaN(h));const hrs=[];
  if(hs.length)for(let h=Math.min(...hs);h<=Math.max(...hs);h++){const r=aw.filter(c=>hOf(c)===h);hrs.push({k:String(h),n:r.length,rows:r,lb:h+'h'})}
  $('sensrNote').textContent='chamados do Sensr.IT abertos ou fechados de '+fmtD(ds[0]).slice(0,5)+' a '+fmtD(fim).slice(0,5)+' · segue os filtros de data e loja';
  const GN={};
  const esR=rs.filter(c=>c.grupo&&!/^sephora\s*-\s*(sd|natal)$/i.test(c.grupo));
  const esD=srt(count(esR,c=>{const k=c.grupo.replace(/^sephora\s*-\s*/i,'').trim();return GN[k.toUpperCase()]||k}));
  O_SN=rs;G_SN={dias:dias.length,tot:tot,res:okN.length,and:ab.length,esc:esR.length,inc:inc.length,req:sol.length};updGeral();
  const ativS=activeStores();const comS=new Set(rs.map(c=>c.loja));const lojS=ativS.filter(l=>comS.has(l.codigo)),naoS=ativS.filter(l=>!comS.has(l.codigo));
  const outras=[...comS].filter(c=>c&&!ativS.some(l=>l.codigo===c)).length;
  const sNome=new Map();rs.forEach(c=>{if(c.loja&&!sNome.has(c.loja)){const l=sb.get(c.loja);sNome.set(c.loja,l?c.loja+' · '+l.nome:c.solicitante)}});
  const sAll=[...new Set(rs.filter(c=>c.loja).map(c=>c.loja))].map(code=>{const r=rs.filter(c=>c.loja===code);return [code,r.length,r.filter(c=>c.tipo==='Incidente').length,srt(count(r,'cat'))[0]]});
  const sHi=[...sAll].sort((x,y)=>y[1]-x[1]||y[2]-x[2]||x[0].localeCompare(y[0])),sLo=[...sAll].sort((x,y)=>x[1]-y[1]||x[2]-y[2]||x[0].localeCompare(y[0]));
  const semLoja=rs.filter(c=>!c.loja).length;
  const pk2=items=>{const ns=[...new Set(items.map(i=>i.n).filter(n=>n>0))].sort((a,b)=>b-a);const cut=ns.length>1?ns[1]:(ns[0]||1);return items.filter(i=>i.n>=cut).map(i=>i.k)};
  const vbars=(items,attr)=>{const mx=Math.max(1,...items.map(i=>i.n));const top=pk2(items);return '<div class="vb">'+items.map(i=>'<div class="col'+(top.includes(i.k)?' pk':'')+'" role="button" tabindex="0" '+attr+'="'+esc(i.k)+'" aria-label="'+esc(i.lb+': '+i.n)+'"><span class="val">'+i.n+'</span><span class="bar" style="height:'+(i.n/mx*100)+'%"></span></div>').join('')+'</div><div class="vbl">'+items.map(i=>'<span'+(top.includes(i.k)?' class="pk"':'')+'>'+esc(i.lb)+'</span>').join('')+'</div>'+(items.some(i=>i.f!=null)?'<div class="vbl">'+items.map(i=>'<span style="color:var(--green);font-weight:600">✓ '+i.f+'</span>').join('')+'</div>':'')};
  const li5=L=>L.slice(0,5).map(([code,n,i,m],k)=>'<li><span class="pos">'+(k+1)+'</span><span><span class="nm">'+esc(sNome.get(code))+'</span><br><span class="pb">Principal: '+esc(m[0])+' ('+m[1]+')</span></span><span class="q"><b>'+n+'</b> ('+pct(n,tot)+')</span></li>').join('');
  const vm2=n=>n>5?'<button type="button" class="vermais">Ver ranking completo ('+n+' lojas) →</button>':'';
  /* horário: faixas */
  const manha=hrs.filter(i=>+i.k<12).reduce((s,i)=>s+i.n,0),noite=hrs.filter(i=>+i.k>=18).reduce((s,i)=>s+i.n,0);
  /* pico por dia (linha do tempo) */
  const hh=hrs.map(i=>+i.k),h0=hh[0],h1=hh[hh.length-1];const pos=h=>(h1>h0?(h-h0)/(h1-h0)*92+4:50)+'%';
  const hj=p=>p.map(h=>h+'h').join(', ').replace(/, ([^,]*)$/,' e $1');
  let tl='<div class="tl"><div></div><div class="ax">'+hh.map(h=>'<span style="left:'+pos(h)+'">'+h+'h</span>').join('')+'</div><div></div>';
  dias.filter(d=>d.n>0).forEach(d=>{const cs=hh.map(h=>d.rows.filter(c=>hOf(c)===h).length);const mx=Math.max(...cs);const pk=hh.filter((h,i)=>cs[i]===mx&&mx>0);const s=Math.min(40,18+mx*1.6);
    tl+='<div class="d">'+esc(d.lb)+'</div><div class="tr">'+hh.map(h=>'<span class="gh" style="left:'+pos(h)+'"></span>').join('')+pk.map(h=>'<button type="button" class="dot" data-pd="'+d.k+'" data-ph="'+h+'" aria-label="'+esc(d.lb+', '+h+'h: '+mx)+'" style="left:'+pos(h)+';width:'+s+'px;height:'+s+'px">'+mx+'</button>').join('')+'</div><div class="p">Pico <b>'+hj(pk)+'</b> · '+d.n+' no dia</div>'});
  tl+='</div>';
  /* donut */
  let segs=cats.slice(0,6);const rest=cats.slice(6).reduce((s,c)=>s+c[1],0);if(rest)segs=segs.concat([['Demais categorias',rest]]);
  const R=60,C=2*Math.PI*R;let off=0;
  const arcs=segs.map(([c,n],i)=>{const len=n/tot*C;const s='<circle r="'+R+'" cx="85" cy="85" fill="none" stroke="'+SHADES[i]+'" stroke-width="30" stroke-dasharray="'+len.toFixed(2)+' '+(C-len).toFixed(2)+'" stroke-dashoffset="'+(-off).toFixed(2)+'" transform="rotate(-90 85 85)"><title>'+esc(c)+': '+n+' ('+pct(n,tot)+')</title></circle>';off+=len;return s}).join('');
  const donut='<svg viewBox="0 0 170 170" role="img" aria-label="Chamados por categoria, total '+tot+'">'+arcs+'<text x="85" y="84" text-anchor="middle" font-family="Montserrat,Arial,sans-serif" font-weight="800" font-size="26" fill="#000000">'+nf.format(tot)+'</text><text x="85" y="103" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11" fill="#333333">chamados</text></svg><ul class="lg">'+segs.map(([c,n],i)=>'<li><i style="background:'+SHADES[i]+(SHADES[i]==='#D6D6D6'?';outline:1px solid #C4C4C4':'')+'"></i>'+esc(c)+' <b>'+pct(n,tot)+'</b></li>').join('')+'</ul>';
  /* destaques */
  const icat=srt(count(inc,'cat'))[0];const pd=[...dias].sort((a,b)=>b.n-a.n||a.k.localeCompare(b.k))[0];
  const hi=[['target','Principal motivo',cats[0][0],cats[0][1]+' chamados · '+pct(cats[0][1],tot)+' do total'],
    ['store','Maior volume',sHi.length?sNome.get(sHi[0][0]):'—',sHi.length?sHi[0][1]+' chamados ('+pct(sHi[0][1],tot)+')':''],
    ['wrench','Problema técnico mais recorrente',icat?icat[0]:'—',icat?icat[1]+' incidentes':''],
    ['trend','Variação no volume','Pico em '+fmtD(pd.k).slice(0,5),pd.n+' no dia · média de '+(aw.length/dias.length).toLocaleString('pt-BR',{maximumFractionDigits:1})+' por dia']];
  const ch=(t,n,ok)=>'<div class="ch"><span class="mark'+(ok?' ok':'')+'"></span><h2>'+t+'</h2>'+(n?'<span class="note">'+n+'</span>':'')+'</div>';
  /* entrada x fechamento + ponte com o 1º relatório */
  const fx=dias.map(d=>({k:d.k,lb:d.lb,a:d.n,f:d.f}));const fmx=Math.max(1,...fx.map(x=>Math.max(x.a,x.f)));
  const sal=ok.length-aw.length;
const ponte='';
  const comp=[[ok.length-ant.length,'Entraram e fecharam no período','okw','#15803D'],[dep.length,'Entraram e fecharam depois de '+fmtD(fim).slice(0,5),'dep','#86C99B'],[ab.length,'Entraram e seguem em andamento','ab','#E3001B'],[ant.length,'Abertos antes de '+fmtD(ds[0]).slice(0,5)+' e fechados no período','ant','#3A3A3A']].filter(c=>c[0]>0);
  const efc='<section class="card ef-card" style="margin-top:14px">'+ch('Entrada x Fechamento no Período','clique nos números para ver os chamados')+
    '<div class="ef ef2"><div class="efl">'+
      '<div class="efk">'+
        '<div class="k1" data-ef="aw" role="button" tabindex="0"><small>Entraram</small><b>'+aw.length+'</b><span>abertos de '+fmtD(ds[0]).slice(0,5)+' a '+fmtD(fim).slice(0,5)+'</span></div>'+
        '<div class="k2" data-ef="ok" role="button" tabindex="0"><small>Fechados</small><b>'+ok.length+'</b><span>fechados no período</span></div>'+
        '<div class="k3" data-ef="sal" role="button" tabindex="0"><small>Saldo</small><b style="color:'+(sal>=0?'var(--green)':'var(--red)')+'">'+(sal>=0?'+':'−')+Math.abs(sal)+'</b><span>'+(sal>=0?'fechamos '+sal+' a mais do que entrou':'entraram '+(-sal)+' a mais do que fechamos')+'</span></div>'+
        '<div class="k4" data-ef="tot" role="button" tabindex="0"><small>Tratados Semana</small><b>'+nf.format(tot)+'</b><span>'+aw.length+' que entraram + '+ant.length+' anteriores</span></div>'+
      '</div>'+
      '<div class="efc"><div class="t">Composição dos '+nf.format(tot)+' chamados tratados</div>'+
        '<div class="sb">'+comp.map(c=>'<i data-ef="'+c[2]+'" role="button" tabindex="0" title="'+esc(c[1])+': '+c[0]+'" style="flex:'+c[0]+';background:'+c[3]+'">'+c[0]+'</i>').join('')+'</div>'+
        '<ul>'+comp.map(c=>'<li data-ef="'+c[2]+'" role="button" tabindex="0"><i style="background:'+c[3]+'"></i>'+esc(c[1])+'<b>'+c[0]+'</b></li>').join('')+'</ul></div>'+
    '</div>'+
    '<div class="efr"><div class="t">Entrada x fechamento por dia</div>'+
      '<div class="gb">'+fx.map(x=>'<div><i data-ef="da" data-d="'+x.k+'" role="button" tabindex="0" title="'+x.a+' entraram em '+fmtD(x.k).slice(0,5)+'" style="height:'+(x.a/fmx*100)+'%"><span>'+x.a+'</span></i><i class="f" data-ef="df" data-d="'+x.k+'" role="button" tabindex="0" title="'+x.f+' fechados em '+fmtD(x.k).slice(0,5)+'" style="height:'+(x.f/fmx*100)+'%"><span>'+x.f+'</span></i></div>').join('')+'</div>'+
      '<div class="gl">'+fx.map(x=>{const d=x.f-x.a;return '<span>'+esc(x.lb)+'<em style="color:'+(d>=0?'var(--green)':'var(--red)')+'">'+(d>=0?'+':'−')+Math.abs(d)+'</em></span>'}).join('')+'</div>'+
      '<div class="lg"><span><i></i>Entraram no dia</span><span><i class="f"></i>Fechados no dia</span><span>número embaixo do dia = saldo (fechados − entraram)</span></div>'+
    '</div></div>'+ponte+'</section>';
  el.innerHTML=
   '<section class="grid kpis skp2" aria-label="Indicadores do Sensr">'+
   '<button class="card kpi" type="button" data-s="tot"><div class="top">'+icon('headset')+'<span>Chamados Abertos</span></div><div class="row"><span class="big">'+nf.format(aw.length)+'</span><span class="var neutral" style="color:var(--black)">no período</span></div><span class="sub">abertos de '+fmtD(ds[0]).slice(0,5)+' a '+fmtD(fim).slice(0,5)+' · '+aw.filter(c=>c.tipo==='Incidente').length+' incidentes · '+aw.filter(c=>c.tipo!=='Incidente').length+' solicitações · '+ab.length+' em andamento</span></button>'+
   '<button class="card kpi" type="button" data-s="ok"><div class="top">'+icon('check')+'<span>Chamados Fechados</span></div><div class="row"><span class="big">'+nf.format(okN.length)+'</span><span class="var neutral" style="color:var(--black)">'+pct(okN.length,tot)+'</span></div><span class="sub">'+ok.length+' fechados até '+fmtD(fim).slice(0,5)+' + '+dep.length+' depois · '+ab.length+' em andamento</span></button>'+
   '<button class="card kpi" type="button" data-s="esc"><div class="top">'+icon('escal')+'<span>Escalonamentos</span></div><div class="row"><span class="big">'+pct(esR.length,tot)+'</span></div><span class="sub">'+esR.length+' de '+tot+' escalonados'+(esD.length?' · '+esc(esD.slice(0,2).map(d=>d[0]+' '+d[1]).join(', '))+(esD.length>2?'…':''):'')+'</span></button>'+
   '<button class="card kpi" type="button" data-s="loj"><div class="top">'+icon('store')+'<span>Lojas com Chamado</span></div><div class="row"><span class="big">'+lojS.length+'<span style="font-size:22px;color:var(--muted)"> / '+ativS.length+'</span></span><span class="var neutral" style="color:var(--black)">'+pct(lojS.length,ativS.length)+'<small>das lojas ativas</small></span></div><span class="sub">Lojas ativas no filtro atual'+(outras?' · +'+outras+' outras lojas no Sensr':'')+'</span></button>'+
   '<button class="card kpi" type="button" data-s="nao"><div class="top">'+icon('storex')+'<span>Lojas sem Chamado</span></div><div class="row"><span class="big"'+(naoS.length?' style="color:var(--red)"':'')+'>'+naoS.length+'</span><span class="var neutral" style="color:var(--black)">'+pct(naoS.length,ativS.length)+'<small>das lojas ativas</small></span></div><span class="sub">'+(naoS.length?esc(naoS.slice(0,3).map(l=>l.codigo+' '+l.nome).join(', '))+(naoS.length>3?'…':''):'Todas as lojas ativas abriram chamado')+'</span></button>'+
   '</section>'+efc+
   '<section class="grid mid">'+
   '<div class="card ccat">'+ch('Principais Chamados','clique para detalhar')+'<div class="sb2">'+cats.map(([c,n])=>'<div class="r" role="button" tabindex="0" data-c="'+esc(c)+'"><span>'+esc(c)+'</span><span class="tr2"><span class="t" style="width:'+(n/cmx*100)+'%"></span></span><span class="n">'+n+' <small>'+pct(n,tot)+'</small></span></div>').join('')+'</div></div>'+
   '<div class="card t5c" data-rk="hi">'+ch('Top 5 Lojas com Mais Chamados','todas as lojas do Sensr')+'<ol class="t5">'+li5(sHi)+'</ol>'+vm2(sAll.length)+'</div>'+
   '<div class="card t5c c-top" data-rk="lo">'+ch('Top 5 Lojas com Menos Chamados','entre as que abriram chamado',true)+'<ol class="t5 low">'+li5(sLo)+'</ol>'+vm2(sAll.length)+'</div>'+
   '</section>'+
   '<section class="grid trend">'+
   '<div class="card">'+ch('Volumetria por Dia','barra = abertos no dia · ✓ = fechados no dia')+vbars(dias,'data-d')+'</div>'+
   '<div class="card">'+ch('Chamados por Horário','hora do cadastro')+vbars(hrs,'data-h')+'<div class="ins"><span><b>'+pct(manha,aw.length)+'</b>antes das 12h ('+manha+')</span><span><b>'+pct(noite,aw.length)+'</b>a partir das 18h ('+noite+')</span></div></div>'+
   '</section>'+
   '<section class="grid pico"><div class="card">'+ch('Pico de Horário por Dia','bolinha no horário de pico · tamanho = volume · clique para detalhar')+tl+'</div></section>'+
   '<section class="grid low">'+
   '<div class="card">'+ch('Chamados por Categoria')+'<div class="dn">'+donut+'</div></div>'+
   '<div class="dark"><div class="ch">'+icon('star')+'<h2>Destaques do Período</h2></div><div class="hi">'+hi.map(h=>'<div>'+icon(h[0])+'<div class="k">'+esc(h[1])+'</div><div class="v">'+esc(h[2])+'</div><div class="d">'+esc(h[3])+'</div></div>').join('')+'</div></div>'+
   '</section>';
  const bind=(sel,fn)=>el.querySelectorAll(sel).forEach(x=>{const go=e=>{if(e)e.stopPropagation();fn(x)};x.onclick=go;x.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
  const SS={tot:['Sensr · abertos no período',aw],ok:['Sensr · fechados',okN],esc:['Sensr · escalonados para outros grupos',esR],loj:['Sensr · chamados das lojas ativas',rs.filter(c=>lojS.some(l=>l.codigo===c.loja))]};
  bind('.skp2 .kpi',x=>x.dataset.s==='nao'?openStores(naoS,[],true):openSensr(SS[x.dataset.s][0],SS[x.dataset.s][1]));
  bind('.sb2 .r',x=>openSensr('Sensr · '+x.dataset.c,rs.filter(c=>c.cat===x.dataset.c)));
  bind('.vb .col[data-d]',x=>openSensr('Sensr · abertos em '+fmtD(x.dataset.d),rs.filter(c=>c.data===x.dataset.d)));
  bind('.vb .col[data-h]',x=>openSensr('Sensr · abertos das '+x.dataset.h+'h às '+x.dataset.h+'h59',aw.filter(c=>hOf(c)===+x.dataset.h)));
  bind('.tl .dot',x=>openSensr('Sensr · '+fmtD(x.dataset.pd)+' das '+x.dataset.ph+'h às '+x.dataset.ph+'h59',rs.filter(c=>c.data===x.dataset.pd&&hOf(c)===+x.dataset.ph)));
  {const EF={aw:['Sensr · chamados que entraram no período',()=>aw],ok:['Sensr · chamados fechados no período',()=>ok],okw:['Sensr · fechados que entraram no período',()=>ok.filter(c=>c.aberto)],ant:['Sensr · abertos antes de '+fmtD(ds[0]).slice(0,5)+' e fechados no período',()=>ant],dep:['Sensr · entraram no período e fecharam depois',()=>dep],ab:['Sensr · seguem em andamento',()=>ab],tot:['Sensr · chamados tratados no período',()=>rs]};
   const efDias=()=>{modal('Entrada x fechamento por dia','<p class="sub" style="margin:0 0 8px">Clique num número para ver os chamados.</p><table class="det"><tr><th>Dia</th><th style="text-align:right">Entraram</th><th style="text-align:right">Fechados</th><th style="text-align:right">Saldo</th></tr>'+fx.map(x=>'<tr><td><b>'+esc(x.lb)+'</b></td><td class="n"><a class="efm" data-t="a" data-d="'+x.k+'">'+x.a+'</a></td><td class="n"><a class="efm" data-t="f" data-d="'+x.k+'">'+x.f+'</a></td><td class="n" style="color:'+(x.f-x.a>=0?'var(--green)':'var(--red)')+'">'+(x.f-x.a>=0?'+':'−')+Math.abs(x.f-x.a)+'</td></tr>').join('')+'<tr><td><b>Total</b></td><td class="n"><b>'+aw.length+'</b></td><td class="n"><b>'+ok.length+'</b></td><td class="n"><b>'+(sal>=0?'+':'−')+Math.abs(sal)+'</b></td></tr></table>'+(ok.length>fx.reduce((s,x)=>s+x.f,0)?'<p class="sub" style="margin:8px 0 0">'+(ok.length-fx.reduce((s,x)=>s+x.f,0))+' chamado fechado sem data de fechamento no relatório (T111420, atualizado manualmente) entra só no total.</p>':''));
     document.querySelectorAll('#modal a.efm').forEach(a=>a.onclick=()=>openSensr(a.dataset.t==='a'?'Sensr · entraram em '+fmtD(a.dataset.d).slice(0,5):'Sensr · fechados em '+fmtD(a.dataset.d).slice(0,5),a.dataset.t==='a'?aw.filter(c=>c.data===a.dataset.d):ok.filter(c=>c.fech===a.dataset.d),efDias))};
   bind('[data-ef]',x=>{const k=x.dataset.ef;if(k==='sal')return efDias();if(k==='da')return openSensr('Sensr · entraram em '+fmtD(x.dataset.d).slice(0,5),aw.filter(c=>c.data===x.dataset.d));if(k==='df')return openSensr('Sensr · fechados em '+fmtD(x.dataset.d).slice(0,5),ok.filter(c=>c.fech===x.dataset.d));const e=EF[k];if(e)openSensr(e[0],e[1]())})}
  el.querySelectorAll('.t5c').forEach(b=>b.onclick=()=>openRankS(b.dataset.rk==='hi'?'Sensr · ranking de lojas com mais chamados':'Sensr · ranking de lojas com menos chamados',b.dataset.rk==='hi'?sHi:sLo,tot,rs,sNome,semLoja));
}
function openRankS(title,list,tot,rs,sNome,semLoja){
  modal(title+' ('+list.length+' lojas)','<p class="sub" style="margin:0 0 8px">Todas as lojas que abriram chamado no Sensr no período'+(semLoja?' · '+semLoja+' chamado(s) abertos por pessoas, sem loja, ficam fora do ranking':'')+'. Clique numa loja para ver os chamados.</p><table class="det"><tr><th>#</th><th>Loja</th><th style="text-align:right">Chamados</th><th style="text-align:right">% do total</th><th style="text-align:right">Incidentes</th><th>Principal categoria</th></tr>'+list.map(([code,n,i,m],k)=>'<tr class="rk" data-rk="'+esc(code)+'"><td class="pos">'+(k+1)+'º</td><td>'+esc(sNome.get(code))+'</td><td style="text-align:right;font-weight:700">'+n+'</td><td style="text-align:right">'+pct(n,tot)+'</td><td style="text-align:right">'+i+'</td><td>'+esc(m[0])+' ('+m[1]+')</td></tr>').join('')+'</table>');
  document.querySelectorAll('#modal tr.rk').forEach(tr=>tr.onclick=()=>openSensr('Sensr · '+sNome.get(tr.dataset.rk),rs.filter(c=>c.loja===tr.dataset.rk),()=>openRankS(title,list,tot,rs,sNome,semLoja)));
}
const fechWa=r=>'<td>—</td>';
const fechTd=c=>'<td style="white-space:nowrap">'+(!c?'<span style="color:var(--muted)">—</span>':c.fech?esc(fmtD(c.fech).slice(0,5))+(F.ate&&c.fech>F.ate?'<br><small style="color:var(--muted)">após o período</small>':''):(c.resolvido||c.fm)?'Fechado<br><small style="color:var(--muted)">sem data no relatório</small>':'<span style="color:var(--red);font-weight:600">Em aberto</span>')+'</td>';
function openSensr(title,list,back){
  const s=[...list].sort((a,b)=>(a.data+a.hora).localeCompare(b.data+b.hora));
  modal(title+' ('+s.length+')','<table class="det"><tr><th>Chamado</th><th>Abertura</th><th>Fechamento</th><th>Solicitante</th><th>Categoria</th><th>Assunto</th><th>Status</th></tr>'+s.map(c=>'<tr><td>'+esc(c.id)+'</td><td>'+esc(fmtD(c.data).slice(0,5)+' '+c.hora)+'</td>'+fechTd(c)+'<td>'+esc(c.solicitante)+'</td><td>'+esc(c.cat)+(c.cat3?'<br><small style="color:var(--muted)">'+esc(c.cat3)+'</small>':'')+'</td><td>'+esc(c.assunto)+'</td><td><span class="pill '+(c.ok?'ok':'bad')+'">'+esc(c.status)+'</span></td></tr>').join('')+'</table>',back);
}
/* ---------- details modal ---------- */
let MESC=null;
function modal(title,body,back){
  if(MESC)document.removeEventListener('keydown',MESC);
  $('modal').innerHTML='<div class="mod" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><div class="box"><header><h3>'+esc(title)+'</h3>'+(back?'<button class="btn" type="button" id="mBack" aria-label="Voltar ao ranking">← Voltar</button>':'')+'<button class="btn" type="button" id="mClose">'+icon('x')+'Fechar</button></header><div class="bd">'+body+'</div></div></div>';
  const close=()=>{$('modal').innerHTML='';document.removeEventListener('keydown',esck);MESC=null};
  const esck=e=>{if(e.key==='Escape')close()};
  MESC=esck;document.addEventListener('keydown',esck);
  $('mClose').onclick=close;$('mClose').focus();
  if(back)$('mBack').onclick=back;
  $('modal').querySelector('.mod').onclick=e=>{if(e.target.classList.contains('mod'))close()};
}
function openRows(title,list,back){
  const s=[...list].sort((a,b)=>(a.data+a.hora).localeCompare(b.data+b.hora));
  modal(title+' ('+s.length+')',s.length?'<table class="det"><tr><th>Abertura</th><th>Fechamento</th><th>Loja</th><th>Categoria</th><th>Origem</th><th>Resumo</th><th>Status</th></tr>'+s.map(r=>'<tr><td>'+esc(fmtD(r.data).slice(0,5))+' '+esc(r.hora||'')+'</td>'+fechWa(r)+'<td>'+esc(r.loja)+'</td><td>'+esc(r.cat)+'</td><td>'+esc(r.origem||'—')+'</td><td>'+esc(r.resumo)+'</td><td><span class="pill '+(isRes(r.status)?'ok':/escalado|pendente|sem retorno|andamento/i.test(r.status)?'bad':'')+'">'+esc(r.status)+'</span></td></tr>').join('')+'</table>':'<p class="empty">Nenhuma solicitação.</p>',back);
}
function openRank(title,list,totInc,rows){
  modal(title+' ('+list.length+' lojas)','<p class="sub" style="margin:0 0 8px">Problemas técnicos = acionamentos sem as dúvidas de procedimento. Clique numa loja para ver os acionamentos.</p><table class="det"><tr><th>#</th><th>Loja</th><th style="text-align:right">Problemas técnicos</th><th style="text-align:right">% do total</th><th style="text-align:right">Solicitações</th><th>Principal categoria</th></tr>'+list.map(([code,n,t,m],i)=>'<tr class="rk" data-rk="'+esc(code)+'"><td class="pos">'+(i+1)+'º</td><td>'+esc(lojaNome(code))+'</td><td style="text-align:right;font-weight:700">'+n+'</td><td style="text-align:right">'+pct(n,totInc)+'</td><td style="text-align:right">'+t+'</td><td>'+(m?esc(m[0])+' ('+m[1]+')':'—')+'</td></tr>').join('')+'</table>');
  document.querySelectorAll('#modal tr.rk').forEach(tr=>tr.onclick=()=>openRows('Loja '+lojaNome(tr.dataset.rk),rows.filter(r=>r.loja===tr.dataset.rk),()=>openRank(title,list,totInc,rows)));
}
function openStores(stores,rows,none){
  const list=stores.map(l=>{const sr=rows.filter(r=>r.loja===l.codigo);return [l,sr.length,sr.filter(isInc).length,sr.length?count(sr,'cat')[0][0]:'—']}).sort((a,b)=>b[1]-a[1]||a[0].codigo.localeCompare(b[0].codigo));
  modal(none?'Lojas que não acionaram':'Lojas ativas no filtro',list.length?'<table class="det"><tr><th>Loja</th><th>UF</th><th>Região</th><th style="text-align:right">Solicitações</th><th style="text-align:right">Problemas técnicos</th><th>Principal motivo</th></tr>'+list.map(x=>'<tr><td><b>'+esc(x[0].codigo)+'</b> '+esc(x[0].nome)+'</td><td>'+esc(x[0].uf||'')+'</td><td>'+esc(x[0].regiao)+'</td><td class="n">'+x[1]+'</td><td class="n">'+x[2]+'</td><td>'+esc(x[3])+'</td></tr>').join('')+'</table>':'<p class="empty">Nenhuma loja.</p>');
}

async function snap(){
  if(!window.html2canvas)throw new Error('O gerador de imagem não carregou.');
  const el=$('report');
  return html2canvas(el,{scale:2,backgroundColor:'#F5F5F5',useCORS:true,windowWidth:Math.max(1440,el.scrollWidth)});
}
async function save(filename,data){
 const url=URL.createObjectURL(data),a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
const stamp=()=>'dashboard-natal-2026-sephora-'+F.de+'_a_'+F.ate;
$('bPng').onclick=async()=>{try{toast('Gerando imagem…');const c=await snap();const b=await new Promise(r=>c.toBlob(r,'image/png'));await save(stamp()+'.png',b)}catch(e){toast(e.message)}};
/* ---------- abas ---------- */
(function(){
  const setTab=t=>{const r=$('report');if(!r)return;r.dataset.tab=t;document.querySelectorAll('.tabs [data-tab]').forEach(b=>{const on=b.dataset.tab===t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)})};
  document.querySelectorAll('.tabs [data-tab]').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
  setTab('full');
})();
$('bPdf').onclick=()=>window.print();
/* ---------- filters ---------- */
const onF=()=>{F.de=$('fDe').value||F.de;F.ate=$('fAte').value||F.ate;if(F.de>F.ate){const t=F.de;F.de=F.ate;F.ate=t;$('fDe').value=F.de;$('fAte').value=F.ate}F.loja=$('fLoja').value;F.reg=$('fReg').value;F.cat=$('fCat').value;F.tipo=$('fTipo').value;F.st=$('fSt').value;F.imp=$('fImp').value;render()};
['fDe','fAte','fLoja','fReg','fCat','fTipo','fSt','fImp'].forEach(id=>$(id).addEventListener('change',onF));
$('bClear').onclick=()=>{F.de='';F.ate='';F.loja=F.reg=F.cat=F.tipo=F.st=F.imp='';['fLoja','fReg','fCat','fTipo','fSt','fImp'].forEach(id=>$(id).value='');setupFilters();render()};

const regioes={'Sudeste':['SP','RJ','ES','MG'],'Sul':['PR','RS','SC'],'Centro-Oeste':['DF','GO','MT','MS'],'Norte':['AC','AM','AP','PA','RO','RR','TO'],'Nordeste':['AL','BA','CE','MA','PB','PE','PI','RN','SE']};
const hora=h=>/^([01]\d|2[0-3]):[0-5]\d$/.test(h||'')?h:'';
function drawReport(report){
 const lojas=report.lojas.map(l=>({...l,uf:UFX[l.codigo]||'',regiao:Object.keys(regioes).find(r=>regioes[r].includes(UFX[l.codigo]))||'Não informada'}))
 const acionamentos=report.acionamentos.map(a=>({...a,hora:hora(a.hora),
   cat:a.cat===CHK?CHK:a.cat==='Cadastro de produto'?'Erro Cadastro do Produto':SephoraCore.techCats.includes(a.cat)?a.cat:'Outro',origem:a.equip==='Abertura de Loja'?'Health Check':'Técnico',
   st0:a.status==='Apoio Service Desk'?'Escalado para Service Desk':/^Resolvido/i.test(a.status||'')?'Resolvido':'Pendente',
   status:!a.chamado?'Somente no portal':a.aberto?'Em andamento':'Resolvido',
   tipo:['Incidente','Requisição'].includes(a.tipo)?a.tipo:(a.cat==='Dúvida de procedimento'?'Requisição':'Incidente'),resumo:a.resumo||''}))
 const semFiltro=!F.de||F.de===$('fDe').min&&F.ate===$('fAte').max
 if(semFiltro)F.de=F.ate=''
 DB={...report,lojas,acionamentos,fonte:'Portal de Natal · Supabase',demo:false}
 SENSR=[...new Map(report.sensr.map(c=>[c.id,{cat:'Atendimento em loja',cat3:'',tipo:'Requisição',grupo:'',status:'Vinculado',fech:'',resolvido:false,...c,hora:hora(c.hora),solicitante:lojas.find(l=>l.codigo===c.loja)?.nome||(c.loja?String(SephoraCore.storeLabel(c.loja)||c.loja).replace(/^\d{4}\s*-\s*/,''):'Sem loja')}])).values()]
 setupFilters();render()
}
let busy=false,prior=''
async function refresh(manual){
 if(busy)return
 busy=true
 try{
  const report=await Cloud.dashboard()
  const fp=JSON.stringify([report.lojas,report.acionamentos,report.sensr,report.hoje])
  if(manual||fp!==prior){drawReport(report);prior=fp}else $('hUpd').textContent=report.atualizado
  if(manual)toast('Dados atualizados')
 }catch(error){$('app').hidden=true;$('modal').innerHTML='';$('syncState').textContent=CLIENTE?'Falha ao atualizar. Volte ao Portal do Cliente.':'Falha ao atualizar. Reabra a Coordenação.';console.error(error)}
 finally{busy=false}
}
$('bImp').onclick=()=>refresh(true)
const first=Cloud.report();drawReport(first);prior=JSON.stringify([first.lojas,first.acionamentos,first.sensr,first.hoje])
setInterval(()=>{if(!document.hidden&&!$('modal').childElementCount&&!document.activeElement.matches('input,select'))refresh(false)},CLIENTE?300000:60000)
})();

});

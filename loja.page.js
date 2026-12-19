
Cloud.start('loja',function(){
"use strict";
const C=window.SephoraCore,{$,esc,norm}=C;
const qInput=$('qStore'),pick=$('storePick'),qrBox=$('qrBox'),countEl=$('storeCount');
let lojas=[];

function initialCode(){
 const h=location.hash.slice(1).trim();
 if(/^[0-9]{4}$/.test(h))return h;
 const p=new URLSearchParams(location.search).get('loja')||'';
 return /^[0-9]{4}$/.test(p.trim())?p.trim():'';
}
function fillSelect(selected){
 const q=norm(qInput.value);
 const list=lojas.filter(l=>!q||norm(l.label).includes(q));
 countEl.textContent=list.length+' de '+lojas.length+' lojas';
 pick.innerHTML='<option value="">Selecione a loja</option>'+list.map(l=>'<option value="'+esc(l.codigo)+'"'+(l.codigo===selected?' selected':'')+'>'+esc(l.label)+'</option>').join('');
}
async function loadQr(codigo){
 if(!/^[0-9]{4}$/.test(codigo||'')){
  qrBox.innerHTML='<section class="t-card qr-empty">Selecione uma loja acima para exibir o QR Code oficial.</section>';
  return;
 }
 qrBox.innerHTML='<section class="t-card qr-empty">Carregando QR Code…</section>';
 try{
  const info=await Cloud.storeQr(codigo);
  if(location.hash!=='#'+info.codigo)history.replaceState(null,'','#'+info.codigo);
  const directUrl=new URL('#'+info.codigo,location.href.split('#')[0].split('?')[0]).href;
  qrBox.innerHTML='<div class="qr-poster-lg">'+
   '<div class="qp-brand">SEPHORA · PONTO DE VALIDAÇÃO TÉCNICA</div>'+
   '<h2>'+esc(info.loja)+'</h2>'+
   '<div class="qp-svg">'+C.qrSvg(info.payload)+'</div>'+
   '<span class="qr-code-tag">VERIFICADOR: '+esc(info.secret)+'</span>'+
   '<p class="qp-hint">Exibir ao técnico no check-in e nos checkpoints durante o atendimento presencial.<br>Atualizado em '+esc(new Date().toLocaleTimeString('pt-BR'))+'.</p>'+
   '<div class="qr-actions no-print">'+
    '<button type="button" id="enlargeQr" aria-pressed="false">Ampliar QR</button>'+
    '<button type="button" class="dark" data-print>🖨 Imprimir cartaz</button>'+
    '<button type="button" id="btnRefreshQr">🔄 Atualizar QR</button>'+
    '<button type="button" id="btnCopyStoreLink">🔗 Copiar link desta loja</button>'+
   '</div>'+
   '<p id="copyNote" class="no-print" style="margin:10px 0 0;font-size:12px;color:var(--green)"></p>'+
  '</div>';
  $('enlargeQr').onclick=()=>{
   const active=qrBox.querySelector('.qr-poster-lg').classList.toggle('expanded');
   $('enlargeQr').textContent=active?'Voltar':'Ampliar QR';
   $('enlargeQr').setAttribute('aria-pressed',String(active));
  };
  $('btnRefreshQr').onclick=()=>loadQr(info.codigo);
  $('btnCopyStoreLink').onclick=async()=>{
   try{await navigator.clipboard.writeText(directUrl);$('copyNote').textContent='Link direto da loja copiado!'}
   catch{prompt('Copie o link direto desta loja:',directUrl)}
  };
 }catch(e){
  qrBox.innerHTML='<section class="t-card qr-empty" style="color:var(--red)">Não foi possível carregar o QR Code: '+esc(e.message)+'</section>';
 }
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&qrBox.querySelector('.expanded'))$('enlargeQr').click()});
async function init(){
 try{
  const res=await Cloud.storeQr();
  lojas=res.lojas||[];
  const pre=initialCode();
  fillSelect(pre);
  if(pre&&lojas.some(l=>l.codigo===pre))await loadQr(pre);
  else await loadQr('');
 }catch(e){
  pick.innerHTML='<option value="">Erro ao carregar</option>';
  qrBox.innerHTML='<section class="t-card qr-empty" style="color:var(--red)">Falha ao carregar lista de lojas: '+esc(e.message)+'</section>';
 }
}
qInput.oninput=()=>{
 const cur=pick.value;
 fillSelect(cur);
};
pick.onchange=()=>loadQr(pick.value);
window.addEventListener('hashchange',()=>{
 const cod=initialCode();
 if(cod&&cod!==pick.value){qInput.value='';fillSelect(cod);loadQr(cod)}
});
init();
});

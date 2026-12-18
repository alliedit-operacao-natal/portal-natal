(function(){
'use strict'
const url='https://kkhzmywtuluacnrtkxue.supabase.co',apikey='sb_publishable_dcVZwrkuBK6z6korPB3BSQ_BgFtE4rl'
const sessionKey='natal.auth.v1', C=SephoraCore
let reportData=null
let auth,role,staff=[],qr={},shifts=[],access=null,chain=Promise.resolve(),busy=0,failed=false
const read=()=>JSON.parse(localStorage.getItem(sessionKey)||'null')
const session=()=>auth?{email:auth.user.email,name:'Coordenação'}:role==='cliente'?{email:'Leitura',name:'Sephora'}:null
async function request(path,body,bearer){
 const response=await fetch(url+path,{method:'POST',headers:{apikey,'Content-Type':'application/json',...(bearer?{Authorization:'Bearer '+bearer}:{})},body:JSON.stringify(body)})
 const result=await response.json()
 if(!response.ok)throw Error(result.code==='23505'?'Registro duplicado.':result.code==='42501'?'Acesso limitado à Coordenação.':result.msg||result.message||'Falha na conexão')
 return result
}
let refreshing
async function rpc(fn,args){
 if(auth&&read()?.user?.id===auth.user.id&&read().expires_at>auth.expires_at)auth=read()
 if(auth&&auth.expires_at<Date.now()/1000+45){
  refreshing??=request('/auth/v1/token?grant_type=refresh_token',{refresh_token:auth.refresh_token}).finally(()=>refreshing=null)
  auth=await refreshing;localStorage.setItem(sessionKey,JSON.stringify(auth))
 }
 return request('/rest/v1/rpc/natal_'+fn,args,auth?.access_token)
}
const admin=(acao,pacote={})=>rpc('admin',{acao,pacote})
function hydrate(res){
 staff=res.rows; shifts=res.visitas
 C.baseStores.splice(0,C.baseStores.length,...res.stores)
 qr=Object.fromEntries(res.qr.map(q=>[C.norm(q.store),q]))
}
function status(text,bad=false){
 const el=document.getElementById('syncState')
 el.textContent=text;el.style.color=bad?'#b00020':'#225f48'
}
function logout(){
 if(auth){request('/auth/v1/logout',{},auth.access_token).catch(()=>{});localStorage.removeItem(sessionKey)}
 location.replace(location.pathname)
}
async function staffData(record){
 if(record)hydrate(await admin('tecnico',{...record,lojaId:record.store.slice(0,4)}))
 return {stores:C.baseStores,rows:staff}
}
function action(label,fn){
 const b=document.createElement('button');b.textContent=label;b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){status(e.message,true)}finally{b.disabled=false}}
 document.getElementById('cloudBar').append(b)
}
async function start(profile,render){
 role=profile
 const panel=document.querySelector('.app')
 panel.hidden=true
 document.body.insertAdjacentHTML('afterbegin','<div id="cloudBar" style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:9px;padding:10px;background:white;font-size:13px"><strong id="syncState" role="status">Conectando ao Supabase…</strong></div>')
 try{
 if(role==='cliente'){
  const chave=location.hash.slice(1)
  if(!/^[0-9a-f-]{36}$/i.test(chave))throw Error('Abra o link de leitura emitido pela Coordenação.')
  shifts=await rpc('cliente',{chave})
 }else if(role!=='tecnico'){
  auth=read()
  if(!auth)return login()
  try{
   if(role==='dashboard')reportData=await rpc('dashboard',{})
   else hydrate(await admin('ler'))
  }catch(e){auth=null;return login(e.message)}
  if(role==='dashboard')action('Voltar à Coordenação',()=>location.href='coordenacao.html')
  action('Sair',logout)
  if(role==='coordenacao'){
   action('Gerar link do cliente',async()=>{
    if(!confirm('Gerar link de leitura por sete dias e invalidar o anterior?'))return
    const {id}=await admin('link');prompt('Copie o link de leitura',new URL('cliente.html#'+id,location.href).href)
   })
   action('Revogar link',async()=>{if(confirm('Invalidar o link do cliente?')){await admin('revogar');status('Link revogado')}})
  }
  window.addEventListener('storage',e=>{if(e.key===sessionKey&&!e.newValue)location.reload()})
 }
 panel.hidden=false
 status(role==='tecnico'?'Check-in com nome, loja e QR':role==='cliente'?'Somente leitura':'Supabase conectado')
 render()
 }catch(e){panel.hidden=true;status(e.message,true);action('Tentar novamente',()=>location.reload())}
}
function login(message){
 status(message||'Acesso da Coordenação · Supabase',!!message)
 document.body.insertAdjacentHTML('beforeend',`<main class="auth-shell"><form class="auth-card" id="cloudLogin"><div class="auth-kicker">SEPHORA · ALLIED IT</div><h1>Gestão de atendimentos</h1><label>E-mail corporativo<input type="email" id="cloudEmail" required autocomplete="username"></label><label>Senha<input type="password" id="cloudPass" required minlength="8" autocomplete="current-password"></label><button class="dark auth-btn">Entrar</button><button type="submit" value="signup">Primeiro acesso · cadastrar senha</button><p>Use seu endereço autorizado. No primeiro acesso, confirme o e-mail e volte a esta página.</p><p role="alert" id="cloudErr"></p></form></main>`)
 const form=document.getElementById('cloudLogin')
 form.onsubmit=async e=>{
  e.preventDefault()
  const msg=document.getElementById('cloudErr')
  try{
   const signup=e.submitter?.value==='signup'
   const login=await request('/auth/v1/'+(signup?'signup':'token?grant_type=password'),{email:form.querySelector('#cloudEmail').value.trim(),password:form.querySelector('#cloudPass').value})
   if(!login.access_token){msg.textContent='Confira seu e-mail de confirmação antes de entrar.';return}
   auth=login;if(role==='dashboard')await rpc('dashboard',{});else await admin('ler');localStorage.setItem(sessionKey,JSON.stringify(login));location.reload()
  }catch(err){auth=null;msg.textContent=err.message}
 }
}
function save(data,before){
 const old=JSON.parse(before||'[]')
 for(const x of data){
  if(JSON.stringify(x)===JSON.stringify(old.find(y=>y.visit===x.visit)))continue
  const copy=structuredClone(x),secret=access
  busy++;status('Salvando…')
  chain=chain.then(async()=>{
   if(failed)return
   copy._rev=x._rev||0
   x._rev=await rpc('salvar',{x:copy,chave:secret?.chave||null,leitura:secret?.leitura||null})
   status('Salvo no Supabase')
  }).catch(e=>{failed=true;status('Não salvo. '+e.message,true);alert('Falha ao salvar. '+e.message+' Recarregue antes de continuar.')}).finally(()=>busy--)
 }
}
window.addEventListener('beforeunload',e=>{if(busy||failed){e.preventDefault();e.returnValue=true}})
window.Cloud={start,report:()=>reportData,dashboard:()=>rpc('dashboard',{}),staffData,save,logout,session,qrs:()=>qr,directory:()=>staff,load:()=>shifts,
 async check(nome,loja,leitura){const r=await rpc('ponto',{nome_in:nome,codigo:loja.slice(0,4),leitura});access={...r,leitura};return r},
 async refresh(){if(busy||failed)return null
 const res=role==='cliente'?await rpc('cliente',{chave:location.hash.slice(1)}):await admin('ler')
 if(busy||failed)return null
 if(role==='cliente')shifts=res;else hydrate(res)
 return shifts},
 saveQR(q){admin('qr',q).catch(e=>status('QR não salvo. '+e.message,true))}
}
})();

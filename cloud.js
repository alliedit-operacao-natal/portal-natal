(function(){
'use strict'
const url='https://kkhzmywtuluacnrtkxue.supabase.co',apikey='sb_publishable_dcVZwrkuBK6z6korPB3BSQ_BgFtE4rl'
const sessionKey='natal.auth.v1',clientKey='natal.cliente.v1',techKey='natal.tecnico.v1',C=SephoraCore
const uuidRe=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i
let reportData=null
// ?previa: a Coordenacao ve os outros acessos sem gravar nada
const previa=typeof location!=='undefined'&&/[?&]previa(=|&|$)/.test(location.search||'')
function somenteLeitura(fn,args){return previa&&!['delta','testes','versao','dashboard','onepage'].includes(fn)&&!(fn==='admin'&&args?.acao==='ler')}
let testes=new Set()
const INTERVALO_MINIMO=60000,INTERVALO_OCULTO=120000,INTERVALO_SEGURANCA=300000
let ultimaCarga=0,ultimaMarca=null,semVersao=false
let auth,clientAuth=null,clientLinkInfo=null,role,staff=[],qr={},shifts=[],access=null,chain=Promise.resolve(),busy=0,failed=false
const read=()=>{try{return JSON.parse(localStorage.getItem(sessionKey)||'null')}catch{return null}}
const readSession=k=>{try{return JSON.parse(sessionStorage.getItem(k)||'null')}catch{return null}}
const writeSession=(k,v)=>{if(v==null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,JSON.stringify(v))}
const session=()=>previa&&role==='cliente'?{email:'pré-visualização',name:'Cliente Sephora'}:auth?{email:auth.user.email,name:'Coordenação'}:role==='cliente'&&clientAuth?{email:clientAuth.usuario,name:'Cliente Sephora'}:role==='tecnico'&&access?{email:access.usuario,name:access.nome,loja:access.loja,id:access.id}:null
async function request(path,body,bearer){
 const response=await fetch(url+path,{method:'POST',headers:{apikey,'Content-Type':'application/json',...(bearer?{Authorization:'Bearer '+bearer}:{})},body:JSON.stringify(body)})
 const result=await response.json()
 if(!response.ok)throw Error(result.code==='23505'?'Registro duplicado.':result.code==='42501'?'Acesso limitado à Coordenação.':result.msg||result.message||'Falha na conexão')
 return result
}
let refreshing
// pre-visualizacao do cliente: mesmo corte de texto que o banco faz
const semTexto=r=>({...r,acionamentos:(r.acionamentos||[]).map(a=>({...a,resumo:a.cat,equip:a.equip==='Abertura de Loja'?a.equip:''}))})
async function rpc(fn,args){
 if(somenteLeitura(fn,args))throw Error('Visualização somente leitura.')
 if(auth&&read()?.user?.id===auth.user.id&&read().expires_at>auth.expires_at)auth=read()
 if(auth&&auth.expires_at<Date.now()/1000+45){
  refreshing??=request('/auth/v1/token?grant_type=refresh_token',{refresh_token:auth.refresh_token}).finally(()=>refreshing=null)
  auth=await refreshing;localStorage.setItem(sessionKey,JSON.stringify(auth))
 }
 return request('/rest/v1/rpc/natal_'+fn,args,auth?.access_token)
}
const admin=(acao,pacote={})=>rpc('admin',{acao,pacote})
function hydrate(res){
 staff=res.rows; shifts=res.visitas.filter(v=>!v.isTestShift); clientLinkInfo=res.clienteLink||null
 C.baseStores.splice(0,C.baseStores.length,...res.stores)
 qr=Object.fromEntries(res.qr.map(q=>[C.norm(q.store),q]))
}
// Gestao: baixa so as visitas e cadastros que mudaram (015_delta.sql).
let cache={visitas:new Map(),base:null,marcaBase:null},semDelta=false
async function lerGestao(){
 if(!semDelta){
  try{
   const conhecidas=Object.fromEntries([...cache.visitas].map(([id,v])=>[id,v.marca]))
   const r=await rpc('delta',{conhecidas,marca_base:cache.marcaBase})
   const base=r.base||cache.base
   const visitas=new Map(r.ordem.map(([id,marca])=>[id,{marca,dados:r.mudadas[id]??cache.visitas.get(id)?.dados}]))
   if(!base||[...visitas.values()].some(v=>!v.dados))throw Error('Carga incompleta. Recarregue a página.')
   cache={visitas,base,marcaBase:r.marcaBase}
   return structuredClone({...base,visitas:[...visitas.values()].map(v=>v.dados)})
  }catch(e){if(!/natal_delta/.test(e.message))throw e;semDelta=true}
 }
 return admin('ler')
}
function status(text,bad=false){
 const el=document.getElementById('syncState')
 el.textContent=text;el.style.color=bad?'#b00020':'#225f48'
}
function logout(){
 if(previa)return
 if(role==='cliente'&&clientAuth){
  rpc('sair',{perfil:'cliente',sessao:clientAuth.sessao}).catch(()=>{})
  writeSession(clientKey,null)
  location.replace(location.pathname+location.hash)
  return
 }
 if(role==='tecnico'&&access){
  if(access.chave)rpc('sair',{perfil:'tecnico',sessao:access.chave}).catch(()=>{})
  writeSession(techKey,null)
  sessionStorage.removeItem('natalNome')
  location.replace(location.pathname)
  return
 }
 if(auth){request('/auth/v1/logout',{},auth.access_token).catch(()=>{});localStorage.removeItem(sessionKey)}
 location.replace(location.pathname)
}
function randomPassword(len=10){
 const alphabet='abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
 const bytes=crypto.getRandomValues(new Uint8Array(len))
 return Array.from(bytes,b=>alphabet[b%alphabet.length]).join('')
}
function extractUuid(raw){
 const v=String(raw||'').trim()
 const candidate=v.includes('#')?v.split('#').pop().trim():v
 return uuidRe.test(candidate)?candidate:''
}
async function staffData(record){
 if(record)hydrate(await admin('tecnico',{...record,lojaId:record.store.slice(0,4)}))
 return {stores:C.baseStores,rows:staff}
}
function action(label,fn){
 const b=document.createElement('button');b.textContent=label;b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){status(e.message,true)}finally{b.disabled=false}}
 document.getElementById('cloudBar').append(b)
}
async function openClientLinkDialog(){
 const {acessos=[]}=await rpc('cliente_acesso',{})
 let dlg=document.getElementById('box')
 if(!dlg){dlg=document.createElement('dialog');dlg.id='box';document.body.append(dlg)}
 dlg.className=''
 const activeInfo='<p style="font-size:12.5px;color:var(--muted);margin:0 0 12px">Cada pessoa tem link, senha e autenticador próprios, válidos por 7 dias. Gerar de novo para o mesmo e-mail troca só o acesso dele.</p>'+
  (acessos.length?'<p style="font-size:12.5px;margin:0 0 12px"><b>Acessos ativos:</b><br>'+acessos.map(a=>C.esc(a.usuario)+' (até '+C.esc(new Date(a.validade).toLocaleDateString('pt-BR'))+')').join('<br>')+'</p>':'')
 dlg.innerHTML='<button type="button" style="float:right" data-close-dialog>Fechar</button><h2>Gerar link protegido do Cliente</h2>'+activeInfo+
  '<form id="clientLinkGen" autocomplete="off">'+
  '<label>Usuário ou e-mail autorizado<input id="lnkUser" required minlength="3" maxlength="120" placeholder="Ex.: nome.sobrenome@sephora.com"></label>'+
  '<label>Senha de acesso (mín. 8 caracteres)<div style="display:flex;gap:8px;align-items:center"><input id="lnkPass" type="text" required minlength="8" maxlength="128" style="flex:1;margin:5px 0 0" value="'+C.esc(randomPassword(10))+'"><button type="button" id="lnkRand" style="margin:5px 0 0;white-space:nowrap">Gerar outra senha</button></div></label>'+
  '<p id="errorMsg" role="alert"></p>'+
  '<div class="t-sub" style="margin:12px 0 0"><button type="submit" class="dark">Gerar link com login</button></div>'+
  '</form>'
 dlg.showModal()
 dlg.querySelector('#lnkRand').onclick=()=>{dlg.querySelector('#lnkPass').value=randomPassword(10)}
 dlg.querySelector('#clientLinkGen').onsubmit=async e=>{
  e.preventDefault()
  const btn=e.target.querySelector('button[type="submit"]')
  const err=dlg.querySelector('#errorMsg')
  const usuario=dlg.querySelector('#lnkUser').value.trim().toLowerCase()
  const senha=dlg.querySelector('#lnkPass').value
  err.textContent=''
  if(usuario.length<3){err.textContent='Informe um usuário ou e-mail com pelo menos 3 caracteres.';return}
  if(senha.length<8){err.textContent='A senha precisa ter pelo menos 8 caracteres.';return}
  btn.disabled=true
  try{
   const res=await rpc('cliente_acesso',{usuario_in:usuario,senha_in:senha})
   clientLinkInfo=res
   const link=new URL('cliente.html#'+res.id,location.href).href
   const fullText='Portal do Cliente Sephora (Operação Natal)\nLink: '+link+'\nUsuário: '+usuario+'\nSenha: '+senha+'\nValidade: '+new Date(res.validade).toLocaleString('pt-BR')
   dlg.innerHTML='<button type="button" style="float:right" data-close-dialog>Fechar</button><h2>Link protegido criado</h2>'+
    '<p style="font-size:13px;color:var(--green);font-weight:700;margin:0 0 10px">✓ Compartilhe o link e as credenciais apenas com o público autorizado.</p>'+
    '<label>Link de leitura<input id="outLink" readonly value="'+C.esc(link)+'"></label>'+
    '<label>Usuário<input id="outUser" readonly value="'+C.esc(usuario)+'"></label>'+
    '<label>Senha (exibida somente agora)<input id="outPass" readonly value="'+C.esc(senha)+'"></label>'+
    '<p id="copyState" style="font-size:12.5px;color:var(--muted);margin:0 0 8px"></p>'+
    '<div class="t-sub" style="margin:0"><button type="button" class="dark" id="copyAll">Copiar acesso completo</button><button type="button" id="copyOnlyLink">Copiar apenas o link</button><button type="button" id="lnkOutro">Cadastrar outro</button></div>'
   const copyMsg=dlg.querySelector('#copyState')
   dlg.querySelector('#lnkOutro').onclick=()=>{dlg.close();openClientLinkDialog().catch(x=>status(x.message,true))}
   dlg.querySelector('#copyAll').onclick=async()=>{try{await navigator.clipboard.writeText(fullText);copyMsg.textContent='Acesso completo copiado.'}catch{copyMsg.textContent='Não foi possível copiar automaticamente. Selecione os campos acima.'}}
   dlg.querySelector('#copyOnlyLink').onclick=async()=>{try{await navigator.clipboard.writeText(link);copyMsg.textContent='Link copiado.'}catch{copyMsg.textContent='Não foi possível copiar automaticamente. Selecione o campo do link.'}}
   status('Link do cliente atualizado ('+usuario+')')
  }catch(ex){err.textContent=ex.message;btn.disabled=false}
 }
}
// Coordenacao: quem tem autenticador, redefinir (celular perdido) e ligar/desligar
async function openMfaDialog(acao='ler',p_alvo=null){
 const r=await rpc('mfa',{acao,p_alvo})
 let dlg=document.getElementById('box')
 if(!dlg){dlg=document.createElement('dialog');dlg.id='box';document.body.append(dlg)}
 dlg.className=''
 const nome=a=>'Cliente · '+a.slice(4)
 dlg.innerHTML='<button type="button" style="float:right" data-close-dialog>Fechar</button><h2>Autenticador (MFA)</h2>'+
  '<p>Portal do Cliente: <b>'+(r.ativo?'código exigido no login':'desligado, entra só com senha')+'</b></p>'+
  '<p><button type="button" id="mfaLiga">'+(r.ativo?'Desligar para todos':'Ligar')+'</button></p>'+
  (r.itens.length?r.itens.map(i=>'<p style="display:flex;justify-content:space-between;gap:12px;align-items:center;margin:8px 0"><span>'+C.esc(nome(i.alvo))+' — '+(i.confirmado?'cadastrado':'aguardando o primeiro código')+'</span><button type="button" data-alvo="'+C.esc(i.alvo)+'">Redefinir</button></p>').join(''):'<p>Ninguém cadastrou o autenticador ainda.</p>')+
  '<p id="errorMsg" role="alert"></p>'
 if(!dlg.open)dlg.showModal()
 const refazer=(a,alvo)=>openMfaDialog(a,alvo).catch(e=>{dlg.querySelector('#errorMsg').textContent=e.message})
 dlg.querySelector('#mfaLiga').onclick=()=>{if(confirm(r.ativo?'Desligar o código do Portal do Cliente?':'Voltar a exigir o código?'))refazer(r.ativo?'desligar':'ligar')}
 dlg.querySelectorAll('[data-alvo]').forEach(b=>b.onclick=()=>{if(confirm('Redefinir o autenticador de '+nome(b.dataset.alvo)+'? No próximo login será feito um novo cadastro.'))refazer('redefinir',b.dataset.alvo)})
}
// Planilha do Sensr (.xlsx) lida no proprio navegador; para o banco vao so numero, loja, datas, categoria, grupo e situacao
async function lerXlsx(buf){
 const v=new DataView(buf),td=new TextDecoder(),arq={}
 let fim=buf.byteLength-22;while(fim>=0&&v.getUint32(fim,true)!==0x06054b50)fim--
 if(fim<0)throw Error('Arquivo inválido. Envie o .xlsx exportado do Sensr.')
 let p=v.getUint32(fim+16,true)
 for(let i=v.getUint16(fim+10,true);i>0;i--){
  const metodo=v.getUint16(p+10,true),tam=v.getUint32(p+20,true),n=v.getUint16(p+28,true),extra=v.getUint16(p+30,true),com=v.getUint16(p+32,true),local=v.getUint32(p+42,true)
  const nome=td.decode(new Uint8Array(buf,p+46,n))
  if(nome==='xl/sharedStrings.xml'||nome==='xl/worksheets/sheet1.xml'){
   const ini=local+30+v.getUint16(local+26,true)+v.getUint16(local+28,true),bytes=new Uint8Array(buf,ini,tam)
   arq[nome]=metodo===0?td.decode(bytes):await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()
  }
  p+=46+n+extra+com
 }
 const un=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#(\d+);/g,(_,c)=>String.fromCharCode(c)).replace(/&amp;/g,'&')
 const textos=[...(arq['xl/sharedStrings.xml']||'').matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m=>un([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(x=>x[1]).join('')))
 return [...(arq['xl/worksheets/sheet1.xml']||'').matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map(linha=>{
  const o=[]
  for(const c of linha[1].matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)){
   const col=[...c[1]].reduce((a,l)=>a*26+l.charCodeAt(0)-64,0)-1,corpo=c[3]||'',num=(corpo.match(/<v>([\s\S]*?)<\/v>/)||[])[1]
   o[col]=/t="s"/.test(c[2])?textos[+num]:un(num??(corpo.match(/<t[^>]*>([\s\S]*?)<\/t>/)||[])[1]??'')
  }
  return o
 })
}
function itensSensr(linhas){
 const cab=(linhas[0]||[]).map(h=>String(h||'').trim())
 const falta=['idTicket','Status','Dt_cad','Hr_cad','Assunto','Empresa','SubCategoria'].filter(n=>!cab.includes(n))
 if(falta.length)throw Error('Planilha sem as colunas: '+falta.join(', '))
 const iso=d=>{const m=String(d||'').match(/^\s*(\d{2})\/(\d{2})\/(\d{4})/);return m?m[3]+'-'+m[2]+'-'+m[1]:null}
 const itens=new Map();let portal=0
 linhas.slice(1).forEach(l=>{
  // o Sensr exporta "R123456-não categorizado" antes da classificacao: o numero e o mesmo chamado
  const g=n=>String(l[cab.indexOf(n)]??'').trim(),id=g('idTicket').replace(/\s*-\s*n[aã]o\s+categori.*$/i,''),assunto=g('Assunto')
  if(!id||g('Empresa').toUpperCase()!=='SEPHORA'||!iso(g('Dt_cad')))return
  // grupo SEPHORA - NATAL e aberturas de plantao/ocorrencias do proprio portal ja contam na coluna Portal
  if(/sephora\s*-\s*natal/i.test(g('Grupo técnico'))||/(Plant[aã]o em Loja|Ocorr[eê]ncia CH-\d+) \|.*\bOS (EXP|TST)-/i.test(assunto)){portal++;return}
  const loja=(g('idLocations').match(/-\s*(\d{4})\b/)||g('solicitante').match(/^(\d{4})\b/)||g('Gestor').match(/^(\d{4})\b/)||assunto.match(/(?:Loja:?\s*|\|\s*)(\d{4})\b/i)||[])[1]||''
  itens.set(id,{id,loja,data:iso(g('Dt_cad')),hora:g('Hr_cad').slice(0,5),fech:iso(g('Data Fechamento'))||iso(g('Data Resolução')),
   cat:g('SubCategoria'),cat3:g('Categoria de 3 nível'),tipo:/incidente/i.test(g('Tipo'))?'Incidente':'Requisição',grupo:g('Grupo técnico'),status:g('Status')})
 })
 return {itens:[...itens.values()],portal}
}
function campoSensr(){
 const campo=document.createElement('input');campo.type='file';campo.id='sensrArq';campo.accept='.xlsx';campo.hidden=true
 campo.onchange=async()=>{
  const arquivo=campo.files[0];if(!arquivo)return
  try{
   status('Lendo a planilha do Sensr…')
   const {itens,portal}=itensSensr(await lerXlsx(await arquivo.arrayBuffer()))
   if(!itens.length)throw Error('Nenhum chamado da Sephora na planilha.')
   const r=await rpc('sensr_importar',{itens})
   status('Sensr importado: '+r.gravados+' chamados ('+portal+' do próprio portal ignorados) · total no banco '+r.total)
  }catch(e){status('Sensr não importado. '+e.message,true)}
  campo.value=''
 }
 document.getElementById('cloudBar').append(campo)
 return campo
}
// Segunda etapa do login: codigo do aplicativo autenticador (026_mfa.sql)
function pedirCodigo(form,res,usuario){
 let box=form.querySelector('.mfa')
 if(!box){box=document.createElement('div');box.className='mfa';form.querySelector('button[type="submit"]').before(box)}
 const chave=res.segredo||''
 box.innerHTML=(res.mfa==='cadastrar'
  ?'<p><b>Primeiro acesso com autenticador</b><br>1. Instale o Okta Verify, o Microsoft Authenticator ou o Google Authenticator. No Okta Verify, toque em +, escolha Other (Outro) e digite a chave.<br>2. Toque no link abaixo (no celular) ou adicione uma conta digitando a chave.<br>3. Digite o código de 6 números que o aplicativo mostrar.</p>'+
   '<p><a href="otpauth://totp/'+encodeURIComponent('Portal Sephora:'+usuario)+'?secret='+C.esc(chave)+'&issuer='+encodeURIComponent('Portal Sephora')+'">Abrir no aplicativo autenticador</a></p>'+
   '<p>Chave: <code style="font-size:14px;word-break:break-all;user-select:all">'+C.esc(chave.replace(/(.{4})/g,'$1 ').trim())+'</code></p>'
  :'')+
  '<label>Código do autenticador<input type="text" class="mfa-code" required inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="6 números"></label>'
 box.querySelector('.mfa-code').focus()
}
const codigoMfa=form=>{const c=form.querySelector('.mfa-code');return c?{codigo_in:c.value.trim()}:{}}
function clientLogin(render,message){
 const panel=document.querySelector('.app')
 panel.hidden=true
 const hashKey=extractUuid(location.hash.slice(1))
 status(message||'Acesso restrito · Portal do Cliente',!!message)
 const prev=document.querySelector('.auth-shell');if(prev)prev.remove()
 document.body.insertAdjacentHTML('beforeend',`<main class="auth-shell"><form class="auth-card" id="clientLogin" autocomplete="off"><div class="auth-kicker">SEPHORA · PORTAL DO CLIENTE</div><h1>Acesso ao link de leitura</h1><p class="auth-sub">${hashKey?'Link identificado. Informe o usuário e a senha enviados pela Coordenação.':'Cole o link recebido e informe seu usuário e senha.'}</p>${hashKey?'':'<label>Link ou código de leitura<input type="text" id="clientLinkInput" required placeholder="Cole o link enviado pela Coordenação"></label>'}<label>Usuário ou e-mail autorizado<input type="text" id="clientUser" required autocapitalize="none" spellcheck="false" autocomplete="username"></label><label>Senha do link<input type="password" id="clientPass" required autocomplete="current-password" placeholder="Digite a senha do link"></label><button class="dark auth-btn" type="submit">Entrar no portal</button><p class="auth-err" role="alert" id="clientErr"></p><div class="auth-foot">Credenciais individuais emitidas pela Coordenação Allied IT com validade de 7 dias.</div></form></main>`)
 const form=document.getElementById('clientLogin')
 form.onsubmit=async e=>{
  e.preventDefault()
  const btn=form.querySelector('button[type="submit"]'),msg=document.getElementById('clientErr')
  const chave=hashKey||extractUuid(form.querySelector('#clientLinkInput')?.value)
  msg.textContent=''
  if(!chave){msg.textContent='Confira o link ou código enviado pela Coordenação.';return}
  btn.disabled=true
  try{
   const res=await rpc('cliente_entrar',{chave,usuario_in:form.querySelector('#clientUser').value.trim(),senha_in:form.querySelector('#clientPass').value,...codigoMfa(form)})
   if(res?.mfa){pedirCodigo(form,res,form.querySelector('#clientUser').value.trim().toLowerCase());msg.textContent=res.erro||'';return}
   if(!res||!res.ok){msg.textContent=res?.erro||'Não foi possível validar o acesso.';return}
   clientAuth={chave,sessao:res.sessao,usuario:res.usuario}
   writeSession(clientKey,clientAuth)
   shifts=res.visitas||[]
   if(location.hash!=='#'+chave)location.hash='#'+chave
   form.closest('.auth-shell')?.remove()
   action('Sair',logout)
   panel.hidden=false
   status('Somente leitura · Sessão autenticada')
   render()
  }catch(err){msg.textContent=err.message}
  finally{btn.disabled=false}
 }
}
function techLoginScreen(render,message){
 const panel=document.querySelector('.app')
 panel.hidden=true
 status(message||'Acesso do Técnico · Loja',!!message)
 const prev=document.querySelector('.auth-shell');if(prev)prev.remove()
 document.body.insertAdjacentHTML('beforeend',`<main class="auth-shell"><form class="auth-card" id="techLoginForm" autocomplete="off"><div class="engemon" role="img" aria-label="Engemon IT"></div><h1>Área do Técnico</h1><label>Usuário<input type="text" id="techLoginUser" required autocapitalize="none" spellcheck="false" autocomplete="username" placeholder="Ex.: marina.2303" aria-describedby="loginHint"></label><p id="loginHint">Primeiro nome + ponto + código da loja</p><label>Senha<input type="password" id="techLoginPass" required autocomplete="current-password" placeholder="Digite sua senha"></label><button class="dark auth-btn" type="submit">Entrar</button><p class="auth-err" role="alert" id="techLoginErr"></p><div class="partner-credit">Projeto Sephora - Operação Natal 2026 em&nbsp;parceria&nbsp;com&nbsp;a <strong>Allied IT</strong><br>Responsável pela gestão do painel</div></form></main>`)
 const form=document.getElementById('techLoginForm')
 form.onsubmit=async e=>{
  e.preventDefault()
  const btn=form.querySelector('button[type="submit"]'),msg=document.getElementById('techLoginErr')
  msg.textContent=''
  btn.disabled=true
  try{
   const usuario_in=form.querySelector('#techLoginUser').value.trim().toLowerCase()
   const res=await rpc(usuario_in==='teste.000'?'tecnico_previa':'tecnico_entrar',{usuario_in,senha_in:form.querySelector('#techLoginPass').value})
   if(!res||!res.ok){msg.textContent=res?.erro||'Não foi possível entrar.';return}
   access={...res,leitura:null}
   writeSession(techKey,res.chave?{chave:res.chave}:null)
   shifts=res.turno?[res.turno]:[]
   form.closest('.auth-shell')?.remove()
   action('Sair',logout)
   panel.hidden=false
   status('Conectado · '+res.usuario)
   render()
  }catch(err){msg.textContent=err.message}
  finally{btn.disabled=false}
 }
}
async function start(profile,render,tela='dashboard'){
 role=profile
 const panel=document.querySelector('.app')
 panel.hidden=true
 document.body.insertAdjacentHTML('afterbegin','<div id="cloudBar" style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:9px;padding:10px;background:white;font-size:13px"><strong id="syncState" role="status">'+(profile==='tecnico'||profile==='cliente'||profile==='painel_cliente'?'Conectando…':'Conectando ao Supabase…')+'</strong></div>')
 try{
 if(role==='painel_cliente'){
  // Dashboard ou One Page abertos pelo Portal do Cliente: usam a mesma sessao do link
  if(previa){auth=read();if(!auth)throw Error('Entre na Coordenação antes de abrir a visualização.');const r=await rpc(tela,{});reportData=tela==='onepage'?r:semTexto(r)}
  else{
   const s=readSession(clientKey)
   if(!s?.sessao){location.replace('cliente.html'+location.hash);return}
   try{reportData=await rpc('cliente_'+tela,{chave:s.chave,sessao:s.sessao})}
   catch(e){if(/Sess|link/i.test(e.message)){writeSession(clientKey,null);location.replace('cliente.html#'+s.chave);return}throw e}
   clientAuth=s
  }
  action('Voltar ao Portal do Cliente',()=>location.href='cliente.html'+(previa?'?previa=1':'#'+clientAuth.chave))
  panel.hidden=false
  status(previa?'Visualização da Coordenação · nada é gravado':'Somente leitura · Sessão autenticada')
  render()
  return
 }
 if(previa&&['cliente','tecnico','servicedesk'].includes(role)){
  auth=read()
  if(!auth)throw Error('Entre na Coordenação antes de abrir a visualização.')
  hydrate(await lerGestao())
  if(role==='tecnico'){
   access={id:null,usuario:'teste.000',nome:'Técnico Teste',loja:C.baseStores.find(l=>String(l).startsWith('2766'))||C.baseStores[0]}
   shifts=[]
  }
  if(role==='cliente'){
   // os mesmos campos que o link do cliente recebe
   const primeiro=n=>String(n||'').split(' ')[0],chaveDe=n=>String(n||'').trim().toLowerCase()
   shifts=shifts.map(v=>({id:v.id,loja:v.loja,tecnico:primeiro(v.tecnico),tk:chaveDe(v.tecnico),
    replacements:(v.replacements||[]).map(r=>({de:primeiro(r.de),deTk:chaveDe(r.de),para:primeiro(r.para),paraTk:chaveDe(r.para),motivo:r.motivo||'',dia:r.dia,origem:r.origem})),
date:v.date,hora:v.hora,end:v.end,s:v.s,entrada:v.entrada,saida:v.saida,qrCheckin:!!v.entrada,servico:v.servico,randomSlots:v.randomSlots,
    marks:Object.fromEntries(Object.keys(v.marks||{}).map(k=>[k,true])),chamados:(v.chamados||[]).map(a=>({id:a.id,hora:a.hora,cat:a.cat,status:a.status,desc:a.cat}))})).sort((a,b)=>String(b.date).localeCompare(String(a.date)))
  }
  panel.hidden=false
  status('Visualização da Coordenação · nada é gravado')
  render()
  return
 }
 if(role==='cliente'){
  const hashKey=extractUuid(location.hash.slice(1))
  const saved=readSession(clientKey)
  if(saved?.chave&&saved?.sessao&&(!hashKey||saved.chave.toLowerCase()===hashKey.toLowerCase())){
   try{
    shifts=await rpc('cliente',{chave:saved.chave,sessao:saved.sessao})
    clientAuth=saved
    if(!hashKey)location.hash='#'+saved.chave
    action('Sair',logout)
    panel.hidden=false
    status('Somente leitura · Sessão autenticada')
    render()
    return
   }catch(e){
    writeSession(clientKey,null)
    clientAuth=null
    return clientLogin(render,e.message)
   }
  }
  return clientLogin(render)
 }else if(role==='tecnico'){
  const saved=readSession(techKey)
  if(saved?.chave){
   try{
    const s=await rpc('tecnico_sessao',{chave:saved.chave})
    access={...s,leitura:null}
    shifts=s.turno?[s.turno]:[]
    action('Sair',logout)
    panel.hidden=false
    status('Conectado · '+s.usuario)
    render()
    return
   }catch{
    writeSession(techKey,null)
    access=null
    return techLoginScreen(render,'Sessão expirada. Entre novamente.')
   }
  }
  return techLoginScreen(render)
 }else if(role==='loja'){
  panel.hidden=false
  status('Ponto de validação · Loja')
  render()
  return
 }else{
  auth=read()
  if(!auth)return login()
  try{
   if(role==='dashboard'||role==='onepage')reportData=await rpc(role,{})
   else{try{testes=new Set(await rpc('testes',{}))}catch{}hydrate(await lerGestao())}
  }catch(e){auth=null;return login(e.message)}
  if(role==='dashboard'||role==='onepage')action('Voltar à Coordenação',()=>location.href='coordenacao.html')
  action('Sair',logout)
  if(role==='coordenacao'){
   action('👁 Visualizações',async()=>window.abrirVisualizacoes?.())
   action('📊 Consumo',async()=>window.abrirConsumo?.())
   const arqSensr=campoSensr()
   action('Importar Sensr',async()=>arqSensr.click())
   action('Autenticador',()=>openMfaDialog())
   action('Gerar link do cliente',async()=>openClientLinkDialog())
   action('Revogar link',async()=>{if(confirm('Invalidar TODOS os acessos do cliente e encerrar as sessões ativas?')){await admin('revogar');clientLinkInfo=null;status('Link revogado')}})
  }
  window.addEventListener('storage',e=>{if(e.key===sessionKey&&!e.newValue)location.reload()})
 }
 panel.hidden=false
 status('Supabase conectado')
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
   auth=login;if(role==='dashboard'||role==='onepage')await rpc(role,{});else await admin('ler');localStorage.setItem(sessionKey,JSON.stringify(login));location.reload()
  }catch(err){auth=null;msg.textContent=err.message}
 }
}
function save(data,before){
 if(previa)return status('Visualização: nada é gravado')
 const old=JSON.parse(before||'[]')
 for(const x of data){
  if(JSON.stringify(x)===JSON.stringify(old.find(y=>y.visit===x.visit)))continue
  const copy=structuredClone(x),secret=access
  busy++;status('Salvando…')
  chain=chain.then(async()=>{
   if(failed)return
   copy._rev=x._rev||0
   x._rev=await rpc('salvar',{x:copy,chave:secret?.chave||null,leitura:secret?.leitura||null})
   status(role==='tecnico'?'Salvo · conectado como '+(access?.usuario||''):'Salvo no Supabase')
  }).catch(e=>{failed=true;status('Não salvo. '+e.message,true);alert('Falha ao salvar. '+e.message+' Recarregue antes de continuar.')}).finally(()=>busy--)
 }
}
window.addEventListener('beforeunload',e=>{if(busy||failed){e.preventDefault();e.returnValue=true}})
window.Cloud={acessoTecnico:(acao,id)=>rpc('tecnico_acesso',{acao,p_tecnico:id||null}),lojasCobertas:async()=>{
 if(previa)return [...new Set(staff.filter(t=>!testes.has(t.id)).map(t=>t.store))]
 const d=await rpc('cliente_dashboard',{chave:clientAuth.chave,sessao:clientAuth.sessao})
 return (d.lojas||[]).filter(l=>l.coberta).map(l=>l.codigo+' - '+l.nome)
},comparativo:(itens=null)=>rpc('comparativo',{itens}),consumo:(egress=null,log=null,storage=null)=>rpc('consumo',{egress_in:egress,log_in:log,storage_in:storage}),faltas:(loja=null,dia=null,motivo=null,obs=null)=>rpc('faltas',{loja_in:loja,dia_in:dia,motivo_in:motivo,obs_in:obs}),statusTecnico:(id=null,valor=null)=>rpc('status',{id_in:id,valor_in:valor}),start,report:()=>reportData,dashboard:async()=>role!=='painel_cliente'?rpc('dashboard',{}):previa?semTexto(await rpc('dashboard',{})):rpc('cliente_dashboard',{chave:clientAuth.chave,sessao:clientAuth.sessao}),storeQr:(codigo=null)=>rpc('qr_loja',{codigo_in:codigo||null}),staffData,save,logout,session,qrs:()=>qr,directory:()=>staff,testes:()=>testes,load:()=>shifts,
 techProfile:()=>access?{id:access.id,usuario:access.usuario,nome:access.nome,loja:access.loja}:null,
 clientLink:()=>clientLinkInfo,
 async check(nome,loja,leitura){
  if(!access?.chave)throw Error('Sessão do técnico não encontrada. Entre novamente.')
  const code=String(leitura??nome??'').trim().toUpperCase()
  const r=await rpc('ponto',{chave:access.chave,leitura:code})
  access={...access,...r,loja:access.loja||r.loja,leitura:r.payload||code}
  return r
 },
 async refresh(){if(previa||busy||failed)return null
 if(role==='cliente'&&!clientAuth)return null
 // Economia de trafego: so baixa os dados completos quando necessario.
 const oculta=typeof document!=='undefined'&&document.hidden
 if(oculta&&role!=='tecnico')return null
 const idade=Date.now()-ultimaCarga
 if(oculta&&idade<INTERVALO_OCULTO)return null
 if(idade<INTERVALO_MINIMO)return null
 let marca=null
 if(!semVersao&&role!=='cliente'&&(role!=='tecnico'||access?.chave)){
  try{marca=await rpc('versao',{chave:role==='tecnico'?access.chave:null})}
  catch(e){if(/natal_versao/.test(e.message))semVersao=true}
 }
 if(marca){
  if(marca===ultimaMarca&&idade<INTERVALO_SEGURANCA)return null
 }
 if(busy||failed)return null
 if(role==='tecnico'){
  if(!access?.chave)return null
  const s=await rpc('tecnico_sessao',{chave:access.chave})
  if(busy||failed)return null
  ultimaCarga=Date.now();ultimaMarca=marca
  shifts=s.turno?[s.turno]:[]
  return shifts
 }
 const res=role==='cliente'?await rpc('cliente',{chave:clientAuth.chave,sessao:clientAuth.sessao}):await lerGestao()
 if(busy||failed)return null
 ultimaCarga=Date.now();ultimaMarca=marca
 if(role==='cliente')shifts=res;else hydrate(res)
 return shifts},
 async reabrir(){
  if(!access?.chave)throw Error('Sessão do técnico não encontrada. Entre novamente.')
  const turno=await rpc('reabrir',{chave:access.chave})
  ultimaCarga=0;ultimaMarca=null;shifts=turno?[turno]:[]
  return shifts
 },
 saveQR(q){admin('qr',q).catch(e=>status('QR não salvo. '+e.message,true))}
}
})();

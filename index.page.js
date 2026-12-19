
Cloud.start('hub',function(){
 const panel=document.querySelector('.app')
 panel.append(document.querySelector('#hubContent').content.cloneNode(true))
 window.addEventListener('pagehide',()=>{panel.hidden=true})
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
document.querySelector('#clientLink').onsubmit=e=>{
 e.preventDefault()
 const field=e.target.querySelector('input'),key=field.value.trim().split('#').pop()
 if(!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(key))return alert('Confira o link enviado pela Coordenação.')
 location.href='cliente.html#'+key
}
})

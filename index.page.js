
document.querySelector('#clientLink').onsubmit=e=>{
 e.preventDefault()
 const field=e.target.querySelector('input'),key=field.value.trim().split('#').pop()
 if(!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(key))return alert('Confira o link enviado pela Coordenação.')
 location.href='cliente.html#'+key
}

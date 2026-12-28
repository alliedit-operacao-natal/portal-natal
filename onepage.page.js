
Cloud.start('onepage',function(){
 // O conteudo vem pronto do banco (032_onepage.sql), so para a gestao.
 const r=Cloud.report()
 document.getElementById('op').innerHTML=r&&r.html?r.html:'<p>A One Page ainda não foi carregada no banco.</p>'
})

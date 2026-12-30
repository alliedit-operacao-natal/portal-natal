
const CLIENTE=/[?&](cliente|previa)(=|&|$)/.test(location.search)
Cloud.start(CLIENTE?'painel_cliente':'onepage',function(){
 // O conteudo vem pronto do banco (032_onepage.sql), igual para a gestao e para o cliente.
 const r=Cloud.report()
 document.getElementById('op').innerHTML=r&&r.html?r.html:'<p>The One-Page has not been loaded into the database yet.</p>'
},'onepage')

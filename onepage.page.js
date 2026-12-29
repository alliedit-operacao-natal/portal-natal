
const CLIENTE=/[?&](cliente|previa)(=|&|$)/.test(location.search)
Cloud.start(CLIENTE?'painel_cliente':'onepage',function(){
 // O conteudo vem pronto do banco (032_onepage.sql), igual para a gestao e para o cliente.
 const r=Cloud.report()
 document.getElementById('op').innerHTML=r&&r.html?r.html:'<p>The One-Page has not been loaded into the database yet.</p>'
 // barra do topo em ingles, so nesta pagina
 const en={'Supabase conectado':'Connected','Somente leitura · Sessão autenticada':'Read-only · Signed in','Visualização da Coordenação · nada é gravado':'Coordination preview · nothing is saved','Voltar à Coordenação':'Back to Coordination','Voltar ao Portal do Cliente':'Back to Client Portal','Sair':'Sign out'}
 document.querySelectorAll('#cloudBar strong,#cloudBar button').forEach(e=>{e.textContent=en[e.textContent]||e.textContent})
},'onepage')

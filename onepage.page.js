
Cloud.start('onepage',function(){
 const r=Cloud.report()
 document.getElementById('op').innerHTML=r&&r.html?r.html:'<p>A One Page ainda não foi carregada no banco.</p>'
})

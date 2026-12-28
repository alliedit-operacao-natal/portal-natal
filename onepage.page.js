
Cloud.start('onepage',function(){
 const $=id=>document.getElementById(id),r=Cloud.report(),op=$('op')
 if(!r||!r.html){$('title').textContent='One Page';op.innerHTML='<p>A One Page ainda não foi carregada no banco.</p>';return}
 // O texto vem do banco; aqui ele so ganha a moldura das outras telas.
 op.innerHTML=r.html
 const tira=sel=>{const e=op.querySelector(':scope>'+sel);if(e)e.remove();return e}
 const kicker=tira('.k'),titulo=tira('h1'),sub=tira('.m'),menu=tira('nav')
 $('sub').textContent=kicker?kicker.textContent:''
 $('title').textContent=titulo?titulo.textContent:'Resumo executivo'
 if(sub){sub.style.margin='-6px 0 14px';op.prepend(sub)}
 if(menu)$('secoes').innerHTML=menu.innerHTML
 for(const h of [...op.querySelectorAll(':scope>h2')]){
  const cartao=document.createElement('article'),linha=document.createElement('div'),corpo=document.createElement('div')
  linha.className='line';linha.innerHTML='<span class="mark" aria-hidden="true"></span>'
  corpo.className='corpo'
  cartao.id=h.id;h.removeAttribute('id')
  h.before(cartao)
  let n=h.nextSibling
  while(n&&!(n.nodeType===1&&n.tagName==='H2')){const prox=n.nextSibling;corpo.append(n);n=prox}
  linha.append(h);cartao.append(linha,corpo)
 }
})

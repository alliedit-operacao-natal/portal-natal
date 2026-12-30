
const CLIENTE=/[?&](cliente|previa)(=|&|$)/.test(location.search)
Cloud.start(CLIENTE?'painel_cliente':'onepage',function(){
 // O conteudo vem pronto do banco (032_onepage.sql), igual para a gestao e para o cliente.
 const r=Cloud.report()
 document.getElementById('op').innerHTML=r&&r.html?r.html:'<p>The One-Page has not been loaded into the database yet.</p>'
 if(r&&r.html)botoes()
},'onepage')
/* ---------- Exportar: a mesma captura vira PNG ou PDF de uma pagina ---------- */
function botoes(){
 const bar=document.getElementById('cloudBar')
 if(document.getElementById('bPdf'))return
 const antes=[...bar.children].find(x=>x.tagName==='BUTTON')||null
 for(const [id,texto] of [['bPdf','Exportar PDF'],['bPng','Exportar imagem']]){
  const b=document.createElement('button')
  b.type='button';b.id=id;b.textContent=texto;b.className='dark'
  b.onclick=()=>exportar(id==='bPdf',b,texto)
  bar.insertBefore(b,antes)
 }
}
function carregarCapturador(){
 if(window.html2canvas)return Promise.resolve()
 return new Promise((ok,erro)=>{const s=document.createElement('script');s.src='html2canvas.min.js';s.onload=ok;s.onerror=()=>{s.remove();erro(Error('Não foi possível gerar o arquivo. Tente de novo.'))};document.head.appendChild(s)})
}
async function capturar(){
 await carregarCapturador()
 if(document.fonts)await document.fonts.ready
 // Sempre o layout de computador, mesmo quando exportado do celular ou de tela pequena.
 return html2canvas(document.querySelector('.app'),{scale:2,backgroundColor:'#F5F5F5',logging:false,windowWidth:1600,windowHeight:1100,scrollX:0,scrollY:0,onclone:d=>{
  const s=d.createElement('style')
  s.textContent='.app{width:1600px!important;padding:0 20px 14px!important;min-height:0!important}.hdr{margin:0 -20px!important}#cloudBar,.rail{display:none!important}#op .lj span{overflow:visible}'
  d.head.appendChild(s)
 }})
}
async function exportar(pdf,b,texto){
 const todos=['bPdf','bPng'].map(i=>document.getElementById(i))
 todos.forEach(x=>x.disabled=true);b.textContent='Gerando…'
 try{
  const c=await capturar()
  const blob=pdf?new Blob([pdfDeImagem(Uint8Array.from(atob(c.toDataURL('image/jpeg',.94).split(',')[1]),x=>x.charCodeAt(0)),c.width,c.height)],{type:'application/pdf'}):await new Promise(k=>c.toBlob(k,'image/png'))
  const a=document.createElement('a'),url=URL.createObjectURL(blob)
  a.href=url;a.download='OnePage_Operacao_Natal_2026.'+(pdf?'pdf':'png');document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
 }catch(e){alert(e.message)}
 finally{todos.forEach(x=>x.disabled=false);b.textContent=texto}
}
// PDF de uma pagina A4 deitada com a imagem centralizada.
function pdfDeImagem(jpg,larg,alt){
 const W=841.89,H=595.28,M=14,e=Math.min((W-2*M)/larg,(H-2*M)/alt),w=larg*e,h=alt*e
 const desenho='q '+w.toFixed(2)+' 0 0 '+h.toFixed(2)+' '+((W-w)/2).toFixed(2)+' '+((H-h)/2).toFixed(2)+' cm /I Do Q'
 const partes=[],pos=[];let n=0
 const poe=v=>{const b=typeof v==='string'?Uint8Array.from(v,c=>c.charCodeAt(0)):v;partes.push(b);n+=b.length}
 const obj=(i,...c)=>{pos[i]=n;poe(i+' 0 obj\n');c.forEach(poe);poe('\nendobj\n')}
 poe('%PDF-1.4\n')
 obj(1,'<</Type/Catalog/Pages 2 0 R>>')
 obj(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>')
 obj(3,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+W+' '+H+']/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>')
 obj(4,'<</Type/XObject/Subtype/Image/Width '+larg+'/Height '+alt+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+jpg.length+'>>\nstream\n',jpg,'\nendstream')
 obj(5,'<</Length '+desenho.length+'>>\nstream\n'+desenho+'\nendstream')
 const tabela=n
 poe('xref\n0 6\n0000000000 65535 f \n'+[1,2,3,4,5].map(i=>String(pos[i]).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n'+tabela+'\n%%EOF')
 const saida=new Uint8Array(n);let p=0
 for(const b of partes){saida.set(b,p);p+=b.length}
 return saida
}

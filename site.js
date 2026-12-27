const lang=document.querySelector('#lang')
const labels=[...document.querySelectorAll('[data-en]')]
labels.forEach(el=>el.dataset.tr=el.textContent)
function translate(code){
  document.documentElement.lang=code
  labels.forEach(el=>el.textContent=el.dataset[code])
  lang.textContent=code==='tr'?'EN':'TR'
  lang.ariaLabel=code==='tr'?'Switch to English':'Türkçeye geç'
}
translate(localStorage.getItem('language')||'tr')
lang.onclick=()=>{
  translate(lang.textContent.toLowerCase())
  localStorage.setItem('language',document.documentElement.lang)
}

// Orthographic projection of a sampled wavefront.
const surface=document.querySelector('#surface')
const lines=[]
for(let i=0;i<=88;i++){
  const y=i/44-1
  let d=''
  for(let j=0;j<=180;j++){
    const x=j/90-1
    const r=(x-.12)**2+(y+.1)**2
    const z=1.4*Math.exp(-4*r)-.45*Math.exp(-5*((x+.6)**2+(y-.26)**2))+.29*(x*x-y*y)
    const u=270+162*x-102*y
    const v=259+55*x+81*y-149*z
    d+=(j?'L':'M')+u.toFixed(2)+' '+v.toFixed(2)
  }
  lines.push('<path d="'+d+'" fill="none" stroke="#252c29" stroke-width=".92"/>')
}
surface.innerHTML=lines.join('')

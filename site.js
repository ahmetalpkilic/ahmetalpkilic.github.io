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


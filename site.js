const lang=document.querySelector('#lang')
const labels=[...document.querySelectorAll('[data-en]')]
labels.forEach(el=>el.dataset.tr=el.textContent)
function translate(code){
  document.documentElement.lang=code
  labels.forEach(el=>el.textContent=el.dataset[code])
  lang.textContent=code==='tr'?'EN':'TR'
  lang.ariaLabel=code==='tr'?'Switch to English':'Türkçeye geç'
  document.title='Ahmet Mesut Alpkilic · '+(code==='tr'?'Optik Mühendisi':'Optical Engineer')
}
translate(localStorage.getItem('language')||'tr')
lang.onclick=()=>{
  translate(lang.textContent.toLowerCase())
  localStorage.setItem('language',document.documentElement.lang)
}
let ctx=document.querySelector('#light').getContext('2d')
ctx.scale(2,2)
let seed=8
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function gradient(g,colors){
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
  return g
}
function glow(x,y,r,c){
  ctx.fillStyle=gradient(ctx.createRadialGradient(x,y,0,x,y,r),[c,c.slice(0,7)+'00'])
  ctx.fillRect(x-r,y-r,2*r,2*r)
}
function path(points,color,width=0){
  ctx.beginPath()
  for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1])
  if(width){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
  else{ctx.fillStyle=color;ctx.fill()}
}
function linear(x,y,u,v,...colors){return gradient(ctx.createLinearGradient(x,y,u,v),colors)}
function prism(){
  ctx.globalCompositeOperation='lighter'
  glow(480,343,310,'#1859d53a')
  for(let i=0;i<1800;i++){
    const x=rand()*965,y=rand()*660
    ctx.globalAlpha=rand()*.56*Math.sin(y*Math.PI/660)*Math.min(1,x/215)
    ctx.fillStyle='#8ecaff'
    ctx.fillRect(x,y,rand()*1.7,1)
  }
  ctx.globalAlpha=1
  const A=[440,101],B=[223,488],C=[638,535],D=[725,462],E=[532,111],F=[337,435]
  const faces=[
    [[...A,...B,...C,...A],linear(270,275,572,460,'#b9eaff88','#2865dd16','#224ec624','#8ae9ff44')],
    [[...A,...E,...D,...C,...A],linear(494,270,598,220,'#ffffff7a','#256dc333','#1045aa0b','#79bfff7a')],
    [[...B,...F,...D,...C,...B],linear(412,438,403,525,'#4176ff0a','#6a87f344','#b7daff88')]
  ]
  path([...A,...F,...E,...D,...F],'#71a5ff5a',1)
  for(const [pts,color] of faces){
    path(pts,color)
    path(pts,'#558bff15',12)
    path(pts,'#a4caff55',3)
    path(pts,'#e4fdffba',.9)
  }
  path([234,482,438,114,277,428],linear(267,350,305,372,'#83dfff77','#416aff00'))
  path([230,486,621,524,439,487],'#9ccfff33')
  path([440,106,629,522,593,464],'#a3dcff38')
  path([635,528,721,462,664,475],'#68aaff77')
  for(let i=0;i<400;i++){
    const t=i/400
    const hue=280*Math.pow(t,1.28)
    const y=289+t*58, end=201+t*310
    path([316,322+rand()*4,526+t*27,y,1000,end+rand()*5],
      'hsla('+hue+',100%,55%,.13)',1.4)
    path([318,324,526+t*27,y,1000,end+rand()*36-18],
      'hsla('+hue+',100%,55%,.008)',26)
  }
  for(let i=0;i<140;i++){
    const t=rand()
    path([0,356+(rand()-.5)*t*56,316,324+rand()*4,534,297+rand()*44],
      linear(0,0,310,0,'#438cff00','#488dff18','#98cdff0e'),rand()*2)
  }
  path([0,356,316,325,532,306],linear(0,0,310,0,'#ffffff00','#badfff','#ffffff'),1.8)
  for(const [x,y] of [A,B,C,D,E,[315,325],[535,308]]){
    glow(x,y,48,'#347eff55');glow(x,y,13,'#67baffaa');glow(x,y,4,'#ffffffee')
  }
  glow(315,325,77,'#409aff55')
}
prism()
document.querySelectorAll('.grid canvas').forEach((canvas,k)=>{
  ctx=canvas.getContext('2d')
  const img=ctx.createImageData(900,420)
  for(let i=0;i<img.data.length;i+=4){
    const x=(i/4%900-450)/210,y=(Math.floor(i/3600)-210)/210
    let v,c
    if(k===0){
      v=.5+.5*Math.cos(31*(Math.hypot(x+.45,y-.46)+.18*Math.sin(x*3+y*2)+y*.32))
      c=[45,164,255]
    }else if(k===1){
      const d=Math.hypot(Math.max(0,Math.abs(x)-.65),Math.max(0,Math.abs(y)-.25))
      v=Math.exp(-d*d*4)*(.63+.35*Math.cos(d*52))
      c=[50,255,204]
    }else{
      v=.5+.5*Math.sin(Math.atan2(y,x)*72+Math.hypot(x,y)*5)
      c=[185,139,255]
    }
    const gain=(.14+.83*v)*Math.exp(-.45*(x*x+y*y))+rand()*.036
    for(let j=0;j<3;j++)img.data[i+j]=[5,9,22][j]+gain*c[j]
    img.data[i+3]=255
  }
  ctx.putImageData(img,0,0)
})

const canvas=document.querySelector('canvas')
const ctx=canvas.getContext('2d')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const reduced=()=>motion.matches
const panels=Array.from(document.querySelectorAll('.panel'))
const find=selector=>document.querySelector(selector)
const all=selector=>Array.from(document.querySelectorAll(selector))
const lid=find('.lid'),paper=find('.insert'),pocket=find('.envelope-pocket')
const baubles=all('.s2 .float'),lanterns=all('.s3 .float')
const letters=all('.word span'),star=find('.star')
const lines=all('article p,article i')
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
let scene=1,scrollFrame=0
let finaleTimer,finaleActive=false
const lastBall=[0,0,0]

function envelope(progress){
 const angle=158*smooth((progress-.06)/.41)
 const lift=smooth((progress-.49)/.49)
 pocket.style.opacity=clamp(progress*14)
 lid.style.transform='perspective(450px) rotateX('+angle+'deg)'
 lid.style.zIndex=angle<90?4:1
 paper.style.transform='translateY('+(-110*lift)+'%) rotate('+(-4*lift)+'deg)'
 panels[0].classList.toggle('open',progress>.05)
 find('.guide').style.opacity=1-clamp(progress*3)
}
function finale(active){
 if(active===finaleActive)return
 finaleActive=active
 clearTimeout(finaleTimer)
 if(!active)return
 let remaining=12
 function launch(){
  sprinkle(innerWidth*(.18+Math.random()*.64),innerHeight*(.13+Math.random()*.31),Math.min(innerWidth*.27,180),true)
  if(--remaining)finaleTimer=setTimeout(launch,510)
 }
 launch()
}
function updateStory(){
 scrollFrame=0
 const h=innerHeight
 const bounds=panels.map(panel=>panel.getBoundingClientRect())
 const extra=panels[0].parentElement.offsetHeight-panels[0].offsetHeight
 const rows=lines.map(line=>line.getBoundingClientRect().top)
 const centers=baubles.map(ball=>ball.getBoundingClientRect())
 const next=bounds.findIndex(box=>box.bottom>h*.5)
 const current=next<0?7:next+1
 if(scene!==current){
  ctx.clearRect(0,0,innerWidth,innerHeight)
  particles.length=0
  flight=null
  scene=current
 }
 const still=reduced()
 const progress=i=>(h-bounds[i].top)/h
 envelope(still?0:clamp(scrollY/Math.max(1,extra)))
 baubles.forEach((ball,i)=>{
  const amount=still?0:smooth((progress(1)-.98-i*.095)/.3)
  const rect=centers[i]
  if(lastBall[i]<.4&&amount>=.4&&rect.bottom>0&&rect.top<h)
   sprinkle(rect.left+rect.width/2,rect.top+rect.height/2,110)
  lastBall[i]=amount
  ball.style.opacity=1-amount
  ball.style.transform='scale('+(1-amount*.65)+')'
 })
 lanterns.forEach((lamp,i)=>{
  const up=still?0:smooth((progress(2)-.94-i*.07)/.45)
  lamp.style.transform='translateY('+(-up*65)+'vh) scale('+(1-up*.6)+')'
  lamp.style.opacity=1-smooth(up*2.3)
 })
 letters.forEach((letter,i)=>{
  const offset=still?0:1-smooth((progress(3)-.38-i*.045)/.33)
  letter.style.transform='translate('+((i-3)*offset*8)+'px,'+((i%2?32:-26)*offset)+'px)'
  letter.style.opacity=1-offset*.8
 })
 const travel=still?0:smooth((progress(4)-1.01)/.42)
 star.style.setProperty('--shine',still?.55:smooth((progress(4)-.38)/.48))
 star.style.setProperty('--trail',travel)
 star.style.transform='translate('+(travel*64)+'vw,'+(-travel*24)+'vh) scale('+(1-travel*.72)+')'
 lines.forEach((line,i)=>line.style.opacity=still?1:.18+.82*smooth((h-rows[i])/(h*.19)))
 finale(!still&&!document.hidden&&scene===7&&progress(6)>.58)
}
function queueStory(){
 if(!scrollFrame&&!document.hidden)scrollFrame=requestAnimationFrame(updateStory)
}

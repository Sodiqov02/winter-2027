const levels=[
 {name:'LITE',snow:48,stars:8,gold:9,fps:30,dpr:1,burst:48},
 {name:'BALANCED',snow:81,stars:13,gold:16,fps:30,dpr:1.2,burst:74},
 {name:'HIGH',snow:117,stars:20,gold:23,fps:60,dpr:1.5,burst:108}
]
const preferences=document.querySelector('#effects')
const glow=document.createElement('canvas')
glow.width=glow.height=48
const brush=glow.getContext('2d')
const gradient=brush.createRadialGradient(24,24,0,24,24,24)
gradient.addColorStop(0,'#fff5cb')
gradient.addColorStop(.13,'#ffd489')
gradient.addColorStop(.4,'#f2a74059')
gradient.addColorStop(1,'#f2a74000')
brush.fillStyle=gradient
brush.fillRect(0,0,48,48)
const frost=document.createElement('canvas')
frost.width=frost.height=32
const frostBrush=frost.getContext('2d')
const ice=frostBrush.createRadialGradient(16,16,0,16,16,16)
ice.addColorStop(0,'#fffdf3')
ice.addColorStop(.52,'#f5faffd9')
ice.addColorStop(1,'#cbdcff00')
frostBrush.fillStyle=ice
frostBrush.fillRect(0,0,32,32)

const distribute=count=>Array.from({length:count},(_,i)=>({
 x:((i+.5)*.618034)%1,y:((i+.5)*.754878)%1,
 phase:i*2.39996,speed:.75+Math.random()*.5
}))
const flakes=distribute(117),stars=distribute(20),embers=distribute(23)
const wrap=(value,size)=>(value%size+size)%size
const stats={frames:0,paint:0}
let tier=matchMedia('(pointer:coarse)').matches?1:2
let frame=0,last=0,previous=0,lag=0,elapsed=0,nextMeteor=2.25,flight
const particles=[]
function resize(){
 const d=Math.min(devicePixelRatio,levels[tier].dpr)
 canvas.width=Math.round(innerWidth*d)
 canvas.height=Math.round(innerHeight*d)
 canvas.style.width=innerWidth+'px'
 canvas.style.height=innerHeight+'px'
 ctx.setTransform(d,0,0,d,0,0)
}
function setTier(value){
 tier=value
 document.documentElement.dataset.effects=levels[tier].name
 resize()
}
function sprinkle(x,y,speed=85,salute=false){
 if(reduced()||document.hidden)return
 const count=levels[tier].burst
 for(let i=0;i<count;i++){
  const angle=salute?Math.floor(i/3)/Math.ceil(count/3)*6.283+(i%3)*.11:Math.random()*6.283
  const ring=i%3
  const v=speed*(salute?(.4+ring*.29+Math.random()*.08):(.3+Math.random()*.7))
  particles.push({x,y,u:v*Math.cos(angle),v:v*Math.sin(angle),life:1.4+Math.random(),ring,salute})
 }
 if(particles.length>340)particles.splice(0,particles.length-340)
}
function fly(x,y,dx=innerWidth*.58,dy=-innerHeight*.52,duration=1.05){
 if(!reduced())flight={x,y,dx,dy,duration,start:elapsed}
}
function paintFlight(){
 if(!flight)return
 const {x,y,dx,dy,start,duration}=flight
 const time=(elapsed-start)/duration
 if(time>=1){flight=null;return}
 for(let i=16;i>=0;i--){
  const f=Math.max(0,time-i*.012)
  const px=x+dx*f,py=y+dy*f-Math.sin(f*Math.PI)*48
  ctx.globalAlpha=(1-i/17)*(1-time*time)
  const size=40-i*1.6
  ctx.drawImage(glow,px-size/2,py-size/2,size,size)
 }
}
function draw(t){
 frame=requestAnimationFrame(draw)
 const interval=previous?t-previous:0
 previous=t
 if(preferences.value==='auto'&&interval){
  lag=interval>26?lag+1:Math.max(0,lag-.55)
  if(lag>32&&tier>0){setTier(tier-1);lag=0}
 }
 const step=1000/levels[tier].fps
 if(last && t-last<step-1)return
 const start=performance.now()
 const dt=last?Math.min(.08,(t-last)/1000):0
 last=t
 elapsed+=dt
 ctx.clearRect(0,0,innerWidth,innerHeight)
 const outdoors=scene!==4&&scene!==6
 const width=innerWidth,height=innerHeight
 const mode=levels[tier]
 if(outdoors){
  for(let i=0;i<mode.snow;i++){
   const {x,y,phase,speed}=flakes[i]
   const depth=i%3
   const size=(3.8+depth*3.1)*speed
   const px=wrap(x*width+elapsed*(12+depth*15)*speed+Math.sin(elapsed*.85+phase)*(9+depth*10),width+24)-12
   const py=wrap(y*height+elapsed*(44+depth*43)*speed,height+24)-12
   ctx.globalAlpha=.64+depth*.16
   ctx.drawImage(frost,px-size/2,py-size/2,size,size)
  }
  for(let i=0;i<mode.stars;i++){
   const {x,y,phase,speed}=stars[i]
   const pulse=Math.pow(.5+.5*Math.sin(elapsed*1.65*speed+phase),3)
   const size=(12+13*pulse)*speed
   const px=width*(.08+.84*x),py=height*(.055+.43*y)
   ctx.globalAlpha=.21+.77*pulse
   ctx.drawImage(glow,px-size/2,py-size/2,size,size)
   if(pulse>.68){
    ctx.fillStyle='#fff2c6'
    ctx.fillRect(px-size*.18,py-.5,size*.36,1)
    ctx.fillRect(px-.5,py-size*.23,1,size*.46)
   }
  }
 }
 for(let i=0;i<mode.gold;i++){
  const {x,y,phase,speed}=embers[i]
  const sway=Math.sin(elapsed*.9+phase)
  const px=wrap(x*width+elapsed*speed*12+sway*22,width)
  const py=wrap(y*height-elapsed*22*speed,height)
  if(!outdoors&&Math.abs(px-width/2)<Math.min(width*.38,250))continue
  ctx.globalAlpha=.47+.46*(sway+1)/2
  const size=(12+8*speed)
  ctx.drawImage(glow,px-size/2,py-size/2,size,size)
 }
 if(outdoors&&!flight&&elapsed>nextMeteor){
  fly(width*.15,height*.075,width*.61,height*.18,1.04)
  nextMeteor=elapsed+7+Math.random()*6
 }
 paintFlight()
 ctx.lineWidth=1
 for(let i=particles.length-1;i>=0;i--){
  const p=particles[i]
  if((p.life-=dt)<=0){particles.splice(i,1);continue}
  ctx.globalAlpha=Math.min(1,p.life*1.5)
  ctx.lineWidth=p.salute?1.35+p.ring*.28:1
  ctx.strokeStyle=['#fff5cf','#ffce78','#c67e31'][p.ring]
  ctx.beginPath();ctx.moveTo(p.x-p.u*(p.salute?.082:.045),p.y-p.v*(p.salute?.082:.045))
  p.x+=p.u*dt;p.y+=p.v*dt;p.v+=36*dt
  ctx.lineTo(p.x,p.y);ctx.stroke()
  if(p.salute&&i%3===0)ctx.drawImage(glow,p.x-7,p.y-7,14,14)
 }
 ctx.globalAlpha=1
 stats.frames++
 stats.paint+=performance.now()-start
}
function resume(){
 cancelAnimationFrame(frame)
 frame=0
 previous=last=lag=0
 document.documentElement.classList.toggle('paused',document.hidden)
 document.documentElement.classList.toggle('reduced-motion',reduced())
 motionToggle.hidden=!motion.matches
 motionToggle.textContent=motionOverride?'Use system motion':'Enable motion'
 motionToggle.setAttribute('aria-pressed',String(motionOverride))
 ctx.clearRect(0,0,innerWidth,innerHeight)
 if(!document.hidden&&!reduced())frame=requestAnimationFrame(draw)
}
preferences.onchange=()=>{
 setTier(preferences.value==='auto'?(matchMedia('(pointer:coarse)').matches?1:2):Number(preferences.value))
 resume()
}
const motionToggle=document.querySelector('#motion-toggle')
motionToggle.onclick=()=>{motionOverride=!motionOverride;particles.length=0;flight=null;resume()}
setTier(tier)
addEventListener('resize',resize)
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelHold?.();resume()})
motion.addEventListener?.('change',()=>{motionOverride=false;particles.length=0;flight=null;resume()})

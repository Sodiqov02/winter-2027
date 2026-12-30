const levels=[
 {name:'LITE',count:24,fps:30,dpr:1,burst:24},
 {name:'BALANCED',count:52,fps:30,dpr:1.2,burst:52},
 {name:'HIGH',count:88,fps:60,dpr:1.5,burst:84}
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
const motes=Array.from({length:88},(_,i)=>({
 x:Math.random(),y:Math.random(),phase:Math.random()*6.28,
 kind:i%4,speed:.65+Math.random()
}))
const stats={frames:0,paint:0}
let tier=matchMedia('(pointer:coarse)').matches?1:2
let frame=0,last=0,previous=0,lag=0,elapsed=0,nextMeteor=9,flight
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
 if(motion.matches||document.hidden)return
 const count=levels[tier].burst
 for(let i=0;i<count;i++){
  const angle=salute?i/count*6.283:Math.random()*6.283
  const ring=i%3
  const v=speed*(salute?(.4+ring*.29+Math.random()*.08):(.3+Math.random()*.7))
  particles.push({x,y,u:v*Math.cos(angle),v:v*Math.sin(angle),life:1.3+Math.random(),ring})
 }
 if(particles.length>340)particles.splice(0,particles.length-340)
}
function fly(x,y,dx=innerWidth*.58,dy=-innerHeight*.52,duration=1.05){
 if(!motion.matches)flight={x,y,dx,dy,duration,start:elapsed}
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
  const size=28-i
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
 const winter=scene!==4&&scene!==6
 const width=innerWidth,height=innerHeight
 for(let i=0;i<levels[tier].count;i++){
  const {x,y,phase,kind,speed}=motes[i]
  const sway=Math.sin(elapsed*.65+phase)
  const star=winter&&kind===0
  const snow=winter&&(kind===1||kind===2)
  const px=x*width+sway*(snow?12:6)
  const py=star?y*height*.61:snow?(y*height+elapsed*speed*(kind===1?24:46))%height:(y*height-elapsed*9*speed%height+height)%height
  ctx.globalAlpha=star?.15+.68*Math.pow(.5+.5*sway,3):snow?(kind===1?.5:.76):.32+.45*(sway+1)/2
  if(snow){
   ctx.fillStyle='#fff6e3'
   ctx.beginPath();ctx.arc(px,py,kind===1?1.25:2.1,0,Math.PI*2);ctx.fill()
  }else{
   const size=(star?11:15)*speed
   if(!winter&&Math.abs(px-width/2)<Math.min(width*.36,240))continue
   ctx.drawImage(glow,px-size/2,py-size/2,size,size)
  }
 }
 if(winter&&!flight&&elapsed>nextMeteor){
  fly(width*.13,height*.06,width*.53,height*.16,1.15)
  nextMeteor=elapsed+12+Math.random()*9
 }
 paintFlight()
 ctx.lineWidth=1
 for(let i=particles.length-1;i>=0;i--){
  const p=particles[i]
  if((p.life-=dt)<=0){particles.splice(i,1);continue}
  ctx.globalAlpha=Math.min(1,p.life)
  ctx.strokeStyle=['#fff5cf','#ffce78','#c67e31'][p.ring]
  ctx.beginPath();ctx.moveTo(p.x-p.u*.045,p.y-p.v*.045)
  p.x+=p.u*dt;p.y+=p.v*dt;p.v+=36*dt
  ctx.lineTo(p.x,p.y);ctx.stroke()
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
 ctx.clearRect(0,0,innerWidth,innerHeight)
 if(!document.hidden&&!motion.matches)frame=requestAnimationFrame(draw)
}
preferences.onchange=()=>{
 setTier(preferences.value==='auto'?(matchMedia('(pointer:coarse)').matches?1:2):Number(preferences.value))
 resume()
}
setTier(tier)
addEventListener('resize',resize)
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelHold?.();resume()})
motion.addEventListener?.('change',()=>{particles.length=0;flight=null;resume()})

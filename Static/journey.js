const $=q=>document.querySelector(q), main=$('main'), canvas=$('canvas'),ctx=canvas.getContext('2d')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let motionOverride=false
const reduced=()=>motion.matches&&!motionOverride
const names=['The Invitation','Leave It Behind','A Little Light','A Little Challenge','Make a Wish','A Letter For You','The Finale']
const wishes=['Success in my studies','New adventures','Happiness','Inner peace','Something unexpected']
const phrases=['pride in your studies','adventures worth remembering','moments of pure happiness','a quiet sense of peace','a wonderful surprise']
let scene=0,locked=false,chosen=[],cancelHold
const img=i=>i+(webp?'.webp':'.jpg')
const webp=document.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp')
let nextArt
function go(delay=0){
 if(locked)return
 locked=true
 const skipMotion=reduced()
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 Promise.all([wait(skipMotion?0:delay),nextArt?.decode?.().catch(()=>{})]).then(async()=>{
  if(!skipMotion){
   fly(innerWidth*.28,innerHeight*.68,innerWidth*.48,-innerHeight*.51,.86)
   main.classList.add('passing')
   await wait(420)
  }
  render(scene%7+1)
  scrollTo(0,0)
  main.classList.remove('out')
  locked=false
  main.focus({preventScroll:true})
 })
}
function render(n){
 scene=n;particles.length=0;resume();cancelHold=null
 if(n===1)chosen=[]
 main.className='out s'+n;main.tabIndex=-1
 const first=n===1
 main.innerHTML='<div class="art"><img alt="" src="'+img(n)+'">'+(first?'<div class="flap"></div><div class="seal" style="background-image:url('+img(12)+')"></div>':'')+'</div><header>0'+n+' &nbsp; '+names[n-1]+'</header>'
 const lights={1:[[15,70,23],[72,42,14]],4:[[21,60,18]],6:[[38,42,19]]}
 const art=$('.art')
 for(const [x,y,size] of lights[n]||[]){
  art.insertAdjacentHTML('beforeend',`<i class="light" style="--x:${x}%;--y:${y}%;--size:${size}%"></i>`)
 }
 if(first)art.insertAdjacentHTML('beforeend','<i class="seal-light"></i><i class="envelope-glint"></i><div class="envelope-pocket"><div class="insert"></div><div class="cover"></div><div class="lid"></div></div>')
 const add=html=>main.insertAdjacentHTML('beforeend',html)
 const next=(label,fn=()=>go())=>{add('<button class="next">'+label+'</button>');$('.next').onclick=fn}
 if(first){
 add('<h1><em>Dear Asal,</em></h1><p>Something special is waiting for you.</p><button class="hit" aria-label="Break the seal"></button>')
 next('Open the letter',()=>{
 if(locked)return
 main.classList.add('open')
 const r=$('.seal').getBoundingClientRect()
 sprinkle(r.left+r.width/2,r.top,155)
 fly(r.left+r.width/2,r.top,innerWidth*.4,-innerHeight*.49,1.35)
 go(1700)
 })
 $('.hit').onclick=$('.next').onclick
 }
 if(n===2||n===3){
 const light=n===3
 add(light?'<h1>What do you wish<br>for in 2027?</h1><p>Tap the lanterns to send them up.</p>':'<h1>What would you like<br>to leave in 2026?</h1><p>Tap a bauble to let it go.</p>')
 add('<div class="choices">'+(light?wishes:['Overthinking','Bad memories','Self-doubt']).map(w=>'<button class="choice"><span class="relic"><img alt="" src="'+img(n+6)+'"><i></i></span>'+w+'</button>').join('')+'</div>')
 next('Skip')
 document.querySelectorAll('.choice').forEach((b,i)=>b.onclick=()=>{
 if(locked)return
 b.disabled=true
 if(light)chosen.push(phrases[i])
 const r=b.firstChild.getBoundingClientRect();if(!light)sprinkle(r.left+r.width/2,r.top+r.height/2,100)
 b.append(' ✓');$('.next').textContent='Continue'
 })
 }
 if(n===4){
 add('<h1>Unscramble the word.</h1><output aria-live="polite"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></output><div class="tiles">'+[...'EVELBIE'].map(l=>'<button>'+l+'</button>').join('')+'</div><div><button id="hint">Hint</button><button id="undo">Undo</button></div><p aria-live="polite" id="note"></p>')
 next('Skip')
 let stack=[]
 function update(){
 let word=stack.map(b=>b.textContent).join('')
 document.querySelectorAll('output span').forEach((slot,i)=>slot.textContent=word[i]||'')
 $('#note').textContent=word.length===7?'Try again. Undo a letter.':''
 if(word==='BELIEVE'){
 $('output').classList.add('solved');$('#hint').parentNode.hidden=true
 $('#note').innerHTML='Always believe in yourself,<br>even when things get difficult.'
 $('.next').textContent='Continue';sprinkle(innerWidth/2,160)
 }}
 document.querySelectorAll('.tiles button').forEach(b=>b.onclick=()=>{const from=b.getBoundingClientRect()
 stack.push(b);b.disabled=true;update()
 const slot=$('output').children[stack.length-1]
 const to=slot.getBoundingClientRect()
 if(!reduced())slot.animate([
  {transform:`translate(${from.left-to.left}px,${from.top-to.top}px)`,opacity:.4},
  {transform:'translate(0,0)',opacity:1}
 ],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'})})
 $('#undo').onclick=()=>{if(stack.length)stack.pop().disabled=false;update()}
 $('#hint').onclick=()=>$('#note').textContent='B E L _ _ _ _   ·   Have faith in yourself.'
 update()
 }
 if(n===5){
 add('<h1>Close your eyes<br>and make a wish.</h1><p>Don’t tell anyone. Even me. :)</p><button id="star" aria-label="Hold for three seconds"><img draggable="false" alt="" src="'+img(10)+'"></button><p>Hold the star for 3 seconds</p><progress id="hold-progress" aria-label="Wish progress" max="3000" value="0"></progress>')
 const star=$('#star');let timer,progressTimer
 cancelHold=()=>{clearTimeout(timer);timer=null;star.classList.remove('charging');$('#hold-progress').max=3000;$('#hold-progress').value=0;clearInterval(progressTimer)}
 function start(){
 if(timer||locked)return
 star.classList.add('charging');const began=performance.now();progressTimer=setInterval(()=>$('#hold-progress').value=performance.now()-began,70)
 timer=setTimeout(()=>{
 clearInterval(progressTimer);$('#hold-progress').value=3000;const r=star.getBoundingClientRect();star.style.visibility='hidden'
 fly(innerWidth/2,r.top+r.height/2,innerWidth*.43,-r.top,1.55);go(1650)
 },3000)
 }
 star.onpointerdown=e=>{star.setPointerCapture(e.pointerId);start()}
 star.oncontextmenu=e=>e.preventDefault()
 star.onpointerup=star.onpointercancel=star.onlostpointercapture=star.onblur=cancelHold
 star.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();start()}}
 star.onkeyup=cancelHold
 }
 if(n===6){
 let list=chosen.length>1?chosen.slice(0,-1).join(', ')+' and '+chosen.at(-1):chosen[0]
 add('<article style="background-image:linear-gradient(#fff3dadb,#fff3dadb),url('+img(11)+')"><h1>Dear Asal,</h1><p>I hope 2027 brings you closer to everything you’ve been working for.</p>'+(list?'<p>I hope you find '+list+' along the way.</p>':'')+'<p>May your English improve, your dreams grow bigger, and your days be filled with reasons to smile.</p><p>May Allah bless you and your family, protect you and guide you towards everything that is good for you.</p><p>And whenever you feel like giving up, remember how far you’ve already come.</p><p>Happy New Year, Asal.</p><i>— Akobir</i></article>')
 next('One last surprise')
 }
 if(n===7){
 add('<div class="count"><span>3</span></div><h1>Happy New Year, Asal!<br><em>2027</em></h1>')
 const count=$('.count')
 setTimeout(()=>count.innerHTML='<span>2</span>',1050);setTimeout(()=>count.innerHTML='<span>1</span>',2050)
 setTimeout(()=>count.remove(),3250)
 for(let i=0;i<12;i++)setTimeout(()=>{if(scene===7)sprinkle(innerWidth*(.15+Math.random()*.7),innerHeight*(.11+Math.random()*.32),Math.min(innerWidth*.24,170),true)},3250+i*510)
 setTimeout(()=>{add('<p>By the way…<br>This little website was made especially for you.</p>');next('Experience it again')},6600)
 }
 nextArt=new Image();nextArt.src=img(n%7+1)
}

;(() => {
  const section = document.querySelector('#universe')
  const surface = section.querySelector('canvas')
  const pen = surface.getContext('2d')
  if (!pen) return
  const messages = [...section.querySelectorAll('h2, p')]
  const english = 'Happiness Dreams Hope Joy Wonder Peace Believe Destiny Smile Magic Beauty Warmth Kindness Courage Adventure Light Possibilities Memories Inspiration Together Tomorrow Faith Serenity Stars Infinity Moments Miracles Trust Grace Laughter'.split(' ')
  const translations = 'Bonheur Rêves Espoir Joie Paix Lumière Sourire Étoiles Alegría Sueños Esperanza Destino Belleza Recuerdos Milagros Glück Freude Mut Wunder Licht Счастье Мечты Надежда Радость Мир Улыбка Свет Звёзды Ευτυχία Ελπίδα Φως Χαρά سلام أمل نور شجاعة 幸福 希望 勇気 未来 星'.split(' ')
  const tau = 2 * Math.PI
  const cache = new Map()
  const sparks = []
  const count = [144,300,560]
  let time = 0, previous = 0, request = 0, size = 0, active = false
  let quality = tier, slow = 0, lastBeat = -1, failed = false

  function sprite(word, color) {
    const key = word + color
    if (cache.has(key)) return cache.get(key)
    const tile = document.createElement('canvas')
    const brush = tile.getContext('2d')
    const font = '28px Book, Georgia, serif'
    brush.font = font
    tile.width = Math.ceil(brush.measureText(word).width) + 14
    tile.height = 49
    brush.font = font
    brush.fillStyle = color
    brush.textBaseline = 'middle'
    brush.fillText(word, 7, 24)
    cache.set(key, tile)
    return tile
  }
  // Sample by distance along the parametric curve to avoid bunching at its cusps.
  const curve = []
  let length = 0
  for (let j=0;j<=1200;j++) {
    const t = tau*j/1200
    const x = 16*Math.sin(t)**3
    const y = -(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))
    const prev = curve[j-1]
    const angle = prev ? Math.atan2(y-prev.y,x-prev.x) : 0
    if(prev)length+=Math.hypot(x-prev.x,y-prev.y)
    curve.push({x,y,length,t,angle:angle-Math.round(angle/Math.PI)*Math.PI})
  }
  const points = Array.from({length:560}, (_, i) => {
    const prominent = i < 20
    const layer = prominent ? 1 : (i-20)%8
    const radius = 1-layer*.07
    const fraction = prominent ? (i+.5)/20 : ((i-20)*.61803398875+.042)%1
    const sample = curve.find(pt=>pt.length>=fraction*length)
    const {t,angle} = sample
    const x = sample.x/16
    const y = sample.y/16
    const word = prominent ? english[i] : i%3 ? translations[i%translations.length] : english[Math.floor(i/3)%30]
    return {t,angle, x:x*radius, y:y*radius, z:Math.sin(t*3)*(.05+layer*.038),
      distance:Math.sqrt((i*.41421356)%1), arm:i%4, word, prominent, layer,
      color:prominent?'#fff5ee':i%4===0?'#f8dca1':layer<3?'#efa8a8':'#d95c79'}
  })
  function resizeSurface() {
    size = surface.clientWidth
    const pixels = Math.round(size*Math.min(devicePixelRatio, [1,1.35,1.5][quality]))
    if (surface.width !== pixels || surface.height !== pixels) {
      surface.width = surface.height = pixels
      pen.setTransform(pixels/size,0,0,pixels/size,0,0)
    }
  }
  const pulse = phase => Math.exp(-((phase*.01)**2))
  function paint() {
    const still = reduced()
    const seconds = still ? 19 : time
    const depth = smooth(seconds/2)
    section.style.setProperty('--depth',depth)
    messages.forEach((el,i)=>el.style.opacity=smooth((seconds-10-i*2)/1.15))
    pen.clearRect(0,0,size,size)
    const phase = (seconds-10)%1.75
    const beat = still || seconds<10 ? 1 : 1+.06*pulse((phase-.19)*880)+.03*pulse((phase-.56)*820)
    const center = size*.45
    pen.fillStyle = '#f8dca1'
    for (let i=0;i<68;i++) {
      pen.globalAlpha = depth*(.35+.26*Math.sin(i+seconds))
      pen.fillRect((i*.754877%1)*size,(i*.56984%1)*size,1.4,1.4)
    }
    const open = smooth((seconds-2)/2.3)
    const morph = smooth((seconds-6)/4)
    pen.globalAlpha = (1-morph)*(.25+.75*depth)
    const core = size*(.09+.27*open)
    pen.drawImage(glow,size/2-core/2,center-core/2,core,core)
    const tilt = Math.sin(seconds*.7)*.105
    for(let i=count[quality]-1;i>=0;i--){
      const p=points[i]
      const a = p.arm*tau/4 + p.distance*5 + seconds*.57 + Math.sin(p.t)*.18
      const r = open*p.distance
      const gx = Math.cos(a)*r
      const gz = Math.sin(a)*r
      const gy = gz*.46 + gx*.24 + Math.cos(p.t)*.085*open
      const mix = smooth((seconds-6-(i%11)*.065)/3.32)
      const bend = Math.sin(mix*Math.PI)*.2
      const x = gx*(1-mix)+(p.x*Math.cos(tilt)+p.z*Math.sin(tilt))*mix+Math.sin(p.t)*bend
      const y = gy*(1-mix)+p.y*mix+Math.cos(p.t)*bend
      const z = gz*(1-mix)+(p.z-p.x*Math.sin(tilt))*mix
      const scale = 1/(1-z*.23)
      const px = size*.5+x*size*.405*scale*beat
      const py = center+y*size*.405*scale*beat
      const clear = smooth((Math.hypot(x,y*1.5)-.31)/.22)
      const alpha = open*(1-mix+mix*clear)
      if(alpha<.02)continue
      const tile = sprite(p.word,p.color)
      const fontSize = size*(p.prominent?.031:.013+(i%5)*.0014)*scale
      const zoom = Math.min(fontSize/28,size*(p.prominent?.105:.069)/tile.width)
      const w=tile.width*zoom,h=tile.height*zoom
      pen.globalAlpha = Math.min(1,alpha*(p.prominent?1:(.78-p.layer*.06)*(1+z*.35)))
      if(mix>.001){
        pen.save()
        pen.translate(px,py)
        pen.rotate(p.angle*mix)
        pen.drawImage(tile,-w/2,-h/2,w,h)
        pen.restore()
      }else pen.drawImage(tile,px-w/2,py-h/2,w,h)
    }
    if(!still&&seconds>=10){
      const id=Math.floor((seconds-10)/1.75)*2+(phase>=.52?1:0)
      if(phase>=.13&&id!==lastBeat){
        lastBeat=id
        for(let i=0;i<12;i++){
          const p=points[Math.floor(Math.random()*20)]
          sparks.push({x:p.x,y:p.y,start:seconds})
        }
      }
      for(let i=sparks.length-1;i>=0;i--){
        const s=sparks[i],age=seconds-s.start
        if(age>1.12){sparks.splice(i,1);continue}
        const k=size*(.41+.12*age)
        pen.globalAlpha=Math.max(0,1-age/1.12)
        pen.drawImage(glow,size*.5+s.x*k-6,center+s.y*k-age*15-6,12,12)
      }
    }
    pen.globalAlpha=1
  }
  function tick(now){
    if(!active||document.hidden||failed)return
    const dt=previous?now-previous:0
    if(!previous||dt>=31){
      if(dt>55&&++slow>18&&quality>0){quality--;slow=0;resizeSurface()}
      time+=Math.min(dt,120)/1000
      previous=now
      try{paint()}catch{
        failed=true
        messages.forEach(el=>el.style.opacity=1)
        surface.hidden=true
        return
      }
    }
    if(!reduced())request=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(request)
    previous=0
    const show=active&&!document.hidden
    if(show) quality=Math.min(tier,quality)
    document.body.classList.toggle('cosmic',show)
    resume()
    if(show){resizeSurface();tick(performance.now())}
  }
  new IntersectionObserver(([entry])=>{
    const ratio=entry.intersectionRect.height/Math.min(innerHeight,entry.boundingClientRect.height)
    const next=active?ratio>.05:ratio>=.48
    if(next!==active){active=next;sync()}
  },{threshold:Array.from({length:51},(_,i)=>i/50)}).observe(section)
  addEventListener('resize',()=>{if(active){resizeSurface();paint()}})
  document.addEventListener('visibilitychange',sync)
  motion.addEventListener('change',sync)
  document.fonts.ready.then(()=>{cache.clear();if(active)paint()})
  if(!reduced())messages.forEach(el=>el.style.opacity=0)
})()

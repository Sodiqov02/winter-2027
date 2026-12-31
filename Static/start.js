const visibility=new IntersectionObserver(entries=>{
 for(const entry of entries)entry.target.classList.toggle('visible',entry.isIntersecting)
})
panels.forEach(panel=>visibility.observe(panel))
addEventListener('scroll',queueStory,{passive:true})
addEventListener('resize',queueStory)
addEventListener('pageshow',queueStory)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  cancelAnimationFrame(scrollFrame)
  scrollFrame=0
  finale(false)
 }else queueStory()
})
motion.addEventListener?.('change',queueStory)
document.fonts.ready.then(queueStory)
queueStory()
resume()
document.documentElement.classList.add('scroll-story')

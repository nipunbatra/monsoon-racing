import React,{useRef,useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Play,ArrowUpRight,ArrowLeft,LinkSimple,Check,DownloadSimple,BookOpenText,X,ArrowCounterClockwise} from '@phosphor-icons/react'
const shots=[
  [0,'A floating diya'],[135,'The ghats'],[276,'Seven lamps'],[405,'Brass & flame'],
  [517,'The offering'],[638,'From above'],[749,'Blue hour']
]
const rate=30
const pad=x=>String(x).padStart(2,'0')
const at=i=>Math.max(0,Math.min(899,Math.round(i)))
const start=at((Number(new URL(location.href).searchParams.get('frame'))||1)-1)
const src='ganga-aarti.mp4'
const url='https://github.com/nipunbatra/monsoon-racing'
function Notes({close}){
 const d=useRef()
 useEffect(()=>{const el=d.current;el.showModal();return ()=>el.close()},[])
 return <dialog ref={d} onClose={close} onClick={e=>{if(e.target===d.current)close()}} aria-labelledby="notes">
   <article>
    <div className="flex items-center justify-between"><div className="tiny">Film notes</div><button aria-label="Close film notes" className="p-2" onClick={close}><X size={23}/></button></div>
    <h2 id="notes">Ganga Aarti</h2>
    <p>At Dashashwamedh Ghat in Varanasi, priests offer light to the Ganga each evening. The ceremony brings together incense, flowers, bells and the sweeping movement of tiered brass lamps.</p>
    <p>This short imagines a view from the water. It condenses the ceremony into seven shots. The architecture and choreography are artistic interpretations.</p>
    <h3>Making the film</h3>
    <p>Python builds the ghats and animates the figures in Blender. A Metal renderer follows each flame with a trail of smoke. The first diya tilts with the same waves that break up its reflection.</p>
    <p>The water, bells and crowd are generated sound effects from Sound. The 4K master is presented here at 1080p with optional sound captions.</p>
    <h3>Further reading</h3>
    <a href="https://kashi.gov.in/listing-details/dashashwamedh-ghat" target="_blank" rel="noreferrer">Kashi · Dashashwamedh Ghat <ArrowUpRight/></a>
    <a href="https://www.gangasevanidhi.in/about/religious_spiritual_programs" target="_blank" rel="noreferrer">Ganga Seva Nidhi · Evening worship <ArrowUpRight/></a>
   </article>
 </dialog>
}
function Film(){
 const v=useRef(),timer=useRef(),pending=useRef(start)
 const [frame,setFrame]=useState(start),[opened,setOpened]=useState(start>0)
 const [notes,setNotes]=useState(false),[copied,setCopied]=useState(false)
 const [end,setEnd]=useState(false),[bad,setBad]=useState(false),[wait,setWait]=useState(false)
 const [running,setRunning]=useState(false)
 const current=shots.findLastIndex(([f])=>f<=frame)
 function observe(){
   const el=v.current
   if(el&&!el.seeking&&pending.current===null)setFrame(at(Math.floor(el.currentTime*rate+.00001)))
 }
 function ready(){
   const el=v.current
   if(el.readyState>=1&&pending.current!==null){
     el.currentTime=(pending.current+.3)/rate;pending.current=null
   }
 }
 function jump(i,go=false){
   const el=v.current
   if(!go)el.pause()
   pending.current=at(i);setFrame(pending.current)
   setOpened(true);setEnd(false);ready()
   if(go)el.play().catch(e=>{if(e.name!=='AbortError')setWait(false)})
 }
 function play(){jump(end?0:frame,true)}
 function handleNotes(){v.current.pause();setNotes(true)}
 async function share(){
   const link=new URL(location.href)
   link.search='';link.searchParams.set('frame',opened?frame+1:494)
   try{
     await navigator.clipboard.writeText(link.href)
     setCopied(true);clearTimeout(timer.current);timer.current=setTimeout(()=>setCopied(false),1900)
   }catch{window.prompt('Copy this frame link',link.href)}
 }
 useEffect(()=>{
   const key=e=>{
     if(notes||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('video,input,select'))return
     if(e.key===' '&&!e.target.closest('button,a')){e.preventDefault();v.current.paused?play():v.current.pause()}
     if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();jump(frame+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?rate:1))}
   }
   window.addEventListener('keydown',key)
   return ()=>window.removeEventListener('keydown',key)
 })
 useEffect(()=>{
   let id
   if(running){const loop=()=>{observe();id=requestAnimationFrame(loop)};loop()}
   return ()=>cancelAnimationFrame(id)
 },[running])
 useEffect(()=>()=>clearTimeout(timer.current),[])
 return <main>
   <header className="flex items-center justify-between">
    <a href="./" className="identity flex items-center"><img width="36" height="36" alt="" src="flame.svg"/>India in Motion</a>
    <nav className="flex items-center">
     <button onClick={handleNotes}><BookOpenText size={18}/> Film notes</button>
     <a href={src} download="Varanasi-Ganga-Aarti.mp4" aria-label="Download the 1080p film"><DownloadSimple size={19}/><span>Download</span></a>
    </nav>
   </header>
   <section className="feature grid items-center">
     <div className="intro">
      <div className="location tiny flex items-center">Varanasi, India</div>
      <h1>Ganga <em>Aarti</em></h1>
     </div>
     <div className="screen relative overflow-hidden">
       <video ref={v} playsInline controls={opened} src={src} preload={opened?'auto':'metadata'}
       aria-label="Ganga Aarti, an animated film set in Varanasi" onLoadedMetadata={ready}
       onPlay={()=>{setEnd(false);setRunning(true)}} onPause={()=>{observe();setRunning(false);setWait(false)}}
       onSeeked={()=>{observe();setWait(false)}} onWaiting={()=>setWait(true)} onPlaying={()=>setWait(false)}
       onError={()=>setBad(true)} onEnded={()=>{setEnd(true);setFrame(899);setOpened(false);setRunning(false)}}>
       <track kind="captions" src="sound.vtt" srcLang="en" label="English"/>
       </video>
       {!opened&&<button onClick={play} className="cover absolute inset-0" aria-label={end?'Replay film':'Play film'}>
         <img src="cover.jpg" className="absolute inset-0 h-full w-full object-cover" alt="A priest holds out a tiered brass lamp over the river at dusk"/>
         <span className="call flex items-center absolute">
           <i className="grid place-items-center">{end?<ArrowCounterClockwise weight="bold" size={21}/>:<Play weight="fill" size={21}/>}</i>
           {end?'Replay film':'Play film'} <span className="time">00:30</span>
         </span>
       </button>}
       {wait&&opened&&!bad&&<span className="loading">Loading film…</span>}
       {bad&&<div className="problem absolute inset-0 grid place-content-center gap-4"><p>The film could not load.</p><button onClick={()=>{setBad(false);pending.current=frame;v.current.load()}}>Try again</button><a href={src}>Open video</a></div>}
     </div>
     <div className="details">
      <p>A diya drifts on the Ganga. As the bells begin, seven priests lift their lamps above the steps of Dashashwamedh Ghat.</p>
      <div className="meta flex items-center">Animated short <b/> 30 seconds</div>
      <button onClick={share} className="share flex items-center" aria-live="polite">{copied?<Check size={18}/>:<LinkSimple size={18}/>}{copied?'Link copied':'Copy frame link'}</button>
     </div>
   </section>
   <section className="reel" aria-label="Jump to a scene">
    <div className="flex items-center justify-between">
     <h2>Scenes</h2>
     <span className="indicator tiny">{pad(current+1)} <span>/ 07</span></span>
    </div>
    <div className="strip grid">
     {shots.map(([i,label],n)=><button key={label} aria-current={n===current?'true':undefined} onClick={()=>{
         jump(i,true)
         if(v.current.getBoundingClientRect().top<0)v.current.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})
       }}>
       <div className="thumb relative overflow-hidden"><img src={'shot-'+(n+1)+'.jpg'} alt=""/><span className="absolute time">00:{(i/rate).toFixed(1).padStart(4,'0')}</span></div>
       <span className="chapter">{label}</span>
     </button>)}
    </div>
   </section>
   <footer className="flex items-center justify-between">
     <a href="../"><ArrowLeft size={17}/> Monsoon <span>· Racing films</span></a>
     <a href={url} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={16}/></a>
   </footer>
   {notes&&<Notes close={()=>setNotes(false)}/>}
 </main>
}
createRoot(document.getElementById('film')).render(<Film/>)

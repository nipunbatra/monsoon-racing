import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ArrowUpRight, BookOpenText, GithubLogo, Play, Pause, SpeakerHigh, SpeakerSlash, CornersOut, CornersIn, Columns, DownloadSimple, X, ArrowsOutLineHorizontal, Check, LinkSimple, ArrowCounterClockwise, Waveform, SkipBack, SkipForward, CaretDown} from '@phosphor-icons/react'
import {films} from './films.js'
import Review from './Review.jsx'

const pad=(n,l=2)=>String(n).padStart(l,'0')
const repo='https://github.com/nipunbatra/monsoon-racing'
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
const query=new URLSearchParams(location.search)
const byId=v=>films.find(f=>f.id===Number(v))
const initial=byId(query.get('cut'))||films[0]
const initialRef=byId(query.get('compare'))
const fps=initial.data.fps, total=initial.data.speed.length
const start=clamp(Math.round(Number(query.get('frame'))||1)-1,0,total-1)
const rates=[.25,.5,1,1.5]
function Button({title,children,...other}){
  return <button aria-label={title} title={title} type="button" {...other}>{children}</button>
}
function Brand(){return <a className="brand flex items-center" href="./" aria-label="Monsoon racing home">
<svg viewBox="0 0 58 32" aria-hidden="true"><path fill="currentColor" d="M0 32 18 0h7L7 32zm12 0L30 0h8L20 32zm13 0L43 0h13L38 32z"/></svg>MONSOON</a>}

function Notes({close}){
 const dialog=useRef()
 useEffect(()=>{let d=dialog.current;d.showModal();return ()=>d.close()},[])
 return <dialog ref={dialog} aria-label="Film notes" onClose={close} onClick={e=>{if(e.target===dialog.current)close()}}>
  <div className="dialogContent">
  <div className="flex items-center justify-between"><p className="eyebrow orange">Film notes</p><Button className="icon" title="Close notes" onClick={close}><X size={23}/></Button></div>
  <h2>One corner, six cuts.</h2>
  <p>On lap 38, car 27 loses rear grip as it rides a wet kerb. The driver countersteers while the next car closes in. Each cut runs for 30 seconds, with a slow-motion replay at the end.</p>
  <p>Python builds the cars, the circuit and the camera paths in Blender. A custom Metal renderer adds moving reflections, tyre spray and motion blur. Sound supplied the engine and rain effects.</p>
  <p>The drivers, teams and timing are fictional. The speed and slide angle come from the animated car’s path, including the slower replay clock. There is no recorded race telemetry.</p>
  <h3>Review controls</h3>
  <dl>{[['Play or pause','Space'],['Step one frame','←  →'],['Step one second','Shift + ←  →'],['Previous or next shot','[  ]'],['Select a cut','1  2  3  4  5  6'],['Compare','C'],['Mute','M'],['Full screen','F']].map(([a,b])=><div className="flex justify-between" key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
  <a className="reference" href="https://x.com/reach_vb/status/2135471966010118655" target="_blank" rel="noreferrer">See the inspiration by @reach_vb <ArrowUpRight/></a>
  </div></dialog>
}
function Trace({film,frame,seek}){
 const {speed,slip,replay}=film.data
 const [hover,setHover]=useState(null)
 const percent=i=>i/(speed.length-1)*100
 const y=v=>68-(v-90)*.29
 const path=React.useMemo(()=>speed.map((v,i)=>(i?'L':'M')+i+' '+y(v).toFixed(1)).join(' '),[speed])
 const idx=hover??frame, val=percent(idx)
 const dot=percent(frame)
 const move=e=>{const r=e.currentTarget.getBoundingClientRect();return clamp(Math.round((e.clientX-r.left)/r.width*(speed.length-1)),0,speed.length-1)}
 return <section className="trace" aria-label="Simulated telemetry">
  <div className="readings grid">
   <div><span className="eyebrow">Speed</span><div className="stat">{Math.round(speed[idx])}<small>km/h</small></div></div>
   <div><span className="eyebrow">Slide angle</span><div className="stat">{Math.abs(slip[idx]).toFixed(1)}<small>°</small></div></div>
  </div>
  <div className="chartwrap">
   <div className="flex justify-between items-center gap-3"><span className="eyebrow">Car 27 speed</span><span className="subtle">{hover!==null?'Jump to '+(idx/fps).toFixed(2)+' s':'Simulated telemetry'}</span></div>
   <div className="chart" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);seek(move(e))}} onPointerMove={e=>{let i=move(e);setHover(i);if(e.currentTarget.hasPointerCapture(e.pointerId))seek(i)}} onPointerLeave={()=>setHover(null)} onPointerUp={()=>setHover(null)}>
    <svg viewBox={'0 0 '+(speed.length-1)+' 76'} preserveAspectRatio="none" aria-hidden="true">
     <defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ff6635" stopOpacity=".19"/><stop offset="100%" stopColor="#ff6635" stopOpacity=".01"/></linearGradient></defs>
     <path d={path+'L1499 76H0Z'} fill="url(#fill)"/>
     <path d={path} stroke="var(--accent)" strokeWidth="1.7" fill="none" vectorEffect="non-scaling-stroke"/>
    </svg>
    <div className="replayline" style={{left:percent(replay)+'%'}}>Replay</div>
    <i className="playhead" style={{left:val+'%'}}><b style={{top:y(speed[idx])/76*100+'%'}}/></i>
    {hover!==null&&<i className="playhead opacity-40" style={{left:dot+'%'}}/>}
   </div>
   <div className="ticks flex justify-between">{[0,5,10,15,20,25,30].map(n=><span key={n}>{pad(n)}s</span>)}</div>
  </div>
 </section>
}
function App(){
 const [film,setFilm]=useState(initial)
 const [split,setSplit]=useState(initialRef&&initialRef.id!==initial.id?initialRef:null)
 const [drag,setDrag]=useState(50)
 const [playing,setPlaying]=useState(false)
 const [muted,setMuted]=useState(false)
 const [rate,setRate]=useState(1)
 const [full,setFull]=useState(false)
 const [frame,setFrame]=useState(start)
 const [notes,setNotes]=useState(false)
 const [copied,setCopied]=useState('')
 const [error,setError]=useState(false)
 const [poster,setPoster]=useState(!query.has('frame')&&!initialRef&&initial===films[0])
 const [busy,setBusy]=useState(false)
 const [quiet,setQuiet]=useState(false)
 const main=useRef(),second=useRef(),area=useRef(),desired=useRef(start),wants=useRef(false)
 const hide=useRef(),shareTimer=useRef(),playPromise=useRef(0)
 const [playlist,setPlaylist]=useState(false)
 const n=film.data.speed.length
 const stamp=i=>pad(Math.floor(i/fps))+'.'+pad(Math.floor(i%fps*100/fps))
 const shots=film.data.shots
 const shot=shots.findLastIndex(([start])=>start<=frame)
 const active=shots[shot]
 const pct=frame/(n-1)*100
 function wake(){
   setQuiet(false);clearTimeout(hide.current)
   hide.current=setTimeout(()=>{
     if(area.current?.querySelector('.trans:hover, .timeline:hover, .sideLabel:hover') && matchMedia('(hover:hover)').matches)return
     setQuiet(true)
   },2400)
 }
 function pause(){
   playPromise.current++;wants.current=false
   const a=main.current,b=second.current
   a?.pause();b?.pause()
   if(a&&a.readyState&&!a.ended&&!a.seeking&&!poster){
     const i=clamp(Math.floor(a.currentTime*fps+.0001),0,n-1)
     desired.current=i;setFrame(i)
     if(b&&b.readyState)b.currentTime=(i+.35)/fps
   }
   setPlaying(false);setBusy(false);wake()
 }
 function jump(i,stop=true){
   if(stop)pause()
   i=clamp(Math.round(i),0,n-1);desired.current=i;setFrame(i);setPoster(false)
   for(const el of [main.current,second.current])if(el?.readyState)el.currentTime=(i+.35)/fps
   wake()
 }
 async function run(){
   if(error)return
   const exec=++playPromise.current
   if(frame===n-1||main.current.ended)jump(0,false)
   setPoster(false);wants.current=true;wake()
   const after=main.current,before=second.current
   if(before&&before.readyState)before.currentTime=after.currentTime
   try{
     await Promise.all([after.play(),before?.play()])
     if(exec===playPromise.current){setPlaying(true);wake()}
   }catch(e){
     if(exec===playPromise.current&&e.name!=='AbortError')pause()
   }
 }
 function toggle(){if(wants.current)pause();else run()}
 function choose(f,begin=false){
   let go=wants.current||begin
   const index=begin?0:desired.current
   if(f===film&&!begin)return
   pause();setPoster(false);setError(false)
   desired.current=index;setFrame(index);wants.current=go
   if(split===f)setSplit(film)
   setFilm(f)
 }
 function compare(){
   const go=wants.current;pause();setPoster(false)
   wants.current=go;setDrag(50)
   setSplit(split?null:films.find(f=>f!==film))
 }
 function switchLeft(f){
   if(f===film){choose(split);return}
   const go=wants.current;pause();wants.current=go;setSplit(f)
 }
 function fullscreen(){
   if(document.fullscreenElement)document.exitFullscreen()
   else if(full)setFull(false)
   else if(area.current.requestFullscreen)area.current.requestFullscreen().catch(()=>setFull(true))
   else setFull(true)
 }
 function share(){
   const url=new URL(location.href);url.search='';url.searchParams.set('cut',film.id)
   if(split)url.searchParams.set('compare',split.id)
   url.searchParams.set('frame',frame+1)
   if(!navigator.clipboard){window.prompt('Copy the link to this frame',url.href);return}
   navigator.clipboard.writeText(url.href).then(()=>{
     setCopied('Link copied');clearTimeout(shareTimer.current);shareTimer.current=setTimeout(()=>setCopied(''),2100)
   }).catch(()=>window.prompt('Copy the link to this frame',url.href))
 }
 useEffect(()=>{
   const a=main.current,b=second.current
   const ready=()=>{
     if(a.readyState<1||(b&&b.readyState<1))return
     for(const el of [a,b])if(el){
       el.playbackRate=rate
       if(!poster)el.currentTime=(desired.current+.35)/fps
     }
     if(wants.current)run()
     else loaded()
     a.removeEventListener('loadedmetadata',ready);b?.removeEventListener('loadedmetadata',ready)
   }
   // A shared frame can require two network seeks before the first image appears.
   const streams=[a,b].filter(Boolean)
   const loaded=()=>{if(streams.every(v=>v.readyState>=2&&!v.seeking))setBusy(false)}
   const wait=setTimeout(()=>{
     if(streams.some(v=>v.readyState<2||v.seeking)&&!streams.some(v=>v.error))setBusy(true)
   },450)
   for(const v of streams){
     v.addEventListener('loadedmetadata',ready)
     v.addEventListener('loadeddata',loaded)
     v.addEventListener('seeked',loaded)
   }
   ready()
   return ()=>{
     clearTimeout(wait)
     for(const v of streams){
       v.removeEventListener('loadedmetadata',ready)
       v.removeEventListener('loadeddata',loaded)
       v.removeEventListener('seeked',loaded)
     }
   }
 },[film,split])
 useEffect(()=>{for(const el of [main.current,second.current])if(el)el.playbackRate=rate},[rate])
 useEffect(()=>{
   if(!playing)return
   let timer
   function monitor(){
     const a=main.current,b=second.current
     if(!a)return
     let i=clamp(Math.floor(a.currentTime*fps+.0001),0,n-1)
     desired.current=i;setFrame(i)
     if(b&&!b.seeking&&b.readyState>=2){
       const gap=b.currentTime-a.currentTime
       if(Math.abs(gap)>.068)b.currentTime=a.currentTime
       b.playbackRate=Math.abs(gap)>.011?rate*(gap>0?.96:1.04):rate
     }
     timer=requestAnimationFrame(monitor)
   }
   timer=requestAnimationFrame(monitor)
   return ()=>cancelAnimationFrame(timer)
 },[playing,rate,film,split])
 useEffect(()=>{
   const onFull=()=>setFull(!!document.fullscreenElement)
   document.addEventListener('fullscreenchange',onFull)
   return ()=>{document.removeEventListener('fullscreenchange',onFull);clearTimeout(hide.current);clearTimeout(shareTimer.current)}
 },[])
 useEffect(()=>{
   function key(e){
     if(notes||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('select,input')&&e.key!=='Escape')return
     const k=e.key.toLowerCase()
     if(k===' '&&!e.target.closest('button,a')){e.preventDefault();toggle()}
     if(['arrowright','arrowleft'].includes(k)){e.preventDefault();jump(frame+(k==='arrowright'?1:-1)*(e.shiftKey?fps:1))}
     if(k==='['||k===']'){
       e.preventDefault()
       jump(shots[clamp(shot+(k===']'?1:-1),0,shots.length-1)][0],false)
     }
     if(k==='m')setMuted(!muted)
     if(k==='c')compare()
     if(k==='f')fullscreen()
     if(k==='escape'&&!document.fullscreenElement)setFull(false)
     if(/^[1-9]$/.test(k)&&byId(k))choose(byId(k))
   }
   document.addEventListener('keydown',key)
   return ()=>document.removeEventListener('keydown',key)
 })
 function ended(){
   pause();setFrame(n-1);desired.current=n-1
   const idx=films.indexOf(film)
   if(playlist&&idx+1<films.length)choose(films[idx+1],true)
 }
 function loading(){if(wants.current)setBusy(true)}
 function recovered(){setBusy(false);wake()}
 useEffect(()=>{
   const section=location.hash.slice(1)
   if(section)requestAnimationFrame(()=>document.getElementById(section)?.scrollIntoView())
 },[])
 function failure(){pause();setError(true)}
 const chooseSide=(f,cmd,name)=><label className="sideLabel flex items-center gap-2"><span>{f.name}</span><CaretDown size={12}/><select aria-label={name} value={f.id} onChange={e=>cmd(byId(e.target.value))}>{films.map(v=><option value={v.id} key={v.id}>{v.name}</option>)}</select></label>
 return <main>
 <header className="flex items-center justify-between">
  <Brand/>
  <div className="flex items-center gap-6">
   <a className="textbtn scoreLink" href="#scorecard">Scorecard</a>
   <button className="textbtn notesButton" onClick={()=>{pause();setNotes(true)}}><BookOpenText size={18}/>Film notes</button>
   <a className="textbtn github" href={repo} target="_blank" rel="noreferrer" aria-label="View on GitHub"><GithubLogo weight="fill" size={19}/><span>GitHub</span><ArrowUpRight size={14}/></a>
  </div>
 </header>
 <div className="theatre grid" id="player">
 <div className="left min-w-0">
 <div ref={area} className={'player relative overflow-hidden'+(full?' expanded':'')+(playing&&!busy&&quiet?' asleep':'')} onPointerMove={wake} onPointerLeave={wake} onPointerDown={wake} onFocus={wake}>
  <div className="filmStage">
   <video key={'main'+film.id} ref={main} playsInline muted={muted} preload={poster?"metadata":"auto"} src={film.video} onEnded={ended} onWaiting={loading} onPlaying={recovered} onError={failure} aria-label={film.name}/>
   {poster&&<img className="poster" alt="Car 27 on the wet circuit" src={film.cover}/>}
   {split&&<video key={'compare'+split.id} ref={second} style={{clipPath:'inset(0 '+(100-drag)+'% 0 0)'}} playsInline muted preload="auto" src={split.video} onError={failure} aria-label={split.name}/>}
   <button className="surface" tabIndex={-1} aria-label={playing?'Pause movie':'Play movie'} onClick={toggle}/>
   {split&&<>
     <div className="overlayLabels flex justify-between">{chooseSide(split,switchLeft,'Left cut')}{chooseSide(film,choose,'Right cut')}</div>
     <div className="bar" style={{left:drag+'%'}}><div><ArrowsOutLineHorizontal weight="bold" size={20}/></div></div>
     <input aria-label="Comparison divider" type="range" className="divider" min="2" max="98" value={drag} onChange={e=>setDrag(+e.target.value)}/>
   </>}
   {busy&&!poster&&<span className="waiting">Buffering</span>}
   {error&&<div className="failed"><p>Unable to play this cut.</p><button onClick={()=>{setError(false);main.current.load();second.current?.load()}}>Try again</button><a href={film.video}>Open MP4</a></div>}
  </div>
  <div className="controls">
    <div className="timeline">
     <div className="progress"><div style={{width:pct+'%'}}/><i style={{left:pct+'%'}}/>{film.data.shots.slice(1).map(([k,name])=><b key={k} style={{left:(k/n*100)+'%'}} title={name}/>)}</div>
     <input className="seekbar" type="range" aria-label="Seek by frame" min={0} max={n-1} value={frame} onChange={e=>jump(+e.target.value,false)}/>
    </div>
    <div className="trans flex items-center justify-between">
      <div className="flex items-center gap-2">
       <Button className="play" title={playing?'Pause':frame===n-1?'Replay':'Play'} onClick={toggle}>{playing?<Pause weight="fill"/>:frame===n-1?<ArrowCounterClockwise/>:<Play weight="fill"/>}</Button>
       <Button className="icon" title="Previous frame" onClick={()=>jump(frame-1)}><SkipBack weight="fill"/></Button>
       <Button className="icon" title="Next frame" onClick={()=>jump(frame+1)}><SkipForward weight="fill"/></Button>
       <span className="timer">{stamp(frame)} <span>/ 30.00</span></span>
      </div>
      <div className="flex items-center gap-2">
       <label className="shotPicker" title={'Jump to shot · '+active[1]}>
        <span>Shot {pad(shot+1)}</span><CaretDown size={12}/>
        <select aria-label="Jump to shot" value={active[0]} onChange={e=>{jump(+e.target.value,false);e.target.blur()}}>
         {shots.map(([at,title],i)=><option key={at} value={at}>{pad(i+1)} · {title} ({stamp(at)} s)</option>)}
        </select>
       </label>
       <label className="rate">{rate}×<select aria-label="Playback speed" value={rate} onChange={e=>setRate(+e.target.value)}>{rates.map(r=><option key={r} value={r}>{r}×</option>)}</select></label>
       <Button className="icon" title={muted?'Unmute':'Mute'} onClick={()=>setMuted(!muted)}>{muted?<SpeakerSlash/>:<SpeakerHigh/>}</Button>
       <Button className="icon" title={full?'Exit full screen':'Full screen'} onClick={fullscreen}>{full?<CornersIn/>:<CornersOut/>}</Button>
      </div>
    </div>
  </div>
 </div>
 </div>
 <aside className="flex flex-col">
  <div className="flex justify-between items-center sidehead"><h2>All cuts</h2>
  <button aria-pressed={playlist} title="Automatically play the following cuts" onClick={()=>setPlaylist(!playlist)} className="auto">Autoplay <i/></button></div>
  <div className="versions grid">
   {films.map(v=><button key={v.id} className="filmRow" aria-pressed={film===v} onClick={()=>choose(v)}>
     <div className="thumb relative"><img src={v.cover} alt=""/>{film===v&&<div className="activeBadge">{playing?<Waveform size={15}/>:<Play size={11} weight="fill"/>}</div>}</div>
     <div className="rowText"><div><span className="eyebrow">Cut {pad(v.id)}</span><span className="subtle">{v.data.shots.length} cameras</span></div><h3>{v.name}</h3></div>
   </button>)}
  </div>
  <button className="compare flex items-center justify-center gap-2" aria-pressed={!!split} onClick={compare}>{split?<X size={19}/>:<Columns size={18}/>}{split?'Exit comparison':'Compare cuts'}</button>
 </aside>
 </div>
 <div className="caption flex justify-between items-start">
   <div>
    <div className="titleline flex items-center gap-4"><h1>{film.name}</h1><span className="eyebrow cut">Cut {pad(film.id)}</span></div>
    <p>{film.note}</p>
   </div>
   <div className="actions flex items-center gap-5">
    <Button className="textbtn" title="Copy link to this frame" onClick={share}>{copied?<Check size={17}/>:<LinkSimple size={18}/>}<span>{copied||'Copy frame link'}</span></Button>
    <a className="textbtn" aria-label="Download cut" href={film.video} download><DownloadSimple size={18}/><span>Download</span></a>
   </div>
 </div>
 <Trace film={film} frame={frame} seek={jump}/>
 <Review film={film} repo={repo}/>
 <a href="./varanasi/" className="nextFilm flex items-center"><img alt="" src="./varanasi/shot-4.jpg"/><div><span className="eyebrow">India in Motion</span><h3>Ganga Aarti · Varanasi</h3></div><ArrowUpRight className="ml-auto" size={21}/></a>
 <footer className="flex items-center justify-between"><span>Camera &nbsp; / &nbsp; {active[1]}</span><span>Frame {pad(frame+1,4)} &nbsp; / &nbsp; 1500 &nbsp; · &nbsp; 50 fps</span></footer>
 {notes&&<Notes close={()=>setNotes(false)}/>}
 </main>
}
createRoot(document.getElementById('root')).render(<App/>)

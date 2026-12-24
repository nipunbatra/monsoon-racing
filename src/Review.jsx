import React from 'react'
import {ArrowUpRight,Columns,DownloadSimple,Play} from '@phosphor-icons/react'
import scores from './scores.json'
import {films} from './films.js'

const signals=[
  ['luma','Brightness'],['contrast','Contrast'],['colour','Colour spread'],
  ['edges','Edge detail'],['motion','Frame change'],['highlights','Highlights']
]
const tests=[
  ['roll_error_mm','Roll','mm'],['speed_error_kmh','Speed','km/h'],
  ['slip_error_deg','Slide','°'],['hub_gap_mm','Height','mm']
]
const changes={
  5:[851,'Ride with car 02 through the spray. The new halo frames the cockpit. Reflections follow the circuit and each wheel turns according to its own path through the bend.'],
  4:[454,'Dawn light catches the spray. Car 27 pitches under braking, the driver turns toward the apex and a new rear-axle camera follows the recovery.'],
  3:[213,'Floodlights replace daylight. A low camera tracks the front tyre, and the replay swings from above the car down to road level.'],
  2:[445,'The trackside camera follows the slide and recovery in one pan. A fresh grade brings the daylight closer to the reference.'],
  1:[63,'The first cut establishes the wet corner, car 27’s save and the chase up the pit straight.']
}
const cuts=films.slice().reverse()
const label=f=>String(f.id).padStart(2,'0')
const frameURL=(f,frame,ref)=>'?cut='+f.id+(ref?'&compare='+ref.id:'')+'&frame='+frame
const refURL='https://x.com/reach_vb/status/2135471966010118655'
const fmt=v=>v<.005?'<0.01':(Math.round(v*100)/100).toFixed(2)

function ReferenceTable({film}){
  return <div>
    <h3>Match to the reference</h3>
    <p>Percentage overlap with the <a href={refURL} target="_blank" rel="noreferrer">original clip</a> for each image property. Lighting and camera choices affect the scores.</p>
    <table aria-label="Image distributions compared to the reference, percentage overlap">
     <thead><tr><th scope="col">Cut →</th>{cuts.map(f=><th scope="col" className={f===film?'hot':''} key={f.id}>{label(f)}</th>)}</tr></thead>
     <tbody>{signals.map(([key,name])=><tr key={key}><th scope="row">{name}</th>
      {cuts.map(f=>{
       const v=scores[f.id].overlap[key]
       return <td className={f===film?'hot':''} key={f.id}><span>{Math.round(v)}%</span><div className="meter"><i style={{width:v+'%'}}/></div></td>
      })}
     </tr>)}</tbody>
    </table>
  </div>
}
function MotionTable({film}){
  const {roll_error_mm:wheel}=scores[film.id].geometry
  return <div>
    <h3>Motion error</h3>
    <p>How closely the wheels and telemetry follow the Blender scene. Each value is the 95th percentile of the absolute error. Lower is closer.</p>
    <table aria-label="95th percentile of motion errors">
      <thead><tr><th scope="col">Cut</th>{tests.map(([key,name,unit])=><th scope="col" key={key}>{name} <small>{unit}</small></th>)}</tr></thead>
      <tbody>{cuts.map(f=><tr key={f.id} className={f===film?'hot':''}>
        <th scope="row">{label(f)}</th>
        {tests.map(([key])=><td key={key}>{fmt(scores[f.id].geometry[key].p95)}</td>)}
      </tr>)}</tbody>
    </table>
    <a className="worst" href={frameURL(film,wheel.at)}>
       <span>Largest roll error in cut {label(film)} · {fmt(wheel.max)} mm</span>
       <span>Frame {wheel.at} <ArrowUpRight size={14}/></span>
    </a>
  </div>
}
export default function Review({film,repo}){
 return <div className="review">
  <section id="scorecard" aria-labelledby="score-title">
   <div className="reviewTitle"><h2 id="score-title">Scorecard</h2>
    <div className="reviewLinks"><a href="#changelog">Changelog ↓</a><a href="./frame-data.csv" download><DownloadSimple size={16}/> Frame data</a></div>
   </div>
   <div className="tables"><ReferenceTable film={film}/><MotionTable film={film}/></div>
   <details>
    <summary>How the scores work</summary>
    <p>We measure 1,500 frames from each web cut and from the racing clip that inspired it. For each signal we sort the reference values into six ranges at its 10th, 25th, 50th, 75th and 90th percentiles. We add the smaller share from each range across both films. A 100% match means the proportions agree. It cannot tell us whether the cars look real or the shots tell the same story.</p>
    <p>Frame change measures brightness differences between adjacent frames, including cuts. Edge detail measures differences between neighbouring pixels. Colour spread compares red and blue to green. Highlights count the pixels with brightness above 210 out of 255.</p>
    <p>For motion we check car 27 before the replay. Roll compares wheel rotation with distance travelled in each wheel’s heading, averaged over four wheels per frame. Height checks the largest difference between hub height and a 350 mm radius. Speed and slide compare the displayed data with the car’s measured motion. Intentional braking slip can raise roll error. These tests check consistency within the animation.</p>
    <a href={repo+'/tree/main/scoring'} target="_blank" rel="noreferrer">Read the method and run the checks <ArrowUpRight size={15}/></a>
   </details>
  </section>
  <section id="changelog" aria-labelledby="changes-title">
    <div className="reviewTitle"><h2 id="changes-title">Changelog</h2><a href="#player">Back to film ↑</a></div>
    {films.map((f,index)=>{
       const [at,change]=changes[f.id]||[1,f.note]
       const previous=films[index+1]
       return <article key={f.id}>
         <h3><span className="eyebrow">{label(f)}</span>{f.name}</h3><p>{change}</p>
         <a className="revisit" href={frameURL(f,at,previous)}>
          {previous?<Columns size={16}/>:<Play size={15}/>}
          {previous?'Compare with '+label(previous):'Watch first cut'}
         </a>
       </article>
    })}
  </section>
 </div>
}

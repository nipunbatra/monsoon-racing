import first from './run1.json'
import second from './run2.json'
import third from './run3.json'
import fourth from './run4.json'
import fifth from './run5.json'
import sixth from './run6.json'

// Newest first. Each motion file describes the frames in presentation order.
export const films = [
  { id:6,slug:'vi',name:'Crosswind',tag:'Driver camera',data:sixth,
    note:'Watch the driver catch the slide from inside the halo. The rear-axle replay shows the tyre pushing water sideways as the car regains grip.' },
  { id:5,slug:'v',name:'Slipstream',tag:'Rain race',data:fifth,
    note:'Car 02 closes in through the spray. Watch from the cockpit as car 27 holds its line across the bridge.' },
  { id:4,slug:'iv',name:'First Light',tag:'Dawn race',data:fourth,
    note:'See the slide from the cockpit, then watch car 27 hold off car 02 over the bridge as sunlight breaks through the spray.' },
  { id:3,slug:'iii',name:'After Dark',tag:'Night race',data:third,
    note:'A camera rides beside the front tyre as car 27 hits the kerb. Watch for the sparks under the floor in the slow-motion replay.' },
  { id:2,slug:'ii',name:'The Broadcast',tag:'Day race',data:second,
    note:'The cockpit, pit wall and rear wing tell the story of the save. A second car closes in as the driver fights for grip.' },
  { id:1,slug:'i',name:'First Pass',tag:'Original cut',data:first,
    note:'The first running version follows car 27 around the bend and down the pit straight, then replays the slide from above.' }
].map(f=>({...f,video:'./media/monsoon-'+f.slug+'.mp4',cover:'./media/'+f.slug+'.jpg'}))

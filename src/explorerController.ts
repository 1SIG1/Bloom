import { MathUtils, Vector3 } from 'three'
import { bounds } from './worldPhysics.ts'

const stepHeight=.25
const gravity=17

export function createExplorerController(surface:(x:number,z:number)=>number, spawnX:number, spawnZ:number){
  const position=new Vector3(spawnX,0,spawnZ)
  const velocity=new Vector3()
  let floor=surface(spawnX,spawnZ)
  let vertical=0
  let grounded=true
  let coyote=0
  let jumpBuffer=0
  let heading=0

  function reset(x:number,z:number){
    position.set(x,0,z)
    velocity.set(0,0,0)
    floor=surface(x,z)
    vertical=coyote=jumpBuffer=0
    grounded=true
    heading=0
  }

  function update(input:Vector3,dt:number,enabled:boolean,blocked:(x:number,z:number,foot:number)=>boolean){
    if(!enabled){
      velocity.set(0,0,0)
      jumpBuffer=0
      return
    }
    const steps=Math.max(1,Math.ceil(dt*120))
    const delta=dt/steps
    for(let step=0;step<steps;step++){
      if(enabled)velocity.lerp(input,1-Math.exp(-(input.lengthSq()>0?9:14)*delta))
      coyote=grounded?.095:Math.max(0,coyote-delta)
      if(jumpBuffer>0&&coyote>0){
        vertical=5.55
        coyote=jumpBuffer=0
        grounded=false
      }else jumpBuffer=Math.max(0,jumpBuffer-delta)

      let foot=floor+position.y
      for(const axis of ['x','z'] as const){
        if(!velocity[axis])continue
        const next=MathUtils.clamp(position[axis]+velocity[axis]*delta,bounds.min,bounds.max)
        const x=axis==='x'?next:position.x
        const z=axis==='z'?next:position.z
        const nextFloor=surface(x,z)
        const rise=nextFloor-foot
        if(next===position[axis]||rise>(grounded?stepHeight:.055)||blocked(x,z,Math.max(nextFloor,foot))){
          velocity[axis]=0
          continue
        }
        position[axis]=next
        floor=nextFloor
        if(grounded&&foot-floor<=stepHeight)foot=floor
        else grounded=false
      }
      if(!grounded){
        vertical-=gravity*delta
        foot+=vertical*delta
        if(foot<=floor&&vertical<=0){
          foot=floor
          grounded=true
          vertical=0
        }
      }
      position.y=Math.max(0,foot-floor)
    }
    if(velocity.lengthSq()>.0025){
      const facing=Math.atan2(-velocity.x,-velocity.z)
      const turn=MathUtils.euclideanModulo(facing-heading+Math.PI,2*Math.PI)-Math.PI
      heading+=turn*(1-Math.exp(-13*dt))
    }
  }

  return {position,velocity,reset,update,
    stop(){velocity.set(0,0,0);jumpBuffer=0},
    jump(){jumpBuffer=.13},
    get vertical(){return vertical},
    get grounded(){return grounded},
    get heading(){return heading},
  }
}

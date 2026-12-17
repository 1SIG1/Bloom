import * as T from 'three'
import { createAvatar, type AvatarLook, type Motion } from './avatar'
import { stops } from './archive'

type State='Idle'|'Walk'|'Interact'|'Talk'|'Work'|'Sit'|'Observe'|'Rest'
type Beat={x:number;z:number;state:Exclude<State,'Walk'|'Talk'>;seconds:number}
type Actor={id:string;name:string;label?:string;look:AvatarLook;route:Beat[]}
const beat=(x:number,z:number,state:Beat['state'],seconds:number):Beat=>({x,z,state,seconds})

export const actors:Actor[]=[
  {id:'explorer',name:'Explorer',label:stops.explorer.label,look:{file:'/models/explorer.glb',mesh:'Rogue',height:1.77,motions:{work:'Interact'}},route:[beat(stops.explorer.x,stops.explorer.z,'Work',3),beat(stops.explorer.x,stops.explorer.z,'Idle',5)]},
  {id:'archivist',name:'Archivist',label:stops.library.label,look:{file:'/models/npc-Mage.glb',mesh:'Mage',height:1.83,width:.94,prop:'Spellbook_open',motions:{work:'Spellcast_Long'}},route:[beat(10,25.9,'Work',5),beat(10.7,26.7,'Interact',2),beat(10.1,27.2,'Idle',4)]},
  {id:'engineer',name:'Engineer',label:stops.lab.label,look:{file:'/models/npc-Knight.glb',mesh:'Knight',height:1.9,width:1.07,motions:{work:'Use_Item'}},route:[beat(4.9,10,'Work',5),beat(5.7,10.6,'Interact',3),beat(5.75,9.5,'Idle',3)]},
  {id:'barista',name:'Barista',label:'카페 주인과 대화',look:{file:'/models/stormrunner.glb',mesh:'Barbarian',height:1.67,width:1.07,prop:'Mug',motions:{work:'Use_Item'}},route:[beat(-13.8,7.45,'Work',4),beat(-12.9,7.47,'Interact',3),beat(-14.2,7.48,'Idle',4)]},
  {id:'photographer',name:'Photographer',label:'사진가와 대화',look:{file:'/models/npc-Rogue_Hooded.glb',mesh:'Rogue',height:1.69,width:.88,motions:{work:'1H_Ranged_Aiming',walk:'Walking_B'}},route:[beat(-23.5,6.6,'Observe',5),beat(-25,6.2,'Rest',4),beat(-24,7.7,'Interact',3)]},
  {id:'visitor-east',name:'Visitor',look:{file:'/models/npc-Knight.glb',mesh:'Knight',height:1.63,width:.82,motions:{walk:'Walking_C'}},route:[beat(-8,8,'Idle',2),beat(-7.6,13.7,'Interact',3),beat(-3.4,12.3,'Idle',4),beat(-2.4,8,'Idle',2)]},
  {id:'visitor-west',name:'Visitor',look:{file:'/models/npc-Rogue_Hooded.glb',mesh:'Rogue',height:1.83,width:1.08},route:[beat(-14,14,'Sit',8)]},
]

const motion:Partial<Record<State,Motion>>={Talk:'interact',Interact:'interact',Work:'work',Observe:'work',Sit:'sit',Rest:'idle'}

export function createResidents(scene:T.Scene,floor:(x:number,z:number)=>number){
  const residents=actors.map(data=>{
    const model=createAvatar(false,data.look)
    const start=data.route[0]
    model.avatar.position.set(start.x,floor(start.x,start.z)-(start.state==='Sit'?.08:0),start.z)
    scene.add(model.avatar)
    return {data,model,index:0,waiting:start.seconds,stalled:0,state:start.state as State}
  })
  const next=new T.Vector3()
  const interactionPositions=new Map(residents.flatMap(({data,model})=>data.label?[[data.label,model.avatar.position] as const]:[]))
  return {
    interactionPosition(label:string){return interactionPositions.get(label)},
    update(time:number,dt:number,player:T.Vector3,dialogLabel:string|undefined,blocked:(point:T.Vector3)=>boolean,night=false){
      for(const actor of residents){
        const {data,model}=actor
        const position=model.avatar.position
        const playerDistance=Math.hypot(player.x-position.x,player.z-position.z)
        if(playerDistance>38)continue
        let pace=0
        let heading=model.avatar.rotation.y
        if(data.label&&dialogLabel===data.label){
          actor.state='Talk'
          heading=Math.atan2(position.x-player.x,position.z-player.z)
        }else if(data.label&&playerDistance<1.8&&actor.state!=='Sit'){
          actor.state='Idle'
          heading=Math.atan2(position.x-player.x,position.z-player.z)
        }else{
          const stop=data.route[actor.index]
          const dx=stop.x-position.x,dz=stop.z-position.z
          const distance=Math.hypot(dx,dz)
          if(distance>.045){
            const speed=night?.72:1.05
            const travel=Math.min(distance,dt*speed)
            const angle=Math.atan2(dx,dz)
            for(const turn of [0,.65,-.65]){
              const direction=angle+turn
              next.set(position.x+Math.sin(direction)*travel,0,position.z+Math.cos(direction)*travel)
              next.y=floor(next.x,next.z)
              const occupied=Math.hypot(player.x-next.x,player.z-next.z)<.68||
                residents.some(other=>other!==actor&&Math.hypot(other.model.avatar.position.x-next.x,other.model.avatar.position.z-next.z)<.62)
              if(occupied||blocked(next)||Math.abs(next.y-position.y)>.25)continue
              position.copy(next)
              heading=direction+Math.PI
              pace=speed
              break
            }
            actor.stalled=pace?0:actor.stalled+dt
            actor.state=pace?'Walk':'Idle'
            if(actor.stalled>2){
              actor.index=(actor.index+1)%data.route.length
              actor.waiting=data.route[actor.index].seconds
              actor.stalled=0
            }
          }else{
            actor.state=night&&stop.state==='Idle'?'Rest':stop.state
            actor.waiting-=dt
            if(actor.waiting<=0){
              actor.index=(actor.index+1)%data.route.length
              actor.waiting=data.route[actor.index].seconds
            }
            if(playerDistance<3&&stop.state!=='Sit')heading=Math.atan2(position.x-player.x,position.z-player.z)
            else if(stop.state==='Observe')heading=Math.atan2(position.x+19,position.z)
          }
        }
        const turn=T.MathUtils.euclideanModulo(heading-model.avatar.rotation.y+Math.PI,2*Math.PI)-Math.PI
        model.avatar.rotation.y+=turn*(1-Math.exp(-dt*7))
        model.pose(time,pace,0,dt,actor.state==='Sit',0,motion[actor.state])
      }
    },
    dispose(){residents.forEach(({model})=>model.dispose())},
  }
}

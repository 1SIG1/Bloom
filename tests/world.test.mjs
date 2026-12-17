import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3 } from 'three'
import { activateStory, advanceArchive, newArchive, readArchive, story, storyQuests } from '../src/archive.ts'
import { createExplorerController } from '../src/explorerController.ts'
import { createCameraClearance } from '../src/cameraClearance.ts'
import { findSafeGround,indexCollisionBoxes } from '../src/worldPhysics.ts'
import { selectInteraction } from '../src/worldInteraction.ts'
import { simulateRoute } from '../src/robotRoute.ts'
import { createExplorerCamera } from '../src/explorerCamera.ts'

test('early discoveries count once and the finale stays locked until its prerequisites',()=>{
  const initial=newArchive()
  assert.equal(advanceArchive(initial,'archive-finale'),initial)
  let save=advanceArchive(initial,'plaza-signal')
  assert.equal(save.step,0)
  assert.equal(advanceArchive(save,'plaza-signal'),save)
  save=advanceArchive(save,'explorer')
  assert.equal(save.step,2)
  for(const {event} of story.slice(2,-1).reverse())save=advanceArchive(save,event)
  assert.equal(save.step,story.length-1)
  save=advanceArchive(save,'archive-finale')
  assert.equal(save.step,story.length)
  assert.equal(advanceArchive(save,'archive-finale'),save)
})

test('legacy archive completion preserves chapter progression and discoveries',()=>{
  const prior=globalThis.localStorage
  Object.defineProperty(globalThis,'localStorage',{configurable:true,writable:true,value:{
    getItem:()=>JSON.stringify({version:1,step:2,found:['explorer','archive','photo-lake','photo-lake'],region:'가을 호수'}),
  }})
  try{
    const save=readArchive()
    assert.equal(save.step,2)
    assert.equal(save.region,'가을 호수')
    assert.deepEqual(save.found,['explorer','archive','photo-lake','plaza-signal'])
  }finally{
    Object.defineProperty(globalThis,'localStorage',{configurable:true,writable:true,value:prior})
  }
})

test('controller traverses small steps, falls off ledges and settles on the floor',()=>{
  const floor=(x)=>x<.3?0:x<1?.18:-.32
  const player=createExplorerController(floor,0,0)
  const input=new Vector3(3,0,0)
  const step=()=>player.update(input,1/60,true,()=>false)
  for(let i=0;i<24;i++)step()
  assert.ok(player.position.x>.3&&player.position.x<1)
  assert.equal(player.grounded,true)
  while(player.position.x<1)step()
  assert.equal(player.grounded,false)
  assert.ok(player.position.y>.3)
  for(let i=0;i<35;i++)step()
  assert.equal(player.position.y,0)
  assert.equal(player.grounded,true)
})

test('controller clips walls consistently and clears buffered input while paused',()=>{
  const player=createExplorerController(()=>0,0,0)
  const input=new Vector3(11,0,0)
  for(let frame=0;frame<12;frame++)player.update(input,1/20,true,x=>x>=1)
  assert.ok(player.position.x>.88&&player.position.x<1)
  player.jump()
  const x=player.position.x
  player.update(input,1/20,false,()=>false)
  player.update(input,1/20,true,()=>false)
  assert.ok(player.position.x>x)
  assert.equal(player.position.y,0)
})

test('camera boom clips the door, nearby walls and rising ground',()=>{
  const pivot=new Vector3(0,1,0)
  const direction=new Vector3(0,0,1)
  const wall=new Box3(new Vector3(-2,0,3),new Vector3(2,3,4))
  const door=new Box3(new Vector3(-1,0,1.1),new Vector3(1,2,1.3))
  const clearance=createCameraClearance([wall],(_,z)=>z>1.6?1.4:0)
  assert.ok(clearance(pivot,direction,6,door)<1)
  assert.ok(clearance(pivot,direction,6,null)>1&&clearance(pivot,direction,6,null)<1.65)
  assert.ok(createCameraClearance([wall],()=>0)(pivot,direction,6,null)<3)
})

test('free exploration records shared discoveries without advancing story',()=>{
  let save={...newArchive(),step:5}
  for(const event of ['archive-finale','library','gallery','project','lake','cafe-order'])save=advanceArchive(save,event,false)
  assert.equal(save.step,5)
  assert.deepEqual(save.found,['library','gallery','project','lake','cafe-order'])
  assert.equal(activateStory(save).step,9)
  assert.equal(new Set(storyQuests.map(quest=>quest.id)).size,story.length)
  storyQuests.slice(1).forEach((quest,index)=>assert.equal(quest.prerequisite,storyQuests[index].id))
})

test('collision cells include body clearance at cell edges and safe travel rejects invalid saves',()=>{
  const solid=new Box3(new Vector3(4.05,0,0),new Vector3(4.4,3,1))
  const blocked=indexCollisionBoxes([solid])
  assert.equal(blocked(3.9,.5,0),true)
  assert.equal(blocked(3,.5,0),false)
  assert.equal(blocked(3.9,.5,5),false)
  const safe=findSafeGround({x:4.2,z:.5},()=>0,blocked)
  assert.ok(safe&&!blocked(safe.x,safe.z,0))
  assert.equal(findSafeGround({x:90,z:0},()=>0,blocked),null)
  assert.equal(findSafeGround({x:NaN,z:0},()=>0,blocked),null)
})

test('interaction selects one visible, enabled and in-range target',()=>{
  const item=(id,x,z)=>({id,kind:'test',label:id,x,z,range:2.35})
  const targets=[item('behind',0,1),item('wall',0,-.7),item('visible',.5,-1),item('inactive',0,-.5),item('far',0,-3)]
  assert.equal(selectInteraction(targets,{x:0,z:0},{x:0,z:-1},target=>target.id==='inactive'?null:target,target=>target.id!=='wall'),2)
})

test('robot executes orientation and movement, reports a wall and tracks checkpoints',()=>{
  assert.equal(simulateRoute(['forward','left','forward']).blocked,true)
  const result=simulateRoute(['forward','forward','forward','left','forward','forward','right','forward'])
  assert.equal(result.blocked,false)
  assert.deepEqual(result.visited.map(point=>point.event),['lane','relay','slide','beam'])
})

test('closing an overlay stops air and horizontal movement until input resumes',()=>{
  const player=createExplorerController(()=>0,0,0)
  player.jump()
  player.update(new Vector3(),1/30,true,()=>false)
  const y=player.position.y
  player.update(new Vector3(5,0,0),.1,false,()=>false)
  assert.equal(player.position.x,0)
  assert.equal(player.position.y,y)
  player.update(new Vector3(),1/30,true,()=>false)
  assert.ok(player.position.y>y)
})

test('the map edge blocks position and clears outward animation speed',()=>{
  const player=createExplorerController(()=>0,52.99,0)
  for(let frame=0;frame<6;frame++)player.update(new Vector3(8,0,0),1/30,true,()=>false)
  assert.equal(player.position.x,53)
  assert.equal(player.velocity.x,0)
})

test('exploration camera separates orbit from follow and retracts indoors',()=>{
  const camera=createExplorerCamera((_,__,distance)=>distance)
  const target=new Vector3(3,1,2)
  camera.reset(target)
  camera.rotate(250,120)
  camera.updateOrbit(.2)
  assert.ok(camera.yaw<-1)
  for(let frame=0;frame<30;frame++)camera.follow(target,1/60,true,false,null)
  assert.ok(camera.distance<3.4)
  assert.deepEqual(camera.pivot.toArray(),target.toArray())
})

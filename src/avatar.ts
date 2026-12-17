import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { createPlaceholder } from './avatarFallback'

const clips = {
  idle:'Idle', walk:'Walking_A', run:'Running_A', jump:'Jump_Start',
  fall:'Jump_Idle', land:'Jump_Land', interact:'Interact', sit:'Sit_Chair_Idle',
} as const
const stormClips={...clips,walk:'Walking_B',run:'Running_B',slide:'Dodge_Forward',cast:'Spellcast_Shoot',activate:'Spellcast_Raise',ultimate:'1H_Ranged_Aiming'} as const
const explorerClips={idle:'Idle',walk:'Walk',run:'Run',jump:'Jump',fall:'Fall',land:'Land',sit:'Sit',interact:'Interact'} as const
export const explorerModel='/models/spring-explorer.glb'
export type Motion = keyof typeof stormClips | 'work' | 'greet'
export type AvatarLook={file:string;mesh:string;height:number;width?:number;prop?:string;motions?:Partial<Record<Motion,string>>}

export function createAvatar(stormrunner=false,look?:AvatarLook){
  const avatar=new T.Group()
  const fallback=createPlaceholder()
  avatar.add(fallback.avatar)
  fallback.avatar.visible=!look
  let mixer:T.AnimationMixer|undefined
  let model:T.Group|undefined
  let closed=false
  let failed=false
  let current:Motion|undefined
  let wasAirborne=false
  let landRemaining=0
  let interactionRemaining=0
  const actions=new Map<Motion,T.AnimationAction>()

  function release(root:T.Object3D){
    const maps=new Set<T.Texture>()
    const materials=new Set<T.Material>()
    root.traverse(node=>{
      if(!(node instanceof T.Mesh))return
      node.geometry.dispose()
      if(node instanceof T.SkinnedMesh)node.skeleton.dispose()
      for(const material of Array.isArray(node.material)?node.material:[node.material]){
        materials.add(material)
        if(material instanceof T.MeshStandardMaterial && material.map)maps.add(material.map)
      }
    })
    maps.forEach(map=>map.dispose())
    materials.forEach(material=>material.dispose())
  }

  void new GLTFLoader().loadAsync(look?.file??(stormrunner?'/models/stormrunner.glb':explorerModel)).then(gltf=>{
    model=gltf.scene
    if(closed){release(model);return}
    model.traverse(node=>{
      if(node instanceof T.Mesh){
        node.visible=look?(node.name===look.prop||(node.name.startsWith(look.mesh+'_')&&!/Weapon|Dagger|Sword|Shield|Staff|Cape/.test(node.name))):stormrunner?/^Barbarian_(Body|Head|ArmLeft|ArmRight|LegLeft|LegRight)$/.test(node.name):node.name.startsWith('Explorer_')
        node.castShadow=node.visible
        if(node instanceof T.SkinnedMesh)node.frustumCulled=false
      }
    })
    const body=new T.Box3()
    model.updateMatrixWorld(true)
    model.traverse(node=>{
      if(node instanceof T.Mesh && node.visible && node.name!==look?.prop)body.expandByObject(node,true)
    })
    const height=body.max.y-body.min.y
    if(!Number.isFinite(height)||height<=0){failed=true;release(model);return}
    model.scale.setScalar((look?.height??1.76)/height)
    if(look?.width){model.scale.x*=look.width;model.scale.z*=look.width}
    model.position.y=-body.min.y*model.scale.y
    model.rotation.y=Math.PI
    mixer=new T.AnimationMixer(model)
    for(const [state,name] of Object.entries({...(stormrunner?stormClips:look?clips:explorerClips),...look?.motions}) as [Motion,string][]){
      const clip=T.AnimationClip.findByName(gltf.animations,name)
      if(!clip)continue
      const action=mixer.clipAction(clip)
      if(['jump','land','interact','slide','cast','activate'].includes(state)){
        action.setLoop(T.LoopOnce,1)
        action.clampWhenFinished=true
      }
      actions.set(state,action)
    }
    fallback.avatar.visible=false
    avatar.add(model)
  }).catch(error=>{failed=true;console.warn('Character model could not load.',error)})

  return {avatar,
    get ready(){return !!mixer},
    get failed(){return failed},
    get motion(){return current},
    hand(output:T.Vector3){
      const hand=model?.getObjectByName('handr')??model?.getObjectByName('hand.r')
      if(hand)return hand.getWorldPosition(output)
      return output.set(-.34,1.02,-.18).applyQuaternion(avatar.quaternion).add(avatar.position)
    },
    interact(){interactionRemaining=.8},
    pose(time:number,speed:number,height:number,dt:number,sitting:boolean,vertical:number,special?:Motion){
      if(!mixer){fallback.pose(time,speed,height,dt,sitting);return}
      const airborne=height>.012||vertical>0
      if(wasAirborne&&!airborne)landRemaining=.28
      wasAirborne=airborne
      interactionRemaining=Math.max(0,interactionRemaining-dt)
      landRemaining=Math.max(0,landRemaining-dt)
      const state:Motion=special??(airborne?(vertical>0?'jump':'fall'):landRemaining>0?'land':
        sitting?'sit':interactionRemaining>0?'interact':speed>4.4?'run':speed>.22?'walk':'idle')
      const resolved=actions.has(state)?state:'idle'
      const action=actions.get(resolved)
      if(resolved!==current&&action){
        const previous=current&&actions.get(current)
        action.reset().setEffectiveWeight(1).setEffectiveTimeScale(1).play()
        if(previous)action.crossFadeFrom(previous,.14,false)
        current=resolved
      }
      if(state==='walk'||state==='run')action?.setEffectiveTimeScale(T.MathUtils.clamp(speed/(state==='walk'?3.4:stormrunner?7.3:6),.48,1.65))
      if(stormrunner&&model)model.rotation.x=T.MathUtils.damp(model.rotation.x,state==='run'?.19:0,9,dt)
      mixer.update(dt)
    },
    dispose(){
      closed=true
      mixer?.stopAllAction()
      if(model && model.parent===avatar){avatar.remove(model);release(model)}
    },
  }
}

import * as T from 'three'
import { terrainHeight } from './plaza'

export const abilities=[
  {key:'C',name:'FAST LANE',cooldown:9},
  {key:'Q',name:'RELAY BOLT',cooldown:7},
  {key:'E',name:'HIGH GEAR',cooldown:12},
  {key:'X',name:'OVERDRIVE',cooldown:24},
] as const
export type Ability=typeof abilities[number]['key']

export function createAbilities(scene:T.Scene){
  const target=new T.Vector3(3,1.25,10)
  const group=new T.Group()
  scene.add(group)
  const blue=new T.MeshBasicMaterial({color:'#47c8ff'})
  const bright=new T.MeshBasicMaterial({color:'#e0ffff'})
  const marker=new T.Mesh(new T.TorusGeometry(.48,.07,12,40),blue)
  marker.position.copy(target)
  group.add(marker)
  const core=new T.Mesh(new T.SphereGeometry(.14,12,8),bright)
  core.position.copy(target)
  group.add(core)
  const labelCanvas=document.createElement('canvas')
  labelCanvas.width=256;labelCanvas.height=64
  const context=labelCanvas.getContext('2d')!
  context.fillStyle='#13283c';context.fillRect(0,0,256,64)
  context.fillStyle='#ddfaff';context.font='bold 28px sans-serif';context.textAlign='center';context.fillText('연습 표적',128,42)
  const labelTexture=new T.CanvasTexture(labelCanvas)
  labelTexture.colorSpace=T.SRGBColorSpace
  const label=new T.Sprite(new T.SpriteMaterial({map:labelTexture}))
  label.position.copy(target).y+=.85;label.scale.set(1.6,.4,1);group.add(label)

  const wallMaterial=new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{time:{value:0},reveal:{value:0},fade:{value:0}},
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float time,reveal,fade;
      void main(){
        float front=1.-smoothstep(reveal-.12,reveal,v.x);
        float filaments=pow(.5+.5*sin(v.y*28.+sin(v.x*40.-time*8.)*1.6+time*11.),8.);
        float rim=pow(abs(v.y-.5)*2.,7.);
        float alpha=(.12+filaments*.28+rim*.67)*front*fade;
        gl_FragColor=vec4(.04,.55,.99,alpha);
      }`,
  })
  const walls=[-1,1].map(()=>new T.Mesh(new T.PlaneGeometry(13,2.15,32,1),wallMaterial))
  for(const wall of walls)group.add(wall)
  const floorLight=new T.PointLight('#43c1ff',0,7,2)
  group.add(floorLight)
  const orb=new T.Mesh(new T.SphereGeometry(.17,14,10),blue)
  group.add(orb)
  const field=new T.Mesh(new T.RingGeometry(.92,1,48),new T.MeshBasicMaterial({color:'#53c9ff',transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false}))
  field.rotation.x=-Math.PI/2
  group.add(field)
  const beamPositions=new Float32Array(13*3)
  const beamGeometry=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(beamPositions,3).setUsage(T.DynamicDrawUsage))
  const lightning=new T.Line(beamGeometry,new T.LineBasicMaterial({color:'#47baff',transparent:true,blending:T.AdditiveBlending}))
  lightning.frustumCulled=false
  group.add(lightning)
  const axis=new T.Vector3(0,1,0)
  const beam=new T.Mesh(new T.CylinderGeometry(.035,.065,1,8),bright)
  group.add(beam)
  const beamStart=new T.Vector3(),beamEnd=new T.Vector3(),beamDelta=new T.Vector3()
  const orbVelocity=new T.Vector3()
  let wallStart=-Infinity,orbStart=-Infinity,fieldStart=-Infinity,beamStartTime=-Infinity,hitUntil=0
  let concussionApplied=false
  function impact(time:number){
    fieldStart=time
    field.position.set(orb.position.x,terrainHeight(orb.position.x,orb.position.z)+.08,orb.position.z)
    concussionApplied=false
    orbStart=-Infinity
  }
  return {
    lane(time:number,origin:T.Vector3,direction:T.Vector3){
      wallStart=time
      const yaw=Math.atan2(-direction.z,direction.x)
      walls.forEach((wall,index)=>{
        wall.rotation.y=yaw
        const side=index===0?-1.65:1.65
        wall.position.set(origin.x+direction.x*6.9-direction.z*side,origin.y+1.07,origin.z+direction.z*6.9+direction.x*side)
        wall.updateMatrixWorld()
        const vertices=wall.geometry.attributes.position
        for(let i=0;i<vertices.count;i++){
          const distance=vertices.getX(i)
          const ground=terrainHeight(wall.position.x+direction.x*distance,wall.position.z+direction.z*distance)
          const u=wall.geometry.attributes.uv.getY(i)
          vertices.setY(i,(u-.5)*2.15+ground-origin.y)
        }
        vertices.needsUpdate=true
        wall.geometry.computeBoundingSphere()
      })
      floorLight.position.copy(origin).addScaledVector(direction,3)
      floorLight.position.y+=.6
    },
    bolt(time:number,origin:T.Vector3,direction:T.Vector3){
      orbStart=time
      orb.position.copy(origin).addScaledVector(direction,.55)
      orb.position.y+=.86
      orbVelocity.copy(direction).multiplyScalar(13)
    },
    fire(time:number,hand:T.Vector3,direction:T.Vector3,eye:T.Vector3){
      beamStartTime=time
      beamStart.copy(hand)
      const ray=new T.Ray(eye,direction)
      const hit=ray.distanceSqToPoint(target)<.72**2&&target.clone().sub(eye).dot(direction)>0&&target.distanceTo(hand)<31
      beamEnd.copy(hit?target:eye.clone().addScaledVector(direction,30))
      if(hit)hitUntil=time+.34
      beamDelta.subVectors(beamEnd,beamStart)
      beam.position.copy(beamStart).lerp(beamEnd,.5)
      beam.scale.y=beamDelta.length()
      beam.quaternion.setFromUnitVectors(axis,beamDelta.normalize())
      return hit
    },
    update(time:number,dt:number,active:boolean,player:T.Vector3,blocked:(point:T.Vector3)=>boolean,onRelayTarget:()=>void){
      group.visible=active
      if(!active)return false
      const laneAge=time-wallStart
      walls.forEach(wall=>{wall.visible=laneAge<4.2})
      wallMaterial.uniforms.time.value=time
      wallMaterial.uniforms.reveal.value=Math.min(1.15,laneAge*2.25)
      wallMaterial.uniforms.fade.value=T.MathUtils.clamp((4.2-laneAge)/.7,0,1)
      floorLight.intensity=walls[0].visible?2.8*wallMaterial.uniforms.fade.value:0
      if(Number.isFinite(orbStart)){
        orb.position.addScaledVector(orbVelocity,dt)
        const hit=target.distanceTo(orb.position)<.85
        if(hit||blocked(orb.position)||time-orbStart>.62){
          if(hit){hitUntil=time+.5;onRelayTarget()}
          impact(time)
        }
      }
      orb.visible=Number.isFinite(orbStart)
      const age=time-fieldStart
      field.visible=age<2.35
      if(field.visible){
        field.scale.setScalar(Math.min(3.6,.45+age*12))
        field.material.opacity=.68*(1-age/2.35)
      }
      const beamAge=time-beamStartTime
      beam.visible=lightning.visible=beamAge<.26
      if(lightning.visible){
        for(let i=0;i<13;i++){
          const t=i/12,envelope=Math.sin(t*Math.PI)*.34
          beamPositions[i*3]=T.MathUtils.lerp(beamStart.x,beamEnd.x,t)+Math.sin(i*7+time*150)*envelope
          beamPositions[i*3+1]=T.MathUtils.lerp(beamStart.y,beamEnd.y,t)+Math.cos(i*8+time*130)*envelope
          beamPositions[i*3+2]=T.MathUtils.lerp(beamStart.z,beamEnd.z,t)+Math.sin(i*11+time*170)*envelope
        }
        beamGeometry.attributes.position.needsUpdate=true
      }
      marker.scale.setScalar(time<hitUntil?1.4:1)
      core.scale.copy(marker.scale)
      if(field.visible&&!concussionApplied&&age>.12&&Math.hypot(player.x-field.position.x,player.z-field.position.z)<field.scale.x){
        concussionApplied=true
        return true
      }
      return false
    },
    clear(){
      group.visible=false
      wallStart=orbStart=fieldStart=beamStartTime=-Infinity
      hitUntil=0
      floorLight.intensity=0
    },
    dispose(){labelTexture.dispose();label.material.dispose();marker.geometry.dispose();core.geometry.dispose()},
  }
}

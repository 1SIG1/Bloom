import { MathUtils, Vector3, type Box3 } from 'three'

export function createExplorerCamera(clearance:(pivot:Vector3,direction:Vector3,distance:number,door:Box3|null)=>number){
  const pivot=new Vector3()
  const direction=new Vector3()
  const eye=new Vector3()
  let yaw=0, targetYaw=0, pitch=.42, targetPitch=.42
  let zoom=7.8, distance=7.8

  function reset(point:Vector3){
    pivot.copy(point)
    yaw=targetYaw=0
    pitch=targetPitch=.42
    distance=zoom
  }

  return {pivot,reset,get yaw(){return yaw},get distance(){return distance},
    rotate(dx:number,dy:number){
      targetYaw-=dx*.006
      targetPitch=MathUtils.clamp(targetPitch+dy*.004,.18,1.1)
    },
    zoomBy(delta:number){zoom=MathUtils.clamp(zoom+delta*.006,3.7,11)},
    updateOrbit(dt:number){
      yaw=MathUtils.damp(yaw,targetYaw,22,dt)
      pitch=MathUtils.damp(pitch,targetPitch,22,dt)
    },
    follow(focus:Vector3,dt:number,inside:boolean,focused:boolean,door:Box3|null,outdoorLimit=11){
      pivot.lerp(focus,1-Math.exp(-13*dt))
      direction.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
      const wanted=focused?3.1:Math.min(zoom,inside?3.2:outdoorLimit)
      const safe=clearance(pivot,direction,wanted,door)
      distance=safe<distance&&safe<wanted?safe:MathUtils.damp(distance,safe,safe<distance?8:3.3,dt)
      return eye.copy(pivot).addScaledVector(direction,distance)
    },
  }
}

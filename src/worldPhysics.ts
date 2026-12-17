import type { Box3 } from 'three'

const width=4
export const playerRadius=.24
export const bounds={min:-49,max:53}
export type GroundPoint={x:number;z:number}
type Blocks=(x:number,z:number,foot:number)=>boolean

export function bodyHitsBox(box:Box3,x:number,z:number,foot:number,radius=playerRadius){
  if(foot+1.62<=box.min.y||foot+.065>=box.max.y)return false
  const dx=Math.max(box.min.x-x,x-box.max.x,0)
  const dz=Math.max(box.min.z-z,z-box.max.z,0)
  return dx*dx+dz*dz<radius*radius
}

export function indexCollisionBoxes(boxes:Box3[]){
  const cells=new Map<number,Box3[]>()
  const key=(x:number,z:number)=>x*65536+z
  for(const box of boxes){
    for(let x=Math.floor((box.min.x-playerRadius)/width);x<=Math.floor((box.max.x+playerRadius)/width);x++){
      for(let z=Math.floor((box.min.z-playerRadius)/width);z<=Math.floor((box.max.z+playerRadius)/width);z++){
        const id=key(x,z)
        const cell=cells.get(id)
        if(cell)cell.push(box)
        else cells.set(id,[box])
      }
    }
  }
  return (x:number,z:number,foot:number)=>cells.get(key(Math.floor(x/width),Math.floor(z/width)))
    ?.some(box=>bodyHitsBox(box,x,z,foot))??false
}

export function findSafeGround(point:GroundPoint,surface:(x:number,z:number)=>number,blocked:Blocks){
  const valid=(x:number,z:number)=>{
    if(!Number.isFinite(x)||!Number.isFinite(z)||x<bounds.min||x>bounds.max||z<bounds.min||z>bounds.max)return false
    const y=surface(x,z)
    return Number.isFinite(y)&&!blocked(x,z,y)
  }
  if(valid(point.x,point.z))return point
  if(!Number.isFinite(point.x)||!Number.isFinite(point.z))return null
  for(const radius of [.4,.8,1.2,1.8]){
    for(let direction=0;direction<8;direction++){
      const angle=direction*Math.PI/4
      const x=point.x+Math.cos(angle)*radius
      const z=point.z+Math.sin(angle)*radius
      if(valid(x,z))return {x,z}
    }
  }
  return null
}

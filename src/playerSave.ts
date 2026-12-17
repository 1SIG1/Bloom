import type { GroundPoint } from './worldPhysics'

const key='bloom-player-v1'

export function readPlayerPosition():GroundPoint|null{
  try{
    const data=JSON.parse(localStorage.getItem(key)??'null')
    return data?.version===1&&Number.isFinite(data.x)&&Number.isFinite(data.z)?{x:data.x,z:data.z}:null
  }catch{return null}
}

export function savePlayerPosition(point:GroundPoint){
  try{
    if(Number.isFinite(point.x)&&Number.isFinite(point.z)){
      localStorage.setItem(key,JSON.stringify({version:1,x:point.x,z:point.z}))
      return true
    }
  }catch{/* A failed write leaves the previous save available. */}
  return false
}

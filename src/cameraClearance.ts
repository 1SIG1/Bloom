import { Box3, Ray, Vector3 } from 'three'

export function createCameraClearance(boxes:Box3[],surface:(x:number,z:number)=>number){
  const radius=.24
  const ray=new Ray()
  const sample=new Vector3()
  const contact=new Vector3()
  const padded=new Box3()

  return (pivot:Vector3,direction:Vector3,wanted:number,closedDoor:Box3|null)=>{
    let limit=wanted
    ray.set(pivot,direction)
    const samples=Math.ceil(wanted/.19)
    for(let i=1;i<=samples;i++){
      const distance=wanted*i/samples
      ray.at(distance,sample)
      if(sample.y-radius<surface(sample.x,sample.z)){
        limit=Math.max(.12,distance-wanted/samples)
        break
      }
    }
    const clip=(box:Box3)=>{
      if(box.max.y<=.4||box.distanceToPoint(pivot)>limit+radius||box.containsPoint(pivot))return
      padded.copy(box).expandByScalar(radius)
      if(padded.containsPoint(pivot)){
        // A close wall only restricts the boom when it extends into the wall.
        if(ray.intersectBox(box,contact)&&contact.distanceTo(pivot)<limit)limit=.12
      }else if(ray.intersectBox(padded,contact)){
        limit=Math.min(limit,Math.max(.12,contact.distanceTo(pivot)-.035))
      }
    }
    for(const box of boxes)clip(box)
    if(closedDoor)clip(closedDoor)
    return limit
  }
}

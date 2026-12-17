const directions=[[1,0],[0,1],[-1,0],[0,-1]]
export const robotWidth=5
export const robotHeight=4
export const routeCheckpoints=[
  {x:1,z:3,event:'lane',label:'통로'},
  {x:3,z:3,event:'relay',label:'중계'},
  {x:3,z:1,event:'slide',label:'우회'},
  {x:4,z:1,event:'beam',label:'수신'},
] as const
export const routeBarriers=['1,2','2,2','4,2','4,3']
export type RobotCommand='forward'|'left'|'right'

export function simulateRoute(commands:readonly RobotCommand[]){
  let x=0,z=3,heading=0
  const visited:typeof routeCheckpoints[number][]=[]
  const path=[{x,z}]
  for(const command of commands){
    if(command!=='forward'){
      heading=(heading+(command==='left'?3:1))%4
      continue
    }
    const [dx,dz]=directions[heading]
    const nextX=x+dx,nextZ=z+dz
    if(nextX<0||nextX>=robotWidth||nextZ<0||nextZ>=robotHeight||routeBarriers.includes(nextX+','+nextZ)){
      return {path,visited,blocked:true}
    }
    x=nextX
    z=nextZ
    path.push({x,z})
    const checkpoint=routeCheckpoints[visited.length]
    if(checkpoint?.x===x&&checkpoint.z===z)visited.push(checkpoint)
  }
  return {path,visited,blocked:false}
}

type Point=readonly [number,number]
type Route={width:number;points:readonly Point[]}

export const springRoutes:readonly Route[]=[
  {width:3.4,points:[[0,-6],[0,-12.9],[0,-15]]},
  {width:2.4,points:[[-4,-3],[-4.2,-6],[-2.7,-8.4],[0,-9.3],[2.7,-8.4],[4.2,-6],[4,-3]]},
  {width:3.5,points:[[6,0],[15.6,0],[19.4,2.5],[23,4.4],[33,3],[39,1],[43,3.8],[43,12]]},
  {width:2.8,points:[[39,1],[41,-2],[43,-4.1]]},
  {width:2.9,points:[[-7,0],[-12,0],[-19,0],[-26.8,0],[-29,4],[-28,10],[-29,18],[-31,27],[-31,33]]},
  {width:2.6,points:[[-26.8,0],[-27.6,-4.2],[-24,-5.2],[-22,-7.9],[-19,-6.3],[-14,-4.5],[-12,0]]},
  {width:3.2,points:[[0,6],[-2.3,8.2],[-5,10],[-8.3,13],[-12,15.4],[-18,17],[-22,19],[-28,27],[-31,33]]},
  {width:2.8,points:[[0,7],[0,13],[0,18],[0,25]]},
  {width:2.5,points:[[0,8],[2.8,10.5],[6.7,11.8],[8.1,15],[10.5,17.8],[13.2,18.3],[13.2,21.8],[12,23],[8.2,26],[8.2,32],[12,32],[12,30.5]]},
  {width:2.7,points:[[5,-5],[8.3,-7.1],[11.4,-7.2],[13,-9.3]]},
  {width:2.7,points:[[28,4],[32,11],[35,16],[34,22.4]]},
]

export function onSpringRoute(x:number,z:number,margin=0){
  for(const {points,width} of springRoutes){
    const radius=width/2+margin
    for(let i=1;i<points.length;i++){
      const [ax,az]=points[i-1], [bx,bz]=points[i]
      if(x<Math.min(ax,bx)-radius||x>Math.max(ax,bx)+radius||z<Math.min(az,bz)-radius||z>Math.max(az,bz)+radius)continue
      const dx=bx-ax,dz=bz-az
      const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)))
      if((x-ax-dx*t)**2+(z-az-dz*t)**2<radius*radius)return true
    }
  }
  return false
}

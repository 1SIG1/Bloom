import { PlaneGeometry } from 'three'

export function eaveRoof(width:number,depth:number,rise:number){
  const roof=new PlaneGeometry(width,depth,Math.ceil(width*5),22)
  const points=roof.attributes.position
  for(let i=0;i<points.count;i++){
    const x=points.getX(i),z=points.getY(i)
    const slope=Math.min(1,Math.abs(z)*2/depth)
    const end=Math.min(1,Math.abs(x)*2/width)
    const height=rise*Math.pow(1-slope,1.25)+.24*end**5*slope**3+.024*Math.cos(x*23)
    points.setXYZ(i,x,height,z)
  }
  roof.computeVertexNormals()
  return roof
}

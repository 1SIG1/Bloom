export type InteractionPoint={x:number;z:number}
export type InteractionTarget=InteractionPoint&{id:string;range:number;kind:string;label:string;completion?:string}

export function selectInteraction<T extends InteractionTarget>(
  targets:readonly T[], position:InteractionPoint, forward:InteractionPoint,
  locate:(target:T)=>InteractionPoint|null, visible:(target:T,point:InteractionPoint)=>boolean,
){
  let chosen:number|null=null
  let rank=Infinity
  for(let index=0;index<targets.length;index++){
    const target=targets[index]
    const point=locate(target)
    if(!point)continue
    const dx=point.x-position.x
    const dz=point.z-position.z
    const rangeSquared=dx*dx+dz*dz
    if(rangeSquared>=target.range*target.range)continue
    const distance=Math.sqrt(rangeSquared)
    const facing=(forward.x*dx+forward.z*dz)/Math.max(.01,distance)
    if(distance>.38&&facing<-.10)continue
    const score=distance-facing*.60
    if(score>=rank||!visible(target,point))continue
    chosen=index
    rank=score
  }
  return chosen
}

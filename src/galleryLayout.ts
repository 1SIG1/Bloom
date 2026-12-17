import type { GalleryId } from './projectTypes.ts'

export const courts = [
  {id:'learning',name:'학습과 탐구',x:24,z:0},
  {id:'tools',name:'도구와 실험',x:43,z:-8},
  {id:'games-data',name:'게임과 데이터',x:43,z:8},
] as const satisfies readonly {id:GalleryId;name:string;x:number;z:number}[]

// The rear row keeps the original displays. The second row fits under the roof.
export const exhibitSlots = [-2.1,.45].flatMap(z=>[-4.5,0,4.5].map(x=>({x,z})))

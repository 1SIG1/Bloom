import * as T from 'three'

export function materialGrain(timber:boolean){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const ctx=canvas.getContext('2d')!
  const pixels=ctx.createImageData(256,256)
  let seed=12
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    const grain=seed/4294967296-.5
    const ripple=Math.sin(x*.39+Math.sin(y*.045)*2+Math.sin(x*.093)*3)
    const tone=timber?135+ripple*19+grain*17:145+grain*31+Math.sin(x*.421+y*.362)*7
    const i=(y*256+x)*4
    pixels.data.set([tone,tone,tone,255],i)
  }
  ctx.putImageData(pixels,0,0)
  return new T.CanvasTexture(canvas)
}

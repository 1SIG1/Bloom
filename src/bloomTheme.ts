import { useEffect, useLayoutEffect, useState } from 'react'

const appearanceKey='jw-appearance'
function readAppearance(){
  try{
    const saved:unknown=JSON.parse(localStorage.getItem(appearanceKey)??'null')
    if(saved&&typeof saved==='object')return saved as {theme?:string;color?:string}
  }catch{/* An unavailable preference does not prevent navigation. */}
  return {}
}

export function useBloomTheme(){
  const [night,setNight]=useState(()=>readAppearance().theme==='dark')
  const [accent,setAccent]=useState(()=>readAppearance().color??'blue')
  useLayoutEffect(()=>{
    const saved=readAppearance()
    if(saved.theme!=='light'&&saved.theme!=='dark'){
      try{localStorage.setItem(appearanceKey,JSON.stringify({...saved,theme:'light'}))}catch{/* Theme storage may be unavailable. */}
    }
    document.documentElement.dataset.bloom=night?'night':'day'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',night?'#0a1729':'#faf8f4')
  },[night])
  useLayoutEffect(()=>{document.documentElement.dataset.caseAccent=accent},[accent])
  useEffect(()=>{
    function sync(event:StorageEvent){
      if(event.key!==appearanceKey)return
      const saved=readAppearance()
      setNight(saved.theme==='dark')
      setAccent(saved.color??'blue')
    }
    window.addEventListener('storage',sync)
    return ()=>window.removeEventListener('storage',sync)
  },[])
  function toggle(){
    const next=!night
    setNight(next)
    try{localStorage.setItem(appearanceKey,JSON.stringify({...readAppearance(),theme:next?'dark':'light'}))}catch{/* Keep the current choice in memory. */}
  }
  return {night,toggle}
}

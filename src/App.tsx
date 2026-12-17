import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArchiveProjectDetails } from './Details'
import { ClassicPortfolio } from './ClassicPortfolio'
import { resolveProjectPath } from './projectSearch'
import { projects } from './projects'
import { projectPortal } from './gallery'

const World = lazy(() => import('./World'))
const code = `class Bloom:
    def start(self):
        print("Hello, World!")
        print("Welcome to BLOOM.")


world = Bloom()
world.start()`
const output = ['> python hello.py', '', 'Hello, World!', 'Welcome to BLOOM.', '', 'Loading environment...', '', '[ READY ]']
const clamp = (value:number) => Math.max(0,Math.min(1,value))

function highlight(line:string){
  return line.split(/("[^"]*"?|\b(?:class|def|self|print|Bloom)\b)/g).map((token,i)=>
    <span key={i} className={i%2?(token.startsWith('"')?'string':'keyword'):undefined}>{token}</span>)
}

export function App(){
  const project=resolveProjectPath(location.pathname,projects)
  const home=import.meta.env.BASE_URL+'#archive'
  if(project)return <main className="portfolio-entry"><ArchiveProjectDetails project={project} close={()=>location.replace(home)}/></main>
  if(project===null)return <main><a href={home}>프로젝트 목록</a></main>
  return <WorldEntry/>
}

function WorldEntry(){
  const [exhibit]=useState(()=>{
    const slug=new URLSearchParams(location.search).get('exhibit')
    const project=projects.find(entry=>entry.slug===slug)
    const point=project&&projectPortal(project.id)
    return project&&point?{...point,name:project.title}:undefined
  })
  const [portfolio,setPortfolio]=useState(!exhibit)
  const bloomOffset=useRef<number|null>(null)
  const [entered,setEntered]=useState(false)
  const [progress,setProgress]=useState(0)
  const [printed,setPrinted]=useState(-1)
  const ready=printed===output.length
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches

  useLayoutEffect(()=>{
    if(portfolio)return
    if(entered)return
    window.scrollTo(0,0)
    let frame=0
    function update(){
      frame=0
      setProgress(clamp(window.scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(update)}
    window.addEventListener('scroll',schedule,{passive:true})
    window.addEventListener('resize',schedule)
    update()
    return ()=>{
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll',schedule)
      window.removeEventListener('resize',schedule)
    }
  },[entered,portfolio])

  useEffect(()=>{
    if(printed<0||entered)return
    const timer=setTimeout(()=>{
      if(ready)setEntered(true)
      else setPrinted(printed+1)
    },reduced?40:ready?1050:printed>=5?310:125)
    return ()=>clearTimeout(timer)
  },[entered,printed,ready,reduced])

  const scroll=printed>=0?1:progress
  const blend=clamp((scroll-.12)/.24)
  const count=Math.floor(code.length*clamp((scroll-.32)/.58))
  const lines=code.slice(0,count).split('\n')
  const editorVisible=blend>.55
  function returnToIntro(){
    setProgress(0)
    setPrinted(-1)
    setEntered(false)
  }

  function openWorld(offset:number){
    bloomOffset.current=offset
    setPortfolio(false)
  }
  function returnToPortfolio(){
    returnToIntro()
    setPortfolio(true)
  }

  if(portfolio)return <ClassicPortfolio onWorld={openWorld} bloomOffset={bloomOffset.current}/>

  return <>
    {(entered||progress>.60||printed>=0) && <Suspense fallback={entered&&<div className="bloom-loading" role="status"><span>BLOOM</span><p>봄 월드를 불러오는 중…</p></div>}>
      <World active={entered} reveal={ready} onIntro={returnToIntro} onPortfolio={returnToPortfolio} projectTarget={exhibit}/>
    </Suspense>}
    {!entered && <main className="intro-track">
      <div className={`intro scroll-intro ${ready?'departing':''}`}>
        <header><button onClick={returnToPortfolio}>← 포트폴리오</button><span>BLOOM</span><button onClick={()=>setEntered(true)}>인트로 건너뛰기 ↗</button></header>
        <div className="intro-stage">
          <section className="hero" aria-hidden={editorVisible} style={{opacity:1-blend,transform:reduced?undefined:`translateY(${-blend*24}vh) scale(${1-blend*.47})`}}>
            <h1>BLOOM</h1><p>Ideas into experiences.</p>
          </section>
          <section className="editor scroll-editor" aria-label="Python editor" aria-hidden={!editorVisible} inert={!editorVisible}
            style={{opacity:blend,transform:reduced?undefined:`translateY(${(1-blend)*52}px)`}}>
            <div className="toolbar"><span><i className="file-dot"/>hello.py</span>
              {count===code.length && <button className="run" disabled={printed>=0} onClick={()=>setPrinted(0)}>▶ Run</button>}
            </div>
            <div className="source" aria-label="Python source" role="region">
              {code.split('\n').map((_,i)=><div key={i}><span className="line-number" aria-hidden="true">{i+1}</span><code>{highlight(lines[i]??'')}{i===lines.length-1&&printed<0&&count<code.length&&<i className="cursor"/>}</code></div>)}
            </div>
            {printed>=0&&<pre className="terminal" role="log">{output.slice(0,printed).join('\n')}</pre>}
          </section>
        </div>
        <footer><button onClick={()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:reduced?'instant':'smooth'})}>{count===code.length?'실행 준비 완료':'스크롤해서 코드 작성 ↓'}</button><span>실행 연출 · {Math.round(scroll*100)}%</span></footer>
        <div className="scroll-meter" aria-hidden="true" style={{transform:`scaleX(${scroll})`}}/>
      </div>
    </main>}
  </>
}

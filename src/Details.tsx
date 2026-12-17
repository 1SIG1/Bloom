import { useEffect, useRef, useState } from 'react'
import { projects, type Project } from './projects'
import { searchProjects } from './projectSearch'

const commands:Record<string,string> = {
  help:'help · about · skills · interests · projects · notes · clear · world',
  about:'JW · 개발자\nIdeas into experiences.',
  skills:'관심 분야는 Python, 인공지능, 로봇, 인터랙티브 경험입니다.',
  interests:'Python · 인공지능 · 로봇 · 인터랙티브 경험',
  projects:searchProjects(projects).map(project=>project.title).join(' · '),
  notes:'프로젝트 노트는 준비 중입니다.',
  world:'월드로 돌아갑니다.',
}
export function Computer({close}:{close:()=>void}){
  const [lines,setLines]=useState(['BLOOM 터미널 · help를 입력하면 사용할 수 있는 명령어가 나옵니다.'])
  const [command,setCommand]=useState('')
  return <>
    <nav className="terminal-actions" aria-label="터미널 바로가기">{['about','skills','interests','projects','notes'].map(key=><button type="button" key={key} onClick={()=>setLines(current=>[...current,'> '+key,commands[key]])}>{key}</button>)}</nav>
    <pre className="computer" role="log">{lines.join('\n')}</pre>
    <form onSubmit={event=>{
      event.preventDefault()
      const key=command.trim().toLowerCase()
      if(!key)return
      setCommand('')
      if(key==='world'){close();return}
      if(key==='clear'){setLines([]);return}
      setLines(current=>[...current.slice(-40),'> '+key,commands[key]??'알 수 없는 명령어입니다. help를 입력해 보세요.'])
    }}>
      <input aria-label="명령어" value={command} onChange={event=>setCommand(event.target.value)} autoComplete="off" spellCheck={false}/>
      <button type="submit">실행</button>
    </form>
  </>
}

export function connectProjectArchive(doc:Document){
  doc.dispatchEvent(new CustomEvent('yjw:catalog',{detail:projects}))
}

export function openArchiveProject(doc:Document,project:Project){
  doc.dispatchEvent(new CustomEvent('yjw:open-project',{detail:project.id}))
}

export function ArchiveProjectDetails({project,close}:{project:Project;close:()=>void}){
  const frame=useRef<HTMLIFrameElement>(null)
  useEffect(()=>{
    function onMessage(event:MessageEvent){
      if(event.origin===location.origin && event.source===frame.current?.contentWindow && event.data?.type==='yjw:close-project')close()
    }
    window.addEventListener('message',onMessage)
    return ()=>window.removeEventListener('message',onMessage)
  },[close])
  return <iframe ref={frame} className="archive-frame" src={import.meta.env.BASE_URL+'archive/index.html?detail=1'} title={project.title} onLoad={()=>{
    const doc=frame.current?.contentDocument
    if(doc){connectProjectArchive(doc);openArchiveProject(doc,project)}
  }}/>
}

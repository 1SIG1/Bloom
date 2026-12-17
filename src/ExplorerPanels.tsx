import { projectHref } from './projectSearch'
import { useState } from 'react'
import { projects } from './projects'
import { caseNotes } from './caseNotes'

const fieldNames=['Robotics','Artificial Intelligence','Cyber Security','Mathematics','Game Development']
const nodes=[...new Set([...projects.flatMap(project=>project.techStack),...fieldNames])].sort()
const matches=(project:typeof projects[number],node:string)=>project.techStack.includes(node)||project.categories.some(category=>category===node)

export function Knowledge({projectTarget}:{projectTarget?:'_top'}={}){
  const [selected,select]=useState('')
  const [query,setQuery]=useState('')
  const [field,setField]=useState('')
  const [zoom,setZoom]=useState(1)
  const visible=nodes.filter(node=>node.toLowerCase().includes(query.trim().toLowerCase())&&(!field||projects.some(project=>matches(project,field)&&matches(project,node))))
  const related=projects.filter(project=>matches(project,selected))
  return <section className="discovery-pages">
    <label>기술 검색 <input value={query} onChange={e=>setQuery(e.target.value)}/></label>
    <label>분야 <select value={field} onChange={e=>setField(e.target.value)}><option value="">전체</option>{fieldNames.map(name=><option key={name}>{name}</option>)}</select></label>
    <button onClick={()=>{select('');setQuery('');setField('');setZoom(1)}}>초기화</button>
    <label>지도 배율 <input type="range" min="1" max="2" step=".1" value={zoom} onChange={event=>setZoom(event.target.valueAsNumber)}/></label>
    <div className="knowledge-viewport" tabIndex={0} aria-label="기술 지도 스크롤 영역">
      <div className="knowledge-nodes" style={{width:zoom*100+'%',fontSize:zoom+'em'}}>
        {visible.map(node=><button key={node} aria-pressed={selected===node} data-related={related.some(project=>matches(project,node))} onClick={()=>select(node)}>{node}</button>)}
      </div>
    </div>
    {!visible.length&&<p>일치하는 기술이 없습니다.</p>}
    {selected&&<><h3>{selected}</h3>{related.length?<ul>{related.map(project=><li key={project.id}><a target={projectTarget} href={projectHref(project)}>{project.title}</a></li>)}</ul>:<p>공개 프로젝트 연결 기록이 없습니다.</p>}</>}
  </section>
}

export function DevelopmentArchive({failures}:{failures:boolean}){
  const [spring,setSpring]=useState(false)
  return <section className="discovery-pages">
    {!failures&&<figure>
      <img src={spring?'/bloom/spring-day.webp':'/bloom/autumn-world.webp'} alt={spring?'봄 월드':'가을 월드'} loading="lazy"/>
      <figcaption>{spring?'봄 월드':'가을 월드'} 환경 자료</figcaption>
      <button onClick={()=>setSpring(value=>!value)}>{spring?'가을 자료 보기':'봄 자료 보기'}</button>
    </figure>}
    {[...projects].sort((a,b)=>a.order-b.order).map(project=>{
      const challenges=caseNotes[project.id]?.challenges??[]
      const process=project.process
      if(failures&&!challenges.length&&!process?.challenge)return null
      return <details key={project.id}><summary>{project.title}</summary>
        {!failures&&<><p>{project.description}</p>{process?.steps&&<ol>{process.steps.map(step=><li key={step}>{step}</li>)}</ol>}</>}
        {failures&&challenges.map(entry=><article key={entry.problem}>
          <h4>{entry.problem}</h4>{[entry.investigation,entry.attempt,entry.solution,entry.learning].filter(Boolean).map(line=><p key={line}>{line}</p>)}
        </article>)}
        {failures&&!challenges.length&&[process?.challenge,process?.solution,process?.lessons].filter(Boolean).map(line=><p key={line}>{line}</p>)}
        <a href={projectHref(project)}>프로젝트 상세 보기</a>
      </details>
    })}
  </section>
}

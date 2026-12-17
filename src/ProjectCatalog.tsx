import { useState, type ReactNode } from 'react'
import { categories, developmentStatuses, imageLabels, type Project, type ProjectImage } from './projectTypes'
import { searchProjects, type ProjectQuery, type ProjectSort } from './projectSearch'

const sorts:Record<ProjectSort,string>={catalog:'기존 순서',newest:'최신순',oldest:'오래된순',name:'이름순',featured:'대표 프로젝트 우선'}

export function ProjectFilters({projects,children,searchId}:{projects:readonly Project[];children:(results:Project[])=>ReactNode;searchId?:string}){
  const [query,setQuery]=useState<ProjectQuery>({})
  const results=searchProjects(projects,query)
  return <>
    <div className="project-filters">
      <label>프로젝트 검색 <input id={searchId} type="search" value={query.text??''} onChange={event=>setQuery({...query,text:event.target.value})}/></label>
      <label>카테고리 <select value={query.category??''} onChange={event=>setQuery({...query,category:categories.find(value=>value===event.target.value)})}>
        <option value="">전체</option>{categories.map(category=><option key={category}>{category}</option>)}
      </select></label>
      <label>개발 상태 <select value={query.status??''} onChange={event=>setQuery({...query,status:developmentStatuses.find(value=>value===event.target.value)})}>
        <option value="">전체</option>{developmentStatuses.map(status=><option key={status}>{status}</option>)}
      </select></label>
      <label>정렬 <select value={query.sort??'catalog'} onChange={event=>setQuery({...query,sort:event.target.value as ProjectSort})}>
        {Object.entries(sorts).map(([value,label])=><option key={value} value={value}>{label}</option>)}
      </select></label>
    </div>
    <div className="project-filter-summary">
      <p role="status">{results.length?`프로젝트 ${results.length}개`:'조건에 맞는 프로젝트가 없습니다.'}</p>
      {(query.text||query.category||query.status||(query.sort&&query.sort!=='catalog'))&&<button type="button" onClick={()=>setQuery({})}>필터 초기화</button>}
    </div>
    {children(results)}
  </>
}

export function ProjectPicture({image}:{image?:ProjectImage}){
  const [failedSrc,setFailedSrc]=useState<string>()
  return image&&failedSrc!==image.src
    ? <figure className="project-media"><img className="project-picture" src={image.src} alt={image.alt} width={image.width} height={image.height}
      loading="lazy" decoding="async" onError={()=>setFailedSrc(image.src)}/>{image.kind&&<figcaption>{imageLabels[image.kind]}</figcaption>}</figure>
    : <div className="project-picture project-picture-empty">{image?'이미지를 불러올 수 없습니다.':'등록된 이미지 없음'}</div>
}


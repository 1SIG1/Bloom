import type { Category, DevelopmentStatus, Project } from './projectTypes.ts'

export type ProjectSort = 'catalog' | 'newest' | 'oldest' | 'name' | 'featured'
export type ProjectQuery = {text?:string;category?:Category;status?:DevelopmentStatus;sort?:ProjectSort}
const normalize=(value:string)=>value.normalize('NFKC').toLowerCase()
const collator=new Intl.Collator(['ko','en'],{numeric:true})

export function searchProjects(projects:readonly Project[],query:ProjectQuery={}){
  const terms=normalize(query.text??'').trim().split(/\s+/).filter(Boolean)
  return projects.filter(project=>{
    if(query.category&&!project.categories.includes(query.category))return false
    if(query.status&&project.developmentStatus!==query.status)return false
    const text=normalize([project.title,project.description,project.detail,project.slug,project.exhibitionArea,...project.techStack,...project.categories,...(project.features??[])].join(' '))
    return terms.every(term=>text.includes(term))
  }).sort((a,b)=>{
    if(query.sort==='name')return collator.compare(a.title,b.title)||a.order-b.order
    if(query.sort==='featured')return Number(!!b.featured)-Number(!!a.featured)||(a.featuredPriority??Number.MAX_SAFE_INTEGER)-(b.featuredPriority??Number.MAX_SAFE_INTEGER)||a.order-b.order
    if(query.sort==='oldest'||query.sort==='newest'){
      const first=a.completedAt??a.startedAt, second=b.completedAt??b.startedAt
      if(first&&second&&first!==second)return query.sort==='newest'?second.localeCompare(first):first.localeCompare(second)
      if(!!first!==!!second)return first?-1:1
    }
    return a.order-b.order
  })
}

export const projectHref=(project:Project)=>(import.meta.env?.BASE_URL??'/')+'projects/'+project.slug

export function resolveProjectPath(pathname:string,projects:readonly Project[]){
  const base=import.meta.env?.BASE_URL??'/'
  if(base!=='/'&&pathname.startsWith(base))pathname='/'+pathname.slice(base.length)
  const prefix='/'+'projects/'
  if(pathname!==prefix.slice(0,-1)&&!pathname.startsWith(prefix))return undefined
  const slug=pathname.slice(prefix.length).replace(/\/$/,'')
  return projects.find(project=>project.slug===slug)??null
}

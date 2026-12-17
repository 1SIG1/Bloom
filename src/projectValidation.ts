import { categories, developmentStatuses, type Project } from './projectTypes.ts'
import { courts, exhibitSlots } from './galleryLayout.ts'

const identifier=/^[a-z0-9]+(?:-[a-z0-9]+)*$/
const validDate=(value:string)=>{
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false
  const date=new Date(value+'T00:00:00.000Z')
  return !Number.isNaN(date.getTime())&&date.toISOString().slice(0,10)===value
}
const webUrl=(value:string)=>{
  try{return ['http:','https:'].includes(new URL(value).protocol)}catch{return false}
}

export function validateProjects(projects:readonly Project[],hasAsset?:(path:string)=>boolean){
  const errors:string[]=[]
  const seen=new Map<string,Set<string|number>>()
  const ids=new Set(projects.map(project=>project.id))
  for(const project of projects){
    const fail=(reason:string)=>errors.push(`${project.id}: ${reason}`)
    const unique=(field:string,value:string|number)=>{
      const values=seen.get(field)??new Set()
      if(values.has(value))fail(`duplicate ${field} ${value}`)
      values.add(value)
      seen.set(field,values)
    }
    const asset=(src:string)=>{
      // Public paths keep resource resolution identical in the web and world views.
      if(!/^\/(?!\/)[^?#\\]+$/.test(src)||src.split('/').some(part=>part==='..'||part==='.')||src.includes('%')){
        fail(`invalid public asset path ${src}`)
      }else if(hasAsset&&!hasAsset(src))fail(`missing public asset ${src}`)
    }
    if(!identifier.test(project.id)||!identifier.test(project.slug))fail('invalid ID or slug')
    unique('id',project.id)
    unique('slug',project.slug)
    unique('order',project.order)
    if(!Number.isInteger(project.order)||project.order<1)fail('invalid order')
    if(project.featuredPriority!==undefined&&(!project.featured||!Number.isSafeInteger(project.featuredPriority)||project.featuredPriority<1))fail('invalid featured priority')
    if(!project.title.trim()||!project.description.trim())fail('title and description are required')
    if(!project.categories.length||!project.categories.every(category=>categories.includes(category))||
      new Set(project.categories).size!==project.categories.length)fail('invalid categories')
    if(project.developmentStatus&&!developmentStatuses.includes(project.developmentStatus))fail('invalid development status')
    for(const date of [project.startedAt,project.completedAt])if(date!==undefined&&!validDate(date))fail(`invalid date ${date}`)
    if(project.startedAt&&project.completedAt&&project.startedAt>project.completedAt)fail('completion precedes start')
    if(project.galleryId&&!courts.some(court=>court.id===project.galleryId))fail('unknown gallery')
    if(project.exhibitSlot!==undefined){
      if(!project.galleryId||!Number.isInteger(project.exhibitSlot)||!exhibitSlots[project.exhibitSlot])fail('invalid exhibit slot')
      else unique('exhibit slot',project.galleryId+':'+project.exhibitSlot)
    }
    unique('project discovery key',project.legacy?.discoveryTitle??project.id)
    if(project.legacy?.index!==undefined){
      unique('legacy archive index',project.legacy.index)
      if(!Number.isInteger(project.legacy.index)||project.legacy.index<0)fail('invalid legacy archive index')
    }
    for(const id of project.relatedIds??[])if(id===project.id||!ids.has(id))fail(`invalid related project ${id}`)
    const imagePaths=new Set<string>()
    for(const image of [project.image,...project.additionalImages??[]]){
      if(!image)continue
      if(imagePaths.has(image.src))fail(`duplicate project image ${image.src}`)
      imagePaths.add(image.src)
      asset(image.src)
      if(!image.alt.trim())fail(`missing image alt text ${image.src}`)
      if(image.width!==undefined||image.height!==undefined){
        if(![image.width,image.height].every(value=>value!==undefined&&Number.isInteger(value)&&value>0))fail(`invalid image size ${image.src}`)
      }
    }
    if(project.video){
      asset(project.video.src)
      if(project.video.captions)asset(project.video.captions)
      if(!project.video.title.trim())fail('missing video title')
    }
    for(const link of project.links)if(!link.label.trim()||!webUrl(link.href))fail(`invalid project link ${link.href}`)
    if(project.github&&!webUrl(project.github))fail('invalid GitHub URL')
  }
  return errors
}

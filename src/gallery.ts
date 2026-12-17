import { projects } from './projects.ts'
import { searchProjects } from './projectSearch.ts'
import type { Project } from './projectTypes.ts'
import { courts, exhibitSlots } from './galleryLayout.ts'

export const buildGalleryCourts=(catalog:readonly Project[])=>courts.map(court=>({
  ...court,
  entries:searchProjects(catalog).filter(project=>project.galleryId===court.id).map(project=>{
    const slot=project.exhibitSlot===undefined?undefined:exhibitSlots[project.exhibitSlot]
    return {project,exhibit:slot?{x:court.x+slot.x,z:court.z+slot.z}:undefined,
      approach:slot?{x:court.x+slot.x,z:court.z+2.25}:undefined}
  }),
}))

export const galleryCourts = buildGalleryCourts(projects)
export const galleryEntries = [
  ...galleryCourts.flatMap(court=>court.entries),
  ...projects.filter(project=>!project.galleryId).map(project=>({project,exhibit:undefined,approach:undefined})),
]

// Only authored exhibit slots can produce a destination. Consumers can guide
// the player to its clear approach without changing spawn or story progress.
export const projectPortal=(id:string)=>galleryEntries.find(entry=>entry.project.id===id)?.approach

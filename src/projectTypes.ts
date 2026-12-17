export const categories = [
  'Software Development','Web Development','Artificial Intelligence','Cyber Security',
  'Robotics','Game Development','Mathematics','Research','Experiments','Control Engineering',
  'Education','Mechanical Design','Interactive Art','Interactive Experience','3D Graphics',
] as const
export const developmentStatuses = ['Completed','In Development','Prototype','Concept','Archived'] as const

export type Category = typeof categories[number]
export type DevelopmentStatus = typeof developmentStatuses[number]
export type GalleryId = 'learning' | 'tools' | 'games-data'
export const imageLabels = {
  screenshot:'실행 화면', photograph:'실물 사진', diagram:'설계 도식',
  concept:'콘셉트 아트', process:'제작 과정',
} as const
export type ProjectImage = {src:string;alt:string;width?:number;height?:number;kind?:keyof typeof imageLabels;caption?:string}
export type CaseNotes = {
  audience?:string
  technology?:readonly {name:string;role:string}[]
  architecture?:readonly {title:string;description:string}[]
  journey?:readonly {title:string;description:string}[]
  challenges?:readonly {problem:string;investigation?:string;attempt?:string;solution?:string;learning?:string}[]
  result?:string
  next?:string
}
export type ExhibitionArea = 'Cyber Security Center' | 'Robotics Laboratory' | 'AI Research Center' |
  'Game Development Studio' | 'Creative Web Gallery'

export type Project = {
  id: string
  slug: string
  order: number
  title: string
  description: string
  detail?: string
  motivation?: string
  features?: readonly string[]
  categories: readonly Category[]
  category?: string
  developmentStatus?: DevelopmentStatus
  startedAt?: string
  completedAt?: string
  techStack: readonly string[]
  image?: ProjectImage
  additionalImages?: readonly ProjectImage[]
  video?: {src:string;title:string;captions?:string}
  github?: string
  links: readonly {label:string;href:string;kind?:'demo'}[]
  process?: {features?:string;steps?:readonly string[];challenge?:string;solution?:string;lessons?:string}
  contribution?: {planning?:string;design?:string;implementation?:string;aiAssistance?:string}
  relatedIds?: readonly string[]
  featured?: boolean
  featuredPriority?: number
  spotlight?: string
  galleryId?: GalleryId
  exhibitionArea?: ExhibitionArea
  exhibitSlot?: number
  color: string
  legacy?: {index?:number;discoveryTitle:string}
}

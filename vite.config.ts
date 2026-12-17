import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type ResolvedConfig } from 'vite'
import { projects } from './src/projects.ts'
import { validateProjects } from './src/projectValidation.ts'

const defaultSiteUrl = 'https://bloom-jw.pages.dev/'
const escapeMarkup = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

export default defineConfig(()=>{
  const siteOrigin = new URL(process.env.BLOOM_SITE_URL || defaultSiteUrl)
  if (siteOrigin.protocol !== 'https:' || siteOrigin.pathname !== '/' ||
      siteOrigin.search || siteOrigin.hash || siteOrigin.username || siteOrigin.password) {
    throw new Error('BLOOM_SITE_URL must be an HTTPS site origin')
  }
  const siteUrl = siteOrigin.origin + '/'
  let config:ResolvedConfig
  return {base:'/',plugins:[{
    name:'yjw-project-catalog',
    configResolved(resolved){config=resolved},
    transformIndexHtml(html){return html.replaceAll(defaultSiteUrl,siteUrl)},
    buildStart(){
      const errors=validateProjects(projects,path=>{
        const asset=resolve(config.publicDir,'.'+path)
        return existsSync(asset)&&statSync(asset).isFile()
      })
      for(const project of projects){
        if(existsSync(resolve(config.publicDir,'projects',project.slug,'index.html')))errors.push(`${project.id}: project route conflicts with a public page`)
      }
      if(errors.length)this.error(errors.join('\n'))
    },
    writeBundle(){
      const output=resolve(config.root,config.build.outDir)
      const html=readFileSync(resolve(output,'index.html'),'utf8')
      const urls = [siteUrl]
      for(const project of projects){
        const folder=resolve(output,'projects',project.slug)
        const url=new URL('projects/'+project.slug+'/',siteUrl).href
        const title=escapeMarkup(project.title+' | BLOOM')
        const description=escapeMarkup(project.description)
        const projectHtml=html
          .replace(/<meta name="google-site-verification"[^>]*>/g, '')
          .replace(/<script type="application\/ld\+json" id="bloom-website">[\s\S]*?<\/script>/, '')
          .replace(/<title>[^<]*<\/title>/, () => '<title>'+title+'</title>')
          .replace(/(<link rel="canonical" href=")[^"]*/, (_, prefix) => prefix+url)
          .replace(/(<meta property="og:url" content=")[^"]*/, (_, prefix) => prefix+url)
          .replace(/(<meta property="og:title" content=")[^"]*/, (_, prefix) => prefix+title)
          .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, (_, prefix) => prefix+description)
        mkdirSync(folder,{recursive:true})
        writeFileSync(resolve(folder,'index.html'),projectHtml)
        urls.push(url)
      }
      writeFileSync(resolve(output,'robots.txt'),
        'User-agent: *\nAllow: /\nSitemap: '+new URL('sitemap.xml',siteUrl).href+'\n')
      const entries=urls.map(url=>'  <url><loc>'+escapeMarkup(url)+'</loc></url>').join('\n')
      writeFileSync(resolve(output,'sitemap.xml'),
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+entries+'\n</urlset>\n')
    },
  }]}
})

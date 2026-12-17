import { useEffect,useState } from 'react'

type Photo={id:number;blob:Blob;place:string;night:boolean}
function transaction<T>(mode:IDBTransactionMode,operation:(store:IDBObjectStore)=>IDBRequest<T>){
  return new Promise<T>((resolve,reject)=>{
    const open=indexedDB.open('bloom-photos',1)
    open.onupgradeneeded=()=>open.result.createObjectStore('photos',{keyPath:'id'})
    open.onerror=()=>reject(open.error)
    open.onsuccess=()=>{
      const db=open.result
      const tx=db.transaction('photos',mode)
      tx.onabort=()=>{db.close();reject(tx.error)}
      const request=operation(tx.objectStore('photos'))
      tx.oncomplete=()=>{db.close();resolve(request.result)}
    }
  })
}
export function savePhoto(blob:Blob,place:string,night:boolean){
  return transaction('readwrite',store=>store.put({blob,place,night,id:Date.now()} satisfies Photo))
}
function PhotoPreview({photo}:{photo:Photo}){
  const [url,setUrl]=useState('')
  useEffect(()=>{
    const next=URL.createObjectURL(photo.blob)
    setUrl(next)
    return ()=>URL.revokeObjectURL(next)
  },[photo.blob])
  return <figure>{url&&<img src={url} alt={photo.place+' 월드 사진'} loading="lazy"/>}
    <figcaption>{photo.place} · {photo.night?'밤':'낮'} · {new Date(photo.id).toLocaleString('ko-KR')}</figcaption>
  </figure>
}
export function PhotoGallery(){
  const [photos,setPhotos]=useState<Photo[]>([])
  const [message,setMessage]=useState('사진을 불러오는 중입니다.')
  useEffect(()=>{
    let active=true
    void transaction<Photo[]>('readonly',store=>store.getAll()).then(items=>{
      if(active){setPhotos(items.reverse());setMessage('')}
    },()=>{if(active)setMessage('사진 저장소를 열 수 없습니다.')})
    return ()=>{active=false}
  },[])
  return <section className="discovery-pages">
    {message&&<p role="status">{message}</p>}
    {!message&&!photos.length&&<p>이 기기에 저장한 사진이 없습니다.</p>}
    {photos.map(photo=><article key={photo.id}>
      <PhotoPreview photo={photo}/>
      <button onClick={()=>void transaction('readwrite',store=>store.delete(photo.id)).then(()=>{
        setPhotos(current=>current.filter(item=>item.id!==photo.id))
        setMessage('')
      },()=>setMessage('사진을 삭제할 수 없습니다.'))}>사진 삭제</button>
    </article>)}
  </section>
}

import { day, pictures, sections, type Archive, type Entry } from './family'

function validEntry(v:unknown):v is Entry {
  if(!v || typeof v!=='object') return false
  const fields=new Map<string,unknown>(Object.entries(v))
  const text=(name:string,limit:number,required=false)=>{
    const s=fields.get(name)
    return typeof s==='string' && s.length<=limit && (!required || !!s.trim())
  }
  const kind=fields.get('kind'),date=fields.get('date'),photo=fields.get('photo')
  const serves=fields.get('serves')
  const id=fields.get('id')
  return typeof id==='string' && /^[a-z0-9-]{1,64}$/.test(id) &&
    sections.some(s=>s===kind) && text('title',100,true) && text('text',12000,kind!=='Album') &&
    typeof serves==='number' && Number.isInteger(serves) && serves>=1 && serves<=100 &&
    text('ingredients',2400,kind==='Kitchen') &&
    typeof date==='string' && /^\d{4}-\d\d-\d\d$/.test(date) && day(new Date(date+'T12:00:00'))===date &&
    typeof photo==='string' && ((!photo && kind!=='Album') || pictures.includes(photo) ||
    (photo.length<6000000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(photo)))
}
export function valid(v:unknown):v is Archive {
  return !!v && typeof v==='object' && 'name' in v && typeof v.name==='string' && !!v.name.trim() &&
    v.name.length<=32 && 'entries' in v && Array.isArray(v.entries) && v.entries.every(validEntry) &&
    new Set(v.entries.map(item=>item.id)).size===v.entries.length
}
function db(){
  return new Promise<IDBDatabase>((resolve,reject)=>{
    const req=indexedDB.open('hearth-almanac',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('books')
    req.onsuccess=()=>resolve(req.result)
    req.onerror=()=>reject(req.error)
  })
}
export async function readBook(){
  const store=await db()
  return new Promise<Archive|undefined>((resolve,reject)=>{
    const req=store.transaction('books').objectStore('books').get('current')
    req.onsuccess=()=>{
      store.close()
      if(req.result===undefined || valid(req.result)) resolve(req.result)
      else reject(new Error('Unreadable archive'))
    }
    req.onerror=()=>{store.close();reject(req.error)}
  })
}
export async function saveBook(book:Archive){
  if(!valid(book)) throw Error('Check the date, required fields and photo size.')
  const store=await db()
  await new Promise<void>((resolve,reject)=>{
    const tx=store.transaction('books','readwrite')
    tx.oncomplete=()=>{store.close();resolve()}
    tx.onabort=()=>{store.close();reject(tx.error)}
    tx.objectStore('books').put(book,'current')
  })
}
export function download(data:string,name:string,type:string){
  const url=URL.createObjectURL(new Blob([data],{type}))
  const anchor=document.createElement('a')
  anchor.href=url
  anchor.download=name
  anchor.click()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
export function calendarFile(event:Entry){
  const compact=(v:string)=>v.replaceAll('-','')
  const escape=(s:string)=>s.replaceAll('\\','\\\\').replaceAll(';','\\;').replaceAll(',','\\,').replace(/\r\n?|\n/g,'\\n')
  const end=new Date(event.date+'T12:00:00')
  end.setDate(end.getDate()+1)
  const encoder=new TextEncoder()
  const fold=(s:string)=>{
    let row='',result=''
    for(const char of s){
      if(encoder.encode(row+char).length>75){result+=row+'\r\n';row=' '}
      row+=char
    }
    return result+row
  }
  const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Allen Code Co//Hearth//EN','BEGIN:VEVENT',
    'UID:'+event.id+'@hearth.allencodeco.com','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z',
    'DTSTART;VALUE=DATE:'+compact(event.date),'DTEND;VALUE=DATE:'+compact(day(end)),
    'SUMMARY:'+escape(event.title),'DESCRIPTION:'+escape(event.text),'END:VEVENT','END:VCALENDAR','']
  download(data.map(fold).join('\r\n'),'hearth-'+event.date+'.ics','text/calendar;charset=utf-8')
}
export async function photograph(file:File){
  const header=new Uint8Array(await file.slice(0,12).arrayBuffer())
  const starts=(bytes:number[],offset=0)=>bytes.every((byte,i)=>header[offset+i]===byte)
  const type=starts([255,216,255])?'image/jpeg':
    starts([137,80,78,71,13,10,26,10])?'image/png':
    starts([82,73,70,70])&&starts([87,69,66,80],8)?'image/webp':''
  if(file.size>24000000 || !type) throw Error('Choose a JPEG, PNG or WebP under 24 MB.')
  const img=new Image()
  img.src=URL.createObjectURL(file.slice(0,file.size,type))
  try{
    await img.decode()
    const scale=Math.min(1,1800/Math.max(img.width,img.height))
    const canvas=document.createElement('canvas')
    canvas.width=Math.max(1,Math.round(img.width*scale))
    canvas.height=Math.max(1,Math.round(img.height*scale))
    const ctx=canvas.getContext('2d')
    if(!ctx) throw Error('Image conversion unavailable.')
    ctx.drawImage(img,0,0,canvas.width,canvas.height)
    return canvas.toDataURL('image/jpeg',.86)
  }finally{URL.revokeObjectURL(img.src)}
}

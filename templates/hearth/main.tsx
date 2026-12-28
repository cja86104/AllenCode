import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { opening, sections, type Archive, type Entry, type Section } from './family'
import { readBook, saveBook } from './archive'
import { Chapter, Reader } from './Chapters'
import { Editor, Library } from './Editor'
import house from './house.webp'
import './hearth.css'

type Panel={view:'library'}|{view:'edit'|'read';item:Entry}
const rooms:Record<Section,[number,number,string]>={
  Journal:[68.4,39.3,'Upstairs desk'],
  Album:[73.5,25.6,'Attic'],
  Kitchen:[77.5,56.6,'Kitchen'],
  Calendar:[67.3,61,'Porch']
}
function Mark(){
  return <svg width="38" height="43" viewBox="0 0 40 44" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M3 24 20 7l17 17M8 19v20h24V19M27 14V8h4v10M14 38V27q6-9 12 0v11M20 25v13M14 31h12"/>
    <path d="M6 12 2 9m11-2-2-5m9 2V0m15 14 4-4"/>
  </svg>
}
function Home({name,library}:{name:string;library:()=>void}){
  const [room,point]=useState<Section|null>(null)
  return <>
    <header><a className="brand" href="#home"><Mark/>Hearth</a>
      <nav>{sections.map(kind=><a href={'#'+kind} key={kind} onMouseEnter={()=>point(kind)} onMouseLeave={()=>point(null)}>{kind}</a>)}</nav>
      <button onClick={library}>Family book ↗</button>
    </header>
    <section className="hero" id="home">
      <div className="scene">
        <img src={house} alt="A lakeside house with glowing windows at dusk"/>
        {sections.map(kind=>{
          const [left,top,label]=rooms[kind]
          return <a href={'#'+kind} key={kind} className={'window '+(room===kind?'lit':'')} style={{left:left+'%',top:top+'%'}}
            aria-label={label+' · '+kind} onMouseEnter={()=>point(kind)} onMouseLeave={()=>point(null)}>
            <span>{label} · {kind}</span></a>
        })}
      </div>
      <div className="cover">
        <small><i/> A family almanac</small>
        <h1 style={{fontSize:'min('+Math.min(9.4,61/(name.length+2))+'vw, 16svh)'}}>The {name}<br/><em>Family</em></h1>
        <p>Little things we want to remember.<br/>Big days we want to share.</p>
        <a className="gold" href="#Journal">Open the journal <span>↓</span></a>
      </div>
      <div className="hint">Choose a lit window to explore</div>
    </section>
    <nav className="mobile">{sections.map(kind=><a key={kind} href={'#'+kind}>{kind}</a>)}</nav>
  </>
}
function PanelShell({children,close,label}:{children:ReactNode;close:()=>void;label:string}){
  const dialog=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const el=dialog.current
    el?.showModal()
    return ()=>el?.close()
  },[])
  useEffect(()=>{dialog.current?.scrollTo(0,0)},[label])
  return <dialog aria-label={label} ref={dialog} onCancel={close}>
    <div className="modalTop"><span>Hearth</span><button onClick={close}>Close ×</button></div>
    {children}
  </dialog>
}
function App(){
  const [book,setBook]=useState(opening)
  const [panel,display]=useState<Panel|null>(null)
  const [state,status]=useState<'loading'|'ready'|'error'>('loading')
  const [message,notice]=useState('')
  useEffect(()=>{
    readBook().then(saved=>{if(saved)setBook(saved);status('ready')}).catch(()=>status('error'))
  },[])
  useEffect(()=>{
    if(!message)return
    const timeout=setTimeout(()=>notice(''),3500)
    return ()=>clearTimeout(timeout)
  },[message])
  function entries(kind:Section){
    return book.entries.filter(e=>e.kind===kind).sort((a,b)=>kind==='Calendar'?a.date.localeCompare(b.date):b.date.localeCompare(a.date))
  }
  function edit(item:Entry){display({view:'edit',item})}
  function show(item:Entry){display({view:'read',item})}
  async function save(next:Archive){
    if(state!=='ready')throw Error('Storage unavailable')
    await saveBook(next)
    setBook(next)
    display(null)
    notice('Saved in this browser')
  }
  const label=panel?.view==='library'?'Family book':panel?panel.view+' '+panel.item.title:''
  return <>
    <Home name={book.name} library={()=>display({view:'library'})}/>
    {state==='error'&&<p role="alert">Storage unavailable. Showing the Harper edition in read-only mode.</p>}
    <main>{sections.map(kind=><Chapter key={kind} kind={kind} items={entries(kind)} show={show} edit={edit}/>)}</main>
    <footer><a className="brand" href="#home"><Mark/>Hearth</a><button onClick={()=>display({view:'library'})}>Manage family book</button><a href="#home">Back home ↑</a></footer>
    {message&&<div role="status">{message}</div>}
    {panel&&<PanelShell close={()=>display(null)} label={label}>
      {panel.view==='library'?<Library book={book} save={save}/>:panel.view==='edit'?
        <Editor initial={panel.item} book={book} save={save}/>:
        <Reader item={panel.item} items={entries(panel.item.kind)} show={show} edit={edit}/>}
    </PanelShell>}
  </>
}
const root=document.getElementById('root')
if(root)createRoot(root).render(<App/>)

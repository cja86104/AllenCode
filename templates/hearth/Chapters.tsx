import { useEffect, useRef, useState } from 'react'
import { blank, day, photoUrl, stamp, type Entry, type Section } from './family'
import { Postcard } from './Postcard'
import { calendarFile } from './archive'

type ChapterProps={items:Entry[];show:(entry:Entry)=>void}
export function Journal({items,show}:ChapterProps){
  const [query,search]=useState('')
  const matches=items.filter(item=>(item.title+' '+item.text+' '+stamp(item.date)).toLowerCase().includes(query.trim().toLowerCase()))
  const [lead,...rest]=matches
  return <>
    <label className="search">Find a story <input type="search" value={query} onChange={e=>search(e.target.value)}/></label>
    {lead?<div className="journal">
      <button className="lead" onClick={()=>show(lead)}>
        {lead.photo && <img src={photoUrl(lead.photo)} alt=""/>}
        <span><small>{stamp(lead.date)}</small><strong>{lead.title}</strong>
        <span className="extract">{lead.text}</span><u>Read this story ↗</u></span>
      </button>
      <div className="index">{rest.map(item=><button key={item.id} onClick={()=>show(item)}>
        <small>{stamp(item.date)}</small><strong>{item.title}</strong><span>↗</span>
      </button>)}</div>
    </div>:<p>No stories match this search.</p>}
  </>
}
export function Album({items,show}:ChapterProps){
  const [year,choose]=useState('All years')
  const years=['All years',...new Set(items.map(item=>item.date.slice(0,4)))]
  const selected=years.includes(year)?year:years[0]
  return <>
    <div className="filters">{years.map(y=><button key={y} aria-pressed={selected===y} onClick={()=>choose(y)}>{y}</button>)}</div>
    <div className="prints">{items.filter(item=>selected===years[0]||item.date.startsWith(selected)).map(item=>
      <button key={item.id} onClick={()=>show(item)}><img loading="lazy" src={photoUrl(item.photo)} alt=""/>
      <span>{item.title}</span><small>{stamp(item.date)}</small></button>)}</div>
  </>
}
function scale(line:string,ratio:number){
  return line.replace(/^([0-9]+(?:\.[0-9]+)?)(?=\s)/,value=>{
    const amount=Number(value)*ratio
    return Number.isFinite(amount)?String(Number(amount.toFixed(3))):value
  })
}
export function Recipe({item}:{item:Entry}){
  const [count,change]=useState(item.serves)
  return <div className="recipe">
    <div>{item.photo && <img src={photoUrl(item.photo)} alt=""/>}
      <div className="row"><button aria-label="Fewer servings" disabled={count<=1} onClick={()=>change(count-1)}>−</button>
      <output>{count} {count===1?'serving':'servings'}</output>
      <button aria-label="More servings" disabled={count>=100} onClick={()=>change(count+1)}>+</button></div>
      {item.ingredients.split('\n').filter(Boolean).map((line,i)=>
        <label className="ingredient" key={i}><input type="checkbox"/><span>{scale(line,count/item.serves)}</span></label>)}
    </div>
    <div><small>In the kitchen</small><ol>{item.text.split('\n').filter(Boolean).map((line,i)=><li key={i}>{line}</li>)}</ol>
    <button className="outline" onClick={()=>window.print()}>Print recipe</button></div>
  </div>
}
export function Kitchen({items,show}:ChapterProps){
  const [id,pick]=useState('')
  const item=items.find(i=>i.id===id)??items[0]
  return <>
    <div className="filters">{items.map(i=><button key={i.id} aria-pressed={item.id===i.id} onClick={()=>pick(i.id)}>{i.title}</button>)}</div>
    <div className="card"><button className="openCard" onClick={()=>show(item)}>{item.title} ↗</button>
      <Recipe key={item.id} item={item}/></div>
  </>
}
export function Calendar({items,show}:ChapterProps){
  const today=day()
  const next=items.find(i=>i.date>=today)
  const [month,setMonth]=useState((next?.date??today).slice(0,7))
  const date=new Date(month+'-01T12:00:00')
  const end=new Date(date)
  end.setMonth(end.getMonth()+1,0)
  function move(amount:number){
    const target=new Date(date)
    target.setMonth(target.getMonth()+amount)
    if(target.getFullYear()>0 && target.getFullYear()<=9999)setMonth(day(target).slice(0,7))
  }
  const [all,toggle]=useState(false)
  const list=all?items:items.filter(item=>item.date>=today)
  return <div className="calendar">
    <div>
      <div className="row"><button aria-label="Previous month" onClick={()=>move(-1)}>←</button>
        <strong>{date.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</strong>
        <button aria-label="Next month" onClick={()=>move(1)}>→</button></div>
      <div className="month">
        {['Su','Mo','Tu','We','Th','Fr','Sa'].map(d=><small key={d}>{d}</small>)}
        {Array.from({length:end.getDate()},(_,i)=>{
          const value=month+'-'+String(i+1).padStart(2,'0')
          const events=items.filter(item=>item.date===value)
          return <div key={value} style={{gridColumnStart:i===0?date.getDay()+1:undefined}} aria-current={value===today?'date':undefined}>
            {events.length?<button aria-label={events.map(i=>i.title).join(', ')} onClick={()=>show(events[0])}>{i+1}</button>:i+1}
          </div>
        })}
      </div>
      <button onClick={()=>setMonth(today.slice(0,7))}>Jump to today</button>
    </div>
    <div>
      <div className="filters"><button aria-pressed={!all} onClick={()=>toggle(false)}>Coming up</button><button aria-pressed={all} onClick={()=>toggle(true)}>All dates</button></div>
      <div className="index">{list.map(item=><button key={item.id} onClick={()=>{setMonth(item.date.slice(0,7));show(item)}}>
        <small>{stamp(item.date)}</small><strong>{item.title}</strong><span>↗</span></button>)}</div>
      {!list.length&&<p>No upcoming dates yet.</p>}
    </div>
  </div>
}
const chapters={Journal,Album,Kitchen,Calendar}
const labels={Journal:'story',Album:'photo',Kitchen:'recipe',Calendar:'date'}
export function Chapter({kind,items,show,edit}:{kind:Section;edit:(entry:Entry)=>void}&ChapterProps){
  const Contents=chapters[kind]
  const heads={Journal:<>The family <em>journal</em></>,Album:<>The photo <em>box</em></>,Kitchen:<>From our <em>kitchen</em></>,Calendar:<>Save the <em>date</em></>}
  return <section id={kind} className={kind}>
    <div className="chapterHead"><h2>{heads[kind]}</h2>
    <button className="outline" onClick={()=>edit(blank(kind))}>+ Add {labels[kind]}</button></div>
    {items.length?<Contents items={items} show={show}/>:<p>Use “Add {labels[kind]}” to make the first entry in this chapter.</p>}
  </section>
}
export function Reader({item,items,show,edit}:ChapterProps&{item:Entry;edit:(entry:Entry)=>void}){
  const i=items.indexOf(item)
  const origin=useRef<number|null>(null)
  const previous=items[(i+items.length-1)%items.length],next=items[(i+1)%items.length]
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)return
      if(e.key==='ArrowLeft')show(previous)
      if(e.key==='ArrowRight')show(next)
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  },[previous,next,show])
  return <article key={item.id} className={'read'+item.kind} onTouchStart={e=>{origin.current=e.target instanceof HTMLImageElement?e.touches[0].clientX:null}}
    onTouchEnd={e=>{
      if(origin.current===null||item.kind!=='Album')return
      const delta=e.changedTouches[0].clientX-origin.current
      if(Math.abs(delta)>65)show(delta>0?previous:next)
      origin.current=null
    }}>
    <small>{stamp(item.date)}</small><h2>{item.title}</h2>
    {item.kind==='Kitchen'?<Recipe item={item}/>:<>
      {item.photo&&<img src={photoUrl(item.photo)} alt={item.title}/>}<p>{item.text}</p>
      {item.kind==='Calendar'&&<button className="solid" onClick={()=>calendarFile(item)}>Save to calendar ↓</button>}
    </>}
    {item.kind==='Album'&&<details><summary>Make a postcard ✉</summary><Postcard item={item}/></details>}
    <div className="row controls">
      <button disabled={items.length<2} onClick={()=>show(previous)}>← Prev</button>
      <button onClick={()=>edit(item)}>Edit entry</button>
      <button disabled={items.length<2} onClick={()=>show(next)}>Next →</button>
    </div>
  </article>
}

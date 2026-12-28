import { useState } from 'react'
import { type Archive, type Entry, photoUrl } from './family'
import { download, photograph, valid } from './archive'

type Save=(value:Archive)=>Promise<void>
export function Editor({book,initial,save}:{book:Archive;initial:Entry;save:Save}){
  const [entry,set]=useState(initial)
  const [error,fail]=useState('')
  const [busy,wait]=useState(false)
  const [removing,remove]=useState(false)
  const recipe=entry.kind==='Kitchen'
  async function commit(deleting=false){
    wait(true)
    const entries=book.entries.filter(item=>item.id!==entry.id)
    if(!deleting) entries.unshift({...entry,title:entry.title.trim(),id:entry.id||crypto.randomUUID()})
    try{await save({...book,entries})}
    catch{fail('Could not save. Check required fields, storage space and browser permissions.');wait(false)}
  }
  return <form onSubmit={e=>{e.preventDefault();void commit()}}>
    <small>{entry.kind}</small>
    <h2>{initial.id?'Edit':'Add'} {entry.kind==='Journal'?'a story':entry.kind==='Kitchen'?'a recipe':entry.kind==='Album'?'a photo':'a gathering'}</h2>
    <p>Saved to this browser only. Export a copy from Family book to keep or share it.</p>
    <fieldset disabled={busy}>
      <label>Title<input required maxLength={100} value={entry.title} onChange={e=>set({...entry,title:e.target.value})}/></label>
      <label>Date<input required type="date" min="0001-01-01" max="9999-12-31" value={entry.date} onChange={e=>set({...entry,date:e.target.value})}/></label>
      {recipe && <>
        <label>Servings<input required type="number" min="1" max="100" value={entry.serves||''} onChange={e=>set({...entry,serves:Number(e.target.value)})}/></label>
        <label>Ingredients · one per line, start with a decimal quantity to scale
          <textarea required maxLength={2400} rows={5} value={entry.ingredients} onChange={e=>set({...entry,ingredients:e.target.value})}/></label>
      </>}
      <label>{recipe?'Method · one step per line':entry.kind==='Album'?'Caption (optional)':entry.kind==='Calendar'?'Gathering details':'Story'}
        <textarea required={entry.kind!=='Album'} maxLength={12000} rows={5} value={entry.text} onChange={e=>set({...entry,text:e.target.value})}/></label>
      {entry.kind!=='Calendar' && <><label>Photograph {entry.kind==='Album'?'(required)':'(optional)'}
        <input type="file" accept="image/jpeg,image/webp,image/png,.webp,.jpg,.jpeg,.png" required={entry.kind==='Album'&&!entry.photo} onChange={async e=>{
          const input=e.currentTarget,file=input.files?.[0]
          if(!file)return
          wait(true);fail('')
          try{const photo=await photograph(file);set(old=>({...old,photo}))}
          catch{fail('Choose a readable JPEG, PNG or WebP under 24 MB.');input.value=''}
          finally{wait(false)}
        }}/></label>
        {entry.photo && <div className="row"><img width="90" src={photoUrl(entry.photo)} alt="Selected"/><button type="button" onClick={()=>set({...entry,photo:''})}>Remove photo</button></div>}</>}
      <div className="row">
        <button className="solid" disabled={removing}>Save entry</button>
        {initial.id && <button type="button" onClick={()=>remove(!removing)}>{removing?'Cancel':'Delete entry'}</button>}
        {removing && <button type="button" onClick={()=>void commit(true)}>Confirm deletion</button>}
      </div>
    </fieldset>
    {error && <p role="alert">{error}</p>}
  </form>
}

export function Library({book,save}:{book:Archive;save:Save}){
  const [name,rename]=useState(book.name)
  const [pending,replace]=useState<Archive>()
  const [error,fail]=useState('')
  const [busy,wait]=useState(false)
  async function commit(next:Archive){
    wait(true)
    try{await save(next)}catch{fail('Could not save this book. Check available storage.');wait(false)}
  }
  return <div className="library">
    <small>Hearth / Family book</small><h2>Your collection</h2>
    <p>This book lives in this browser on this device. Anyone using this browser profile can open it. Clearing site data removes your changes. No account or automatic sync.</p>
    <fieldset disabled={busy}>
      <button className="solid" onClick={()=>download(JSON.stringify(book),'hearth.json','application/json')}>Export book · {book.entries.length} entries ↓</button>
      <p>The file includes added photos and notes. Share it only with people you trust. Open it in Hearth using the import field below.</p>
      <label>Family name<input maxLength={32} value={name} onChange={e=>rename(e.target.value)}/></label>
      <div className="row"><button disabled={!name.trim()} onClick={()=>void commit({...book,name:name.trim()})}>Rename this book</button>
      <button disabled={!name.trim()} onClick={()=>replace({name:name.trim(),entries:[]})}>Start a blank book</button></div>
      <label>Import a Hearth book<input type="file" accept=".json" onChange={async e=>{
        const file=e.target.files?.[0]
        if(!file)return
        wait(true);fail('');replace(undefined)
        try{
          const value:unknown=JSON.parse(await file.text())
          if(!valid(value))throw Error('Invalid book')
          replace(value)
        }catch{fail('This file could not be opened as a Hearth book. Your book is unchanged.')}
        finally{wait(false)}
      }}/></label>
      {pending && <div role="alert"><p>Replace this entire book with the {pending.name} collection ({pending.entries.length} entries)? Export first to keep the current version.</p>
        <div className="row"><button className="solid" onClick={()=>void commit(pending)}>Replace book</button><button onClick={()=>replace(undefined)}>Cancel</button></div></div>}
    </fieldset>
    {error && <p role="alert">{error}</p>}
  </div>
}

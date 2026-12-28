export const sections = ['Journal','Album','Kitchen','Calendar'] as const
export type Section = typeof sections[number]
export type Entry = {
  id:string
  kind:Section
  title:string
  date:string
  text:string
  photo:string
  ingredients:string
  serves:number
}
export type Archive = {name:string; entries:Entry[]}

export function day(date=new Date()){
  return [date.getFullYear().toString().padStart(4,'0'),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
}
export const stamp=(date:string)=>new Date(date+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})
export const blank=(kind:Section):Entry=>({id:'',kind,title:'',date:day(),text:'',photo:'',ingredients:'',serves:4})
function entry(kind:Section,id:string,title:string,date:string,text:string,photo='',ingredients='',serves=4):Entry{
  return {kind,id,title,date,text,photo,ingredients,serves}
}

// The Harper edition is the template's illustrated opening collection.
export const opening:Archive={name:'Harper',entries:[
  entry('Journal','lake','A week at the lake','2026-07-05',
    'On the first morning we got up before the birds. The dock was cold enough to make us walk on the sides of our feet. Lily insisted on bringing a mug of cocoa in the canoe.\n\nWe made it about twenty yards before she put her paddle down. “Can we just sit here?” So we did. The water went flat again and the whole mountain came back.\n\nWe had a list of things to do that week. I think we crossed off two.','lake'),
  entry('Journal','garden','The garden is in','2026-04-18',
    'Grandma brought the seeds in an envelope marked BILLS. She drew a map on the back and put Lily in charge of the sunflowers.\n\nThere are now two rows of tomatoes, one crooked line of beans and a pumpkin with considerably more real estate than the rest of us. We kept the map.','flowers'),
  entry('Journal','recital','Lily’s first recital','2026-03-02',
    'Two songs, one bow and a whole row of grandparents holding their breath. Halfway through the second song Lily looked up and found us.\n\nOn the ride home we asked which part she liked best. “When I could see you.”','piano'),
  entry('Album','keys','Recital night','2026-03-02','Just before the first note.','piano'),
  entry('Album','tomatoes','First tomatoes','2026-06-29','One went into the basket. The rest never made it past the gate.','tomatoes'),
  entry('Album','canoe','Lake morning','2026-07-05','Our red canoe at the end of the dock.','lake'),
  entry('Album','camp','Camp kitchen','2026-07-06','Breakfast for four, one skillet.','camp'),
  entry('Album','sun','Sunflower wall','2026-07-23','Lily planted these in April.','flowers'),
  entry('Album','sunset','Last sunset','2026-07-11','The last evening before we packed up.','sunset'),
  entry('Kitchen','pancakes','Dockside pancakes','2026-07-06',
    'Mix the dry ingredients in a bowl. Whisk the milk, egg and melted butter separately.\nFold together until the last dry streak disappears. Leave the little lumps.\nSpoon small rounds into a buttered skillet over medium heat. Flip when the edges set and cook through until golden on both sides.','camp',
    '1 cup flour\n2 tsp baking powder\n1 tbsp sugar\n0.25 tsp salt\n1 cup milk\n1 egg\n2 tbsp melted butter'),
  entry('Kitchen','toast','Garden tomato toast','2026-06-29',
    'Toast the bread until crisp. Rub each slice with the cut side of a garlic clove.\nSlice the tomatoes thickly and layer over the toast. Drizzle with oil, add salt and tear the basil over the top.','tomatoes',
    '2 slices of sourdough\n1 large tomato\n1 garlic clove\n1 tbsp olive oil\n4 basil leaves\n1 pinch of salt',2),
  entry('Calendar','birthday','Grandma’s 80th birthday','2026-09-12','Everyone is invited. Bring a photograph and a story to go with it.'),
  entry('Calendar','seeds','Seed swap Sunday','2027-04-18','Bring last year’s seeds and a few empty envelopes for the garden exchange.'),
  entry('Calendar','dock','Back to the lake','2027-07-05','Meet at the dock for pancakes and a paddle. Bring the red canoe.')
]}
export const pictures=['lake','tomatoes','piano','camp','flowers','sunset']
export const photoUrl=(key:string)=>pictures.includes(key)?new URL(`./pictures/${key}.webp`,import.meta.url).href:key

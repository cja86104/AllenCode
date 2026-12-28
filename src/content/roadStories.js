// @ts-check
/** @typedef {{intro:string, features:{name:string, description:string}[]}} RoadStory */

/** The catalog supplies Hearth's feature list and storage note.
 * @type {Readonly<Record<string, RoadStory>>} */
export const roadStories = Object.freeze({
  hearth: {
    intro: 'A family book you can use at the kitchen table. Find the story behind Sunday dinner, scale the recipe for twelve, then send a photo postcard to the cousin who missed it.',
    features: [],
  },
  evergreen: {
    intro: 'Some people remember a whole life through one small detail. Evergreen gives a favorite recipe or a well-worn photograph as much room as the big milestones.',
    features: [
      { name: 'Life chapters', description: 'Follow their story through the places they lived, the people they loved and the work that mattered to them.' },
      { name: 'Photographs and keepsakes', description: 'Open a photograph for the story behind it, or revisit the everyday things family and friends remember.' },
      { name: 'Gathering details', description: 'Give visitors a place to find when and where to gather and how to share a memory.' },
    ],
  },
  keepsake: {
    intro: 'The date of the first smile is worth saving. So is the fact that it was for Grandpa. Keepsake pairs the milestones in a baby’s first year with the little stories you want to tell them later.',
    features: [
      { name: 'Birth announcement', description: 'Open with the baby’s name, birthday and a photograph for the family.' },
      { name: 'Dated firsts', description: 'Tell the story of each new discovery in a few lines, from rolling over to that first tooth.' },
      { name: 'Photo journal', description: 'Mix portraits with ordinary afternoons, first baths and the day the dog met the baby.' },
    ],
  },
  vow: {
    intro: 'A wedding invitation guests can pull up on the way to the ceremony. The couple and the date lead the page, with the weekend’s practical details close at hand.',
    features: [
      { name: 'Wedding day', description: 'Walk guests from the ceremony to the last dance with times and locations for each part of the day.' },
      { name: 'Travel and stay', description: 'Point out the parking entrance, the hotel with rooms set aside and whether the walk involves grass or gravel.' },
      { name: 'RSVP', description: 'Give early responders a way to reply at the top and repeat the invitation after the schedule.' },
    ],
  },
  gather: {
    intro: 'A reunion weekend has more moving parts than a dinner invitation. Gather puts the cabin arrangements, potluck and three days of plans in one place for every branch of the family.',
    features: [
      { name: 'Weekend itinerary', description: 'Lay out each day from the Friday cookout to Sunday breakfast, with room for activities available all weekend.' },
      { name: 'Cabins and replies', description: 'Explain the sleeping arrangements and tell guests how to request a cabin when they reply.' },
      { name: 'What to bring', description: 'Coordinate dishes for the big dinner and remind everyone to pack an old photograph for the family wall.' },
    ],
  },
  folio: {
    intro: 'A studio visit for someone who just discovered your work. Folio opens with a ceramic artist’s collections and leads visitors from a piece they love to a conversation about a commission or class.',
    features: [
      { name: 'Selected work', description: 'Group pieces into named collections so visitors can explore a series or spot a custom piece.' },
      { name: 'Inside the studio', description: 'Introduce the maker and explain what goes into a finished piece, from throwing the clay to glazing it.' },
      { name: 'Classes and commissions', description: 'Describe who the classes are for and give prospective students and collectors a direct way to get in touch.' },
    ],
  },
  'copper-thistle': {
    intro: 'Help a guest decide where to spend Friday night. They can look around the dining room, check what’s in season and head straight to reservations.',
    features: [
      { name: 'Seasonal menu', description: 'Browse one course at a time, with prices and dietary labels beside the dishes.' },
      { name: 'Dining room gallery', description: 'Show the atmosphere of the room and the food that comes out of the kitchen before guests arrive.' },
      { name: 'Tables and private events', description: 'Send dinner guests to reservations and give larger parties a place to ask about hosting an occasion.' },
    ],
  },
});
